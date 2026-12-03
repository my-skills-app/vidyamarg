'use client'

import React, { useState, useCallback } from 'react';
import { useCRM } from '../../context/CRMContext';
import { DateRangeFilter } from '../common/DateRangeFilter';
import {
  Search,
  Download,
  Phone,
  MessageSquare,
  GraduationCap,
  Clock,
  UserPlus,
  Laptop,
  Edit3,
  X,
  Sparkles,
  Maximize2,
  Minimize2,
  SlidersHorizontal,
  ChevronDown,
  Building2,
  Flame,
  CheckCircle2,
  HelpCircle,
  Eye,
} from 'lucide-react';
import { StudentIdBadge } from '../common/StudentIdBadge';

// Helper to format title case and capitalize educational acronyms
const formatTitle = (str?: string): string => {
  if (!str) return '';
  const acronyms = new Set([
    'BBA', 'MBA', 'BCA', 'MCA', 'B.TECH', 'M.TECH', 'BTECH', 'MTECH',
    'AI', 'IT', 'CU', 'MUJ', 'LPU', 'NEET', 'UGC', 'NAAC', 'DL', 'BA', 'MA', 'BCOM', 'MCOM'
  ]);

  return str
    .split(' ')
    .map((word) => {
      const cleanWord = word.trim();
      const upper = cleanWord.toUpperCase();
      if (acronyms.has(upper)) return upper;
      if (cleanWord.length <= 3 && !/[aeiou]/i.test(cleanWord)) return upper;
      if (cleanWord.toLowerCase() === 'delhu') return 'Delhi';
      if (cleanWord.toLowerCase() === 'uni') return 'University';
      if (cleanWord === cleanWord.toLowerCase()) {
        return cleanWord.charAt(0).toUpperCase() + cleanWord.slice(1);
      }
      return cleanWord;
    })
    .join(' ');
};

// Format phone neatly to prevent awkward line breaks
const formatPhone = (phoneStr: string): string => {
  const digits = phoneStr.replace(/\D/g, '');
  if (digits.length === 10) {
    return `${digits.slice(0, 5)} ${digits.slice(5)}`;
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    return `${digits.slice(1, 6)} ${digits.slice(6)}`;
  }
  if (digits.length === 12 && digits.startsWith('91')) {
    return `${digits.slice(2, 7)} ${digits.slice(7)}`;
  }
  return phoneStr;
};

// Get student monogram initials
const getInitials = (name?: string): string => {
  if (!name) return 'ST';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

export const LeadsList: React.FC = () => {
  const {
    filteredLeadsForUser,
    setSelectedLeadId,
    setIsSubmitLeadModalOpen,
    currentUser,
    openImportExportModal,
    openWhatsAppWebModal,
  } = useCRM();

  const [searchTerm, setSearchTerm] = useState('');
  const [stageFilter, setStageFilter] = useState<string>('ALL');
  const [sourceFilter, setSourceFilter] = useState<string>('ALL');
  const [activeTab, setActiveTab] = useState<'ALL' | 'HOT' | 'NEW' | 'COUNSELLING' | 'CONFIRMED'>('ALL');
  const [isFullScreen, setIsFullScreen] = useState<boolean>(false);
  const [density, setDensity] = useState<'fit' | 'spacious'>('fit');
  const [dateFilteredLeads, setDateFilteredLeads] = useState(filteredLeadsForUser);
  const handleDateFilter = useCallback((leads: typeof filteredLeadsForUser) => setDateFilteredLeads(leads), []);

  // Filter pipeline leads
  const filtered = dateFilteredLeads.filter((lead) => {
    const matchesSearch =
      lead.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lead.phone.includes(searchTerm) ||
      lead.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lead.studentId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lead.interestedCourse.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lead.preferredUniversity.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStage = stageFilter === 'ALL' || lead.stage === stageFilter;
    const matchesSource = sourceFilter === 'ALL' || lead.source === sourceFilter;

    // Quick Tab filter
    let matchesTab = true;
    if (activeTab === 'HOT') matchesTab = lead.leadScore >= 75;
    else if (activeTab === 'NEW') matchesTab = lead.stage === 'NEW';
    else if (activeTab === 'COUNSELLING') matchesTab = lead.stage === 'COUNSELLING' || lead.stage === 'INTERESTED';
    else if (activeTab === 'CONFIRMED') matchesTab = lead.stage === 'ADMISSION_CONFIRMED';

    return matchesSearch && matchesStage && matchesSource && matchesTab;
  });

  // Summary counts for quick tabs
  const hotCount = filteredLeadsForUser.filter((l) => l.leadScore >= 75).length;
  const newCount = filteredLeadsForUser.filter((l) => l.stage === 'NEW').length;
  const counsellingCount = filteredLeadsForUser.filter(
    (l) => l.stage === 'COUNSELLING' || l.stage === 'INTERESTED'
  ).length;
  const confirmedCount = filteredLeadsForUser.filter((l) => l.stage === 'ADMISSION_CONFIRMED').length;

  const exportCSV = () => {
    const headers = [
      'Universal Student ID',
      'Student Name',
      'Phone',
      'Email',
      'Course',
      'University',
      'Stage',
      'Score',
      'Source',
      'Assigned Counsellor',
      'Total Fee',
      'Created At',
    ];
    const rows = filtered.map((l) => [
      l.studentId || l.id,
      `"${l.studentName}"`,
      l.phone,
      l.email,
      `"${formatTitle(l.interestedCourse)}"`,
      `"${formatTitle(l.preferredUniversity)}"`,
      l.stage,
      l.leadScore,
      l.source,
      `"${l.assignedCounsellorName}"`,
      l.totalFee,
      l.createdAt,
    ]);
    const csvContent =
      'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `VidyaMarg_Student_Leads_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Helper for stage badge styling
  const getStageBadge = (stage: string) => {
    switch (stage) {
      case 'ADMISSION_CONFIRMED':
        return {
          bg: 'bg-zinc-900/15 border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-200',
          dot: 'bg-zinc-700 shadow-[0_0_8px_rgba(52,211,153,0.5)]',
          label: 'Confirmed',
        };
      case 'APPLICATION_STARTED':
        return {
          bg: 'bg-zinc-100 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-200',
          dot: 'bg-zinc-100 dark:bg-zinc-900',
          label: 'App Started',
        };
      case 'COUNSELLING':
        return {
          bg: 'bg-zinc-100 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-200',
          dot: 'bg-zinc-100 dark:bg-zinc-900',
          label: 'Counselling',
        };
      case 'INTERESTED':
        return {
          bg: 'bg-zinc-100 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300 dark:text-zinc-400',
          dot: 'bg-zinc-100 dark:bg-zinc-900',
          label: 'Interested',
        };
      case 'FEE_PENDING':
        return {
          bg: 'bg-zinc-100 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300 dark:text-zinc-400',
          dot: 'bg-zinc-100 dark:bg-zinc-900',
          label: 'Fee Pending',
        };
      case 'FEE_PAID':
        return {
          bg: 'bg-zinc-900/15 border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-200',
          dot: 'bg-zinc-700',
          label: 'Fee Paid',
        };
      case 'DOCUMENTS_PENDING':
        return {
          bg: 'bg-zinc-100 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300 dark:text-zinc-400',
          dot: 'bg-zinc-100 dark:bg-zinc-900',
          label: 'Docs Pending',
        };
      case 'DOCUMENT_VERIFICATION':
        return {
          bg: 'bg-zinc-100 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300 dark:text-zinc-400',
          dot: 'bg-zinc-100 dark:bg-zinc-900',
          label: 'Verifying Docs',
        };
      case 'NEW':
      default:
        return {
          bg: 'bg-zinc-100 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-100',
          dot: 'bg-zinc-100 dark:bg-zinc-900',
          label: 'New Lead',
        };
    }
  };

  const isCompact = density === 'fit';

  return (
    <div
      className={
        isFullScreen
          ? 'fixed inset-0 z-50 bg-zinc-50 dark:bg-black p-3 sm:p-5 flex flex-col overflow-hidden animate-in fade-in duration-200'
          : 'space-y-2.5 pb-6 w-full'
      }
    >
      {/* Top Banner & Control Toolbar */}
      <div className="bg-white dark:bg-zinc-950 backdrop-blur-md px-3.5 py-3 rounded-lg border border-zinc-200 dark:border-zinc-800 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-2.5 shrink-0">
        <div className="flex items-center gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm sm:text-base font-extrabold text-zinc-900 dark:text-zinc-50 tracking-tight">
                {currentUser.role === 'B2B_PARTNER'
                  ? 'My Referred Student Directory'
                  : 'Student Directory & Admissions Pipeline'}
              </h1>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 font-bold border border-zinc-300 dark:border-zinc-700">
                {filtered.length} Leads
              </span>
              {isCompact && (
                <span className="hidden sm:inline-flex text-[10px] px-2 py-0.5 rounded bg-zinc-900/15 text-zinc-700 dark:text-zinc-200 font-semibold border border-zinc-200 dark:border-zinc-800">
                  Fit to Screen Active
                </span>
              )}
            </div>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
              Real-time student pipeline monitoring and admissions management.
            </p>
          </div>
        </div>

        {/* Right Toolbar Action Buttons */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {/* View Density Toggle */}
          <button
            onClick={() => setDensity(isCompact ? 'spacious' : 'fit')}
            className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1 border transition-all ${
              isCompact
                ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 border-zinc-200 dark:border-zinc-800 shadow-sm'
                : 'bg-white dark:bg-zinc-950 text-zinc-500 dark:text-zinc-400 border-zinc-200 dark:border-zinc-800 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50'
            }`}
            title={isCompact ? 'Switch to Roomy view' : 'Fit all columns to single screen without scrolling'}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{isCompact ? 'Fit to Screen' : 'Roomy View'}</span>
          </button>

          {/* Full Screen Toggle Button */}
          <button
            onClick={() => setIsFullScreen(!isFullScreen)}
            className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition-all ${
              isFullScreen
                ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black font-bold border-zinc-300 dark:border-zinc-700 shadow-md shadow-zinc-200 dark:shadow-black/40'
                : 'bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-100 border-zinc-300 dark:border-zinc-700'
            }`}
            title={isFullScreen ? 'Exit Full Screen' : 'Maximize to Full Screen (Fits all content)'}
          >
            {isFullScreen ? (
              <>
                <Minimize2 className="w-3.5 h-3.5" />
                <span>Exit Fullscreen</span>
              </>
            ) : (
              <>
                <Maximize2 className="w-3.5 h-3.5" />
                <span>Full Screen</span>
              </>
            )}
          </button>

          {/* WhatsApp Web Desk */}
          <button
            onClick={() => openWhatsAppWebModal()}
            className="px-2.5 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-900/70 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 text-xs font-semibold flex items-center gap-1.5 border border-zinc-200 dark:border-zinc-800 transition-all active:scale-95 shadow-sm"
            title="Open WhatsApp Web Desk (Direct Student Chat)"
          >
            <Laptop className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" />
            <span className="hidden sm:inline">WhatsApp Desk</span>
          </button>

          {/* Import Student Leads (Partner only imports their leads) */}
          <button
            onClick={() => openImportExportModal('leads', 'import')}
            className="px-2.5 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-100 text-xs font-semibold flex items-center gap-1 border border-zinc-300 dark:border-zinc-700 transition-colors"
            title="Bulk CSV / Excel Student Leads Import"
          >
            <Download className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" />
            <span>Import</span>
          </button>

          {/* Export */}
          <button
            onClick={exportCSV}
            className="px-2.5 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-100 text-xs font-semibold flex items-center gap-1 border border-zinc-300 dark:border-zinc-700 transition-colors"
            title="Export filtered student leads to CSV"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export</span>
          </button>

          {/* + Add Student Lead */}
          <button
            onClick={() => setIsSubmitLeadModalOpen(true)}
            className="px-3 py-1.5 rounded-xl bg-[var(--vm-surface)] hover:from-zinc-800 hover:to-zinc-700 text-white font-extrabold text-xs flex items-center gap-1.5 shadow-md shadow-zinc-200 dark:shadow-black/40 transition-all active:scale-95"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>+ Add Student</span>
          </button>
        </div>
      </div>

      {/* Date Range Filter */}
      <DateRangeFilter leads={filteredLeadsForUser} onFilterChange={handleDateFilter} label="Date Range" />

      {/* Filter Tabs & Search Bar Strip */}
      <div className="bg-white dark:bg-zinc-950 p-2 rounded-lg border border-zinc-200 dark:border-zinc-800 flex flex-col lg:flex-row lg:items-center justify-between gap-2 shrink-0">
        {/* Quick Filter Navigation Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto scrollbar-none text-xs">
          <button
            onClick={() => {
              setActiveTab('ALL');
              setStageFilter('ALL');
            }}
            className={`px-2.5 py-1.5 rounded-xl font-bold whitespace-nowrap transition-all border text-xs ${
              activeTab === 'ALL' && stageFilter === 'ALL'
                ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 border-zinc-200 dark:border-zinc-800 shadow-sm'
                : 'bg-zinc-50 dark:bg-black text-zinc-500 dark:text-zinc-400 border-zinc-200 dark:border-zinc-800 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50'
            }`}
          >
            All Students ({filteredLeadsForUser.length})
          </button>

          <button
            onClick={() => setActiveTab('HOT')}
            className={`px-2.5 py-1.5 rounded-xl font-bold whitespace-nowrap transition-all border flex items-center gap-1.5 text-xs ${
              activeTab === 'HOT'
                ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 border-zinc-200 dark:border-zinc-800 shadow-sm'
                : 'bg-zinc-50 dark:bg-black text-zinc-500 dark:text-zinc-400 border-zinc-200 dark:border-zinc-800 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50'
            }`}
          >
            <span>🔥 Hot Leads</span>
            <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-zinc-100 dark:bg-zinc-900 font-mono text-zinc-700 dark:text-zinc-200">
              {hotCount}
            </span>
          </button>

          <button
            onClick={() => {
              setActiveTab('NEW');
              setStageFilter('NEW');
            }}
            className={`px-2.5 py-1.5 rounded-xl font-bold whitespace-nowrap transition-all border flex items-center gap-1.5 text-xs ${
              activeTab === 'NEW'
                ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 border-zinc-200 dark:border-zinc-800 shadow-sm'
                : 'bg-zinc-50 dark:bg-black text-zinc-500 dark:text-zinc-400 border-zinc-200 dark:border-zinc-800 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50'
            }`}
          >
            <span>New Enquiries</span>
            <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-zinc-100 dark:bg-zinc-900 font-mono text-zinc-700 dark:text-zinc-200">
              {newCount}
            </span>
          </button>

          <button
            onClick={() => {
              setActiveTab('COUNSELLING');
              setStageFilter('ALL');
            }}
            className={`px-2.5 py-1.5 rounded-xl font-bold whitespace-nowrap transition-all border flex items-center gap-1.5 text-xs ${
              activeTab === 'COUNSELLING'
                ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border-zinc-200 dark:border-zinc-800 shadow-sm'
                : 'bg-zinc-50 dark:bg-black text-zinc-500 dark:text-zinc-400 border-zinc-200 dark:border-zinc-800 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50'
            }`}
          >
            <span>In Counselling</span>
            <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-zinc-100 dark:bg-zinc-900 font-mono text-zinc-600 dark:text-zinc-300">
              {counsellingCount}
            </span>
          </button>

          <button
            onClick={() => {
              setActiveTab('CONFIRMED');
              setStageFilter('ADMISSION_CONFIRMED');
            }}
            className={`px-2.5 py-1.5 rounded-xl font-bold whitespace-nowrap transition-all border flex items-center gap-1.5 text-xs ${
              activeTab === 'CONFIRMED'
                ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border-zinc-200 dark:border-zinc-800 shadow-sm'
                : 'bg-zinc-50 dark:bg-black text-zinc-500 dark:text-zinc-400 border-zinc-200 dark:border-zinc-800 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50'
            }`}
          >
            <span>🎉 Confirmed</span>
            <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-zinc-100 dark:bg-zinc-900 font-mono text-zinc-700 dark:text-zinc-200">
              {confirmedCount}
            </span>
          </button>
        </div>

        {/* Search & Filter Inputs */}
        <div className="flex items-center gap-2 flex-1 max-w-md lg:justify-end">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400 absolute left-2.5 top-2.5" />
            <input
              type="text"
              placeholder="Search Student, Universal ID, Phone, Course..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-8 pr-7 py-1.5 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-50 placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:border-blue-500/50"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-2 top-2 text-zinc-500 dark:text-zinc-400 hover:text-zinc-700 dark:text-zinc-200"
                title="Clear search"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          <select
            value={stageFilter}
            onChange={(e) => {
              setStageFilter(e.target.value);
              setActiveTab('ALL');
            }}
            className="px-2 py-1.5 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-700 dark:text-zinc-200 focus:outline-none shrink-0"
          >
            <option value="ALL">All Stages</option>
            <option value="NEW">New Leads</option>
            <option value="CONTACTED">Contacted</option>
            <option value="QUALIFIED">Qualified</option>
            <option value="INTERESTED">Interested</option>
            <option value="COUNSELLING">Counselling</option>
            <option value="APPLICATION_STARTED">Application Started</option>
            <option value="DOCUMENTS_PENDING">Documents Pending</option>
            <option value="DOCUMENT_VERIFICATION">Document Verification</option>
            <option value="FEE_PENDING">Fee Pending</option>
            <option value="FEE_PAID">Fee Paid</option>
            <option value="ADMISSION_CONFIRMED">Admission Confirmed</option>
          </select>

          <select
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value)}
            className="px-2 py-1.5 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-700 dark:text-zinc-200 focus:outline-none shrink-0"
          >
            <option value="ALL">All Sources</option>
            <option value="Website">Website</option>
            <option value="Google Ads">Google Ads</option>
            <option value="Meta Ads">Meta Ads</option>
            <option value="B2B Partner">B2B Partner</option>
            <option value="WhatsApp">WhatsApp</option>
            <option value="Walk-in">Walk-in</option>
          </select>
        </div>
      </div>

      {/* Clean, Full-Screen Visible Leads Table Container */}
      <div
        className={`bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg overflow-hidden shadow-xl flex flex-col ${
          isFullScreen ? 'flex-1 min-h-0' : 'max-h-[calc(100vh-215px)]'
        }`}
      >
        <div className="overflow-x-auto overflow-y-auto flex-1 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-slate-900">
          <table className="w-full text-left border-collapse min-w-[980px]">
            {/* Sticky Table Header */}
            <thead className="sticky top-0 z-20 bg-zinc-50 dark:bg-black shadow-sm border-b border-zinc-200 dark:border-zinc-800">
              <tr className="text-zinc-500 dark:text-zinc-400 text-[11px] uppercase tracking-wider font-semibold select-none">
                <th className="py-2.5 px-3.5 w-[260px] bg-zinc-50 dark:bg-black">Student & Universal ID</th>
                <th className="py-2.5 px-3 w-[200px] bg-zinc-50 dark:bg-black">Course & University</th>
                <th className="py-2.5 px-2.5 w-[130px] bg-zinc-50 dark:bg-black">Stage</th>
                <th className="py-2.5 px-2.5 w-[90px] bg-zinc-50 dark:bg-black">Score</th>
                <th className="py-2.5 px-2.5 w-[105px] bg-zinc-50 dark:bg-black">Source</th>
                <th className="py-2.5 px-2.5 w-[105px] bg-zinc-50 dark:bg-black">Follow-up</th>
                <th className="py-2.5 px-2.5 w-[115px] bg-zinc-50 dark:bg-black">Counsellor</th>
                <th className="py-2.5 px-3 w-[95px] text-right bg-zinc-50 dark:bg-black">Fee</th>
                <th className="py-2.5 px-3 w-[85px] text-right bg-zinc-50 dark:bg-black">Actions</th>
              </tr>
            </thead>

            {/* Table Body */}
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800 text-zinc-700 dark:text-zinc-200 text-xs">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-16 text-center text-zinc-500 dark:text-zinc-400">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Sparkles className="w-6 h-6 text-zinc-400 dark:text-zinc-500" />
                      <span className="text-sm font-medium">No student leads found matching current criteria.</span>
                      <button
                        onClick={() => {
                          setSearchTerm('');
                          setStageFilter('ALL');
                          setSourceFilter('ALL');
                          setActiveTab('ALL');
                        }}
                        className="text-xs text-zinc-700 dark:text-zinc-200 hover:underline mt-1 font-semibold"
                      >
                        Reset all filters
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                filtered.map((lead) => {
                  const stageStyle = getStageBadge(lead.stage);
                  const isHot = lead.leadScore >= 75;

                  return (
                    <tr
                      key={lead.id}
                      onClick={() => setSelectedLeadId(lead.id)}
                      className={`hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900/40 cursor-pointer transition-colors group ${
                        isCompact ? 'py-1.5' : 'py-3'
                      }`}
                    >
                      {/* 1. Student ID & Name (Decluttered, Zero Button Clutter) */}
                      <td className="py-2 px-3.5">
                        <div className="flex items-center gap-2.5">
                          {/* Monogram Badge */}
                          <div
                            className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 select-none border transition-transform group-hover:scale-105 ${
                              lead.channel === 'P'
                                ? 'bg-zinc-100 dark:bg-zinc-900/70 text-zinc-700 dark:text-zinc-200 border-zinc-200 dark:border-zinc-800'
                                : 'bg-zinc-100 dark:bg-zinc-900/70 text-zinc-700 dark:text-zinc-200 border-zinc-200 dark:border-zinc-800'
                            }`}
                            title={`Channel: ${lead.channel === 'P' ? 'B2B Partner' : 'Own Center'}`}
                          >
                            {getInitials(lead.studentName)}
                          </div>

                          {/* Student Identity Block */}
                          <div className="min-w-0 flex-1">
                            {/* Row 1: Student Name + Universal ID */}
                            <div className="flex items-center gap-1.5 flex-nowrap">
                              <span className="font-extrabold text-zinc-900 dark:text-zinc-50 group-hover:text-zinc-800 dark:hover:text-zinc-100 dark:text-zinc-100 transition-colors text-xs truncate max-w-[130px]">
                                {lead.studentName}
                              </span>
                              <StudentIdBadge
                                studentId={lead.studentId}
                                size="xs"
                                copyable={true}
                                showBreakdown={false}
                              />
                            </div>

                            {/* Row 2: Clean Phone + Location */}
                            <div className="flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400 mt-0.5 text-[11px] truncate">
                              <a
                                href={`tel:${lead.phone}`}
                                onClick={(e) => e.stopPropagation()}
                                className="hover:text-zinc-800 dark:hover:text-zinc-100 dark:text-zinc-100 transition-colors flex items-center gap-1 font-mono text-[10.5px] shrink-0 text-zinc-700 dark:text-zinc-200"
                                title="Click to Call student"
                              >
                                <Phone className="w-2.5 h-2.5 text-zinc-500 dark:text-zinc-400 shrink-0" />
                                <span>+91 {formatPhone(lead.phone)}</span>
                              </a>

                              {(lead.city || lead.state) && (
                                <>
                                  <span className="text-zinc-400 dark:text-zinc-500 text-[9px]">•</span>
                                  <span className="text-[10.5px] text-zinc-500 dark:text-zinc-400 truncate max-w-[90px]">
                                    {lead.city || lead.state}
                                  </span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* 2. Course & University */}
                      <td className="py-2 px-3">
                        <div className="font-semibold text-zinc-900 dark:text-zinc-50 text-xs truncate max-w-[190px]">
                          {formatTitle(lead.interestedCourse)}
                        </div>
                        <div className="text-[10.5px] text-zinc-500 dark:text-zinc-400 flex items-center gap-1 mt-0.5 truncate max-w-[190px]">
                          <GraduationCap className="w-3 h-3 text-zinc-500 dark:text-zinc-400 shrink-0" />
                          <span className="truncate">{formatTitle(lead.preferredUniversity)}</span>
                        </div>
                      </td>

                      {/* 3. Stage */}
                      <td className="py-2 px-2.5 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg text-[10.5px] font-bold border ${stageStyle.bg}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${stageStyle.dot}`} />
                          <span>{stageStyle.label}</span>
                        </span>
                      </td>

                      {/* 4. Score */}
                      <td className="py-2 px-2.5 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 text-[10.5px] font-bold px-1.5 py-0.5 rounded border ${
                            isHot
                              ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 border-zinc-200 dark:border-zinc-800'
                              : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400 border-zinc-300 dark:border-zinc-700'
                          }`}
                        >
                          {isHot && <span>🔥</span>}
                          <span>{lead.leadScore}</span>
                        </span>
                      </td>

                      {/* 5. Source */}
                      <td className="py-2 px-2.5 whitespace-nowrap">
                        <div className="text-[10.5px]">
                          {lead.source === 'B2B Partner' ? (
                            <span className="px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-900/60 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800 font-medium">
                              B2B Partner
                            </span>
                          ) : lead.source === 'Website' ? (
                            <span className="px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-900/60 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800 font-medium">
                              Website
                            </span>
                          ) : (
                            <span className="px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border border-zinc-300 dark:border-zinc-700 font-medium">
                              {lead.source}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* 6. Follow-up */}
                      <td className="py-2 px-2.5 whitespace-nowrap text-[10.5px]">
                        {lead.nextFollowUpDate ? (
                          <div className="text-zinc-800 dark:text-zinc-100 flex items-center gap-1 font-mono">
                            <Clock className="w-2.5 h-2.5 text-zinc-700 dark:text-zinc-200 shrink-0" />
                            <span>{lead.nextFollowUpDate}</span>
                          </div>
                        ) : (
                          <span className="text-zinc-400 dark:text-zinc-500">—</span>
                        )}
                      </td>

                      {/* 7. Counsellor */}
                      <td className="py-2 px-2.5 whitespace-nowrap text-[11px] text-zinc-800 dark:text-zinc-100">
                        <span className="truncate max-w-[110px] block">{lead.assignedCounsellorName}</span>
                      </td>

                      {/* 8. Fee */}
                      <td className="py-2 px-3 text-right font-mono font-bold text-zinc-900 dark:text-zinc-50 whitespace-nowrap text-xs">
                        ₹{(lead.totalFee || 0).toLocaleString('en-IN')}
                      </td>

                      {/* 9. Dedicated Quick Action Column */}
                      <td
                        className="py-2 px-3 text-right whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Direct WhatsApp Web Button */}
                          <button
                            type="button"
                            onClick={() => openWhatsAppWebModal(lead.id)}
                            className="p-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-900/60 hover:bg-zinc-900 text-zinc-700 dark:text-zinc-200 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 border border-zinc-200 dark:border-zinc-800 transition-all active:scale-95 shadow-sm"
                            title={`Open WhatsApp chat with ${lead.studentName}`}
                          >
                            <MessageSquare className="w-3.5 h-3.5 fill-current" />
                          </button>

                          {/* 360° Profile & Edit Button */}
                          <button
                            type="button"
                            onClick={() => setSelectedLeadId(lead.id)}
                            className="p-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 border border-zinc-300 dark:border-zinc-700 transition-all active:scale-95 shadow-sm"
                            title={`View 360° Profile & Edit ${lead.studentName}`}
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Table Bottom Status Bar (Visible in One Screen) */}
        <div className="px-3.5 py-2 bg-zinc-50 dark:bg-black/90 border-t border-zinc-200 dark:border-zinc-800 text-[11px] text-zinc-500 dark:text-zinc-400 flex items-center justify-between shrink-0 flex-wrap gap-2">
          <div className="flex items-center gap-3">
            <span>
              Showing <strong className="text-zinc-900 dark:text-zinc-50">{filtered.length}</strong> of{' '}
              <strong className="text-zinc-900 dark:text-zinc-50">{filteredLeadsForUser.length}</strong> leads
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span>
              Total Selected Fee Volume:{' '}
              <strong className="text-zinc-700 dark:text-zinc-200 font-mono">
                ₹{filtered.reduce((sum, l) => sum + (l.totalFee || 0), 0).toLocaleString('en-IN')}
              </strong>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
