'use client';

import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { api } from '../services/api';
import { useServerSync } from './useServerSync';
import {
  User,
  Role,
  Lead,
  LeadStage,
  University,
  Course,
  B2BPartner,
  CommissionTransaction,
  CommissionRule,
  NotificationItem,
  SourceROI,
  StudentDocument,
  PaymentRecord,
  CallLog,
  WhatsAppMessage,
  ImportModuleType,
  QuickReply,
  WhatsAppSenderMode,
  CenterBranch,
} from '../types/crm';
import {
  INITIAL_USERS,
  INITIAL_UNIVERSITIES,
  INITIAL_COURSES,
  INITIAL_PARTNERS,
  INITIAL_CENTERS,
  INITIAL_COMMISSION_RULES,
  INITIAL_LEADS,
  INITIAL_COMMISSIONS,
  INITIAL_SOURCE_ROI,
  INITIAL_NOTIFICATIONS,
  INITIAL_QUICK_REPLIES,
} from '../data/mockData';
import {
  generateStudentId,
  standardizeStudentId,
  normalizePartnerId,
  normalizeCenterId,
} from '../utils/studentIdGenerator';
import { byRecentActivity } from '../utils/leadSort';
import { normalizeLead, normalizeLeads } from '../utils/normalizeLead';
import { whatsappGateway } from '../services/whatsappGateway';

interface CommissionSplitResult {
  universityShareAmount: number;
  partnerPShareAmount: number;
  vidyaMargMarginAmount: number;
  universityShareType: 'PERCENTAGE' | 'FIXED';
  universityShareValue: number;
  partnerPShareType: 'PERCENTAGE' | 'FIXED';
  partnerPShareValue: number;
}

interface CRMContextType {
  currentUser: User;
  users: User[];
  leads: Lead[];
  filteredLeadsForUser: Lead[];
  universities: University[];
  courses: Course[];
  partners: B2BPartner[];
  commissions: CommissionTransaction[];
  filteredCommissionsForUser: CommissionTransaction[];
  commissionRules: CommissionRule[];
  notifications: NotificationItem[];
  sourceROI: SourceROI[];
  activeView: string;
  setActiveView: (view: string) => void;
  selectedLeadId: string | null;
  setSelectedLeadId: (id: string | null) => void;
  globalSearchQuery: string;
  setGlobalSearchQuery: (q: string) => void;
  isSearchModalOpen: boolean;
  setIsSearchModalOpen: (open: boolean) => void;
  isMilesWebModalOpen: boolean;
  setIsMilesWebModalOpen: (open: boolean) => void;
  isSubmitLeadModalOpen: boolean;
  setIsSubmitLeadModalOpen: (open: boolean) => void;
  isMobileMenuOpen: boolean;
  setIsMobileMenuOpen: (open: boolean) => void;
  isImportExportModalOpen: boolean;
  setIsImportExportModalOpen: (open: boolean) => void;
  importExportInitialModule: ImportModuleType;
  setImportExportInitialModule: (module: ImportModuleType) => void;
  importExportDefaultTab: 'import' | 'export' | 'templates';
  setImportExportDefaultTab: (tab: 'import' | 'export' | 'templates') => void;
  openImportExportModal: (module?: ImportModuleType, tab?: 'import' | 'export' | 'templates') => void;
  isWhatsAppWebModalOpen: boolean;
  setIsWhatsAppWebModalOpen: (open: boolean) => void;
  whatsAppWebStudentId: string | null;
  setWhatsAppWebStudentId: (id: string | null) => void;
  whatsAppWebPrefillText: string;
  setWhatsAppWebPrefillText: (text: string) => void;
  openWhatsAppWebModal: (studentId?: string, prefillText?: string) => void;
  appendWhatsAppMessage: (leadId: string, msg: WhatsAppMessage) => void;
  removeOptimisticWhatsAppMessages: (phone: string) => void;
  deleteWhatsAppMessage: (
    leadId: string,
    messageId: string,
    scope: 'everyone' | 'me'
  ) => Promise<void>;

  // Quick Replies (Canned Responses)
  quickReplies: QuickReply[];
  addQuickReply: (qr: Omit<QuickReply, 'id'>) => string;
  updateQuickReply: (id: string, updated: Partial<QuickReply>) => void;
  deleteQuickReply: (id: string) => void;

  // Multi-Login & Multi-Device WhatsApp Config
  updateUserWhatsAppConfig: (userId: string, config: { whatsappSenderMode?: WhatsAppSenderMode; whatsappNumber?: string; whatsappDeviceName?: string; whatsappQrLinked?: boolean }) => void;

  // Actions
  updateLead: (leadId: string, updatedFields: Partial<Lead>) => void;
  /** Permanently remove one student by exact lead.id only (never by name/phone). Admin only. */
  deleteLead: (leadId: string) => boolean;
  openWhatsAppWebDesk: (studentId?: string, prefillText?: string) => void;
  moveLeadStage: (leadId: string, newStage: LeadStage) => void;
  submitB2BLead: (data: Partial<Lead> & { studentName: string; phone: string; email: string; interestedCourse: string; preferredUniversity: string }) => string;
  submitWebsiteLead: (data: Partial<Lead> & { studentName: string; phone: string; email: string; interestedCourse: string; preferredUniversity: string }) => string;
  addLeadNote: (leadId: string, note: string) => void;
  addCallLog: (leadId: string, log: Omit<CallLog, 'id' | 'timestamp' | 'counsellor'>) => void;
  sendWhatsAppMessage: (
    leadId: string,
    message: string,
    sender?: 'counsellor' | 'student' | 'partner',
    senderChannel?: 'CENTRAL_OFFICIAL_DESK' | 'COUNSELLOR_DIRECT' | 'PARTNER_OWN_WHATSAPP',
    senderNumber?: string
  ) => void;
  scheduleFollowUp: (leadId: string, date: string, time: string, type: string) => void;
  updateDocumentStatus: (leadId: string, docId: string, status: 'Uploaded' | 'Verified' | 'Rejected', remarks?: string) => void;
  addStudentDocument: (leadId: string, doc: Omit<StudentDocument, 'id' | 'studentId'>) => void;
  addPaymentRecord: (leadId: string, payment: Omit<PaymentRecord, 'id' | 'studentId' | 'leadId'>) => void;
  updateCommissionStatus: (commissionId: string, status: CommissionTransaction['status'], payoutRef?: string) => void;
  addCommissionRule: (rule: Omit<CommissionRule, 'id'>) => void;
  updateCommissionRule: (ruleId: string, updated: Partial<CommissionRule>) => void;
  deleteCommissionRule: (ruleId: string) => void;
  calculateCommissionSplit: (universityName: string, courseTitle: string, totalFee: number, partnerId?: string) => CommissionSplitResult;
  addB2BPartner: (partnerData: Omit<B2BPartner, 'id' | 'totalLeadsCount' | 'applicationsCount' | 'admissionsCount' | 'totalCommissionEarned' | 'commissionPaid' | 'commissionPending' | 'joiningDate'>) => string;
  updateB2BPartner: (partnerId: string, updated: Partial<B2BPartner>) => void;
  togglePartnerStatus: (partnerId: string) => void;
  addUniversity: (uni: Omit<University, 'id' | 'totalCoursesCount'>) => void;
  updateUniversity: (uniId: string, updated: Partial<University>) => void;
  deleteUniversity: (uniId: string) => void;
  toggleFavoriteUniversity: (uniId: string) => void;
  addCourse: (course: Omit<Course, 'id' | 'feeHistory'>) => void;
  updateCourse: (courseId: string, updated: Partial<Course>) => void;
  deleteCourse: (courseId: string) => void;
  importBatchData: (module: ImportModuleType, records: any[], updateExisting: boolean) => { success: number; updated: number; skipped: number; errors: string[] };
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  toggleNotificationRead: (id: string) => void;
  deleteNotification: (id: string) => void;
  clearNotifications: () => void;
  addNotification: (notif: Omit<NotificationItem, 'id' | 'time'> & { id?: string; time?: string }) => void;
  centers: CenterBranch[];
  currentCenter: CenterBranch;
  setCurrentCenter: (center: CenterBranch) => void;
  addCenter: (centerData: Partial<CenterBranch> & { name: string; city: string; state: string }) => CenterBranch;
  updateCenter: (code: string, updated: Partial<CenterBranch>) => void;
  deleteCenter: (code: string) => void;
  toggleCenterStatus: (code: string) => void;
  addUser: (userData: Partial<User> & { name: string; email: string; role: Role; password: string }) => Promise<User | null>;
  updateUser: (userId: string, updated: Partial<User>) => Promise<void>;
  deleteUser: (userId: string) => Promise<void>;
  toggleUserStatus: (userId: string) => Promise<void>;
  isLoggedOut: boolean;
  authStatus: 'loading' | 'in' | 'out';
  isHydrated: boolean;
  syncError: string | null;
  syncNow: () => Promise<void>;
  logout: () => Promise<void>;
  login: (email: string, password: string) => Promise<string | null>;
  changePassword: (current: string, next: string) => Promise<string | null>;
  resetUserPassword: (userId: string, password: string) => Promise<string | null>;
  isUserAccountModalOpen: boolean;
  setIsUserAccountModalOpen: (open: boolean) => void;
}

const GUEST_USER: User = { id: '', name: 'Guest', email: '', role: 'COUNSELLOR', status: 'Inactive' };

const normalizeUser = (u: User): User => ({
  ...u,
  partnerId: u.partnerId ? normalizePartnerId(u.partnerId) : undefined,
});

const CRMContext = createContext<CRMContextType | undefined>(undefined);

export const CRMProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [users, setUsers] = useState<User[]>([]);

  const [currentUser, setCurrentUser] = useState<User>(GUEST_USER);

  const [authStatus, setAuthStatus] = useState<'loading' | 'in' | 'out'>('loading');
  const isLoggedOut = authStatus !== 'in';

  const [isUserAccountModalOpen, setIsUserAccountModalOpen] = useState<boolean>(false);

  const clearAllData = () => {
    setLeads([]);
    setUniversities([]);
    setCourses([]);
    setPartners([]);
    setCommissionRules([]);
    setCommissions([]);
    setQuickReplies([]);
    setCenters([]);
    setUsers([]);
  };

  const logout = async () => {
    try {
      await api('/api/auth/logout', { method: 'POST' });
    } catch {
      /* ignore */
    }
    setAuthStatus('out');
    clearAllData();
  };

  const login = async (email: string, password: string): Promise<string | null> => {
    try {
      const r = await api<{ user: User }>('/api/auth/login', { method: 'POST', json: { email, password } });
      setCurrentUser(normalizeUser(r.user));
      setAuthStatus('in');
      return null;
    } catch (e: any) {
      return e?.message || 'Login failed';
    }
  };

  const changePassword = async (current: string, next: string): Promise<string | null> => {
    try {
      await api('/api/auth/change-password', { method: 'POST', json: { current, next } });
      setCurrentUser((u) => ({ ...u, mustChangePassword: false } as User));
      return null;
    } catch (e: any) {
      return e?.message || 'Could not change password';
    }
  };

  const resetUserPassword = async (userId: string, password: string): Promise<string | null> => {
    try {
      await api(`/api/users/${userId}/reset-password`, { method: 'POST', json: { password } });
      return null;
    } catch (e: any) {
      return e?.message || 'Could not reset password';
    }
  };

  const [centers, setCenters] = useState<CenterBranch[]>([]);

  const [currentCenter, setCurrentCenterState] = useState<CenterBranch>(() => {
    const saved = localStorage.getItem('vm_current_center');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.code) {
          return {
            ...parsed,
            code: normalizeCenterId(parsed.code),
          };
        }
      } catch (e) {
        console.error(e);
      }
    }
    return INITIAL_CENTERS[0];
  });

  const setCurrentCenter = (center: CenterBranch) => {
    const normalizedCenter = {
      ...center,
      code: normalizeCenterId(center.code),
    };
    setCurrentCenterState(normalizedCenter);
    localStorage.setItem('vm_current_center', JSON.stringify(normalizedCenter));
  };

  const [leads, setLeads] = useState<Lead[]>([]);

  const [universities, setUniversities] = useState<University[]>([]);

  const [courses, setCourses] = useState<Course[]>([]);

  const [partners, setPartners] = useState<B2BPartner[]>([]);

  const [commissionRules, setCommissionRules] = useState<CommissionRule[]>([]);

  const [commissions, setCommissions] = useState<CommissionTransaction[]>([]);

  const [notifications, setNotifications] = useState<NotificationItem[]>(() => {
    const saved = localStorage.getItem('vm_notifications');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error(e);
      }
    }
    return INITIAL_NOTIFICATIONS;
  });

  const [sourceROI] = useState<SourceROI[]>(INITIAL_SOURCE_ROI);
  const [activeView, setActiveView] = useState<string>('dashboard');
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);
  const [globalSearchQuery, setGlobalSearchQuery] = useState<string>('');
  const [isSearchModalOpen, setIsSearchModalOpen] = useState<boolean>(false);
  const [isMilesWebModalOpen, setIsMilesWebModalOpen] = useState<boolean>(false);
  const [isSubmitLeadModalOpen, setIsSubmitLeadModalOpen] = useState<boolean>(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);
  const [isImportExportModalOpen, setIsImportExportModalOpen] = useState<boolean>(false);
  const [importExportInitialModule, setImportExportInitialModule] = useState<ImportModuleType>('universities');
  const [importExportDefaultTab, setImportExportDefaultTab] = useState<'import' | 'export' | 'templates'>('import');

  const openImportExportModal = (module: ImportModuleType = 'universities', tab: 'import' | 'export' | 'templates' = 'import') => {
    setImportExportInitialModule(module);
    setImportExportDefaultTab(tab);
    setIsImportExportModalOpen(true);
  };

  const [isWhatsAppWebModalOpen, setIsWhatsAppWebModalOpen] = useState<boolean>(false);
  const [whatsAppWebStudentId, setWhatsAppWebStudentId] = useState<string | null>(null);
  const [whatsAppWebPrefillText, setWhatsAppWebPrefillText] = useState<string>('');

  const openWhatsAppWebDesk = (studentId?: string, prefillText?: string) => {
    if (studentId) setWhatsAppWebStudentId(studentId);
    if (prefillText) setWhatsAppWebPrefillText(prefillText);
    setActiveView('whatsapp-desk');
    setIsWhatsAppWebModalOpen(false);
  };

  const openWhatsAppWebModal = (studentId?: string, prefillText?: string) => {
    if (studentId) setWhatsAppWebStudentId(studentId);
    if (prefillText) setWhatsAppWebPrefillText(prefillText);
    // User requested: "whatsapp web desk pa page open ho, pop up nahi"
    setActiveView('whatsapp-desk');
    setIsWhatsAppWebModalOpen(false);
  };

  // Quick Replies state
  const [quickReplies, setQuickReplies] = useState<QuickReply[]>([]);


  const addQuickReply = (qr: Omit<QuickReply, 'id'>) => {
    const id = `qr-${Date.now()}`;
    const newQR: QuickReply = { ...qr, id };
    setQuickReplies((prev) => [newQR, ...prev]);
    return id;
  };

  const updateQuickReply = (id: string, updated: Partial<QuickReply>) => {
    setQuickReplies((prev) => prev.map((q) => (q.id === id ? { ...q, ...updated } : q)));
  };

  const deleteQuickReply = (id: string) => {
    setQuickReplies((prev) => prev.filter((q) => q.id !== id));
  };

  const updateUserWhatsAppConfig = (
    userId: string,
    config: {
      whatsappSenderMode?: WhatsAppSenderMode;
      whatsappNumber?: string;
      whatsappDeviceName?: string;
      whatsappQrLinked?: boolean;
    }
  ) => {
    setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, ...config } : u)));
    if (currentUser.id === userId) setCurrentUser((u) => ({ ...u, ...config }));
    api(`/api/users/${userId}`, { method: 'PUT', json: config }).catch(() => undefined);
  };

  // Business data lives on the server (MySQL). Only notifications stay in this browser.

  // ---- session bootstrap + expiry
  useEffect(() => {
    api<{ user: User }>('/api/auth/me')
      .then((r) => {
        setCurrentUser(normalizeUser(r.user));
        setAuthStatus('in');
      })
      .catch(() => setAuthStatus('out'));
    const expired = () => {
      setAuthStatus('out');
      clearAllData();
    };
    window.addEventListener('vm-auth-expired', expired);
    return () => window.removeEventListener('vm-auth-expired', expired);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---- server sync (leads, masters, ...)
  const {
    hydrated: isHydrated,
    syncError,
    syncNow,
    flushNow,
  } = useServerSync(authStatus === 'in', [
    { name: 'leads', items: leads, setItems: setLeads as any },
    { name: 'universities', items: universities, setItems: setUniversities as any },
    { name: 'courses', items: courses, setItems: setCourses as any },
    { name: 'partners', items: partners, setItems: setPartners as any },
    { name: 'centers', items: centers, setItems: setCenters as any, keyOf: (c: any) => c.code },
    { name: 'commission_rules', items: commissionRules, setItems: setCommissionRules as any },
    { name: 'commissions', items: commissions, setItems: setCommissions as any },
    { name: 'quick_replies', items: quickReplies, setItems: setQuickReplies as any },
  ]);

  // users list (names for assignment, team screens) - refresh while signed in
  useEffect(() => {
    if (authStatus !== 'in') return;
    void refreshUsers();
    const t = setInterval(() => void refreshUsers(), 30000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authStatus]);

  // keep the selected branch valid once centers arrive
  useEffect(() => {
    if (!centers.length) return;
    if (!centers.some((c) => c.code === currentCenter.code)) setCurrentCenterState(centers[0]);
  }, [centers]);
  useEffect(() => {
    localStorage.setItem('vm_notifications', JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
  }, [centers]);

  // =========================================================================
  // WHATSAPP OPTIMISTIC UI HELPERS
  // =========================================================================
  // Outbound messages are first shown locally with an id prefix `WA-optimistic-`
  // so the user sees their text immediately. `sendRealWhatsApp` then:
  //   1. flushNow()  – push the lead (optimistic stripped) to the server
  //   2. wait 300ms  – let React commit + the debounced 200ms flush land
  //   3. POST /api/wa/send – the gateway delivers the real message and the
  //      server's `ingestWhatsAppMessage` attaches it to the lead
  //   4. syncNow()   – pull the lead back so the real message appears
  //   5. removeOptimisticWhatsAppMessages(phone) – drop the placeholder
  // =========================================================================
  const removeOptimisticWhatsAppMessages = (phone: string) => {
    if (!phone) return;
    const p10 = String(phone).replace(/\D/g, '').slice(-10);
    setLeads((prev) =>
      prev.map((lead) => {
        const hist = lead.whatsappHistory;
        if (!Array.isArray(hist) || hist.length === 0) return lead;
        if (!hist.some((m) => String(m?.id || '').startsWith('WA-optimistic-'))) return lead;
        // Only touch leads whose phone matches; if we can't tell, leave the lead alone.
        if (p10) {
          const leadP10 = String(lead.whatsapp || lead.phone || '').replace(/\D/g, '').slice(-10);
          if (leadP10 && leadP10 !== p10) return lead;
        }
        return {
          ...lead,
          whatsappHistory: hist.filter((m) => !String(m?.id || '').startsWith('WA-optimistic-')),
        };
      })
    );
  };

  const appendWhatsAppMessage = (leadId: string, msg: WhatsAppMessage) => {
    const rank: Record<string, number> = { pending: 1, failed: 1, sent: 2, delivered: 3, read: 4 };
    setLeads((prev) =>
      prev.map((lead) => {
        if (lead.id !== leadId) return lead;
        const hist = lead.whatsappHistory || [];
        const at = hist.findIndex((m) => m.id === msg.id);
        const bumped = new Date().toISOString();
        if (at === -1) {
          return { ...lead, whatsappHistory: [...hist, msg], updatedAt: bumped };
        }
        const current = hist[at];
        const status =
          (rank[msg.status] || 0) >= (rank[current.status] || 0) ? msg.status : current.status;
        const copy = [...hist];
        copy[at] = { ...current, ...msg, status };
        return { ...lead, whatsappHistory: copy, updatedAt: bumped };
      })
    );
  };

  const deleteWhatsAppMessage = async (
    leadId: string,
    messageId: string,
    scope: 'everyone' | 'me'
  ): Promise<void> => {
    // Optimistic UI update
    setLeads((prev) =>
      prev.map((lead) => {
        if (lead.id !== leadId) return lead;
        const hist = lead.whatsappHistory || [];
        const at = hist.findIndex((m) => m.id === messageId);
        if (at === -1) return lead;
        const copy = [...hist];
        if (scope === 'me') {
          copy[at] = { ...copy[at], deletedForMe: true };
        } else {
          copy[at] = {
            ...copy[at],
            deleted: true,
            message: 'This message was deleted',
          };
        }
        return {
          ...lead,
          whatsappHistory: copy,
          updatedAt: new Date().toISOString(),
        };
      })
    );

    try {
      await whatsappGateway.deleteMessage(messageId, { scope, leadId });
      await flushNow();
      await syncNow();
    } catch (e: any) {
      console.warn('[wa] delete failed', e?.message || e);
    }
  };

  const sendRealWhatsApp = async (
    phone: string,
    text: string,
    leadId?: string,
    senderChannel?: WhatsAppMessage['senderChannel'],
    senderNumber?: string
  ): Promise<void> => {
    let delivered = false;
    try {
      await flushNow();
      await new Promise((r) => setTimeout(r, 300));
      const res = await api<{ ok: boolean; message: { id: string; ts: number; text: string; status: WhatsAppMessage['status'] } }>(
        '/api/wa/send',
        { method: 'POST', json: { to: phone, text } }
      );
      if (res?.message?.id) {
        const m = res.message;
        const p10 = String(phone).replace(/\D/g, '').slice(-10);
        const targetId =
          leadId ||
          leads.find((l) => String(l.whatsapp || l.phone || '').replace(/\D/g, '').slice(-10) === p10)?.id;
        if (targetId) {
          const msgTs = Number(m.ts) || Date.now();
          // API success → double-tick (delivered). Keep higher statuses if gateway already reported them.
          const nextStatus =
            m.status === 'read' || m.status === 'delivered' ? m.status : 'delivered';
          const realMsg: WhatsAppMessage = {
            id: `WA-${m.id}`,
            ts: msgTs,
            timestamp: new Date(msgTs).toLocaleString('en-IN', {
              timeZone: 'Asia/Kolkata',
              dateStyle: 'medium',
              timeStyle: 'short',
            }),
            sender: 'counsellor',
            message: m.text,
            status: nextStatus,
            senderChannel,
            senderNumber,
          };
          // Replace the optimistic bubble in-place (same row → double tick),
          // never append a second copy of the same outbound text.
          setLeads((prev) =>
            prev.map((lead) => {
              if (lead.id !== targetId) return lead;
              const hist = [...(lead.whatsappHistory || [])];
              const optAt = hist.findIndex(
                (x) =>
                  String(x?.id || '').startsWith('WA-optimistic-') &&
                  String(x?.message || '').trim() === String(text || '').trim(),
              );
              const realAt = hist.findIndex(
                (x) => x.id === realMsg.id || x.id === m.id || x.id === `WA-${m.id}`,
              );

              if (optAt !== -1) {
                hist[optAt] = { ...hist[optAt], ...realMsg };
              } else if (realAt !== -1) {
                hist[realAt] = { ...hist[realAt], ...realMsg };
              } else {
                hist.push(realMsg);
              }

              // Collapse any leftover duplicates of this outbound text
              const rank: Record<string, number> = {
                failed: 0,
                pending: 1,
                sent: 2,
                delivered: 3,
                read: 4,
              };
              const collapsed: typeof hist = [];
              for (const h of hist) {
                if (String(h?.id || '').startsWith('WA-optimistic-') && String(h?.message || '').trim() === String(text || '').trim()) {
                  continue; // already upgraded above; drop stray optimistics
                }
                const twinAt = collapsed.findIndex(
                  (c) =>
                    c.sender === h.sender &&
                    String(c.message || '').trim() === String(h.message || '').trim() &&
                    Math.abs(Number(c.ts || 0) - Number(h.ts || 0)) < 120_000,
                );
                if (twinAt === -1) {
                  collapsed.push(h);
                  continue;
                }
                const cur = collapsed[twinAt];
                const preferH = (rank[String(h.status || '')] || 0) >= (rank[String(cur.status || '')] || 0);
                const keep = preferH ? h : cur;
                const drop = preferH ? cur : h;
                collapsed[twinAt] = {
                  ...drop,
                  ...keep,
                  id: String(keep.id || '').startsWith('WA-optimistic-') ? drop.id : keep.id,
                  status:
                    (rank[String(h.status || '')] || 0) >= (rank[String(cur.status || '')] || 0)
                      ? h.status
                      : cur.status,
                  ts: Math.max(Number(cur.ts || 0), Number(h.ts || 0)) || keep.ts,
                };
              }

              return { ...lead, whatsappHistory: collapsed, updatedAt: new Date().toISOString() };
            }),
          );
          delivered = true;
        }
      }
      await syncNow();
    } catch (e: any) {
      console.warn('[wa] send failed', e?.message || e);
      // Keep the bubble visible but mark it failed (do not vanish the user's text).
      const p10 = String(phone).replace(/\D/g, '').slice(-10);
      setLeads((prev) =>
        prev.map((lead) => {
          const leadP10 = String(lead.whatsapp || lead.phone || '').replace(/\D/g, '').slice(-10);
          if (p10 && leadP10 && leadP10 !== p10) return lead;
          if (leadId && lead.id !== leadId) return lead;
          const hist = lead.whatsappHistory || [];
          if (!hist.some((m) => String(m?.id || '').startsWith('WA-optimistic-'))) return lead;
          return {
            ...lead,
            whatsappHistory: hist.map((m) =>
              String(m?.id || '').startsWith('WA-optimistic-') && m.message === text
                ? { ...m, status: 'failed' as const }
                : m,
            ),
          };
        }),
      );
    } finally {
      if (delivered) removeOptimisticWhatsAppMessages(phone);
    }
  };

  // =========================================================================
  // STRICT DATA ISOLATION ENGINE
  // =========================================================================
  // 1. Vidya Marg Admin sees ALL leads
  // 2. Counsellor sees assigned leads
  // 3. B2B Partner sees ONLY students where lead.partnerId === currentUser.partnerId
  // =========================================================================
  const filteredLeadsForUser = normalizeLeads(leads).filter((lead) => {
    if (currentUser.role === 'SUPER_ADMIN' || currentUser.role === 'ADMIN') {
      return true;
    }
    if (currentUser.role === 'COUNSELLOR') {
      return lead.assignedCounsellorId === currentUser.id;
    }
    if (currentUser.role === 'B2B_PARTNER') {
      // Match raw + normalized partner ids (legacy "01" vs "VM01P")
      if (!currentUser.partnerId || !lead.partnerId) return false;
      return (
        lead.partnerId === currentUser.partnerId ||
        normalizePartnerId(lead.partnerId) === normalizePartnerId(currentUser.partnerId)
      );
    }
    return false;
  }).sort(byRecentActivity);

  // =========================================================================
  // STRICT COMMISSION & P-SHARE LEDGER SANITIZATION
  // =========================================================================
  // 1. Admin sees full numbers (University Share + Vidya Marg Margin + Partner P-Share)
  // 2. Partner sees ONLY their own records, and confidential university share /
  //    Vidya Marg margins are sanitized to 0 so they NEVER leak over the wire or UI!
  // =========================================================================
  const filteredCommissionsForUser = commissions
    .filter((com) => {
      if (currentUser.role === 'SUPER_ADMIN' || currentUser.role === 'ADMIN') {
        return true;
      }
      if (currentUser.role === 'B2B_PARTNER') {
        return com.partnerId === currentUser.partnerId;
      }
      return false;
    })
    .map((com) => {
      if (currentUser.role === 'B2B_PARTNER') {
        // Strict sanitization: strip internal company margins
        return {
          ...com,
          universityShareAmount: 0,
          vidyaMargMarginAmount: 0,
        };
      }
      return com;
    });

  // =========================================================================
  // DYNAMIC COMMISSION & P-SHARE ENGINE PER UNIVERSITY / COURSE / PARTNER
  // =========================================================================
  const calculateCommissionSplit = (
    universityName: string,
    courseTitle: string,
    totalFee: number,
    partnerId?: string
  ): CommissionSplitResult => {
    // 1. Search for a specific rule override for this partner
    let rule = commissionRules.find(
      (r) =>
        r.status === 'Active' &&
        r.universityName.toLowerCase() === universityName.toLowerCase() &&
        r.courseTitle.toLowerCase() === courseTitle.toLowerCase() &&
        r.partnerId === partnerId
    );

    // 2. If no partner-specific rule, look for course default (partnerId === 'ALL' or empty)
    if (!rule) {
      rule = commissionRules.find(
        (r) =>
          r.status === 'Active' &&
          r.universityName.toLowerCase() === universityName.toLowerCase() &&
          r.courseTitle.toLowerCase() === courseTitle.toLowerCase() &&
          (!r.partnerId || r.partnerId === 'ALL')
      );
    }

    if (rule) {
      const uniShare =
        rule.universityShareType === 'PERCENTAGE'
          ? Math.round((totalFee * rule.universityShareValue) / 100)
          : rule.universityShareValue;

      const partnerShare = partnerId
        ? rule.partnerPShareType === 'PERCENTAGE'
          ? Math.round((totalFee * rule.partnerPShareValue) / 100)
          : rule.partnerPShareValue
        : 0;

      const vmMargin = uniShare - partnerShare;

      return {
        universityShareAmount: uniShare,
        partnerPShareAmount: partnerShare,
        vidyaMargMarginAmount: vmMargin,
        universityShareType: rule.universityShareType,
        universityShareValue: rule.universityShareValue,
        partnerPShareType: rule.partnerPShareType,
        partnerPShareValue: rule.partnerPShareValue,
      };
    }

    // Default fallback: 25% University Share, 15% Partner P-Share, 10% Vidya Marg Margin
    const defaultUniShare = Math.round(totalFee * 0.25);
    const defaultPartnerShare = partnerId ? Math.round(totalFee * 0.15) : 0;
    return {
      universityShareAmount: defaultUniShare,
      partnerPShareAmount: defaultPartnerShare,
      vidyaMargMarginAmount: defaultUniShare - defaultPartnerShare,
      universityShareType: 'PERCENTAGE',
      universityShareValue: 25,
      partnerPShareType: 'PERCENTAGE',
      partnerPShareValue: 15,
    };
  };

  // Calculate lead score dynamically
  const calculateLeadScore = (lead: Partial<Lead>): { score: number; category: Lead['scoreCategory'] } => {
    let score = 25; // Base enquiry score
    if (lead.interestedCourse) score += 20;
    if (lead.preferredUniversity) score += 20;
    if (lead.budget && lead.budget !== 'Flexible') score += 15;
    if (lead.phone && lead.phone.length === 10) score += 10;
    if (lead.whatsapp) score += 10;
    if (lead.qualification) score += 10;
    if (lead.stage === 'APPLICATION_STARTED') score += 20;
    if (lead.stage === 'DOCUMENTS_PENDING' || lead.stage === 'DOCUMENT_VERIFICATION') score += 25;
    if (lead.stage === 'FEE_PENDING' || lead.stage === 'FEE_PAID') score += 35;
    if (lead.stage === 'ADMISSION_CONFIRMED') score = 100;

    const clamped = Math.min(100, score);
    let category: Lead['scoreCategory'] = '⚪ UNQUALIFIED';
    if (clamped >= 75) category = '🔥 HOT';
    else if (clamped >= 50) category = '🟡 WARM';
    else category = '🔵 COLD';

    return { score: clamped, category };
  };

  const moveLeadStage = (leadId: string, newStage: LeadStage) => {
    setLeads((prev) =>
      prev.map((lead) => {
        if (lead.id !== leadId) return lead;

        const now = new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
        const { score, category } = calculateLeadScore({ ...lead, stage: newStage });

        let appNumber = lead.applicationId;
        if (newStage === 'APPLICATION_STARTED' && !appNumber) {
          appNumber = `VM-APP-${Math.floor(100000 + Math.random() * 900000)}`;
        }

        const newActivity = {
          id: `ACT-${Date.now()}`,
          timestamp: now,
          type: 'status_change' as const,
          title: `Stage Changed to ${newStage.replace(/_/g, ' ')}`,
          description: `Lead moved from ${lead.stage.replace(/_/g, ' ')} to ${newStage.replace(/_/g, ' ')}`,
          performedBy: currentUser.name,
          role: currentUser.role,
        };

        // If moved to ADMISSION_CONFIRMED, trigger commission creation using exact rule engine
        if (newStage === 'ADMISSION_CONFIRMED' && lead.stage !== 'ADMISSION_CONFIRMED') {
          const split = calculateCommissionSplit(
            lead.preferredUniversity,
            lead.interestedCourse,
            lead.totalFee || 175000,
            lead.partnerId
          );

          const newComm: CommissionTransaction = {
            id: `COM-TXN-${Date.now()}`,
            admissionId: `ADM-${Math.floor(1000 + Math.random() * 9000)}`,
            studentName: lead.studentName,
            studentLeadId: lead.id,
            universityName: lead.preferredUniversity,
            courseTitle: lead.interestedCourse,
            courseTotalFee: lead.totalFee || 175000,
            admissionDate: new Date().toISOString().split('T')[0],
            universityShareAmount: split.universityShareAmount,
            vidyaMargMarginAmount: split.vidyaMargMarginAmount,
            partnerId: lead.partnerId,
            partnerName: lead.partnerName,
            partnerPShareAmount: split.partnerPShareAmount,
            status: 'ELIGIBLE',
            notes: `Auto-calculated via rule for ${lead.preferredUniversity} (${lead.interestedCourse}).`,
          };

          setCommissions((prevComm) => [newComm, ...prevComm]);

          // Update partner's aggregate statistics
          if (lead.partnerId) {
            setPartners((prevP) =>
              prevP.map((p) =>
                p.id === lead.partnerId
                  ? {
                      ...p,
                      admissionsCount: p.admissionsCount + 1,
                      totalCommissionEarned: p.totalCommissionEarned + split.partnerPShareAmount,
                      commissionPending: p.commissionPending + split.partnerPShareAmount,
                    }
                  : p
              )
            );
          }

          // Add notification
          setNotifications((prevNotif) => [
            {
              id: `NOTIF-${Date.now()}`,
              title: 'Admission Confirmed 🎉',
              description: `${lead.studentName} admitted to ${lead.preferredUniversity}! Commission calculation generated.`,
              time: 'Just now',
              read: false,
              type: 'commission',
              linkToLeadId: lead.id,
            },
            ...prevNotif,
          ]);
        }

        return {
          ...lead,
          stage: newStage,
          leadScore: score,
          scoreCategory: category,
          applicationId: appNumber,
          updatedAt: new Date().toISOString(),
          activities: [newActivity, ...lead.activities],
        };
      })
    );
  };

  const submitB2BLead = (data: Partial<Lead> & { studentName: string; phone: string; email: string; interestedCourse: string; preferredUniversity: string }) => {
    // Always use the signed-in partner link — never fall back to partners[0] / users[1]
    // (B2B sessions only load themselves in /api/users, so users[1] is undefined and used to crash submit).
    const partnerId = normalizePartnerId(currentUser.partnerId);
    if (!currentUser.partnerId) {
      throw new Error('Partner account is not linked to a partner profile. Ask admin to set partnerId on your user.');
    }
    const partnerRow =
      partners.find((p) => normalizePartnerId(p.id) === partnerId) ||
      partners.find((p) => p.id === currentUser.partnerId);
    const partnerName =
      partnerRow?.businessName ||
      partnerRow?.partnerName ||
      currentUser.partnerBusinessName ||
      'B2B Partner';

    const existingStudentIds = leads.map((l) => l.studentId);

    // Generate unified standard student ID: VM01P260001
    const studentId = generateStudentId({
      channel: 'P',
      partnerNo: partnerId,
      existingIds: existingStudentIds,
    });
    const leadId = studentId;
    const now = new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

    const { score, category } = calculateLeadScore({ ...data, stage: 'NEW' });

    // Calculate expected partner P-share from rule
    const split = calculateCommissionSplit(
      data.preferredUniversity,
      data.interestedCourse,
      175000,
      partnerId
    );

    // Counsellor list is often empty for B2B users — never index users[1]
    const courseLower = String(data.interestedCourse || '').toLowerCase();
    const preferredName = courseLower.includes('mca') || courseLower.includes('bca') ? 'Priya' : 'Rahul';
    const assignedCounsellor =
      users.find((u) => u.role === 'COUNSELLOR' && String(u.name || '').includes(preferredName)) ||
      users.find((u) => u.role === 'COUNSELLOR' && u.status !== 'Inactive') ||
      users.find((u) => u.role === 'COUNSELLOR') ||
      { id: 'USR-UNASSIGNED', name: 'Vidya Marg Senior Counsellor' };

    const welcomeText = `Dear ${data.studentName}, Welcome to Vidya Marg! Your application for ${data.interestedCourse} at ${data.preferredUniversity} is received through authorized partner ${partnerName}. Senior Counsellor ${assignedCounsellor.name} will connect with you.`;

    const newLead: Lead = {
      id: leadId,
      studentId: studentId,
      channel: 'P',
      studentName: data.studentName,
      phone: data.phone,
      whatsapp: data.whatsapp || data.phone,
      email: data.email,
      dob: data.dob || '2001-05-15',
      gender: data.gender || 'Male',
      state: data.state || 'Bihar',
      district: data.district || 'Patna',
      city: data.city || data.district || 'Patna',
      qualification: data.qualification || 'Graduation',
      passingYear: data.passingYear || '2023',
      percentage: data.percentage || '65%',
      interestedCourse: data.interestedCourse,
      preferredUniversity: data.preferredUniversity,
      budget: data.budget || '₹1.5 Lakh - ₹2 Lakh',
      mode: 'Online',
      source: 'B2B Partner',
      partnerId: partnerId,
      partnerName: partnerName,
      stage: 'NEW',
      leadScore: score,
      scoreCategory: category,
      assignedCounsellorId: assignedCounsellor.id,
      assignedCounsellorName: assignedCounsellor.name,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      nextFollowUpDate: new Date().toISOString().split('T')[0],
      nextFollowUpTime: '02:00 PM',
      nextFollowUpType: 'Call',
      totalFee: 175000,
      expectedCommission: split.partnerPShareAmount, // Partner sees only their P-Share
      notes: data.notes && data.notes.length > 0
        ? [`Lead submitted via B2B Partner Portal by ${partnerName}.`, ...data.notes]
        : [`Lead submitted via B2B Partner Portal by ${partnerName}.`],
      activities: [
        {
          id: `ACT-${Date.now()}`,
          timestamp: now,
          type: 'status_change',
          title: `Lead Submitted by B2B Partner (${partnerName})`,
          description: `Initial submission under Partner Code ${partnerId}`,
          performedBy: currentUser.name,
          role: 'B2B Partner',
        },
        {
          id: `ACT-${Date.now() + 1}`,
          timestamp: now,
          type: 'assignment',
          title: `Auto-assigned to Counsellor ${assignedCounsellor.name}`,
          description: 'Routed based on course specialty',
          performedBy: 'System Auto-Engine',
          role: 'System',
        },
      ],
      callLogs: [],
      whatsappHistory: [],
      emails: [],
      documents: [],
      payments: [],
    };

    setLeads((prev) => [newLead, ...prev]);

    // Do NOT bump partners.totalLeadsCount from the B2B client —
    // partners collection is admin-write-only and would fail sync flush.

    // Add notification
    setNotifications((prev) => [
      {
        id: `NOTIF-${Date.now()}`,
        title: 'New B2B Lead Received 📥',
        description: `${data.studentName} submitted by ${partnerName} for ${data.interestedCourse}`,
        time: 'Just now',
        read: false,
        type: 'partner',
        linkToLeadId: leadId,
      },
      ...prev,
    ]);

    // Fire the real WhatsApp welcome message via the gateway (server ingests → sync back)
    void sendRealWhatsApp(data.phone, welcomeText, leadId);

    return leadId;
  };

  const submitWebsiteLead = (data: Partial<Lead> & { studentName: string; phone: string; email: string; interestedCourse: string; preferredUniversity: string }) => {
    const existingStudentIds = leads.map((l) => l.studentId);
    const centerCode = normalizeCenterId(data.centerCode || currentCenter.code);

    // Generate unified standard student ID: VM01C260001
    const studentId = generateStudentId({
      channel: 'C',
      centerNo: centerCode,
      existingIds: existingStudentIds,
    });
    const leadId = studentId;
    const now = new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

    const assignedCounsellor = Math.random() > 0.5 ? users[1] : users[2];
    const { score, category } = calculateLeadScore({ ...data, stage: 'NEW' });

    const welcomeText = `Hi ${data.studentName} 👋 Thank you for enquiring about ${data.interestedCourse} at ${data.preferredUniversity} on Vidya Marg! Your enquiry has been received.`;

    const newLead: Lead = {
      id: leadId,
      studentId: studentId,
      channel: 'C',
      centerCode: centerCode,
      branchName: currentCenter.name,
      studentName: data.studentName,
      phone: data.phone,
      whatsapp: data.whatsapp || data.phone,
      email: data.email,
      state: data.state || 'Delhi',
      district: data.district || 'New Delhi',
      city: data.city || 'Delhi',
      qualification: data.qualification || 'Graduation',
      passingYear: data.passingYear || '2024',
      interestedCourse: data.interestedCourse,
      preferredUniversity: data.preferredUniversity,
      budget: data.budget || '₹1.5 Lakh - ₹2 Lakh',
      mode: 'Online',
      source: data.source || 'Website',
      utm: data.utm || { utm_source: 'vidyamarg.com', utm_medium: 'admission_form' },
      stage: 'NEW',
      leadScore: score,
      scoreCategory: category,
      assignedCounsellorId: assignedCounsellor.id,
      assignedCounsellorName: assignedCounsellor.name,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      nextFollowUpDate: new Date().toISOString().split('T')[0],
      nextFollowUpTime: '12:00 PM',
      nextFollowUpType: 'Call',
      totalFee: 179000,
      expectedCommission: 44750, // 25% direct
      notes: data.notes && data.notes.length > 0
        ? [`Captured via vidyamarg.com online admission enquiry form.`, ...data.notes]
        : [`Captured via vidyamarg.com online admission enquiry form.`],
      activities: [
        {
          id: `ACT-${Date.now()}`,
          timestamp: now,
          type: 'status_change',
          title: 'Enquiry Received on vidyamarg.com',
          description: `UTM Source: ${data.utm?.utm_source || 'direct'} | Campaign: ${data.utm?.utm_campaign || 'general'}`,
          performedBy: 'Website API Webhook',
          role: 'System',
        },
      ],
      callLogs: [],
      whatsappHistory: [],
      emails: [],
      documents: [],
      payments: [],
    };

    setLeads((prev) => [newLead, ...prev]);

    setNotifications((prev) => [
      {
        id: `NOTIF-${Date.now()}`,
        title: 'Fresh Website Lead Received 🌐',
        description: `${data.studentName} enquired for ${data.interestedCourse} (${data.preferredUniversity})`,
        time: 'Just now',
        read: false,
        type: 'lead',
        linkToLeadId: leadId,
      },
      ...prev,
    ]);

    // Fire the real WhatsApp welcome message via the gateway (server ingests → sync back)
    void sendRealWhatsApp(data.phone, welcomeText, leadId);

    return leadId;
  };

  const deleteLead = (leadId: string): boolean => {
    const id = String(leadId || '').trim();
    if (!id) return false;
    if (currentUser.role !== 'SUPER_ADMIN' && currentUser.role !== 'ADMIN') {
      addNotification({
        title: 'Delete blocked',
        description: 'Only administrators can delete student records.',
        type: 'system',
        read: false,
      });
      return false;
    }

    // Exact ID match only — never delete by name/phone/studentId collision
    const target = leads.find((l) => l.id === id);
    if (!target) {
      addNotification({
        title: 'Student not found',
        description: `No student record exists for ID ${id}.`,
        type: 'system',
        read: false,
      });
      return false;
    }

    setLeads((prev) => prev.filter((l) => l.id !== id));
    if (selectedLeadId === id) setSelectedLeadId(null);

    addNotification({
      title: 'Student deleted',
      description: `${target.studentName} (${target.studentId || id}) removed from CRM.`,
      type: 'lead',
      read: false,
    });
    return true;
  };

  const updateLead = (leadId: string, updatedFields: Partial<Lead>) => {
    setLeads((prev) =>
      prev.map((lead) => {
        if (lead.id !== leadId) return lead;
        const now = new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
        const changedFieldsSummary = Object.keys(updatedFields)
          .filter((k) => k !== 'activities' && k !== 'notes')
          .join(', ');

        const updated: Lead = {
          ...lead,
          ...updatedFields,
          updatedAt: now,
          activities: [
            {
              id: `ACT-${Date.now()}`,
              timestamp: now,
              type: 'note',
              title: 'Student Details Updated',
              description: `Profile information (${changedFieldsSummary || 'details'}) modified by ${currentUser.name} (${currentUser.role}).`,
              performedBy: currentUser.name,
              role: currentUser.role,
            },
            ...lead.activities,
          ],
        };
        return updated;
      })
    );

    addNotification({
      title: 'Student Record Updated',
      description: `Profile details for student ${leadId} were updated successfully.`,
      type: 'lead',
      read: false,
      linkToLeadId: leadId,
    });
  };

  const addLeadNote = (leadId: string, noteText: string) => {
    setLeads((prev) =>
      prev.map((lead) => {
        if (lead.id !== leadId) return lead;
        const now = new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
        return {
          ...lead,
          notes: [noteText, ...lead.notes],
          activities: [
            {
              id: `ACT-${Date.now()}`,
              timestamp: now,
              type: 'note',
              title: 'Counsellor Note Added',
              description: noteText,
              performedBy: currentUser.name,
              role: currentUser.role,
            },
            ...lead.activities,
          ],
        };
      })
    );
  };

  const addCallLog = (leadId: string, log: Omit<CallLog, 'id' | 'timestamp' | 'counsellor'>) => {
    setLeads((prev) =>
      prev.map((lead) => {
        if (lead.id !== leadId) return lead;
        const now = new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
        const newLog: CallLog = {
          id: `CAL-${Date.now()}`,
          timestamp: now,
          counsellor: currentUser.name,
          ...log,
        };
        return {
          ...lead,
          callLogs: [newLog, ...lead.callLogs],
          activities: [
            {
              id: `ACT-${Date.now()}`,
              timestamp: now,
              type: 'call',
              title: `Call Logged: ${log.outcome} (${Math.round(log.durationSeconds / 60)} min)`,
              description: log.notes,
              performedBy: currentUser.name,
              role: currentUser.role,
            },
            ...lead.activities,
          ],
        };
      })
    );
  };


  const sendWhatsAppMessage = (
    leadId: string,
    messageText: string,
    sender: 'counsellor' | 'student' | 'partner' = 'counsellor',
    senderChannel?: 'CENTRAL_OFFICIAL_DESK' | 'COUNSELLOR_DIRECT' | 'PARTNER_OWN_WHATSAPP',
    senderNumber?: string
  ) => {
    // Resolve channel and phone based on sender role and user preferences
    let resolvedChannel = senderChannel;
    let resolvedNumber = senderNumber;

    if (!resolvedChannel && sender !== 'student') {
      if (currentUser.role === 'B2B_PARTNER') {
        resolvedChannel = 'PARTNER_OWN_WHATSAPP';
        resolvedNumber = currentUser.whatsappNumber || currentUser.phone || '+91 94312 99881';
      } else if (currentUser.role === 'COUNSELLOR') {
        if (currentUser.whatsappSenderMode === 'OWN_NUMBER') {
          resolvedChannel = 'COUNSELLOR_DIRECT';
          resolvedNumber = currentUser.whatsappNumber || currentUser.phone || '+91 99050 86662';
        } else {
          resolvedChannel = 'CENTRAL_OFFICIAL_DESK';
          resolvedNumber = '+91 98765 43210';
        }
      } else {
        resolvedChannel = 'CENTRAL_OFFICIAL_DESK';
        resolvedNumber = '+91 98765 43210';
      }
    }

    const msgTs = Date.now();
    const now = new Date(msgTs).toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      dateStyle: 'medium',
      timeStyle: 'short',
    });
    const channelLabel =
      resolvedChannel === 'PARTNER_OWN_WHATSAPP'
        ? `Partner Direct WhatsApp (${currentUser.partnerBusinessName || currentUser.name})`
        : resolvedChannel === 'COUNSELLOR_DIRECT'
        ? `Counsellor Direct WhatsApp (${currentUser.name})`
        : 'Central Vidya Marg WhatsApp Desk';

    // ---------------------------------------------------------------------
    // INBOUND (student → CRM): just append to local history. The server's
    // WhatsApp gateway already ingested the real message via webhook, so
    // this is a manual fallback for counsellor-logged replies.
    // ---------------------------------------------------------------------
    if (sender === 'student') {
      setLeads((prev) =>
        prev.map((lead) => {
          if (lead.id !== leadId) return lead;
          const newMsg: WhatsAppMessage = {
            id: `WA-${msgTs}`,
            ts: msgTs,
            timestamp: now,
            sender,
            message: messageText,
            status: 'read',
            senderChannel: resolvedChannel,
            senderNumber: resolvedNumber,
          };
          return {
            ...lead,
            updatedAt: new Date(msgTs).toISOString(),
            whatsappHistory: [...(lead.whatsappHistory || []), newMsg],
            activities: [
              {
                id: `ACT-${msgTs}`,
                timestamp: now,
                type: 'whatsapp',
                title: 'WhatsApp Message Received from Student',
                description: messageText.length > 60 ? messageText.substring(0, 60) + '...' : messageText,
                performedBy: lead.studentName,
                role: 'Student',
              },
              ...lead.activities,
            ],
          };
        })
      );
      return;
    }

    // ---------------------------------------------------------------------
    // OUTBOUND (counsellor/partner → student): show an optimistic placeholder
    // immediately (id prefix `WA-optimistic-`), then fire the real send via
    // the WhatsApp gateway. `sendRealWhatsApp` will sync the real message
    // back and then call `removeOptimisticWhatsAppMessages` to drop the
    // placeholder.
    // ---------------------------------------------------------------------
    const optimisticId = `WA-optimistic-${msgTs}-${Math.random().toString(36).slice(2, 8)}`;
    setLeads((prev) =>
      prev.map((lead) => {
        if (lead.id !== leadId) return lead;
        const newMsg: WhatsAppMessage = {
          id: optimisticId,
          ts: msgTs,
          timestamp: now,
          sender,
          message: messageText,
          // Single tick while API is in flight; flips to delivered (double tick) on success.
          status: 'sent',
          senderChannel: resolvedChannel,
          senderNumber: resolvedNumber,
        };
        return {
          ...lead,
          updatedAt: new Date(msgTs).toISOString(),
          whatsappHistory: [...(lead.whatsappHistory || []), newMsg],
          activities: [
            {
              id: `ACT-${msgTs}`,
              timestamp: now,
              type: 'whatsapp',
              title: `WhatsApp Message Sent via ${channelLabel}`,
              description: messageText.length > 60 ? messageText.substring(0, 60) + '...' : messageText,
              performedBy: currentUser.name,
              role: currentUser.role,
            },
            ...lead.activities,
          ],
        };
      })
    );

    // Fire the real WhatsApp send via the gateway
    const lead = leads.find((l) => l.id === leadId);
    const phone = lead?.whatsapp || lead?.phone || '';
    if (phone) {
      void sendRealWhatsApp(phone, messageText, leadId, resolvedChannel, resolvedNumber);
    }
  };

  const scheduleFollowUp = (leadId: string, date: string, time: string, type: string) => {
    setLeads((prev) =>
      prev.map((lead) => {
        if (lead.id !== leadId) return lead;
        const now = new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
        return {
          ...lead,
          nextFollowUpDate: date,
          nextFollowUpTime: time,
          nextFollowUpType: type as any,
          activities: [
            {
              id: `ACT-${Date.now()}`,
              timestamp: now,
              type: 'assignment',
              title: `Follow-up Scheduled: ${type}`,
              description: `Due on ${date} at ${time}`,
              performedBy: currentUser.name,
              role: currentUser.role,
            },
            ...lead.activities,
          ],
        };
      })
    );
  };

  const updateDocumentStatus = (leadId: string, docId: string, status: 'Uploaded' | 'Verified' | 'Rejected', remarks?: string) => {
    setLeads((prev) =>
      prev.map((lead) => {
        if (lead.id !== leadId) return lead;
        const now = new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
        const updatedDocs = lead.documents.map((d) => {
          if (d.id !== docId) return d;
          return {
            ...d,
            status,
            remarks: remarks || d.remarks,
            verifiedAt: status === 'Verified' ? now : undefined,
            verifiedBy: status === 'Verified' ? currentUser.name : undefined,
          };
        });

        return {
          ...lead,
          documents: updatedDocs,
          activities: [
            {
              id: `ACT-${Date.now()}`,
              timestamp: now,
              type: 'document',
              title: `Document ${status}`,
              description: `Updated document verification status to ${status}. ${remarks ? 'Remarks: ' + remarks : ''}`,
              performedBy: currentUser.name,
              role: currentUser.role,
            },
            ...lead.activities,
          ],
        };
      })
    );
  };

  const addStudentDocument = (leadId: string, doc: Omit<StudentDocument, 'id' | 'studentId'>) => {
    setLeads((prev) =>
      prev.map((lead) => {
        if (lead.id !== leadId) return lead;
        const newDoc: StudentDocument = {
          id: `DOC-${Date.now()}`,
          studentId: lead.studentId,
          ...doc,
        };
        return {
          ...lead,
          documents: [...lead.documents, newDoc],
        };
      })
    );
  };

  const addPaymentRecord = (leadId: string, payment: Omit<PaymentRecord, 'id' | 'studentId' | 'leadId'>) => {
    setLeads((prev) =>
      prev.map((lead) => {
        if (lead.id !== leadId) return lead;
        const now = new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
        const newPay: PaymentRecord = {
          id: `PAY-${Date.now()}`,
          studentId: lead.studentId,
          leadId: lead.id,
          ...payment,
        };
        return {
          ...lead,
          payments: [newPay, ...lead.payments],
          activities: [
            {
              id: `ACT-${Date.now()}`,
              timestamp: now,
              type: 'payment',
              title: `Payment Logged: ₹${payment.amount.toLocaleString('en-IN')}`,
              description: `${payment.type} via ${payment.paymentMode} (Txn: ${payment.transactionId})`,
              performedBy: currentUser.name,
              role: currentUser.role,
            },
            ...lead.activities,
          ],
        };
      })
    );
  };

  const updateCommissionStatus = (commissionId: string, status: CommissionTransaction['status'], payoutRef?: string) => {
    setCommissions((prev) =>
      prev.map((com) => {
        if (com.id !== commissionId) return com;
        return {
          ...com,
          status,
          payoutDate: status === 'PAID' ? new Date().toISOString().split('T')[0] : com.payoutDate,
          payoutTransactionRef: payoutRef || com.payoutTransactionRef,
        };
      })
    );
  };

  // Commission Rules CRUD
  const addCommissionRule = (rule: Omit<CommissionRule, 'id'>) => {
    const id = `RULE-${Date.now()}`;
    const newRule: CommissionRule = { id, ...rule };
    setCommissionRules((prev) => [newRule, ...prev]);
  };

  const updateCommissionRule = (ruleId: string, updated: Partial<CommissionRule>) => {
    setCommissionRules((prev) =>
      prev.map((r) => (r.id === ruleId ? { ...r, ...updated } : r))
    );
  };

  const deleteCommissionRule = (ruleId: string) => {
    setCommissionRules((prev) => prev.filter((r) => r.id !== ruleId));
  };

  // Admin: Add New B2B Partner with login credentials
  const addB2BPartner = (
    partnerData: Omit<
      B2BPartner,
      | 'id'
      | 'totalLeadsCount'
      | 'applicationsCount'
      | 'admissionsCount'
      | 'totalCommissionEarned'
      | 'commissionPaid'
      | 'commissionPending'
      | 'joiningDate'
    >
  ): string => {
    const maxNo = partners.reduce((m, x) => Math.max(m, parseInt(String(x.id).replace(/\D/g, ''), 10) || 0), 0);
    const nextIdx = maxNo + 1;
    const partnerId = `VM${String(nextIdx).padStart(2, '0')}P`;
    const username = String(partnerData.username || partnerId).trim();
    const { password: initialPassword, ...partnerRest } = partnerData as any;

    const emailRaw = String(partnerData.email || '').trim().toLowerCase();
    const email =
      emailRaw ||
      `${username.toLowerCase().replace(/[^a-z0-9]+/g, '.')}@partners.vidyamarg.local`;

    // the password is NEVER stored on the partner record
    const newPartner: B2BPartner = {
      id: partnerId,
      joiningDate: new Date().toISOString().split('T')[0],
      totalLeadsCount: 0,
      applicationsCount: 0,
      admissionsCount: 0,
      totalCommissionEarned: 0,
      commissionPaid: 0,
      commissionPending: 0,
      ...partnerRest,
      email,
      username,
    };

    setPartners((prev) => [...prev, newPartner]);

    // Create the partner's login on the server (temporary password, must be changed at first sign-in)
    const tempPassword =
      typeof initialPassword === 'string' && initialPassword.length >= 8
        ? initialPassword
        : `Vm${Math.random().toString(36).slice(2, 8)}${Math.floor(1000 + Math.random() * 9000)}`;
    void addUser({
      name: `${partnerData.businessName} (Admin)`,
      email,
      role: 'B2B_PARTNER',
      partnerId,
      partnerBusinessName: partnerData.businessName,
      phone: partnerData.phone,
      password: tempPassword,
      // stored in user.data — login accepts this as identifier
      username,
    } as any).then((u) => {
      if (u) {
        window.prompt(
          `Partner login created.\nLogin with Email / Username / Partner ID.\nEmail: ${u.email}\nUsername: ${username}\nPartner ID: ${partnerId}\nCopy password now (shown once):`,
          tempPassword,
        );
      } else {
        window.alert(
          `Partner saved, but login account was NOT created. Check email is unique and password is at least 8 characters, then use Reset password.`,
        );
      }
    });

    return partnerId;
  };

  const updateB2BPartner = (partnerId: string, updatedInput: Partial<B2BPartner>) => {
    const { password: newPassword, ...updated } = updatedInput as any;
    const partnerUser = users.find(
      (u) =>
        u.partnerId === partnerId ||
        (u.partnerId && normalizePartnerId(u.partnerId) === normalizePartnerId(partnerId)),
    );
    if (partnerUser && typeof newPassword === 'string' && newPassword.length >= 8) {
      void resetUserPassword(partnerUser.id, newPassword).then((err) => window.alert(err ? err : 'Partner password updated.'));
    } else if (typeof newPassword === 'string' && newPassword.length > 0 && newPassword.length < 8) {
      window.alert('Password must be at least 8 characters.');
    }
    setPartners((prev) =>
      prev.map((p) => {
        if (p.id === partnerId) {
          return { ...p, ...updated };
        }
        return p;
      })
    );

    // Keep associated user account synchronized
    setUsers((prev) =>
      prev.map((u) => {
        if (u.partnerId === partnerId || (u.partnerId && normalizePartnerId(u.partnerId) === normalizePartnerId(partnerId))) {
          return {
            ...u,
            name: updated.businessName ? `${updated.businessName} (Admin)` : u.name,
            email: updated.email || u.email,
            phone: updated.phone || u.phone,
            partnerBusinessName: updated.businessName || u.partnerBusinessName,
            username: updated.username || (u as any).username,
          };
        }
        return u;
      })
    );
    if (partnerUser) {
      api(`/api/users/${partnerUser.id}`, {
        method: 'PUT',
        json: {
          name: updated.businessName ? `${updated.businessName} (Admin)` : undefined,
          email: updated.email || undefined,
          phone: updated.phone || undefined,
          partnerBusinessName: updated.businessName || undefined,
          username: updated.username || undefined,
        },
      }).catch(() => undefined);
    }

    addNotification({
      title: `B2B Partner Updated 🏢`,
      description: `Partner account ${updated.businessName || partnerId} details successfully updated.`,
      type: 'partner',
      read: false,
      time: 'Just now',
    });
  };

  const togglePartnerStatus = (partnerId: string) => {
    let nextStatus: 'Active' | 'Deactive' = 'Active';
    let partnerBizName = '';

    setPartners((prev) =>
      prev.map((p) => {
        if (p.id === partnerId) {
          nextStatus = p.status === 'Active' ? 'Deactive' : 'Active';
          partnerBizName = p.businessName;
          return { ...p, status: nextStatus };
        }
        return p;
      })
    );

    addNotification({
      title: nextStatus === 'Active' ? 'Partner Activated ✅' : 'Partner Deactivated ⏸️',
      description: `B2B Partner "${partnerBizName || partnerId}" is now ${nextStatus === 'Active' ? 'Active (Ready for Leads)' : 'Deactivated (Portal Suspended)'}.`,
      type: 'partner',
      read: false,
      time: 'Just now',
    });
  };

  // Center / Branch (C-Channel) Management
  const addCenter = (centerData: Partial<CenterBranch> & { name: string; city: string; state: string }): CenterBranch => {
    let unitNo = centerData.unitNo;
    if (!unitNo) {
      const existingUnits = centers.map((c) => parseInt(c.unitNo || '0', 10)).filter((n) => !isNaN(n));
      const maxUnit = existingUnits.length > 0 ? Math.max(...existingUnits) : 0;
      unitNo = String(maxUnit + 1).padStart(2, '0');
    }
    const code = centerData.code ? normalizeCenterId(centerData.code) : `VM${unitNo}C`;

    const newCenter: CenterBranch = {
      code,
      unitNo,
      name: centerData.name,
      city: centerData.city,
      state: centerData.state,
      isHeadOffice: centerData.isHeadOffice || false,
      address: centerData.address || `${centerData.city}, ${centerData.state}`,
      phone: centerData.phone || '+91 98000 11223',
      email: centerData.email || `center.${centerData.city.toLowerCase().replace(/\s+/g, '')}@vidyamarg.com`,
      managerName: centerData.managerName || 'Center Manager',
      managerPhone: centerData.managerPhone || '+91 98000 11223',
      managerEmail: centerData.managerEmail || centerData.email,
      status: centerData.status || 'Active',
      counsellorsCount: centerData.counsellorsCount || 1,
      admissionsTarget: centerData.admissionsTarget || 25,
      establishedDate: centerData.establishedDate || new Date().toISOString().split('T')[0],
      notes: centerData.notes || '',
    };

    setCenters((prev) => {
      const updated = [...prev, newCenter];
      return updated;
    });

    addNotification({
      title: `New Center / Branch Added 🏛️`,
      description: `${newCenter.name} [${newCenter.code}] registered in C-Channel.`,
      type: 'system',
      read: false,
      time: 'Just now',
    });

    return newCenter;
  };

  const updateCenter = (code: string, updated: Partial<CenterBranch>) => {
    const normCode = normalizeCenterId(code);
    setCenters((prev) => {
      const next = prev.map((c) => {
        if (normalizeCenterId(c.code) === normCode) {
          return { ...c, ...updated };
        }
        return c;
      });
      return next;
    });

    if (normalizeCenterId(currentCenter.code) === normCode) {
      setCurrentCenterState((prev) => ({ ...prev, ...updated }));
    }

    addNotification({
      title: `Branch Details Updated 🏛️`,
      description: `Center [${normCode}] details were successfully updated.`,
      type: 'system',
      read: false,
      time: 'Just now',
    });
  };

  const deleteCenter = (code: string) => {
    const normCode = normalizeCenterId(code);
    setCenters((prev) => {
      const next = prev.filter((c) => normalizeCenterId(c.code) !== normCode);
      return next;
    });

    addNotification({
      title: `Branch Removed 🏛️`,
      description: `Center [${normCode}] was removed from C-Channel network.`,
      type: 'system',
      read: false,
      time: 'Just now',
    });
  };

  const toggleCenterStatus = (code: string) => {
    const normCode = normalizeCenterId(code);
    setCenters((prev) => {
      const next = prev.map((c) => {
        if (normalizeCenterId(c.code) === normCode) {
          const nextStatus: 'Active' | 'Inactive' = c.status === 'Active' ? 'Inactive' : 'Active';
          return { ...c, status: nextStatus };
        }
        return c;
      });
      return next;
    });
  };

  // Staff & Admin / Counsellor User Management
  const apiError = (e: any) => {
    window.alert(e?.message || 'Something went wrong');
  };

  const refreshUsers = async () => {
    try {
      const r = await api<{ users: User[] }>('/api/users');
      setUsers(r.users.map(normalizeUser));
    } catch {
      /* ignore */
    }
  };

  const addUser = async (userData: Partial<User> & { name: string; email: string; role: Role; password: string }): Promise<User | null> => {
    const payload: any = {
      name: userData.name,
      email: userData.email,
      password: userData.password,
      role: userData.role,
      phone: userData.phone,
      avatar: userData.avatar,
      partnerId: userData.partnerId,
      partnerBusinessName: userData.partnerBusinessName,
      username: (userData as any).username || undefined,
      assignedCourseTypes: userData.assignedCourseTypes || (userData.role === 'COUNSELLOR' ? ['Online MBA', 'Online MCA'] : undefined),
      assignedCenterCode: userData.assignedCenterCode || currentCenter.code,
      assignedCenterName: userData.assignedCenterName || centers.find((c) => c.code === (userData.assignedCenterCode || currentCenter.code))?.name || currentCenter.name,
      status: userData.status || 'Active',
      admissionTarget: userData.admissionTarget || (userData.role === 'COUNSELLOR' ? 15 : undefined),
      designation: userData.designation || (userData.role === 'SUPER_ADMIN' ? 'Super Admin' : userData.role === 'ADMIN' ? 'Operations Admin' : userData.role === 'COUNSELLOR' ? 'Academic Counsellor' : undefined),
      department: userData.department,
      joiningDate: userData.joiningDate || new Date().toISOString().split('T')[0],
      whatsappSenderMode: userData.whatsappSenderMode || 'CENTRAL_DESK',
      whatsappNumber: userData.whatsappNumber || userData.phone,
      whatsappDeviceName: userData.whatsappDeviceName,
    };
    try {
      const r = await api<{ user: User }>('/api/users', { method: 'POST', json: payload });
      const created = normalizeUser(r.user);
      setUsers((prev) => [...prev.filter((u) => u.id !== created.id), created]);
      addNotification({
        title: `New User Added 👤`,
        description: `${created.name} registered as ${created.role.replace('_', ' ')}.`,
        type: 'system',
        read: false,
        time: 'Just now',
      });
      return created;
    } catch (e) {
      apiError(e);
      return null;
    }
  };

  const updateUser = async (userId: string, updated: Partial<User>) => {
    try {
      const r = await api<{ user: User }>(`/api/users/${userId}`, { method: 'PUT', json: updated });
      const u = normalizeUser(r.user);
      setUsers((prev) => prev.map((x) => (x.id === userId ? u : x)));
      if (currentUser.id === userId) setCurrentUser(u);
      addNotification({
        title: `User Updated 👤`,
        description: `Account details for ${u.name} were updated.`,
        type: 'system',
        read: false,
        time: 'Just now',
      });
    } catch (e) {
      apiError(e);
    }
  };

  const deleteUser = async (userId: string) => {
    try {
      await api(`/api/users/${userId}`, { method: 'DELETE' });
      setUsers((prev) => prev.filter((u) => u.id !== userId));
      addNotification({
        title: `User Removed 👤`,
        description: `User account [${userId}] was removed.`,
        type: 'system',
        read: false,
        time: 'Just now',
      });
    } catch (e) {
      apiError(e);
    }
  };

  const toggleUserStatus = async (userId: string) => {
    const target = users.find((u) => u.id === userId);
    if (!target) return;
    await updateUser(userId, { status: target.status === 'Active' ? 'Inactive' : 'Active' });
  };

  const addUniversity = (uni: Omit<University, 'id' | 'totalCoursesCount'>) => {
    const id = `UNI-${uni.shortName.toUpperCase().replace(/\s+/g, '')}`;
    const newUni: University = {
      ...uni,
      id,
      totalCoursesCount: 0,
      website: uni.website || 'https://vidyamarg.com',
      resellerLink: uni.resellerLink || `https://vidyamarg.com/apply/${uni.shortName.toLowerCase().replace(/\s+/g, '')}?ref=reseller`,
    };
    setUniversities((prev) => [newUni, ...prev]);
  };

  const updateUniversity = (uniId: string, updated: Partial<University>) => {
    setUniversities((prev) =>
      prev.map((u) => (u.id === uniId ? { ...u, ...updated } : u))
    );
  };

  const deleteUniversity = (uniId: string) => {
    setUniversities((prev) => prev.filter((u) => u.id !== uniId));
    // also remove courses associated with this university
    setCourses((prev) => prev.filter((c) => c.universityId !== uniId));
  };

  const toggleFavoriteUniversity = (uniId: string) => {
    setUniversities((prev) =>
      prev.map((u) => (u.id === uniId ? { ...u, isFavorite: !u.isFavorite } : u))
    );
  };

  const addCourse = (course: Omit<Course, 'id' | 'feeHistory'>) => {
    const id = `CRS-${Date.now()}`;
    const newCourse: Course = {
      id,
      feeHistory: [
        {
          version: 'v1.0 (Initial)',
          effectiveFrom: new Date().toISOString().split('T')[0],
          totalFee: course.totalFee,
          registrationFee: course.registrationFee,
          examFee: course.examFee,
          updatedBy: currentUser.name,
        },
      ],
      ...course,
    };
    setCourses((prev) => [newCourse, ...prev]);

    // Update totalCoursesCount on parent university
    setUniversities((prev) =>
      prev.map((u) =>
        u.id === course.universityId
          ? { ...u, totalCoursesCount: (u.totalCoursesCount || 0) + 1 }
          : u
      )
    );
  };

  const updateCourse = (courseId: string, updated: Partial<Course>) => {
    setCourses((prev) =>
      prev.map((c) => {
        if (c.id !== courseId) return c;
        const feeChanged =
          updated.totalFee !== undefined && updated.totalFee !== c.totalFee;
        const newHistory = feeChanged
          ? [
              {
                version: `v${(c.feeHistory?.length || 1) + 1}.0 (Revision)`,
                effectiveFrom: new Date().toISOString().split('T')[0],
                totalFee: updated.totalFee || c.totalFee,
                registrationFee: updated.registrationFee ?? c.registrationFee,
                examFee: updated.examFee ?? c.examFee,
                updatedBy: currentUser.name,
              },
              ...(c.feeHistory || []),
            ]
          : c.feeHistory || [];

        return { ...c, ...updated, feeHistory: newHistory };
      })
    );
  };

  const deleteCourse = (courseId: string) => {
    const toDelete = courses.find((c) => c.id === courseId);
    setCourses((prev) => prev.filter((c) => c.id !== courseId));
    if (toDelete) {
      setUniversities((prev) =>
        prev.map((u) =>
          u.id === toDelete.universityId
            ? { ...u, totalCoursesCount: Math.max(0, (u.totalCoursesCount || 1) - 1) }
            : u
        )
      );
    }
  };

  const importBatchData = (
    module: ImportModuleType,
    records: any[],
    updateExisting: boolean
  ): { success: number; updated: number; skipped: number; errors: string[] } => {
    let success = 0;
    let updated = 0;
    let skipped = 0;
    const errors: string[] = [];

    if (!Array.isArray(records) || records.length === 0) {
      return { success: 0, updated: 0, skipped: 0, errors: ['No valid records provided for import.'] };
    }

    if (module === 'universities') {
      records.forEach((row, idx) => {
        const name = row.university_name || row.name;
        const shortName = row.short_name || row.shortName || (name ? name.split(' ')[0] : `UNI-${idx + 1}`);
        const code = row.university_code || row.code || `${shortName.toUpperCase()}-ONL`;

        if (!name) {
          errors.push(`Row #${idx + 1}: University name is missing.`);
          skipped++;
          return;
        }

        const existingIdx = universities.findIndex(
          (u) =>
            u.code?.toLowerCase() === code.toLowerCase() ||
            u.name.toLowerCase() === name.toLowerCase() ||
            u.id.toLowerCase() === (row.id || '').toLowerCase()
        );

        if (existingIdx >= 0) {
          if (updateExisting) {
            setUniversities((prev) =>
              prev.map((u, i) =>
                i === existingIdx
                  ? {
                      ...u,
                      name: name || u.name,
                      shortName: shortName || u.shortName,
                      ugcStatus: row.ugc_status || row.ugcStatus || u.ugcStatus,
                      naacGrade: row.naac_grade || row.naacGrade || u.naacGrade,
                      website: row.website_url || row.website || u.website || 'https://vidyamarg.com',
                      resellerLink: row.reseller_link || row.resellerLink || u.resellerLink,
                      state: row.state || u.state,
                      location: row.city || row.location || u.location,
                    }
                  : u
              )
            );
            updated++;
          } else {
            skipped++;
          }
        } else {
          const newUni: University = {
            id: `UNI-${code.replace(/\s+/g, '')}`,
            name,
            shortName,
            code,
            logo: row.logo_url || row.logo || 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=120&auto=format&fit=crop&q=80',
            website: row.website_url || row.website || 'https://vidyamarg.com',
            admissionUrl: row.admission_url || `https://vidyamarg.com/apply/${shortName.toLowerCase()}`,
            resellerLink: row.reseller_link || `https://vidyamarg.com/apply/${shortName.toLowerCase()}?ref=reseller`,
            location: row.city || row.location || 'New Delhi',
            state: row.state || 'Delhi',
            type: (row.institution_type as any) || (row.ownership as any) || 'Private',
            ugcStatus: row.ugc_status || 'UGC-DEB Approved',
            naacGrade: row.naac_grade || 'A+',
            nirfRank: row.nirf_rank || 'Top 50 University',
            description: row.description || `${name} accredited academic programs.`,
            admissionStatus: (row.admission_status as any) || 'Open',
            applicationStart: '2026-06-01',
            applicationEnd: '2026-11-30',
            brochureUrl: row.brochure_url || 'https://vidyamarg.com/brochures/guide.pdf',
            totalCoursesCount: 0,
            status: 'Active',
          };
          setUniversities((prev) => [newUni, ...prev]);
          success++;
        }
      });
    } else if (module === 'courses') {
      records.forEach((row, idx) => {
        const title = row.course_name || row.title;
        const uniCode = row.university_code || row.universityCode;
        const targetUni = universities.find(
          (u) =>
            (uniCode && u.code.toLowerCase() === uniCode.toLowerCase()) ||
            (row.university_name && u.name.toLowerCase().includes(row.university_name.toLowerCase()))
        ) || universities[0];

        if (!title || !targetUni) {
          errors.push(`Row #${idx + 1}: Course title or matching university not found.`);
          skipped++;
          return;
        }

        const code = row.course_code || row.code || `${targetUni.shortName.toUpperCase()}-${title.substring(0, 3).toUpperCase()}`;
        const existingIdx = courses.findIndex(
          (c) => c.universityId === targetUni.id && (c.code.toLowerCase() === code.toLowerCase() || c.title.toLowerCase() === title.toLowerCase())
        );

        if (existingIdx >= 0) {
          if (updateExisting) {
            setCourses((prev) =>
              prev.map((c, i) =>
                i === existingIdx
                  ? {
                      ...c,
                      totalFee: parseInt(row.total_fee || row.totalFee) || c.totalFee,
                      semesterFee: parseInt(row.semester_fee || row.semesterFee) || c.semesterFee,
                      eligibility: row.eligibility || c.eligibility,
                      duration: row.duration || c.duration,
                    }
                  : c
              )
            );
            updated++;
          } else {
            skipped++;
          }
        } else {
          const newCourse: Course = {
            id: `CRS-${Date.now()}-${idx}`,
            universityId: targetUni.id,
            universityName: targetUni.name,
            title,
            code,
            duration: row.duration || '2 Years',
            mode: (row.study_mode as any) || 'Online',
            eligibility: row.eligibility || 'Graduation with min 50% marks',
            totalFee: parseInt(row.total_fee || row.totalFee) || 160000,
            registrationFee: parseInt(row.registration_fee || row.registrationFee) || 1500,
            examFee: parseInt(row.exam_fee || row.examFee) || 0,
            semesterFee: parseInt(row.semester_fee || row.semesterFee) || 40000,
            emiAvailable: true,
            loanAvailable: true,
            loanPartners: ['Avanse', 'GrayQuest'],
            scholarshipUpto: parseInt(row.scholarship_amount) || 15000,
            brochureUrl: row.brochure_url || 'https://vidyamarg.com/brochures/syllabus.pdf',
            feeHistory: [
              {
                version: 'v1.0 (Imported)',
                effectiveFrom: new Date().toISOString().split('T')[0],
                totalFee: parseInt(row.total_fee || row.totalFee) || 160000,
                registrationFee: 1500,
                examFee: 0,
                updatedBy: currentUser.name,
              },
            ],
          };
          setCourses((prev) => [newCourse, ...prev]);
          success++;
        }
      });
    } else if (module === 'leads') {
      records.forEach((row, idx) => {
        const studentName = row.student_name || row.studentName || row.name;
        const phone = row.phone || row.mobile || row.contact_number;
        const email = row.email || '';
        if (!studentName || !phone) {
          errors.push(`Row #${idx + 1}: Student Name or Phone is missing.`);
          skipped++;
          return;
        }
        const partnerId = currentUser.role === 'B2B_PARTNER' ? currentUser.partnerId : (row.partner_id || undefined);
        const isPartnerLead = !!partnerId;
        const channel: 'P' | 'C' = isPartnerLead ? 'P' : 'C';
        const centerCode = isPartnerLead ? undefined : (row.center_code || currentCenter.code || '01C');
        const unitNo = isPartnerLead ? undefined : (centerCode ? centerCode.replace(/[^0-9]/g, '') : '01');

        const rawStudentId = row.student_id || row.studentId;
        const studentId = rawStudentId
          ? standardizeStudentId(rawStudentId, partnerId, channel, unitNo)
          : generateStudentId({
              channel,
              partnerNo: partnerId,
              centerNo: unitNo,
              existingIds: leads.map((l) => l.studentId),
            });

        const existingIdx = leads.findIndex(
          (l) => l.studentId === studentId || l.phone === phone
        );

        if (existingIdx >= 0) {
          if (updateExisting) {
            setLeads((prev) =>
              prev.map((l, i) =>
                i === existingIdx
                  ? {
                      ...l,
                      studentName: studentName || l.studentName,
                      email: email || l.email,
                      interestedCourse: row.interested_course || row.course || l.interestedCourse,
                      preferredUniversity: row.preferred_university || row.university || l.preferredUniversity,
                      stage: (row.stage as any) || l.stage,
                    }
                  : l
              )
            );
            updated++;
          } else {
            skipped++;
          }
        } else {
          const newLead: Lead = {
            id: studentId,
            studentId,
            channel,
            centerCode,
            studentName,
            phone,
            whatsapp: row.whatsapp || phone,
            email,
            city: row.city || 'Patna',
            district: row.district || row.city || 'Patna',
            state: row.state || 'Bihar',
            qualification: row.qualification || 'Graduation',
            passingYear: row.passing_year || row.passingYear || '2024',
            interestedCourse: row.interested_course || row.course || 'Online MBA',
            preferredUniversity: row.preferred_university || row.university || 'Amity University Online',
            budget: row.budget || '₹1,50,000 - ₹2,00,000',
            mode: (row.study_mode as any) || (row.mode as any) || 'Online',
            source: (row.source as any) || (currentUser.role === 'B2B_PARTNER' ? 'B2B Partner' : 'Website'),
            partnerId: currentUser.role === 'B2B_PARTNER' ? currentUser.partnerId : (row.partner_id || undefined),
            partnerName: currentUser.role === 'B2B_PARTNER' ? currentUser.partnerBusinessName : (row.partner_name || undefined),
            stage: (row.stage as any) || 'NEW',
            leadScore: 80,
            scoreCategory: '🔥 HOT',
            assignedCounsellorId: 'USR-COUNSELLOR-1',
            assignedCounsellorName: 'Rahul Sharma',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            totalFee: parseInt(row.total_fee || row.totalFee) || 175000,
            expectedCommission: 25000,
            notes: ['Imported via Vidya Marg Smart Import Center'],
            activities: [
              {
                id: `ACT-${Date.now()}-${idx}`,
                timestamp: new Date().toLocaleString('en-IN'),
                type: 'status_change',
                title: 'Lead Imported',
                description: `Imported by ${currentUser.name}`,
                performedBy: currentUser.name,
                role: currentUser.role,
              },
            ],
            callLogs: [],
            whatsappHistory: [],
            emails: [],
            documents: [],
            payments: [],
          };
          setLeads((prev) => [newLead, ...prev]);
          success++;
        }
      });
    } else if (module === 'partners') {
      records.forEach((row, idx) => {
        const businessName = row.business_name || row.businessName || row.company;
        const partnerName = row.partner_name || row.partnerName || row.name;
        const phone = row.phone || row.mobile;
        if (!businessName || !phone) {
          errors.push(`Row #${idx + 1}: Business Name or Phone is missing.`);
          skipped++;
          return;
        }
        const id = normalizePartnerId(row.partner_id || row.id || `VM${String(partners.length + idx + 1).padStart(2, '0')}P`);
        const existingIdx = partners.findIndex((p) => p.id === id || p.phone === phone);

        if (existingIdx >= 0) {
          if (updateExisting) {
            setPartners((prev) =>
              prev.map((p, i) =>
                i === existingIdx
                  ? {
                      ...p,
                      businessName: businessName || p.businessName,
                      partnerName: partnerName || p.partnerName,
                      email: row.email || p.email,
                      state: row.state || p.state,
                      district: row.district || row.city || p.district,
                      defaultPSharePercent:
                        parseFloat(row.default_pshare_percent || row.defaultPSharePercent) ||
                        p.defaultPSharePercent,
                    }
                  : p
              )
            );
            updated++;
          } else {
            skipped++;
          }
        } else {
          const newPartner: B2BPartner = {
            id,
            businessName,
            partnerName: partnerName || businessName,
            phone,
            whatsapp: row.whatsapp || phone,
            email: row.email || `${id.toLowerCase()}@partner.in`,
            state: row.state || 'Delhi',
            district: row.district || row.city || 'Central Delhi',
            address: row.address || 'Commercial Hub, Office #402',
            username:
              row.username ||
              `${businessName.substring(0, 3).toUpperCase()}${Math.floor(1000 + Math.random() * 9000)}`,
            status: 'Active',
            joiningDate: new Date().toISOString().split('T')[0],
            totalLeadsCount: 0,
            applicationsCount: 0,
            admissionsCount: 0,
            totalCommissionEarned: 0,
            commissionPaid: 0,
            commissionPending: 0,
            pShareRate: `${row.default_pshare_percent || 15}% Course Fee`,
            defaultPSharePercent: parseFloat(row.default_pshare_percent) || 15,
          };
          setPartners((prev) => [newPartner, ...prev]);
          success++;
        }
      });
    } else if (module === 'commission_rules') {
      records.forEach((row, idx) => {
        const uName = row.university_name || row.universityName;
        const cTitle = row.course_title || row.courseName || row.course_name;
        if (!uName || !cTitle) {
          errors.push(`Row #${idx + 1}: University name or Course title is required.`);
          skipped++;
          return;
        }
        const uShare = parseFloat(row.university_share_percent || row.university_share || 25);
        const pShare = parseFloat(row.partner_pshare_percent || row.partner_share || 15);
        const vmMargin = uShare - pShare;
        const id = row.rule_id || `RULE-IMP-${Date.now()}-${idx}`;
        const newRule: CommissionRule = {
          id,
          universityId: row.university_id || 'UNI-AMITY',
          universityName: uName,
          courseId: row.course_id || 'CRS-AMITY-MBA',
          courseTitle: cTitle,
          partnerId: row.partner_id || 'ALL',
          partnerName:
            row.partner_name ||
            (row.partner_id === 'ALL' || !row.partner_id
              ? 'All Partners (Default)'
              : row.partner_id),
          universityShareType: 'PERCENTAGE',
          universityShareValue: uShare,
          partnerPShareType: 'PERCENTAGE',
          partnerPShareValue: pShare,
          vidyaMargMarginValue: vmMargin,
          effectiveDate: new Date().toISOString().split('T')[0],
          status: 'Active',
          notes: row.notes || 'Imported commission rule',
        };
        setCommissionRules((prev) => [newRule, ...prev]);
        success++;
      });
    } else {
      success = records.length;
    }

    return { success, updated, skipped, errors };
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const toggleNotificationRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: !n.read } : n)));
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const deleteNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const clearNotifications = () => {
    setNotifications([]);
  };

  const addNotification = (notif: Omit<NotificationItem, 'id' | 'time'> & { id?: string; time?: string }) => {
    const newNotif: NotificationItem = {
      id: notif.id || `NOTIF-${Date.now()}`,
      title: notif.title,
      description: notif.description,
      time: notif.time || 'Just now',
      read: notif.read ?? false,
      type: notif.type || 'system',
      linkToLeadId: notif.linkToLeadId,
      studentName: notif.studentName,
      actorName: notif.actorName,
      priority: notif.priority || 'normal',
      createdAt: notif.createdAt || new Date().toISOString(),
    };
    setNotifications((prev) => [newNotif, ...prev]);
  };


  return (
    <CRMContext.Provider
      value={{
        currentUser,
        users,
        leads,
        filteredLeadsForUser,
        universities,
        courses,
        partners,
        commissions,
        filteredCommissionsForUser,
        commissionRules,
        notifications,
        sourceROI,
        activeView,
        setActiveView,
        selectedLeadId,
        setSelectedLeadId,
        globalSearchQuery,
        setGlobalSearchQuery,
        isSearchModalOpen,
        setIsSearchModalOpen,
        isMilesWebModalOpen,
        setIsMilesWebModalOpen,
        isSubmitLeadModalOpen,
        setIsSubmitLeadModalOpen,
        isMobileMenuOpen,
        setIsMobileMenuOpen,
        isImportExportModalOpen,
        setIsImportExportModalOpen,
        importExportInitialModule,
        setImportExportInitialModule,
        importExportDefaultTab,
        setImportExportDefaultTab,
        openImportExportModal,
        isWhatsAppWebModalOpen,
        setIsWhatsAppWebModalOpen,
        whatsAppWebStudentId,
        setWhatsAppWebStudentId,
        whatsAppWebPrefillText,
        setWhatsAppWebPrefillText,
        openWhatsAppWebModal,
        openWhatsAppWebDesk,
        appendWhatsAppMessage,
        removeOptimisticWhatsAppMessages,
        deleteWhatsAppMessage,
        quickReplies,
        addQuickReply,
        updateQuickReply,
        deleteQuickReply,
        updateUserWhatsAppConfig,
        updateLead,
        deleteLead,
        moveLeadStage,
        submitB2BLead,
        submitWebsiteLead,
        addLeadNote,
        addCallLog,
        sendWhatsAppMessage,
        scheduleFollowUp,
        updateDocumentStatus,
        addStudentDocument,
        addPaymentRecord,
        updateCommissionStatus,
        addCommissionRule,
        updateCommissionRule,
        deleteCommissionRule,
        calculateCommissionSplit,
        addB2BPartner,
        updateB2BPartner,
        togglePartnerStatus,
        addUniversity,
        updateUniversity,
        deleteUniversity,
        toggleFavoriteUniversity,
        addCourse,
        updateCourse,
        deleteCourse,
        importBatchData,
        markNotificationRead,
        markAllNotificationsRead,
        toggleNotificationRead,
        deleteNotification,
        clearNotifications,
        addNotification,
        centers,
        currentCenter,
        setCurrentCenter,
        addCenter,
        updateCenter,
        deleteCenter,
        toggleCenterStatus,
        addUser,
        updateUser,
        deleteUser,
        toggleUserStatus,
        isLoggedOut,
        authStatus,
        isHydrated,
        syncError,
        syncNow,
        logout,
        login,
        changePassword,
        resetUserPassword,
        isUserAccountModalOpen,
        setIsUserAccountModalOpen,
      }}
    >
      {children}
    </CRMContext.Provider>
  );
};

export const useCRM = () => {
  const context = useContext(CRMContext);
  if (!context) {
    throw new Error('useCRM must be used within a CRMProvider');
  }
  return context;
};
