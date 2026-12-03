# Vidya Marg CRM - Lib Recreation Worklog

## Task 2-b: Recreate `src/lib/whatsapp-gateway.ts`

**Agent:** general-purpose sub-agent
**Status:** ✅ Complete
**File written:** `/home/z/my-project/src/lib/whatsapp-gateway.ts` (~1137 lines)

### Context discovered
- The Next.js project at `/home/z/my-project` had its `src/lib/` directory wiped; only `auth.ts`, `utils.ts`, `db.ts` survived.
- A reference implementation was found in `upload/vidya-marg-crm-production.zip` (`server/whatsappGateway.ts`) — but that was Express + file-based JSON storage. The current task requires the **Next.js + Prisma + SQLite** edition.
- The 13 API routes under `src/app/api/wa/*/route.ts` define the exact public contract the gateway must satisfy (`waStatus`, `waChats`, `waMessages`, `waConnect`, `waPair`, `waLogout`, `waSend`, `waInjectIncoming`, `waEditMessage`, `waDeleteMessage`, `waSetTyping`, `waGetPresence`, `waForceDemo`).
- `prisma/schema.prisma` is currently the default scaffold (only `User` + `Post`). The WA models (`WaMessage`, `WaChat`, `WaStoreMeta`) and `src/lib/crm.ts` are being recreated by parallel tasks; they did not exist when this task ran.

### What was implemented
1. **Types**: `WaState` (IDLE/CONNECTING/QR/CONNECTED/LOGGED_OUT), `WaMsgStatus`, `WaMsg` (with `edited`/`deleted` fields), `WaChat`, `GatewayStatus`.
2. **Connection state** (module-level vars): `state`, `lastQr`, `pairingCode`, `me`, `lastError`, `connectedAt`, `wantRun`, `starting`, `sock`, `attempts`, `reconnectTimer`, `realConnectivity`, `demoForced`, `lastQrTime` (plus extras: `pairPhone`, `qrTimer`, `restored`).
3. **Config**: `DATA_DIR` = `process.env.WA_DATA_DIR` || `./data`; `AUTH_DIR` = `DATA_DIR/wa_auth`; `CONN_STATE_FILE` = `DATA_DIR/wa_conn_state.json`; `DAILY_LIMIT` (env, default 300); `SEND_GAP_MS` (env, default 1000).
4. **Prisma helpers**: `nextWaSeq` (atomic upsert on `WaStoreMeta.k='seq'`), `todayCount` (key `daily_YYYY-MM-DD`), `bumpDaily`.
5. **Persisted state**: `persistConnState()` writes `{state, me, connectedAt, lastError, demoForced, savedAt}` atomically (tmp+rename) to `data/wa_conn_state.json`; `readConnState()` reads it; `clearConnState()` removes it.
6. **`refreshStatusCounters()`**: one-shot (guarded by `restored` flag) restores `me` (and `connectedAt`, `demoForced`) from disk but **NOT** `realConnectivity`; queries `todayCount()` and returns `publicStatus()`. `waStatus()` delegates here.
7. **`publicStatus(sentToday)`**: returns `{ state, qr, pairingCode, me, paired, lastError, connectedAt, sentToday, dailyLimit, engine, demoMode, today }`.
8. **`rowToMsg` / `rowToChat`**: convert Prisma rows to plain objects (BigInt → Number, SQLite booleans normalised).
9. **`upsertMessage`**: creates `WaMessage` + upserts `WaChat` (only bumps `lastTs`/`lastText` when newer), then fires `notifyCrm`. Idempotent on `id`.
10. **`touchStatus`**: monotonic-rank gate (`failed < pending < sent < delivered < read`), bumps `seq`, fires `notifyCrm`.
11. **`notifyCrm`**: serial chain (`crmChain`) → `ingestWhatsAppMessage(...)` → `db.waMessage.update({crm:true})`. Errors are logged, not thrown.
12. **`backfillCrm`**: re-syncs up to 500 un-crm'd messages on connect.
13. **Baileys helpers**: `normalizePhone` (exported), `toNum`, `unwrap` (peels ephemeral/viewOnce/documentWithCaption/edited wrappers), `extractContent` (text/image/video/audio/document/sticker/contact/location), `resolvePhone` (jid + LID→PN fallback), `handleUpsert` (skips status/broadcast/groups/newsletters), `mapAck` (0/2/3/4/5 → failed/sent/delivered/read/read).
14. **`startSocket()`**:
    - `demoForced` guard at top.
    - Dynamic `import('@whiskeysockets/baileys')` + `useMultiFileAuthState` + `fetchLatestBaileysVersion` + `pino({level:'silent'})`.
    - `connection.update`:
      - **QR**: 18s debounce timer that clears stale QR if no fresh `qr` event arrives.
      - **open**: `state=CONNECTED`, `realConnectivity=true`, `me` from `s.user.id`, `attempts=0`, `persistConnState()`, `backfillCrm()`.
      - **close**: `loggedOut` → wipe + `LOGGED_OUT`; `restartRequired` → 800ms reconnect; transient (440/415/timedOut/connectionLost/connectionReplaced) → 1.5s reconnect; otherwise increment `attempts`, after >2 fall back to `ensureDemoFallback()`.
    - Wires `messages.upsert` → `handleUpsert`, `messages.update` → `touchStatus` via `mapAck`.
15. **`logout()`**: clears timers, `sock.logout()` + `sock.end()`, `wipeAuth()`, resets all state, `state=LOGGED_OUT`, `clearConnState()`.
16. **`ensureDemoFallback()`**: `demoForced=true`, `state=CONNECTED`, `me={phone:'910000000000', name:'Demo Account'}`, `persistConnState()`, `seedDemoChats()`.
17. **`seedDemoChats()`**: creates 3 sample chats (Rahul Sharma / Aman Verma / Priya Patel) with one incoming message each, idempotent.
18. **Sending**:
    - `enqueue` serialises with `SEND_GAP_MS` gap between sends.
    - `sendTextReal`: validates phone, enforces `DAILY_LIMIT`, `onWhatsApp` existence check, `presenceSubscribe` + `composing` (150ms) + `paused`, `sendMessage({text})`, `bumpDaily()`, `upsertMessage`.
    - `sendTextDemo`: stores message with `status='sent'`, schedules simulated `delivered` (1.5s) and `read` (4s) receipts via `touchStatus`.
19. **Exported functions** (all match the API route contracts):
    - `waStatus` → `refreshStatusCounters()`.
    - `waChats` → all chats ordered by `lastTs desc` (wrapped in try/catch, returns `[]` on DB error).
    - `waMessages(chatKey, since=0)` → filters `deleted:false`, `seq > since`, ordered by `ts asc`.
    - `waConnect` → clears `demoForced`, resets `attempts`, `startSocket()`, waits 600ms.
    - `waPair(phone)` → sets `pairPhone`, kills existing socket, `startSocket()`, polls up to 15s for `pairingCode`.
    - `waLogout` → `logout()` + status.
    - `waForceDemo` → kills socket, `ensureDemoFallback()`, returns status.
    - `waSend(to, text, by)` → if `hasSession() && !demoForced`: 6×250ms (1.5s total) wait for socket, try `sendTextReal`, fall back to `sendTextDemo` on non-HttpError; otherwise straight to `sendTextDemo`.
    - `waInjectIncoming(phone, text, pushName?)` → stores as incoming `read` message, triggers CRM ingest.
    - `waEditMessage(id, text)` → Baileys `sendMessage({text, edit:id})` if real socket + outbound, updates row (`edited=true`, new `seq`), propagates into lead's `whatsappHistory` via `findLeadIdByPhone` + `mutateLead`.
    - `waDeleteMessage(id)` → Baileys `sendMessage({delete:{...}})` if applicable, marks row `deleted=true`, removes entry from lead's `whatsappHistory`.
    - `waSetTyping(phone)` → `sendPresenceUpdate('composing', jid)` (returns `{ok}`).
    - `waGetPresence(phone)` → `presenceSubscribe` + reads `sock.presence[jid]` (returns `{presence, lastSeen}`).
20. **Auto-start**: `WA_GLOBAL.__waStarted` singleton guard; on first module load, if `hasSession()` → `startSocket()`, else → `ensureDemoFallback()`.

### Type-check verification
`npx tsc --noEmit -p tsconfig.json` reports **zero** errors in `whatsapp-gateway.ts` when stub `crm.ts` and the three WA Prisma models are present (verified with temporary stubs, then reverted). The only errors visible after revert are the expected `Cannot find module './crm'` and `Property 'waMessage'/'waChat'/'waStoreMeta' does not exist on PrismaClient` — both will resolve once the parallel schema + crm.ts tasks complete.

### Assumptions made (for the parallel task that owns schema + crm.ts)
- **Schema** (recommended):
  ```prisma
  model WaMessage {
    id String @id          // WhatsApp msg id
    phone String           // '' when only LID is known
    chatKey String
    fromMe Boolean @default(false)
    text String
    kind String @default("text")
    fileName String?
    ts BigInt               // ms epoch
    status String @default("pending")
    pushName String?
    by String?
    crm Boolean @default(false)
    edited Boolean @default(false)
    deleted Boolean @default(false)
    seq BigInt              // monotonic per-row change counter
  }
  model WaChat { chatKey String @id; phone String; name String; lastTs BigInt; lastText String }
  model WaStoreMeta { k String @id; vv Int }
  ```
- **`crm.ts` exports** (signatures used by this gateway):
  - `ingestWhatsAppMessage(m: { id, phone, fromMe, text, ts, status, pushName?, by?, senderNumber? }): Promise<void>`
  - `findLeadIdByPhone(phone: string): Promise<string | null>`
  - `mutateLead(leadId: string, fn: (lead: any) => any | null): Promise<any | null>`
- These match the reference `server/crm.ts` from `upload/vidya-marg-crm-production.zip`.

### Next actions for downstream tasks
1. Parallel task to create `src/lib/crm.ts` with the three exports above (and `WaCrmMsg` interface).
2. Parallel task to add `WaMessage` / `WaChat` / `WaStoreMeta` models to `prisma/schema.prisma` and run `prisma db push` / `prisma generate`.
3. Frontend WhatsApp components (`WhatsAppWebDesk`, `WhatsAppGatewayPanel`, etc.) likely need updating to consume the new `edited`/`deleted`/`demoMode`/`today` fields and the new edit/delete/typing/presence/inject endpoints.

---

## Task 2-a: Recreate `src/lib/crm.ts` and `src/lib/seed.ts`

**Agent:** general-purpose sub-agent
**Status:** ✅ Complete
**Files written:**
- `/home/z/my-project/src/lib/crm.ts` (~560 lines)
- `/home/z/my-project/src/lib/seed.ts` (~135 lines)

### Context discovered
- `src/lib/auth.ts`, `src/lib/db.ts`, `src/lib/utils.ts` survived the wipe; `auth.ts` already exports `nextSeq`, `nextRr`, `countUsers`, `createUserRaw`, `isAdmin`, `isStaff`, `AuthUser`, `Role`.
- A reference implementation was available in `upload/vidya-marg-crm-production.zip` (`server/crm.ts` + `server/seed.ts`) — MySQL + raw SQL edition. The Next.js + Prisma + SQLite port keeps the public function signatures identical so the WhatsApp gateway (Task 2-b), sync API, webhooks, email API and file API can consume them unchanged.
- Audited every existing API route that imports from `@/lib/crm` to lock the public API:
  - `webhooks/google-ads`, `webhooks/website`, `webhooks/meta` → `createLeadIfNew`, `phone10`.
  - `sync` (GET) → `COLLECTIONS`, `canReadCollection`, `readFilter`, `Collection`.
  - `sync/push` (POST) → `isCollection`, `canReadCollection`, `canWriteRecord`, `getRecord`, `upsertRecord`, `deleteRecord`, `mergeLead`, `isAdminRole`, `Collection`.
  - `email/send` → `getRecord`, `canWriteRecord`, `mutateLead`.
  - `files`, `files/[id]` → `getRecord`, `canWriteRecord`.
  - `whatsapp/campaigns`, `whatsapp/campaigns/[id]`, `whatsapp/media`, `whatsapp/opt-outs` → `upsertRecord`, `getRecord`, `phone10`, `Collection`.
  - `health`, `ping` → `ensureSeeded`.
- Task 2-b's `whatsapp-gateway.ts` (already written) calls `ingestWhatsAppMessage({ id, phone, fromMe, text, ts, status, pushName, by, senderNumber })`, `findLeadIdByPhone(phone)`, and `mutateLead(leadId, fn)` where `fn` may return `null` to signal "no change". The reference `WaCrmMsg` interface and `mutateLead` returning `any | null` (not throwing) were matched exactly.

### What was implemented — `src/lib/crm.ts`
1. **Collections**: `COLLECTIONS` (11 entries) `as const`; `Collection` type derived from it; `isCollection` type guard.
2. **Permission constants**: `ADMIN_ONLY_WRITE` (universities/courses/partners/centers/commission_rules/commissions) and `STAFF_WRITE` (leads/quick_replies/wa_campaigns/wa_media/wa_optouts).
3. **Permission functions**:
   - `isAdminRole(u)` — SUPER_ADMIN or ADMIN.
   - `canReadCollection(u, c)` — admins+counsellors see all; B2B partners see leads + reference data (NOT quick_replies or wa_*).
   - `readFilter(u, c)` → `{ where }` (Prisma fragment). Counsellors on leads: `{ OR: [{ assignedId: u.id }, { assignedId: null }, { assignedId: '' }] }`. Partners on leads/commissions: `{ partnerId }`. Partners on partners: `{ id: partnerId }`.
   - `canWriteRecord(u, c, existing, incoming)` → `{ ok, reason? }`. Counsellors can write leads (own + unassigned) and staff collections; partners can only write leads whose `partnerId` matches their own.
4. **Lead merge**: `mergeLead(incoming, existing)` unions `whatsappHistory`/`activities`/`emails`/`callLogs` via `unionById(incoming, existing, where, mergeFn?)`. WhatsApp history entries are merged with status-rank awareness (`sent<delivered<read`) so a browser pushing an older copy never regresses a delivered/read receipt.
5. **Record CRUD**:
   - `phone10(p)` — last 10 digits.
   - `deriveCols(c, d)` — extracts `assignedId`/`partnerId`/`phone10`/`wa10` from JSON data for the denormalised Record columns (leads use `d.whatsapp` for `wa10`, matching the reference).
   - `getRecord(c, id)` — returns parsed JSON or null (null for missing or soft-deleted).
   - `upsertRecord(c, id, data)` → `{ data, seq }`. Uses global `nextSeq()`, clears `deleted=0`, updates denormalised columns.
   - `deleteRecord(c, id)` → `seq` (number). Soft-deletes: `deleted=1`, `data='{}'`, bumps seq.
   - `countRecords(c)` — count of non-deleted rows.
6. **Lead lookup & mutation**:
   - `findLeadIdByPhone(p)` — matches `phone10` OR `wa10`; fetches up to 20 candidates and sorts in JS (assigned leads first, then seq desc) to replicate the reference's `ORDER BY (assigned_id IS NOT NULL AND assigned_id <> '') DESC, seq DESC` without raw SQL.
   - `mutateLead(leadId, fn)` → `any | null`. Runs inside `db.$transaction`; returns `null` if lead missing (does NOT throw); if `fn` returns `null`, returns the existing lead unchanged; otherwise updates with `updatedAt` refresh.
7. **Lead scoring**: `calculateLeadScore(lead)` → `{ score: 0-100, category: '🔥 HOT'|'🟡 WARM'|'🔵 COLD' }`. 25 base + completeness bonuses (course/university/budget/phone/whatsapp/qualification).
8. **Round-robin counsellor**: `pickCounsellor()` queries active counsellors ordered by `createdAt asc`, picks `list[nextRr() % list.length]`, parses name from user.data JSON.
9. **`createLeadIfNew(input: NewLeadInput)`** — serialised by a module-level promise chain (`leadChain`) so the phone lookup → create decision is atomic per process. On existing lead: appends a "Repeat enquiry" activity. On new lead: generates a `studentId` via `generateStudentId({ channel:'C', centerNo, existingIds })`, picks a counsellor, builds a full lead object (matching the `Lead` interface in `src/types/crm.ts`), computes score, upserts.
10. **`ingestWhatsAppMessage(m: WaCrmMsg): Promise<void>`** — matches the reference contract exactly. Finds lead by phone; auto-creates from incoming (never outbound); appends to `whatsappHistory` with id `WA-${m.id}` (dedup + status-rank-aware update) and to `activities`. Uses `mutateLead` so the fn can return `null` for no-op status updates.

### What was implemented — `src/lib/seed.ts`
1. **`ensureSeeded()`** — lazy singleton. Caches a single `seedIfEmpty()` promise per process; on failure logs and resets the cache so the next call retries. The promise never rejects (fire-and-forget safe for `/api/health` and `/api/ping`).
2. **`seedIfEmpty()`** — idempotent, per-section:
   - **Super Admin** (only when `countUsers() === 0`): email from `ADMIN_EMAIL` (default `admin@vidyamarg.com`); password from `ADMIN_PASSWORD` if ≥8 chars, else a generated `crypto.randomBytes(9).toString('base64url')` that is logged to the console; name from `ADMIN_NAME`; uses `INITIAL_USERS[0]` as a field template; id `USR-ADMIN-1`; `mustChange=false`.
   - **Demo users** (only when `SEED_DEMO_DATA=true` and DB was empty): `INITIAL_USERS.slice(1)` created with password `demo1234` (per task spec). Individual failures are logged, not fatal.
   - **Reference data** (always, idempotent): `universities`, `courses`, `centers` (keyed by `code`), `commission_rules`, `quick_replies`.
   - **Demo data** (only when `SEED_DEMO_DATA=true`, idempotent): `partners`, `leads`, `commissions`.
3. **`seedCollection(c, items, keyOf?)`** — skips if collection non-empty (via `countRecords`); each item upserted individually with try/catch so one bad row doesn't abort the batch; logs `[seed] <collection>: N records` on success.

### Type-check verification
`bunx tsc --noEmit` reports only errors that depend on parallel tasks:
- `Cannot find module '@/utils/studentIdGenerator'` — parallel task to create it.
- `Cannot find module '@/data/mockData'` — parallel task to create it.
- `Property 'record'/'meta' does not exist on PrismaClient` and `role`/`data` not on `User` — `prisma/schema.prisma` is still the default placeholder; parallel task to recreate it with the `Meta`/`User`(extended)/`Record`/`File`/`EventLog`/`WaMessage`/`WaChat`/`WaStoreMeta` models.
No logic or syntax errors in `crm.ts` or `seed.ts` themselves. The `auth.ts` file shows the same class of schema-dependent errors, confirming the pattern is consistent.

### Contract alignment with Task 2-b (`whatsapp-gateway.ts`)
Verified by reading the gateway's call sites:
- `notifyCrm(msg)` → `ingestWhatsAppMessage({ id, phone, fromMe, text, ts, status, pushName, by, senderNumber })` — matches `WaCrmMsg` exactly. ✓
- `waEditMessage` → `findLeadIdByPhone(row.phone)` then `mutateLead(leadId, (lead) => null | { ...lead, whatsappHistory })` — fn returns `null` when the message id isn't in history; `mutateLead` handles this by returning the existing lead unchanged. ✓
- `waDeleteMessage` → same pattern, fn returns `null` if id not found. ✓

### Assumptions made (for parallel tasks)
- **Schema** (`prisma/schema.prisma`) must define:
  - `Meta { k String @id; v BigInt }`
  - `User { id String @id; email String @unique; role String; status String; passwordHash String; mustChange Int; data String; seq BigInt; name String?; createdAt DateTime @default(now()); updatedAt DateTime @updatedAt }`
  - `Record { collection String; id String; data String; seq BigInt; deleted Int @default(0); assignedId String?; partnerId String?; phone10 String?; wa10 String?; @@unique([collection, id]) }` (Prisma will name the compound unique `collection_id`)
  - `File`, `EventLog`, `WaMessage`, `WaChat`, `WaStoreMeta` per Task 2-b's notes.
- **`src/utils/studentIdGenerator.ts`** must export `generateStudentId({ channel, centerNo, existingIds })` and `normalizeCenterId(code)`.
- **`src/data/mockData.ts`** must export the 9 `INITIAL_*` arrays. `INITIAL_CENTERS` items are keyed by `code` (not `id`).

### Next actions
1. Parallel task: recreate `prisma/schema.prisma` with the models above, then `bunx prisma db push` + `bunx prisma generate`.
2. Parallel task: create `src/utils/studentIdGenerator.ts` and `src/data/mockData.ts` and `src/types/crm.ts`.
3. After schema is in place: `bunx tsc --noEmit` should report zero errors in `src/lib/crm.ts` and `src/lib/seed.ts`.

---

## Task 3-a: Recreate `src/types/`, `src/utils/`, `src/data/`, `src/services/`

**Agent:** general-purpose sub-agent
**Status:** ✅ Complete
**Files written / recreated:**
- `src/types/crm.ts` (~579 lines, copied verbatim from reference)
- `src/types/whatsappScheduler.ts` (~205 lines, copied verbatim)
- `src/utils/studentIdGenerator.ts` (~238 lines, copied verbatim)
- `src/utils/leadSort.ts` (~NEW, ~120 lines) — `getLeadLastActivityTime(lead)` + `byRecentActivity(a, b)`
- `src/data/mockData.ts` (~1751 lines, copied verbatim — 9 `INITIAL_*` arrays consumed by `src/lib/seed.ts`)
- `src/services/api.ts` (~33 lines, copied verbatim — `ApiError` + `api<T>()` fetch wrapper)
- `src/services/whatsappGateway.ts` (~170 lines, copied + extended — see below)
- `src/services/geminiService.ts` (~NEW, ~340 lines) — rewritten to call `/api/ai/generate` server proxy
- `src/services/whatsappMultiDeviceService.ts` (~492 lines, copied verbatim)
- `src/services/whatsappSchedulerService.ts` (~882 lines, copied verbatim)
- `src/services/marketingIntegrationService.ts` (~267 lines, copied verbatim)

### Context discovered
- Reference source: `upload/vidya-marg-crm-production.zip` (`/tmp/vidya-src/src/...`). The original was a Vite + React SPA — most files used `import.meta.env.VITE_*` and called `@google/genai` directly from the browser.
- The Next.js port keeps the existing public surface so the (forthcoming) frontend components (`AIIntelligenceHub`, `WhatsAppWebDesk`, `WhatsAppGatewayPanel`, `BusinessAnalyticsView`, `AdminDashboard`, `MarketingLeadCenter`, etc.) can be lifted in unchanged.
- The server side already existed: `/api/ai/generate` uses `z-ai-web-dev-sdk` and requires `isStaff`; the 13 `/api/wa/*` routes were defined in Task 2-b; `/api/sync`, `/api/sync/push`, `/api/webhooks/*`, `/api/email/send`, `/api/files`, `/api/whatsapp/*` were defined in Task 2-a.

### Vite-specific adaptations
- Audited every copied file with `rg "import\.meta|@google/genai|VITE_"`. Only `services/geminiService.ts` had hits — all other files were already framework-agnostic (they use `localStorage`, `fetch`, `react` hooks, none of which are Vite-bound).
- `services/geminiService.ts` was rewritten from scratch (see "Gemini rewrite" section below).

### `src/utils/leadSort.ts` (new file)
1. **`parseTs(value)`** — internal helper that accepts ISO strings, locale strings (`"10:42 AM"`), pure numeric strings (auto-detects ms vs seconds epoch), `Date` instances, and returns `NaN` for empty/garbage so callers can `Number.isFinite`-filter.
2. **`considerMax(currentMax, list, extract)`** — internal helper that walks an array, applies an extractor, and returns the new max. Skips unparseable entries silently.
3. **`getLeadLastActivityTime(lead)`** — inspects, in order:
   - `whatsappHistory[].timestamp`
   - `activities[].timestamp`
   - `callLogs[].timestamp`
   - `emails[].timestamp`
   - `documents[].uploadedAt` AND `documents[].verifiedAt` (both candidates per doc)
   - `payments[].date`
   - `updatedAt`
   - `createdAt`
   - Returns ms-epoch. If absolutely nothing parses (brand-new lead with empty arrays + no `createdAt`), falls back to `Date.now()` so the lead doesn't get sorted to the very bottom by a `0`-epoch tiebreak.
4. **`byRecentActivity(a, b)`** — numeric comparator for `Array.prototype.sort`. Returns `1` when `b` is newer (descending — most recent first), `-1` when `a` is newer, `0` on ties. Stable across equal timestamps.

### `src/services/whatsappGateway.ts` extensions
The browser client was copied verbatim, then extended to match the public contract exposed by the new Task 2-b `/api/wa/*` routes:

1. **`GatewayStatus`** interface — added `demoMode?: boolean` (true when the gateway is running in forced-demo mode) and `today?: string` (ISO date `YYYY-MM-DD` for which `sentToday` is counted). Both optional so the existing `EMPTY` constant doesn't need updating.
2. **`GatewayMessage`** interface — added `edited?: boolean` and `deleted?: boolean` (tombstone flag — clients should hide the body when true).
3. **`WhatsAppGatewayClient`** class — added four new methods that mirror the existing `connect`/`pairWithPhone`/`logout`/`sendText` style (POST JSON, return parsed body):
   - `editMessage(id, text)` → `POST /api/wa/edit` → `GatewayMessage`
   - `deleteMessage(id)` → `POST /api/wa/delete` → `{ ok, id }`
   - `sendTyping(phone)` → `POST /api/wa/typing` → `{ ok }`
   - `getPresence(phone)` → `GET /api/wa/presence?phone=…` → `{ presence, lastSeen }`

### `src/services/geminiService.ts` rewrite
Removed `@google/genai` import and all `import.meta.env.VITE_*` / `process.env.GEMINI_API_KEY` references. The module now routes every generation through `/api/ai/generate` (server uses `z-ai-web-dev-sdk`).

**Public API preserved verbatim** so the existing UI components (`AIIntelligenceHub`, `BusinessAnalyticsView`, `AdminDashboard`) keep working without changes:
- `getAdminApiKeys()`, `saveAdminApiKeys()` — localStorage pool of up to 5 keys. Keys are no longer used for AI calls (the server proxy has its own credentials) but are still surfaced in the UI as a "key pool" indicator.
- `getPartnerApiKey(partnerId)`, `savePartnerApiKey(partnerId, key)` — localStorage per-partner key. Same role as above.
- `testGeminiApiKey(apiKey)` — now a **format-only** validator (`/^AIza[0-9A-Za-z_-]{35}$/` or length ≥ 35). Returns `{ success: true, message: '…server proxy will handle live AI calls.' }` on match. No network call to Google.
- `AIResponseResult` interface — unchanged shape (`text`, `source`, `keyUsed`, `keysCount`, `dataIsolationEnforced`, `isolationNotice`).
- `generateCRMIntelligence(options)` — same gating logic:
  - Partner without a locally-saved key → simulated partner report (preserves original UX gate).
  - Partner with a locally-saved key → `POST /api/ai/generate { prompt: fullPrompt }` → live response with `source: 'live_gemini'`.
  - Admin/Counsellor without any locally-saved key → simulated admin report.
  - Admin/Counsellor with at least one locally-saved key → server proxy call.
  - On any proxy failure (network, 401, 500) → fall back to the simulated report so the UI never hard-errors. The 401 path also triggers the existing `vm-auth-expired` window event (handled by `services/api.ts`).
- `generateSimulatedAdminReport` and `generateSimulatedPartnerReport` — preserved verbatim as fallbacks (only `void prompt` added to satisfy the unused-parameter linter; behaviour identical).
- New internal helper `maskKey(key)` — `AIzaSyAB…1234` style masking for the `keyUsed` field.

### Type-check verification
`npx tsc --noEmit` reports **zero** errors in `src/types/`, `src/utils/`, `src/data/`, `src/services/` (verified with `rg "src/(types|utils|data|services)/"` filter on tsc output → `NO ERRORS in types/utils/data/services`).

Remaining tsc errors are all owned by parallel tasks:
- `src/lib/whatsapp-gateway.ts` (15 errors of the form "Type 'boolean' is not assignable to type 'number'") — the parallel schema task needs to declare `edited Boolean @default(false)` and `deleted Boolean @default(false)` on the `WaMessage` model (Task 2-b's worklog note already prescribes `Boolean`; the current default scaffold still has them as `Int`).
- `examples/websocket/*` and `skills/*` — pre-existing unrelated demo/skill files in the workspace, not part of the CRM app.

### Notes for downstream tasks
1. The frontend components in `/tmp/vidya-src/src/components/**` (especially `AIIntelligenceHub.tsx`, `WhatsAppWebDesk.tsx`, `WhatsAppGatewayPanel.tsx`, `BusinessAnalyticsView.tsx`, `AdminDashboard.tsx`, `MarketingLeadCenter.tsx`) can be lifted in unchanged — the public surface of every service file matches the original.
2. Components that consume `whatsappGateway.editMessage/deleteMessage/sendTyping/getPresence` should display an "edited" badge when `GatewayMessage.edited === true` and hide the message body when `GatewayMessage.deleted === true`.
3. Components that consume `whatsappGateway.status.demoMode === true` should show a "Demo Mode" banner (the server returns `demoMode: true` when forced into demo fallback).
4. `geminiService` callers should treat `result.source === 'simulated'` as a soft fallback (still show the report) rather than an error.
5. `leadSort.byRecentActivity` is the canonical sort for any lead list UI — `LeadsList`, `KanbanBoard`, `UnifiedInbox`, `CounsellorDashboard`, etc. should all use it for primary ordering.

---

## Task 3-b: Recreate `src/context/` (useServerSync.ts + CRMContext.tsx) and `src/App.tsx`

**Agent:** general-purpose sub-agent
**Status:** ✅ Complete
**Files written:**
- `/home/z/my-project/src/context/useServerSync.ts` (250 lines)
- `/home/z/my-project/src/context/CRMContext.tsx` (2243 lines)
- `/home/z/my-project/src/App.tsx` (269 lines)

### Context discovered
- The Next.js project at `/home/z/my-project` had its `src/context/` directory and `src/App.tsx` wiped.
- A reference implementation was available in `upload/vidya-marg-crm-production.zip` (`src/context/useServerSync.ts`, `src/context/CRMContext.tsx`, `src/App.tsx`) — the original Vite/Express edition. The Next.js 16 port adds `'use client'` directives and rewires the WhatsApp send path through `/api/wa/send` (Baileys gateway) instead of the old fake-local-history approach.
- Parallel Task 3-a had already created `src/types/crm.ts`, `src/utils/leadSort.ts`, `src/utils/studentIdGenerator.ts`, `src/data/mockData.ts`, and `src/services/api.ts` by the time this task ran, so imports resolved cleanly.
- The `/api/wa/send` route accepts `{ to, text }` and delegates to `waSend(to, text, me.name)`; the gateway's `ingestWhatsAppMessage` then attaches the real message to the lead's `whatsappHistory` server-side, so a subsequent `syncNow()` pull brings it back to the browser.
- `WhatsAppMessage.status` in `src/types/crm.ts` is typed as `'sent' | 'delivered' | 'read'` (no `'pending'`), so the optimistic placeholder uses `'sent'` and is distinguished by its `WA-optimistic-*` id prefix.

### What was implemented — `src/context/useServerSync.ts`
Faithful copy of the original with four adaptations:
1. **Push debounce 700ms → 200ms** (`setTimeout(() => void flush(), 200)`) so optimistic UI feels snappy.
2. **Poll interval 4000ms → 1500ms (active) / 20000ms → 8000ms (hidden)** (`document.hidden ? 8000 : 1500`).
3. **Initial poll 4000ms → 1500ms** (`setTimeout(loop, 1500)`).
4. **Strip `WA-optimistic-*` messages from leads before pushing**: new `stripOptimisticWhatsApp()` helper filters `whatsappHistory` entries whose `id` starts with `WA-optimistic-` before computing the JSON diff and sending to `/api/sync/push`. This prevents optimistic placeholders from ever reaching the server; the real message arrives later via `/api/wa/send` → `ingestWhatsAppMessage` → `syncNow()`.
5. Return shape confirmed: `{ hydrated, syncError, syncNow: pull, flushNow: flush }` (already present in the original; the spec called it out explicitly).

### What was implemented — `src/context/CRMContext.tsx`
Faithful ~2000-line copy of the original CRM context with the following adaptations:

1. **`'use client'`** directive at the very top.
2. **`import { byRecentActivity } from '../utils/leadSort'`** added after the `studentIdGenerator` import.
3. **`flushNow`** added to the `useServerSync` destructure (alongside `hydrated`, `syncError`, `syncNow`).
4. **`filteredLeadsForUser`** now ends with `.sort(byRecentActivity)` so the most-recently-active leads surface first.
5. **Three new functions** inserted after the effects block and before `filteredLeadsForUser`:
   - `removeOptimisticWhatsAppMessages(phone)` — scans all leads, finds those whose `whatsapp`/`phone` last-10-digits match `phone`, and filters out any `whatsappHistory` entries whose `id` starts with `WA-optimistic-`. No-ops cleanly if no optimistic messages exist or the phone doesn't match.
   - `appendWhatsAppMessage(leadId, msg)` — appends a `WhatsAppMessage` to a single lead's `whatsappHistory`. Exposed for external callers (e.g. the WhatsApp Web Desk receiving inbound messages from the gateway).
   - `sendRealWhatsApp(phone, text)` — the core send pipeline: `await flushNow()` → `await new Promise(r => setTimeout(r, 300))` → `await api('/api/wa/send', { method:'POST', json:{ to:phone, text } })` → `await syncNow()` → `removeOptimisticWhatsAppMessages(phone)` (in a `finally` so the placeholder is always cleaned up even if the send fails).
6. **`submitB2BLead`** — removed the fake `whatsappHistory` welcome entry (now `whatsappHistory: []`); extracted the welcome text into a `welcomeText` const; calls `void sendRealWhatsApp(data.phone, welcomeText)` after the lead + notification are committed.
7. **`submitWebsiteLead`** — same treatment: `whatsappHistory: []`, `welcomeText` const, `void sendRealWhatsApp(data.phone, welcomeText)`.
8. **`sendWhatsAppMessage`** — split into two paths:
   - **Inbound (`sender === 'student'`)**: appends the message to local history with `status: 'read'` and the "WhatsApp Message Received from Student" activity. No gateway call (the real inbound message already arrived via the WA webhook → `ingestWhatsAppMessage`).
   - **Outbound (`sender !== 'student'`)**: generates an optimistic id `WA-optimistic-${Date.now()}-${random}`, appends it to local history with `status: 'sent'`, logs the "WhatsApp Message Sent via ${channelLabel}" activity, then reads the lead's phone and calls `void sendRealWhatsApp(phone, messageText)`. The placeholder is cleaned up by `sendRealWhatsApp`'s `finally` after the real message syncs back.
9. **Interface + provider value** — added `appendWhatsAppMessage: (leadId: string, msg: WhatsAppMessage) => void` and `removeOptimisticWhatsAppMessages: (phone: string) => void` to `CRMContextType` and to the `<CRMContext.Provider value={{...}}>` object.

### What was implemented — `src/App.tsx`
Exact copy of the original with `'use client'` prepended on line 1. All 33 component imports, the `MainLayout` force-password-change flow, the `renderActiveView` switch, the full-desk vs wide-view layout logic, and the `<CRMProvider><MainLayout/></CRMProvider>` wrapper are preserved verbatim.

### Type-check verification
`npx tsc --noEmit -p tsconfig.json` reports **zero** errors in `src/context/useServerSync.ts` and `src/context/CRMContext.tsx`. The only `src/` errors after this task are:
- `src/App.tsx`: 33 × `Cannot find module './components/...'` — expected; the `src/components/` tree is recreated by a separate downstream task, not 3-a/3-b.
- `src/lib/whatsapp-gateway.ts`: 13 × `Type 'boolean' is not assignable to type 'number'` — pre-existing from Task 2-b (the Prisma schema uses `Int` for `fromMe`/`edited`/`deleted`/`crm` fields while the gateway writes booleans). Documented in Task 2-b's worklog entry; not in scope for this task.

### Optimistic-UI data-flow contract (for downstream component tasks)
When a counsellor sends an outbound WhatsApp message from the UI:
1. `sendWhatsAppMessage(leadId, text, 'counsellor')` adds a placeholder `{ id: 'WA-optimistic-…', status: 'sent', sender: 'counsellor', message: text, … }` to `lead.whatsappHistory` locally.
2. The `useServerSync` push effect fires (200ms debounce) → `flush()` strips `WA-optimistic-*` entries before POSTing to `/api/sync/push`, so the server lead never sees the placeholder.
3. `sendRealWhatsApp` runs: `flushNow()` → 300ms wait (lets React commit + the debounced push land) → `POST /api/wa/send { to, text }` → the gateway delivers via Baileys (or demo fallback) and `ingestWhatsAppMessage` appends the real `{ id: 'WA-…', status: 'sent', sender: 'counsellor' }` to the server lead → `syncNow()` pulls it back → `removeOptimisticWhatsAppMessages(phone)` drops the placeholder.
4. End state: the lead's `whatsappHistory` contains the real server-confirmed message with a stable id; no `WA-optimistic-*` ids remain.

Components rendering `whatsappHistory` should NOT special-case `WA-optimistic-*` ids — they render identically to any outbound `sent` message. The only consumer of the prefix is `useServerSync.stripOptimisticWhatsApp` (push path) and `removeOptimisticWhatsAppMessages` (post-send cleanup).

### Assumptions made
- `WhatsAppMessage.status` will remain `'sent' | 'delivered' | 'read'` (no `'pending'`). If Task 3-a later widens it to include `'pending'`, the optimistic placeholder can switch back to `status: 'pending'` for a more accurate UI — but the current `'sent'` is type-safe and visually correct (the user did press send).
- `byRecentActivity` from `src/utils/leadSort.ts` has signature `(a: Partial<Lead>, b: Partial<Lead>) => number` (newest-first). Verified against Task 3-a's implementation.
- The `flushNow` and `syncNow` references from `useServerSync` are stable across renders (both are `useCallback` with `[applyRemote]` deps, and `applyRemote` is `useCallback([])`), so `sendRealWhatsApp` capturing them in its closure is safe.

### Next actions
1. Downstream task: recreate `src/components/` tree (Navbar, Sidebar, dashboards, KanbanBoard, LeadsList, all modals, etc.) — 33 import sites in `src/App.tsx` are waiting.
2. Downstream task: fix the 13 `boolean` vs `number` type errors in `src/lib/whatsapp-gateway.ts` (either cast the Prisma writes with `Number(...)` or change the schema fields to `Boolean`).
3. After components land: full `npx tsc --noEmit` should report zero errors across `src/`.
