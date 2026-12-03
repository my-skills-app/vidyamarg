'use client'

import React, { useState } from 'react';
import { useCRM } from '../../context/CRMContext';
import {
  Users,
  FileCheck,
  GraduationCap,
  TrendingUp,
  AlertCircle,
  Clock,
  PhoneCall,
  CheckCircle2,
  Coins,
  ChevronRight,
  ExternalLink,
  Flame,
  UserPlus,
  BarChart3,
  PieChart,
  Sparkles,
  RefreshCw,
  Loader2,
  Copy,
  Check,
  Building2,
  ArrowRight,
  Calendar,
  Filter,
  SlidersHorizontal,
  Maximize2,
  HelpCircle,
  DollarSign,
  Percent,
  Briefcase,
} from 'lucide-react';
import { StudentIdBadge } from '../common/StudentIdBadge';
import { generateCRMIntelligence } from '../../services/geminiService';
import { PieChartCard } from '../analytics/charts/PieChartCard';
import { BarGraphCard } from '../analytics/charts/BarGraphCard';
import { chartColorAt, STAGE_CHART_COLORS } from '@/lib/chartPalette';

export const AdminDashboard: React.FC = () => {
  const {
    leads,
    universities,
    courses,
    partners,
    commissions,
    setSelectedLeadId,
    setActiveView,
    setIsSubmitLeadModalOpen,
    currentUser,
  } = useCRM();

  const [activeDashboardTab, setActiveDashboardTab] = useState<'overview' | 'analytics'>('overview');

  // Date Range Filter State for Admin Dashboard
  const [dashboardDateRange, setDashboardDateRange] = useState<
    'today' | 'yesterday' | 'week' | 'month' | 'last_month' | 'last_30_days' | 'quarter' | 'all' | 'custom'
  >('all');
  const [customStartDate, setCustomStartDate] = useState<string>('');
  const [customEndDate, setCustomEndDate] = useState<string>('');

  // AI Auditor state
  const [isAiAuditing, setIsAiAuditing] = useState(false);
  const [aiAuditReport, setAiAuditReport] = useState<string | null>(null);
  const [aiAuditSource, setAiAuditSource] = useState<string | null>(null);
  const [copiedAudit, setCopiedAudit] = useState(false);

  // Filtered Leads by Date Range
  const filteredDashboardLeads = React.useMemo(() => {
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
      if (dashboardDateRange === 'all') return true;
      const leadTime = lead.createdAt ? new Date(lead.createdAt).getTime() : 0;
      if (leadTime === 0) return false;

      if (dashboardDateRange === 'today') return leadTime >= startOfToday;
      if (dashboardDateRange === 'yesterday') return leadTime >= startOfYesterday && leadTime <= endOfYesterday;
      if (dashboardDateRange === 'week') return leadTime >= startOfWeek;
      if (dashboardDateRange === 'month') return leadTime >= startOfMonth;
      if (dashboardDateRange === 'last_month') return leadTime >= startOfLastMonth && leadTime <= endOfLastMonth;
      if (dashboardDateRange === 'last_30_days') return leadTime >= startOf30Days;
      if (dashboardDateRange === 'quarter') return leadTime >= startOfQuarter;
      if (dashboardDateRange === 'custom') {
        if (customStartDate && leadTime < new Date(customStartDate).getTime()) return false;
        if (customEndDate && leadTime > new Date(`${customEndDate}T23:59:59`).getTime()) return false;
      }
      return true;
    });
  }, [leads, dashboardDateRange, customStartDate, customEndDate]);

  // Business Analytics Calculations based on filtered leads
  const totalLeads = filteredDashboardLeads.length;
  const applications = filteredDashboardLeads.filter(
    (l) =>
      l.applicationId ||
      l.stage.includes('APPLICATION') ||
      l.stage.includes('DOCUMENT') ||
      l.stage.includes('FEE') ||
      l.stage === 'ADMISSION_CONFIRMED'
  ).length;
  const admissions = filteredDashboardLeads.filter((l) => l.stage === 'ADMISSION_CONFIRMED').length;

  const totalRealizedRevenue = filteredDashboardLeads
    .filter((l) => l.stage === 'ADMISSION_CONFIRMED')
    .reduce((acc, curr) => acc + (curr.totalFee || 175000), 0);

  const feePendingLeads = filteredDashboardLeads.filter((l) => l.stage === 'FEE_PENDING');
  const totalProjectedFeePending = feePendingLeads.reduce(
    (acc, curr) => acc + (curr.totalFee || 175000),
    0
  );

  const totalGrossPipelineVolume = filteredDashboardLeads.reduce((acc, curr) => acc + (curr.totalFee || 160000), 0);
  const avgDealValue = totalLeads > 0 ? Math.round(totalGrossPipelineVolume / totalLeads) : 165000;

  // Pipeline count breakdown based on filtered dashboard leads
  const pipelineCounts: Record<string, number> = {
    NEW: filteredDashboardLeads.filter((l) => l.stage === 'NEW').length,
    CONTACTED: filteredDashboardLeads.filter((l) => l.stage === 'CONTACTED').length,
    QUALIFIED: filteredDashboardLeads.filter((l) => l.stage === 'QUALIFIED').length,
    INTERESTED: filteredDashboardLeads.filter((l) => l.stage === 'INTERESTED').length,
    COUNSELLING: filteredDashboardLeads.filter((l) => l.stage === 'COUNSELLING').length,
    APPLICATION_STARTED: filteredDashboardLeads.filter((l) => l.stage === 'APPLICATION_STARTED').length,
    DOCUMENTS_PENDING: filteredDashboardLeads.filter((l) => l.stage === 'DOCUMENTS_PENDING').length,
    DOCUMENT_VERIFICATION: filteredDashboardLeads.filter((l) => l.stage === 'DOCUMENT_VERIFICATION').length,
    FEE_PENDING: feePendingLeads.length,
    FEE_PAID: filteredDashboardLeads.filter((l) => l.stage === 'FEE_PAID').length,
    ADMISSION_CONFIRMED: admissions,
  };

  // Funnel Stage Progression Calculations
  const funnelSteps = [
    { name: '1. New Enquiries', count: totalLeads, rate: 100 },
    {
      name: '2. Contacted & Qualified',
      count: totalLeads - (pipelineCounts.NEW || 0),
      rate: Math.round(((totalLeads - (pipelineCounts.NEW || 0)) / (totalLeads || 1)) * 100),
    },
    {
      name: '3. In Counselling',
      count:
        (pipelineCounts.INTERESTED || 0) +
        (pipelineCounts.COUNSELLING || 0) +
        applications,
      rate: Math.round(
        (((pipelineCounts.INTERESTED || 0) +
          (pipelineCounts.COUNSELLING || 0) +
          applications) /
          (totalLeads || 1)) *
          100
      ),
    },
    {
      name: '4. Applications Filed',
      count: applications,
      rate: Math.round((applications / (totalLeads || 1)) * 100),
    },
    {
      name: '5. Fee Processing',
      count: feePendingLeads.length + (pipelineCounts.FEE_PAID || 0) + admissions,
      rate: Math.round(
        ((feePendingLeads.length + (pipelineCounts.FEE_PAID || 0) + admissions) / (totalLeads || 1)) * 100
      ),
    },
    {
      name: '6. Confirmed Admissions',
      count: admissions,
      rate: Math.round((admissions / (totalLeads || 1)) * 100),
    },
  ];

  // Channel Attribution Data (based on filtered leads)
  const partnerLeads = filteredDashboardLeads.filter((l) => l.channel === 'P' || l.source === 'B2B Partner');
  const partnerAdmissions = partnerLeads.filter((l) => l.stage === 'ADMISSION_CONFIRMED').length;
  const partnerRevenue = partnerLeads
    .filter((l) => l.stage === 'ADMISSION_CONFIRMED')
    .reduce((acc, l) => acc + (l.totalFee || 175000), 0);

  const directLeads = filteredDashboardLeads.filter((l) => l.channel === 'C' && l.source !== 'B2B Partner');
  const directAdmissions = directLeads.filter((l) => l.stage === 'ADMISSION_CONFIRMED').length;
  const directRevenue = directLeads
    .filter((l) => l.stage === 'ADMISSION_CONFIRMED')
    .reduce((acc, l) => acc + (l.totalFee || 175000), 0);

  // Executive KPI Extra Metrics
  const conversionRate = totalLeads > 0 ? Math.round((admissions / totalLeads) * 100) : 0;
  const expectedCommission = admissions * 35000;
  const partnerPShare = partnerAdmissions * 15000;
  const inCounsellingOrDoc = filteredDashboardLeads.filter(
    (l) =>
      l.stage === 'COUNSELLING' ||
      l.stage === 'INTERESTED' ||
      l.stage === 'DOCUMENT_VERIFICATION' ||
      l.stage === 'DOCUMENTS_PENDING'
  ).length;

  // Counselor Leaderboard (based on filtered leads)
  const counsellorMap = new Map<
    string,
    { assigned: number; confirmed: number; feePending: number; revenue: number }
  >();
  filteredDashboardLeads.forEach((l) => {
    const name = l.assignedCounsellorName || 'Admissions Team';
    const entry = counsellorMap.get(name) || {
      assigned: 0,
      confirmed: 0,
      feePending: 0,
      revenue: 0,
    };
    entry.assigned += 1;
    if (l.stage === 'ADMISSION_CONFIRMED') {
      entry.confirmed += 1;
      entry.revenue += l.totalFee || 175000;
    }
    if (l.stage === 'FEE_PENDING') {
      entry.feePending += 1;
    }
    counsellorMap.set(name, entry);
  });
  const counsellorLeaderboard = Array.from(counsellorMap.entries()).map(([name, stats]) => ({
    name,
    ...stats,
    conversion:
      stats.assigned > 0 ? Math.round((stats.confirmed / stats.assigned) * 100) : 0,
  }));

  // Source Distribution for Pie Chart
  const dashboardSourcePieData = React.useMemo(() => {
    const map = new Map<string, number>();
    filteredDashboardLeads.forEach((l) => {
      const src = l.source || 'Organic';
      map.set(src, (map.get(src) || 0) + 1);
    });
    return Array.from(map.entries()).map(([label, value], idx) => ({
      label,
      value,
      color: chartColorAt(idx),
      subtext: `${value} inquiries (${totalLeads > 0 ? ((value / totalLeads) * 100).toFixed(0) : 0}%) via ${label}`,
    }));
  }, [filteredDashboardLeads, totalLeads]);

  // University Demand & Intake for Bar Graph
  const dashboardUniversityBarData = React.useMemo(() => {
    const map = new Map<string, { count: number; confirmed: number }>();
    universities.forEach((u) => map.set(u.name, { count: 0, confirmed: 0 }));
    filteredDashboardLeads.forEach((l) => {
      const u = l.preferredUniversity || 'Other Universities';
      const prev = map.get(u) || { count: 0, confirmed: 0 };
      prev.count += 1;
      if (l.stage === 'ADMISSION_CONFIRMED') prev.confirmed += 1;
      map.set(u, prev);
    });
    return Array.from(map.entries())
      .filter(([_, d]) => d.count > 0)
      .map(([name, d]) => ({
        label: name.split(' ')[0] + ' ' + (name.split(' ')[1] || ''),
        value: d.count,
        secondaryValue: d.confirmed,
        subtext: `${name}: ${d.count} in pipeline, ${d.confirmed} confirmed`,
      }))
      .slice(0, 6);
  }, [filteredDashboardLeads, universities]);

  // Stage Breakdown for Analytics Pie Chart
  const dashboardStagePieData = React.useMemo(() => {
    const stages = [
      { key: 'NEW', label: 'New Lead' },
      { key: 'CONTACTED', label: 'Contacted' },
      { key: 'COUNSELLING', label: 'Counselling' },
      { key: 'APPLICATION_STARTED', label: 'Application Started' },
      { key: 'DOCUMENT_VERIFICATION', label: 'Doc Verification' },
      { key: 'FEE_PENDING', label: 'Fee Pending' },
      { key: 'ADMISSION_CONFIRMED', label: 'Confirmed Admission' },
    ];
    return stages
      .map((st) => ({
        label: st.label,
        value: filteredDashboardLeads.filter((l) => l.stage === st.key).length,
        color: STAGE_CHART_COLORS[st.key] || chartColorAt(0),
      }))
      .filter((s) => s.value > 0);
  }, [filteredDashboardLeads]);

  // Trigger Gemini AI Business Analytics Audit
  const handleRunAiAudit = async () => {
    setIsAiAuditing(true);
    setAiAuditReport(null);
    try {
      const result = await generateCRMIntelligence({
        prompt:
          'Run a comprehensive Executive Business Analytics & Revenue Audit of the Vidya Marg CRM. Diagnose the conversion funnel drop-offs, quantify projected tuition collections vs stuck fee pending pipeline, benchmark B2B partner versus direct center efficiency, and prescribe the top 5 immediate revenue actions.',
        user: currentUser,
        leads,
        universities,
        courses,
        partners,
        commissions,
      });
      setAiAuditReport(result.text);
      setAiAuditSource(result.isolationNotice || 'Executive Intelligence Engine');
    } catch (err: any) {
      console.error('Audit generation error:', err);
      setAiAuditReport('Failed to complete audit. Please check connectivity or API key settings.');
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

  const recentAdmissions = leads.filter((l) => l.stage === 'ADMISSION_CONFIRMED');

  return (
    <div className="space-y-3.5 pb-8 w-full">
      {/* Top Banner & Mode Toggle */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-[var(--vm-surface)] p-3.5 sm:p-4 rounded-lg border border-zinc-200 dark:border-zinc-800 shadow-md">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-zinc-900 animate-pulse" />
            <span className="text-[11px] font-semibold text-zinc-700 dark:text-zinc-200 uppercase tracking-wider">
              Vidya Marg HQ Command Engine
            </span>
          </div>
          <h1 className="text-lg sm:text-xl font-extrabold text-[var(--vm-text)] tracking-tight mt-0.5">
            Admissions CRM Command Center & Business Analytics
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Real-time pipeline monitoring, revenue forecasting, funnel diagnostics, and AI strategic audit.
          </p>
        </div>

        {/* Action Controls & Tab Switcher */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Dashboard Tab Switcher */}
          <div className="flex items-center bg-zinc-50 dark:bg-black p-1 rounded-xl border border-zinc-200 dark:border-zinc-800 text-xs font-semibold">
            <button
              onClick={() => setActiveDashboardTab('overview')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                activeDashboardTab === 'overview'
                  ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black font-bold shadow-sm'
                  : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50'
              }`}
            >
              Command Overview
            </button>
            <button
              onClick={() => setActiveDashboardTab('analytics')}
              className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
                activeDashboardTab === 'analytics'
                  ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black font-bold shadow-sm'
                  : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>Business Analytics</span>
            </button>
          </div>

          <button
            onClick={() => setIsSubmitLeadModalOpen(true)}
            className="px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black font-bold text-xs flex items-center gap-1.5 shadow-md shadow-zinc-200 dark:shadow-black/40 transition-all active:scale-95"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>+ Add Student Lead</span>
          </button>

          <button
            onClick={() => setActiveView('leads')}
            className="px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-100 font-semibold text-xs border border-zinc-300 dark:border-zinc-700 flex items-center gap-1.5 transition-all"
          >
            <span>View All Leads</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Date Range Filter Bar for Admin Dashboard */}
      <div className="bg-white dark:bg-zinc-950 backdrop-blur-md p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-2.5 text-xs">
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400 font-semibold pr-2 border-r border-zinc-200 dark:border-zinc-800">
            <Filter className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" />
            <span>Date Range:</span>
          </div>

          {/* Preset Buttons */}
          <div className="flex items-center bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-lg p-0.5 text-xs flex-wrap">
            {(
              [
                { id: 'today', label: 'Today' },
                { id: 'yesterday', label: 'Yesterday' },
                { id: 'month', label: 'This Month' },
                { id: 'last_month', label: 'Last Month' },
                { id: 'last_30_days', label: '30 Days' },
                { id: 'all', label: 'All-Time' },
                { id: 'custom', label: 'Custom Range' },
              ] as const
            ).map((p) => (
              <button
                key={p.id}
                onClick={() => setDashboardDateRange(p.id)}
                className={`px-2 py-1 rounded-md text-[11px] font-medium transition-all ${
                  dashboardDateRange === p.id
                    ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black font-bold shadow-sm'
                    : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          {/* Custom Date Pickers */}
          {dashboardDateRange === 'custom' && (
            <div className="flex items-center gap-1.5 bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-lg px-2.5 py-1 text-[11px] animate-in fade-in duration-200">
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

        {/* Real-time Indicator of Active Filter */}
        <div className="flex items-center gap-1.5 text-[11px] text-zinc-500 dark:text-zinc-400 font-mono">
          <span className="w-1.5 h-1.5 rounded-full bg-zinc-700 animate-ping" />
          <span>Showing <strong>{totalLeads}</strong> leads in selected window</span>
        </div>
      </div>

      {/* Comprehensive Executive KPI Cards (8 Key Business Performance Indicators) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
        {/* KPI 1: Active Pipeline */}
        <div className="p-3 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:border-zinc-700 transition-colors shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Total Pipeline</span>
            <div className="p-1 rounded-md bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200">
              <Users className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="text-xl font-extrabold text-zinc-900 dark:text-zinc-50 mt-1">
            {totalLeads} <span className="text-[10px] font-normal text-zinc-500 dark:text-zinc-400">students</span>
          </div>
          <div className="text-[10px] text-zinc-700 dark:text-zinc-200 mt-1 font-medium truncate">
            Avg: ₹{(avgDealValue / 1000).toFixed(0)}k
          </div>
        </div>

        {/* KPI 2: Confirmed Admissions */}
        <div className="p-3 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900/10 hover:border-zinc-300 dark:border-zinc-700 transition-colors shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-semibold text-zinc-700 dark:text-zinc-200 uppercase tracking-wider">Admissions</span>
            <div className="p-1 rounded-md bg-zinc-900/10 text-zinc-700 dark:text-zinc-200">
              <GraduationCap className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="text-xl font-extrabold text-zinc-700 dark:text-zinc-200 mt-1">
            {admissions} <span className="text-[10px] font-normal text-zinc-500 dark:text-zinc-400">locked</span>
          </div>
          <div className="text-[10px] text-zinc-700 dark:text-zinc-200 mt-1 font-medium truncate">
            ₹{(totalRealizedRevenue / 100000).toFixed(2)}L Realized
          </div>
        </div>

        {/* KPI 3: Fee Pending */}
        <div className="p-3 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900 hover:border-zinc-200 dark:border-zinc-800 transition-colors shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-semibold text-zinc-700 dark:text-zinc-200 uppercase tracking-wider">Fee Pending</span>
            <div className="p-1 rounded-md bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200">
              <Coins className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="text-xl font-extrabold text-zinc-700 dark:text-zinc-200 mt-1">
            {feePendingLeads.length} <span className="text-[10px] font-normal text-zinc-500 dark:text-zinc-400">in follow-up</span>
          </div>
          <div className="text-[10px] text-zinc-800 dark:text-zinc-100 mt-1 font-medium truncate">
            ₹{(totalProjectedFeePending / 100000).toFixed(2)}L Recovery
          </div>
        </div>

        {/* KPI 4: Gross Pipeline Volume */}
        <div className="p-3 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900 hover:border-zinc-200 dark:border-zinc-800 transition-colors shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-semibold text-zinc-600 dark:text-zinc-300 uppercase tracking-wider">Gross Volume</span>
            <div className="p-1 rounded-md bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300">
              <TrendingUp className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="text-xl font-extrabold text-zinc-600 dark:text-zinc-300 mt-1">
            ₹{(totalGrossPipelineVolume / 10000000).toFixed(2)} Cr
          </div>
          <div className="text-[10px] text-zinc-700 dark:text-zinc-200 mt-1 font-medium truncate">
            All stages tuition
          </div>
        </div>

        {/* KPI 5: Conversion Rate % */}
        <div className="p-3 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-600 hover:border-zinc-400 dark:hover:border-zinc-500 transition-colors shadow-sm ring-1 ring-zinc-900/5 dark:ring-white/10">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-semibold text-zinc-600 dark:text-zinc-300 uppercase tracking-wider">Conversion</span>
            <div className="p-1 rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-100">
              <Percent className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="text-xl font-extrabold text-zinc-900 dark:text-zinc-50 mt-1 tabular-nums">
            {conversionRate}%
          </div>
          <div className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-1 font-medium truncate">
            {conversionRate >= 15 ? 'High velocity' : 'Nurture stage'}
          </div>
        </div>

        {/* KPI 6: Expected University Commission */}
        <div className="p-3 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900/10 hover:border-zinc-300 dark:border-zinc-700 transition-colors shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-semibold text-zinc-700 dark:text-zinc-200 uppercase tracking-wider">Expected Comm.</span>
            <div className="p-1 rounded-md bg-zinc-900/10 text-zinc-700 dark:text-zinc-200">
              <DollarSign className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="text-xl font-extrabold text-zinc-700 dark:text-zinc-200 mt-1">
            ₹{(expectedCommission / 100000).toFixed(2)}L
          </div>
          <div className="text-[10px] text-zinc-700 dark:text-zinc-200 mt-1 font-medium truncate">
            20% Univ Share
          </div>
        </div>

        {/* KPI 7: B2B Partner P-Share */}
        <div className="p-3 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-semibold text-zinc-600 dark:text-zinc-300 uppercase tracking-wider">Partner P-Share</span>
            <div className="p-1 rounded-md bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300">
              <Briefcase className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="text-xl font-extrabold text-zinc-900 dark:text-zinc-50 mt-1">
            ₹{(partnerPShare / 100000).toFixed(2)}L
          </div>
          <div className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-1 font-medium truncate">
            {partnerAdmissions} Partner Seats
          </div>
        </div>

        {/* KPI 8: In Counselling & Docs */}
        <div className="p-3 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900/10 hover:border-zinc-200 dark:border-zinc-800 transition-colors shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-semibold text-zinc-600 dark:text-zinc-300 uppercase tracking-wider">Counselling & Docs</span>
            <div className="p-1 rounded-md bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300">
              <FileCheck className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="text-xl font-extrabold text-zinc-600 dark:text-zinc-300 mt-1">
            {inCounsellingOrDoc}
          </div>
          <div className="text-[10px] text-zinc-700 dark:text-zinc-200 mt-1 font-medium truncate">
            Ready to convert
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* SECTION A: BUSINESS ANALYTICS & REVENUE SUITE (Flagship Feature) */}
      {/* ============================================================== */}
      {activeDashboardTab === 'analytics' ? (
        <div className="space-y-4 animate-in fade-in duration-150">
          {/* 1. Funnel Velocity & Drop-off Diagnostics Matrix */}
          <div className="p-4 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 shadow-md space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />
                  <span>Admissions Conversion Funnel Velocity & Drop-off Diagnostics</span>
                </h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Step-by-step student throughput and drop-off leakage across admission milestones.
                </p>
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 border border-zinc-300 dark:border-zinc-700">
                Overall Lead-to-Seat Conversion:{' '}
                <strong>{((admissions / (totalLeads || 1)) * 100).toFixed(1)}%</strong>
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 pt-1">
              {funnelSteps.map((step, idx) => (
                <div
                  key={step.name}
                  className="p-3 rounded-xl bg-zinc-50 dark:bg-black/80 border border-zinc-200 dark:border-zinc-800 space-y-1.5"
                >
                  <div className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 truncate">{step.name}</div>
                  <div className="text-lg font-black text-zinc-900 dark:text-zinc-50">{step.count}</div>
                  <div className="w-full bg-zinc-100 dark:bg-zinc-900 h-1.5 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[var(--vm-chart-primary)]"
                      style={{ width: `${Math.max(step.rate, 2)}%` }}
                    />
                  </div>
                  <div className="text-[10px] text-zinc-500 dark:text-zinc-400 font-mono">{step.rate}% throughput</div>
                </div>
              ))}
            </div>

            <div className="p-3 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-800 dark:text-zinc-100 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-zinc-700 dark:text-zinc-200 shrink-0 mt-0.5" />
              <div>
                <strong className="text-zinc-800 dark:text-zinc-100">Funnel Diagnostic Insight:</strong> Primary conversion friction point is between{' '}
                <strong>Document Verification</strong> and <strong>Fee Payment</strong> ({feePendingLeads.length} leads pending payment).
                Deploying <strong>GrayQuest 0% Interest EMI</strong> increases payment velocity by ~34% within 48 hours.
              </div>
            </div>
          </div>

          {/* 2. Channel Attribution & B2B Partner vs Direct Comparison */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="p-4 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 shadow-md space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />
                    <span>Channel Performance: B2B Partners vs Direct Centers</span>
                  </h3>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    Comparing channel volumes, conversion velocity, and realized tuition.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                {/* B2B Partner Box */}
                <div className="p-3.5 rounded-xl bg-zinc-100 dark:bg-zinc-900/30 border border-zinc-200 dark:border-zinc-800 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-zinc-700 dark:text-zinc-200">B2B Partner Network</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 font-mono">
                      Channel P
                    </span>
                  </div>
                  <div className="text-2xl font-black text-zinc-900 dark:text-zinc-50">{partnerLeads.length} Leads</div>
                  <div className="text-xs text-zinc-700 dark:text-zinc-200 space-y-0.5 font-medium">
                    <div>Confirmed Seats: <strong className="text-zinc-700 dark:text-zinc-200">{partnerAdmissions}</strong></div>
                    <div>Conversion Rate: <strong className="text-zinc-700 dark:text-zinc-200">{partnerLeads.length > 0 ? ((partnerAdmissions / partnerLeads.length) * 100).toFixed(1) : 0}%</strong></div>
                    <div>Realized Tuition: <strong className="text-zinc-900 dark:text-zinc-50">₹{(partnerRevenue / 100000).toFixed(2)}L</strong></div>
                  </div>
                </div>

                {/* Direct Center Box */}
                <div className="p-3.5 rounded-xl bg-zinc-100 dark:bg-zinc-900/30 border border-zinc-200 dark:border-zinc-800 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-zinc-700 dark:text-zinc-200">Own Direct Centers & Web</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 font-mono">
                      Channel C
                    </span>
                  </div>
                  <div className="text-2xl font-black text-zinc-900 dark:text-zinc-50">{directLeads.length} Leads</div>
                  <div className="text-xs text-zinc-700 dark:text-zinc-200 space-y-0.5 font-medium">
                    <div>Confirmed Seats: <strong className="text-zinc-600 dark:text-zinc-300">{directAdmissions}</strong></div>
                    <div>Conversion Rate: <strong className="text-zinc-600 dark:text-zinc-300">{directLeads.length > 0 ? ((directAdmissions / directLeads.length) * 100).toFixed(1) : 0}%</strong></div>
                    <div>Realized Tuition: <strong className="text-zinc-900 dark:text-zinc-50">₹{(directRevenue / 100000).toFixed(2)}L</strong></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Counselor Performance Leaderboard */}
            <div className="p-4 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 shadow-md space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
                    <Users className="w-4 h-4 text-zinc-600 dark:text-zinc-300" />
                    <span>Counselor Conversion Leaderboard & SLA Tracking</span>
                  </h3>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    Individual performance across assigned student quotas and seat closures.
                  </p>
                </div>
              </div>

              <div className="space-y-2 pt-1 max-h-[190px] overflow-y-auto pr-1">
                {counsellorLeaderboard.map((c) => (
                  <div
                    key={c.name}
                    className="p-2.5 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 flex items-center justify-between text-xs"
                  >
                    <div>
                      <div className="font-bold text-zinc-900 dark:text-zinc-50">{c.name}</div>
                      <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                        {c.assigned} Assigned • {c.feePending} in Fee Pending
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-zinc-700 dark:text-zinc-200">{c.confirmed} Confirmed ({c.conversion}%)</div>
                      <div className="text-[11px] font-mono text-zinc-700 dark:text-zinc-200">₹{(c.revenue / 100000).toFixed(2)} Lakhs</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Visual Analytics Charts Grid: Stage Slicing & University Intake */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <PieChartCard
              title="Admissions Funnel Slicing (Donut Chart)"
              subtitle="Current lead volume mapped by pipeline stage"
              data={dashboardStagePieData}
              donut={true}
              centerLabel="Pipeline"
              centerValue={totalLeads}
            />

            <BarGraphCard
              title="University Intake vs Confirmed Enrollments (Bar Graph)"
              subtitle="Comparing student interest against confirmed seats"
              items={dashboardUniversityBarData}
              primaryLabel="Total Leads"
              secondaryLabel="Confirmed"
            />
          </div>

          {/* 3. Real-Time Gemini AI Business Analytics Strategic Auditor (Embedded) */}
          <div className="p-4 rounded-lg bg-[var(--vm-surface)] border border-zinc-200 dark:border-zinc-800 shadow-xl space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center text-zinc-700 dark:text-zinc-200 shadow-sm">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-50">
                    Gemini AI Strategic Business Intelligence Copilot
                  </h3>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    Executive LLM audit computing conversion velocity, revenue forecast, and 48-hour tactical roadmap.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {aiAuditReport && (
                  <button
                    onClick={handleCopyAudit}
                    className="px-2.5 py-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-100 text-xs font-semibold flex items-center gap-1 border border-zinc-300 dark:border-zinc-700 transition-colors"
                  >
                    {copiedAudit ? <Check className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedAudit ? 'Copied' : 'Copy Audit'}</span>
                  </button>
                )}

                <button
                  onClick={handleRunAiAudit}
                  disabled={isAiAuditing}
                  className="px-3.5 py-1.5 rounded-xl bg-[var(--vm-surface)] hover:from-zinc-800 hover:to-zinc-700 text-white font-extrabold text-xs flex items-center gap-1.5 shadow-md shadow-zinc-200 dark:shadow-black/40 transition-all active:scale-95 disabled:opacity-50"
                >
                  {isAiAuditing ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Auditing CRM...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{aiAuditReport ? 'Re-Run AI Audit' : 'Run Live AI Business Audit'}</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Audit Output Card */}
            {aiAuditReport ? (
              <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs space-y-2">
                <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-2">
                  <span className="text-[11px] font-semibold text-zinc-700 dark:text-zinc-200 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Executive AI Audit Generated</span>
                  </span>
                  <span className="text-[10px] text-zinc-500 dark:text-zinc-400 font-mono">{aiAuditSource}</span>
                </div>
                <div className="prose prose-invert prose-xs max-w-none text-zinc-700 dark:text-zinc-200 leading-relaxed max-h-[340px] overflow-y-auto pr-2">
                  <pre className="whitespace-pre-wrap font-sans text-xs text-zinc-800 dark:text-zinc-100 bg-transparent p-0 m-0">
                    {aiAuditReport}
                  </pre>
                </div>
              </div>
            ) : (
              <div className="p-6 rounded-xl bg-zinc-50 dark:bg-black/60 border border-zinc-200 dark:border-zinc-800 text-center text-xs text-zinc-500 dark:text-zinc-400 space-y-2">
                <Sparkles className="w-6 h-6 text-zinc-700 dark:text-zinc-200/60 mx-auto" />
                <div>
                  Click <strong>&quot;Run Live AI Business Audit&quot;</strong> to synthesize real-time admissions volume, detect student fee bottlenecks, and generate strategic recommendations.
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* ============================================================== */
        /* SECTION B: STANDARD COMMAND OVERVIEW */
        /* ============================================================== */
        <div className="space-y-3.5">
          {/* Main Pipeline Funnel Matrix */}
          <div className="p-4 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 shadow-md space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-50 tracking-tight">
                  Lead Pipeline Stage Breakdown
                </h2>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Continuous funnel movement from initial enquiry to confirmed admission.
                </p>
              </div>
              <button
                onClick={() => setActiveView('kanban')}
                className="text-xs text-zinc-700 dark:text-zinc-200 hover:text-zinc-800 dark:hover:text-zinc-100 dark:text-zinc-100 font-semibold flex items-center gap-1 self-start sm:self-auto"
              >
                <span>Interact on Kanban Board</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
              <div className="p-3 rounded-xl bg-zinc-50 dark:bg-black/80 border border-zinc-200 dark:border-zinc-800 text-center">
                <div className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 uppercase">New</div>
                <div className="text-xl font-bold text-zinc-900 dark:text-zinc-50 mt-1">{pipelineCounts.NEW || 0}</div>
                <div className="text-[10px] text-zinc-700 dark:text-zinc-200 mt-0.5">Auto-Assigned</div>
              </div>
              <div className="p-3 rounded-xl bg-zinc-50 dark:bg-black/80 border border-zinc-200 dark:border-zinc-800 text-center">
                <div className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 uppercase">Contacted</div>
                <div className="text-xl font-bold text-zinc-900 dark:text-zinc-50 mt-1">{pipelineCounts.CONTACTED || 0}</div>
                <div className="text-[10px] text-zinc-600 dark:text-zinc-300 mt-0.5">Calling queue</div>
              </div>
              <div className="p-3 rounded-xl bg-zinc-50 dark:bg-black/80 border border-zinc-200 dark:border-zinc-800 text-center">
                <div className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 uppercase">Interested</div>
                <div className="text-xl font-bold text-zinc-900 dark:text-zinc-50 mt-1">{pipelineCounts.INTERESTED || 0}</div>
                <div className="text-[10px] text-zinc-700 dark:text-zinc-200 mt-0.5">Hot leads 🔥</div>
              </div>
              <div className="p-3 rounded-xl bg-zinc-50 dark:bg-black/80 border border-zinc-200 dark:border-zinc-800 text-center">
                <div className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 uppercase">Application</div>
                <div className="text-xl font-bold text-zinc-900 dark:text-zinc-50 mt-1">{pipelineCounts.APPLICATION_STARTED || 0}</div>
                <div className="text-[10px] text-zinc-600 dark:text-zinc-300 mt-0.5">Form submitted</div>
              </div>
              <div className="p-3 rounded-xl bg-zinc-50 dark:bg-black/80 border border-zinc-200 dark:border-zinc-800 text-center">
                <div className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 uppercase">Documents</div>
                <div className="text-xl font-bold text-zinc-900 dark:text-zinc-50 mt-1">{pipelineCounts.DOCUMENTS_PENDING || 0}</div>
                <div className="text-[10px] text-zinc-600 dark:text-zinc-300 dark:text-zinc-400 mt-0.5">Pending upload</div>
              </div>
              <div className="p-3 rounded-xl bg-zinc-50 dark:bg-black/80 border border-zinc-200 dark:border-zinc-800 text-center">
                <div className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 uppercase">Verification</div>
                <div className="text-xl font-bold text-zinc-900 dark:text-zinc-50 mt-1">{pipelineCounts.DOCUMENT_VERIFICATION || 0}</div>
                <div className="text-[10px] text-zinc-700 dark:text-zinc-200 dark:text-zinc-300 mt-0.5">Desk review</div>
              </div>
              <div className="p-3 rounded-xl bg-zinc-50 dark:bg-black/80 border border-zinc-200 dark:border-zinc-800 text-center">
                <div className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 uppercase">Fee Pending</div>
                <div className="text-xl font-bold text-zinc-900 dark:text-zinc-50 mt-1">{pipelineCounts.FEE_PENDING || 0}</div>
                <div className="text-[10px] text-zinc-600 dark:text-zinc-300 dark:text-zinc-400 mt-0.5">EMI / Loan</div>
              </div>
              <div className="p-3 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-center">
                <div className="text-[11px] font-semibold text-zinc-700 dark:text-zinc-200 uppercase">Admitted</div>
                <div className="text-xl font-bold text-zinc-700 dark:text-zinc-200 mt-1">{admissions}</div>
                <div className="text-[10px] text-zinc-700 dark:text-zinc-200/80 mt-0.5">Confirmed 🎉</div>
              </div>
            </div>
          </div>

          {/* Visual Performance Charts: Pie Chart & Bar Graph */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <PieChartCard
              title="Lead Inquiries by Acquisition Channel (Pie Chart)"
              subtitle="Where active students are discovering programs"
              data={dashboardSourcePieData}
              donut={true}
              centerLabel="Pipeline"
              centerValue={totalLeads}
            />

            <BarGraphCard
              title="University Intake & Admission Closures (Bar Graph)"
              subtitle="Demand volume and closed seats across universities"
              items={dashboardUniversityBarData}
              primaryLabel="Total Leads"
              secondaryLabel="Admissions"
            />
          </div>

          {/* Two Column Layout: Follow-ups & Recent Admissions */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Today's Tasks Widget */}
            <div className="p-4 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 shadow-md space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />
                  <h3 className="font-bold text-zinc-900 dark:text-zinc-50 text-xs">Today&apos;s Follow-up & Tasks</h3>
                </div>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 font-semibold">
                  Action Required
                </span>
              </div>

              <div className="space-y-2">
                <div className="p-2.5 rounded-xl bg-zinc-50 dark:bg-black/70 border border-zinc-200 dark:border-zinc-800 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-lg bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 flex items-center justify-center">
                      <PhoneCall className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <div className="font-semibold text-zinc-800 dark:text-zinc-100">24 Follow-ups Due</div>
                      <div className="text-[10px] text-zinc-500 dark:text-zinc-400">Scheduled for today&apos;s calling slots</div>
                    </div>
                  </div>
                  <span className="font-bold text-zinc-600 dark:text-zinc-300">24</span>
                </div>

                <div className="p-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-lg bg-red-500/20 text-red-600 flex items-center justify-center">
                      <AlertCircle className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <div className="font-semibold text-red-600 dark:text-red-400">8 Overdue Follow-ups</div>
                      <div className="text-[10px] text-red-600/80">Pending callback from previous days</div>
                    </div>
                  </div>
                  <span className="font-bold text-red-600">8</span>
                </div>

                <div className="p-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-900/30 border border-zinc-200 dark:border-zinc-800 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-lg bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 flex items-center justify-center">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <div className="font-semibold text-zinc-600 dark:text-zinc-300">Fee Clearance Queue</div>
                      <div className="text-[10px] text-zinc-700 dark:text-zinc-200/80">
                        {feePendingLeads.length} students with GrayQuest EMI option
                      </div>
                    </div>
                  </div>
                  <span className="font-bold text-zinc-700 dark:text-zinc-200">{feePendingLeads.length}</span>
                </div>
              </div>
            </div>

            {/* Recent Admissions List */}
            <div className="lg:col-span-2 p-4 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 shadow-md space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-zinc-900 dark:text-zinc-50 text-xs">Recently Confirmed Admissions</h3>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    Students whose university enrollment and tuition verification have cleared.
                  </p>
                </div>
                <button
                  onClick={() => setActiveView('leads')}
                  className="text-xs text-zinc-700 dark:text-zinc-200 hover:text-zinc-800 dark:hover:text-zinc-100 dark:text-zinc-100 font-semibold flex items-center gap-1"
                >
                  <span>Open Leads Directory</span>
                  <ChevronRight className="w-3 h-3" />
                </button>
              </div>

              <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                {recentAdmissions.length === 0 ? (
                  <div className="py-8 text-center text-xs text-zinc-500 dark:text-zinc-400">
                    No confirmed admissions recorded yet.
                  </div>
                ) : (
                  recentAdmissions.slice(0, 5).map((l) => (
                    <div
                      key={l.id}
                      onClick={() => setSelectedLeadId(l.id)}
                      className="p-2.5 rounded-xl bg-zinc-50 dark:bg-black hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 cursor-pointer transition-colors flex items-center justify-between text-xs"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-lg bg-zinc-900/10 text-zinc-700 dark:text-zinc-200 flex items-center justify-center font-bold text-xs">
                          ✓
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-zinc-900 dark:text-zinc-50">{l.studentName}</span>
                            <StudentIdBadge studentId={l.studentId} size="xs" copyable={false} />
                          </div>
                          <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                            {l.interestedCourse} • {l.preferredUniversity}
                          </div>
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="font-bold font-mono text-zinc-700 dark:text-zinc-200">
                          ₹{(l.totalFee || 175000).toLocaleString('en-IN')}
                        </div>
                        <div className="text-[10px] text-zinc-500 dark:text-zinc-400 font-mono">
                          {l.assignedCounsellorName}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
