/**
 * Vidya Marg — Meta Lead Google Sheet → CRM
 * -----------------------------------------
 * Paste this into: Google Sheet → Extensions → Apps Script
 *
 * What it does:
 *  1) New Meta lead row → POSTs to CRM immediately
 *  2) Menu "Vidya Marg CRM" → Sync All Existing Leads (current rows)
 *  3) Every 5 minutes backup scan for any unsynced rows
 *
 * Sheet columns expected (Meta Lead Ads export):
 *  id, created_time, ad_id, ad_name, adset_id, adset_name,
 *  campaign_id, campaign_name, form_id, form_name, is_organic, platform,
 *  which_type_of_education_..., which_course_..., full_name, email,
 *  education_level, phone_number, whatsapp_number, state, lead_status
 *
 * Adds tracking columns at the end: crm_status | crm_lead_id | crm_synced_at | crm_error
 */

// ===== CONFIG — change only if your CRM domain changes =====
var CRM_SUBMIT_URL = 'https://crm.vidyamarg.com/api/leads/submit';
var CRM_SOURCE = 'Meta Ads';
var CRM_PROVIDER = 'Google Sheets Meta';
var SHEET_NAME = ''; // blank = first/active sheet; or set e.g. 'Sheet1'
var BACKUP_MINUTES = 5;

// Tracking columns appended if missing
var TRACK_COLS = ['crm_status', 'crm_lead_id', 'crm_synced_at', 'crm_error'];

// ---------------------------------------------------------------------------
// Web App endpoints (optional) — your deployed URL can trigger sync
// URL: https://script.google.com/macros/s/.../exec
//   GET  /exec              → sync pending/failed rows
//   GET  /exec?mode=all     → sync ALL rows
//   POST /exec              → same as pending
// ---------------------------------------------------------------------------
function doGet(e) {
  return runWebSync_(e);
}

function doPost(e) {
  return runWebSync_(e);
}

function runWebSync_(e) {
  var mode = '';
  try {
    mode = String((e && e.parameter && e.parameter.mode) || '').toLowerCase();
  } catch (err) {}
  var onlyPending = mode !== 'all';
  var result = syncRows_({ onlyPending: onlyPending });
  return ContentService.createTextOutput(
    JSON.stringify({
      ok: true,
      mode: onlyPending ? 'pending' : 'all',
      sent: result.sent,
      skipped: result.skipped,
      failed: result.failed,
      total: result.total,
    })
  ).setMimeType(ContentService.MimeType.JSON);
}

// ---------------------------------------------------------------------------
// Menu
// ---------------------------------------------------------------------------
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Vidya Marg CRM')
    .addItem('1) Setup triggers (auto sync)', 'setupTriggers')
    .addItem('2) Sync ALL existing leads now', 'syncAllExistingLeads')
    .addItem('3) Sync only NEW / failed rows', 'syncPendingLeads')
    .addSeparator()
    .addItem('Test CRM connection', 'testCrmConnection')
    .addToUi();
}

/**
 * Run once after pasting the script.
 * Creates: onChange trigger + time-driven backup every BACKUP_MINUTES.
 */
function setupTriggers() {
  var ss = SpreadsheetApp.getActive();
  var triggers = ScriptApp.getProjectTriggers();
  for (var i = 0; i < triggers.length; i++) {
    var h = triggers[i].getHandlerFunction();
    if (h === 'onSheetChange' || h === 'syncPendingLeads') {
      ScriptApp.deleteTrigger(triggers[i]);
    }
  }

  ScriptApp.newTrigger('onSheetChange')
    .forSpreadsheet(ss)
    .onChange()
    .create();

  ScriptApp.newTrigger('syncPendingLeads')
    .timeBased()
    .everyMinutes(BACKUP_MINUTES)
    .create();

  SpreadsheetApp.getUi().alert(
    'Triggers ready.\n\n' +
      '• New rows will auto-send to CRM\n' +
      '• Backup scan every ' +
      BACKUP_MINUTES +
      ' minutes\n\n' +
      'Now run: Vidya Marg CRM → Sync ALL existing leads now'
  );
}

function testCrmConnection() {
  var res = UrlFetchApp.fetch(CRM_SUBMIT_URL, {
    method: 'post',
    contentType: 'application/json',
    muteHttpExceptions: true,
    payload: JSON.stringify({
      studentName: 'CRM Connection Test',
      phone: '9999999999',
      email: 'test-connection@vidyamarg.local',
      source: CRM_SOURCE,
      provider: CRM_PROVIDER,
      message: 'Apps Script connectivity test — safe to ignore/delete',
      hp: 'skip', // honeypot → CRM ignores silently if supported; still proves reachability
    }),
  });
  SpreadsheetApp.getUi().alert('CRM HTTP ' + res.getResponseCode() + '\n\n' + res.getContentText().slice(0, 500));
}

// ---------------------------------------------------------------------------
// Triggers
// ---------------------------------------------------------------------------
function onSheetChange(e) {
  try {
    // Meta appends rows — catch INSERT_ROW / EDIT
    var t = e && e.changeType ? String(e.changeType) : '';
    if (t && t !== 'INSERT_ROW' && t !== 'EDIT' && t !== 'OTHER') return;
    syncPendingLeads();
  } catch (err) {
    console.error('onSheetChange: ' + err);
  }
}

// ---------------------------------------------------------------------------
// Sync
// ---------------------------------------------------------------------------
function syncAllExistingLeads() {
  var result = syncRows_({ onlyPending: false });
  SpreadsheetApp.getUi().alert(
    'Sync complete\n\nSent: ' +
      result.sent +
      '\nSkipped: ' +
      result.skipped +
      '\nFailed: ' +
      result.failed +
      '\nTotal rows: ' +
      result.total
  );
}

function syncPendingLeads() {
  syncRows_({ onlyPending: true });
}

function syncRows_(opts) {
  var onlyPending = !!(opts && opts.onlyPending);
  var sheet = getLeadSheet_();
  ensureTrackingColumns_(sheet);

  var values = sheet.getDataRange().getValues();
  if (values.length < 2) {
    return { sent: 0, skipped: 0, failed: 0, total: 0 };
  }

  var headers = values[0].map(function (h) {
    return String(h || '').trim();
  });
  var idx = indexHeaders_(headers);
  var track = trackingIndexes_(headers);

  var sent = 0,
    skipped = 0,
    failed = 0;

  for (var r = 1; r < values.length; r++) {
    var row = values[r];
    if (isEmptyRow_(row, idx)) {
      skipped++;
      continue;
    }

    var status = String(row[track.crm_status] || '').toUpperCase();
    if (onlyPending && (status === 'OK' || status === 'SYNCED' || status === 'DUPLICATE')) {
      skipped++;
      continue;
    }

    var payload = buildPayload_(row, idx);
    if (!payload) {
      writeTrack_(sheet, r + 1, track, 'SKIP', '', 'Missing name/phone or test lead');
      skipped++;
      continue;
    }

    try {
      var res = UrlFetchApp.fetch(CRM_SUBMIT_URL, {
        method: 'post',
        contentType: 'application/json',
        muteHttpExceptions: true,
        payload: JSON.stringify(payload),
      });
      var code = res.getResponseCode();
      var bodyText = res.getContentText() || '';
      var body = {};
      try {
        body = JSON.parse(bodyText);
      } catch (e) {}

      if (code >= 200 && code < 300 && (body.status === 'success' || body.leadId)) {
        var mark = body.created === false ? 'DUPLICATE' : 'OK';
        writeTrack_(sheet, r + 1, track, mark, body.leadId || '', '');
        sent++;
      } else {
        writeTrack_(
          sheet,
          r + 1,
          track,
          'FAIL',
          '',
          'HTTP ' + code + ' ' + (body.error || bodyText).toString().slice(0, 180)
        );
        failed++;
      }
    } catch (err) {
      writeTrack_(sheet, r + 1, track, 'FAIL', '', String(err).slice(0, 180));
      failed++;
    }

    // gentle pacing for UrlFetch quotas on large backfills
    if (sent > 0 && sent % 20 === 0) Utilities.sleep(300);
  }

  return { sent: sent, skipped: skipped, failed: failed, total: values.length - 1 };
}

// ---------------------------------------------------------------------------
// Mapping (Meta sheet → CRM)
// ---------------------------------------------------------------------------
function buildPayload_(row, idx) {
  var name = clean_(cell_(row, idx, ['full_name', 'name', 'student_name']));
  var phoneRaw = clean_(cell_(row, idx, ['phone_number', 'phone', 'mobile']));
  var waRaw = clean_(cell_(row, idx, ['whatsapp_number', 'whatsapp', 'wa']));
  var email = clean_(cell_(row, idx, ['email']));
  var state = clean_(cell_(row, idx, ['state']));
  var course = cleanCourse_(cell_(row, idx, [
    'which_course_are_you_interested_in?_आप_किस_कोर्स_में_दाखिला_लेना_चाहते_हैं?',
    'which_course_are_you_interested_in',
    'course',
    'interested_course',
  ]));
  var eduType = cleanCourse_(cell_(row, idx, [
    'which_type_of_education_are_you_looking_for?_आप_किस_प्रकार_की_शिक्षा_प्राप्त_करना_चाहते_हैं?',
    'which_type_of_education_are_you_looking_for',
    'education_type',
  ]));
  var qualification = clean_(cell_(row, idx, ['education_level', 'qualification']));
  var metaId = clean_(cell_(row, idx, ['id', 'lead_id', 'leadgen_id']));
  var campaign = clean_(cell_(row, idx, ['campaign_name']));
  var adName = clean_(cell_(row, idx, ['ad_name']));
  var formName = clean_(cell_(row, idx, ['form_name']));
  var platform = clean_(cell_(row, idx, ['platform']));
  var createdTime = clean_(cell_(row, idx, ['created_time']));
  var leadStatus = clean_(cell_(row, idx, ['lead_status']));

  // Skip Meta test / dummy rows
  if (/^<?test lead/i.test(name) || /dummy data/i.test(name) || /dummy data/i.test(phoneRaw)) {
    return null;
  }

  var phone = normalizePhone_(phoneRaw);
  var whatsapp = normalizePhone_(waRaw) || phone;
  if (!name || !phone || digitsOnly_(phone).length < 10) return null;

  var noteParts = [];
  if (metaId) noteParts.push('Meta ID: ' + metaId);
  if (campaign) noteParts.push('Campaign: ' + campaign);
  if (adName) noteParts.push('Ad: ' + adName);
  if (formName) noteParts.push('Form: ' + formName);
  if (platform) noteParts.push('Platform: ' + platform);
  if (eduType) noteParts.push('Education type: ' + eduType);
  if (createdTime) noteParts.push('Created: ' + createdTime);
  if (leadStatus) noteParts.push('Sheet status: ' + leadStatus);

  return {
    studentName: name,
    name: name,
    phone: phone,
    whatsapp: whatsapp,
    email: email,
    state: state,
    course: course,
    interestedCourse: course,
    qualification: qualification,
    source: CRM_SOURCE,
    provider: CRM_PROVIDER,
    externalId: metaId.replace(/^l:/, ''),
    message: noteParts.join(' | '),
    utm_source: 'meta',
    utm_medium: 'lead_ads_sheet',
    utm_campaign: campaign || adName || '',
    utm_content: adName || '',
    utm_term: platform || '',
  };
}

function normalizePhone_(raw) {
  var s = String(raw || '').trim();
  // Meta often stores as p:+9198...
  if (s.indexOf('p:') === 0) s = s.slice(2);
  s = s.replace(/[^\d+]/g, '');
  var d = digitsOnly_(s);
  if (d.length < 10) return '';
  if (d.length === 10) return '+91' + d;
  if (d.length === 12 && d.indexOf('91') === 0) return '+' + d;
  return '+' + d;
}

function cleanCourse_(v) {
  return String(v || '')
    .replace(/_/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function clean_(v) {
  return String(v == null ? '' : v)
    .replace(/[\u0000-\u001f]/g, ' ')
    .trim();
}

function digitsOnly_(s) {
  return String(s || '').replace(/\D/g, '');
}

function cell_(row, idx, names) {
  for (var i = 0; i < names.length; i++) {
    var key = String(names[i]).toLowerCase();
    if (idx[key] != null) return row[idx[key]];
    // partial match for long bilingual Meta headers
    for (var h in idx) {
      if (h.indexOf(key) === 0 || key.indexOf(h) === 0) return row[idx[h]];
    }
  }
  // fuzzy: find header that starts with first English token
  for (var j = 0; j < names.length; j++) {
    var token = String(names[j]).toLowerCase().split(/[?_]/)[0];
    if (token.length < 8) continue;
    for (var hh in idx) {
      if (hh.indexOf(token) === 0) return row[idx[hh]];
    }
  }
  return '';
}

function indexHeaders_(headers) {
  var idx = {};
  for (var i = 0; i < headers.length; i++) {
    var h = String(headers[i] || '')
      .trim()
      .toLowerCase();
    if (!h) continue;
    idx[h] = i;
  }
  return idx;
}

function trackingIndexes_(headers) {
  var out = {};
  for (var i = 0; i < TRACK_COLS.length; i++) {
    var name = TRACK_COLS[i];
    var found = -1;
    for (var c = 0; c < headers.length; c++) {
      if (String(headers[c]).trim().toLowerCase() === name) {
        found = c;
        break;
      }
    }
    out[name] = found;
  }
  return out;
}

function ensureTrackingColumns_(sheet) {
  var lastCol = Math.max(sheet.getLastColumn(), 1);
  var headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0].map(function (h) {
    return String(h || '').trim().toLowerCase();
  });
  for (var i = 0; i < TRACK_COLS.length; i++) {
    var name = TRACK_COLS[i];
    if (headers.indexOf(name) === -1) {
      lastCol++;
      sheet.getRange(1, lastCol).setValue(name);
      headers.push(name);
    }
  }
}

function writeTrack_(sheet, rowNumber, track, status, leadId, err) {
  if (track.crm_status >= 0) sheet.getRange(rowNumber, track.crm_status + 1).setValue(status);
  if (track.crm_lead_id >= 0) sheet.getRange(rowNumber, track.crm_lead_id + 1).setValue(leadId || '');
  if (track.crm_synced_at >= 0)
    sheet.getRange(rowNumber, track.crm_synced_at + 1).setValue(new Date().toISOString());
  if (track.crm_error >= 0) sheet.getRange(rowNumber, track.crm_error + 1).setValue(err || '');
}

function isEmptyRow_(row, idx) {
  var name = clean_(cell_(row, idx, ['full_name', 'name']));
  var phone = clean_(cell_(row, idx, ['phone_number', 'phone']));
  var id = clean_(cell_(row, idx, ['id']));
  return !name && !phone && !id;
}

function getLeadSheet_() {
  var ss = SpreadsheetApp.getActive();
  if (SHEET_NAME) {
    var named = ss.getSheetByName(SHEET_NAME);
    if (named) return named;
  }
  return ss.getSheets()[0];
}
