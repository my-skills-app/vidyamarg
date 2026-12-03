'use client'

import React, { useState, useMemo } from 'react';
import { useCRM } from '../../context/CRMContext';
import {
  Megaphone,
  CheckCircle2,
  AlertCircle,
  Clock,
  RefreshCw,
  ExternalLink,
  Copy,
  Check,
  Send,
  Sparkles,
  Link2,
  ShieldCheck,
  Globe,
  Share2,
  PieChart,
  ListOrdered,
  SlidersHorizontal,
  FileCode,
  Download,
  Search,
  Filter,
  CheckCircle,
  XCircle,
  Eye,
  AlertTriangle,
  Users,
  ChevronRight,
  TrendingUp,
  DollarSign,
  Laptop,
} from 'lucide-react';
import {
  MarketingSyncEvent,
  MarketingIntegrationStatus,
  getStoredMarketingConfigs,
  saveStoredMarketingConfigs,
  getStoredSyncLogs,
  appendSyncLog,
} from '../../services/marketingIntegrationService';
import { StudentIdBadge } from '../common/StudentIdBadge';

export const MarketingLeadCenter: React.FC = () => {
  const {
    currentUser,
    leads,
    universities,
    courses,
    submitWebsiteLead,
    setSelectedLeadId,
    setActiveView,
    addNotification,
  } = useCRM();

  // Active sub-tab
  const [activeTab, setActiveTab] = useState<
    'overview' | 'meta' | 'google' | 'website' | 'roi' | 'sync_logs' | 'settings' | 'queue'
  >('overview');

  // If current role is B2B Partner, block access
  if (currentUser.role === 'B2B_PARTNER') {
    return (
      <div className="p-8 text-center bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg max-w-md mx-auto my-12 shadow-2xl">
        <div className="w-14 h-14 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-200 flex items-center justify-center mx-auto mb-3">
          <Megaphone className="w-7 h-7" />
        </div>
        <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-50">Marketing Leads Restricted</h3>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-2">
          Marketing Integrations (Meta, Google Ads, Website) are reserved for Vidya Marg Central Admins.
        </p>
        <button
          onClick={() => setActiveView('dashboard')}
          className="mt-5 px-5 py-2.5 bg-[var(--vm-surface)] text-white font-bold rounded-xl text-xs hover:opacity-90 transition-all cursor-pointer shadow-lg shadow-zinc-200 dark:shadow-black/40"
        >
          Return to Partner Dashboard
        </button>
      </div>
    );
  }

  // Integrations state & logs state
  const [configs, setConfigs] = useState<MarketingIntegrationStatus[]>(getStoredMarketingConfigs);
  const [syncLogs, setSyncLogs] = useState<MarketingSyncEvent[]>(getStoredSyncLogs);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Inspector modal for payload
  const [inspectEvent, setInspectEvent] = useState<MarketingSyncEvent | null>(null);

  // Search and filters for Sync Logs
  const [logFilterProvider, setLogFilterProvider] = useState<string>('all');
  const [logFilterStatus, setLogFilterStatus] = useState<string>('all');
  const [logSearchQuery, setLogSearchQuery] = useState<string>('');

  // Simulator Form States
  // 1. Google Ads Test Payload Simulator
  const [googleSimName, setGoogleSimName] = useState('Rohan Sen');
  const [googleSimPhone, setGoogleSimPhone] = useState('9835012399');
  const [googleSimEmail, setGoogleSimEmail] = useState('rohan.sen99@gmail.com');
  const [googleSimCourse, setGoogleSimCourse] = useState('Online MBA (Dual Specialization)');
  const [googleSimUni, setGoogleSimUni] = useState(universities[0]?.name || 'Amity University Online');
  const [googleSimCampaign, setGoogleSimCampaign] = useState('Google_PMax_OnlineDegree_Patna_Ranchi');
  const [isDispatchingGoogle, setIsDispatchingGoogle] = useState(false);

  // 2. Meta Ads Test Lead Simulator
  const [metaSimName, setMetaSimName] = useState('Sneha Roy');
  const [metaSimPhone, setMetaSimPhone] = useState('9431088776');
  const [metaSimEmail, setMetaSimEmail] = useState('sneha.roy.mca@gmail.com');
  const [metaSimCourse, setMetaSimCourse] = useState('Online MCA (AI & Machine Learning)');
  const [metaSimUni, setMetaSimUni] = useState(universities[1]?.name || 'Manipal University Online');
  const [metaSimPlatform, setMetaSimPlatform] = useState<'facebook' | 'instagram'>('facebook');
  const [isDispatchingMeta, setIsDispatchingMeta] = useState(false);

  // 3. Website Enquiry Form Simulator
  const [webSimName, setWebSimName] = useState('Amitav Sen');
  const [webSimPhone, setWebSimPhone] = useState('9123488771');
  const [webSimEmail, setWebSimEmail] = useState('amitav.sen@gmail.com');
  const [webSimCourse, setWebSimCourse] = useState('Online BBA');
  const [webSimUni, setWebSimUni] = useState(universities[2]?.name || 'Lovely Professional University (LPU Online)');
  const [webUtmSource, setWebUtmSource] = useState('Google Ads');
  const [webUtmMedium, setWebUtmMedium] = useState('cpc');
  const [webUtmCampaign, setWebUtmCampaign] = useState('bba-admissions-autumn-2026');
  const [isDispatchingWeb, setIsDispatchingWeb] = useState(false);

  // Copy helper
  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  // Google Ads Test Lead Dispatch Handler
  const handleDispatchGoogleAdsLead = () => {
    setIsDispatchingGoogle(true);
    setTimeout(() => {
      // 1. Submit lead to CRM
      const createdId = submitWebsiteLead({
        studentName: googleSimName,
        phone: googleSimPhone,
        whatsapp: googleSimPhone,
        email: googleSimEmail,
        interestedCourse: googleSimCourse,
        preferredUniversity: googleSimUni,
        source: 'Google Ads',
        utm: {
          utm_source: 'google',
          utm_medium: 'cpc',
          utm_campaign: googleSimCampaign,
          utm_content: 'lead_form_asset',
        },
      });

      // 2. Create sync event log
      const newEvent: MarketingSyncEvent = {
        id: `EVT-GADS-${Date.now().toString().slice(-5)}`,
        provider: 'Google Ads',
        timestamp: new Date().toISOString(),
        status: 'SUCCESS',
        leadId: createdId,
        studentName: googleSimName,
        phone: googleSimPhone,
        email: googleSimEmail,
        course: googleSimCourse,
        university: googleSimUni,
        campaign: googleSimCampaign,
        formId: 'lead_form_asset_pmax_01',
        gclid: `Cj0KCQjwmO6-GADS_${Date.now()}`,
        providerLeadId: `gads_lead_${Date.now()}`,
        retryCount: 0,
        diagnosticMessage: 'Google Ads Lead Form Asset webhook verified. FULL_NAME, PHONE, EMAIL, GCLID mapped into All Leads & Kanban.',
        rawPayload: {
          lead_id: `gads_lead_${Date.now()}`,
          user_column_data: [
            { column_id: 'FULL_NAME', string_value: googleSimName },
            { column_id: 'PHONE_NUMBER', string_value: googleSimPhone },
            { column_id: 'EMAIL', string_value: googleSimEmail },
            { column_id: 'COURSE_PREFERENCE', string_value: googleSimCourse },
          ],
          api_version: '1.0',
          form_id: 'lead_form_asset_pmax_01',
          campaign_id: '19827364501',
          google_key: 'VM_GADS_KEY_2026_X91A',
          is_test: true,
        },
      };

      appendSyncLog(newEvent);
      setSyncLogs(getStoredSyncLogs());
      setIsDispatchingGoogle(false);

      addNotification({
        title: 'Google Ads Lead Form Captured ⚡',
        description: `${googleSimName} enquired via Google Ads (${googleSimCourse}). Added to All Leads.`,
        type: 'lead',
        read: false,
        linkToLeadId: createdId,
      });
    }, 400);
  };

  // Meta Lead Ads Test Dispatch Handler
  const handleDispatchMetaLead = () => {
    setIsDispatchingMeta(true);
    setTimeout(() => {
      const providerName = metaSimPlatform === 'instagram' ? 'Instagram' : 'Meta (Facebook)';
      const sourceName = metaSimPlatform === 'instagram' ? 'Instagram' : 'Meta Ads';

      const createdId = submitWebsiteLead({
        studentName: metaSimName,
        phone: metaSimPhone,
        whatsapp: metaSimPhone,
        email: metaSimEmail,
        interestedCourse: metaSimCourse,
        preferredUniversity: metaSimUni,
        source: sourceName,
        utm: {
          utm_source: metaSimPlatform === 'instagram' ? 'instagram' : 'facebook',
          utm_medium: 'paid_social',
          utm_campaign: 'meta_instant_lead_gen_2026',
        },
      });

      const newEvent: MarketingSyncEvent = {
        id: `EVT-META-${Date.now().toString().slice(-5)}`,
        provider: providerName,
        timestamp: new Date().toISOString(),
        status: 'SUCCESS',
        leadId: createdId,
        studentName: metaSimName,
        phone: metaSimPhone,
        email: metaSimEmail,
        course: metaSimCourse,
        university: metaSimUni,
        campaign: 'Meta_Advantage+_HigherEd_Scale',
        adSet: 'AdSet_Graduates_WorkingProf',
        adName: 'Creative_Carousel_Placement',
        formId: 'meta_instant_form_99182',
        providerLeadId: `meta_lead_${Date.now()}`,
        retryCount: 0,
        diagnosticMessage: `${providerName} Instant Form webhook event verified. Meta Graph API lead details fetched and saved.`,
        rawPayload: {
          entry: [
            {
              id: metaSimPlatform === 'instagram' ? 'ig_99281726410' : 'page_109283746198',
              changes: [
                {
                  field: 'leadgen',
                  value: {
                    leadgen_id: `meta_lead_${Date.now()}`,
                    page_id: 'page_109283746198',
                    form_id: 'meta_instant_form_99182',
                    ad_id: 'ad_551829',
                    created_time: Math.floor(Date.now() / 1000),
                  },
                },
              ],
            },
          ],
        },
      };

      appendSyncLog(newEvent);
      setSyncLogs(getStoredSyncLogs());
      setIsDispatchingMeta(false);

      addNotification({
        title: `${providerName} Lead Captured 📱`,
        description: `${metaSimName} filled instant lead form for ${metaSimCourse}. Live in CRM.`,
        type: 'lead',
        read: false,
        linkToLeadId: createdId,
      });
    }, 400);
  };

  // Website Form Test Dispatch Handler
  const handleDispatchWebsiteLead = () => {
    setIsDispatchingWeb(true);
    setTimeout(() => {
      const createdId = submitWebsiteLead({
        studentName: webSimName,
        phone: webSimPhone,
        whatsapp: webSimPhone,
        email: webSimEmail,
        interestedCourse: webSimCourse,
        preferredUniversity: webSimUni,
        source: 'Website',
        utm: {
          utm_source: webUtmSource,
          utm_medium: webUtmMedium,
          utm_campaign: webUtmCampaign,
        },
      });

      const newEvent: MarketingSyncEvent = {
        id: `EVT-WEB-${Date.now().toString().slice(-5)}`,
        provider: 'Website (vidyamarg.com)',
        timestamp: new Date().toISOString(),
        status: 'SUCCESS',
        leadId: createdId,
        studentName: webSimName,
        phone: webSimPhone,
        email: webSimEmail,
        course: webSimCourse,
        university: webSimUni,
        campaign: webUtmCampaign,
        formId: 'vidyamarg_counselling_modal_form',
        providerLeadId: `web_form_${Date.now()}`,
        retryCount: 0,
        diagnosticMessage: 'vidyamarg.com web lead received with full UTM attribution. Auto-assigned to Admissions Team.',
        rawPayload: {
          student_name: webSimName,
          phone: webSimPhone,
          email: webSimEmail,
          course: webSimCourse,
          university: webSimUni,
          utm_source: webUtmSource,
          utm_medium: webUtmMedium,
          utm_campaign: webUtmCampaign,
          landing_page: 'https://vidyamarg.com/online-degrees',
        },
      };

      appendSyncLog(newEvent);
      setSyncLogs(getStoredSyncLogs());
      setIsDispatchingWeb(false);

      addNotification({
        title: 'Website Enquiry Received 🌐',
        description: `${webSimName} submitted counselling form on vidyamarg.com.`,
        type: 'lead',
        read: false,
        linkToLeadId: createdId,
      });
    }, 400);
  };

  // Filtered Sync Logs
  const filteredLogs = useMemo(() => {
    return syncLogs.filter((log) => {
      if (logFilterProvider !== 'all') {
        if (logFilterProvider === 'google' && log.provider !== 'Google Ads') return false;
        if (logFilterProvider === 'meta' && !log.provider.includes('Meta') && !log.provider.includes('Facebook')) return false;
        if (logFilterProvider === 'instagram' && log.provider !== 'Instagram') return false;
        if (logFilterProvider === 'website' && !log.provider.includes('Website')) return false;
      }
      if (logFilterStatus !== 'all' && log.status !== logFilterStatus) return false;
      if (logSearchQuery.trim()) {
        const q = logSearchQuery.toLowerCase();
        const matches =
          log.studentName.toLowerCase().includes(q) ||
          log.phone.includes(q) ||
          log.id.toLowerCase().includes(q) ||
          (log.campaign && log.campaign.toLowerCase().includes(q)) ||
          (log.leadId && log.leadId.toLowerCase().includes(q));
        if (!matches) return false;
      }
      return true;
    });
  }, [syncLogs, logFilterProvider, logFilterStatus, logSearchQuery]);

  // Marketing Leads Queue (Filtered leads from marketing sources)
  const marketingLeads = useMemo(() => {
    return leads.filter(
      (l) =>
        l.source === 'Google Ads' ||
        l.source === 'Meta Ads' ||
        l.source === 'Facebook' ||
        l.source === 'Instagram' ||
        l.source === 'Website' ||
        l.source === 'Organic Search' ||
        l.source === 'WhatsApp'
    );
  }, [leads]);

  // Channel Attribution Numbers
  const attributionStats = useMemo(() => {
    const list = [
      { name: 'Google Ads', sourceKey: 'Google Ads', icon: '🔍', cpl: 140, spend: 30100 },
      { name: 'Meta / Facebook Ads', sourceKey: 'Meta Ads', icon: '📘', cpl: 110, spend: 15600 },
      { name: 'Instagram Ads', sourceKey: 'Instagram', icon: '📸', cpl: 125, spend: 11125 },
      { name: 'vidyamarg.com Website', sourceKey: 'Website', icon: '🌐', cpl: 0, spend: 0 },
      { name: 'WhatsApp Inbound', sourceKey: 'WhatsApp', icon: '💬', cpl: 45, spend: 2250 },
      { name: 'B2B Partner Network', sourceKey: 'B2B Partner', icon: '🤝', cpl: 0, spend: 0 },
    ];

    return list.map((item) => {
      const channelLeads = leads.filter(
        (l) =>
          l.source === item.sourceKey ||
          (item.sourceKey === 'Meta Ads' && l.source === 'Facebook')
      );
      const total = channelLeads.length;
      const contacted = channelLeads.filter((l) => l.stage !== 'NEW').length;
      const applications = channelLeads.filter(
        (l) =>
          l.applicationId ||
          l.stage.includes('APPLICATION') ||
          l.stage.includes('DOCUMENT') ||
          l.stage.includes('FEE') ||
          l.stage === 'ADMISSION_CONFIRMED'
      ).length;
      const admissions = channelLeads.filter((l) => l.stage === 'ADMISSION_CONFIRMED').length;
      const revenue = channelLeads
        .filter((l) => l.stage === 'ADMISSION_CONFIRMED')
        .reduce((sum, l) => sum + (l.totalFee || 175000), 0);
      const commission = admissions * 35000; // ~20% of tuition
      const cost = item.spend || total * item.cpl;
      const roi = cost > 0 && commission > 0 ? Math.round(((commission - cost) / cost) * 100) : null;

      return {
        ...item,
        total,
        contacted,
        applications,
        admissions,
        revenue,
        commission,
        cost,
        roi,
        conversionRate: total > 0 ? Math.round((admissions / total) * 100) : 0,
      };
    });
  }, [leads]);

  return (
    <div className="space-y-4 pb-12 w-full">
      {/* Top Header Banner */}
      <div className="bg-[var(--vm-surface)] p-4 sm:p-5 rounded-lg border border-zinc-200 dark:border-zinc-800 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-zinc-700 animate-pulse" />
            <span className="text-[11px] font-bold text-zinc-700 dark:text-zinc-200 uppercase tracking-wider flex items-center gap-1.5">
              <Megaphone className="w-3.5 h-3.5" />
              Automated Inflow & Marketing Integrations Center
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-[var(--vm-text)] tracking-tight mt-1">
            Marketing Lead Automation — Meta, Google Ads & Website
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 max-w-3xl">
            Automatically capture student leads from Facebook Lead Ads, Instagram Instant Forms, Google Ads Lead Form Assets, and vidyamarg.com website forms directly into All Student Leads and the Kanban Sales Pipeline — with zero manual Excel uploads.
          </p>
        </div>

        {/* Global Quick Action Buttons */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => handleDispatchGoogleAdsLead()}
            disabled={isDispatchingGoogle}
            className="px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black font-bold text-xs flex items-center gap-1.5 shadow-md shadow-zinc-200 dark:shadow-black/40 transition-all active:scale-95 disabled:opacity-50"
            title="Simulate Google Ads Lead Form webhook payload"
          >
            <Send className={`w-3.5 h-3.5 ${isDispatchingGoogle ? 'animate-spin' : ''}`} />
            <span>{isDispatchingGoogle ? 'Dispatching...' : '+ Test Google Ads Lead'}</span>
          </button>

          <button
            onClick={() => handleDispatchMetaLead()}
            disabled={isDispatchingMeta}
            className="px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-black text-white dark:bg-zinc-100 dark:text-black dark:hover:bg-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-zinc-200 dark:shadow-black/40 transition-all active:scale-95 disabled:opacity-50"
            title="Simulate Meta Lead Ads webhook payload"
          >
            <Send className={`w-3.5 h-3.5 ${isDispatchingMeta ? 'animate-spin' : ''}`} />
            <span>{isDispatchingMeta ? 'Dispatching...' : '+ Test Meta Lead'}</span>
          </button>

          <button
            onClick={() => setActiveView('leads')}
            className="px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-100 border border-zinc-300 dark:border-zinc-700 text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <Users className="w-3.5 h-3.5" />
            <span>View All Leads ({leads.length})</span>
          </button>
        </div>
      </div>

      {/* Connection Status KPI Cards Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {configs.map((cfg) => {
          const isConnected = cfg.status === 'CONNECTED' || cfg.status === 'CONFIGURED_TESTING';
          const badgeColor =
            cfg.status === 'CONNECTED'
              ? 'bg-zinc-900/10 text-zinc-700 dark:text-zinc-200 border-zinc-200 dark:border-zinc-800'
              : cfg.status === 'CONFIGURED_TESTING'
              ? 'bg-blue-500/10 text-blue-400 border-blue-500/30'
              : cfg.status === 'PENDING_AUTH'
              ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border-zinc-200 dark:border-zinc-800'
              : 'bg-red-50 text-red-600 border-red-200';

          return (
            <div
              key={cfg.id}
              className="p-3.5 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:border-zinc-700 transition-colors shadow-sm flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-1.5">
                    {cfg.providerKey === 'google' ? '🔍' : cfg.providerKey === 'website' ? '🌐' : '📱'}
                    {cfg.name}
                  </span>
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${badgeColor}`}>
                    {cfg.status === 'CONFIGURED_TESTING' ? 'Verified Ready' : cfg.status}
                  </span>
                </div>
                <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1.5 line-clamp-1 font-mono">
                  {cfg.accountOrPageName}
                </div>
              </div>

              <div className="mt-3 pt-2.5 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-between text-[11px]">
                <div className="text-zinc-500 dark:text-zinc-400">
                  Total Synced: <strong className="text-zinc-900 dark:text-zinc-50 font-mono">{cfg.totalLeadsReceived}</strong>
                </div>
                <div className="flex items-center gap-1 text-[10px] text-zinc-700 dark:text-zinc-200 font-mono">
                  <span className="w-1.5 h-1.5 rounded-full bg-zinc-700 animate-ping" />
                  <span>Webhook Live</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Navigation Sub-Tabs Bar */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs font-semibold scrollbar-none">
        {[
          { id: 'overview', label: '1. Integrations Overview', icon: SlidersHorizontal },
          { id: 'meta', label: '2. Meta Lead Ads (FB & IG)', icon: Share2 },
          { id: 'google', label: '3. Google Ads Lead Forms', icon: FileCode },
          { id: 'website', label: '4. Website Lead Tracking', icon: Globe },
          { id: 'roi', label: '5. Lead Attribution & ROI', icon: PieChart },
          { id: 'sync_logs', label: `6. Sync Logs (${syncLogs.length})`, icon: ListOrdered },
          { id: 'queue', label: `7. Live Lead Queue (${marketingLeads.length})`, icon: Users },
          { id: 'settings', label: '8. Webhook & API Settings', icon: Link2 },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-3 py-2 rounded-xl whitespace-nowrap transition-all flex items-center gap-1.5 border ${
              activeTab === tab.id
                ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black border-zinc-300 dark:border-zinc-700 font-bold shadow-md shadow-zinc-200 dark:shadow-black/40'
                : 'bg-white dark:bg-zinc-950 text-zinc-500 dark:text-zinc-400 border-zinc-200 dark:border-zinc-800 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900'
            }`}
          >
            <tab.icon className="w-3.5 h-3.5" />
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* ============================================================== */}
      {/* TAB 1: INTEGRATIONS OVERVIEW */}
      {/* ============================================================== */}
      {activeTab === 'overview' && (
        <div className="space-y-4">
          {/* Quick Flow Visual Diagram */}
          <div className="p-4 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-3">
            <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />
              <span>Real-Time Lead Flow Architecture</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-center">
              <div className="p-3 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800">
                <div className="text-2xl mb-1">📢</div>
                <div className="text-xs font-bold text-zinc-900 dark:text-zinc-50">1. Ad Channels</div>
                <div className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-1">
                  Facebook, Instagram, Google Ads & vidyamarg.com
                </div>
              </div>
              <div className="p-3 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800">
                <div className="text-2xl mb-1">⚡</div>
                <div className="text-xs font-bold text-zinc-900 dark:text-zinc-50">2. Webhook Engine</div>
                <div className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-1">
                  HTTPS endpoint verification, signature validation & payload mapping
                </div>
              </div>
              <div className="p-3 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800">
                <div className="text-2xl mb-1">🛡️</div>
                <div className="text-xs font-bold text-zinc-900 dark:text-zinc-50">3. Deduplication & ID</div>
                <div className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-1">
                  Duplicate check, Universal Student ID (VM01C...) & counselor auto-assignment
                </div>
              </div>
              <div className="p-3 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900/10">
                <div className="text-2xl mb-1">🎯</div>
                <div className="text-xs font-bold text-zinc-700 dark:text-zinc-200">4. CRM Pipeline & Desk</div>
                <div className="text-[10px] text-zinc-700 dark:text-zinc-200 mt-1">
                  Instant entry in All Leads, Kanban board, and WhatsApp 1-click follow-up
                </div>
              </div>
            </div>
          </div>

          {/* Cards for each Channel with Test Buttons & Config */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Meta Card */}
            <div className="p-4 sm:p-5 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-blue-600/20 text-blue-400 flex items-center justify-center font-bold text-lg">
                    f
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-50">Meta / Facebook & Instagram Lead Ads</h4>
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400">Instant Lead Forms auto-sync via Meta Graph API</p>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-zinc-900/10 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800">
                  Ready
                </span>
              </div>

              <div className="space-y-1.5 text-xs bg-zinc-50 dark:bg-black p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 font-mono">
                <div className="flex justify-between text-zinc-500 dark:text-zinc-400">
                  <span>Page ID:</span>
                  <span className="text-zinc-900 dark:text-zinc-50">page_109283746198</span>
                </div>
                <div className="flex justify-between text-zinc-500 dark:text-zinc-400">
                  <span>Active Forms:</span>
                  <span className="text-zinc-700 dark:text-zinc-200 font-bold">3 Instant Forms Connected</span>
                </div>
                <div className="flex justify-between text-zinc-500 dark:text-zinc-400">
                  <span>Webhook Verify:</span>
                  <span className="text-zinc-700 dark:text-zinc-200">vm_meta_sec_9938fbc921</span>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  onClick={() => setActiveTab('meta')}
                  className="flex-1 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-100 text-xs font-semibold transition-colors flex items-center justify-center gap-1.5"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span>Configure Meta</span>
                </button>
                <button
                  onClick={() => handleDispatchMetaLead()}
                  disabled={isDispatchingMeta}
                  className="py-2 px-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-zinc-900 dark:text-zinc-50 text-xs font-bold transition-all flex items-center gap-1 disabled:opacity-50"
                >
                  <Send className="w-3 h-3" />
                  <span>Test Lead</span>
                </button>
              </div>
            </div>

            {/* Google Ads Card */}
            <div className="p-4 sm:p-5 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 flex items-center justify-center font-bold text-lg">
                    G
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-50">Google Ads Lead Form Assets</h4>
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400">Direct webhook integration from Search & PMax ads</p>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-zinc-900/10 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800">
                  Ready
                </span>
              </div>

              <div className="space-y-1.5 text-xs bg-zinc-50 dark:bg-black p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 font-mono">
                <div className="flex justify-between text-zinc-500 dark:text-zinc-400">
                  <span>Customer ID:</span>
                  <span className="text-zinc-900 dark:text-zinc-50">491-829-1039</span>
                </div>
                <div className="flex justify-between text-zinc-500 dark:text-zinc-400">
                  <span>Secret Key:</span>
                  <span className="text-zinc-700 dark:text-zinc-200">VM_GADS_KEY_2026_X91A</span>
                </div>
                <div className="flex justify-between text-zinc-500 dark:text-zinc-400">
                  <span>GCLID Tracking:</span>
                  <span className="text-zinc-700 dark:text-zinc-200 font-bold">Enabled (Offline Conversions)</span>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  onClick={() => setActiveTab('google')}
                  className="flex-1 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-100 text-xs font-semibold transition-colors flex items-center justify-center gap-1.5"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span>Configure Google Ads</span>
                </button>
                <button
                  onClick={() => handleDispatchGoogleAdsLead()}
                  disabled={isDispatchingGoogle}
                  className="py-2 px-3 rounded-xl bg-zinc-900 hover:bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black text-xs font-bold transition-all flex items-center gap-1 disabled:opacity-50"
                >
                  <Send className="w-3 h-3" />
                  <span>Test Payload</span>
                </button>
              </div>
            </div>

            {/* vidyamarg.com Website Card */}
            <div className="p-4 sm:p-5 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 flex items-center justify-center font-bold text-lg">
                    🌐
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-50">vidyamarg.com Website Forms</h4>
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400">Online enquiry & counselling modal with UTM tags</p>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-zinc-900/10 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800">
                  Connected
                </span>
              </div>

              <div className="space-y-1.5 text-xs bg-zinc-50 dark:bg-black p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 font-mono">
                <div className="flex justify-between text-zinc-500 dark:text-zinc-400">
                  <span>Primary Domain:</span>
                  <span className="text-zinc-900 dark:text-zinc-50">https://vidyamarg.com</span>
                </div>
                <div className="flex justify-between text-zinc-500 dark:text-zinc-400">
                  <span>UTM Attribution:</span>
                  <span className="text-zinc-700 dark:text-zinc-200 font-bold">Source, Medium, Campaign, Term</span>
                </div>
                <div className="flex justify-between text-zinc-500 dark:text-zinc-400">
                  <span>Total Enquiries:</span>
                  <span className="text-zinc-900 dark:text-zinc-50 font-bold">348 Students Registered</span>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  onClick={() => setActiveTab('website')}
                  className="flex-1 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-100 text-xs font-semibold transition-colors flex items-center justify-center gap-1.5"
                >
                  <FileCode className="w-3.5 h-3.5" />
                  <span>View Embed Snippet</span>
                </button>
                <button
                  onClick={() => handleDispatchWebsiteLead()}
                  disabled={isDispatchingWeb}
                  className="py-2 px-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:text-black dark:hover:bg-white text-xs font-bold transition-all flex items-center gap-1 disabled:opacity-50"
                >
                  <Send className="w-3 h-3" />
                  <span>Test Web Lead</span>
                </button>
              </div>
            </div>

            {/* Sync Monitoring Summary Card */}
            <div className="p-4 sm:p-5 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 flex items-center justify-center font-bold text-lg">
                    📊
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-50">Sync Logs & Health Monitor</h4>
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400">Real-time webhook events, retry queue & error alerts</p>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-800">
                  Active Audit
                </span>
              </div>

              <div className="space-y-1.5 text-xs bg-zinc-50 dark:bg-black p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 font-mono">
                <div className="flex justify-between text-zinc-500 dark:text-zinc-400">
                  <span>Total Webhook Events:</span>
                  <span className="text-zinc-900 dark:text-zinc-50 font-bold">{syncLogs.length} Events Logged</span>
                </div>
                <div className="flex justify-between text-zinc-500 dark:text-zinc-400">
                  <span>Failed / Retry Queue:</span>
                  <span className="text-zinc-700 dark:text-zinc-200">0 Critical Errors</span>
                </div>
                <div className="flex justify-between text-zinc-500 dark:text-zinc-400">
                  <span>Deduplication:</span>
                  <span className="text-zinc-700 dark:text-zinc-200">Phone & Email Hash Verification</span>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  onClick={() => setActiveTab('sync_logs')}
                  className="flex-1 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-100 text-xs font-semibold transition-colors flex items-center justify-center gap-1.5"
                >
                  <ListOrdered className="w-3.5 h-3.5" />
                  <span>Open Sync Logs</span>
                </button>
                <button
                  onClick={() => setActiveTab('queue')}
                  className="py-2 px-3 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 text-xs font-bold transition-all flex items-center gap-1"
                >
                  <Users className="w-3 h-3" />
                  <span>Inflow Queue</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB 2: META LEAD ADS (FACEBOOK & INSTAGRAM) */}
      {/* ============================================================== */}
      {activeTab === 'meta' && (
        <div className="space-y-4">
          <div className="p-4 sm:p-5 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-200 dark:border-zinc-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
                  <Share2 className="w-4 h-4 text-blue-400" />
                  <span>Meta Lead Ads Integration (Facebook & Instagram)</span>
                </h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Official Meta Webhook subscription and Graph API lead retrieval for instant student admissions.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-zinc-500 dark:text-zinc-400">Page Status:</span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-zinc-900/10 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800">
                  Authorized
                </span>
              </div>
            </div>

            {/* Webhook Configuration Parameters */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-zinc-700 dark:text-zinc-200">Callback URL (Webhook Endpoint)</span>
                  <button
                    onClick={() => handleCopy('https://crm.vidyamarg.com/api/webhooks/meta', 'meta_url')}
                    className="text-[11px] text-zinc-700 dark:text-zinc-200 hover:underline flex items-center gap-1"
                  >
                    {copiedKey === 'meta_url' ? <Check className="w-3 h-3 text-zinc-700 dark:text-zinc-200" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedKey === 'meta_url' ? 'Copied' : 'Copy URL'}</span>
                  </button>
                </div>
                <div className="p-2 rounded-lg bg-white dark:bg-zinc-950 text-zinc-700 dark:text-zinc-200 font-mono text-[11px] select-all break-all border border-zinc-200 dark:border-zinc-800">
                  https://crm.vidyamarg.com/api/webhooks/meta
                </div>
                <p className="text-[10px] text-zinc-500 dark:text-zinc-400">
                  Enter in Meta for Developers &gt; App Dashboard &gt; Webhooks &gt; Page &gt; leadgen subscription.
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-zinc-700 dark:text-zinc-200">Verify Token</span>
                  <button
                    onClick={() => handleCopy('vm_meta_sec_9938fbc921', 'meta_token')}
                    className="text-[11px] text-zinc-700 dark:text-zinc-200 hover:underline flex items-center gap-1"
                  >
                    {copiedKey === 'meta_token' ? <Check className="w-3 h-3 text-zinc-700 dark:text-zinc-200" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedKey === 'meta_token' ? 'Copied' : 'Copy Token'}</span>
                  </button>
                </div>
                <div className="p-2 rounded-lg bg-white dark:bg-zinc-950 text-zinc-700 dark:text-zinc-200 font-mono text-[11px] select-all border border-zinc-200 dark:border-zinc-800">
                  vm_meta_sec_9938fbc921
                </div>
                <p className="text-[10px] text-zinc-500 dark:text-zinc-400">
                  Token used to verify handshake with Meta servers (returns hub.challenge).
                </p>
              </div>
            </div>

            {/* Test Lead Dispatcher Box */}
            <div className="p-4 rounded-xl bg-[var(--vm-surface)] border border-blue-500/30 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-1.5">
                  <Send className="w-3.5 h-3.5 text-blue-400" />
                  <span>Meta Lead Ads Real-Time Payload Simulator</span>
                </h4>
                <div className="flex items-center gap-1 bg-white dark:bg-zinc-950 p-0.5 rounded-lg border border-zinc-200 dark:border-zinc-800 text-[10px]">
                  <button
                    onClick={() => setMetaSimPlatform('facebook')}
                    className={`px-2 py-0.5 rounded font-bold ${
                      metaSimPlatform === 'facebook' ? 'bg-blue-600 text-zinc-900 dark:text-zinc-50' : 'text-zinc-500 dark:text-zinc-400'
                    }`}
                  >
                    Facebook Form
                  </button>
                  <button
                    onClick={() => setMetaSimPlatform('instagram')}
                    className={`px-2 py-0.5 rounded font-bold ${
                      metaSimPlatform === 'instagram' ? 'bg-pink-600 text-zinc-900 dark:text-zinc-50' : 'text-zinc-500 dark:text-zinc-400'
                    }`}
                  >
                    Instagram Reels Form
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                <div>
                  <label className="text-[10px] text-zinc-500 dark:text-zinc-400">Student Name</label>
                  <input
                    type="text"
                    value={metaSimName}
                    onChange={(e) => setMetaSimName(e.target.value)}
                    className="w-full mt-1 bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-lg px-2.5 py-1.5 text-zinc-900 dark:text-zinc-50 text-xs focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-zinc-500 dark:text-zinc-400">Phone Number</label>
                  <input
                    type="text"
                    value={metaSimPhone}
                    onChange={(e) => setMetaSimPhone(e.target.value)}
                    className="w-full mt-1 bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-lg px-2.5 py-1.5 text-zinc-900 dark:text-zinc-50 text-xs focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-zinc-500 dark:text-zinc-400">Interested Course</label>
                  <input
                    type="text"
                    value={metaSimCourse}
                    onChange={(e) => setMetaSimCourse(e.target.value)}
                    className="w-full mt-1 bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-lg px-2.5 py-1.5 text-zinc-900 dark:text-zinc-50 text-xs focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-1">
                <button
                  onClick={handleDispatchMetaLead}
                  disabled={isDispatchingMeta}
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-zinc-900 dark:text-zinc-50 font-bold text-xs flex items-center gap-2 shadow-md shadow-blue-600/30 active:scale-95 transition-all"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{isDispatchingMeta ? 'Dispatching Webhook...' : 'Send Live Meta Lead into CRM'}</span>
                </button>
              </div>
            </div>

            {/* Step-by-Step Meta Setup Guide */}
            <div className="text-xs text-zinc-500 dark:text-zinc-400 space-y-2 pt-1 border-t border-zinc-200 dark:border-zinc-800">
              <h5 className="font-bold text-zinc-800 dark:text-zinc-100">Step-by-step Meta Developer Setup Guide:</h5>
              <ol className="list-decimal list-inside space-y-1 text-[11px] text-zinc-500 dark:text-zinc-400">
                <li>Create an app in <strong>developers.facebook.com</strong> &gt; Select &ldquo;Other&rdquo; &gt; Business Type.</li>
                <li>Add product <strong>Webhooks</strong> &gt; Choose <strong>Page</strong> object &gt; Subscribe to <code>leadgen</code>.</li>
                <li>Enter the <strong>Callback URL</strong> and <strong>Verify Token</strong> above.</li>
                <li>Authorize your <strong>Vidya Marg Facebook Page</strong> and linked <strong>Instagram Professional</strong> account.</li>
                <li>Under Graph API Explorer or Meta Lead Ads Testing Tool, send a test lead to confirm instant entry in All Leads.</li>
              </ol>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB 3: GOOGLE ADS LEAD FORM ASSETS */}
      {/* ============================================================== */}
      {activeTab === 'google' && (
        <div className="space-y-4">
          <div className="p-4 sm:p-5 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-200 dark:border-zinc-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
                  <FileCode className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />
                  <span>Google Ads Lead Form Assets Webhook Integration</span>
                </h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Direct HTTP POST integration with Google Ads Search, Display & Performance Max lead forms.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-zinc-500 dark:text-zinc-400">Customer ID:</span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800">
                  491-829-1039
                </span>
              </div>
            </div>

            {/* Google Webhook Credentials Box */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-zinc-700 dark:text-zinc-200">Google Ads Webhook URL</span>
                  <button
                    onClick={() => handleCopy('https://crm.vidyamarg.com/api/webhooks/google-ads', 'gads_url')}
                    className="text-[11px] text-zinc-700 dark:text-zinc-200 hover:underline flex items-center gap-1"
                  >
                    {copiedKey === 'gads_url' ? <Check className="w-3 h-3 text-zinc-700 dark:text-zinc-200" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedKey === 'gads_url' ? 'Copied' : 'Copy URL'}</span>
                  </button>
                </div>
                <div className="p-2 rounded-lg bg-white dark:bg-zinc-950 text-zinc-700 dark:text-zinc-200 font-mono text-[11px] select-all break-all border border-zinc-200 dark:border-zinc-800">
                  https://crm.vidyamarg.com/api/webhooks/google-ads
                </div>
                <p className="text-[10px] text-zinc-500 dark:text-zinc-400">
                  Paste in Google Ads: Assets &gt; Lead form &gt; Export leads &gt; Webhook integration.
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-zinc-700 dark:text-zinc-200">Google Secret Key</span>
                  <button
                    onClick={() => handleCopy('VM_GADS_KEY_2026_X91A', 'gads_key')}
                    className="text-[11px] text-zinc-700 dark:text-zinc-200 hover:underline flex items-center gap-1"
                  >
                    {copiedKey === 'gads_key' ? <Check className="w-3 h-3 text-zinc-700 dark:text-zinc-200" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedKey === 'gads_key' ? 'Copied' : 'Copy Key'}</span>
                  </button>
                </div>
                <div className="p-2 rounded-lg bg-white dark:bg-zinc-950 text-zinc-700 dark:text-zinc-200 font-mono text-[11px] select-all border border-zinc-200 dark:border-zinc-800">
                  VM_GADS_KEY_2026_X91A
                </div>
                <p className="text-[10px] text-zinc-500 dark:text-zinc-400">
                  Google sends this secret in the <code>google_key</code> field to verify authentic payload.
                </p>
              </div>
            </div>

            {/* Google Ads Field Mapping Matrix */}
            <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 space-y-2">
              <h4 className="text-xs font-bold text-zinc-800 dark:text-zinc-100">Official Google Lead Schema Field Mapping:</h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] font-mono">
                <div className="p-2 rounded bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
                  <div className="text-zinc-700 dark:text-zinc-200">FULL_NAME</div>
                  <div className="text-zinc-500 dark:text-zinc-400 text-[10px]">→ Student Full Name</div>
                </div>
                <div className="p-2 rounded bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
                  <div className="text-zinc-700 dark:text-zinc-200">PHONE_NUMBER</div>
                  <div className="text-zinc-500 dark:text-zinc-400 text-[10px]">→ Mobile & WhatsApp</div>
                </div>
                <div className="p-2 rounded bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
                  <div className="text-zinc-700 dark:text-zinc-200">EMAIL</div>
                  <div className="text-zinc-500 dark:text-zinc-400 text-[10px]">→ Student Email</div>
                </div>
                <div className="p-2 rounded bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
                  <div className="text-zinc-700 dark:text-zinc-200">gcl_id</div>
                  <div className="text-zinc-500 dark:text-zinc-400 text-[10px]">→ GCLID Click Tracker</div>
                </div>
              </div>
            </div>

            {/* Test Google Payload Dispatcher */}
            <div className="p-4 rounded-xl bg-[var(--vm-surface)] border border-zinc-200 dark:border-zinc-800 space-y-3">
              <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-1.5">
                <Send className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" />
                <span>Test Google Ads Webhook Payload Submission</span>
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                <div>
                  <label className="text-[10px] text-zinc-500 dark:text-zinc-400">Student Name</label>
                  <input
                    type="text"
                    value={googleSimName}
                    onChange={(e) => setGoogleSimName(e.target.value)}
                    className="w-full mt-1 bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-lg px-2.5 py-1.5 text-zinc-900 dark:text-zinc-50 text-xs focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-zinc-500 dark:text-zinc-400">Phone</label>
                  <input
                    type="text"
                    value={googleSimPhone}
                    onChange={(e) => setGoogleSimPhone(e.target.value)}
                    className="w-full mt-1 bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-lg px-2.5 py-1.5 text-zinc-900 dark:text-zinc-50 text-xs focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-zinc-500 dark:text-zinc-400">Campaign Name</label>
                  <input
                    type="text"
                    value={googleSimCampaign}
                    onChange={(e) => setGoogleSimCampaign(e.target.value)}
                    className="w-full mt-1 bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-lg px-2.5 py-1.5 text-zinc-900 dark:text-zinc-50 text-xs focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-1">
                <button
                  onClick={handleDispatchGoogleAdsLead}
                  disabled={isDispatchingGoogle}
                  className="px-4 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black font-bold text-xs flex items-center gap-2 shadow-md shadow-zinc-200 dark:shadow-black/40 active:scale-95 transition-all"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{isDispatchingGoogle ? 'Processing Payload...' : 'Submit Google Test Payload into CRM'}</span>
                </button>
              </div>
            </div>

            {/* Google Ads Setup Instructions */}
            <div className="text-xs text-zinc-500 dark:text-zinc-400 space-y-2 pt-1 border-t border-zinc-200 dark:border-zinc-800">
              <h5 className="font-bold text-zinc-800 dark:text-zinc-100">How to configure in Google Ads Console:</h5>
              <ol className="list-decimal list-inside space-y-1 text-[11px] text-zinc-500 dark:text-zinc-400">
                <li>Log in to <strong>ads.google.com</strong> &gt; Select your campaign &gt; Click <strong>Assets</strong>.</li>
                <li>Click <strong>Lead form</strong> asset &gt; Edit or create new lead form.</li>
                <li>Scroll down to <strong>Export leads from Google Ads</strong> &gt; Select <strong>Other data integration options</strong>.</li>
                <li>Enter the <strong>Webhook URL</strong> and <strong>Key</strong> displayed above.</li>
                <li>Click <strong>Send test data</strong>. You will receive an immediate HTTP 200 response and see the test lead in your sync logs.</li>
              </ol>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB 4: WEBSITE LEAD TRACKING (VIDYAMARG.COM) */}
      {/* ============================================================== */}
      {activeTab === 'website' && (
        <div className="space-y-4">
          <div className="p-4 sm:p-5 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-200 dark:border-zinc-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
                  <Globe className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />
                  <span>vidyamarg.com Website & UTM Parameters Tracker</span>
                </h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Capture online course inquiries with full UTM campaign, medium, source, and click ID attribution.
                </p>
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-zinc-900/10 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800">
                Live & Listening
              </span>
            </div>

            {/* Test Form Simulator */}
            <div className="p-4 rounded-xl bg-[var(--vm-surface)] border border-zinc-200 dark:border-zinc-800 space-y-3">
              <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-1.5">
                <Send className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" />
                <span>Simulate vidyamarg.com Online Admission Form Submission</span>
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                <div>
                  <label className="text-[10px] text-zinc-500 dark:text-zinc-400">Student Full Name</label>
                  <input
                    type="text"
                    value={webSimName}
                    onChange={(e) => setWebSimName(e.target.value)}
                    className="w-full mt-1 bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-lg px-2.5 py-1.5 text-zinc-900 dark:text-zinc-50 text-xs focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-zinc-500 dark:text-zinc-400">Phone</label>
                  <input
                    type="text"
                    value={webSimPhone}
                    onChange={(e) => setWebSimPhone(e.target.value)}
                    className="w-full mt-1 bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-lg px-2.5 py-1.5 text-zinc-900 dark:text-zinc-50 text-xs focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-zinc-500 dark:text-zinc-400">Interested Course</label>
                  <input
                    type="text"
                    value={webSimCourse}
                    onChange={(e) => setWebSimCourse(e.target.value)}
                    className="w-full mt-1 bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-lg px-2.5 py-1.5 text-zinc-900 dark:text-zinc-50 text-xs focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-zinc-500 dark:text-zinc-400">UTM Source</label>
                  <input
                    type="text"
                    value={webUtmSource}
                    onChange={(e) => setWebUtmSource(e.target.value)}
                    className="w-full mt-1 bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-lg px-2.5 py-1.5 text-zinc-900 dark:text-zinc-50 text-xs focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-zinc-500 dark:text-zinc-400">UTM Medium</label>
                  <input
                    type="text"
                    value={webUtmMedium}
                    onChange={(e) => setWebUtmMedium(e.target.value)}
                    className="w-full mt-1 bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-lg px-2.5 py-1.5 text-zinc-900 dark:text-zinc-50 text-xs focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-zinc-500 dark:text-zinc-400">UTM Campaign</label>
                  <input
                    type="text"
                    value={webUtmCampaign}
                    onChange={(e) => setWebUtmCampaign(e.target.value)}
                    className="w-full mt-1 bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-lg px-2.5 py-1.5 text-zinc-900 dark:text-zinc-50 text-xs focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-1">
                <button
                  onClick={handleDispatchWebsiteLead}
                  disabled={isDispatchingWeb}
                  className="px-4 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:text-black dark:hover:bg-white font-bold text-xs flex items-center gap-2 shadow-md shadow-zinc-200 dark:shadow-black/40 active:scale-95 transition-all"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{isDispatchingWeb ? 'Submitting Form...' : 'Submit Website Lead into CRM'}</span>
                </button>
              </div>
            </div>

            {/* Embed JavaScript Code Snippet */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-zinc-800 dark:text-zinc-100">
                  Ready-to-Paste Form Integration Script (vidyamarg.com / WordPress / React):
                </span>
                <button
                  onClick={() =>
                    handleCopy(
                      `fetch('https://crm.vidyamarg.com/api/webhooks/website', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    studentName: form.name,
    phone: form.phone,
    email: form.email,
    course: form.course,
    university: form.university,
    utm_source: new URLSearchParams(location.search).get('utm_source') || 'website',
    utm_medium: new URLSearchParams(location.search).get('utm_medium') || 'cpc',
    utm_campaign: new URLSearchParams(location.search).get('utm_campaign') || 'general',
    landing_page: window.location.href
  })
});`,
                      'web_script'
                    )
                  }
                  className="text-xs text-zinc-700 dark:text-zinc-200 hover:underline flex items-center gap-1 font-semibold"
                >
                  {copiedKey === 'web_script' ? <Check className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedKey === 'web_script' ? 'Copied Snippet' : 'Copy JavaScript'}</span>
                </button>
              </div>
              <pre className="p-3 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-[11px] font-mono text-zinc-700 dark:text-zinc-200 overflow-x-auto">
{`// Add to your website enquiry form submit handler:
async function submitToVidyaMargCRM(formData) {
  const urlParams = new URLSearchParams(window.location.search);
  const response = await fetch('https://crm.vidyamarg.com/api/webhooks/website', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      studentName: formData.name,
      phone: formData.phone,
      email: formData.email,
      interestedCourse: formData.course,
      preferredUniversity: formData.university,
      utm_source: urlParams.get('utm_source') || 'direct',
      utm_medium: urlParams.get('utm_medium') || 'organic',
      utm_campaign: urlParams.get('utm_campaign') || 'general',
      gclid: urlParams.get('gclid') || '',
      landing_page: window.location.href
    })
  });
  return await response.json();
}`}
              </pre>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB 5: LEAD ATTRIBUTION & MARKETING ROI */}
      {/* ============================================================== */}
      {activeTab === 'roi' && (
        <div className="space-y-4">
          <div className="p-4 sm:p-5 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-4">
            <div>
              <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
                <PieChart className="w-4 h-4 text-zinc-600 dark:text-zinc-300" />
                <span>Multi-Channel Attribution & Marketing ROI Intelligence</span>
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Actual cost-per-lead (CPL), admission velocity, realized tuition revenue, and verified marketing return across sources.
              </p>
            </div>

            {/* Attribution Table */}
            <div className="overflow-x-auto rounded-xl border border-zinc-200 dark:border-zinc-800">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-zinc-50 dark:bg-black text-zinc-500 dark:text-zinc-400 border-b border-zinc-200 dark:border-zinc-800">
                    <th className="p-3 font-semibold">Channel / Platform</th>
                    <th className="p-3 font-semibold text-right">Leads</th>
                    <th className="p-3 font-semibold text-right">Contacted</th>
                    <th className="p-3 font-semibold text-right">Admissions</th>
                    <th className="p-3 font-semibold text-right">Conv. %</th>
                    <th className="p-3 font-semibold text-right">Est. Spend</th>
                    <th className="p-3 font-semibold text-right">Tuition Volume</th>
                    <th className="p-3 font-semibold text-right">Commission</th>
                    <th className="p-3 font-semibold text-right">Marketing ROI</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800 font-mono">
                  {attributionStats.map((item, i) => (
                    <tr key={i} className="hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900/40 transition-colors">
                      <td className="p-3 font-sans font-semibold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
                        <span>{item.icon}</span>
                        <span>{item.name}</span>
                      </td>
                      <td className="p-3 text-right font-bold text-zinc-900 dark:text-zinc-50">{item.total}</td>
                      <td className="p-3 text-right text-zinc-500 dark:text-zinc-400">{item.contacted}</td>
                      <td className="p-3 text-right font-bold text-zinc-700 dark:text-zinc-200">{item.admissions}</td>
                      <td className="p-3 text-right text-zinc-700 dark:text-zinc-200 font-bold">{item.conversionRate}%</td>
                      <td className="p-3 text-right text-zinc-500 dark:text-zinc-400">₹{(item.cost || 0).toLocaleString('en-IN')}</td>
                      <td className="p-3 text-right font-bold text-zinc-600 dark:text-zinc-300">
                        ₹{(item.revenue / 100000).toFixed(1)}L
                      </td>
                      <td className="p-3 text-right font-bold text-zinc-700 dark:text-zinc-200">
                        ₹{(item.commission / 1000).toFixed(0)}k
                      </td>
                      <td className="p-3 text-right">
                        {item.roi !== null ? (
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              item.roi >= 100
                                ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200'
                                : 'bg-blue-500/20 text-blue-400'
                            }`}
                          >
                            +{item.roi}% ROI
                          </span>
                        ) : (
                          <span className="text-zinc-500 dark:text-zinc-400 text-[10px]">Organic / Direct</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB 6: SYNC LOGS & ERROR MONITORING */}
      {/* ============================================================== */}
      {activeTab === 'sync_logs' && (
        <div className="space-y-4">
          <div className="p-4 sm:p-5 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-200 dark:border-zinc-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
                  <ListOrdered className="w-4 h-4 text-zinc-600 dark:text-zinc-300" />
                  <span>Webhook Event Audit & Sync Logs ({filteredLogs.length})</span>
                </h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Real-time incoming webhook stream with raw payload inspection, retry handling, and error diagnostics.
                </p>
              </div>

              {/* Filter controls */}
              <div className="flex items-center gap-2 flex-wrap text-xs">
                <select
                  value={logFilterProvider}
                  onChange={(e) => setLogFilterProvider(e.target.value)}
                  className="bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-100 rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-blue-500"
                >
                  <option value="all">All Providers</option>
                  <option value="google">Google Ads</option>
                  <option value="meta">Meta (Facebook)</option>
                  <option value="instagram">Instagram</option>
                  <option value="website">Website Forms</option>
                </select>

                <select
                  value={logFilterStatus}
                  onChange={(e) => setLogFilterStatus(e.target.value)}
                  className="bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-100 rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-blue-500"
                >
                  <option value="all">All Statuses</option>
                  <option value="SUCCESS">Success</option>
                  <option value="DUPLICATE_IGNORED">Duplicate Ignored</option>
                  <option value="ERROR">Error</option>
                </select>
              </div>
            </div>

            {/* Sync Logs Table */}
            <div className="overflow-x-auto rounded-xl border border-zinc-200 dark:border-zinc-800">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-zinc-50 dark:bg-black text-zinc-500 dark:text-zinc-400 border-b border-zinc-200 dark:border-zinc-800">
                    <th className="p-3 font-semibold">Event ID</th>
                    <th className="p-3 font-semibold">Provider</th>
                    <th className="p-3 font-semibold">Time</th>
                    <th className="p-3 font-semibold">Student & Phone</th>
                    <th className="p-3 font-semibold">Course & Univ</th>
                    <th className="p-3 font-semibold">Status</th>
                    <th className="p-3 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800 font-mono">
                  {filteredLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900/40 transition-colors">
                      <td className="p-3 font-bold text-zinc-700 dark:text-zinc-200">{log.id}</td>
                      <td className="p-3 font-sans text-zinc-800 dark:text-zinc-100">{log.provider}</td>
                      <td className="p-3 text-zinc-500 dark:text-zinc-400 text-[11px]">
                        {new Date(log.timestamp).toLocaleTimeString('en-IN', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                      <td className="p-3 font-sans">
                        <div className="font-bold text-zinc-900 dark:text-zinc-50">{log.studentName}</div>
                        <div className="text-[10px] text-zinc-500 dark:text-zinc-400 font-mono">{log.phone}</div>
                      </td>
                      <td className="p-3 font-sans text-[11px] text-zinc-700 dark:text-zinc-200 max-w-[200px] truncate">
                        {log.course}
                      </td>
                      <td className="p-3 font-sans">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            log.status === 'SUCCESS'
                              ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200'
                              : log.status === 'DUPLICATE_IGNORED'
                              ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200'
                              : 'bg-red-500/20 text-red-600'
                          }`}
                        >
                          {log.status}
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        <button
                          onClick={() => setInspectEvent(log)}
                          className="px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-100 text-[11px] font-sans font-semibold transition-colors"
                        >
                          View Payload
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB 7: LIVE MARKETING LEADS INFLOW QUEUE */}
      {/* ============================================================== */}
      {activeTab === 'queue' && (
        <div className="space-y-4">
          <div className="p-4 sm:p-5 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-200 dark:border-zinc-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
                  <Users className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />
                  <span>Marketing Lead Inflow Stream ({marketingLeads.length} Students)</span>
                </h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Live admissions pipeline filtered by automated marketing sources (Meta Ads, Google Ads, Website).
                </p>
              </div>

              <button
                onClick={() => setActiveView('kanban')}
                className="px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-100 text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                <span>Open Kanban Sales Board</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Inflow List */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {marketingLeads.slice(0, 18).map((l) => (
                <div
                  key={l.id}
                  onClick={() => setSelectedLeadId(l.id)}
                  className="p-3.5 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 hover:border-zinc-200 dark:border-zinc-800 cursor-pointer transition-all space-y-2 group"
                >
                  <div className="flex items-center justify-between">
                    <StudentIdBadge studentId={l.studentId || l.id} size="sm" />
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800">
                      {l.source}
                    </span>
                  </div>

                  <div>
                    <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-50 group-hover:text-zinc-700 dark:text-zinc-200 transition-colors">
                      {l.studentName}
                    </h4>
                    <div className="text-[11px] text-zinc-500 dark:text-zinc-400 font-mono mt-0.5">
                      📞 {l.phone}
                    </div>
                  </div>

                  <div className="text-[11px] text-zinc-700 dark:text-zinc-200 line-clamp-1">
                    🎓 {l.interestedCourse}
                  </div>

                  <div className="pt-2 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-between text-[10px]">
                    <span className="text-zinc-500 dark:text-zinc-400 font-mono">
                      {new Date(l.createdAt).toLocaleDateString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                      })}
                    </span>
                    <span className="text-zinc-700 dark:text-zinc-200 font-bold">
                      Stage: {l.stage}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB 8: WEBHOOK & API SETTINGS */}
      {/* ============================================================== */}
      {activeTab === 'settings' && (
        <div className="space-y-4">
          <div className="p-4 sm:p-5 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-4">
            <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
              <Link2 className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />
              <span>Automated Lead Inflow & Assignment Rules</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 space-y-3">
                <h4 className="font-bold text-zinc-800 dark:text-zinc-100">Counselor Auto-Assignment Engine</h4>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  New marketing leads from Facebook, Instagram, Google Ads & Website are distributed automatically.
                </p>
                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-zinc-700 dark:text-zinc-200 cursor-pointer">
                    <input type="radio" name="assign" defaultChecked className="text-zinc-700 dark:text-zinc-200" />
                    <span>Round-Robin (Equally among verified admissions counselors)</span>
                  </label>
                  <label className="flex items-center gap-2 text-zinc-700 dark:text-zinc-200 cursor-pointer">
                    <input type="radio" name="assign" className="text-zinc-700 dark:text-zinc-200" />
                    <span>Regional Center Proximity (HQ vs Patna vs Ranchi branches)</span>
                  </label>
                  <label className="flex items-center gap-2 text-zinc-700 dark:text-zinc-200 cursor-pointer">
                    <input type="radio" name="assign" className="text-zinc-700 dark:text-zinc-200" />
                    <span>Course Specialization (Management vs Tech vs Humanities)</span>
                  </label>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 space-y-3">
                <h4 className="font-bold text-zinc-800 dark:text-zinc-100">Deduplication & Follow-up Rules</h4>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  Handles repeat inquiries from the same phone number or email across different ad campaigns.
                </p>
                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-zinc-700 dark:text-zinc-200 cursor-pointer">
                    <input type="checkbox" defaultChecked className="text-zinc-700 dark:text-zinc-200 rounded" />
                    <span>Merge repeat inquiry into existing student timeline (Do not duplicate ID)</span>
                  </label>
                  <label className="flex items-center gap-2 text-zinc-700 dark:text-zinc-200 cursor-pointer">
                    <input type="checkbox" defaultChecked className="text-zinc-700 dark:text-zinc-200 rounded" />
                    <span>Send immediate WhatsApp auto-reply confirmation to student</span>
                  </label>
                  <label className="flex items-center gap-2 text-zinc-700 dark:text-zinc-200 cursor-pointer">
                    <input type="checkbox" defaultChecked className="text-zinc-700 dark:text-zinc-200 rounded" />
                    <span>Alert assigned counselor via CRM notifications desk</span>
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Raw Payload Inspector Modal */}
      {inspectEvent && (
        <div className="fixed inset-0 z-50 bg-zinc-50 dark:bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[85vh]">
            <div className="p-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
              <div>
                <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
                  <span>Raw Webhook Payload</span>
                  <span className="font-mono text-zinc-700 dark:text-zinc-200 text-xs">[{inspectEvent.id}]</span>
                </h4>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  Received from {inspectEvent.provider} at {new Date(inspectEvent.timestamp).toLocaleString('en-IN')}
                </p>
              </div>
              <button
                onClick={() => setInspectEvent(null)}
                className="p-1 rounded-lg text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 transition-colors"
              >
                ✕
              </button>
            </div>

            <div className="p-4 overflow-y-auto space-y-3">
              <div className="p-3 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs space-y-1">
                <div className="text-zinc-500 dark:text-zinc-400">
                  Student Name: <strong className="text-zinc-900 dark:text-zinc-50">{inspectEvent.studentName}</strong>
                </div>
                <div className="text-zinc-500 dark:text-zinc-400">
                  Phone: <strong className="text-zinc-900 dark:text-zinc-50 font-mono">{inspectEvent.phone}</strong>
                </div>
                <div className="text-zinc-500 dark:text-zinc-400">
                  Diagnostic: <span className="text-zinc-700 dark:text-zinc-200">{inspectEvent.diagnosticMessage}</span>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5 text-xs text-zinc-500 dark:text-zinc-400 font-semibold">
                  <span>JSON Payload:</span>
                  <button
                    onClick={() => handleCopy(JSON.stringify(inspectEvent.rawPayload, null, 2), 'payload_json')}
                    className="text-[11px] text-zinc-700 dark:text-zinc-200 hover:underline flex items-center gap-1"
                  >
                    {copiedKey === 'payload_json' ? <Check className="w-3 h-3 text-zinc-700 dark:text-zinc-200" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedKey === 'payload_json' ? 'Copied' : 'Copy JSON'}</span>
                  </button>
                </div>
                <pre className="p-3 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-[11px] font-mono text-zinc-700 dark:text-zinc-200 overflow-x-auto">
                  {JSON.stringify(inspectEvent.rawPayload, null, 2)}
                </pre>
              </div>
            </div>

            <div className="p-3 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-black flex justify-end">
              <button
                onClick={() => setInspectEvent(null)}
                className="px-4 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 text-xs font-semibold transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
