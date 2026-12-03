import fs from 'fs';
import path from 'path';
import { PrismaClient } from '@prisma/client';

// Inline minimal pull using same endpoint logic via dynamic import of built TS isn't easy;
// call live CRM cron after writing config, OR parse CSV + use Prisma create via HTTP submit.

const SHEET_URL =
  'https://docs.google.com/spreadsheets/d/1C1C8nMQm4T3by4egTopExiP3Y4FoqWGRXZqNTWNKRJs/edit?usp=sharing';
const CSV_URL =
  'https://docs.google.com/spreadsheets/d/1C1C8nMQm4T3by4egTopExiP3Y4FoqWGRXZqNTWNKRJs/export?format=csv&gid=0';
const SUBMIT = 'https://crm.vidyamarg.com/api/leads/submit';

function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let i = 0;
  let inQuotes = false;
  const s = String(text || '').replace(/^\uFEFF/, '');
  while (i < s.length) {
    const ch = s[i];
    if (inQuotes) {
      if (ch === '"') {
        if (s[i + 1] === '"') {
          cell += '"';
          i += 2;
          continue;
        }
        inQuotes = false;
        i++;
        continue;
      }
      cell += ch;
      i++;
      continue;
    }
    if (ch === '"') {
      inQuotes = true;
      i++;
      continue;
    }
    if (ch === ',') {
      row.push(cell);
      cell = '';
      i++;
      continue;
    }
    if (ch === '\n') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
      i++;
      continue;
    }
    if (ch === '\r') {
      i++;
      continue;
    }
    cell += ch;
    i++;
  }
  if (cell.length || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows.filter((r) => r.some((c) => String(c || '').trim()));
}

function pick(map, ...keys) {
  for (const k of keys) {
    const key = k.toLowerCase();
    if (map[key]?.trim()) return map[key].trim();
    for (const hk of Object.keys(map)) {
      if (hk === key || hk.startsWith(key.split('?')[0])) {
        if (map[hk]?.trim()) return map[hk].trim();
      }
    }
  }
  for (const k of keys) {
    const token = k.toLowerCase().split(/[?_]/)[0];
    if (token.length < 8) continue;
    for (const hk of Object.keys(map)) {
      if (hk.startsWith(token) && map[hk]?.trim()) return map[hk].trim();
    }
  }
  return '';
}

function normalizePhone(raw) {
  let s = String(raw || '').trim();
  if (s.startsWith('p:')) s = s.slice(2);
  const d = s.replace(/\D/g, '');
  if (d.length < 10) return '';
  if (d.length === 10) return `+91${d}`;
  if (d.length === 12 && d.startsWith('91')) return `+${d}`;
  return `+${d}`;
}

const csvRes = await fetch(CSV_URL, { redirect: 'follow' });
const csv = await csvRes.text();
if (/<html/i.test(csv.slice(0, 200))) {
  console.error('Sheet not publicly readable as CSV');
  process.exit(1);
}

const table = parseCsv(csv);
const headers = table[0].map((h) => String(h || '').trim().toLowerCase());
let created = 0,
  updated = 0,
  skipped = 0,
  failed = 0;
const samples = [];

for (let r = 1; r < table.length; r++) {
  const map = {};
  for (let c = 0; c < headers.length; c++) {
    if (!headers[c]) continue;
    map[headers[c]] = String(table[r][c] ?? '');
  }
  const name = pick(map, 'full_name', 'name');
  const phone = normalizePhone(pick(map, 'phone_number', 'phone'));
  const whatsapp = normalizePhone(pick(map, 'whatsapp_number', 'whatsapp')) || phone;
  const email = pick(map, 'email');
  const state = pick(map, 'state');
  const course = pick(
    map,
    'which_course_are_you_interested_in',
    'course',
  ).replace(/_/g, ' ');
  const qualification = pick(map, 'education_level');
  const metaId = pick(map, 'id').replace(/^l:/, '');
  const campaign = pick(map, 'campaign_name');
  const adName = pick(map, 'ad_name');

  if (!name || phone.replace(/\D/g, '').length < 10 || /dummy data|test lead/i.test(name)) {
    skipped++;
    continue;
  }

  const payload = {
    studentName: name,
    phone,
    whatsapp,
    email,
    state,
    course,
    qualification,
    source: 'Meta Ads',
    provider: 'Google Sheets Pull API',
    externalId: metaId,
    message: [`Meta ID: ${metaId}`, campaign && `Campaign: ${campaign}`, adName && `Ad: ${adName}`]
      .filter(Boolean)
      .join(' | '),
    utm_source: 'meta',
    utm_medium: 'lead_ads_sheet_pull',
    utm_campaign: campaign || '',
  };

  try {
    const res = await fetch(SUBMIT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const j = await res.json();
    if (!res.ok) {
      failed++;
      console.log('FAIL', name, j);
      continue;
    }
    if (j.created) {
      created++;
      samples.push(`${j.leadId}:${name}`);
    } else updated++;
    console.log(j.created ? 'CREATED' : 'UPDATED', j.leadId, name);
  } catch (e) {
    failed++;
    console.log('ERR', name, e.message);
  }
}

const cfg = {
  sheetUrl: SHEET_URL,
  enabled: true,
  cronSecret: `vm_${Math.random().toString(36).slice(2, 12)}`,
  lastPullAt: new Date().toISOString(),
  lastResult: { created, updated, skipped, failed, totalRows: table.length - 1, sampleCreated: samples },
};

fs.writeFileSync(
  path.join('scripts', 'meta_sheet_config.json'),
  JSON.stringify(cfg, null, 2),
);

console.log(JSON.stringify({ ok: true, ...cfg.lastResult, cronSecret: cfg.cronSecret }, null, 2));
