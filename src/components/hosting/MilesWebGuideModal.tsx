'use client'

import React, { useState } from 'react';
import { useCRM } from '../../context/CRMContext';
import {
  Server,
  X,
  Copy,
  Check,
  Download,
  Database,
  Terminal,
  ShieldCheck,
  ExternalLink,
  Sparkles,
} from 'lucide-react';

export const MilesWebGuideModal: React.FC = () => {
  const { isMilesWebModalOpen, setIsMilesWebModalOpen } = useCRM();
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'deploy' | 'phases'>('deploy');

  if (!isMilesWebModalOpen) return null;

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const htaccessContent = `# Apache .htaccess configuration for Vidya Marg CRM on MilesWeb Hosting
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /
  RewriteRule ^index\\.html$ - [L]
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteCond %{REQUEST_FILENAME} !-l
  RewriteRule . /index.html [L]
</IfModule>

# Security Headers & GZIP Compression
<IfModule mod_headers.c>
  Header set X-Content-Type-Options "nosniff"
  Header set X-Frame-Options "SAMEORIGIN"
  Header set X-XSS-Protection "1; mode=block"
</IfModule>
<IfModule mod_deflate.c>
  AddOutputFilterByType DEFLATE text/plain text/html text/xml text/css application/xml application/xhtml+xml application/rss+xml application/javascript application/x-javascript
</IfModule>`;

  const sqlSchema = `-- ========================================================
-- Vidya Marg CRM Production SQL Schema
-- Compatible with PostgreSQL & MySQL (MilesWeb cPanel Database)
-- ========================================================

CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    role VARCHAR(50) NOT NULL,
    phone VARCHAR(50),
    partner_id VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS universities (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    short_name VARCHAR(100),
    code VARCHAR(50),
    location VARCHAR(255),
    ugc_status VARCHAR(100),
    naac_grade VARCHAR(20),
    website VARCHAR(255),
    admission_status VARCHAR(50) DEFAULT 'Open'
);

CREATE TABLE IF NOT EXISTS courses (
    id VARCHAR(50) PRIMARY KEY,
    university_id VARCHAR(50) REFERENCES universities(id),
    title VARCHAR(255) NOT NULL,
    duration VARCHAR(50),
    mode VARCHAR(50) DEFAULT 'Online',
    total_fee DECIMAL(12,2) NOT NULL,
    registration_fee DECIMAL(10,2) DEFAULT 0,
    semester_fee DECIMAL(10,2) NOT NULL,
    scholarship_upto DECIMAL(10,2) DEFAULT 0
);

CREATE TABLE IF NOT EXISTS b2b_partners (
    id VARCHAR(50) PRIMARY KEY,
    business_name VARCHAR(255) NOT NULL,
    partner_name VARCHAR(255) NOT NULL,
    phone VARCHAR(50) NOT NULL,
    email VARCHAR(255) NOT NULL,
    state VARCHAR(100),
    district VARCHAR(100),
    p_share_rate VARCHAR(100),
    status VARCHAR(50) DEFAULT 'Active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS leads (
    id VARCHAR(50) PRIMARY KEY,
    student_name VARCHAR(255) NOT NULL,
    phone VARCHAR(50) NOT NULL,
    whatsapp VARCHAR(50),
    email VARCHAR(255),
    state VARCHAR(100),
    district VARCHAR(100),
    interested_course VARCHAR(255),
    preferred_university VARCHAR(255),
    stage VARCHAR(50) NOT NULL DEFAULT 'NEW',
    lead_score INT DEFAULT 50,
    source VARCHAR(50) DEFAULT 'Website',
    partner_id VARCHAR(50) REFERENCES b2b_partners(id),
    assigned_counsellor_id VARCHAR(50) REFERENCES users(id),
    total_fee DECIMAL(12,2) DEFAULT 0,
    expected_commission DECIMAL(10,2) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS student_documents (
    id VARCHAR(50) PRIMARY KEY,
    lead_id VARCHAR(50) REFERENCES leads(id),
    doc_type VARCHAR(100) NOT NULL,
    status VARCHAR(50) DEFAULT 'Pending Upload',
    file_url VARCHAR(500),
    verified_by VARCHAR(255),
    verified_at TIMESTAMP
);

CREATE TABLE IF NOT EXISTS payments (
    id VARCHAR(50) PRIMARY KEY,
    lead_id VARCHAR(50) REFERENCES leads(id),
    type VARCHAR(100) NOT NULL,
    amount DECIMAL(12,2) NOT NULL,
    payment_mode VARCHAR(50),
    transaction_id VARCHAR(255),
    status VARCHAR(50) DEFAULT 'Successful',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS commission_ledger (
    id VARCHAR(50) PRIMARY KEY,
    student_lead_id VARCHAR(50) REFERENCES leads(id),
    university_share_amount DECIMAL(12,2) NOT NULL,
    partner_p_share_amount DECIMAL(12,2) DEFAULT 0,
    vidya_marg_margin DECIMAL(12,2) NOT NULL,
    partner_id VARCHAR(50) REFERENCES b2b_partners(id),
    status VARCHAR(50) DEFAULT 'PENDING',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
`;

  const downloadSQL = () => {
    const blob = new Blob([sqlSchema], { type: 'text/sql' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'vidyamarg_crm_schema.sql';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-zinc-50 dark:bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 w-full max-w-3xl max-h-[90vh] rounded-xl shadow-2xl flex flex-col overflow-hidden text-zinc-900 dark:text-zinc-50">
        {/* Header */}
        <div className="p-5 bg-zinc-50 dark:bg-black border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-zinc-900/10 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center text-zinc-700 dark:text-zinc-200">
              <Server className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-50">
                MilesWeb Hosting Server Deployment Blueprint
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Production deployment instructions for MilesWeb cPanel, Node.js & Database
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsMilesWebModalOpen(false)}
            className="p-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="px-6 bg-zinc-50 dark:bg-black border-b border-zinc-200 dark:border-zinc-800 flex gap-2 text-xs shrink-0">
          <button
            onClick={() => setActiveTab('deploy')}
            className={`py-3 px-3 font-semibold border-b-2 transition-all ${
              activeTab === 'deploy'
                ? 'border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 font-bold'
                : 'border-transparent text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-100 dark:text-zinc-100'
            }`}
          >
            Server Deployment & cPanel
          </button>
          <button
            onClick={() => setActiveTab('phases')}
            className={`py-3 px-3 font-semibold border-b-2 transition-all ${
              activeTab === 'phases'
                ? 'border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 font-bold'
                : 'border-transparent text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-100 dark:text-zinc-100'
            }`}
          >
            7-Phase Rollout Architecture (Master Spec)
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 overflow-y-auto">
          {activeTab === 'phases' ? (
            <div className="space-y-4">
              <div className="p-4 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 space-y-1">
                <div className="text-xs font-bold text-zinc-800 dark:text-zinc-100 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />
                  <span>Vidya Marg CRM Complete 7-Phase Rollout Architecture</span>
                </div>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-relaxed">
                  All 7 phases are architected and actively working inside this production system with strict B2B partner isolation and real admissions workflows.
                </p>
              </div>

              <div className="space-y-3">
                {[
                  {
                    num: 'Phase 1',
                    title: 'Authentication + Admin + University/Course Master + Student + Lead + Kanban',
                    status: 'Completed & Active',
                    details: 'Multi-role authentication (Admin, Counsellor, Partner), University/Course master control, Universal Single Student ID (VM01P260001/VM01C260001) architecture, and interactive drag-and-drop Kanban Funnel.',
                    badge: 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border-zinc-200 dark:border-zinc-800',
                  },
                  {
                    num: 'Phase 2',
                    title: 'Counsellor + Follow-ups + Applications + Documents + Payments',
                    status: 'Completed & Active',
                    details: 'Counsellor daily calling queue, overdue tracking, document verification desk, payment receipts recording, application PRN generation, and 360° student modal.',
                    badge: 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border-zinc-200 dark:border-zinc-800',
                  },
                  {
                    num: 'Phase 3',
                    title: 'B2B Partner Portal + Partner Lead Submission + P-Share',
                    status: 'Completed & Active',
                    details: 'Strict tenant isolation! Partners log in with Partner Code (e.g. VM01P), submit student leads, view only their students, and see contracted P-Share without seeing internal Vidya Marg margins.',
                    badge: 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border-zinc-200 dark:border-zinc-800',
                  },
                  {
                    num: 'Phase 4',
                    title: 'vidyamarg.com API + Website Lead Capture + UTM Tracking',
                    status: 'Completed & Active',
                    details: 'REST API lead ingestion endpoints (POST /api/leads), copyable embed forms, JavaScript widget, WordPress PHP connector, and UTM campaign source attribution.',
                    badge: 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border-zinc-200 dark:border-zinc-800',
                  },
                  {
                    num: 'Phase 5',
                    title: 'WhatsApp + Email Automation + Dynamic Lead Scoring',
                    status: 'Completed & Active',
                    details: 'Automated welcome WhatsApp message, instant course prospectus delivery, smart scoring engine (0-100 score + Hot/Warm/Cold tags), and multi-day drip follow-ups.',
                    badge: 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border-zinc-200 dark:border-zinc-800',
                  },
                  {
                    num: 'Phase 6',
                    title: 'Commission Engine + Payouts + Advanced Analytics',
                    status: 'Completed & Active',
                    details: 'Separate university commission vs partner P-share calculations, payout lifecycle (Pending → Eligible → Approved → Processing → Paid), and Channel ROI analytics table.',
                    badge: 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border-zinc-200 dark:border-zinc-800',
                  },
                  {
                    num: 'Phase 7',
                    title: 'Mobile/PWA + Advanced Automation + Fast Search',
                    status: 'Completed & Active',
                    details: 'Instant global search (⌘K) with role-based visibility, mobile-responsive layout, and exportable CSV student records.',
                    badge: 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border-zinc-200 dark:border-zinc-800',
                  },
                ].map((phase, i) => (
                  <div key={i} className="p-4 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 border border-zinc-300 dark:border-zinc-700">
                          {phase.num}
                        </span>
                        <span className="text-xs font-bold text-zinc-900 dark:text-zinc-50">{phase.title}</span>
                      </div>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${phase.badge}`}>
                        {phase.status}
                      </span>
                    </div>
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400 pl-1 leading-relaxed">
                      {phase.details}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <>
              {/* Quick Steps */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                <div className="p-4 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 space-y-1">
                  <div className="font-bold text-zinc-700 dark:text-zinc-200">Step 1: Build Assets</div>
                  <p className="text-zinc-500 dark:text-zinc-400 text-[11px]">
                    Run <code className="text-zinc-800 dark:text-zinc-100">npm run build</code> locally to produce the production-optimized <code className="text-zinc-800 dark:text-zinc-100">dist/</code> bundle.
                  </p>
                </div>
                <div className="p-4 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 space-y-1">
                  <div className="font-bold text-zinc-600 dark:text-zinc-300">Step 2: Upload to cPanel</div>
                  <p className="text-zinc-500 dark:text-zinc-400 text-[11px]">
                    In MilesWeb cPanel File Manager, upload all files to <code className="text-zinc-700 dark:text-zinc-200">public_html/</code> (or subdomain e.g. <code className="text-zinc-700 dark:text-zinc-200">crm.vidyamarg.com</code>).
                  </p>
                </div>
                <div className="p-4 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 space-y-1">
                  <div className="font-bold text-zinc-700 dark:text-zinc-200">Step 3: Setup Node or .htaccess</div>
                  <p className="text-zinc-500 dark:text-zinc-400 text-[11px]">
                    Use cPanel &quot;Setup Node.js App&quot; or upload the provided <code className="text-zinc-700 dark:text-zinc-200">.htaccess</code> for instant client-side routing.
                  </p>
                </div>
              </div>

              {/* Apache .htaccess Snippet */}
              <div className="p-4 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
                    <Terminal className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />
                    <span>MilesWeb public_html/.htaccess (Routing & Security)</span>
                  </span>
                  <button
                    onClick={() => handleCopy(htaccessContent, 'htaccess')}
                    className="text-xs text-zinc-700 dark:text-zinc-200 hover:underline flex items-center gap-1 font-semibold"
                  >
                    {copiedKey === 'htaccess' ? <Check className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedKey === 'htaccess' ? 'Copied' : 'Copy .htaccess'}</span>
                  </button>
                </div>
                <pre className="p-3 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-[11px] font-mono text-zinc-700 dark:text-zinc-200 overflow-x-auto max-h-36">
                  {htaccessContent}
                </pre>
              </div>

              {/* Database SQL Schema */}
              <div className="p-4 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
                    <Database className="w-4 h-4 text-zinc-600 dark:text-zinc-300" />
                    <span>MilesWeb Database SQL Schema (PostgreSQL / MySQL)</span>
                  </span>
                  <button
                    onClick={downloadSQL}
                    className="px-3 py-1 bg-zinc-900 hover:bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black font-bold text-xs rounded-lg flex items-center gap-1"
                  >
                    <Download className="w-3 h-3" />
                    <span>Download .sql File</span>
                  </button>
                </div>
                <pre className="p-3 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-[11px] font-mono text-zinc-700 dark:text-zinc-200 overflow-x-auto max-h-40">
                  {sqlSchema}
                </pre>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
