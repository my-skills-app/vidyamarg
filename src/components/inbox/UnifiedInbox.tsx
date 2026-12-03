'use client'

import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useWhatsAppGateway } from '../../services/whatsappGateway';
import { useCRM } from '../../context/CRMContext';
import { Lead, LeadStage, WhatsAppMessage, QuickReply, QuickReplyCategory, WhatsAppSenderMode } from '../../types/crm';
import { DateRangeFilter } from '../common/DateRangeFilter';
import { MessageTicks } from '../common/MessageTicks';
import { formatWaBubbleTime, formatWaListTime, getLastWhatsAppTs, getMsgTs } from '../../utils/waTime';
import { byRecentActivity } from '../../utils/leadSort';
import { dedupeWhatsAppHistory } from '../../utils/normalizeLead';
import {
  MessageSquare,
  Search,
  Filter,
  Send,
  ExternalLink,
  Laptop,
  Phone,
  PhoneCall,
  User,
  GraduationCap,
  Calendar,
  Clock,
  CheckCircle2,
  AlertCircle,
  Clock3,
  Sparkles,
  FileText,
  FileCheck2,
  Coins,
  ChevronRight,
  ChevronLeft,
  X,
  Plus,
  RefreshCw,
  Copy,
  Eye,
  PanelRightClose,
  PanelRightOpen,
  ArrowRight,
  ShieldCheck,
  Building,
  HelpCircle,
  Briefcase,
  SlidersHorizontal,
  Trash2,
  Edit3,
  BookmarkPlus,
  Tag,
  QrCode,
  Smartphone,
  Maximize2,
  Minimize2,
} from 'lucide-react';

export const UnifiedInbox: React.FC = () => {
  const gw = useWhatsAppGateway();
  const {
    filteredLeadsForUser,
    leads,
    currentUser,
    moveLeadStage,
    sendWhatsAppMessage,
    deleteWhatsAppMessage,
    addLeadNote,
    addCallLog,
    scheduleFollowUp,
    updateDocumentStatus,
    setSelectedLeadId,
    openWhatsAppWebModal,
    calculateCommissionSplit,
    quickReplies,
    addQuickReply,
    updateQuickReply,
    deleteQuickReply,
    updateUserWhatsAppConfig,
  } = useCRM();

  // Active lead selection
  const [activeLeadId, setActiveLeadId] = useState<string>(() => {
    // Pick first lead that has a conversation, or first lead in list
    const leadWithChat = filteredLeadsForUser.find(
      (l) => l.whatsappHistory && l.whatsappHistory.length > 0
    );
    return leadWithChat?.id || filteredLeadsForUser[0]?.id || '';
  });

  // UI state
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState<
    'ALL' | 'UNREAD' | 'HOT' | 'DOCS_PENDING' | 'FEE_PENDING' | 'CONFIRMED'
  >('ALL');
  const [stageFilter, setStageFilter] = useState<string>('ALL');
  const [showCRMDetails, setShowCRMDetails] = useState<boolean>(true);
  const [mobileTab, setMobileTab] = useState<'chats' | 'conversation' | 'lead-details'>('conversation');
  const [showQuickChips, setShowQuickChips] = useState<boolean>(false);
  const [isMobileCompactView, setIsMobileCompactView] = useState<boolean>(true);
  const [isChatMaximized, setIsChatMaximized] = useState<boolean>(false);
  const [messageInput, setMessageInput] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isSimulateIncoming, setIsSimulateIncoming] = useState<boolean>(false);
  const [newNoteText, setNewNoteText] = useState('');
  const [isAddingNote, setIsAddingNote] = useState(false);
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [followUpDate, setFollowUpDate] = useState(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  });
  const [followUpTime, setFollowUpTime] = useState('11:30 AM');
  const [followUpType, setFollowUpType] = useState<'Call' | 'WhatsApp'>('Call');

  // Quick Reply (Canned Response) States
  const [quickReplyFilterCategory, setQuickReplyFilterCategory] = useState<'ALL' | QuickReplyCategory>('ALL');
  const [quickReplySearch, setQuickReplySearch] = useState('');
  const [isManageQuickRepliesModalOpen, setIsManageQuickRepliesModalOpen] = useState(false);
  const [isCreateQuickReplyModalOpen, setIsCreateQuickReplyModalOpen] = useState(false);
  const [editingQuickReply, setEditingQuickReply] = useState<QuickReply | null>(null);

  // New Canned Response Form State
  const [cannedTitle, setCannedTitle] = useState('');
  const [cannedShortcut, setCannedShortcut] = useState('');
  const [cannedCategory, setCannedCategory] = useState<QuickReplyCategory>('GENERAL');
  const [cannedContent, setCannedContent] = useState('');
  const [cannedTags, setCannedTags] = useState('');
  const [saveSuccessMsg, setSaveSuccessMsg] = useState('');

  // Slash Command Dropdown State
  const [slashQuery, setSlashQuery] = useState<string | null>(null);

  // WhatsApp-style delete sheet
  const [deleteTargetMsg, setDeleteTargetMsg] = useState<WhatsAppMessage | null>(null);
  const [isDeletingMsg, setIsDeletingMsg] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [dateFilteredLeads, setDateFilteredLeads] = useState(filteredLeadsForUser);
  const handleDateFilter = useCallback((leads: typeof filteredLeadsForUser) => setDateFilteredLeads(leads), []);

  // Selected lead reference
  const selectedLead = dateFilteredLeads.find((l) => l.id === activeLeadId) || dateFilteredLeads[0];

  // Auto-scroll chat to bottom when message arrives or active lead changes
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [selectedLead?.whatsappHistory?.length, activeLeadId]);

  // Lead split calculation for commissions
  const split = selectedLead
    ? calculateCommissionSplit(
        selectedLead.preferredUniversity,
        selectedLead.interestedCourse,
        selectedLead.totalFee || 175000,
        selectedLead.partnerId
      )
    : null;

  // Filter + sort conversations: newest WhatsApp activity first (like WhatsApp)
  const filteredChatLeads = useMemo(() => {
    const filtered = dateFilteredLeads.filter((lead) => {
      const matchesSearch =
        lead.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        lead.phone.includes(searchQuery) ||
        lead.studentId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        lead.interestedCourse.toLowerCase().includes(searchQuery.toLowerCase()) ||
        lead.preferredUniversity.toLowerCase().includes(searchQuery.toLowerCase());

      if (!matchesSearch) return false;

      if (stageFilter !== 'ALL' && lead.stage !== stageFilter) return false;

      if (filterCategory === 'UNREAD') {
        const lastMsg = lead.whatsappHistory?.[lead.whatsappHistory.length - 1];
        return lastMsg && lastMsg.sender === 'student';
      }
      if (filterCategory === 'HOT') {
        return lead.scoreCategory === '🔥 HOT';
      }
      if (filterCategory === 'DOCS_PENDING') {
        return (
          lead.stage === 'DOCUMENTS_PENDING' ||
          (lead.documents || []).some((d) => d.status === 'Pending Upload' || d.status === 'Pending Verification')
        );
      }
      if (filterCategory === 'FEE_PENDING') {
        return lead.stage === 'FEE_PENDING';
      }
      if (filterCategory === 'CONFIRMED') {
        return lead.stage === 'ADMISSION_CONFIRMED';
      }

      return true;
    });

    return [...filtered].sort((a, b) => {
      const ta = getLastWhatsAppTs(a.whatsappHistory) || getMsgTs({ timestamp: a.updatedAt });
      const tb = getLastWhatsAppTs(b.whatsappHistory) || getMsgTs({ timestamp: b.updatedAt });
      if (tb !== ta) return tb - ta;
      return byRecentActivity(a, b);
    });
  }, [dateFilteredLeads, searchQuery, stageFilter, filterCategory]);

  // Helper to check if a conversation needs attention (last message from student)
  const isAwaitingReply = (lead: Lead) => {
    const history = (lead.whatsappHistory || []).filter((m) => !m.deletedForMe);
    if (history.length === 0) return false;
    const last = history[history.length - 1];
    if (last.deleted) return false;
    return last.sender === 'student';
  };

  // Filter Quick Replies based on selected category & search query
  const filteredQuickReplies = quickReplies.filter((qr) => {
    const matchesCategory =
      quickReplyFilterCategory === 'ALL' || qr.category === quickReplyFilterCategory;
    const matchesSearch =
      !quickReplySearch ||
      qr.title.toLowerCase().includes(quickReplySearch.toLowerCase()) ||
      qr.shortcut.toLowerCase().includes(quickReplySearch.toLowerCase()) ||
      qr.content.toLowerCase().includes(quickReplySearch.toLowerCase()) ||
      (qr.tags && qr.tags.some((t) => t.toLowerCase().includes(quickReplySearch.toLowerCase())));
    return matchesCategory && matchesSearch;
  });

  // Dynamic variable resolution for Quick Reply templates
  const formatTemplate = (templateText: string) => {
    if (!selectedLead) return templateText;
    return templateText
      .replace(/{student_name}/g, selectedLead.studentName)
      .replace(/{student_id}/g, selectedLead.studentId)
      .replace(/{course}/g, selectedLead.interestedCourse)
      .replace(/{university}/g, selectedLead.preferredUniversity)
      .replace(/{uni_slug}/g, selectedLead.preferredUniversity.toLowerCase().replace(/[^a-z0-9]+/g, '_'))
      .replace(/{fee}/g, (selectedLead.totalFee || 0).toLocaleString('en-IN'))
      .replace(/{counsellor_name}/g, selectedLead.assignedCounsellorName || currentUser.name);
  };

  const handleInsertTemplate = (text: string) => {
    const formatted = formatTemplate(text);
    setMessageInput(formatted);
    setSlashQuery(null);
  };

  // Slash command detection when typing in messageInput
  const handleInputChange = (val: string) => {
    setMessageInput(val);
    const slashMatch = val.match(/\/([a-zA-Z0-9_-]*)$/);
    if (slashMatch) {
      setSlashQuery(slashMatch[1].toLowerCase());
    } else {
      setSlashQuery(null);
    }
  };

  // Quick matching templates for slash command autocomplete
  const slashMatchedReplies = slashQuery !== null
    ? quickReplies.filter((qr) => {
        const query = slashQuery.toLowerCase();
        return (
          qr.shortcut.toLowerCase().includes(query) ||
          qr.title.toLowerCase().includes(query)
        );
      })
    : [];

  const handleSlashSelect = (qr: QuickReply) => {
    const formatted = formatTemplate(qr.content);
    // Replace the trailing slash command with the formatted canned text
    const replaced = messageInput.replace(/\/([a-zA-Z0-9_-]*)$/, formatted);
    setMessageInput(replaced);
    setSlashQuery(null);
  };

  // Handle saving new or edited canned response
  const handleSaveCannedResponse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cannedTitle.trim() || !cannedContent.trim()) return;

    let shortcut = cannedShortcut.trim();
    if (shortcut && !shortcut.startsWith('/')) {
      shortcut = `/${shortcut}`;
    }
    if (!shortcut) {
      shortcut = `/${cannedTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 15)}`;
    }

    const tagsArray = cannedTags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    if (editingQuickReply) {
      updateQuickReply(editingQuickReply.id, {
        title: cannedTitle.trim(),
        shortcut,
        category: cannedCategory,
        content: cannedContent.trim(),
        tags: tagsArray,
      });
      setSaveSuccessMsg('Quick Reply updated successfully!');
    } else {
      addQuickReply({
        title: cannedTitle.trim(),
        shortcut,
        category: cannedCategory,
        content: cannedContent.trim(),
        tags: tagsArray,
        createdByRole: currentUser.role,
        isSystem: false,
      });
      setSaveSuccessMsg('New Quick Reply canned response saved!');
    }

    setTimeout(() => {
      setSaveSuccessMsg('');
      setIsCreateQuickReplyModalOpen(false);
      setEditingQuickReply(null);
      setCannedTitle('');
      setCannedShortcut('');
      setCannedContent('');
      setCannedTags('');
    }, 1200);
  };

  const handleOpenEditCanned = (qr: QuickReply) => {
    setEditingQuickReply(qr);
    setCannedTitle(qr.title);
    setCannedShortcut(qr.shortcut);
    setCannedCategory(qr.category);
    setCannedContent(qr.content);
    setCannedTags(qr.tags ? qr.tags.join(', ') : '');
    setIsCreateQuickReplyModalOpen(true);
  };

  const handleOpenCreateCannedWithCurrentText = () => {
    setEditingQuickReply(null);
    setCannedTitle('');
    setCannedShortcut('');
    setCannedCategory('GENERAL');
    setCannedContent(messageInput.trim());
    setCannedTags('');
    setIsCreateQuickReplyModalOpen(true);
  };

  const handleSendMessage = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!messageInput.trim() || !selectedLead) return;

    const senderRole = isSimulateIncoming ? 'student' : 'counsellor';
    sendWhatsAppMessage(selectedLead.id, messageInput.trim(), senderRole);
    setMessageInput('');
    setIsSimulateIncoming(false);
    setSlashQuery(null);
  };

  const handleLaunchWhatsAppWeb = () => {
    if (!selectedLead) return;
    const phone = selectedLead.whatsapp || selectedLead.phone;
    const digits = phone.replace(/\D/g, '');
    const cleanPhone = digits.length === 10 ? `91${digits}` : digits;
    const defaultTemplate = quickReplies[0]?.content || 'Hello {student_name}, greetings from Vidya Marg!';
    const textToSend = messageInput.trim() || formatTemplate(defaultTemplate);
    const url = `https://web.whatsapp.com/send?phone=${cleanPhone}&text=${encodeURIComponent(textToSend)}`;
    window.open(url, '_blank');

    // Also record in CRM
    if (messageInput.trim()) {
      sendWhatsAppMessage(selectedLead.id, messageInput.trim(), currentUser.role === 'B2B_PARTNER' ? 'partner' : 'counsellor');
      setMessageInput('');
    }
  };

  const handleAddNoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteText.trim() || !selectedLead) return;
    addLeadNote(selectedLead.id, newNoteText.trim());
    setNewNoteText('');
    setIsAddingNote(false);
  };

  const handleScheduleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLead) return;
    scheduleFollowUp(selectedLead.id, followUpDate, followUpTime, followUpType);
    setIsScheduleModalOpen(false);
  };

  const STAGES_LIST: { id: LeadStage; label: string; color: string }[] = [
    { id: 'NEW', label: 'New Lead', color: 'bg-blue-500/20 text-blue-300 border-blue-500/30' },
    { id: 'CONTACTED', label: 'Contacted', color: 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border-zinc-200 dark:border-zinc-800' },
    { id: 'QUALIFIED', label: 'Qualified', color: 'bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 dark:text-zinc-400 border-zinc-200 dark:border-zinc-800' },
    { id: 'INTERESTED', label: 'Interested', color: 'bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 border-zinc-200 dark:border-zinc-800' },
    { id: 'COUNSELLING', label: 'In Counselling', color: 'bg-zinc-900 dark:bg-zinc-100 text-zinc-700 dark:text-zinc-200 dark:text-zinc-300 border-zinc-200 dark:border-zinc-800' },
    { id: 'APPLICATION_STARTED', label: 'App Started', color: 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border-zinc-200 dark:border-zinc-800' },
    { id: 'DOCUMENTS_PENDING', label: 'Docs Pending', color: 'bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 dark:text-zinc-400 border-zinc-200 dark:border-zinc-800' },
    { id: 'DOCUMENT_VERIFICATION', label: 'Doc Verification', color: 'bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 dark:text-zinc-400 border-zinc-200 dark:border-zinc-800' },
    { id: 'FEE_PENDING', label: 'Fee Pending', color: 'bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 dark:text-zinc-400 border-zinc-200 dark:border-zinc-800' },
    { id: 'FEE_PAID', label: 'Fee Paid', color: 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border-zinc-200 dark:border-zinc-800' },
    { id: 'ADMISSION_CONFIRMED', label: 'Admission Confirmed', color: 'bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 border-zinc-300 dark:border-zinc-700' },
    { id: 'LOST', label: 'Lost Lead', color: 'bg-red-500/20 text-red-600 border-red-200' },
  ];

  return (
    <div className={`h-full min-h-0 flex-1 flex flex-col bg-zinc-50 dark:bg-black text-zinc-900 dark:text-zinc-50 overflow-hidden shadow-2xl transition-all ${
      isChatMaximized ? 'fixed inset-0 z-50 rounded-none' : 'h-full rounded-none sm:rounded-lg border-0 sm:border border-zinc-200 dark:border-zinc-800'
    }`}>
      {/* ========================================================= */}
      {/* TOP HEADER: UNIFIED INBOX CONTROL BAR */}
      {/* ========================================================= */}
      <div className={`bg-white dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800 px-2.5 sm:px-3.5 py-1.5 sm:py-2 items-center justify-between gap-2 sm:gap-3 shrink-0 flex-wrap ${
        (mobileTab === 'conversation' && isMobileCompactView) || isChatMaximized ? 'hidden lg:flex' : 'flex'
      }`}>
        <div className="flex items-center gap-2 sm:gap-2.5">
          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-[var(--vm-surface)] text-white flex items-center justify-center font-bold shadow-md shadow-zinc-200 dark:shadow-black/40 shrink-0">
            <MessageSquare className="w-4 h-4 fill-current" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm sm:text-base font-extrabold text-zinc-900 dark:text-zinc-50 tracking-tight flex items-center gap-1.5">
                <span>Unified WhatsApp Inbox</span>
                <span className="text-[10px] px-2 py-0.2 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 font-mono font-bold border border-zinc-200 dark:border-zinc-800">
                  Live Sync
                </span>
              </h1>
            </div>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 hidden sm:block">
              Conversations stream alongside real-time CRM stage, document checklists & instant follow-ups.
            </p>
          </div>
        </div>

        {/* Global Controls & Status */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Active WhatsApp Channel / Multi-Login Indicator */}
          {currentUser.role === 'B2B_PARTNER' ? (
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-[11px] shadow-inner">
              <span className="w-2 h-2 rounded-full bg-zinc-700 animate-pulse" />
              <span className="font-bold text-zinc-700 dark:text-zinc-200">Partner Line:</span>
              <span className="font-mono text-zinc-800 dark:text-zinc-100">{currentUser.whatsappNumber || currentUser.phone || '+91 94312 99881'}</span>
              <span className="text-[9px] px-1.5 py-0.2 rounded bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 font-bold border border-zinc-200 dark:border-zinc-800 hidden xl:inline">
                🔒 Isolated Agency WA
              </span>
            </div>
          ) : currentUser.role === 'COUNSELLOR' ? (
            <div className="flex items-center bg-zinc-50 dark:bg-black p-0.5 rounded-xl border border-zinc-200 dark:border-zinc-800 text-[11px]">
              <button
                type="button"
                onClick={() => updateUserWhatsAppConfig(currentUser.id, { whatsappSenderMode: 'CENTRAL_DESK' })}
                className={`px-2 py-1 rounded-lg font-bold transition-all flex items-center gap-1 ${
                  (currentUser.whatsappSenderMode || 'CENTRAL_DESK') === 'CENTRAL_DESK'
                    ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black shadow-sm'
                    : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50'
                }`}
                title="Use Vidya Marg Central Master WhatsApp Business QR (+91 99050 86662)"
              >
                <QrCode className="w-3 h-3" />
                <span>Central CRM QR</span>
              </button>
              <button
                type="button"
                onClick={() => updateUserWhatsAppConfig(currentUser.id, { whatsappSenderMode: 'OWN_NUMBER' })}
                className={`px-2 py-1 rounded-lg font-bold transition-all flex items-center gap-1 ${
                  currentUser.whatsappSenderMode === 'OWN_NUMBER'
                    ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black shadow-sm'
                    : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50'
                }`}
                title={`Use Personal Counselor WhatsApp Number (${currentUser.whatsappNumber || currentUser.phone || '+91 99050 86662'})`}
              >
                <Smartphone className="w-3 h-3" />
                <span>My WA</span>
              </button>
            </div>
          ) : (
            <div className="hidden xl:flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-[11px]">
              <span className="w-2 h-2 rounded-full bg-zinc-700 animate-pulse" />
              <span className="font-bold text-zinc-700 dark:text-zinc-200">Master WA:</span>
              <span className="font-mono text-zinc-700 dark:text-zinc-200">+91 99050 86662</span>
            </div>
          )}

          {/* Quick Replies Library Launcher */}
          <button
            onClick={() => setIsManageQuickRepliesModalOpen(true)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 hover:text-zinc-800 dark:hover:text-zinc-100 dark:text-zinc-100 text-xs font-bold border border-zinc-300 dark:border-zinc-700 transition-colors shadow-sm"
            title="Manage Canned Responses & Quick Replies"
          >
            <BookmarkPlus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Quick Replies ({quickReplies.length})</span>
          </button>

          {/* Device Pairing / Web status */}
          <button
            onClick={() => openWhatsAppWebModal(activeLeadId)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 text-xs font-semibold border border-zinc-300 dark:border-zinc-700 transition-colors shadow-sm"
            title="Open WhatsApp Web pairing station & settings"
          >
            <span className="w-2 h-2 rounded-full bg-zinc-700 animate-pulse" />
            <Laptop className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" />
            <span className="hidden md:inline">WhatsApp Web</span>
          </button>

          {/* Toggle CRM Details Side Drawer (Desktop) */}
          <button
            onClick={() => setShowCRMDetails(!showCRMDetails)}
            className={`hidden lg:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
              showCRMDetails
                ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 border-zinc-200 dark:border-zinc-800 shadow-sm'
                : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400 border-zinc-300 dark:border-zinc-700 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50'
            }`}
            title={showCRMDetails ? 'Hide CRM Details Panel' : 'Show CRM Details Panel'}
          >
            {showCRMDetails ? (
              <>
                <PanelRightClose className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" />
                <span>Hide CRM Lead Panel</span>
              </>
            ) : (
              <>
                <PanelRightOpen className="w-3.5 h-3.5" />
                <span>Show CRM Lead Panel</span>
              </>
            )}
          </button>

          {/* Mobile View Switcher */}
          <div className="flex lg:hidden items-center bg-zinc-50 dark:bg-black p-0.5 rounded-xl border border-zinc-200 dark:border-zinc-800 text-xs">
            <button
              onClick={() => setMobileTab('chats')}
              className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                mobileTab === 'chats' ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black' : 'text-zinc-500 dark:text-zinc-400'
              }`}
            >
              Chats ({filteredChatLeads.length})
            </button>
            <button
              onClick={() => setMobileTab('conversation')}
              className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                mobileTab === 'conversation' ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black' : 'text-zinc-500 dark:text-zinc-400'
              }`}
            >
              Chat Stream
            </button>
            <button
              onClick={() => setMobileTab('lead-details')}
              className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                mobileTab === 'lead-details' ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black' : 'text-zinc-500 dark:text-zinc-400'
              }`}
            >
              CRM Details
            </button>
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* MAIN 3-COLUMN WORKSPACE */}
      {/* ========================================================= */}
      <div className="flex-1 min-h-0 flex overflow-hidden">
        {/* ========================================================= */}
        {/* COLUMN 1: CONVERSATIONS LIST (LEFT PANEL) */}
        {/* ========================================================= */}
        <div
          className={`w-full lg:w-72 xl:w-80 border-r border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-black flex flex-col shrink-0 min-h-0 ${
            mobileTab === 'chats' ? 'flex' : 'hidden lg:flex'
          }`}
        >
          {/* Date Range Filter */}
          <div className="p-2 border-b border-zinc-200 dark:border-zinc-800">
            <DateRangeFilter leads={filteredLeadsForUser} onFilterChange={handleDateFilter} label="Date Range" />
          </div>

          {/* Search & Quick Filters */}
          <div className="p-2.5 border-b border-zinc-200 dark:border-zinc-800 space-y-2 bg-white dark:bg-zinc-950">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search by student, phone, PAT ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-50 placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:border-zinc-300 dark:border-zinc-700"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-2 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Filter Pills */}
            <div className="flex items-center gap-1 overflow-x-auto pb-0.5 scrollbar-none text-[11px]">
              {[
                { id: 'ALL', label: `All (${filteredLeadsForUser.length})` },
                { id: 'UNREAD', label: '⚠️ Needs Reply' },
                { id: 'HOT', label: '🔥 Hot Leads' },
                { id: 'DOCS_PENDING', label: '📋 Docs' },
                { id: 'FEE_PENDING', label: '💳 Fees' },
                { id: 'CONFIRMED', label: '🎉 Enrolled' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setFilterCategory(tab.id as any)}
                  className={`px-2 py-0.5 rounded-lg whitespace-nowrap font-medium transition-all ${
                    filterCategory === tab.id
                      ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800 font-bold'
                      : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-100 dark:text-zinc-100 bg-zinc-50 dark:bg-black/60 border border-zinc-200 dark:border-zinc-800'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Conversations Thread List */}
          <div className="flex-1 overflow-y-auto divide-y divide-zinc-100 dark:divide-zinc-800">
            {filteredChatLeads.length === 0 ? (
              <div className="p-8 text-center text-xs text-zinc-500 dark:text-zinc-400 space-y-2">
                <MessageSquare className="w-8 h-8 text-slate-700 mx-auto" />
                <p>No conversations found matching criteria.</p>
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setFilterCategory('ALL');
                    setStageFilter('ALL');
                  }}
                  className="text-zinc-700 dark:text-zinc-200 hover:underline text-[11px] font-semibold"
                >
                  Reset search filters
                </button>
              </div>
            ) : (
              filteredChatLeads.map((lead) => {
                const isSelected = lead.id === activeLeadId;
                const history = (lead.whatsappHistory || []).filter((m) => !m.deletedForMe);
                const lastMsg = history[history.length - 1];
                const needsReply = isAwaitingReply(lead);
                const stageObj = STAGES_LIST.find((s) => s.id === lead.stage);

                return (
                  <div
                    key={lead.id}
                    onClick={() => {
                      setActiveLeadId(lead.id);
                      setMobileTab('conversation');
                    }}
                    className={`p-3 cursor-pointer transition-all flex items-start gap-2.5 relative group ${
                      isSelected
                        ? 'bg-zinc-100 dark:bg-zinc-900 border-l-4 border-zinc-300 dark:border-zinc-700'
                        : 'hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900/40 bg-transparent'
                    }`}
                  >
                    {/* Student Initials Avatar */}
                    <div className="relative shrink-0 mt-0.5">
                      <div className="w-9 h-9 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 flex items-center justify-center font-bold text-xs shadow-inner">
                        {lead.studentName.charAt(0)}
                      </div>
                      {needsReply && (
                        <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-zinc-700 ring-2 ring-slate-900 animate-pulse" />
                      )}
                    </div>

                    {/* Content Details */}
                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-bold text-xs text-zinc-900 dark:text-zinc-50 truncate group-hover:text-zinc-800 dark:hover:text-zinc-100 dark:text-zinc-100 transition-colors">
                          {lead.studentName}
                        </span>
                        <span className="text-[10px] text-zinc-500 dark:text-zinc-400 font-mono shrink-0">
                          {formatWaListTime(lastMsg)}
                        </span>
                      </div>

                      {/* Stage Pill & Course */}
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span
                          className={`text-[9px] px-1.5 py-0.2 rounded-md font-semibold border ${
                            stageObj?.color || 'bg-zinc-100 dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400 border-zinc-300 dark:border-zinc-700'
                          }`}
                        >
                          {stageObj?.label || lead.stage}
                        </span>
                        <span className="text-[10px] text-zinc-500 dark:text-zinc-400 truncate">
                          {lead.interestedCourse.split('(')[0]}
                        </span>
                      </div>

                      {/* Latest Message Snippet */}
                      <p className="text-[11px] text-zinc-500 dark:text-zinc-400 line-clamp-1 leading-snug">
                        {lastMsg ? (
                          <>
                            <strong className={lastMsg.sender === 'student' ? 'text-zinc-700 dark:text-zinc-200' : 'text-zinc-700 dark:text-zinc-200'}>
                              {lastMsg.sender === 'student' ? `${lead.studentName.split(' ')[0]}: ` : 'You: '}
                            </strong>
                            <span>{lastMsg.deleted ? 'This message was deleted' : lastMsg.message}</span>
                          </>
                        ) : (
                          <span className="italic text-zinc-500 dark:text-zinc-400">No messages yet. Click to send welcome intro.</span>
                        )}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* ========================================================= */}
        {/* COLUMN 2: LIVE WHATSAPP CHAT STREAM (CENTER PANEL) */}
        {/* ========================================================= */}
        <div
          className={`flex-1 flex flex-col bg-zinc-50 dark:bg-black overflow-hidden ${
            mobileTab === 'conversation' ? 'flex' : 'hidden lg:flex'
          }`}
        >
          {selectedLead ? (
            <>
              {/* Chat Stream Header - 2-tier anti-collision architecture */}
              <div className="px-3 py-2 bg-white dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800 shrink-0 space-y-1.5 shadow-sm">
                {/* Tier 1: Identity & Action Controls */}
                <div className="flex items-center justify-between gap-2 min-w-0">
                  {/* Left: Avatar + Name + Student ID + Stage Pill */}
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    {/* Back to Chats button for mobile */}
                    <button
                      type="button"
                      onClick={() => setMobileTab('chats')}
                      className="lg:hidden p-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 border border-zinc-300 dark:border-zinc-700 active:scale-95 flex items-center justify-center shrink-0"
                      title="Back to Chats list"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>

                    <div className="w-8 h-8 rounded-xl bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center font-bold text-xs shrink-0 shadow-inner">
                      {selectedLead.studentName.charAt(0)}
                    </div>

                    <div className="min-w-0 flex-1 flex items-center gap-1.5 flex-wrap">
                      <h2 className="text-sm font-extrabold text-zinc-900 dark:text-zinc-50 truncate max-w-[150px] sm:max-w-[220px]">
                        {selectedLead.studentName}
                      </h2>
                      <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 border border-zinc-300 dark:border-zinc-700 shrink-0 font-semibold">
                        {selectedLead.studentId}
                      </span>
                      <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold border shrink-0 ${
                        STAGES_LIST.find((s) => s.id === selectedLead.stage)?.color || 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border-zinc-300 dark:border-zinc-700'
                      }`}>
                        {STAGES_LIST.find((s) => s.id === selectedLead.stage)?.label || selectedLead.stage}
                      </span>
                    </div>
                  </div>

                  {/* Right: Action Buttons Group (Fixed positions, clean icons, no overlap) */}
                  <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
                    {/* Call Student */}
                    <a
                      href={`tel:${selectedLead.phone}`}
                      className="p-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center transition-all active:scale-95 shrink-0"
                      title={`Call ${selectedLead.studentName} (+91 ${selectedLead.phone})`}
                    >
                      <Phone className="w-3.5 h-3.5" />
                    </a>

                    {/* Launch WhatsApp Web */}
                    <button
                      onClick={handleLaunchWhatsAppWeb}
                      className="px-2 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:text-black dark:hover:bg-white shadow-sm flex items-center gap-1 text-[11px] font-bold transition-all active:scale-95 shrink-0"
                      title="Launch chat directly in WhatsApp Web"
                    >
                      <Laptop className="w-3.5 h-3.5" />
                      <span className="hidden xl:inline">WA Web</span>
                    </button>

                    {/* Maximize / Restore Chat Screen */}
                    <button
                      onClick={() => setIsChatMaximized(!isChatMaximized)}
                      className="p-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 border border-zinc-300 dark:border-zinc-700 text-xs font-bold flex items-center justify-center transition-all active:scale-95 shrink-0"
                      title={isChatMaximized ? 'Restore Normal Layout' : 'Maximize Chat to Full Screen'}
                    >
                      {isChatMaximized ? (
                        <Minimize2 className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" />
                      ) : (
                        <Maximize2 className="w-3.5 h-3.5" />
                      )}
                    </button>

                    {/* Toggle CRM Details on desktop */}
                    <button
                      onClick={() => setShowCRMDetails(!showCRMDetails)}
                      className={`hidden lg:flex items-center gap-1 px-2 py-1.5 rounded-xl border text-[11px] font-semibold transition-all shrink-0 ${
                        showCRMDetails
                          ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 border-zinc-200 dark:border-zinc-800 shadow-sm'
                          : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border-zinc-300 dark:border-zinc-700 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50'
                      }`}
                      title={showCRMDetails ? 'Close CRM Lead Details Snapshot' : 'Open CRM Lead Details Snapshot'}
                    >
                      {showCRMDetails ? <PanelRightClose className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" /> : <PanelRightOpen className="w-3.5 h-3.5" />}
                      <span className="hidden xl:inline">{showCRMDetails ? 'Hide CRM' : 'CRM 360°'}</span>
                    </button>

                    {/* Toggle CRM Details on mobile */}
                    <button
                      onClick={() => setMobileTab('lead-details')}
                      className="lg:hidden p-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border border-zinc-300 dark:border-zinc-700 text-xs font-bold flex items-center justify-center active:scale-95 shrink-0"
                      title="View CRM Lead Details"
                    >
                      <FileText className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Tier 2: Sub-info on Left, Dedicated Stage Dropdown on Right */}
                <div className="flex items-center justify-between gap-2 pt-1 border-t border-zinc-200 dark:border-zinc-800 text-[11px]">
                  <div className="flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400 min-w-0 flex-1 truncate">
                    <span className="font-semibold text-zinc-800 dark:text-zinc-100 truncate">{selectedLead.interestedCourse}</span>
                    <span>•</span>
                    <span className="truncate">{selectedLead.preferredUniversity}</span>
                    <span className="hidden sm:inline">•</span>
                    <span className="hidden sm:inline font-mono text-zinc-700 dark:text-zinc-200 shrink-0">+91 {selectedLead.phone}</span>
                  </div>

                  {/* Stage Dropdown (Dedicated slot with fixed positioning) */}
                  <div className="flex items-center gap-1.5 bg-zinc-50 dark:bg-black px-2 py-0.5 rounded-lg border border-zinc-200 dark:border-zinc-800 shrink-0">
                    <span className="text-[10px] text-zinc-500 dark:text-zinc-400 font-bold uppercase tracking-wider">Stage:</span>
                    <select
                      value={selectedLead.stage}
                      onChange={(e) => moveLeadStage(selectedLead.id, e.target.value as LeadStage)}
                      className="bg-transparent text-xs font-bold text-zinc-800 dark:text-zinc-100 focus:outline-none cursor-pointer"
                    >
                      {STAGES_LIST.map((st) => (
                        <option key={st.id} value={st.id} className="bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50">
                          {st.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Chat Messages Stream */}
              <div className="flex-1 min-h-0 p-3 sm:p-4 overflow-y-auto space-y-3 bg-[var(--vm-surface)] scroll-smooth">
                {/* Security & Verification Banner - Sleek 1-line badge */}
                <div className="flex items-center justify-center gap-1.5 py-0.5 px-3 rounded-full bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-[10px] text-zinc-500 dark:text-zinc-400 mx-auto w-fit shadow-sm">
                  <ShieldCheck className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200 shrink-0" />
                  <span>Counselor Timeline • Verified Admission Audit</span>
                </div>

                {/* Empty State */}
                {(!selectedLead.whatsappHistory || selectedLead.whatsappHistory.length === 0) && (
                  <div className="p-8 text-center text-xs text-zinc-500 dark:text-zinc-400 space-y-2.5 my-auto">
                    <MessageSquare className="w-10 h-10 text-slate-700 mx-auto" />
                    <div className="font-semibold text-zinc-700 dark:text-zinc-200">No WhatsApp messages exchanged yet.</div>
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400 max-w-sm mx-auto">
                      Choose a template from the chips below or type a message to initiate communication.
                    </p>
                  </div>
                )}

                {/* Message Bubbles */}
                {dedupeWhatsAppHistory(selectedLead.whatsappHistory)
                  .filter((msg) => !msg.deletedForMe)
                  .map((msg) => {
                  const isStudent = msg.sender === 'student';
                  const isDeleted = !!msg.deleted;
                  const canDeleteForEveryone = !isStudent && !isDeleted;

                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isStudent ? 'items-start' : 'items-end'} group`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          if (!isDeleted) setDeleteTargetMsg(msg);
                        }}
                        className={`max-w-[85%] sm:max-w-md p-3 rounded-lg text-xs space-y-1 shadow-md leading-relaxed text-left transition-transform active:scale-[0.98] ${
                          isStudent
                            ? 'bg-white dark:bg-zinc-950 text-zinc-800 dark:text-zinc-100 rounded-bl-sm border border-zinc-200 dark:border-zinc-800'
                            : 'bg-[var(--vm-surface)] text-zinc-600 dark:text-zinc-300 rounded-br-sm border border-zinc-200 dark:border-zinc-800'
                        }`}
                        title={isDeleted ? undefined : 'Tap to delete message'}
                      >
                        <div className="flex items-center justify-between gap-3 text-[10px] opacity-70">
                          <span className="font-bold">
                            {isStudent ? selectedLead.studentName : selectedLead.assignedCounsellorName || currentUser.name}
                          </span>
                          <span className="font-mono">{formatWaBubbleTime(msg)}</span>
                        </div>

                        <div
                          className={`whitespace-pre-wrap select-text text-[11px] sm:text-xs ${
                            isDeleted ? 'italic text-zinc-500 dark:text-zinc-400' : ''
                          }`}
                        >
                          {isDeleted ? '🚫 This message was deleted' : msg.message}
                        </div>

                        {!isStudent && !isDeleted && (
                          <div className="flex justify-end items-center gap-1 text-[9px] text-zinc-700 dark:text-zinc-200/80 pt-0.5">
                            <MessageTicks status={msg.status} className="w-3 h-3" />
                          </div>
                        )}
                      </button>
                      {!isDeleted && (
                        <span className="text-[9px] text-zinc-400 dark:text-zinc-500 opacity-0 group-hover:opacity-100 mt-0.5 px-1">
                          {canDeleteForEveryone ? 'Tap for delete options' : 'Tap to delete for me'}
                        </span>
                      )}
                    </div>
                  );
                })}

                <div ref={messagesEndRef} />
              </div>

              {/* Delete message action sheet */}
              {deleteTargetMsg && selectedLead && (
                <div
                  className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-[2px] p-3"
                  onClick={() => !isDeletingMsg && setDeleteTargetMsg(null)}
                >
                  <div
                    className="w-full max-w-sm rounded-lg overflow-hidden bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 shadow-2xl"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="px-4 py-3 border-b border-zinc-200 dark:border-zinc-800">
                      <div className="text-sm font-bold text-zinc-900 dark:text-zinc-50">Delete message?</div>
                      <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1 line-clamp-2">
                        {deleteTargetMsg.message}
                      </p>
                    </div>
                    <div className="flex flex-col divide-y divide-zinc-100 dark:divide-zinc-800">
                      {deleteTargetMsg.sender !== 'student' && !deleteTargetMsg.deleted && (
                        <button
                          type="button"
                          disabled={isDeletingMsg}
                          onClick={async () => {
                            setIsDeletingMsg(true);
                            try {
                              await deleteWhatsAppMessage(selectedLead.id, deleteTargetMsg.id, 'everyone');
                              setDeleteTargetMsg(null);
                            } finally {
                              setIsDeletingMsg(false);
                            }
                          }}
                          className="w-full px-4 py-3.5 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                        >
                          {isDeletingMsg ? 'Deleting…' : 'Delete for everyone'}
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={isDeletingMsg}
                        onClick={async () => {
                          setIsDeletingMsg(true);
                          try {
                            await deleteWhatsAppMessage(selectedLead.id, deleteTargetMsg.id, 'me');
                            setDeleteTargetMsg(null);
                          } finally {
                            setIsDeletingMsg(false);
                          }
                        }}
                        className="w-full px-4 py-3.5 text-sm font-semibold text-zinc-800 dark:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 disabled:opacity-50"
                      >
                        Delete for me
                      </button>
                      <button
                        type="button"
                        disabled={isDeletingMsg}
                        onClick={() => setDeleteTargetMsg(null)}
                        className="w-full px-4 py-3.5 text-sm font-semibold text-zinc-800 dark:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 disabled:opacity-50"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Fast Canned Responses & Quick Reply Toolbar */}
              <div className="px-2.5 sm:px-3 py-1 bg-white dark:bg-zinc-950 border-t border-zinc-200 dark:border-zinc-800 space-y-1">
                <div className="flex items-center justify-between gap-1.5 text-[10px] font-bold text-zinc-500 dark:text-zinc-400">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setShowQuickChips(!showQuickChips)}
                      className="px-2 py-0.5 rounded-lg bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 border border-zinc-200 dark:border-zinc-800 text-[10px] font-bold flex items-center gap-1 transition-colors"
                      title={showQuickChips ? 'Collapse canned replies' : 'Expand canned replies bar'}
                    >
                      <Sparkles className="w-3 h-3 text-zinc-700 dark:text-zinc-200" />
                      <span>{showQuickChips ? 'Hide Quick Replies ▲' : 'Quick Replies ⚡ (' + quickReplies.length + ') ▼'}</span>
                    </button>
                    <span className="font-mono text-zinc-500 dark:text-zinc-400 hidden md:inline">(Type "/" in text box)</span>
                  </div>

                  <div className="flex items-center gap-1">
                    {messageInput.trim().length > 10 && (
                      <button
                        type="button"
                        onClick={handleOpenCreateCannedWithCurrentText}
                        className="px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-[10px] font-bold flex items-center gap-1 transition-colors"
                        title="Save typed message as quick reply"
                      >
                        <BookmarkPlus className="w-3 h-3" />
                        <span className="hidden sm:inline">Save Canned</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setEditingQuickReply(null);
                        setCannedTitle('');
                        setCannedShortcut('');
                        setCannedCategory('GENERAL');
                        setCannedContent('');
                        setCannedTags('');
                        setIsCreateQuickReplyModalOpen(true);
                      }}
                      className="px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-[10px] font-bold flex items-center gap-1 transition-colors hidden sm:flex"
                    >
                      <Plus className="w-3 h-3" />
                      <span>New</span>
                    </button>

                    {!gw.connected && (
                    <button
                      type="button"
                      onClick={() => setIsSimulateIncoming(!isSimulateIncoming)}
                      className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold transition-colors ${
                        isSimulateIncoming
                          ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black'
                          : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50'
                      }`}
                      title="Toggle simulated incoming student message"
                    >
                      {isSimulateIncoming ? '● Inbound' : '+ Inbound'}
                    </button>
                    )}
                  </div>
                </div>

                {/* Conditional Quick Reply Category and Action Chips */}
                {showQuickChips && (
                  <div className="space-y-1.5 pt-1 animate-fadeIn">
                    {/* Category Filter Chips & Mini Search */}
                    <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 scrollbar-none text-[10px]">
                      {[
                        { id: 'ALL', label: 'All Responses' },
                        { id: 'FEES_AND_EMI', label: '💳 Fees & 0% EMI' },
                        { id: 'DOCUMENTS', label: '📋 Documents' },
                        { id: 'ELIGIBILITY', label: '🎓 Eligibility & UGC' },
                        { id: 'ADMISSION_STEPS', label: '🚀 Admission Steps' },
                        { id: 'GENERAL', label: '👋 General & Followup' },
                      ].map((cat) => (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => setQuickReplyFilterCategory(cat.id as any)}
                          className={`px-2 py-0.5 rounded-lg whitespace-nowrap font-medium transition-all ${
                            quickReplyFilterCategory === cat.id
                              ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 border border-zinc-200 dark:border-zinc-800 font-bold'
                              : 'bg-zinc-50 dark:bg-black text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-100 dark:text-zinc-100 border border-zinc-200 dark:border-zinc-800'
                          }`}
                        >
                          {cat.label}
                        </button>
                      ))}

                      <div className="relative shrink-0 ml-auto hidden sm:block">
                        <input
                          type="text"
                          placeholder="Search quick replies..."
                          value={quickReplySearch}
                          onChange={(e) => setQuickReplySearch(e.target.value)}
                          className="w-36 pl-2 pr-2 py-0.5 rounded bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-[10px] text-zinc-900 dark:text-zinc-50 placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:border-zinc-200 dark:border-zinc-800"
                        />
                      </div>
                    </div>

                    {/* Quick Reply Template Action Chips */}
                    <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs scrollbar-none">
                      {filteredQuickReplies.length === 0 ? (
                        <span className="text-[11px] text-zinc-500 dark:text-zinc-400 italic py-0.5">
                          No quick replies matching category.
                        </span>
                      ) : (
                        filteredQuickReplies.map((qr) => (
                          <button
                            key={qr.id}
                            type="button"
                            onClick={() => handleInsertTemplate(qr.content)}
                            className="px-2.5 py-1 rounded-xl bg-zinc-50 dark:bg-black hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 border border-zinc-200 dark:border-zinc-800 hover:border-zinc-200 dark:border-zinc-800 text-[11px] whitespace-nowrap active:scale-95 transition-all shadow-sm flex items-center gap-1.5 shrink-0 group"
                            title={`Shortcut: ${qr.shortcut}\n${qr.content.slice(0, 100)}...`}
                          >
                            <span className="font-mono text-[9px] text-zinc-700 dark:text-zinc-200 bg-zinc-100 dark:bg-zinc-900 px-1 py-0.2 rounded border border-zinc-200 dark:border-zinc-800">
                              {qr.shortcut}
                            </span>
                            <span className="font-medium group-hover:text-zinc-700 dark:text-zinc-200">{qr.title}</span>
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Message Composer & Slash Command Overlay */}
              <div className="relative">
                {/* Slash Command Autocomplete Dropup */}
                {slashQuery !== null && slashMatchedReplies.length > 0 && (
                  <div className="absolute bottom-full left-3 right-3 mb-1 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-2xl p-2 z-30 max-h-56 overflow-y-auto space-y-1 animate-fadeIn">
                    <div className="flex items-center justify-between pb-1 border-b border-zinc-200 dark:border-zinc-800 text-[10px] font-bold text-zinc-500 dark:text-zinc-400">
                      <span className="flex items-center gap-1 text-zinc-700 dark:text-zinc-200">
                        <Sparkles className="w-3 h-3" />
                        <span>Quick Replies matching "/{slashQuery}"</span>
                      </span>
                      <span className="text-zinc-500 dark:text-zinc-400">Click or press Enter to trigger</span>
                    </div>
                    {slashMatchedReplies.map((qr) => (
                      <div
                        key={qr.id}
                        onClick={() => handleSlashSelect(qr)}
                        className="p-2 rounded-lg bg-zinc-50 dark:bg-black hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 hover:border-zinc-200 dark:border-zinc-800 border border-transparent cursor-pointer transition-all flex items-start justify-between gap-2 text-xs group"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-[10px] font-bold text-zinc-700 dark:text-zinc-200 bg-zinc-900/10 px-1.5 py-0.2 rounded">
                              {qr.shortcut}
                            </span>
                            <span className="font-bold text-zinc-900 dark:text-zinc-50 group-hover:text-zinc-700 dark:text-zinc-200 truncate">
                              {qr.title}
                            </span>
                          </div>
                          <div className="text-[10px] text-zinc-500 dark:text-zinc-400 line-clamp-1 mt-0.5">
                            {formatTemplate(qr.content)}
                          </div>
                        </div>
                        <span className="text-[9px] text-zinc-500 dark:text-zinc-400 group-hover:text-zinc-700 dark:text-zinc-200 uppercase font-mono shrink-0">
                          Insert ↵
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                <form
                  onSubmit={handleSendMessage}
                  className="p-2 sm:p-2.5 bg-white dark:bg-zinc-950 border-t border-zinc-200 dark:border-zinc-800 flex items-center gap-2"
                >
                  <div className="flex-1 relative">
                    <textarea
                      rows={1}
                      placeholder={
                        isSimulateIncoming
                          ? `Type simulated inbound message from ${selectedLead.studentName}...`
                          : `Type WhatsApp reply to ${selectedLead.studentName.split(' ')[0]}... (Type "/" for quick replies)`
                      }
                      value={messageInput}
                      onChange={(e) => handleInputChange(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          if (slashQuery !== null && slashMatchedReplies.length > 0) {
                            e.preventDefault();
                            handleSlashSelect(slashMatchedReplies[0]);
                          } else {
                            e.preventDefault();
                            handleSendMessage();
                          }
                        }
                      }}
                      className={`w-full px-3 py-2 rounded-xl border text-xs focus:outline-none resize-none min-h-[38px] max-h-24 ${
                        isSimulateIncoming
                          ? 'bg-zinc-50 dark:bg-black border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-100 placeholder-zinc-400'
                          : 'bg-zinc-50 dark:bg-black border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-zinc-50 placeholder-zinc-400 dark:placeholder-zinc-500 focus:border-blue-500'
                      }`}
                    />
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={handleLaunchWhatsAppWeb}
                      className="p-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 hover:text-zinc-700 dark:text-zinc-200 text-xs font-semibold flex items-center justify-center border border-zinc-300 dark:border-zinc-700 transition-colors"
                      title="Launch directly in Web.WhatsApp.com"
                    >
                      <Laptop className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />
                    </button>

                    <button
                      type="submit"
                      disabled={!messageInput.trim()}
                      className={`px-3.5 py-2 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all active:scale-95 shadow-md ${
                        !messageInput.trim()
                          ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400 cursor-not-allowed'
                          : isSimulateIncoming
                          ? 'bg-zinc-900 hover:bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black shadow-zinc-200 dark:shadow-black/40'
                          : 'bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:text-black dark:hover:bg-white shadow-zinc-200 dark:shadow-black/40'
                      }`}
                      title="Send message and record in CRM timeline"
                    >
                      <Send className="w-3.5 h-3.5 fill-current" />
                      <span>{isSimulateIncoming ? 'Inbound' : 'Send'}</span>
                    </button>
                  </div>
                </form>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-zinc-500 dark:text-zinc-400 text-xs">
              Select a lead from the conversation list to start chatting.
            </div>
          )}
        </div>

        {/* ========================================================= */}
        {/* COLUMN 3: CRM LEAD DETAILS & QUICK ACTIONS (RIGHT PANEL) */}
        {/* ========================================================= */}
        {selectedLead && (
          <div
            className={`w-full lg:w-72 xl:w-80 border-l border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 flex flex-col shrink-0 overflow-y-auto min-h-0 ${
              mobileTab === 'lead-details' ? 'flex' : showCRMDetails ? 'hidden lg:flex' : 'hidden'
            }`}
          >
            {/* Lead Details Header */}
            <div className="p-3.5 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between bg-white dark:bg-zinc-950">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setMobileTab('conversation')}
                  className="lg:hidden px-2 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 border border-zinc-300 dark:border-zinc-700 text-xs font-bold flex items-center gap-1 active:scale-95"
                  title="Back to conversation"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Chat</span>
                </button>
                <User className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />
                <h3 className="font-extrabold text-xs text-zinc-900 dark:text-zinc-50 uppercase tracking-wider">
                  CRM Lead 360° Snapshot
                </h3>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setSelectedLeadId(selectedLead.id)}
                  className="text-[11px] text-zinc-700 dark:text-zinc-200 hover:text-zinc-800 dark:hover:text-zinc-100 dark:text-zinc-100 font-bold flex items-center gap-0.5"
                  title="Open complete 360° profile dialog"
                >
                  <span>Full Profile</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>

                <button
                  onClick={() => setShowCRMDetails(false)}
                  className="hidden lg:block p-1 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 rounded-lg"
                  title="Close lead details panel"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="p-3.5 space-y-3.5 flex-1">
              {/* 1. Admission Status Card */}
              <div className="p-3 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase">Admission Stage</span>
                  <span className="text-xs font-mono font-bold text-zinc-700 dark:text-zinc-200">
                    Score: {selectedLead.leadScore}/100 {selectedLead.scoreCategory}
                  </span>
                </div>

                <div className="p-2 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
                  <span className="font-bold text-xs text-zinc-800 dark:text-zinc-100">
                    {selectedLead.stage.replace(/_/g, ' ')}
                  </span>
                  <button
                    onClick={() => {
                      const nextStage: LeadStage =
                        selectedLead.stage === 'NEW'
                          ? 'CONTACTED'
                          : selectedLead.stage === 'CONTACTED'
                          ? 'INTERESTED'
                          : selectedLead.stage === 'INTERESTED'
                          ? 'COUNSELLING'
                          : selectedLead.stage === 'COUNSELLING'
                          ? 'DOCUMENTS_PENDING'
                          : selectedLead.stage === 'DOCUMENTS_PENDING'
                          ? 'FEE_PENDING'
                          : 'ADMISSION_CONFIRMED';
                      moveLeadStage(selectedLead.id, nextStage);
                    }}
                    className="px-2 py-0.5 rounded-lg bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 text-[10px] font-bold hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center gap-1"
                  >
                    <span>Advance Stage</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>

              {/* 2. Academic Program & Fees */}
              <div className="p-3 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 space-y-2 text-xs">
                <div className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase flex items-center gap-1.5">
                  <GraduationCap className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" />
                  <span>Program & Financials</span>
                </div>

                <div className="space-y-1.5 pt-1">
                  <div className="flex justify-between">
                    <span className="text-zinc-500 dark:text-zinc-400 text-[11px]">University:</span>
                    <span className="font-semibold text-zinc-800 dark:text-zinc-100 text-right">{selectedLead.preferredUniversity}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-500 dark:text-zinc-400 text-[11px]">Course:</span>
                    <span className="font-semibold text-zinc-800 dark:text-zinc-100 text-right">{selectedLead.interestedCourse}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-500 dark:text-zinc-400 text-[11px]">Study Mode:</span>
                    <span className="font-semibold text-zinc-700 dark:text-zinc-200">{selectedLead.mode || 'Online'}</span>
                  </div>
                  <div className="flex justify-between pt-1 border-t border-zinc-200 dark:border-zinc-800">
                    <span className="text-zinc-500 dark:text-zinc-400 text-[11px]">Total Fee:</span>
                    <span className="font-bold text-zinc-900 dark:text-zinc-50 font-mono text-sm">
                      ₹{(selectedLead.totalFee || 0).toLocaleString('en-IN')}
                    </span>
                  </div>
                  {split && (
                    <div className="flex justify-between pt-1 text-[11px] text-zinc-700 dark:text-zinc-200">
                      <span>P-Share Expected:</span>
                      <span className="font-mono font-bold">
                        ₹{(split.partnerPShareAmount || 0).toLocaleString('en-IN')} ({split.partnerPShareValue}%)
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* 3. Next Follow-Up Schedule */}
              <div className="p-3 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-zinc-600 dark:text-zinc-300" />
                    <span>Next Follow-Up</span>
                  </div>
                  <button
                    onClick={() => setIsScheduleModalOpen(!isScheduleModalOpen)}
                    className="text-[10px] text-zinc-600 dark:text-zinc-300 hover:text-zinc-700 dark:text-zinc-200 font-bold"
                  >
                    {isScheduleModalOpen ? 'Cancel' : '+ Reschedule'}
                  </button>
                </div>

                {isScheduleModalOpen ? (
                  <form onSubmit={handleScheduleSubmit} className="space-y-2 pt-1 animate-fadeIn">
                    <div className="grid grid-cols-2 gap-1.5">
                      <input
                        type="date"
                        value={followUpDate}
                        onChange={(e) => setFollowUpDate(e.target.value)}
                        className="px-2 py-1 rounded bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 text-xs text-zinc-900 dark:text-zinc-50"
                      />
                      <input
                        type="text"
                        value={followUpTime}
                        onChange={(e) => setFollowUpTime(e.target.value)}
                        placeholder="11:30 AM"
                        className="px-2 py-1 rounded bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 text-xs text-zinc-900 dark:text-zinc-50"
                      />
                    </div>
                    <div className="flex gap-2">
                      <select
                        value={followUpType}
                        onChange={(e) => setFollowUpType(e.target.value as any)}
                        className="flex-1 px-2 py-1 rounded bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 text-xs text-zinc-900 dark:text-zinc-50"
                      >
                        <option value="Call">Call</option>
                        <option value="WhatsApp">WhatsApp</option>
                      </select>
                      <button
                        type="submit"
                        className="px-3 py-1 bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black font-bold text-xs rounded"
                      >
                        Save
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="p-2 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5 text-zinc-700 dark:text-zinc-200">
                      <Clock className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400" />
                      <span>
                        {selectedLead.nextFollowUpDate || 'Today'} at {selectedLead.nextFollowUpTime || '11:30 AM'}
                      </span>
                    </div>
                    <span className="px-1.5 py-0.2 rounded bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 text-[10px] font-bold">
                      {selectedLead.nextFollowUpType || 'Call'}
                    </span>
                  </div>
                )}
              </div>

              {/* 4. Document Checklist Quick Verification */}
              <div className="p-3 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 space-y-2 text-xs">
                <div className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <FileCheck2 className="w-3.5 h-3.5 text-zinc-600 dark:text-zinc-300 dark:text-zinc-400" />
                    <span>Documents Checklist</span>
                  </div>
                  <span className="text-[10px] text-zinc-600 dark:text-zinc-300 dark:text-zinc-400 font-mono">
                    {(selectedLead.documents || []).filter((d) => d.status === 'Verified').length}/{(selectedLead.documents || []).length} verified
                  </span>
                </div>

                <div className="space-y-1.5 pt-1">
                  {selectedLead.documents.length === 0 ? (
                    <div className="text-[11px] text-zinc-500 dark:text-zinc-400 italic">No documents uploaded yet.</div>
                  ) : (
                    selectedLead.documents.map((doc) => {
                      const isVerified = doc.status === 'Verified';

                      return (
                        <div
                          key={doc.id}
                          className="p-1.5 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 flex items-center justify-between text-[11px]"
                        >
                          <span className="text-zinc-700 dark:text-zinc-200 font-medium truncate max-w-[140px]">{doc.docType}</span>
                          <button
                            onClick={() =>
                              updateDocumentStatus(
                                selectedLead.id,
                                doc.id,
                                isVerified ? 'Uploaded' : 'Verified',
                                'Updated from Unified Inbox'
                              )
                            }
                            className={`px-2 py-0.5 rounded text-[10px] font-bold transition-all ${
                              isVerified
                                ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800'
                                : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50'
                            }`}
                          >
                            {isVerified ? '✓ Verified' : 'Mark Verified'}
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* 5. Internal Private Counselor Notes */}
              <div className="p-3 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <div className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" />
                    <span>Internal Notes</span>
                  </div>
                  <button
                    onClick={() => setIsAddingNote(!isAddingNote)}
                    className="text-[10px] text-zinc-700 dark:text-zinc-200 hover:text-zinc-800 dark:hover:text-zinc-100 dark:text-zinc-100 font-bold"
                  >
                    {isAddingNote ? 'Cancel' : '+ Add Note'}
                  </button>
                </div>

                {isAddingNote && (
                  <form onSubmit={handleAddNoteSubmit} className="space-y-1.5 pt-1 animate-fadeIn">
                    <textarea
                      rows={2}
                      value={newNoteText}
                      onChange={(e) => setNewNoteText(e.target.value)}
                      placeholder="Enter counselor observation..."
                      className="w-full p-2 rounded bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 text-xs text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-blue-500"
                    />
                    <button
                      type="submit"
                      className="w-full py-1 bg-zinc-900 hover:bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black font-bold text-xs rounded"
                    >
                      Save Private Note
                    </button>
                  </form>
                )}

                <div className="space-y-1.5 max-h-32 overflow-y-auto">
                  {selectedLead.notes.length === 0 ? (
                    <div className="text-[11px] text-zinc-500 dark:text-zinc-400 italic">No notes recorded yet.</div>
                  ) : (
                    selectedLead.notes.map((note, idx) => (
                      <div
                        key={idx}
                        className="p-1.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-[11px] text-zinc-700 dark:text-zinc-200 leading-snug"
                      >
                        {note}
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ========================================================= */}
      {/* MODAL 1: CREATE / EDIT QUICK REPLY CANNED RESPONSE */}
      {/* ========================================================= */}
      {isCreateQuickReplyModalOpen && (
        <div
          onClick={() => setIsCreateQuickReplyModalOpen(false)}
          className="fixed inset-0 z-50 bg-zinc-50 dark:bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-fadeIn"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-2xl p-4 sm:p-6 space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between pb-3 border-b border-zinc-200 dark:border-zinc-800">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center font-bold">
                  <BookmarkPlus className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-zinc-900 dark:text-zinc-50">
                    {editingQuickReply ? 'Edit Canned Quick Reply' : 'Create New Canned Response'}
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    Save reusable WhatsApp responses for common student inquiries with dynamic variables.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsCreateQuickReplyModalOpen(false)}
                className="p-1.5 rounded-lg text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {saveSuccessMsg && (
              <div className="p-3 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-200 text-xs font-bold flex items-center gap-2 animate-fadeIn">
                <CheckCircle2 className="w-4 h-4" />
                <span>{saveSuccessMsg}</span>
              </div>
            )}

            <form onSubmit={handleSaveCannedResponse} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block mb-1">
                    Response Title *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Merit Scholarship 25% Off"
                    value={cannedTitle}
                    onChange={(e) => setCannedTitle(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-300 dark:border-zinc-700 text-xs text-zinc-900 dark:text-zinc-50 placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block mb-1">
                    Shortcut Code (Type "/" in chat to trigger)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-2 text-xs font-mono text-zinc-700 dark:text-zinc-200 font-bold">/</span>
                    <input
                      type="text"
                      placeholder="e.g. scholarship (auto adds /)"
                      value={cannedShortcut.replace(/^\//, '')}
                      onChange={(e) => setCannedShortcut(`/${e.target.value.replace(/^\//, '')}`)}
                      className="w-full pl-6 pr-3 py-2 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-300 dark:border-zinc-700 text-xs text-zinc-900 dark:text-zinc-50 font-mono placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block mb-1">
                    Category *
                  </label>
                  <select
                    value={cannedCategory}
                    onChange={(e) => setCannedCategory(e.target.value as QuickReplyCategory)}
                    className="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-300 dark:border-zinc-700 text-xs text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-blue-500"
                  >
                    <option value="GENERAL">General & Intro</option>
                    <option value="FEES_AND_EMI">Fees & 0% EMI</option>
                    <option value="DOCUMENTS">Documents Required</option>
                    <option value="ELIGIBILITY">Eligibility & Accreditations</option>
                    <option value="ADMISSION_STEPS">Admission Steps</option>
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block mb-1">
                    Search Tags (comma-separated)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. fee, discount, emi, deadline"
                    value={cannedTags}
                    onChange={(e) => setCannedTags(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-300 dark:border-zinc-700 text-xs text-zinc-900 dark:text-zinc-50 placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Click-to-Insert Dynamic Variable Chips */}
              <div className="space-y-1">
                <div className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase flex items-center justify-between">
                  <span>Dynamic Variables (Click to insert):</span>
                  <span className="text-[10px] text-zinc-700 dark:text-zinc-200 font-normal">Auto-replaces with student details</span>
                </div>
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {[
                    { tag: '{student_name}', label: '👤 Student Name' },
                    { tag: '{course}', label: '🎓 Course' },
                    { tag: '{university}', label: '🏛️ University' },
                    { tag: '{fee}', label: '💳 Total Fee' },
                    { tag: '{student_id}', label: '🔢 Student ID' },
                    { tag: '{counsellor_name}', label: '🧑‍💼 Counselor Name' },
                  ].map((v) => (
                    <button
                      key={v.tag}
                      type="button"
                      onClick={() => setCannedContent((prev) => `${prev} ${v.tag}`)}
                      className="px-2 py-1 rounded-lg bg-zinc-50 dark:bg-black hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 hover:text-zinc-800 dark:hover:text-zinc-100 dark:text-zinc-100 border border-zinc-200 dark:border-zinc-800 hover:border-zinc-200 dark:border-zinc-800 text-[10px] font-mono transition-colors"
                      title={`Insert ${v.tag}`}
                    >
                      {v.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Content Textarea */}
              <div>
                <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block mb-1">
                  Message Content *
                </label>
                <textarea
                  rows={5}
                  required
                  placeholder="Type message text. Use variables like {student_name}, {course}, {university}, {fee}..."
                  value={cannedContent}
                  onChange={(e) => setCannedContent(e.target.value)}
                  className="w-full p-3 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-300 dark:border-zinc-700 text-xs text-zinc-900 dark:text-zinc-50 placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:border-blue-500 resize-none font-sans leading-relaxed"
                />
              </div>

              {/* Live Preview with Active Student */}
              {selectedLead && cannedContent.trim() && (
                <div className="p-3 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 space-y-1 text-xs">
                  <div className="flex items-center justify-between text-[10px] font-bold text-zinc-700 dark:text-zinc-200">
                    <span className="flex items-center gap-1">
                      <Sparkles className="w-3 h-3" />
                      <span>Live Preview for {selectedLead.studentName} ({selectedLead.interestedCourse}):</span>
                    </span>
                    <span className="font-mono text-zinc-500 dark:text-zinc-400">Auto-Resolved</span>
                  </div>
                  <div className="whitespace-pre-wrap text-[11px] text-zinc-700 dark:text-zinc-200 leading-relaxed font-sans p-2 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
                    {formatTemplate(cannedContent)}
                  </div>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-zinc-200 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => setIsCreateQuickReplyModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 text-xs font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[var(--vm-surface)] hover:from-zinc-800 hover:to-zinc-700 text-white font-extrabold text-xs shadow-lg shadow-zinc-200 dark:shadow-black/40 transition-all active:scale-95"
                >
                  {editingQuickReply ? 'Update Quick Reply' : 'Save Canned Response'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL 2: FULL QUICK REPLIES CANNED RESPONSES LIBRARY */}
      {/* ========================================================= */}
      {isManageQuickRepliesModalOpen && (
        <div
          onClick={() => setIsManageQuickRepliesModalOpen(false)}
          className="fixed inset-0 z-50 bg-zinc-50 dark:bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-fadeIn"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-2xl p-4 sm:p-6 space-y-4 max-h-[90vh] flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-zinc-200 dark:border-zinc-800 shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center font-bold">
                  <BookmarkPlus className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
                    <span>Canned Responses & Quick Replies Library</span>
                    <span className="text-[10px] px-2 py-0.2 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 font-mono font-bold">
                      {quickReplies.length} Available
                    </span>
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    Counsellor canned templates for instant WhatsApp responses. Trigger via shortcut slash commands.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setEditingQuickReply(null);
                    setCannedTitle('');
                    setCannedShortcut('');
                    setCannedCategory('GENERAL');
                    setCannedContent('');
                    setCannedTags('');
                    setIsCreateQuickReplyModalOpen(true);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-[var(--vm-surface)] text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-zinc-200 dark:shadow-black/40 transition-all active:scale-95"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>+ New Response</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsManageQuickRepliesModalOpen(false)}
                  className="p-1.5 rounded-lg text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Filter & Search Bar */}
            <div className="flex flex-col sm:flex-row gap-2.5 shrink-0">
              <div className="relative flex-1">
                <Search className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Search by title, shortcut (/emi, /docs), or keyword..."
                  value={quickReplySearch}
                  onChange={(e) => setQuickReplySearch(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-50 placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:border-blue-500/50"
                />
              </div>

              <div className="flex items-center gap-1 overflow-x-auto pb-0.5 scrollbar-none text-[11px]">
                {[
                  { id: 'ALL', label: 'All' },
                  { id: 'FEES_AND_EMI', label: 'Fees & EMI' },
                  { id: 'DOCUMENTS', label: 'Docs' },
                  { id: 'ELIGIBILITY', label: 'Eligibility' },
                  { id: 'ADMISSION_STEPS', label: 'Steps' },
                  { id: 'GENERAL', label: 'General' },
                ].map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setQuickReplyFilterCategory(c.id as any)}
                    className={`px-2.5 py-1 rounded-lg font-bold transition-all whitespace-nowrap ${
                      quickReplyFilterCategory === c.id
                        ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black'
                        : 'bg-zinc-50 dark:bg-black text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 border border-zinc-200 dark:border-zinc-800'
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Canned Responses Cards Grid */}
            <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
              {filteredQuickReplies.length === 0 ? (
                <div className="p-8 text-center text-xs text-zinc-500 dark:text-zinc-400 space-y-2">
                  <BookmarkPlus className="w-8 h-8 text-slate-700 mx-auto" />
                  <p>No canned responses match current filter.</p>
                </div>
              ) : (
                filteredQuickReplies.map((qr) => (
                  <div
                    key={qr.id}
                    className="p-3.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:border-zinc-700 transition-all space-y-2 group"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-mono text-[10px] font-bold text-zinc-700 dark:text-zinc-200 bg-zinc-100 dark:bg-zinc-900 px-2 py-0.5 rounded border border-zinc-200 dark:border-zinc-800">
                            {qr.shortcut}
                          </span>
                          <span className="font-bold text-sm text-zinc-900 dark:text-zinc-50">{qr.title}</span>
                          <span className="text-[9px] px-2 py-0.2 rounded-full bg-white dark:bg-zinc-950 text-zinc-500 dark:text-zinc-400 font-mono border border-zinc-200 dark:border-zinc-800 uppercase">
                            {qr.category.replace(/_/g, ' ')}
                          </span>
                          {qr.isSystem && (
                            <span className="text-[9px] px-1.5 py-0.2 rounded bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-800">
                              System
                            </span>
                          )}
                        </div>

                        {qr.tags && qr.tags.length > 0 && (
                          <div className="flex items-center gap-1 mt-1 text-[10px] text-zinc-500 dark:text-zinc-400 flex-wrap">
                            <Tag className="w-2.5 h-2.5" />
                            {qr.tags.map((t, idx) => (
                              <span key={idx} className="bg-white dark:bg-zinc-950 px-1 py-0.2 rounded text-zinc-500 dark:text-zinc-400">
                                #{t}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Action Buttons */}
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            handleInsertTemplate(qr.content);
                            setIsManageQuickRepliesModalOpen(false);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:text-black dark:hover:bg-white font-bold text-xs flex items-center gap-1 shadow-sm transition-all active:scale-95"
                          title="Insert this canned response into the chat composer"
                        >
                          <Send className="w-3 h-3 fill-current" />
                          <span>Insert</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(formatTemplate(qr.content));
                            alert('Copied formatted response to clipboard!');
                          }}
                          className="p-1 rounded-lg bg-zinc-100 dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 transition-colors"
                          title="Copy formatted text"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleOpenEditCanned(qr)}
                          className="p-1 rounded-lg bg-zinc-100 dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400 hover:text-zinc-700 dark:text-zinc-200 transition-colors"
                          title="Edit response"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>

                        {!qr.isSystem && (
                          <button
                            type="button"
                            onClick={() => {
                              if (confirm(`Delete quick reply "${qr.title}"?`)) {
                                deleteQuickReply(qr.id);
                              }
                            }}
                            className="p-1 rounded-lg bg-zinc-100 dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400 hover:text-red-600 transition-colors"
                            title="Delete response"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Content Preview */}
                    <div className="p-2.5 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-700 dark:text-zinc-200 font-sans whitespace-pre-wrap leading-relaxed max-h-36 overflow-y-auto">
                      {formatTemplate(qr.content)}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
