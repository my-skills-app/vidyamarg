// Database seeding for Vidya Marg CRM.
//
// `ensureSeeded()` is a lazy singleton meant to be called from low-traffic
// endpoints (currently `/api/health` and `/api/ping`) so the database bootstraps
// itself on first hit without requiring a separate migration step. It is
// fire-and-forget: callers typically `void ensureSeeded()`.
//
// `seedIfEmpty()` is idempotent: each section (super admin, demo users,
// universities, courses, ...) is only seeded when that section is currently
// empty, so partial failures can be safely retried and re-running on an
// already-populated database is a no-op.

import crypto from 'crypto';
import { db } from './db';
import { countUsers, createUserRaw } from './auth';
import { countRecords, upsertRecord, type Collection } from './crm';
import {
  INITIAL_USERS,
  INITIAL_UNIVERSITIES,
  INITIAL_COURSES,
  INITIAL_CENTERS,
  INITIAL_COMMISSION_RULES,
  INITIAL_QUICK_REPLIES,
  INITIAL_PARTNERS,
  INITIAL_LEADS,
  INITIAL_COMMISSIONS,
} from '@/data/mockData';

// ---------------------------------------------------------------------------
// Singleton
// ---------------------------------------------------------------------------

let seedPromise: Promise<void> | null = null;

/**
 * Returns a singleton promise that runs `seedIfEmpty()` exactly once per
 * process. On failure, the singleton is reset so the next call retries.
 * The promise never rejects — fire-and-forget callers are safe.
 */
export function ensureSeeded(): Promise<void> {
  if (seedPromise) return seedPromise;
  seedPromise = seedIfEmpty().catch((e: unknown) => {
    console.error('[seed] failed:', (e as Error)?.message || e);
    // Reset so the next call to ensureSeeded() retries instead of caching
    // the failure forever.
    seedPromise = null;
  });
  return seedPromise;
}

// ---------------------------------------------------------------------------
// seedIfEmpty
// ---------------------------------------------------------------------------

export async function seedIfEmpty(): Promise<void> {
  const demo = String(process.env.SEED_DEMO_DATA || '').toLowerCase() === 'true';

  // 1. Super Admin + demo users — only on a truly empty database.
  if ((await countUsers()) === 0) {
    const email = (process.env.ADMIN_EMAIL || 'admin@vidyamarg.com').trim().toLowerCase();
    let password = process.env.ADMIN_PASSWORD || '';
    let generated = false;
    if (password.length < 8) {
      password = crypto.randomBytes(9).toString('base64url');
      generated = true;
    }
    const template: any = INITIAL_USERS[0] || {};
    await createUserRaw(
      {
        ...template,
        id: 'USR-ADMIN-1',
        name: process.env.ADMIN_NAME || template.name || 'Super Admin',
        email,
        role: 'SUPER_ADMIN',
        status: 'Active',
        avatar: undefined,
      },
      password,
      false,
    );
    console.log('==================================================');
    console.log(`[seed] Super Admin created: ${email}`);
    if (generated) {
      console.log(
        `[seed] ADMIN_PASSWORD was not set. Temporary password: ${password}  (change it after login)`,
      );
    }
    console.log('==================================================');

    // 2. Demo users (same password policy as a real deployment would use for
    //    demo accounts: a fixed, documented password so testers can log in).
    if (demo) {
      for (const u of INITIAL_USERS.slice(1)) {
        try {
          await createUserRaw({ ...(u as any) }, 'demo1234', false);
        } catch (e) {
          console.error('[seed] demo user skipped:', (e as Error)?.message);
        }
      }
      console.log('[seed] demo users created (password: demo1234)');
    }
  }

  // 3. Reference data — always seeded (idempotent per collection).
  await seedCollection('universities', INITIAL_UNIVERSITIES as any[]);
  await seedCollection('courses', INITIAL_COURSES as any[]);
  await seedCollection('centers', INITIAL_CENTERS as any[], (c) => c.code);
  await seedCollection('commission_rules', INITIAL_COMMISSION_RULES as any[]);
  await seedCollection('quick_replies', INITIAL_QUICK_REPLIES as any[]);

  // 4. Demo-only data — partners / leads / commissions. Only seeded when
  //    demo mode is on, so production environments stay clean.
  if (demo) {
    await seedCollection('partners', INITIAL_PARTNERS as any[]);
    await seedCollection('leads', INITIAL_LEADS as any[]);
    await seedCollection('commissions', INITIAL_COMMISSIONS as any[]);
  }
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Seeds `items` into `collection` only if that collection is currently empty
 * (no non-deleted records). `keyOf` selects the record id from each item —
 * most collections use `x.id`, but `centers` use `x.code`. Individual item
 * failures are logged but don't abort the rest of the batch.
 */
async function seedCollection(
  collection: Collection,
  items: any[],
  keyOf: (x: any) => string = (x) => x.id,
): Promise<void> {
  if (!Array.isArray(items) || items.length === 0) return;
  try {
    if ((await countRecords(collection)) > 0) return;
  } catch {
    // Schema not ready (e.g. Record table missing) — nothing useful we can do.
    return;
  }
  for (const it of items) {
    try {
      const id = String(keyOf(it) || '');
      if (!id) continue;
      await upsertRecord(collection, id, it);
    } catch (e) {
      console.error(`[seed] ${collection} item skipped:`, (e as Error)?.message);
    }
  }
  console.log(`[seed] ${collection}: ${items.length} records`);
}
