'use client'

import React, { useState, useMemo } from 'react';
import { useCRM } from '../../context/CRMContext';
import { Lead, WhatsAppMessage } from '../../types/crm';
import {
  MessageSquare,
  Search,
  Filter,
  Download,
  ExternalLink,
  Laptop,
  CheckCheck,
  Check,
  Clock,
  ArrowUpRight,
  ArrowDownLeft,
  User,
  GraduationCap,
  Calendar,
  Sparkles,
  Phone,
  RefreshCw,
  Plus,
  Inbox,
  Eye,
  SlidersHorizontal,
} from 'lucide-react';

interface FlatLogEntry {
  messageId: string;
  leadId: string;
  studentName: string;
  studentId: string;
  phone: string;
  whatsapp: string;
  course: string;
  university: string;
  stage: string;
  leadScore: number;
  assignedCounsellor: string;
  sender: 'counsellor' | 'student' | 'system' | 'partner';
  senderName?: string;
  text: string;
  timestamp: string;
  status?: string;
}

export const WhatsAppLogsView: React.FC = () => {
  const {
    filteredLeadsForUser,
    setActiveView,
    setSelectedLeadId,
    openWhatsAppWebModal,
    sendWhatsAppMessage,
    currentUser,
  } = useCRM();

  const [searchQuery, setSearchQuery] = useState('');
  const [directionFilter, setDirectionFilter] = useState<'ALL' | 'OUTBOUND' | 'INBOUND'>('ALL');
  const [stageFilter, setStageFilter] = useState<string>('ALL');
  const [selectedStudentId, setSelectedStudentId] = useState<string>('ALL');
  const [quickSendModalLead, setQuickSendModalLead] = useState<Lead | null>(null);
  const [quickSendText, setQuickSendText] = useState('');

  // Flatten all whatsapp messages across all accessible leads
  const allLogs: FlatLogEntry[] = useMemo(() => {
    const list: FlatLogEntry[] = [];
    filteredLeadsForUser.forEach((lead) => {
      const history = lead.whatsappHistory || [];
      history.forEach((msg) => {
        list.push({
          messageId: msg.id,
          leadId: lead.id,
          studentName: lead.studentName,
          studentId: lead.studentId,
          phone: lead.phone,
          whatsapp: lead.whatsapp || lead.phone,
          course: lead.interestedCourse,
          university: lead.preferredUniversity,
          stage: lead.stage,
          leadScore: lead.leadScore,
          assignedCounsellor: lead.assignedCounsellorName || 'Admissions Desk',
          sender: msg.sender,
          senderName: (msg as any).senderName || (msg.sender === 'counsellor' ? (lead.assignedCounsellorName || 'Counsellor') : msg.sender === 'student' ? lead.studentName : 'Automated System'),
          text: msg.message || (msg as any).text || '',
          timestamp: msg.timestamp,
          status: msg.status || 'delivered',
        });
      });
    });

    // Sort descending by timestamp
    return list.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }, [filteredLeadsForUser]);

  // Filter logs
  const filteredLogs = useMemo(() => {
    return allLogs.filter((log) => {
      // Direction filter
      if (directionFilter === 'OUTBOUND' && log.sender !== 'counsellor') return false;
      if (directionFilter === 'INBOUND' && log.sender !== 'student') return false;

      // Stage filter
      if (stageFilter !== 'ALL' && log.stage !== stageFilter) return false;

      // Student filter
      if (selectedStudentId !== 'ALL' && log.leadId !== selectedStudentId) return false;

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = log.studentName.toLowerCase().includes(q);
        const matchesPhone = log.phone.includes(q) || log.whatsapp.includes(q);
        const matchesId = log.studentId.toLowerCase().includes(q);
        const matchesCourse = log.course.toLowerCase().includes(q);
        const matchesText = log.text.toLowerCase().includes(q);
        const matchesUni = log.university.toLowerCase().includes(q);
        if (!matchesName && !matchesPhone && !matchesId && !matchesCourse && !matchesText && !matchesUni) {
          return false;
        }
      }

      return true;
    });
  }, [allLogs, directionFilter, stageFilter, selectedStudentId, searchQuery]);

  // Aggregate stats
  const stats = useMemo(() => {
    const total = allLogs.length;
    const outbound = allLogs.filter((l) => l.sender === 'counsellor').length;
    const inbound = allLogs.filter((l) => l.sender === 'student').length;
    const uniqueStudents = new Set(allLogs.map((l) => l.leadId)).size;
    return { total, outbound, inbound, uniqueStudents };
  }, [allLogs]);

  // Export logs to CSV
  const handleExportCSV = () => {
    const headers = ['Message ID', 'Student ID', 'Student Name', 'Phone', 'Course', 'University', 'Direction', 'Sender', 'Timestamp', 'Message'];
    const rows = filteredLogs.map((l) => [
      l.messageId,
      l.studentId,
      `"${l.studentName.replace(/"/g, '""')}"`,
      l.whatsapp,
      `"${l.course}"`,
      `"${l.university}"`,
      l.sender === 'counsellor' ? 'Outbound' : 'Inbound',
      `"${l.senderName || ''}"`,
      new Date(l.timestamp).toLocaleString('en-IN'),
      `"${l.text.replace(/"/g, '""').replace(/\n/g, ' ')}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `VidyaMarg_WhatsApp_Logs_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleSendQuickMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickSendModalLead || !quickSendText.trim()) return;

    // Record in CRM
    sendWhatsAppMessage(quickSendModalLead.id, quickSendText.trim(), 'counsellor');

    // Open WhatsApp Web
    const phone = quickSendModalLead.whatsapp || quickSendModalLead.phone;
    const cleanDigits = phone.replace(/\D/g, '');
    const fullPhone = cleanDigits.length === 10 ? `91${cleanDigits}` : cleanDigits;
    const encoded = encodeURIComponent(quickSendText.trim());
    window.open(`https://web.whatsapp.com/send?phone=${fullPhone}&text=${encoded}`, '_blank');

    setQuickSendText('');
    setQuickSendModalLead(null);
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header Banner */}
      <div className="p-4 sm:p-6 rounded-lg sm:rounded-xl bg-[var(--vm-surface)] border border-zinc-200 dark:border-zinc-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="p-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800">
              <MessageSquare className="w-5 h-5 fill-current" />
            </span>
            <h1 className="text-xl sm:text-2xl font-black text-zinc-900 dark:text-zinc-50 tracking-tight">
              WhatsApp Activity & Audit Logs
            </h1>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 font-bold border border-zinc-200 dark:border-zinc-800">
              Non-API Realtime
            </span>
          </div>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 max-w-2xl leading-relaxed">
            Consolidated stream of all counsellor dispatches, student replies, payment reminders, and follow-ups logged across Vidya Marg admissions.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => openWhatsAppWebModal()}
            className="px-3.5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:text-black dark:hover:bg-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-zinc-200 dark:shadow-black/40 transition-all active:scale-95"
            title="Open WhatsApp Web Desk"
          >
            <Laptop className="w-4 h-4" />
            <span>WhatsApp Web Desk</span>
          </button>

          <button
            onClick={() => setActiveView('inbox')}
            className="px-3.5 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-100 font-bold text-xs flex items-center gap-1.5 border border-zinc-300 dark:border-zinc-700 transition-all active:scale-95"
          >
            <Inbox className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />
            <span>Unified Inbox</span>
          </button>

          <button
            onClick={handleExportCSV}
            className="px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 text-xs font-semibold flex items-center gap-1.5 border border-zinc-300 dark:border-zinc-700"
            title="Download CSV report"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Export CSV</span>
          </button>
        </div>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
          <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400 mb-1">
            <span>Total Messages</span>
            <MessageSquare className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />
          </div>
          <div className="text-xl sm:text-2xl font-black text-zinc-900 dark:text-zinc-50">{stats.total}</div>
          <div className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-1">Across all student leads</div>
        </div>

        <div className="p-3.5 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
          <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400 mb-1">
            <span>Counsellor Outbound</span>
            <ArrowUpRight className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />
          </div>
          <div className="text-xl sm:text-2xl font-black text-zinc-700 dark:text-zinc-200">{stats.outbound}</div>
          <div className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-1">Templates & direct nudges</div>
        </div>

        <div className="p-3.5 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
          <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400 mb-1">
            <span>Student Inbound</span>
            <ArrowDownLeft className="w-4 h-4 text-zinc-600 dark:text-zinc-300" />
          </div>
          <div className="text-xl sm:text-2xl font-black text-zinc-600 dark:text-zinc-300">{stats.inbound}</div>
          <div className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-1">Replies & incoming queries</div>
        </div>

        <div className="p-3.5 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
          <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400 mb-1">
            <span>Engaged Students</span>
            <User className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />
          </div>
          <div className="text-xl sm:text-2xl font-black text-zinc-700 dark:text-zinc-200">{stats.uniqueStudents}</div>
          <div className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-1">With active WhatsApp threads</div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-3.5 sm:p-4 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-3">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-zinc-500 dark:text-zinc-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search by student name, phone, course, message content..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-50 placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:border-blue-500"
            />
          </div>

          {/* Direction Filter Tabs */}
          <div className="flex items-center bg-zinc-50 dark:bg-black p-1 rounded-xl border border-zinc-200 dark:border-zinc-800 self-start md:self-auto shrink-0">
            <button
              onClick={() => setDirectionFilter('ALL')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                directionFilter === 'ALL'
                  ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 shadow-sm'
                  : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-100 dark:text-zinc-100'
              }`}
            >
              All ({allLogs.length})
            </button>
            <button
              onClick={() => setDirectionFilter('OUTBOUND')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 transition-all ${
                directionFilter === 'OUTBOUND'
                  ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 font-bold border border-zinc-200 dark:border-zinc-800 shadow-sm'
                  : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-100 dark:text-zinc-100'
              }`}
            >
              <ArrowUpRight className="w-3 h-3 text-zinc-700 dark:text-zinc-200" />
              <span>Outbound ({stats.outbound})</span>
            </button>
            <button
              onClick={() => setDirectionFilter('INBOUND')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 transition-all ${
                directionFilter === 'INBOUND'
                  ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 font-bold border border-zinc-200 dark:border-zinc-800 shadow-sm'
                  : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-100 dark:text-zinc-100'
              }`}
            >
              <ArrowDownLeft className="w-3 h-3 text-zinc-600 dark:text-zinc-300" />
              <span>Inbound ({stats.inbound})</span>
            </button>
          </div>
        </div>

        {/* Secondary filters row */}
        <div className="flex items-center gap-2 flex-wrap pt-2 border-t border-zinc-200 dark:border-zinc-800 text-xs">
          <span className="text-zinc-500 dark:text-zinc-400 text-[11px] font-medium flex items-center gap-1">
            <Filter className="w-3 h-3" /> Filter by:
          </span>

          <select
            value={stageFilter}
            onChange={(e) => setStageFilter(e.target.value)}
            className="px-2.5 py-1.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-200 text-xs focus:outline-none focus:border-blue-500"
          >
            <option value="ALL">All Stages</option>
            <option value="NEW">New Leads</option>
            <option value="CONTACTED">Contacted</option>
            <option value="DOCUMENTS_PENDING">Documents Pending</option>
            <option value="FEE_PENDING">Fee Pending (0% EMI)</option>
            <option value="ADMISSION_CONFIRMED">Admission Confirmed</option>
          </select>

          <select
            value={selectedStudentId}
            onChange={(e) => setSelectedStudentId(e.target.value)}
            className="px-2.5 py-1.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-200 text-xs focus:outline-none focus:border-blue-500 max-w-[200px]"
          >
            <option value="ALL">All Students ({filteredLeadsForUser.length})</option>
            {filteredLeadsForUser.map((l) => (
              <option key={l.id} value={l.id}>
                {l.studentName} ({l.studentId})
              </option>
            ))}
          </select>

          {(searchQuery || directionFilter !== 'ALL' || stageFilter !== 'ALL' || selectedStudentId !== 'ALL') && (
            <button
              onClick={() => {
                setSearchQuery('');
                setDirectionFilter('ALL');
                setStageFilter('ALL');
                setSelectedStudentId('ALL');
              }}
              className="text-zinc-700 dark:text-zinc-200 hover:text-zinc-800 dark:hover:text-zinc-100 dark:text-zinc-100 text-[11px] font-medium ml-auto flex items-center gap-1"
            >
              <RefreshCw className="w-3 h-3" /> Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Log Feed Table */}
      <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg overflow-hidden shadow-xl">
        <div className="px-4 py-3 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
          <div className="font-semibold text-zinc-800 dark:text-zinc-100">
            Showing {filteredLogs.length} logged messages
          </div>
          <div className="flex items-center gap-1 text-[11px] text-zinc-500 dark:text-zinc-400">
            <Clock className="w-3 h-3" />
            <span>Latest events first</span>
          </div>
        </div>

        {filteredLogs.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <div className="w-12 h-12 rounded-lg bg-zinc-100 dark:bg-zinc-900 flex items-center justify-center text-zinc-500 dark:text-zinc-400 mx-auto">
              <MessageSquare className="w-6 h-6" />
            </div>
            <div className="text-sm font-semibold text-zinc-700 dark:text-zinc-200">No WhatsApp messages match your filter</div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-sm mx-auto">
              Send a template or log incoming conversations from the Unified Inbox or Leads list to populate logs.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
            {filteredLogs.map((log) => {
              const isOutbound = log.sender === 'counsellor';
              const cleanDigits = log.whatsapp.replace(/\D/g, '');
              const fullPhone = cleanDigits.length === 10 ? `91${cleanDigits}` : cleanDigits;
              const waUrl = `https://web.whatsapp.com/send?phone=${fullPhone}`;

              return (
                <div
                  key={log.messageId}
                  className="p-3.5 sm:p-4 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900/40 transition-colors flex flex-col md:flex-row md:items-start justify-between gap-3"
                >
                  {/* Left: Student & Direction Meta */}
                  <div className="flex items-start gap-3 min-w-[240px] max-w-xs shrink-0">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs shrink-0 ${
                        isOutbound
                          ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800'
                          : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-800'
                      }`}
                    >
                      {isOutbound ? (
                        <ArrowUpRight className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />
                      ) : (
                        <ArrowDownLeft className="w-4 h-4 text-zinc-600 dark:text-zinc-300" />
                      )}
                    </div>

                    <div className="overflow-hidden">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <button
                          onClick={() => setSelectedLeadId(log.leadId)}
                          className="font-bold text-xs text-zinc-900 dark:text-zinc-50 hover:text-zinc-700 dark:text-zinc-200 text-left transition-colors truncate"
                          title="View lead profile"
                        >
                          {log.studentName}
                        </button>
                        <span className="text-[10px] text-zinc-500 dark:text-zinc-400 font-mono">
                          {log.studentId}
                        </span>
                      </div>

                      <div className="text-[11px] text-zinc-500 dark:text-zinc-400 flex items-center gap-1 mt-0.5">
                        <GraduationCap className="w-3 h-3 text-zinc-500 dark:text-zinc-400" />
                        <span className="truncate">{log.course}</span>
                      </div>

                      <div className="text-[10px] text-zinc-500 dark:text-zinc-400 truncate mt-0.5">
                        {log.university}
                      </div>

                      <div className="flex items-center gap-1.5 mt-1">
                        <span
                          className={`text-[9px] px-1.5 py-0.2 rounded font-semibold ${
                            isOutbound
                              ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100'
                              : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200'
                          }`}
                        >
                          {isOutbound ? 'Outbound Sent' : 'Inbound Reply'}
                        </span>
                        <span className="text-[9px] px-1.5 py-0.2 rounded bg-zinc-100 dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400 font-mono">
                          Score: {log.leadScore}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Middle: Message Bubble */}
                  <div className="flex-1 overflow-hidden">
                    <div
                      className={`p-3 rounded-lg text-xs leading-relaxed whitespace-pre-wrap border ${
                        isOutbound
                          ? 'bg-zinc-50 dark:bg-black/80 border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-100'
                          : 'bg-zinc-100 dark:bg-zinc-900/20 border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300 dark:text-zinc-400'
                      }`}
                    >
                      {log.text}
                    </div>

                    <div className="flex items-center gap-3 mt-1.5 text-[10px] text-zinc-500 dark:text-zinc-400 px-1">
                      <span>By: <strong className="text-zinc-500 dark:text-zinc-400">{log.senderName}</strong></span>
                      <span>•</span>
                      <span>{new Date(log.timestamp).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })} at {new Date(log.timestamp).toLocaleTimeString('en-IN', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}</span>
                      <span>•</span>
                      <span className="flex items-center gap-0.5 text-zinc-700 dark:text-zinc-200 font-medium">
                        <CheckCheck className="w-3 h-3" /> Non-API Logged
                      </span>
                    </div>
                  </div>

                  {/* Right: Quick Action Controls */}
                  <div className="flex items-center md:flex-col justify-end gap-1.5 shrink-0 self-end md:self-start">
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1.5 sm:px-2.5 sm:py-1 rounded-lg bg-zinc-900/20 hover:bg-zinc-900/40 text-zinc-700 dark:text-zinc-200 text-xs font-semibold flex items-center gap-1 border border-zinc-200 dark:border-zinc-800 transition-all"
                      title="Open chat on WhatsApp Web"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">WhatsApp Web</span>
                    </a>

                    <button
                      onClick={() => {
                        setSelectedLeadId(log.leadId);
                        setActiveView('inbox');
                      }}
                      className="p-1.5 sm:px-2.5 sm:py-1 rounded-lg bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 text-xs font-medium flex items-center gap-1 transition-all"
                      title="Open conversation in Unified Inbox"
                    >
                      <Inbox className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" />
                      <span className="hidden sm:inline">Unified Inbox</span>
                    </button>

                    <button
                      onClick={() => {
                        const targetLead = filteredLeadsForUser.find((l) => l.id === log.leadId);
                        if (targetLead) setQuickSendModalLead(targetLead);
                      }}
                      className="p-1.5 sm:px-2.5 sm:py-1 rounded-lg bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-100 dark:text-zinc-100 text-xs font-medium flex items-center gap-1"
                      title="Send instant follow-up message"
                    >
                      <MessageSquare className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" />
                      <span className="hidden sm:inline">Quick Reply</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Quick Reply Modal */}
      {quickSendModalLead && (
        <div className="fixed inset-0 z-50 bg-zinc-50 dark:bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 sm:p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-200 dark:border-zinc-800">
              <div>
                <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-50">
                  Send WhatsApp to {quickSendModalLead.studentName}
                </h3>
                <div className="text-xs text-zinc-500 dark:text-zinc-400">
                  {quickSendModalLead.interestedCourse} • {quickSendModalLead.preferredUniversity}
                </div>
              </div>
              <button
                onClick={() => setQuickSendModalLead(null)}
                className="p-1 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSendQuickMessage} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-200 block mb-1">
                  Message Content:
                </label>
                <textarea
                  rows={4}
                  value={quickSendText}
                  onChange={(e) => setQuickSendText(e.target.value)}
                  placeholder={`Hello ${quickSendModalLead.studentName}, connecting from Vidya Marg regarding your application...`}
                  className="w-full p-3 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-50 placeholder-slate-600 focus:outline-none focus:border-blue-500"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setQuickSendModalLead(null)}
                  className="px-3.5 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:text-black dark:hover:bg-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-zinc-200 dark:shadow-black/40 active:scale-95 transition-all"
                >
                  <Laptop className="w-3.5 h-3.5" />
                  <span>Send via WhatsApp Web & Log</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
