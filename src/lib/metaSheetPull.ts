import { createLeadIfNew, phone10 } from '@/lib/crm';

const clean = (v: any, max = 200) =>
  String(v ?? '')
    .replace(/[\u0000-\u001f]/g, ' ')
    .trim()
    .slice(0, max);

/** Extract spreadsheet id + gid from a normal Google Sheets URL or bare id. */
export function parseGoogleSheetRef(input: string): { id: string; gid: string } | null {
  const raw = String(input || '').trim();
  if (!raw) return null;
  if (/^[a-zA-Z0-9-_]{20,}$/.test(raw) && !raw.includes('/')) {
    return { id: raw, gid: '0' };
  }
  const idMatch = raw.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (!idMatch) return null;
  const gidMatch = raw.match(/[?#&]gid=([0-9]+)/);
  return { id: idMatch[1], gid: gidMatch?.[1] || '0' };
}

export function sheetCsvExportUrl(sheetUrlOrId: string): string | null {
  const ref = parseGoogleSheetRef(sheetUrlOrId);
  if (!ref) return null;
  return `https://docs.google.com/spreadsheets/d/${ref.id}/export?format=csv&gid=${ref.gid}`;
}

/** Minimal RFC4180-ish CSV parser (handles quotes + commas). */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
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

function normHeader(h: string) {
  return String(h || '')
    .trim()
    .toLowerCase();
}

function pick(map: Record<string, string>, ...keys: string[]) {
  for (const k of keys) {
    const key = k.toLowerCase();
    if (map[key] != null && String(map[key]).trim()) return String(map[key]).trim();
    for (const hk of Object.keys(map)) {
      if (hk === key || hk.startsWith(key) || key.startsWith(hk.split('?')[0])) {
        if (String(map[hk] || '').trim()) return String(map[hk]).trim();
      }
    }
  }
  // bilingual Meta headers: match English token prefix
  for (const k of keys) {
    const token = k.toLowerCase().split(/[?_]/)[0];
    if (token.length < 8) continue;
    for (const hk of Object.keys(map)) {
      if (hk.startsWith(token) && String(map[hk] || '').trim()) return String(map[hk]).trim();
    }
  }
  return '';
}

function normalizePhone(raw: string) {
  let s = String(raw || '').trim();
  if (s.startsWith('p:')) s = s.slice(2);
  const d = s.replace(/\D/g, '');
  if (d.length < 10) return '';
  if (d.length === 10) return `+91${d}`;
  if (d.length === 12 && d.startsWith('91')) return `+${d}`;
  return `+${d}`;
}

function cleanCourse(v: string) {
  return String(v || '')
    .replace(/_/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export type MetaSheetPullResult = {
  totalRows: number;
  created: number;
  updated: number;
  skipped: number;
  failed: number;
  errors: string[];
  sampleCreated: string[];
};

export async function pullMetaLeadsFromCsv(csvText: string): Promise<MetaSheetPullResult> {
  const table = parseCsv(csvText);
  const result: MetaSheetPullResult = {
    totalRows: Math.max(0, table.length - 1),
    created: 0,
    updated: 0,
    skipped: 0,
    failed: 0,
    errors: [],
    sampleCreated: [],
  };
  if (table.length < 2) return result;

  const headers = table[0].map(normHeader);
  for (let r = 1; r < table.length; r++) {
    const cells = table[r];
    const map: Record<string, string> = {};
    for (let c = 0; c < headers.length; c++) {
      if (!headers[c]) continue;
      map[headers[c]] = String(cells[c] ?? '');
    }

    const name = clean(pick(map, 'full_name', 'name', 'student_name'));
    const phone = normalizePhone(pick(map, 'phone_number', 'phone', 'mobile'));
    const whatsapp = normalizePhone(pick(map, 'whatsapp_number', 'whatsapp', 'wa')) || phone;
    const email = clean(pick(map, 'email'));
    const state = clean(pick(map, 'state'));
    const course = cleanCourse(
      pick(
        map,
        'which_course_are_you_interested_in?_आप_किस_कोर्स_में_दाखिला_लेना_चाहते_हैं?',
        'which_course_are_you_interested_in',
        'course',
        'interested_course',
      ),
    );
    const eduType = cleanCourse(
      pick(
        map,
        'which_type_of_education_are_you_looking_for?_आप_किस_प्रकार_की_शिक्षा_प्राप्त_करना_चाहते_हैं?',
        'which_type_of_education_are_you_looking_for',
      ),
    );
    const qualification = clean(pick(map, 'education_level', 'qualification'));
    const metaId = clean(pick(map, 'id', 'lead_id', 'leadgen_id')).replace(/^l:/, '');
    const campaign = clean(pick(map, 'campaign_name'));
    const adName = clean(pick(map, 'ad_name'));
    const formName = clean(pick(map, 'form_name'));
    const platform = clean(pick(map, 'platform'));
    const createdTime = clean(pick(map, 'created_time'));
    const leadStatus = clean(pick(map, 'lead_status'));

    if (/^<?test lead/i.test(name) || /dummy data/i.test(name) || /dummy data/i.test(phone)) {
      result.skipped++;
      continue;
    }
    if (!name || phone10(phone).length < 10) {
      result.skipped++;
      continue;
    }

    const note = [
      metaId ? `Meta ID: ${metaId}` : '',
      campaign ? `Campaign: ${campaign}` : '',
      adName ? `Ad: ${adName}` : '',
      formName ? `Form: ${formName}` : '',
      platform ? `Platform: ${platform}` : '',
      eduType ? `Education type: ${eduType}` : '',
      createdTime ? `Created: ${createdTime}` : '',
      leadStatus ? `Sheet status: ${leadStatus}` : '',
    ]
      .filter(Boolean)
      .join(' | ');

    try {
      const { lead, created } = await createLeadIfNew({
        studentName: name,
        phone,
        email,
        source: 'Meta Ads',
        provider: 'Google Sheets Pull API',
        interestedCourse: course || undefined,
        state,
        qualification: qualification || undefined,
        externalId: metaId || undefined,
        note: note || undefined,
        utm: {
          utm_source: 'meta',
          utm_medium: 'lead_ads_sheet_pull',
          utm_campaign: campaign || adName || '',
          utm_term: platform || '',
          utm_content: adName || '',
        },
      });
      if (created) {
        result.created++;
        if (result.sampleCreated.length < 8) result.sampleCreated.push(`${lead.id}:${name}`);
        if (phone10(whatsapp).length >= 10 && phone10(whatsapp) !== phone10(phone)) {
          try {
            const { getRecord, upsertRecord } = await import('@/lib/crm');
            const current = await getRecord('leads', lead.id);
            if (current) await upsertRecord('leads', lead.id, { ...current, whatsapp: phone10(whatsapp) });
          } catch {
            /* ignore */
          }
        }
      } else {
        result.updated++;
      }
    } catch (e: any) {
      result.failed++;
      if (result.errors.length < 10) {
        result.errors.push(`Row ${r + 1} (${name}): ${e?.message || 'failed'}`);
      }
    }
  }
  return result;
}

export async function fetchSheetCsv(sheetUrlOrId: string): Promise<string> {
  const url = sheetCsvExportUrl(sheetUrlOrId);
  if (!url) throw new Error('Invalid Google Sheet URL. Paste the full sheet link.');
  const res = await fetch(url, {
    redirect: 'follow',
    headers: { 'User-Agent': 'VidyaMargCRM/1.0' },
  });
  const text = await res.text();
  if (!res.ok) {
    throw new Error(
      `Could not download sheet (HTTP ${res.status}). Share the sheet as "Anyone with the link → Viewer".`,
    );
  }
  if (/<!DOCTYPE html|<html/i.test(text.slice(0, 200))) {
    throw new Error(
      'Google returned a login/HTML page instead of CSV. Make the sheet public: Share → Anyone with the link → Viewer.',
    );
  }
  return text;
}
