'use client'

import React, { useState, useMemo } from 'react';
import { useCRM } from '../../context/CRMContext';
import { NotificationItem } from '../../types/crm';
import {
  Bell,
  CheckCheck,
  Search,
  Filter,
  Download,
  Trash2,
  ExternalLink,
  MessageSquare,
  FileCheck2,
  Coins,
  Clock,
  Sparkles,
  UserPlus,
  CreditCard,
  Bot,
  AlertTriangle,
  RotateCcw,
  Check,
  Send,
  Plus,
  Eye,
  SlidersHorizontal,
  X,
  ListOrdered,
  Calendar,
} from 'lucide-react';

export const NotificationHistoryView: React.FC = () => {
  const {
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    toggleNotificationRead,
    deleteNotification,
    clearNotifications,
    addNotification,
    setSelectedLeadId,
    setActiveView,
    openWhatsAppWebModal,
    filteredLeadsForUser,
    currentUser,
  } = useCRM();

  // Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string>('ALL');
  const [readFilter, setReadFilter] = useState<'ALL' | 'UNREAD' | 'READ'>('ALL');
  const [timeFilter, setTimeFilter] = useState<'ALL' | 'TODAY' | 'WEEK'>('ALL');
  const [priorityFilter, setPriorityFilter] = useState<string>('ALL');

  // Simulation Modal State
  const [isSimulateModalOpen, setIsSimulateModalOpen] = useState(false);
  const [simTitle, setSimTitle] = useState('');
  const [simDescription, setSimDescription] = useState('');
  const [simType, setSimType] = useState<NotificationItem['type']>('lead');
  const [simPriority, setSimPriority] = useState<NotificationItem['priority']>('normal');
  const [simStudentLeadId, setSimStudentLeadId] = useState('');

  // Unread Count
  const unreadCount = useMemo(() => notifications.filter((n) => !n.read).length, [notifications]);

  // Filtered Notifications
  const filteredNotifications = useMemo(() => {
    return notifications.filter((item) => {
      // Search query
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesTitle = item.title.toLowerCase().includes(query);
        const matchesDesc = item.description.toLowerCase().includes(query);
        const matchesStudent = item.studentName?.toLowerCase().includes(query);
        const matchesActor = item.actorName?.toLowerCase().includes(query);
        const matchesLeadId = item.linkToLeadId?.toLowerCase().includes(query);
        if (!matchesTitle && !matchesDesc && !matchesStudent && !matchesActor && !matchesLeadId) {
          return false;
        }
      }

      // Read status
      if (readFilter === 'UNREAD' && item.read) return false;
      if (readFilter === 'READ' && !item.read) return false;

      // Type filter
      if (selectedType !== 'ALL') {
        if (selectedType === 'commission' && item.type !== 'commission') return false;
        if (selectedType === 'partner' && item.type !== 'partner') return false;
        if (selectedType === 'whatsapp' && item.type !== 'whatsapp') return false;
        if (selectedType === 'doc' && item.type !== 'doc') return false;
        if (selectedType === 'payment' && item.type !== 'payment') return false;
        if (selectedType === 'followup' && item.type !== 'followup') return false;
        if (selectedType === 'system' && (item.type !== 'system' && item.type !== 'lead')) return false;
      }

      // Priority filter
      if (priorityFilter !== 'ALL' && item.priority !== priorityFilter) {
        return false;
      }

      return true;
    });
  }, [notifications, searchQuery, selectedType, readFilter, priorityFilter]);

  // Counts by category
  const counts = useMemo(() => {
    return {
      all: notifications.length,
      unread: unreadCount,
      commission: notifications.filter((n) => n.type === 'commission').length,
      partner: notifications.filter((n) => n.type === 'partner').length,
      whatsapp: notifications.filter((n) => n.type === 'whatsapp').length,
      doc: notifications.filter((n) => n.type === 'doc').length,
      payment: notifications.filter((n) => n.type === 'payment').length,
      followup: notifications.filter((n) => n.type === 'followup').length,
      system: notifications.filter((n) => n.type === 'system' || n.type === 'lead').length,
    };
  }, [notifications, unreadCount]);

  // Export to CSV
  const handleExportCSV = () => {
    if (filteredNotifications.length === 0) return;
    const headers = ['Notification ID', 'Type', 'Title', 'Description', 'Time', 'Priority', 'Read', 'Linked Lead ID', 'Student Name', 'Actor'];
    const rows = filteredNotifications.map((n) => [
      n.id,
      n.type,
      `"${n.title.replace(/"/g, '""')}"`,
      `"${n.description.replace(/"/g, '""')}"`,
      `"${n.time}"`,
      n.priority || 'normal',
      n.read ? 'READ' : 'UNREAD',
      n.linkToLeadId || '',
      n.studentName || '',
      n.actorName || '',
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `VidyaMarg_Notification_Logs_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Helper for Type styling & icons (high-contrast badges, readable in light + dark)
  const getTypeConfig = (type: NotificationItem['type']) => {
    switch (type) {
      case 'commission':
        return {
          icon: Coins,
          label: 'Admission & P-Share',
          badgeColor:
            'bg-amber-100 text-amber-900 border-amber-200 dark:bg-amber-500/20 dark:text-amber-200 dark:border-amber-500/40',
          dotColor: 'bg-amber-500',
        };
      case 'partner':
        return {
          icon: UserPlus,
          label: 'B2B Partner Network',
          badgeColor:
            'bg-violet-100 text-violet-900 border-violet-200 dark:bg-violet-500/20 dark:text-violet-200 dark:border-violet-500/40',
          dotColor: 'bg-violet-500',
        };
      case 'whatsapp':
        return {
          icon: MessageSquare,
          label: 'WhatsApp Event',
          badgeColor:
            'bg-emerald-100 text-emerald-900 border-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-200 dark:border-emerald-500/40',
          dotColor: 'bg-emerald-500',
        };
      case 'doc':
        return {
          icon: FileCheck2,
          label: 'KYC & Verification',
          badgeColor:
            'bg-sky-100 text-sky-900 border-sky-200 dark:bg-sky-500/20 dark:text-sky-200 dark:border-sky-500/40',
          dotColor: 'bg-sky-500',
        };
      case 'payment':
        return {
          icon: CreditCard,
          label: 'Fees & Deposits',
          badgeColor:
            'bg-teal-100 text-teal-900 border-teal-200 dark:bg-teal-500/20 dark:text-teal-200 dark:border-teal-500/40',
          dotColor: 'bg-teal-500',
        };
      case 'followup':
        return {
          icon: Clock,
          label: 'Follow-Up Reminder',
          badgeColor:
            'bg-orange-100 text-orange-900 border-orange-200 dark:bg-orange-500/20 dark:text-orange-200 dark:border-orange-500/40',
          dotColor: 'bg-orange-500',
        };
      case 'lead':
        return {
          icon: UserPlus,
          label: 'New Lead Inflow',
          badgeColor:
            'bg-blue-600 text-white border-blue-600 dark:bg-blue-500 dark:text-white dark:border-blue-400',
          dotColor: 'bg-blue-600',
        };
      case 'system':
      default:
        return {
          icon: Bot,
          label: 'System & Automation',
          badgeColor:
            'bg-zinc-100 text-zinc-800 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-100 dark:border-zinc-600',
          dotColor: 'bg-zinc-500',
        };
    }
  };

  // Handle Simulating a New Notification Alert
  const handleSimulateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!simTitle.trim()) return;

    addNotification({
      title: simTitle.trim(),
      description: simDescription.trim() || 'Simulated real-time alert created by operator.',
      type: simType,
      priority: simPriority,
      read: false,
      time: 'Just now',
      linkToLeadId: simStudentLeadId || undefined,
      studentName: simStudentLeadId ? filteredLeadsForUser.find((l) => l.id === simStudentLeadId)?.studentName : undefined,
      actorName: currentUser.name,
      createdAt: new Date().toISOString(),
    });

    setSimTitle('');
    setSimDescription('');
    setSimStudentLeadId('');
    setIsSimulateModalOpen(false);
  };

  return (
    <div className="space-y-4 sm:space-y-6 animate-fadeIn pb-12">
      {/* 1. Header Banner & Actions */}
      <div className="p-4 sm:p-6 rounded-lg sm:rounded-xl bg-[var(--vm-surface)] border border-zinc-200 dark:border-zinc-800 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-zinc-100 dark:bg-zinc-900 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1 sm:space-y-1.5">
            <div className="flex items-center gap-2 flex-wrap">
              <div className="w-9 h-9 rounded-xl bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 flex items-center justify-center font-bold shadow-md shadow-zinc-200 dark:shadow-black/40">
                <Bell className="w-5 h-5" />
              </div>
              <h1 className="text-lg sm:text-2xl font-black text-zinc-900 dark:text-zinc-50 tracking-tight">
                Notification History & All System Logs
              </h1>
              {unreadCount > 0 ? (
                <span className="px-2.5 py-0.5 rounded-full bg-red-500/20 text-red-600 border border-red-200 text-xs font-bold animate-pulse">
                  {unreadCount} Unread Alerts
                </span>
              ) : (
                <span className="px-2.5 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800 text-xs font-bold">
                  All Caught Up
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 max-w-2xl leading-relaxed">
              Complete chronological audit log of student inquiries, admissions, WhatsApp messages, KYC verification, commission calculations, and automated CRM events.
            </p>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setIsSimulateModalOpen(true)}
              className="px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 font-bold text-xs flex items-center gap-1.5 shadow-md shadow-zinc-200 dark:shadow-black/40 transition-all active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>+ New Alert</span>
            </button>

            <button
              onClick={handleExportCSV}
              className="px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-100 font-semibold text-xs flex items-center gap-1.5 border border-zinc-300 dark:border-zinc-700 transition-colors"
              title="Download Logs as CSV"
            >
              <Download className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />
              <span>Export CSV</span>
            </button>

            <button
              onClick={() => setActiveView('whatsapp-logs')}
              className="px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-100 font-semibold text-xs flex items-center gap-1.5 border border-zinc-300 dark:border-zinc-700 transition-colors"
              title="Switch to WhatsApp Chat Logs"
            >
              <ListOrdered className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />
              <span>WA Logs View</span>
            </button>

            {unreadCount > 0 && (
              <button
                onClick={markAllNotificationsRead}
                className="px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 border border-zinc-200 dark:border-zinc-800 font-semibold text-xs flex items-center gap-1.5 transition-colors"
              >
                <CheckCheck className="w-4 h-4" />
                <span>Mark All Read</span>
              </button>
            )}
          </div>
        </div>

        {/* 2. Key Metrics Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-2 sm:gap-3 mt-4 pt-4 border-t border-zinc-200 dark:border-zinc-800">
          <div className="p-2.5 sm:p-3 rounded-xl bg-zinc-50 dark:bg-black/60 border border-zinc-200 dark:border-zinc-800">
            <div className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Total Log Entries</div>
            <div className="text-lg sm:text-xl font-black text-zinc-900 dark:text-zinc-50 mt-0.5">{counts.all}</div>
            <div className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-0.5">Chronological records</div>
          </div>

          <div className="p-2.5 sm:p-3 rounded-xl bg-zinc-50 dark:bg-black/60 border border-zinc-200 dark:border-zinc-800">
            <div className="text-[10px] font-bold text-red-600 uppercase tracking-wider">Action Pending</div>
            <div className="text-lg sm:text-xl font-black text-red-600 mt-0.5">{counts.unread}</div>
            <div className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-0.5">Unread notifications</div>
          </div>

          <div className="p-2.5 sm:p-3 rounded-xl bg-zinc-50 dark:bg-black/60 border border-zinc-200 dark:border-zinc-800">
            <div className="text-[10px] font-bold text-zinc-700 dark:text-zinc-200 uppercase tracking-wider">Admissions & P-Share</div>
            <div className="text-lg sm:text-xl font-black text-zinc-700 dark:text-zinc-200 mt-0.5">{counts.commission}</div>
            <div className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-0.5">Confirmations & revenue</div>
          </div>

          <div className="p-2.5 sm:p-3 rounded-xl bg-zinc-50 dark:bg-black/60 border border-zinc-200 dark:border-zinc-800">
            <div className="text-[10px] font-bold text-zinc-600 dark:text-zinc-300 uppercase tracking-wider">B2B Partner Events</div>
            <div className="text-lg sm:text-xl font-black text-zinc-600 dark:text-zinc-300 mt-0.5">{counts.partner}</div>
            <div className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-0.5">Submissions & payouts</div>
          </div>

          <div className="p-2.5 sm:p-3 rounded-xl bg-zinc-50 dark:bg-black/60 border border-zinc-200 dark:border-zinc-800 hidden lg:block">
            <div className="text-[10px] font-bold text-zinc-700 dark:text-zinc-200 uppercase tracking-wider">KYC & Follow-Ups</div>
            <div className="text-lg sm:text-xl font-black text-zinc-700 dark:text-zinc-200 mt-0.5">{counts.doc + counts.followup}</div>
            <div className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-0.5">Verification & calls</div>
          </div>
        </div>
      </div>

      {/* 3. Search & Filter Bar */}
      <div className="p-3.5 sm:p-4 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-3 shadow-lg">
        <div className="flex flex-col md:flex-row gap-2.5 sm:gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-zinc-500 dark:text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search logs by student name, title, description, lead ID, or actor..."
              className="w-full pl-10 pr-9 py-2 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs sm:text-sm text-zinc-800 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:border-zinc-200 dark:border-zinc-800"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 dark:text-zinc-400 hover:text-zinc-700 dark:text-zinc-200"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Quick Read Status Filter */}
          <div className="flex items-center gap-1.5 shrink-0 bg-zinc-50 dark:bg-black p-1 rounded-xl border border-zinc-200 dark:border-zinc-800 text-xs">
            <button
              onClick={() => setReadFilter('ALL')}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
                readFilter === 'ALL' ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50' : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-100 dark:text-zinc-100'
              }`}
            >
              All ({notifications.length})
            </button>
            <button
              onClick={() => setReadFilter('UNREAD')}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
                readFilter === 'UNREAD' ? 'bg-red-500 text-zinc-900 dark:text-zinc-50' : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-100 dark:text-zinc-100'
              }`}
            >
              Unread ({unreadCount})
            </button>
            <button
              onClick={() => setReadFilter('READ')}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
                readFilter === 'READ' ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50' : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-100 dark:text-zinc-100'
              }`}
            >
              Read ({notifications.length - unreadCount})
            </button>
          </div>

          {/* Priority Filter */}
          <div className="flex items-center gap-1 shrink-0">
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="px-3 py-2 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-700 dark:text-zinc-200 focus:outline-none focus:border-zinc-200 dark:border-zinc-800"
            >
              <option value="ALL">All Priorities</option>
              <option value="urgent">Urgent</option>
              <option value="high">High</option>
              <option value="normal">Normal</option>
            </select>
          </div>
        </div>

        {/* Category Pill Filters */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 pt-1 no-scrollbar text-xs">
          {[
            { id: 'ALL', label: 'All Modules', count: counts.all },
            { id: 'commission', label: 'Admissions & P-Share', count: counts.commission },
            { id: 'partner', label: 'Partner Leads', count: counts.partner },
            { id: 'whatsapp', label: 'WhatsApp Events', count: counts.whatsapp },
            { id: 'doc', label: 'Document KYC', count: counts.doc },
            { id: 'payment', label: 'Fee Payments', count: counts.payment },
            { id: 'followup', label: 'Follow-ups', count: counts.followup },
            { id: 'system', label: 'System & Automation', count: counts.system },
          ].map((cat) => {
            const isSelected = selectedType === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedType(cat.id)}
                className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition-all flex items-center gap-1.5 shrink-0 ${
                  isSelected
                    ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800 shadow-sm'
                    : 'bg-zinc-50 dark:bg-black/60 text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-100 dark:text-zinc-100 border border-zinc-200 dark:border-zinc-800'
                }`}
              >
                <span>{cat.label}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                    isSelected ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300' : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400'
                  }`}
                >
                  {cat.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. Logs List & Timeline Display */}
      <div className="space-y-3">
        {filteredNotifications.length === 0 ? (
          <div className="p-8 sm:p-12 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-center space-y-3">
            <div className="w-12 h-12 rounded-lg bg-zinc-100 dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400 flex items-center justify-center mx-auto">
              <Bell className="w-6 h-6" />
            </div>
            <div className="text-base font-bold text-zinc-700 dark:text-zinc-200">No Notification Logs Found</div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-sm mx-auto">
              No log entries match your selected filters. Try clearing your search keyword or switching category tabs.
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedType('ALL');
                setReadFilter('ALL');
                setPriorityFilter('ALL');
              }}
              className="px-4 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 font-semibold text-xs transition-colors inline-flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Filters</span>
            </button>
          </div>
        ) : (
          filteredNotifications.map((notif) => {
            const config = getTypeConfig(notif.type);
            const TypeIcon = config.icon;
            const linkedLead = notif.linkToLeadId
              ? filteredLeadsForUser.find((l) => l.id === notif.linkToLeadId)
              : null;

            return (
              <div
                key={notif.id}
                className={`p-3.5 sm:p-4 rounded-lg border transition-all relative overflow-hidden group shadow-md ${
                  notif.read
                    ? 'bg-zinc-50 dark:bg-black border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:border-zinc-700'
                    : 'bg-[var(--vm-surface)] border-zinc-200 dark:border-zinc-800 shadow-zinc-200 dark:shadow-black/40'
                }`}
              >
                {/* Unread Indicator Bar */}
                {!notif.read && (
                  <div className={`absolute top-0 left-0 bottom-0 w-1 ${config.dotColor}`} />
                )}

                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  {/* Left: Icon, Badge, Content */}
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    {/* Module Icon */}
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border mt-0.5 ${config.badgeColor}`}
                    >
                      <TypeIcon className="w-4 h-4" />
                    </div>

                    <div className="space-y-1 flex-1 min-w-0">
                      {/* Meta badges row */}
                      <div className="flex items-center gap-2 flex-wrap text-[11px]">
                        <span className={`px-2 py-0.5 rounded-full border font-bold text-[10px] ${config.badgeColor}`}>
                          {config.label}
                        </span>

                        {notif.priority && notif.priority !== 'normal' && (
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              notif.priority === 'urgent'
                                ? 'bg-red-500/20 text-red-600 border border-red-200'
                                : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 border border-zinc-200 dark:border-zinc-800'
                            }`}
                          >
                            {notif.priority.toUpperCase()} PRIORITY
                          </span>
                        )}

                        {notif.actorName && (
                          <span className="text-zinc-500 dark:text-zinc-400 text-[10px] flex items-center gap-1">
                            <span className="text-zinc-500 dark:text-zinc-400">by</span>
                            <span className="font-semibold text-zinc-700 dark:text-zinc-200">{notif.actorName}</span>
                          </span>
                        )}

                        <span className="text-zinc-500 dark:text-zinc-400 text-[10px] font-mono ml-auto sm:ml-0 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          <span>{notif.time}</span>
                        </span>
                      </div>

                      {/* Title */}
                      <h3 className="font-bold text-sm sm:text-base text-zinc-900 dark:text-zinc-50 leading-snug">
                        {notif.title}
                      </h3>

                      {/* Description */}
                      <p className="text-xs sm:text-sm text-zinc-700 dark:text-zinc-200 leading-relaxed">
                        {notif.description}
                      </p>

                      {/* Linked Student / Lead Mini Banner */}
                      {(notif.linkToLeadId || notif.studentName) && (
                        <div className="mt-2 pt-2 border-t border-zinc-200 dark:border-zinc-800 flex items-center gap-2 flex-wrap">
                          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-[11px] text-zinc-700 dark:text-zinc-200">
                            <span className="text-zinc-500 dark:text-zinc-400">Linked Student:</span>
                            <span className="font-bold text-zinc-700 dark:text-zinc-200">
                              {notif.studentName || linkedLead?.studentName || notif.linkToLeadId}
                            </span>
                            {linkedLead && (
                              <span className="text-zinc-500 dark:text-zinc-400 font-mono text-[10px]">
                                ({linkedLead.preferredUniversity} - {linkedLead.interestedCourse})
                              </span>
                            )}
                          </div>

                          {notif.linkToLeadId && (
                            <button
                              onClick={() => setSelectedLeadId(notif.linkToLeadId!)}
                              className="px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 text-[11px] font-bold flex items-center gap-1 transition-colors"
                            >
                              <Eye className="w-3 h-3" />
                              <span>View Student 360°</span>
                            </button>
                          )}

                          {linkedLead && (
                            <button
                              onClick={() => openWhatsAppWebModal(linkedLead.id)}
                              className="px-2.5 py-1 rounded-lg bg-zinc-900/10 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 text-[11px] font-bold flex items-center gap-1 transition-colors"
                            >
                              <MessageSquare className="w-3 h-3" />
                              <span>Chat on WhatsApp</span>
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right Actions: Read/Unread, Delete */}
                  <div className="flex items-center sm:flex-col justify-end gap-1.5 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-zinc-200 dark:border-zinc-800">
                    <button
                      onClick={() => toggleNotificationRead(notif.id)}
                      className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
                        notif.read
                          ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-100 dark:text-zinc-100'
                          : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900'
                      }`}
                      title={notif.read ? 'Mark as Unread' : 'Mark as Read'}
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span className="text-[11px]">{notif.read ? 'Read' : 'Mark Read'}</span>
                    </button>

                    <button
                      onClick={() => deleteNotification(notif.id)}
                      className="p-1.5 rounded-xl text-zinc-500 dark:text-zinc-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                      title="Delete Log Entry"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* 5. Simulate New Notification Modal */}
      {isSimulateModalOpen && (
        <div className="fixed inset-0 z-50 bg-zinc-50 dark:bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl w-full max-w-lg p-5 sm:p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-200 dark:border-zinc-800">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 flex items-center justify-center font-bold">
                  <Bell className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-zinc-900 dark:text-zinc-50">Create Test Notification Alert</h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">Simulate incoming real-time CRM event logs</p>
                </div>
              </div>

              <button
                onClick={() => setIsSimulateModalOpen(false)}
                className="p-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSimulateSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block text-zinc-700 dark:text-zinc-200 font-semibold mb-1">Notification Title *</label>
                <input
                  type="text"
                  required
                  value={simTitle}
                  onChange={(e) => setSimTitle(e.target.value)}
                  placeholder="e.g. Scholarship Application Approved 🎉"
                  className="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-100 placeholder-slate-600 focus:outline-none focus:border-zinc-200 dark:border-zinc-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-zinc-700 dark:text-zinc-200 font-semibold mb-1">Event Category</label>
                  <select
                    value={simType}
                    onChange={(e) => setSimType(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-100 focus:outline-none focus:border-zinc-200 dark:border-zinc-800"
                  >
                    <option value="lead">New Student Lead</option>
                    <option value="commission">Admission & Commission</option>
                    <option value="partner">B2B Partner Event</option>
                    <option value="whatsapp">WhatsApp Message</option>
                    <option value="doc">Document KYC</option>
                    <option value="payment">Fee Payment</option>
                    <option value="followup">Follow-Up Alert</option>
                    <option value="system">System Automation</option>
                  </select>
                </div>

                <div>
                  <label className="block text-zinc-700 dark:text-zinc-200 font-semibold mb-1">Priority Level</label>
                  <select
                    value={simPriority}
                    onChange={(e) => setSimPriority(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-100 focus:outline-none focus:border-zinc-200 dark:border-zinc-800"
                  >
                    <option value="normal">Normal</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-zinc-700 dark:text-zinc-200 font-semibold mb-1">Link to Student Lead (Optional)</label>
                <select
                  value={simStudentLeadId}
                  onChange={(e) => setSimStudentLeadId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-100 focus:outline-none focus:border-zinc-200 dark:border-zinc-800"
                >
                  <option value="">No linked student</option>
                  {filteredLeadsForUser.slice(0, 15).map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.studentName} ({l.studentId}) - {l.interestedCourse}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-zinc-700 dark:text-zinc-200 font-semibold mb-1">Alert Description / Message</label>
                <textarea
                  rows={3}
                  value={simDescription}
                  onChange={(e) => setSimDescription(e.target.value)}
                  placeholder="Details of the event, payment amount, status change, or instructions..."
                  className="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-100 placeholder-slate-600 focus:outline-none focus:border-zinc-200 dark:border-zinc-800 resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-zinc-200 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => setIsSimulateModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 font-bold flex items-center gap-1.5 shadow-md shadow-zinc-200 dark:shadow-black/40"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Dispatch Alert</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
