'use client'

import React, { useState, useRef, useEffect } from 'react';
import { useCRM } from '../../context/CRMContext';
import { api } from '../../services/api';
import { VMLogo } from '../common/VMLogo';
import {
  HelpCircle,
  Server,
  MessageSquare,
  Bot,
  Users,
  Coins,
  Copy,
  Check,
  Download,
  ExternalLink,
  Terminal,
  Database,
  ShieldCheck,
  Sparkles,
  BookOpen,
  Search,
  Laptop,
  Globe,
  FileText,
  Mail,
  Phone,
  CheckCircle2,
  ChevronRight,
  Code,
} from 'lucide-react';

export const HelpCenter: React.FC = () => {
  const { openWhatsAppWebModal, currentUser } = useCRM();
  const [activeTab, setActiveTab] = useState<'hosting' | 'whatsapp' | 'automation' | 'pipeline' | 'b2b' | 'faq' | 'ai'>('hosting');
  const isSuperAdmin = currentUser.role === 'SUPER_ADMIN';
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2500);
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

CREATE TABLE IF NOT EXISTS student_leads (
    id VARCHAR(50) PRIMARY KEY,
    student_id VARCHAR(50) UNIQUE NOT NULL,
    student_name VARCHAR(255) NOT NULL,
    phone VARCHAR(50) NOT NULL,
    whatsapp VARCHAR(50),
    email VARCHAR(255),
    interested_course VARCHAR(255) NOT NULL,
    preferred_university VARCHAR(255) NOT NULL,
    stage VARCHAR(50) NOT NULL DEFAULT 'NEW',
    lead_score INT DEFAULT 50,
    source VARCHAR(50) NOT NULL,
    partner_id VARCHAR(50) REFERENCES b2b_partners(id),
    total_fee DECIMAL(12,2) DEFAULT 0,
    assigned_counsellor_id VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);`;

  return (
    <div className="space-y-6 pb-12 max-w-7xl mx-auto">
      {/* Top Banner */}
      <div className="bg-[var(--vm-surface)] p-6 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center font-bold">
              <HelpCircle className="w-4 h-4" />
            </div>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 font-bold border border-zinc-200 dark:border-zinc-800">
              Vidya Marg Knowledge Base
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-zinc-900 dark:text-zinc-50 tracking-tight mt-1.5">
            Help & Documentation Centre
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Complete technical manuals for MilesWeb server hosting, non-API WhatsApp Web setup, Drag & Drop automation, and B2B partner distribution.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search guides, setup..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-300 dark:border-zinc-700 text-xs text-zinc-900 dark:text-zinc-50 placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>
      </div>

      {/* Nav Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none border-b border-zinc-200 dark:border-zinc-800 text-xs">
        {[
          { id: 'hosting', label: 'Production Server & cPanel Setup', icon: Server },
          { id: 'whatsapp', label: 'WhatsApp Web (Non-API) Guide', icon: MessageSquare },
          { id: 'automation', label: 'Drag & Drop Automation Engine', icon: Bot },
          { id: 'pipeline', label: 'Sales Funnel & CRM Workflows', icon: Users },
          { id: 'b2b', label: 'B2B Partner P-Share & Reseller Links', icon: Coins },
          { id: 'faq', label: 'Technical FAQs & Support', icon: HelpCircle },
          ...(isSuperAdmin ? [{ id: 'ai' as const, label: 'AI Assistant', icon: Sparkles }] : []),
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl whitespace-nowrap font-bold transition-all ${
                isActive
                  ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black shadow-md shadow-zinc-200 dark:shadow-black/40'
                  : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: MILESWEB SERVER & HOSTING */}
      {activeTab === 'hosting' && (
        <div className="space-y-6 animate-fadeIn">
          {/* Overview Callout */}
          <div className="p-5 rounded-lg bg-[var(--vm-surface)] border border-zinc-200 dark:border-zinc-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <Server className="w-5 h-5 text-zinc-700 dark:text-zinc-200" />
                <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-50">MilesWeb Production Server Deployment Guide</h2>
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                Vidya Marg CRM is built with React 19 + TypeScript on Vite. It compiles into a 100% static production bundle ready to be uploaded to MilesWeb cPanel <code className="bg-zinc-50 dark:bg-black px-1.5 py-0.5 rounded text-zinc-700 dark:text-zinc-200 font-mono">public_html</code>.
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <a
                href="https://www.milesweb.in/login"
                target="_blank"
                rel="noreferrer"
                className="px-3.5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:text-black dark:hover:bg-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all"
              >
                <span>MilesWeb cPanel Login</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Step by Step Setup Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-2">
              <div className="w-7 h-7 rounded-lg bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 flex items-center justify-center font-bold text-xs">
                1
              </div>
              <h3 className="font-bold text-sm text-zinc-900 dark:text-zinc-50">Step 1: Production Build</h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                Run the build command in the root project directory to generate the optimized static distribution folder:
              </p>
              <div className="p-2.5 rounded-xl bg-zinc-50 dark:bg-black font-mono text-xs text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
                <span>npm run build</span>
                <button
                  onClick={() => handleCopy('npm run build', 'build_cmd')}
                  className="text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50"
                >
                  {copiedKey === 'build_cmd' ? <Check className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
              <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                This compiles assets into the <code className="text-zinc-700 dark:text-zinc-200">/dist</code> directory.
              </div>
            </div>

            <div className="p-4 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-2">
              <div className="w-7 h-7 rounded-lg bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 flex items-center justify-center font-bold text-xs">
                2
              </div>
              <h3 className="font-bold text-sm text-zinc-900 dark:text-zinc-50">Step 2: Upload to MilesWeb</h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                Log in to MilesWeb cPanel → <strong>File Manager</strong> → Navigate to <code className="text-zinc-700 dark:text-zinc-200">public_html</code> (or subdomain folder like <code className="text-zinc-700 dark:text-zinc-200">crm.vidyamarg.com</code>).
              </p>
              <div className="text-[11px] text-zinc-500 dark:text-zinc-400 space-y-1">
                <div>• Upload all contents of <code className="text-zinc-700 dark:text-zinc-200">dist/</code> directly into <code className="text-zinc-700 dark:text-zinc-200">public_html</code>.</div>
                <div>• Ensure <code className="text-zinc-700 dark:text-zinc-200">index.html</code> is in the root of <code className="text-zinc-700 dark:text-zinc-200">public_html</code>.</div>
              </div>
            </div>

            <div className="p-4 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-2">
              <div className="w-7 h-7 rounded-lg bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 flex items-center justify-center font-bold text-xs">
                3
              </div>
              <h3 className="font-bold text-sm text-zinc-900 dark:text-zinc-50">Step 3: SSL & DNS Verification</h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                In MilesWeb cPanel, go to <strong>SSL/TLS Status</strong> → Click <strong>Run AutoSSL</strong> to activate free Let&apos;s Encrypt SSL certificate for HTTPS.
              </p>
              <div className="text-[11px] text-zinc-500 dark:text-zinc-400 space-y-1">
                <div>• Point Domain A-Record to MilesWeb Server IP.</div>
                <div>• Point CNAME <code className="text-zinc-800 dark:text-zinc-100">www</code> to <code className="text-zinc-800 dark:text-zinc-100">vidyamarg.com</code>.</div>
              </div>
            </div>
          </div>

          {/* Apache .htaccess Section */}
          <div className="p-5 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />
                  <span>Apache .htaccess Configuration (Required for SPA Route Fallback)</span>
                </h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                  Save this as <code className="text-zinc-700 dark:text-zinc-200">.htaccess</code> inside <code className="text-zinc-700 dark:text-zinc-200">public_html</code> so refreshing pages like /kanban or /inbox doesn&apos;t return 404.
                </p>
              </div>

              <button
                onClick={() => handleCopy(htaccessContent, 'htaccess')}
                className="px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-100 text-xs font-semibold flex items-center gap-1.5 border border-zinc-300 dark:border-zinc-700"
              >
                {copiedKey === 'htaccess' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" />
                    <span className="text-zinc-700 dark:text-zinc-200">Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy .htaccess</span>
                  </>
                )}
              </button>
            </div>

            <pre className="p-3.5 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-[11px] font-mono text-zinc-700 dark:text-zinc-200 overflow-x-auto leading-relaxed select-text">
              {htaccessContent}
            </pre>
          </div>

          {/* Production SQL Database Schema */}
          <div className="p-5 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
                  <Database className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />
                  <span>Production SQL Database Schema (MySQL / PostgreSQL)</span>
                </h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                  Execute this script in MilesWeb cPanel <strong>phpMyAdmin</strong> or PostgreSQL terminal to initialize all tables.
                </p>
              </div>

              <button
                onClick={() => handleCopy(sqlSchema, 'sql')}
                className="px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-100 text-xs font-semibold flex items-center gap-1.5 border border-zinc-300 dark:border-zinc-700"
              >
                {copiedKey === 'sql' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" />
                    <span className="text-zinc-700 dark:text-zinc-200">Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy SQL Schema</span>
                  </>
                )}
              </button>
            </div>

            <pre className="p-3.5 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-[11px] font-mono text-zinc-700 dark:text-zinc-200 overflow-x-auto max-h-64 leading-relaxed select-text">
              {sqlSchema}
            </pre>
          </div>
        </div>
      )}

      {/* TAB 2: WHATSAPP WEB NON-API */}
      {activeTab === 'whatsapp' && (
        <div className="space-y-6 animate-fadeIn">
          <div className="p-5 rounded-lg bg-[var(--vm-surface)] border border-zinc-200 dark:border-zinc-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-zinc-700 dark:text-zinc-200" />
                <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-50">Non-API Direct WhatsApp Business Integration</h2>
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                Zero Meta token costs, zero Cloud API setup delays. Directly link counselor official WhatsApp Business devices and chat with students in browser.
              </p>
            </div>

            <button
              onClick={() => openWhatsAppWebModal()}
              className="px-4 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:text-black dark:hover:bg-white font-bold text-xs flex items-center gap-1.5 shadow-sm shrink-0"
            >
              <Laptop className="w-3.5 h-3.5" />
              <span>Open WhatsApp Web Desk</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-2.5">
              <h3 className="font-bold text-sm text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />
                <span>How Device Pairing Works</span>
              </h3>
              <ol className="list-decimal list-inside space-y-1.5 text-zinc-500 dark:text-zinc-400 leading-relaxed text-[11px]">
                <li>Counselor opens <strong>WhatsApp Business</strong> on their Android / iOS smartphone.</li>
                <li>Tap <strong>Settings (or ⋮ Three Dots)</strong> → <strong>Linked Devices</strong>.</li>
                <li>Tap <strong>Link a Device</strong> and point camera to scan QR code on <code className="text-zinc-700 dark:text-zinc-200">web.whatsapp.com</code>.</li>
                <li>Once paired, all links triggered from Vidya Marg CRM will dispatch directly with the student&apos;s phone number and pre-filled message!</li>
              </ol>
            </div>

            <div className="p-4 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-2.5">
              <h3 className="font-bold text-sm text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />
                <span>Anti-Spam & Meta Ban Prevention</span>
              </h3>
              <ul className="list-disc list-inside space-y-1.5 text-zinc-500 dark:text-zinc-400 leading-relaxed text-[11px]">
                <li><strong>No bulk automated blasts:</strong> CRM uses a controlled 1-by-1 queue with customizable pauses.</li>
                <li><strong>Personalized dynamic tags:</strong> Every message contains unique variables (<code>&#123;student_name&#125;</code>, <code>&#123;student_id&#125;</code>, <code>&#123;course&#125;</code>) to prevent identical hash filters.</li>
                <li><strong>Opt-in student conversations:</strong> Only message students who registered on vidyamarg.com or submitted through authorized partners.</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: WORKFLOW AUTOMATION */}
      {activeTab === 'automation' && (
        <div className="space-y-4 animate-fadeIn text-xs">
          <div className="p-5 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-2">
            <div className="flex items-center gap-2">
              <Bot className="w-5 h-5 text-zinc-700 dark:text-zinc-200" />
              <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-50">Visual Drag & Drop Workflow Automation Studio</h3>
            </div>
            <p className="text-zinc-500 dark:text-zinc-400 leading-relaxed text-xs">
              Vidya Marg CRM features a node-based automation canvas where you can link <strong>Triggers</strong> (e.g. Lead Stage changes to Fee Pending), <strong>Conditions</strong> (e.g. Lead Score &gt; 75), and <strong>Actions</strong> (e.g. Send 1-by-1 WhatsApp Web reminder with 0% EMI calculation).
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 space-y-1">
              <div className="font-bold text-zinc-800 dark:text-zinc-100 text-xs">1. Triggers (⚡)</div>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                Stage change, new inbound lead, document pending milestone, or scheduled daily reminder cron.
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 space-y-1">
              <div className="font-bold text-zinc-700 dark:text-zinc-200 text-xs">2. Conditions (🔍)</div>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                Lead stage filter, target university, minimum lead score, or unpaid fee balance threshold.
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 space-y-1">
              <div className="font-bold text-zinc-700 dark:text-zinc-200 text-xs">3. Actions (🚀)</div>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                1-by-1 WhatsApp Web launch queue, auto stage progression, counselor assignment, or task creation.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: CRM PIPELINE */}
      {activeTab === 'pipeline' && (
        <div className="space-y-4 animate-fadeIn text-xs">
          <div className="p-5 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-2">
            <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-50">Sales Pipeline Stages & Lead Lifecycle</h3>
            <p className="text-zinc-500 dark:text-zinc-400 text-xs leading-relaxed">
              Every prospective student moves through defined admission stages in the Kanban and Unified Inbox:
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {[
              { stage: 'NEW', desc: 'Fresh inquiry ingested from Website, Google Ads, or B2B Partner.' },
              { stage: 'CONTACTED', desc: 'Counsellor made first phone call or sent introduction WhatsApp.' },
              { stage: 'QUALIFIED', desc: 'Academic eligibility (50% in graduation / 12th) confirmed.' },
              { stage: 'INTERESTED', desc: 'Student reviewed prospectus and requested fee/EMI structure.' },
              { stage: 'COUNSELLING', desc: 'In-depth university comparison & specialization selection.' },
              { stage: 'APPLICATION_STARTED', desc: 'University application form generated with reference ID.' },
              { stage: 'DOCUMENTS_PENDING', desc: 'Awaiting 10th, 12th, degree marksheets, or Aadhaar copy.' },
              { stage: 'DOCUMENT_VERIFICATION', desc: 'Desk review of marksheets against UGC-DEB eligibility.' },
              { stage: 'FEE_PENDING', desc: '1st Semester tuition fee due for seat allocation.' },
              { stage: 'FEE_PAID', desc: 'Receipt confirmed via NetBanking, UPI, or Avanse 0% EMI.' },
              { stage: 'ADMISSION_CONFIRMED', desc: 'University PRN enrollment generated & LMS access granted.' },
              { stage: 'LOST', desc: 'Lead opted out or enrolled in regular offline university.' },
            ].map((item) => (
              <div key={item.stage} className="p-3 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 space-y-1">
                <span className="font-mono font-bold text-zinc-800 dark:text-zinc-100 text-[11px]">{item.stage}</span>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: B2B PARTNERS & COMMISSIONS */}
      {activeTab === 'b2b' && (
        <div className="space-y-4 animate-fadeIn text-xs">
          <div className="p-5 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-2">
            <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-50">B2B Partner P-Share & Reseller Architecture</h3>
            <p className="text-zinc-500 dark:text-zinc-400 text-xs leading-relaxed">
              Vidya Marg operates an isolated multi-tenant architecture ensuring B2B consultancies (e.g. ABC Education, XYZ Consultancy) have access only to their own referred candidates while keeping internal margins private.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 space-y-2">
              <h4 className="font-bold text-zinc-700 dark:text-zinc-200 text-xs">Unique Partner Reseller Links</h4>
              <p className="text-zinc-500 dark:text-zinc-400 text-[11px] leading-relaxed">
                Every authorized consultancy receives custom tracking URLs in the format:
              </p>
              <code className="block p-2 rounded bg-white dark:bg-zinc-950 text-zinc-800 dark:text-zinc-100 font-mono text-[11px] overflow-x-auto">
                https://vidyamarg.com/ref/VM01P/amity_online
              </code>
              <p className="text-zinc-500 dark:text-zinc-400 text-[11px]">
                Students applying through this link are automatically tagged with Partner Code and credited to their payout ledger.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 space-y-2">
              <h4 className="font-bold text-zinc-700 dark:text-zinc-200 text-xs">Margin Privacy Guarantee</h4>
              <p className="text-zinc-500 dark:text-zinc-400 text-[11px] leading-relaxed">
                When a B2B partner logs in, the Vidya Marg CRM completely hides university commission margins, showing only the contracted partner P-Share (e.g. 15% or 20%) and settlement status.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: FAQS & TECH SUPPORT */}
      {activeTab === 'faq' && (
        <div className="space-y-4 animate-fadeIn text-xs">
          <div className="p-5 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-2">
            <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-50">Frequently Asked Questions & Contact Support</h3>
            <p className="text-zinc-500 dark:text-zinc-400 text-xs leading-relaxed">
              Direct technical help for counselors, partners, and central administrators.
            </p>
          </div>

          <div className="space-y-3">
            {[
              {
                q: 'How do I search any student across the whole CRM?',
                a: 'Press ⌘K (Mac) or Ctrl+K (Windows/Linux) anywhere in the application to bring up the Global Search dialog. Search by student name, phone number, student ID, or course.',
              },
              {
                q: 'Can I export student leads to Excel / CSV?',
                a: 'Yes. Navigate to Leads List or Import / Export Center, select your stage filters, and click "Export CSV". Data will download formatted with all contact and academic columns.',
              },
              {
                q: 'How do I switch between Admin, Counsellor, and Partner demo roles?',
                a: 'At the bottom of the left sidebar navigation menu, use the "Switch Account" cards or click Logout to return to the authentication portal.',
              },
              {
                q: 'Does WhatsApp Web work without installing an application?',
                a: 'Yes. Clicking "WhatsApp Web" in any student row or card launches web.whatsapp.com directly in any modern browser (Chrome, Edge, Firefox, Brave) without requiring any desktop app installation.',
              },
            ].map((faq, idx) => (
              <div key={idx} className="p-4 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 space-y-1.5">
                <div className="font-bold text-zinc-900 dark:text-zinc-50 text-xs flex items-center gap-2">
                  <span className="text-zinc-700 dark:text-zinc-200 font-mono">Q{idx + 1}.</span>
                  <span>{faq.q}</span>
                </div>
                <p className="text-zinc-500 dark:text-zinc-400 text-[11px] leading-relaxed pl-6">{faq.a}</p>
              </div>
            ))}
          </div>

          {/* Contact Support Footer */}
          <div className="p-4 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <VMLogo className="w-8 h-8 shrink-0" />
              <div>
                <div className="font-bold text-xs text-zinc-900 dark:text-zinc-50">Vidya Marg Central Technical Desk</div>
                <div className="text-[11px] text-zinc-500 dark:text-zinc-400">Direct Support: +91 9905086662 • tech@vidyamarg.com</div>
              </div>
            </div>

            <a
              href="mailto:tech@vidyamarg.com"
              className="px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-100 text-xs font-semibold border border-zinc-300 dark:border-zinc-700 transition-colors"
            >
              Contact Support
            </a>
          </div>
        </div>
      )}

      {/* TAB: AI ASSISTANT (SUPER ADMIN ONLY) */}
      {activeTab === 'ai' && isSuperAdmin && <AIAssistantTab />}
    </div>
  );
};

// ---------------------------------------------------------------------------
// AI Assistant Tab — Super Admin only. Chat interface powered by /api/ai/generate
// ---------------------------------------------------------------------------
const AIAssistantTab: React.FC = () => {
  const { leads, universities, courses, partners, commissions, currentUser } = useCRM();
  const [messages, setMessages] = useState<{ role: 'user' | 'ai'; text: string }[]>([
    {
      role: 'ai',
      text: 'Namaste! I am your AI Assistant. I can help you with CRM insights, lead analysis, business strategy, and technical questions. Ask me anything about your Vidya Marg CRM.',
    },
  ]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || busy) return;
    setInput('');
    setBusy(true);
    setMessages((prev) => [...prev, { role: 'user', text }]);

    // Build context for the AI
    const confirmed = leads.filter((l) => l.stage === 'ADMISSION_CONFIRMED');
    const feePending = leads.filter((l) => l.stage === 'FEE_PENDING');
    const newLeads = leads.filter((l) => l.stage === 'NEW');
    const hotLeads = leads.filter((l) => l.leadScore >= 75);
    const totalRevenue = confirmed.reduce((s, l) => s + (l.totalFee || 0), 0);
    const context = `You are the AI Assistant for Vidya Marg CRM (Super Admin: ${currentUser.name}).
Current CRM snapshot:
- Total leads: ${leads.length}
- New leads: ${newLeads.length}
- Hot leads (score≥75): ${hotLeads.length}
- Fee pending: ${feePending.length}
- Confirmed admissions: ${confirmed.length}
- Total realized revenue: ₹${totalRevenue.toLocaleString('en-IN')}
- Universities: ${universities.length}
- Courses: ${courses.length}
- B2B Partners: ${partners.length}
- Commission transactions: ${commissions.length}

User question: ${text}

Provide a clear, actionable answer. Use bullet points and emojis where helpful. Keep it concise.`;

    try {
      const res = await api<{ text: string; model: string }>('/api/ai/generate', {
        method: 'POST',
        json: { prompt: context },
      });
      setMessages((prev) => [...prev, { role: 'ai', text: res.text || 'No response.' }]);
    } catch (e: any) {
      setMessages((prev) => [...prev, { role: 'ai', text: `⚠️ Error: ${e?.message || 'AI service unavailable. Check System Status page.'}` }]);
    } finally {
      setBusy(false);
    }
  };

  const quickPrompts = [
    '📊 Give me a business summary right now',
    '🔥 Which leads should I call today?',
    '💰 How much revenue is stuck in Fee Pending?',
    '📈 What is my conversion rate?',
    '🎓 Which university has the most leads?',
    '🤝 How are my B2B partners performing?',
  ];

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="p-4 rounded-lg bg-[var(--vm-surface)] border border-zinc-200 dark:border-zinc-800 flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-zinc-700 dark:text-zinc-200" />
          </div>
          <div>
            <h2 className="text-sm font-black text-zinc-900 dark:text-zinc-50">AI Assistant</h2>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">Super Admin only · Powered by Z-AI · Ask about your CRM data, strategy, or tech</p>
          </div>
        </div>
        <span className="px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 text-[10px] font-bold border border-zinc-200 dark:border-zinc-800">
          🔒 SUPER ADMIN ONLY
        </span>
      </div>

      {/* Chat Messages */}
      <div className="p-4 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-3 max-h-[400px] overflow-y-auto scrollbar-thin">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-[80%] p-3 rounded-lg text-xs leading-relaxed whitespace-pre-wrap ${
                msg.role === 'user'
                  ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black rounded-br-sm font-medium'
                  : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 rounded-bl-sm'
              }`}
            >
              {msg.text}
            </div>
          </div>
        ))}
        {busy && (
          <div className="flex justify-start">
            <div className="bg-zinc-100 dark:bg-zinc-900 p-3 rounded-lg rounded-bl-sm text-xs text-zinc-500 dark:text-zinc-400 animate-pulse">
              <Sparkles className="w-3.5 h-3.5 inline mr-1.5 text-zinc-700 dark:text-zinc-200" />
              AI is thinking...
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Quick Prompts */}
      <div className="flex items-center gap-1.5 flex-wrap">
        {quickPrompts.map((prompt) => (
          <button
            key={prompt}
            onClick={() => setInput(prompt.replace(/^[^\s]+ /, ''))}
            disabled={busy}
            className="px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 text-[11px] font-medium border border-zinc-300 dark:border-zinc-700 disabled:opacity-50 transition-colors"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Input */}
      <form onSubmit={send} className="flex items-center gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask AI about your CRM, leads, revenue, strategy..."
          disabled={busy}
          className="flex-1 px-3 py-2.5 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-300 dark:border-zinc-700 text-xs text-zinc-900 dark:text-zinc-50 placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:border-zinc-200 dark:border-zinc-800"
        />
        <button
          type="submit"
          disabled={busy || !input.trim()}
          className="px-4 py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 text-xs font-bold disabled:opacity-50 flex items-center gap-1.5"
        >
          <Sparkles className="w-3.5 h-3.5" />
          {busy ? 'Thinking...' : 'Ask AI'}
        </button>
      </form>

      {/* Privacy Note */}
      <div className="p-3 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-[11px] text-zinc-600 dark:text-zinc-300 flex items-start gap-2">
        <ShieldCheck className="w-3.5 h-3.5 mt-0.5 shrink-0 text-zinc-600 dark:text-zinc-300" />
        <span>This AI tab is visible only to Super Admin. Queries include live CRM data (lead counts, revenue, etc.) sent to the server-side AI engine. No data leaves the platform.</span>
      </div>
    </div>
  );
};
