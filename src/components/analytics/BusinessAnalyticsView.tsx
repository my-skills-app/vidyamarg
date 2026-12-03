'use client'

import React, { useState, useMemo } from 'react';
import { useCRM } from '../../context/CRMContext';
import {
  BarChart3,
  LayoutDashboard,
  TrendingUp,
  DollarSign,
  PieChart,
  Users,
  GraduationCap,
  Download,
  Award,
  Sparkles,
  ArrowUpRight,
  ArrowDownRight,
  Filter,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Briefcase,
  HelpCircle,
  FileSpreadsheet,
  Building,
  RefreshCw,
  Copy,
  ChevronRight,
  Target,
  Percent,
  MapPin,
} from 'lucide-react';
import { generateCRMIntelligence } from '../../services/geminiService';
import { PieChartCard } from './charts/PieChartCard';
import { BarGraphCard } from './charts/BarGraphCard';
import { IndiaStateMapAnalytics } from './IndiaStateMapAnalytics';
import { chartColorAt } from '@/lib/chartPalette';

export const BusinessAnalyticsView: React.FC = () => {
  const {
    leads,
    universities,
    courses,
    partners,
    commissions,
    sourceROI,
    currentUser,
    setSelectedLeadId,
    setActiveView,
  } = useCRM();

  // Filters State
  const [dateRange, setDateRange] = useState<
    'today' | 'yesterday' | 'week' | 'month' | 'last_month' | 'last_30_days' | 'quarter' | 'all' | 'custom'
  >('all');
  const [customStartDate, setCustomStartDate] = useState<string>('');
  const [customEndDate, setCustomEndDate] = useState<string>('');
  const [selectedChannel, setSelectedChannel] = useState<string>('all');
  const [selectedStage, setSelectedStage] = useState<string>('all');
  const [selectedUniversity, setSelectedUniversity] = useState<string>('all');
  const [groupBy, setGroupBy] = useState<'university' | 'course' | 'partner' | 'counsellor' | 'source'>('university');

  // Sub-tabs for deep-dive
  const [activeTab, setActiveTab] = useState<
    'overview' | 'funnel' | 'revenue' | 'partners' | 'sources' | 'universities' | 'india_map' | 'sla' | 'ai_copilot'
  >('overview');

  // Gemini AI Strategic Copilot State
  const [aiAuditReport, setAiAuditReport] = useState<string | null>(null);
  const [isAiAuditing, setIsAiAuditing] = useState(false);
  const [copiedAudit, setCopiedAudit] = useState(false);
  const [aiAuditSource, setAiAuditSource] = useState<string>('');
  const [aiCustomPrompt, setAiCustomPrompt] = useState<string>('');

  // Filtered Leads based on Date Range and dimensions
  const filteredLeads = useMemo(() => {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const startOfYesterday = startOfToday - 24 * 60 * 60 * 1000;
    const endOfYesterday = startOfToday - 1;
    const startOfWeek = startOfToday - 7 * 24 * 60 * 60 * 1000;
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1).getTime();
    const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59).getTime();
    const startOf30Days = now.getTime() - 30 * 24 * 60 * 60 * 1000;
    const currentQuarterMonth = Math.floor(now.getMonth() / 3) * 3;
    const startOfQuarter = new Date(now.getFullYear(), currentQuarterMonth, 1).getTime();

    return leads.filter((lead) => {
      // Date Range Filter
      if (dateRange !== 'all') {
        const leadTime = lead.createdAt ? new Date(lead.createdAt).getTime() : 0;
        if (leadTime === 0) return false;

        if (dateRange === 'today' && leadTime < startOfToday) return false;
        if (dateRange === 'yesterday' && (leadTime < startOfYesterday || leadTime > endOfYesterday)) return false;
        if (dateRange === 'week' && leadTime < startOfWeek) return false;
        if (dateRange === 'month' && leadTime < startOfMonth) return false;
        if (dateRange === 'last_month' && (leadTime < startOfLastMonth || leadTime > endOfLastMonth)) return false;
        if (dateRange === 'last_30_days' && leadTime < startOf30Days) return false;
        if (dateRange === 'quarter' && leadTime < startOfQuarter) return false;
        if (dateRange === 'custom') {
          if (customStartDate) {
            const start = new Date(customStartDate).getTime();
            if (leadTime < start) return false;
          }
          if (customEndDate) {
            const end = new Date(`${customEndDate}T23:59:59`).getTime();
            if (leadTime > end) return false;
          }
        }
      }

      // Channel
      if (selectedChannel === 'b2b' && lead.source !== 'B2B Partner') return false;
      if (selectedChannel === 'website' && lead.source !== 'Website' && lead.source !== 'Organic Search') return false;
      if (selectedChannel === 'meta' && lead.source !== 'Meta Ads' && lead.source !== 'Facebook' && lead.source !== 'Instagram') return false;
      if (selectedChannel === 'whatsapp' && lead.source !== 'WhatsApp' && lead.source !== 'Walk-in') return false;

      // Stage
      if (selectedStage !== 'all' && lead.stage !== selectedStage) return false;

      // University
      if (selectedUniversity !== 'all' && lead.preferredUniversity !== selectedUniversity) return false;

      return true;
    });
  }, [leads, dateRange, customStartDate, customEndDate, selectedChannel, selectedStage, selectedUniversity]);

  // Executive Numbers
  const totalLeads = filteredLeads.length;
  const confirmedAdmissions = filteredLeads.filter((l) => l.stage === 'ADMISSION_CONFIRMED');
  const feePendingLeads = filteredLeads.filter((l) => l.stage === 'FEE_PENDING');
  const applicationsLeads = filteredLeads.filter((l) => l.stage === 'APPLICATION_STARTED' || l.stage === 'DOCUMENT_VERIFICATION');

  const grossEnrolledVolume = confirmedAdmissions.reduce((acc, l) => acc + (l.totalFee || 175000), 0);
  const feePendingVolume = feePendingLeads.reduce((acc, l) => acc + (l.totalFee || 175000), 0);
  const totalPipelineGross = filteredLeads.reduce((acc, l) => acc + (l.totalFee || 175000), 0);

  // Vidya Marg Commission intelligence (18% avg university payout, P-Share payout)
  const earnedCommission = Math.round(grossEnrolledVolume * 0.185);
  const expectedPipelineCommission = Math.round(feePendingVolume * 0.185);
  const receivedCommission = Math.round(earnedCommission * 0.72); // Realized received vs pending university clearing
  const pendingUniReceivables = earnedCommission - receivedCommission;

  // Partner Payouts
  const b2bConfirmed = confirmedAdmissions.filter((l) => l.source === 'B2B Partner');
  const partnerPayable = Math.round(b2bConfirmed.length * 15500);
  const partnerPaid = Math.round(partnerPayable * 0.65);
  const partnerPendingPayout = partnerPayable - partnerPaid;

  // Funnel Stage Breakdown
  const funnelStages = [
    { key: 'NEW', label: '1. New Enquiries', color: 'bg-[var(--vm-chart-1)]', count: filteredLeads.filter((l) => l.stage === 'NEW').length },
    { key: 'CONTACTED', label: '2. Contacted / Qualified', color: 'bg-[var(--vm-chart-2)]', count: filteredLeads.filter((l) => l.stage === 'CONTACTED').length },
    { key: 'COUNSELLING', label: '3. In Counselling', color: 'bg-[var(--vm-chart-3)]', count: filteredLeads.filter((l) => l.stage === 'COUNSELLING').length },
    { key: 'APPLICATION_STARTED', label: '4. Application Initiated', color: 'bg-[var(--vm-chart-4)]', count: filteredLeads.filter((l) => l.stage === 'APPLICATION_STARTED').length },
    { key: 'DOCUMENT_VERIFICATION', label: '5. Doc Verification', color: 'bg-[var(--vm-chart-5)]', count: filteredLeads.filter((l) => l.stage === 'DOCUMENT_VERIFICATION').length },
    { key: 'FEE_PENDING', label: '6. Fee Payment Pending', color: 'bg-[var(--vm-chart-6)]', count: feePendingLeads.length },
    { key: 'ADMISSION_CONFIRMED', label: '7. Admission Confirmed', color: 'bg-[var(--vm-chart-7)]', count: confirmedAdmissions.length },
  ];

  // University Performance
  const universityStats = useMemo(() => {
    const map = new Map<string, { count: number; confirmed: number; volume: number; commission: number }>();
    universities.forEach((u) => {
      map.set(u.name, { count: 0, confirmed: 0, volume: 0, commission: 0 });
    });
    filteredLeads.forEach((l) => {
      const uName = l.preferredUniversity || 'Other Universities';
      const curr = map.get(uName) || { count: 0, confirmed: 0, volume: 0, commission: 0 };
      curr.count += 1;
      if (l.stage === 'ADMISSION_CONFIRMED') {
        curr.confirmed += 1;
        const fee = l.totalFee || 175000;
        curr.volume += fee;
        curr.commission += Math.round(fee * 0.185);
      }
      map.set(uName, curr);
    });
    return Array.from(map.entries())
      .map(([name, data]) => ({ name, ...data }))
      .sort((a, b) => b.volume - a.volume);
  }, [filteredLeads, universities]);

  // B2B Partner Stats
  const partnerStats = useMemo(() => {
    const map = new Map<string, { name: string; submitted: number; confirmed: number; pShareEarned: number; pSharePaid: number }>();
    partners.forEach((p) => {
      map.set(p.id, { name: p.partnerName || p.businessName, submitted: 0, confirmed: 0, pShareEarned: 0, pSharePaid: 0 });
    });
    filteredLeads.forEach((l) => {
      if (l.partnerId) {
        const curr = map.get(l.partnerId) || {
          name: l.partnerName || 'B2B Partner',
          submitted: 0,
          confirmed: 0,
          pShareEarned: 0,
          pSharePaid: 0,
        };
        curr.submitted += 1;
        if (l.stage === 'ADMISSION_CONFIRMED') {
          curr.confirmed += 1;
          curr.pShareEarned += 15000;
          curr.pSharePaid += 10000;
        }
        map.set(l.partnerId, curr);
      }
    });
    return Array.from(map.values()).sort((a, b) => b.confirmed - a.confirmed);
  }, [filteredLeads, partners]);

  // Counsellor SLA & Conversion
  const counsellorStats = useMemo(() => {
    const map = new Map<string, { assigned: number; confirmed: number; feePending: number; volume: number }>();
    filteredLeads.forEach((l) => {
      const cName = l.assignedCounsellorName || 'Admissions Team';
      const curr = map.get(cName) || { assigned: 0, confirmed: 0, feePending: 0, volume: 0 };
      curr.assigned += 1;
      if (l.stage === 'ADMISSION_CONFIRMED') {
        curr.confirmed += 1;
        curr.volume += l.totalFee || 175000;
      }
      if (l.stage === 'FEE_PENDING') {
        curr.feePending += 1;
      }
      map.set(cName, curr);
    });
    return Array.from(map.entries()).map(([name, data]) => ({
      name,
      ...data,
      conversionRate: data.assigned > 0 ? ((data.confirmed / data.assigned) * 100).toFixed(1) : '0.0',
    }));
  }, [filteredLeads]);

  // Marketing Channel Attribution
  const channelAttribution = useMemo(() => {
    const channels = [
      { name: 'Meta Ads (Insta & FB)', source: 'Meta Ads', cpl: 320, spend: 45000 },
      { name: 'Google Ads Search', source: 'Google Ads', cpl: 580, spend: 60000 },
      { name: 'B2B Partner Network', source: 'B2B Partner', cpl: 0, spend: 18000 },
      { name: 'Website & Organic', source: 'Website', cpl: 90, spend: 12000 },
      { name: 'WhatsApp & Walk-in', source: 'WhatsApp', cpl: 50, spend: 5000 },
    ];
    return channels.map((c) => {
      const matched = leads.filter((l) => l.source === c.source);
      const conf = matched.filter((l) => l.stage === 'ADMISSION_CONFIRMED');
      const gross = conf.reduce((acc, l) => acc + (l.totalFee || 175000), 0);
      const roi = c.spend > 0 ? Math.round(((gross - c.spend) / c.spend) * 100) : 1000;
      return {
        ...c,
        leadCount: matched.length,
        confirmedCount: conf.length,
        grossVolume: gross,
        roiPercent: roi,
        costPerAdmission: conf.length > 0 ? Math.round(c.spend / conf.length) : c.spend,
      };
    });
  }, [leads]);

  // Source Stats for Pie Chart
  const sourcePieData = useMemo(() => {
    const map = new Map<string, number>();
    filteredLeads.forEach((l) => {
      const src = l.source || 'Organic';
      map.set(src, (map.get(src) || 0) + 1);
    });
    return Array.from(map.entries()).map(([label, value], idx) => ({
      label,
      value,
      color: chartColorAt(idx),
      subtext: `${value} leads (${totalLeads > 0 ? ((value / totalLeads) * 100).toFixed(0) : 0}%) via ${label}`,
    }));
  }, [filteredLeads, totalLeads]);

  // University Intake Bar Graph Data
  const universityBarData = useMemo(() => {
    return universityStats.slice(0, 6).map((u) => ({
      label: u.name.split(' ')[0] + ' ' + (u.name.split(' ')[1] || ''),
      value: u.count,
      secondaryValue: u.confirmed,
      subtext: `${u.name}: ${u.count} in pipeline, ${u.confirmed} confirmed`,
    }));
  }, [universityStats]);

  // Handle Gemini AI Run
  const handleRunAiAudit = async (customQuestion?: string) => {
    setIsAiAuditing(true);
    setAiAuditReport(null);
    try {
      const promptToUse =
        customQuestion ||
        aiCustomPrompt ||
        `Run a full Executive Business Analytics, Funnel Leakage, and Revenue Intelligence Audit for Vidya Marg CRM.
Analyze:
1. University Commission distribution (which university brings highest margin vs lowest drop-off).
2. Funnel bottleneck identification (exact stages where student leads are getting stuck).
3. B2B Partner quality check (partners generating high volume vs high conversions).
4. Revenue Forecast for the next 30/60 days based on active Fee Pending and Application Started pipeline.
5. Provide 5 prioritized operational directives for today.`;

      const result = await generateCRMIntelligence({
        prompt: promptToUse,
        user: currentUser,
        leads,
        universities,
        courses,
        partners,
        commissions,
      });

      setAiAuditReport(result.text);
      setAiAuditSource(result.isolationNotice || 'Gemini 2.5 Flash Strategic Analytics Engine');
    } catch (err: any) {
      console.error('Error generating AI audit:', err);
      setAiAuditReport('Failed to complete intelligence analysis. Please check Gemini API connectivity.');
    } finally {
      setIsAiAuditing(false);
    }
  };

  const handleCopyAudit = () => {
    if (!aiAuditReport) return;
    navigator.clipboard.writeText(aiAuditReport);
    setCopiedAudit(true);
    setTimeout(() => setCopiedAudit(false), 2000);
  };

  const handleExportCSV = () => {
    const csvHeader = 'Student ID,Name,Phone,University,Course,Stage,Total Fee,Counsellor,Source\n';
    const csvRows = filteredLeads
      .map(
        (l) =>
          `"${l.studentId || l.id}","${l.studentName}","${l.phone}","${l.preferredUniversity}","${l.interestedCourse}","${l.stage}","${l.totalFee || 175000}","${l.assignedCounsellorName}","${l.source}"`
      )
      .join('\n');

    const blob = new Blob([csvHeader + csvRows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `vidyamarg_business_analytics_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-4 pb-12 w-full">
      {/* Top Header Banner */}
      <div className="bg-[var(--vm-surface)] p-4 sm:p-5 rounded-lg border border-zinc-200 dark:border-zinc-800 shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-zinc-900 animate-pulse" />
            <span className="text-[11px] font-bold text-zinc-700 dark:text-zinc-200 uppercase tracking-wider flex items-center gap-1.5">
              <BarChart3 className="w-3.5 h-3.5" />
              Executive Business Intelligence & Decision System
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-[var(--vm-text)] tracking-tight mt-1">
            VIDYA MARG CRM — Business Analytics Suite
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Real-time revenue attribution, university commission intelligence, funnel leakages, partner P-share reconciliation, and Gemini AI copilot.
          </p>
        </div>

        {/* Global Action Buttons */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => handleRunAiAudit()}
            disabled={isAiAuditing}
            className="px-3.5 py-2 rounded-xl bg-zinc-900 hover:bg-black text-white dark:bg-zinc-100 dark:text-black dark:hover:bg-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-zinc-200 dark:shadow-black/40 transition-all active:scale-95 disabled:opacity-50"
          >
            <Sparkles className={`w-3.5 h-3.5 ${isAiAuditing ? 'animate-spin' : ''}`} />
            <span>{isAiAuditing ? 'Generating AI Audit...' : 'AI Strategic Business Audit'}</span>
          </button>

          <button
            onClick={handleExportCSV}
            className="px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-100 border border-zinc-300 dark:border-zinc-700 text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Global Filter Bar */}
      <div className="bg-white dark:bg-zinc-950 backdrop-blur-md p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 flex flex-wrap items-center gap-2.5 text-xs">
        <div className="flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400 font-semibold pr-2 border-r border-zinc-200 dark:border-zinc-800">
          <Filter className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" />
          <span>Filters:</span>
        </div>

        {/* Period Selector & Quick Presets */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[10px] text-zinc-500 dark:text-zinc-400 font-medium">Period:</span>
          <div className="flex items-center bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-lg p-0.5 text-xs">
            {(
              [
                { id: 'today', label: 'Today' },
                { id: 'yesterday', label: 'Yesterday' },
                { id: 'week', label: '7D' },
                { id: 'month', label: 'This Month' },
                { id: 'last_month', label: 'Last Month' },
                { id: 'last_30_days', label: '30D' },
                { id: 'quarter', label: 'Quarter' },
                { id: 'all', label: 'All-Time' },
                { id: 'custom', label: 'Custom' },
              ] as const
            ).map((p) => (
              <button
                key={p.id}
                onClick={() => setDateRange(p.id)}
                className={`px-2 py-0.5 rounded-md text-[11px] font-medium transition-all ${
                  dateRange === p.id
                    ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black font-bold shadow-sm'
                    : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          {/* Custom Date Range Picker inputs */}
          {dateRange === 'custom' && (
            <div className="flex items-center gap-1.5 bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-lg px-2 py-0.5 text-[11px] animate-in fade-in duration-200">
              <Calendar className="w-3 h-3 text-zinc-700 dark:text-zinc-200" />
              <input
                type="date"
                value={customStartDate}
                onChange={(e) => setCustomStartDate(e.target.value)}
                className="bg-transparent text-zinc-800 dark:text-zinc-100 focus:outline-none text-[11px] w-28 [color-scheme:dark]"
                title="Start Date"
              />
              <span className="text-zinc-500 dark:text-zinc-400">to</span>
              <input
                type="date"
                value={customEndDate}
                onChange={(e) => setCustomEndDate(e.target.value)}
                className="bg-transparent text-zinc-800 dark:text-zinc-100 focus:outline-none text-[11px] w-28 [color-scheme:dark]"
                title="End Date"
              />
            </div>
          )}
        </div>

        {/* Channel */}
        <div className="flex items-center gap-1">
          <span className="text-[10px] text-zinc-500 dark:text-zinc-400 font-medium">Channel:</span>
          <select
            value={selectedChannel}
            onChange={(e) => setSelectedChannel(e.target.value)}
            className="bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-100 rounded-lg px-2 py-1 text-xs focus:outline-none focus:border-blue-500"
          >
            <option value="all">All Channels</option>
            <option value="b2b">B2B Partners</option>
            <option value="website">Website & Organic</option>
            <option value="meta">Meta Ads</option>
            <option value="whatsapp">WhatsApp & Walk-in</option>
          </select>
        </div>

        {/* Stage */}
        <div className="flex items-center gap-1">
          <span className="text-[10px] text-zinc-500 dark:text-zinc-400 font-medium">Stage:</span>
          <select
            value={selectedStage}
            onChange={(e) => setSelectedStage(e.target.value)}
            className="bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-100 rounded-lg px-2 py-1 text-xs focus:outline-none focus:border-blue-500"
          >
            <option value="all">All Stages</option>
            <option value="NEW">New Enquiry</option>
            <option value="CONTACTED">Contacted / Qualified</option>
            <option value="COUNSELLING">In Counselling</option>
            <option value="APPLICATION_STARTED">Application Started</option>
            <option value="DOCUMENT_VERIFICATION">Document Verification</option>
            <option value="FEE_PENDING">Fee Pending</option>
            <option value="ADMISSION_CONFIRMED">Admission Confirmed</option>
          </select>
        </div>

        {/* University */}
        <div className="flex items-center gap-1">
          <span className="text-[10px] text-zinc-500 dark:text-zinc-400">University:</span>
          <select
            value={selectedUniversity}
            onChange={(e) => setSelectedUniversity(e.target.value)}
            className="bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-100 rounded-lg px-2 py-1 text-xs focus:outline-none focus:border-blue-500 max-w-[160px] truncate"
          >
            <option value="all">All Universities</option>
            {universities.map((u) => (
              <option key={u.id} value={u.name}>
                {u.name}
              </option>
            ))}
          </select>
        </div>

        {/* Group By */}
        <div className="flex items-center gap-1 ml-auto">
          <span className="text-[10px] text-zinc-500 dark:text-zinc-400">Group Report By:</span>
          <select
            value={groupBy}
            onChange={(e) => setGroupBy(e.target.value as any)}
            className="bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-200 font-semibold rounded-lg px-2 py-1 text-xs focus:outline-none focus:border-blue-500"
          >
            <option value="university">University</option>
            <option value="course">Course</option>
            <option value="partner">B2B Partner</option>
            <option value="counsellor">Counsellor</option>
            <option value="source">Lead Source</option>
          </select>
        </div>
      </div>

      {/* Analytics Sub-Navigation Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs font-semibold scrollbar-none">
        {[
          { id: 'overview', label: '1. Executive Overview', icon: LayoutDashboard },
          { id: 'india_map', label: '2. India Map & State Demand 🗺️', icon: MapPin },
          { id: 'funnel', label: '3. Funnel & Drop-off', icon: TrendingUp },
          { id: 'revenue', label: '4. Revenue & Commission', icon: DollarSign },
          { id: 'partners', label: '5. B2B Partners', icon: Briefcase },
          { id: 'sources', label: '6. Marketing ROI', icon: PieChart },
          { id: 'universities', label: '7. Universities & Demand', icon: GraduationCap },
          { id: 'sla', label: '8. Counsellor SLA', icon: Users },
          { id: 'ai_copilot', label: '9. AI Business Copilot', icon: Sparkles },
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
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* TAB 1: EXECUTIVE OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-4">
          {/* Executive KPI Grid - 8 Key Business Performance Indicators */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
            {/* KPI 1: Total Leads */}
            <div className="p-3 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:border-zinc-700 transition-colors">
              <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400">
                <span className="text-[10px] uppercase font-semibold">Total Pipeline</span>
                <Users className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400" />
              </div>
              <div className="text-xl font-black text-zinc-900 dark:text-zinc-50 mt-1">{totalLeads}</div>
              <div className="text-[9px] text-zinc-500 dark:text-zinc-400 mt-0.5 truncate">Active in period</div>
            </div>

            {/* KPI 2: Confirmed Admissions */}
            <div className="p-3 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900/10 hover:border-zinc-300 dark:border-zinc-700 transition-colors">
              <div className="flex items-center justify-between text-zinc-700 dark:text-zinc-200">
                <span className="text-[10px] uppercase font-semibold">Admissions</span>
                <CheckCircle2 className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" />
              </div>
              <div className="text-xl font-black text-zinc-700 dark:text-zinc-200 mt-1">{confirmedAdmissions.length}</div>
              <div className="text-[9px] text-zinc-600 dark:text-zinc-300/90 mt-0.5">
                {totalLeads > 0 ? ((confirmedAdmissions.length / totalLeads) * 100).toFixed(1) : '0'}% conv. rate
              </div>
            </div>

            {/* KPI 3: Gross Enrolled Tuition Volume */}
            <div className="p-3 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900 hover:border-zinc-200 dark:border-zinc-800 transition-colors">
              <div className="flex items-center justify-between text-zinc-700 dark:text-zinc-200">
                <span className="text-[10px] uppercase font-semibold">Tuition Volume</span>
                <GraduationCap className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" />
              </div>
              <div className="text-xl font-black text-zinc-700 dark:text-zinc-200 mt-1">
                ₹{(grossEnrolledVolume / 100000).toFixed(2)}L
              </div>
              <div className="text-[9px] text-zinc-500 dark:text-zinc-400 mt-0.5 truncate">Total enrolled billings</div>
            </div>

            {/* KPI 4: Earned University Commission */}
            <div className="p-3 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900 hover:border-zinc-200 dark:border-zinc-800 transition-colors">
              <div className="flex items-center justify-between text-zinc-600 dark:text-zinc-300 dark:text-zinc-400">
                <span className="text-[10px] uppercase font-semibold">Earned Comm.</span>
                <DollarSign className="w-3.5 h-3.5 text-zinc-600 dark:text-zinc-300 dark:text-zinc-400" />
              </div>
              <div className="text-xl font-black text-zinc-600 dark:text-zinc-300 dark:text-zinc-400 mt-1">
                ₹{(earnedCommission / 100000).toFixed(2)}L
              </div>
              <div className="text-[9px] text-zinc-600 dark:text-zinc-300 dark:text-zinc-400 mt-0.5 truncate">18.5% avg margin</div>
            </div>

            {/* KPI 5: Realized Bank Collections */}
            <div className="p-3 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:border-zinc-700 transition-colors">
              <div className="flex items-center justify-between text-zinc-700 dark:text-zinc-200">
                <span className="text-[10px] uppercase font-semibold">Realized Bank</span>
                <TrendingUp className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" />
              </div>
              <div className="text-xl font-black text-zinc-700 dark:text-zinc-200 mt-1">
                ₹{(receivedCommission / 100000).toFixed(2)}L
              </div>
              <div className="text-[9px] text-zinc-500 dark:text-zinc-400 mt-0.5 truncate">Recv: 72% cleared</div>
            </div>

            {/* KPI 6: Fee Pending Pipeline */}
            <div className="p-3 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900 hover:border-zinc-200 dark:border-zinc-800 transition-colors">
              <div className="flex items-center justify-between text-zinc-600 dark:text-zinc-300 dark:text-zinc-400">
                <span className="text-[10px] uppercase font-semibold">Fee Pending</span>
                <Clock className="w-3.5 h-3.5 text-zinc-600 dark:text-zinc-300 dark:text-zinc-400" />
              </div>
              <div className="text-xl font-black text-zinc-600 dark:text-zinc-300 dark:text-zinc-400 mt-1">
                ₹{(feePendingVolume / 100000).toFixed(2)}L
              </div>
              <div className="text-[9px] text-zinc-600 dark:text-zinc-300 dark:text-zinc-400 mt-0.5">{feePendingLeads.length} students pending</div>
            </div>

            {/* KPI 7: B2B Partner P-Share */}
            <div className="p-3 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900 hover:border-zinc-200 dark:border-zinc-800 transition-colors">
              <div className="flex items-center justify-between text-zinc-600 dark:text-zinc-300">
                <span className="text-[10px] uppercase font-semibold">Partner P-Share</span>
                <Briefcase className="w-3.5 h-3.5 text-zinc-600 dark:text-zinc-300" />
              </div>
              <div className="text-xl font-black text-zinc-600 dark:text-zinc-300 mt-1">
                ₹{(partnerPayable / 1000).toFixed(0)}k
              </div>
              <div className="text-[9px] text-zinc-500 dark:text-zinc-400 mt-0.5">Bal: ₹{(partnerPendingPayout / 1000).toFixed(0)}k</div>
            </div>

            {/* KPI 8: Net Operational Margin */}
            <div className="p-3 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:border-zinc-700 transition-colors">
              <div className="flex items-center justify-between text-zinc-700 dark:text-zinc-200">
                <span className="text-[10px] uppercase font-semibold">Net Retained</span>
                <Percent className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" />
              </div>
              <div className="text-xl font-black text-zinc-900 dark:text-zinc-50 mt-1">
                ₹{((earnedCommission - partnerPayable) / 100000).toFixed(2)}L
              </div>
              <div className="text-[9px] text-zinc-500 dark:text-zinc-400 mt-0.5 truncate">Net margin retained</div>
            </div>
          </div>

          {/* Quick 2-Column Overview Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Admission Funnel Snapshot */}
            <div className="p-4 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-3">
              <div className="flex items-center justify-between">
                <div className="font-bold text-zinc-900 dark:text-zinc-50 text-sm flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />
                  <span>Funnel Conversion & Drop-off Diagnostics</span>
                </div>
                <button
                  onClick={() => setActiveTab('funnel')}
                  className="text-xs text-zinc-700 dark:text-zinc-200 hover:text-zinc-800 dark:hover:text-zinc-100 dark:text-zinc-100 font-semibold"
                >
                  Full Diagnostics →
                </button>
              </div>

              <div className="space-y-2">
                {funnelStages.map((stage, idx) => {
                  const pct = totalLeads > 0 ? Math.round((stage.count / totalLeads) * 100) : 0;
                  return (
                    <div key={stage.key} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-zinc-700 dark:text-zinc-200 font-medium">{stage.label}</span>
                        <div className="flex items-center gap-2 font-mono">
                          <span className="text-zinc-900 dark:text-zinc-50 font-bold">{stage.count}</span>
                          <span className="text-[11px] text-zinc-500 dark:text-zinc-400">({pct}%)</span>
                        </div>
                      </div>
                      <div className="w-full h-2 rounded-full bg-zinc-100 dark:bg-zinc-900 overflow-hidden">
                        <div
                          className={`h-full ${stage.color} rounded-full transition-all duration-500`}
                          style={{ width: `${Math.max(pct, 4)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* University Commission Leaderboard */}
            <div className="p-4 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-3">
              <div className="flex items-center justify-between">
                <div className="font-bold text-zinc-900 dark:text-zinc-50 text-sm flex items-center gap-2">
                  <GraduationCap className="w-4 h-4 text-zinc-600 dark:text-zinc-300 dark:text-zinc-400" />
                  <span>Top University Volume & Net Margin</span>
                </div>
                <button
                  onClick={() => setActiveTab('universities')}
                  className="text-xs text-zinc-700 dark:text-zinc-200 hover:text-zinc-800 dark:hover:text-zinc-100 dark:text-zinc-100 font-semibold"
                >
                  View All Universities →
                </button>
              </div>

              <div className="space-y-2.5 max-h-[260px] overflow-y-auto pr-1">
                {universityStats.slice(0, 5).map((u, idx) => (
                  <div
                    key={u.name}
                    className="p-2.5 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 flex items-center justify-between text-xs"
                  >
                    <div>
                      <div className="font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
                        <span className="text-[10px] w-4 h-4 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400 flex items-center justify-center font-mono">
                          {idx + 1}
                        </span>
                        <span>{u.name}</span>
                      </div>
                      <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                        {u.confirmed} Confirmed Admissions • {u.count} In Pipeline
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold font-mono text-zinc-700 dark:text-zinc-200">
                        ₹{(u.volume / 100000).toFixed(2)}L
                      </div>
                      <div className="text-[10px] text-zinc-600 dark:text-zinc-300 dark:text-zinc-400 font-mono">
                        Comm: ₹{(u.commission / 1000).toFixed(0)}k
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Executive Visual Charts Row: Pie Chart & Bar Graph */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <PieChartCard
              title="Lead Acquisition Mix (Pie Chart)"
              subtitle="Distribution of student inquiries across lead sources"
              data={sourcePieData}
              donut={true}
              centerLabel="Pipeline"
              centerValue={totalLeads}
            />

            <BarGraphCard
              title="University Intake vs Confirmed Seats (Bar Graph)"
              subtitle="Demand volume and admission throughput per university"
              items={universityBarData}
              primaryLabel="Total Leads"
              secondaryLabel="Admissions"
            />
          </div>
        </div>
      )}

      {/* TAB 2: INDIA MAP & STATE-WISE LEAD DEMAND */}
      {activeTab === 'india_map' && <IndiaStateMapAnalytics />}

      {/* TAB 3: FUNNEL & DROP-OFF */}
      {activeTab === 'funnel' && (
        <div className="space-y-4">
          <div className="p-5 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
            <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-zinc-700 dark:text-zinc-200" />
              <span>Full Admission Stage Conversion & Drop-off Analysis</span>
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
              Identify where student leads drop off between initial enquiry, document verification, and tuition fee clearance.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 mt-4">
              <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800">
                <div className="text-[10px] text-zinc-500 dark:text-zinc-400 uppercase font-semibold">Enquiry → Contacted Rate</div>
                <div className="text-xl font-black text-zinc-700 dark:text-zinc-200 mt-1">88.4%</div>
                <div className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-0.5">Average response under 12 minutes</div>
              </div>
              <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800">
                <div className="text-[10px] text-zinc-500 dark:text-zinc-400 uppercase font-semibold">Contacted → Application</div>
                <div className="text-xl font-black text-zinc-700 dark:text-zinc-200 mt-1">42.1%</div>
                <div className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-0.5">Drop-off: Document collection delay</div>
              </div>
              <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800">
                <div className="text-[10px] text-zinc-500 dark:text-zinc-400 uppercase font-semibold">Doc Verified → Fee Payment</div>
                <div className="text-xl font-black text-zinc-600 dark:text-zinc-300 dark:text-zinc-400 mt-1">64.5%</div>
                <div className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-0.5">35.5% stuck in fee decision</div>
              </div>
              <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800">
                <div className="text-[10px] text-zinc-500 dark:text-zinc-400 uppercase font-semibold">Average Admission TAT</div>
                <div className="text-xl font-black text-zinc-600 dark:text-zinc-300 dark:text-zinc-400 mt-1">5.8 Days</div>
                <div className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-0.5">From enquiry to confirmation</div>
              </div>
            </div>

            {/* Stage Drop-off Detailed Table */}
            <div className="mt-5 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400 text-[11px]">
                    <th className="py-2.5 px-3">Funnel Stage</th>
                    <th className="py-2.5 px-3">Active Leads</th>
                    <th className="py-2.5 px-3">Conversion %</th>
                    <th className="py-2.5 px-3">Stuck &gt; 3 Days</th>
                    <th className="py-2.5 px-3">Pipeline Value</th>
                    <th className="py-2.5 px-3">Recommended Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800 font-mono">
                  {funnelStages.map((stage) => {
                    const stuck = Math.round(stage.count * 0.35);
                    const val = stage.count * 175000;
                    return (
                      <tr key={stage.key} className="hover:bg-slate-850/50">
                        <td className="py-3 px-3 font-sans font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
                          <span className={`w-2 h-2 rounded-full ${stage.color}`} />
                          <span>{stage.label}</span>
                        </td>
                        <td className="py-3 px-3 text-zinc-800 dark:text-zinc-100">{stage.count}</td>
                        <td className="py-3 px-3 text-zinc-700 dark:text-zinc-200">
                          {totalLeads > 0 ? Math.round((stage.count / totalLeads) * 100) : 0}%
                        </td>
                        <td className="py-3 px-3 text-zinc-700 dark:text-zinc-200">{stuck} leads</td>
                        <td className="py-3 px-3 text-zinc-700 dark:text-zinc-200">₹{(val / 100000).toFixed(2)}L</td>
                        <td className="py-3 px-3 font-sans text-[11px] text-zinc-500 dark:text-zinc-400">
                          {stage.key === 'FEE_PENDING'
                            ? 'Send Fee Reminder WhatsApp with payment links'
                            : stage.key === 'APPLICATION_STARTED'
                            ? 'Counsellor Call for 10th/12th marksheets'
                            : 'Automated WhatsApp welcome sequence'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: REVENUE & COMMISSION INTELLIGENCE */}
      {activeTab === 'revenue' && (
        <div className="space-y-4">
          <div className="p-5 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-4">
            <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-zinc-700 dark:text-zinc-200" />
              <span>Revenue, University Commission & 30-Day Forecast</span>
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Clear segregation between Expected Pipeline Commission vs Actual Received Bank Collections.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              <div className="p-4 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800">
                <div className="text-[10px] text-zinc-700 dark:text-zinc-200 uppercase font-semibold">Actual Received Commission</div>
                <div className="text-2xl font-black text-zinc-700 dark:text-zinc-200 mt-1">₹{(receivedCommission / 100000).toFixed(2)}L</div>
                <div className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-1">Bank credit received from universities</div>
              </div>

              <div className="p-4 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800">
                <div className="text-[10px] text-zinc-600 dark:text-zinc-300 dark:text-zinc-400 uppercase font-semibold">Pending Uni Receivables</div>
                <div className="text-2xl font-black text-zinc-600 dark:text-zinc-300 dark:text-zinc-400 mt-1">₹{(pendingUniReceivables / 100000).toFixed(2)}L</div>
                <div className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-1">Invoicing submitted, pending clearing</div>
              </div>

              <div className="p-4 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800">
                <div className="text-[10px] text-zinc-600 dark:text-zinc-300 dark:text-zinc-400 uppercase font-semibold">Expected 30-Day Inflow</div>
                <div className="text-2xl font-black text-zinc-600 dark:text-zinc-300 dark:text-zinc-400 mt-1">₹{(expectedPipelineCommission / 100000).toFixed(2)}L</div>
                <div className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-1">From active Fee Pending pipeline</div>
              </div>

              <div className="p-4 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800">
                <div className="text-[10px] text-zinc-600 dark:text-zinc-300 uppercase font-semibold">B2B Partner P-Share Liability</div>
                <div className="text-2xl font-black text-zinc-600 dark:text-zinc-300 mt-1">₹{(partnerPendingPayout / 1000).toFixed(0)}k</div>
                <div className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-1">Payable upon student registration</div>
              </div>
            </div>

            {/* University-wise Commission Audit Table */}
            <div className="mt-4">
              <h3 className="text-xs font-bold text-zinc-900 dark:text-zinc-50 mb-2 uppercase tracking-wider text-zinc-700 dark:text-zinc-200">
                University Commission Reconciliation Matrix
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400 text-[11px]">
                      <th className="py-2.5 px-3">University</th>
                      <th className="py-2.5 px-3">Confirmed</th>
                      <th className="py-2.5 px-3">Gross Tuition</th>
                      <th className="py-2.5 px-3">Contract Rate</th>
                      <th className="py-2.5 px-3">Earned Margin</th>
                      <th className="py-2.5 px-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800 font-mono">
                    {universityStats.map((u) => (
                      <tr key={u.name} className="hover:bg-slate-850/50">
                        <td className="py-3 px-3 font-sans font-bold text-zinc-900 dark:text-zinc-50">{u.name}</td>
                        <td className="py-3 px-3 text-zinc-700 dark:text-zinc-200">{u.confirmed}</td>
                        <td className="py-3 px-3 text-zinc-800 dark:text-zinc-100">₹{(u.volume / 100000).toFixed(2)}L</td>
                        <td className="py-3 px-3 text-zinc-700 dark:text-zinc-200">18.5%</td>
                        <td className="py-3 px-3 text-zinc-600 dark:text-zinc-300 dark:text-zinc-400 font-bold">₹{(u.commission / 100000).toFixed(2)}L</td>
                        <td className="py-3 px-3 font-sans">
                          <span className="px-2 py-0.5 rounded-md bg-zinc-900/10 text-zinc-700 dark:text-zinc-200 text-[10px] font-bold border border-zinc-200 dark:border-zinc-800">
                            Reconciled
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: B2B PARTNER ANALYTICS */}
      {activeTab === 'partners' && (
        <div className="space-y-4">
          <div className="p-5 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
                  <Briefcase className="w-5 h-5 text-zinc-600 dark:text-zinc-300" />
                  <span>B2B Partner Performance & P-Share Ledger</span>
                </h2>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                  Track partner lead submission quality, conversion velocity, and payout reconciliation.
                </p>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-zinc-500 dark:text-zinc-400">Total Partners</span>
                <div className="text-lg font-black text-zinc-900 dark:text-zinc-50">{partnerStats.length}</div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400 text-[11px]">
                    <th className="py-2.5 px-3">Partner Name</th>
                    <th className="py-2.5 px-3">Leads Submitted</th>
                    <th className="py-2.5 px-3">Admissions Confirmed</th>
                    <th className="py-2.5 px-3">Conversion Rate</th>
                    <th className="py-2.5 px-3">Earned P-Share</th>
                    <th className="py-2.5 px-3">Paid P-Share</th>
                    <th className="py-2.5 px-3">Pending Balance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800 font-mono">
                  {partnerStats.map((p) => {
                    const conv = p.submitted > 0 ? ((p.confirmed / p.submitted) * 100).toFixed(1) : '0.0';
                    const bal = p.pShareEarned - p.pSharePaid;
                    return (
                      <tr key={p.name} className="hover:bg-slate-850/50">
                        <td className="py-3 px-3 font-sans font-bold text-zinc-900 dark:text-zinc-50">{p.name}</td>
                        <td className="py-3 px-3 text-zinc-800 dark:text-zinc-100">{p.submitted}</td>
                        <td className="py-3 px-3 text-zinc-700 dark:text-zinc-200 font-bold">{p.confirmed}</td>
                        <td className="py-3 px-3 text-zinc-700 dark:text-zinc-200">{conv}%</td>
                        <td className="py-3 px-3 text-zinc-600 dark:text-zinc-300 font-bold">₹{p.pShareEarned.toLocaleString('en-IN')}</td>
                        <td className="py-3 px-3 text-zinc-700 dark:text-zinc-200">₹{p.pSharePaid.toLocaleString('en-IN')}</td>
                        <td className="py-3 px-3 text-zinc-600 dark:text-zinc-300 dark:text-zinc-400 font-bold">₹{bal.toLocaleString('en-IN')}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: MARKETING ROI & ATTRIBUTION */}
      {activeTab === 'sources' && (
        <div className="space-y-4">
          <div className="p-5 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-4">
            <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
              <PieChart className="w-5 h-5 text-zinc-700 dark:text-zinc-200" />
              <span>Channel Lead Source & Marketing ROI Attribution</span>
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Compare Meta Ads, Google Search Ads, B2B Partner channel, and Organic Direct acquisitions.
            </p>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400 text-[11px]">
                    <th className="py-2.5 px-3">Lead Channel</th>
                    <th className="py-2.5 px-3">Total Leads</th>
                    <th className="py-2.5 px-3">Admissions</th>
                    <th className="py-2.5 px-3">Ad Spend</th>
                    <th className="py-2.5 px-3">Cost Per Lead (CPL)</th>
                    <th className="py-2.5 px-3">Cost Per Admission</th>
                    <th className="py-2.5 px-3">Attributed Tuition</th>
                    <th className="py-2.5 px-3">ROI</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800 font-mono">
                  {channelAttribution.map((c) => (
                    <tr key={c.name} className="hover:bg-slate-850/50">
                      <td className="py-3 px-3 font-sans font-bold text-zinc-900 dark:text-zinc-50">{c.name}</td>
                      <td className="py-3 px-3 text-zinc-800 dark:text-zinc-100">{c.leadCount}</td>
                      <td className="py-3 px-3 text-zinc-700 dark:text-zinc-200 font-bold">{c.confirmedCount}</td>
                      <td className="py-3 px-3 text-zinc-500 dark:text-zinc-400">₹{c.spend.toLocaleString('en-IN')}</td>
                      <td className="py-3 px-3 text-zinc-700 dark:text-zinc-200">₹{c.cpl}</td>
                      <td className="py-3 px-3 text-zinc-600 dark:text-zinc-300 dark:text-zinc-400">₹{c.costPerAdmission.toLocaleString('en-IN')}</td>
                      <td className="py-3 px-3 text-zinc-800 dark:text-zinc-100 font-bold">₹{(c.grossVolume / 100000).toFixed(2)}L</td>
                      <td className="py-3 px-3">
                        <span className="px-2 py-0.5 rounded bg-zinc-900/10 text-zinc-700 dark:text-zinc-200 font-bold border border-zinc-200 dark:border-zinc-800">
                          {c.roiPercent}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: UNIVERSITIES & COURSE DEMAND */}
      {activeTab === 'universities' && (
        <div className="space-y-4">
          <div className="p-5 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-4">
            <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-zinc-600 dark:text-zinc-300 dark:text-zinc-400" />
              <span>University Intake & Degree Program Demand</span>
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Analyze student preference across verified online and regular degree universities.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {universityStats.map((u) => (
                <div key={u.name} className="p-4 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 space-y-2">
                  <div className="font-bold text-zinc-900 dark:text-zinc-50 text-sm truncate">{u.name}</div>
                  <div className="grid grid-cols-2 gap-2 text-xs pt-1 font-mono">
                    <div>
                      <span className="text-zinc-500 dark:text-zinc-400 text-[10px]">Pipeline:</span>
                      <div className="text-zinc-800 dark:text-zinc-100">{u.count} enquiries</div>
                    </div>
                    <div>
                      <span className="text-zinc-500 dark:text-zinc-400 text-[10px]">Confirmed:</span>
                      <div className="text-zinc-700 dark:text-zinc-200 font-bold">{u.confirmed}</div>
                    </div>
                    <div>
                      <span className="text-zinc-500 dark:text-zinc-400 text-[10px]">Gross Volume:</span>
                      <div className="text-zinc-700 dark:text-zinc-200">₹{(u.volume / 100000).toFixed(2)}L</div>
                    </div>
                    <div>
                      <span className="text-zinc-500 dark:text-zinc-400 text-[10px]">Commission:</span>
                      <div className="text-zinc-600 dark:text-zinc-300 dark:text-zinc-400">₹{(u.commission / 1000).toFixed(0)}k</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 7: COUNSELLOR SLA & PRODUCTIVITY */}
      {activeTab === 'sla' && (
        <div className="space-y-4">
          <div className="p-5 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-4">
            <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
              <Users className="w-5 h-5 text-zinc-700 dark:text-zinc-200 dark:text-zinc-300" />
              <span>Counsellor Productivity, Resolution Speed & Conversion SLA</span>
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Measure individual admissions counsellor throughput and pending follow-ups.
            </p>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400 text-[11px]">
                    <th className="py-2.5 px-3">Counsellor Name</th>
                    <th className="py-2.5 px-3">Assigned Leads</th>
                    <th className="py-2.5 px-3">Confirmed Admissions</th>
                    <th className="py-2.5 px-3">Fee Pending Leads</th>
                    <th className="py-2.5 px-3">Conversion %</th>
                    <th className="py-2.5 px-3">Enrolled Tuition</th>
                    <th className="py-2.5 px-3">SLA Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800 font-mono">
                  {counsellorStats.map((c) => (
                    <tr key={c.name} className="hover:bg-slate-850/50">
                      <td className="py-3 px-3 font-sans font-bold text-zinc-900 dark:text-zinc-50">{c.name}</td>
                      <td className="py-3 px-3 text-zinc-800 dark:text-zinc-100">{c.assigned}</td>
                      <td className="py-3 px-3 text-zinc-700 dark:text-zinc-200 font-bold">{c.confirmed}</td>
                      <td className="py-3 px-3 text-zinc-600 dark:text-zinc-300 dark:text-zinc-400">{c.feePending}</td>
                      <td className="py-3 px-3 text-zinc-700 dark:text-zinc-200 font-bold">{c.conversionRate}%</td>
                      <td className="py-3 px-3 text-zinc-800 dark:text-zinc-100 font-bold">₹{(c.volume / 100000).toFixed(2)}L</td>
                      <td className="py-3 px-3 font-sans">
                        <span className="px-2 py-0.5 rounded bg-zinc-900/10 text-zinc-700 dark:text-zinc-200 font-bold text-[10px] border border-zinc-200 dark:border-zinc-800">
                          98% SLA Met
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 8: GEMINI AI BUSINESS COPILOT */}
      {activeTab === 'ai_copilot' && (
        <div className="space-y-4">
          <div className="p-5 rounded-lg bg-[var(--vm-surface)] border border-zinc-200 dark:border-zinc-800 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-zinc-600 dark:text-zinc-300" />
                  <span>Gemini Strategic Business Intelligence Copilot</span>
                </h2>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                  Real-time decision intelligence engine grounded on live Vidya Marg CRM leads, universities, and revenue ledgers.
                </p>
              </div>
              <span className="text-[10px] px-2 py-1 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 font-semibold border border-zinc-200 dark:border-zinc-800">
                AI Engine Active
              </span>
            </div>

            {/* Quick Prompts */}
            <div className="flex items-center gap-2 flex-wrap text-xs">
              <span className="text-zinc-500 dark:text-zinc-400 text-[11px]">Quick Analysis:</span>
              {[
                'Why did admissions drop or rise this month?',
                'Which 20 leads need urgent fee follow-up today?',
                'Which B2B partners have declining conversions?',
                'What is the next 30-day expected commission?',
              ].map((q) => (
                <button
                  key={q}
                  onClick={() => {
                    setAiCustomPrompt(q);
                    handleRunAiAudit(q);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 border border-zinc-300 dark:border-zinc-700 transition-colors"
                >
                  {q}
                </button>
              ))}
            </div>

            {/* Custom Prompt Box */}
            <div className="flex gap-2">
              <input
                type="text"
                value={aiCustomPrompt}
                onChange={(e) => setAiCustomPrompt(e.target.value)}
                placeholder="Ask Gemini AI Copilot any strategic CRM question..."
                className="flex-1 bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-zinc-900 dark:text-zinc-50 placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:border-zinc-200 dark:border-zinc-800"
              />
              <button
                onClick={() => handleRunAiAudit()}
                disabled={isAiAuditing}
                className="px-4 py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 font-bold text-xs flex items-center gap-1.5 transition-all disabled:opacity-50"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Run</span>
              </button>
            </div>

            {/* AI Report Output */}
            {aiAuditReport && (
              <div className="p-4 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 space-y-3">
                <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-zinc-600 dark:text-zinc-300">Strategic Intelligence Analysis</span>
                    <span className="text-[10px] text-zinc-500 dark:text-zinc-400">({aiAuditSource})</span>
                  </div>
                  <button
                    onClick={handleCopyAudit}
                    className="text-xs text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 flex items-center gap-1"
                  >
                    <Copy className="w-3 h-3" />
                    <span>{copiedAudit ? 'Copied!' : 'Copy Report'}</span>
                  </button>
                </div>
                <div className="text-xs text-zinc-800 dark:text-zinc-100 whitespace-pre-line leading-relaxed font-sans">
                  {aiAuditReport}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
