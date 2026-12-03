'use client'

import React, { useState, useEffect } from 'react';
import { useCRM } from '../../context/CRMContext';
import { api } from '../../services/api';
import {
  Globe, Code2, Copy, Check, Send, Sparkles, Link2, CheckCircle,
  FileSpreadsheet, Facebook, Settings, ChevronDown, ChevronUp,
  ExternalLink, Zap, ArrowRight, Webhook, AlertTriangle, RefreshCw,
  Server, Database, Phone, Mail, User, BookOpen, Building,
} from 'lucide-react';

type Tab = 'website' | 'custom-form' | 'google-sheets' | 'meta-ads';

export const WebsiteIntegration: React.FC = () => {
  const { leads, universities, courses, submitWebsiteLead, setSelectedLeadId, syncNow } = useCRM();
  const [activeTab, setActiveTab] = useState<Tab>('website');
  const [copied, setCopied] = useState<string | null>(null);

  // Website form simulator
  const [testName, setTestName] = useState('Ankit Raj');
  const [testPhone, setTestPhone] = useState('9876501928');
  const [testEmail, setTestEmail] = useState('ankit.raj@gmail.com');
  const [testUni, setTestUni] = useState(universities[0]?.name || 'Amity University Online');
  const [testCourse, setTestCourse] = useState(courses[0]?.title || 'Online MBA (Dual Specialization)');
  const [utmSource, setUtmSource] = useState('Google Ads');
  const [utmMedium, setUtmMedium] = useState('cpc');
  const [utmCampaign, setUtmCampaign] = useState('mba-admission-autumn-2026');
  const [lastSubmittedId, setLastSubmittedId] = useState<string | null>(null);

  // Custom form test
  const [customResult, setCustomResult] = useState<string | null>(null);
  const [customBusy, setCustomBusy] = useState(false);

  // Google Sheets
  const [sheetsUrl, setSheetsUrl] = useState('');
  const [sheetsEnabled, setSheetsEnabled] = useState(false);
  const [sheetsMsg, setSheetsMsg] = useState('');
  const [sheetsSyncing, setSheetsSyncing] = useState(false);
  const [sheetsSyncResult, setSheetsSyncResult] = useState('');

  // Meta Ads sheet pull API
  const [metaSheetUrl, setMetaSheetUrl] = useState('');
  const [metaSheetEnabled, setMetaSheetEnabled] = useState(true);
  const [metaCronSecret, setMetaCronSecret] = useState('');
  const [metaPullMsg, setMetaPullMsg] = useState('');
  const [metaPulling, setMetaPulling] = useState(false);
  const [metaLastResult, setMetaLastResult] = useState('');

  const copyCode = (code: string, key: string) => {
    navigator.clipboard.writeText(code);
    setCopied(key);
    setTimeout(() => setCopied(null), 2000);
  };

  const handleTestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const id = submitWebsiteLead({
      studentName: testName, phone: testPhone, whatsapp: testPhone, email: testEmail,
      preferredUniversity: testUni, interestedCourse: testCourse, source: 'Website',
      utm: { utm_source: utmSource, utm_medium: utmMedium, utm_campaign: utmCampaign, utm_term: '' },
    });
    setLastSubmittedId(id);
  };

  const testCustomForm = async () => {
    setCustomBusy(true);
    setCustomResult(null);
    try {
      const res = await api<any>('/api/leads/submit', {
        method: 'POST', json: { studentName: 'Custom Form Test', phone: '9876543299', email: 'custom@test.com', course: 'Online MBA', source: 'Custom Form Test' },
      });
      setCustomResult(`✅ Success! Lead ID: ${res.leadId} (Created: ${res.created})`);
    } catch (e: any) {
      setCustomResult(`❌ Error: ${e?.message || 'Failed'}`);
    } finally { setCustomBusy(false); }
  };

  // Load Google Sheets config
  useEffect(() => {
    void api<{ url: string; enabled: boolean }>('/api/integrations/google-sheets').then((r) => {
      setSheetsUrl(r.url || ''); setSheetsEnabled(r.enabled || false);
    }).catch(() => undefined);
  }, []);

  const saveSheets = async () => {
    setSheetsMsg('Saving...');
    try {
      await api('/api/integrations/google-sheets', { method: 'POST', json: { action: 'save_config', url: sheetsUrl, enabled: sheetsEnabled } });
      setSheetsMsg('✅ Saved! Google Sheets integration ' + (sheetsEnabled ? 'enabled' : 'disabled') + '.');
    } catch (e: any) { setSheetsMsg('❌ Error: ' + (e?.message || 'Save failed')); }
  };

  const syncSheets = async () => {
    setSheetsSyncing(true); setSheetsSyncResult('');
    try {
      const res = await api<{ synced: number; failed: number; total: number }>('/api/integrations/google-sheets', { method: 'POST', json: { action: 'sync' } });
      setSheetsSyncResult(`✅ Synced ${res.synced}/${res.total} leads (${res.failed} failed)`);
    } catch (e: any) { setSheetsSyncResult('❌ Error: ' + (e?.message || 'Sync failed')); }
    finally { setSheetsSyncing(false); }
  };

  useEffect(() => {
    void api<{
      sheetUrl: string;
      enabled: boolean;
      hasCronSecret: boolean;
      lastPullAt?: string | null;
      lastResult?: any;
    }>('/api/integrations/meta-sheet')
      .then((r) => {
        setMetaSheetUrl(r.sheetUrl || '');
        setMetaSheetEnabled(r.enabled !== false);
        if (r.lastResult) {
          setMetaLastResult(
            `Last pull ${r.lastPullAt || ''}: created ${r.lastResult.created}, updated ${r.lastResult.updated}, skipped ${r.lastResult.skipped}, failed ${r.lastResult.failed}`,
          );
        }
      })
      .catch(() => undefined);
  }, []);

  const saveMetaSheet = async () => {
    setMetaPullMsg('Saving...');
    try {
      const res = await api<{ cronSecret?: string }>('/api/integrations/meta-sheet', {
        method: 'POST',
        json: {
          action: 'save_config',
          sheetUrl: metaSheetUrl,
          enabled: metaSheetEnabled,
          cronSecret: metaCronSecret || undefined,
        },
      });
      if (res.cronSecret) setMetaCronSecret(res.cronSecret);
      setMetaPullMsg('✅ Saved. Sheet must be: Share → Anyone with the link → Viewer');
    } catch (e: any) {
      setMetaPullMsg('❌ ' + (e?.message || 'Save failed'));
    }
  };

  const pullMetaSheet = async () => {
    setMetaPulling(true);
    setMetaPullMsg('Pulling leads from Google Sheet...');
    try {
      const res = await api<{ result: any }>('/api/integrations/meta-sheet', {
        method: 'POST',
        json: { action: 'pull', sheetUrl: metaSheetUrl },
      });
      const r = res.result || {};
      setMetaLastResult(
        `created ${r.created}, updated ${r.updated}, skipped ${r.skipped}, failed ${r.failed}` +
          (r.sampleCreated?.length ? ` | ${r.sampleCreated.join(', ')}` : '') +
          (r.errors?.length ? ` | errors: ${r.errors.join('; ')}` : ''),
      );
      setMetaPullMsg('✅ Pull complete');
      void syncNow?.();
    } catch (e: any) {
      setMetaPullMsg('❌ ' + (e?.message || 'Pull failed'));
    } finally {
      setMetaPulling(false);
    }
  };

  const tabs: { id: Tab; label: string; icon: React.ComponentType<{ className?: string }>; color: string }[] = [
    { id: 'website', label: 'Website Form', icon: Globe, color: 'sky' },
    { id: 'custom-form', label: 'Custom Lead Form', icon: Code2, color: 'emerald' },
    { id: 'google-sheets', label: 'Google Sheets', icon: FileSpreadsheet, color: 'amber' },
    { id: 'meta-ads', label: 'FB Meta Ads → Sheet → CRM', icon: Facebook, color: 'blue' },
  ];

  const websiteFormCode = `<!-- Vidya Marg CRM — Website Lead Capture Form -->
<!-- Add this to vidyamarg.com contact/admission form -->
<form id="vm-lead-form" onsubmit="return vmSubmitLead(event)">
  <input type="text" id="name" placeholder="Student Name" required />
  <input type="tel" id="phone" placeholder="10-digit Mobile" required />
  <input type="email" id="email" placeholder="Email" />
  <select id="course">
    <option>Online MBA (Dual Specialization)</option>
    <option>Online MCA</option>
    <option>Online BBA</option>
  </select>
  <select id="university">
    <option>Amity University Online</option>
    <option>Chandigarh University (CU Online)</option>
  </select>
  <input type="text" id="city" placeholder="City" />
  <textarea id="message" placeholder="Your message"></textarea>
  <!-- Anti-spam honeypot (keep hidden) -->
  <input type="text" name="hp" style="display:none" />
  <button type="submit">Submit Enquiry</button>
</form>

<script>
async function vmSubmitLead(e) {
  e.preventDefault();
  var params = new URLSearchParams(window.location.search);
  var res = await fetch('https://YOUR-CRM-DOMAIN.com/api/leads/submit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      studentName: document.getElementById('name').value,
      phone: document.getElementById('phone').value,
      email: document.getElementById('email').value,
      course: document.getElementById('course').value,
      university: document.getElementById('university').value,
      city: document.getElementById('city').value,
      message: document.getElementById('message').value,
      source: 'Website',
      utm_source: params.get('utm_source') || 'direct',
      utm_medium: params.get('utm_medium') || 'website',
      utm_campaign: params.get('utm_campaign') || '',
    })
  });
  var data = await res.json();
  if (data.status === 'success') {
    alert(data.message);
    document.getElementById('vm-lead-form').reset();
  } else {
    alert('Submission failed: ' + (data.error || 'Please call us.'));
  }
  return false;
}
</script>`;

  const customFormCode = `// Custom Lead Capture — POST /api/leads/submit
// No auth required. CORS enabled. Works from any website/app.

fetch('https://YOUR-CRM-DOMAIN.com/api/leads/submit', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    studentName: 'Ramesh Kumar',    // REQUIRED
    phone: '9876543210',            // REQUIRED (10+ digits)
    email: 'ramesh@gmail.com',      // optional
    course: 'Online MBA',           // optional
    university: 'Amity University', // optional
    city: 'Patna',                  // optional
    state: 'Bihar',                 // optional
    message: 'I want admission',    // optional
    source: 'Google Ads',           // optional (default: 'Custom Form')
    // UTM auto-capture from URL params:
    utm_source: 'google',
    utm_medium: 'cpc',
    utm_campaign: 'mba-2026',
  })
})
.then(r => r.json())
.then(d => console.log(d.leadId, d.created))
.catch(e => console.error(e));

// Response: { status: 'success', leadId: 'VM01C260001', created: true }
// Anti-spam: add 'hp' field — if filled, silently ignored`;

  const sheetsAppsScript = `function doPost(e) {
  var sheet = SpreadsheetApp.getActiveSheet();
  var data = JSON.parse(e.postData.contents);
  sheet.appendRow([
    new Date(),
    data.studentId || '',
    data.studentName || '',
    data.phone || '',
    data.email || '',
    data.course || '',
    data.university || '',
    data.stage || '',
    data.source || '',
    data.city || '',
    data.state || '',
    data.assignedCounsellor || '',
  ]);
  return ContentService.createTextOutput(
    JSON.stringify({status: 'ok'}))
    .setMimeType(ContentService.MimeType.JSON);
}`;

  const metaSheetToCrmSteps = `Meta Sheet → CRM Pull API (no Apps Script needed)

1) Google Sheet → Share → Anyone with the link → Viewer
2) Paste sheet URL in CRM Meta Ads tab → Save
3) Click "Pull leads from Sheet now"
4) Optional cron every 5–15 min:
   GET https://crm.vidyamarg.com/api/integrations/meta-sheet?secret=YOUR_SECRET

API:
  POST /api/integrations/meta-sheet  { "action": "save_config", "sheetUrl": "...", "enabled": true }
  POST /api/integrations/meta-sheet  { "action": "pull" }
  GET  /api/integrations/meta-sheet?secret=...   (auto pull)`;

  return (
    <div className="space-y-4 pb-12">
      {/* Header */}
      <div className="bg-[var(--vm-surface)] p-5 rounded-lg border border-zinc-200 dark:border-zinc-800">
        <div className="flex items-center gap-2">
          <Globe className="w-5 h-5 text-zinc-600 dark:text-zinc-300" />
          <span className="text-xs px-2.5 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 font-bold border border-zinc-200 dark:border-zinc-800">vidyamarg.com API & Integrations</span>
        </div>
        <h1 className="text-xl font-black text-zinc-900 dark:text-zinc-50 tracking-tight mt-1.5">Lead Capture & Integration Hub</h1>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">Website forms, custom APIs, Google Sheets, and Meta Ads — all flowing into Vidya Marg CRM</p>
      </div>

      {/* Tab Bar */}
      <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap transition-all border ${
                activeTab === tab.id
                  ? tab.color === 'sky' ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border-zinc-200 dark:border-zinc-800'
                  : tab.color === 'emerald' ? 'bg-zinc-900/15 text-zinc-700 dark:text-zinc-200 border-zinc-200 dark:border-zinc-800'
                  : tab.color === 'amber' ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 border-zinc-200 dark:border-zinc-800'
                  : 'bg-blue-500/15 text-blue-300 border-blue-500/30'
                  : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400 border-zinc-300 dark:border-zinc-700 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50'
              }`}>
              <Icon className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* === TAB 1: Website Form === */}
      {activeTab === 'website' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Simulator */}
          <div className="p-5 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-zinc-200 dark:border-zinc-800">
              <h2 className="text-sm font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
                <Globe className="w-4 h-4 text-zinc-600 dark:text-zinc-300" /> Website Form Simulator
                <span className="text-[10px] px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 font-mono">POST /api/leads/submit</span>
              </h2>
            </div>
            <form onSubmit={handleTestSubmit} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[11px] text-zinc-700 dark:text-zinc-200 font-semibold">Student Name *</label>
                  <input type="text" required value={testName} onChange={(e) => setTestName(e.target.value)} className="w-full mt-1 bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-900 dark:text-zinc-50" />
                </div>
                <div>
                  <label className="text-[11px] text-zinc-700 dark:text-zinc-200 font-semibold">Phone *</label>
                  <input type="tel" required value={testPhone} onChange={(e) => setTestPhone(e.target.value)} className="w-full mt-1 bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-900 dark:text-zinc-50" />
                </div>
              </div>
              <div>
                <label className="text-[11px] text-zinc-700 dark:text-zinc-200 font-semibold">Email *</label>
                <input type="email" required value={testEmail} onChange={(e) => setTestEmail(e.target.value)} className="w-full mt-1 bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-900 dark:text-zinc-50" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[11px] text-zinc-700 dark:text-zinc-200 font-semibold">University / College</label>
                  <select value={testUni} onChange={(e) => setTestUni(e.target.value)} className="w-full mt-1 bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-900 dark:text-zinc-50">
                    {universities.map((u) => <option key={u.id} value={u.name}>{u.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-[11px] text-zinc-700 dark:text-zinc-200 font-semibold">Course</label>
                  <select value={testCourse} onChange={(e) => setTestCourse(e.target.value)} className="w-full mt-1 bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-900 dark:text-zinc-50">
                    {courses.map((c) => <option key={c.id} value={c.title}>{c.title}</option>)}
                  </select>
                </div>
              </div>
              <div className="p-3 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 space-y-2">
                <div className="text-[10px] font-bold text-zinc-600 dark:text-zinc-300 uppercase flex items-center gap-1"><Link2 className="w-3 h-3" /> UTM Tracking</div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <input type="text" value={utmSource} onChange={(e) => setUtmSource(e.target.value)} placeholder="utm_source" className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg px-2.5 py-1 text-zinc-800 dark:text-zinc-100 font-mono" />
                  <input type="text" value={utmMedium} onChange={(e) => setUtmMedium(e.target.value)} placeholder="utm_medium" className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg px-2.5 py-1 text-zinc-800 dark:text-zinc-100 font-mono" />
                  <input type="text" value={utmCampaign} onChange={(e) => setUtmCampaign(e.target.value)} placeholder="utm_campaign" className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg px-2.5 py-1 text-zinc-800 dark:text-zinc-100 font-mono" />
                </div>
              </div>
              <button type="submit" className="w-full py-2.5 rounded-xl bg-[var(--vm-surface)] text-zinc-900 dark:text-zinc-50 font-bold text-xs flex items-center justify-center gap-2">
                <Send className="w-3.5 h-3.5" /> Simulate Website Submission
              </button>
            </form>
            {lastSubmittedId && (
              <div className="p-3 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-700 dark:text-zinc-200 flex items-center justify-between">
                <span>✓ Lead captured: <strong className="font-mono text-zinc-800 dark:text-zinc-100">{leads.find(l => l.id === lastSubmittedId)?.studentId}</strong></span>
                <button onClick={() => setSelectedLeadId(lastSubmittedId)} className="px-2.5 py-1 rounded-lg bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black font-bold text-[11px]">View Profile</button>
              </div>
            )}
          </div>

          {/* Code Snippet */}
          <div className="p-5 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-bold text-zinc-800 dark:text-zinc-100 flex items-center gap-2"><Code2 className="w-4 h-4 text-zinc-700 dark:text-zinc-200" /> Embed Code — Copy to vidyamarg.com</h2>
              <button onClick={() => copyCode(websiteFormCode, 'website')} className="text-xs text-zinc-700 dark:text-zinc-200 hover:underline flex items-center gap-1 font-semibold">
                {copied === 'website' ? <Check className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" /> : <Copy className="w-3.5 h-3.5" />}
                {copied === 'website' ? 'Copied' : 'Copy'}
              </button>
            </div>
            <pre className="p-3 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-[10px] font-mono text-zinc-700 dark:text-zinc-200 overflow-x-auto max-h-80 scrollbar-thin">{websiteFormCode}</pre>
            <div className="p-3 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-[11px] text-zinc-700 dark:text-zinc-200 space-y-1">
              <div><strong>Endpoint:</strong> POST <code className="text-zinc-700 dark:text-zinc-200">/api/leads/submit</code> (no auth, CORS enabled)</div>
              <div><strong>Required:</strong> studentName, phone (10+ digits)</div>
              <div><strong>Auto:</strong> UTM capture, phone dedup, WhatsApp welcome message</div>
              <div><strong>Anti-spam:</strong> Hidden <code className="text-zinc-700 dark:text-zinc-200">hp</code> field — if filled, silently ignored</div>
            </div>
          </div>
        </div>
      )}

      {/* === TAB 2: Custom Lead Form === */}
      {activeTab === 'custom-form' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="p-5 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-4">
            <h2 className="text-sm font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2"><Code2 className="w-4 h-4 text-zinc-700 dark:text-zinc-200" /> Custom Lead Capture API</h2>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">A public, no-auth API endpoint for capturing leads from ANY source — mobile apps, landing pages, third-party forms, Zapier, etc.</p>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {[
                { label: 'Endpoint', value: 'POST /api/leads/submit' },
                { label: 'Auth', value: 'None (public)' },
                { label: 'CORS', value: 'Enabled (*)' },
                { label: 'Rate Limit', value: '30/hour per IP' },
                { label: 'Required', value: 'name, phone' },
                { label: 'Anti-spam', value: 'Honeypot (hp)' },
              ].map((item) => (
                <div key={item.label} className="p-2 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800">
                  <div className="text-[9px] text-zinc-500 dark:text-zinc-400 font-bold uppercase">{item.label}</div>
                  <div className="text-zinc-700 dark:text-zinc-200 font-mono text-[11px]">{item.value}</div>
                </div>
              ))}
            </div>
            <button onClick={() => void testCustomForm()} disabled={customBusy} className="w-full py-2.5 rounded-xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black font-bold text-xs flex items-center justify-center gap-2 disabled:opacity-50">
              <Zap className="w-3.5 h-3.5" /> {customBusy ? 'Testing...' : 'Test API Now'}
            </button>
            {customResult && <div className="p-2.5 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-700 dark:text-zinc-200">{customResult}</div>}
          </div>
          <div className="p-5 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-bold text-zinc-800 dark:text-zinc-100 flex items-center gap-2"><Code2 className="w-4 h-4 text-zinc-700 dark:text-zinc-200" /> API Code Example</h2>
              <button onClick={() => copyCode(customFormCode, 'custom')} className="text-xs text-zinc-700 dark:text-zinc-200 hover:underline flex items-center gap-1">
                {copied === 'custom' ? <Check className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" /> : <Copy className="w-3.5 h-3.5" />}
                {copied === 'custom' ? 'Copied' : 'Copy'}
              </button>
            </div>
            <pre className="p-3 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-[10px] font-mono text-zinc-700 dark:text-zinc-200 overflow-x-auto max-h-80 scrollbar-thin">{customFormCode}</pre>
          </div>
        </div>
      )}

      {/* === TAB 3: Google Sheets === */}
      {activeTab === 'google-sheets' && (
        <div className="space-y-4">
          <div className="p-5 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-4">
            <h2 className="text-sm font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2"><FileSpreadsheet className="w-4 h-4 text-zinc-700 dark:text-zinc-200" /> Google Sheets Integration</h2>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">Sync all CRM leads to a Google Sheet. Setup takes 2 minutes — no coding on your website needed.</p>

            {/* Step 1 */}
            <div className="p-3 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 space-y-2">
              <div className="text-xs font-bold text-zinc-800 dark:text-zinc-100">Step 1: Create Google Apps Script</div>
              <p className="text-[10px] text-zinc-500 dark:text-zinc-400">Go to <a href="https://script.google.com" target="_blank" rel="noreferrer" className="text-zinc-600 dark:text-zinc-300 underline inline-flex items-center gap-0.5">script.google.com <ExternalLink className="w-2.5 h-2.5" /></a> → New Project → paste this:</p>
              <div className="relative">
                <pre className="p-2.5 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 text-[9px] text-zinc-700 dark:text-zinc-200 overflow-x-auto max-h-40 scrollbar-thin font-mono">{sheetsAppsScript}</pre>
                <button onClick={() => copyCode(sheetsAppsScript, 'gs-script')} className="absolute top-1.5 right-1.5 p-1 rounded bg-zinc-100 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200">
                  {copied === 'gs-script' ? <Check className="w-3 h-3 text-zinc-700 dark:text-zinc-200" /> : <Copy className="w-3 h-3" />}
                </button>
              </div>
            </div>

            {/* Step 2 */}
            <div className="p-3 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800">
              <div className="text-xs font-bold text-zinc-800 dark:text-zinc-100 mb-1">Step 2: Deploy as Web App</div>
              <p className="text-[10px] text-zinc-500 dark:text-zinc-400">Deploy → New deployment → Web app → Execute as: <strong>Me</strong> → Who has access: <strong>Anyone</strong> → Copy the URL</p>
            </div>

            {/* Step 3 */}
            <div className="p-3 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 space-y-2">
              <div className="text-xs font-bold text-zinc-800 dark:text-zinc-100">Step 3: Paste URL & Enable</div>
              <div className="flex gap-2 items-center flex-wrap">
                <input type="text" value={sheetsUrl} onChange={(e) => setSheetsUrl(e.target.value)} placeholder="https://script.google.com/macros/s/AKfyccc.../exec" className="flex-1 min-w-[200px] px-3 py-2 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 text-xs text-zinc-900 dark:text-zinc-50 font-mono" />
                <label className="flex items-center gap-1.5 text-xs text-zinc-700 dark:text-zinc-200 cursor-pointer">
                  <input type="checkbox" checked={sheetsEnabled} onChange={(e) => setSheetsEnabled(e.target.checked)} className="w-4 h-4 accent-blue-600" /> Enable
                </label>
              </div>
              <div className="flex gap-2">
                <button onClick={() => void saveSheets()} className="px-3 py-1.5 rounded-lg bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black text-xs font-bold">Save Config</button>
                <button onClick={() => void syncSheets()} disabled={sheetsSyncing || !sheetsUrl} className="px-3 py-1.5 rounded-lg bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black text-xs font-bold disabled:opacity-50">
                  {sheetsSyncing ? 'Syncing...' : 'Sync All Leads Now'}
                </button>
              </div>
              {sheetsMsg && <div className="text-[11px] text-zinc-700 dark:text-zinc-200">{sheetsMsg}</div>}
              {sheetsSyncResult && <div className="text-[11px] text-zinc-700 dark:text-zinc-200">{sheetsSyncResult}</div>}
            </div>
          </div>
        </div>
      )}

      {/* === TAB 4: Meta Ads → Sheet → CRM === */}
      {activeTab === 'meta-ads' && (
        <div className="space-y-4">
          {/* Workflow Diagram */}
          <div className="p-5 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-4">
            <h2 className="text-sm font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2"><Facebook className="w-4 h-4 text-blue-400" /> Meta Ads → Google Sheet → CRM API</h2>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">CRM khud Google Sheet se leads pull karega. Apps Script ki zarurat nahi — sirf sheet link Viewer public rakho.</p>

            <div className="flex items-center gap-2 flex-wrap justify-center py-3">
              <div className="flex flex-col items-center gap-1 p-3 rounded-xl bg-blue-500/10 border border-blue-500/30">
                <Facebook className="w-5 h-5 text-blue-400" />
                <span className="text-[10px] font-bold text-blue-300">Meta Lead Ads</span>
              </div>
              <ArrowRight className="w-4 h-4 text-zinc-400 dark:text-zinc-500" />
              <div className="flex flex-col items-center gap-1 p-3 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
                <FileSpreadsheet className="w-5 h-5 text-zinc-700 dark:text-zinc-200" />
                <span className="text-[10px] font-bold text-zinc-800 dark:text-zinc-100">Google Sheet</span>
              </div>
              <ArrowRight className="w-4 h-4 text-zinc-400 dark:text-zinc-500" />
              <div className="flex flex-col items-center gap-1 p-3 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
                <Webhook className="w-5 h-5 text-zinc-600 dark:text-zinc-300" />
                <span className="text-[10px] font-bold text-zinc-700 dark:text-zinc-200">Pull API</span>
                <span className="text-[9px] text-zinc-500 dark:text-zinc-400">/api/integrations/meta-sheet</span>
              </div>
              <ArrowRight className="w-4 h-4 text-zinc-400 dark:text-zinc-500" />
              <div className="flex flex-col items-center gap-1 p-3 rounded-xl bg-zinc-900/10 border border-zinc-200 dark:border-zinc-800">
                <Database className="w-5 h-5 text-zinc-700 dark:text-zinc-200" />
                <span className="text-[10px] font-bold text-zinc-700 dark:text-zinc-200">CRM</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="p-5 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-3">
              <h3 className="text-xs font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2"><Settings className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" /> Sheet URL + Pull</h3>
              <p className="text-[10px] text-zinc-500 dark:text-zinc-400">Sheet → Share → <strong className="text-zinc-700 dark:text-zinc-200">Anyone with the link → Viewer</strong>, phir URL paste karo.</p>
              <input
                type="text"
                value={metaSheetUrl}
                onChange={(e) => setMetaSheetUrl(e.target.value)}
                placeholder="https://docs.google.com/spreadsheets/d/..../edit#gid=0"
                className="w-full px-3 py-2 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-50 font-mono"
              />
              <input
                type="text"
                value={metaCronSecret}
                onChange={(e) => setMetaCronSecret(e.target.value)}
                placeholder="Cron secret (auto-generated on Save if blank)"
                className="w-full px-3 py-2 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-50 font-mono"
              />
              <label className="flex items-center gap-1.5 text-xs text-zinc-700 dark:text-zinc-200 cursor-pointer">
                <input type="checkbox" checked={metaSheetEnabled} onChange={(e) => setMetaSheetEnabled(e.target.checked)} className="w-4 h-4 accent-blue-600" />
                Enable auto-pull via cron secret
              </label>
              <div className="flex gap-2 flex-wrap">
                <button onClick={() => void saveMetaSheet()} className="px-3 py-1.5 rounded-lg bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black text-xs font-bold">Save</button>
                <button onClick={() => void pullMetaSheet()} disabled={metaPulling || !metaSheetUrl} className="px-3 py-1.5 rounded-lg bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black text-xs font-bold disabled:opacity-50">
                  {metaPulling ? 'Pulling...' : 'Pull leads from Sheet now'}
                </button>
              </div>
              {metaPullMsg && <div className="text-[11px] text-zinc-700 dark:text-zinc-200">{metaPullMsg}</div>}
              {metaLastResult && <div className="text-[11px] text-zinc-700 dark:text-zinc-200">{metaLastResult}</div>}
              {metaCronSecret && (
                <div className="p-2.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-[10px] text-zinc-500 dark:text-zinc-400 break-all">
                  Cron URL: <code className="text-zinc-700 dark:text-zinc-200">https://crm.vidyamarg.com/api/integrations/meta-sheet?secret={metaCronSecret}</code>
                </div>
              )}
            </div>

            <div className="space-y-3">
              <div className="p-5 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-zinc-800 dark:text-zinc-100 flex items-center gap-2"><Code2 className="w-4 h-4 text-zinc-700 dark:text-zinc-200" /> API notes</h3>
                  <button onClick={() => copyCode(metaSheetToCrmSteps, 'meta')} className="text-xs text-zinc-700 dark:text-zinc-200 hover:underline flex items-center gap-1">
                    {copied === 'meta' ? <Check className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" /> : <Copy className="w-3.5 h-3.5" />}
                    {copied === 'meta' ? 'Copied' : 'Copy'}
                  </button>
                </div>
                <pre className="p-3 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-[9px] font-mono text-zinc-700 dark:text-zinc-200 overflow-x-auto max-h-56 scrollbar-thin whitespace-pre-wrap">{metaSheetToCrmSteps}</pre>
              </div>
              <div className="p-4 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 space-y-2">
                <h3 className="text-xs font-bold text-zinc-800 dark:text-zinc-100 flex items-center gap-1.5"><AlertTriangle className="w-3.5 h-3.5" /> Checklist</h3>
                <div className="space-y-1.5 text-[11px] text-zinc-700 dark:text-zinc-200">
                  {[
                    'Sheet Share → Anyone with the link → Viewer',
                    'Paste full Google Sheet URL here and Save',
                    'Click Pull leads from Sheet now',
                    'Duplicate phones update existing lead (no double create)',
                    'Cron secret URL se har 5–15 min auto pull',
                  ].map((step, i) => (
                    <div key={i} className="flex items-start gap-2">
                      <span className="w-4 h-4 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 text-[9px] font-bold flex items-center justify-center shrink-0 mt-0.5">{i + 1}</span>
                      <span>{step}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
