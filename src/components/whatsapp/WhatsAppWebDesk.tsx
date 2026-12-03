'use client'

import React, { useState, useEffect, useMemo, useRef } from 'react';
import QRCode from 'qrcode';
import { useCRM } from '../../context/CRMContext';
import { LeadStage, Lead, WhatsAppSenderMode } from '../../types/crm';
import { formatWaBubbleTime, formatWaListTime, getLastWhatsAppTs } from '../../utils/waTime';
import {
  MessageSquare,
  QrCode,
  Smartphone,
  Send,
  ExternalLink,
  CheckCircle2,
  Copy,
  Check,
  RefreshCw,
  Search,
  User,
  ShieldCheck,
  PhoneCall,
  Laptop,
  CheckCheck,
  Wifi,
  BatteryCharging,
  PlusCircle,
  Download,
  CheckCircle,
  Info,
  LogOut,
  ChevronRight,
  AlertTriangle,
  Settings,
  Sparkles,
  MessageCircle,
  Calendar,
  FileText,
  CreditCard,
  Paperclip,
  Smile,
  X,
  Filter,
  Clock,
  ArrowRight,
  BookOpen,
  Phone,
  FileCheck2,
  Coins,
  PartyPopper,
  GraduationCap,
  Maximize2,
  Minimize2,
  Bell,
  Play,
  CalendarClock,
} from 'lucide-react';
import { StudentIdBadge } from '../common/StudentIdBadge';
import { MessageTicks } from '../common/MessageTicks';
import { WhatsAppGatewayPanel } from './WhatsAppGatewayPanel';
import { useWhatsAppGateway, useWaMessages, type WaDbMessage } from '../../services/whatsappGateway';
import { dedupeWhatsAppHistory } from '../../utils/normalizeLead';

interface QuickCoachingTemplate {
  id: string;
  icon: any;
  title: string;
  category: string;
  text: string;
}

const COACHING_TEMPLATES: QuickCoachingTemplate[] = [
  {
    id: 'welcome',
    icon: Sparkles,
    title: 'Welcome & Counseling Intro',
    category: 'Intro',
    text: `Hello {student_name}, greetings from Vidya Marg! 🎓\n\nThank you for your enquiry regarding {course} at {university}. I am your Senior Academic Counselor {counsellor_name}.\n\nYour student reference code is: {student_id}.\n\nWould 11:30 AM or 3:00 PM today be convenient for a quick 5-minute call to discuss eligibility, semester fees, and approved online learning mode?`,
  },
  {
    id: 'prospectus',
    icon: BookOpen,
    title: 'Brochure & Syllabus Delivery',
    category: 'Curriculum',
    text: `Dear {student_name},\n\nHere are the official curriculum details for {course} at {university}:\n\n✅ Accreditations: UGC-DEB Entitled / NAAC A+\n✅ Total Academic Fee: {fee}\n✅ 0% Interest EMI Financing Available\n\n📥 Download Official Brochure & Syllabus:\nhttps://vidyamarg.com/brochures/{course}\n\nPlease reply "YES" once reviewed to reserve your scholarship seat.`,
  },
  {
    id: 'docs',
    icon: FileCheck2,
    title: 'Pending Documents Checklist',
    category: 'Verification',
    text: `Namaste {student_name} ji! 🙏\n\nTo process your provisional admission for {course} at {university}, please share scanned copies/clear photos of the following documents on this WhatsApp chat:\n\n1. 10th & 12th Marksheets\n2. Graduation Marksheets (if applicable)\n3. Aadhaar Card (Front & Back)\n4. Passport-size Photo\n\nYour Student ID: {student_id}. We will issue provisional eligibility within 2 hours.`,
  },
  {
    id: 'fees',
    icon: Coins,
    title: 'Fee Payment & 0% EMI Notice',
    category: 'Payment',
    text: `Hello {student_name},\n\nGood news! Your eligibility for {course} at {university} has been verified by the admissions committee.\n\n💳 Academic Fee: {fee}\n🎯 0% Interest EMI: Easy monthly installments available via Avanse & GrayQuest.\n\nKindly complete your registration fee payment to generate your university student roll number.`,
  },
  {
    id: 'confirmed',
    icon: PartyPopper,
    title: 'Admission Confirmed Congratulation',
    category: 'Enrollment',
    text: `🎉 Congratulations {student_name}!\n\nYour admission in {course} at {university} is officially CONFIRMED! Welcome to Vidya Marg!\n\nStudent Enrollment Code: {student_id}\nLMS Portal Access & login credentials will be delivered to your registered email.\n\nFor any academic queries, our student helpdesk is available 24x7.`,
  },
  {
    id: 'demo_class',
    icon: GraduationCap,
    title: 'Live Online Demo Class Pass',
    category: 'Academic',
    text: `Dear {student_name},\n\nYou are cordially invited to an exclusive Live Faculty Demo Session for {course} at {university}.\n\n📅 Date: Today at 5:00 PM\n👨‍🏫 Lead Academic Mentor: Dr. Alok Mathur\n🔗 Live Meeting Link: https://vidyamarg.com/live-demo/{student_id}\n\nPlease join 5 minutes early to test your audio & video connection.`,
  },
  {
    id: 'followup',
    icon: Clock,
    title: 'Scholarship Batch Deadline',
    category: 'Follow-up',
    text: `Hi {student_name},\n\nJust checking in regarding your application for {course} at {university}.\n\n⚠️ The early-bird academic scholarship worth ₹15,000 for this semester batch closes on 15th October.\n\nLet me know if you need any assistance with document submission or fee installment setup today.`,
  },
];

const EMOJI_LIST = ['🎓', '📚', '✍️', '💼', '✅', '💳', '🎉', '📞', '📍', '🕒', '💡', '🚀', '🙏', '🔥', '🎯', '📄'];

export const WhatsAppWebDesk: React.FC = () => {
  const {
    currentUser,
    filteredLeadsForUser,
    leads,
    whatsAppWebStudentId,
    setWhatsAppWebStudentId,
    whatsAppWebPrefillText,
    setWhatsAppWebPrefillText,
    sendWhatsAppMessage,
    updateLead,
    moveLeadStage,
    setSelectedLeadId,
    setActiveView,
    addNotification,
    updateUserWhatsAppConfig,
    syncNow,
  } = useCRM();

  // Real WhatsApp gateway (linked device)
  const gw = useWhatsAppGateway();
  const [liveError, setLiveError] = useState<string>('');

  // --------------------------------------------------------------------------
  // Primary Navigation Tabs (The beloved Old Version Tabs)
  // --------------------------------------------------------------------------
  const [activeTab, setActiveTab] = useState<'chat' | 'queue' | 'device' | 'embedded'>('chat');

  // Dispatch mode: 'web' opens web.whatsapp.com, 'app' opens wa.me / app
  const [dispatchMode, setDispatchMode] = useState<'web' | 'app'>(() => {
    return (localStorage.getItem('vm_wa_mode') as 'web' | 'app') || 'web';
  });

  // Multi-Login & Sender Line Selection
  const [senderMode, setSenderMode] = useState<WhatsAppSenderMode>(() => {
    if (currentUser.role === 'B2B_PARTNER') return 'OWN_NUMBER';
    return currentUser.whatsappSenderMode || 'CENTRAL_DESK';
  });

  const [counsellorPhone, setCounsellorPhone] = useState<string>(() => {
    return (
      localStorage.getItem('vm_wa_business_phone') ||
      currentUser.whatsappNumber ||
      currentUser.phone ||
      '+91 99050 86662'
    );
  });

  const [partnerAgencyPhone, setPartnerAgencyPhone] = useState<string>(() => {
    return currentUser.whatsappNumber || currentUser.phone || '+91 94312 99881';
  });

  // --------------------------------------------------------------------------
  // Multi-Device Pairing State Machine
  // --------------------------------------------------------------------------
  // 'disconnected' | 'syncing' | 'connected'
  const [connectionStatus, setConnectionStatus] = useState<'disconnected' | 'syncing' | 'connected'>('disconnected');

  // Follow the real gateway state (no more fake "connected")
  useEffect(() => {
    setConnectionStatus(
      gw.connected ? 'connected' : gw.status.state === 'CONNECTING' || gw.status.state === 'QR' ? 'syncing' : 'disconnected'
    );
  }, [gw.connected, gw.status.state]);

  const [syncProgress, setSyncProgress] = useState<number>(100);
  const [syncStepText, setSyncStepText] = useState<string>('Session active');
  const [qrCodeUrl, setQrCodeUrl] = useState<string>('');
  const [qrCountdown, setQrCountdown] = useState<number>(30);
  const [qrHash, setQrHash] = useState<string>(() => Math.random().toString(36).substring(2, 10));
  const [pairingMethod, setPairingMethod] = useState<'qr' | 'code'>('qr');
  const [phonePairingCode, setPhonePairingCode] = useState<string>('VDYM-8862');
  const [pairingInputPhone, setPairingInputPhone] = useState<string>('+91 99050 86662');
  const [isGeneratingCode, setIsGeneratingCode] = useState<boolean>(false);
  const [copiedCode, setCopiedCode] = useState<boolean>(false);
  const [saveNotice, setSaveNotice] = useState<string>('');

  // --------------------------------------------------------------------------
  // Direct Chat & Recipient States
  // --------------------------------------------------------------------------
  const [searchStudent, setSearchStudent] = useState<string>('');
  const [selectedStudentId, setSelectedStudentId] = useState<string>(() => {
    return whatsAppWebStudentId || (filteredLeadsForUser.length > 0 ? filteredLeadsForUser[0].id : '');
  });
  const [isManualInput, setIsManualInput] = useState<boolean>(false);
  const [manualPhone, setManualPhone] = useState<string>('');
  const [messageBody, setMessageBody] = useState<string>(() => whatsAppWebPrefillText || '');
  const [copiedText, setCopiedText] = useState<boolean>(false);
  const [justLogged, setJustLogged] = useState<boolean>(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState<boolean>(false);
  const [selectedAttachment, setSelectedAttachment] = useState<string | null>(null);
  const [autoReplyEnabled, setAutoReplyEnabled] = useState<boolean>(true);
  const [isTypingSimulated, setIsTypingSimulated] = useState<boolean>(false);

  // --------------------------------------------------------------------------
  // Fast 1-by-1 Queue States
  // --------------------------------------------------------------------------
  const [queueStageFilter, setQueueStageFilter] = useState<string>('ALL');
  const [queueSearch, setQueueSearch] = useState<string>('');
  const [contactedSet, setContactedSet] = useState<Set<string>>(new Set());

  // --------------------------------------------------------------------------
  // Embedded Split Workspace Filter & Search
  // --------------------------------------------------------------------------
  const [embeddedSearch, setEmbeddedSearch] = useState<string>('');
  const [embeddedFilter, setEmbeddedFilter] = useState<'all' | 'unread' | 'fee' | 'docs'>('all');
  const [chatInputText, setChatInputText] = useState<string>('');

  const chatBottomRef = useRef<HTMLDivElement>(null);
  const embeddedChatBottomRef = useRef<HTMLDivElement>(null);

  // Sync external prefill & selected student if changed in CRMContext
  useEffect(() => {
    if (whatsAppWebStudentId) {
      setSelectedStudentId(whatsAppWebStudentId);
    }
    if (whatsAppWebPrefillText) {
      setMessageBody(whatsAppWebPrefillText);
    }
  }, [whatsAppWebStudentId, whatsAppWebPrefillText]);

  // Selected student resolution
  const selectedStudent = useMemo(() => {
    return filteredLeadsForUser.find((s) => s.id === selectedStudentId) || filteredLeadsForUser[0];
  }, [filteredLeadsForUser, selectedStudentId]);

  // Generate dynamic QR Code using qrcode library
  useEffect(() => {
    let isCancelled = false;
    const generateQr = async () => {
      try {
        const payload = `2@${qrHash},${Date.now()},WA-VIDYA-MARG-DESK-SECURE,+919905086662,baileys-multi-device`;
        const url = await QRCode.toDataURL(payload, {
          width: 260,
          margin: 1.5,
          color: {
            dark: '#0f172a',
            light: '#ffffff',
          },
          errorCorrectionLevel: 'M',
        });
        if (!isCancelled) {
          setQrCodeUrl(url);
        }
      } catch (err) {
        console.error('Error generating QR code:', err);
      }
    };

    generateQr();

    return () => {
      isCancelled = true;
    };
  }, [qrHash]);

  // Countdown timer for realistic WhatsApp Web QR refresh
  useEffect(() => {
    if (connectionStatus !== 'disconnected' && activeTab !== 'device') return;
    const timer = setInterval(() => {
      setQrCountdown((prev) => {
        if (prev <= 1) {
          setQrHash(Math.random().toString(36).substring(2, 10));
          return 30;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [connectionStatus, activeTab]);

  // Template text formatting helper
  const formatText = (templateText: string, leadTarget?: Lead) => {
    const student = leadTarget || selectedStudent;
    if (!student || isManualInput) return templateText;
    const feeFormatted = student.totalFee ? `₹${student.totalFee.toLocaleString('en-IN')}` : '₹1,20,000';
    return templateText
      .replace(/{student_name}/g, student.studentName || 'Student')
      .replace(/{student_id}/g, student.studentId || 'VM01C260001')
      .replace(/{course}/g, student.interestedCourse || 'Higher Studies')
      .replace(/{university}/g, student.preferredUniversity || 'Vidya Marg Partner University')
      .replace(/{fee}/g, feeFormatted)
      .replace(/{counsellor_name}/g, student.assignedCounsellorName || currentUser.name || 'Admissions Counselor');
  };

  // Set default message when student changes and message is empty
  useEffect(() => {
    if (!messageBody && selectedStudent) {
      setMessageBody(formatText(COACHING_TEMPLATES[0].text));
    }
  }, [selectedStudentId]);

  // Format clean international phone number (+91)
  const getCleanPhone = (targetPhone?: string) => {
    const raw = isManualInput
      ? manualPhone
      : targetPhone || selectedStudent?.whatsapp || selectedStudent?.phone || '';
    const digits = raw.replace(/\D/g, '');
    if (digits.length === 10) return `91${digits}`;
    if (digits.length > 10 && digits.startsWith('91')) return digits;
    if (digits.length > 10) return digits;
    return digits;
  };

  // --------------------------------------------------------------------------
  // Core Dispatch Actions (100% Working)
  // --------------------------------------------------------------------------

  // 1. Launch in WhatsApp Web or App directly
  // Send through the real linked WhatsApp (no browser tab). Message is saved into the lead history.
  const sendLive = async (phone: string, text: string) => {
    setLiveError('');
    try {
      const sent = await gw.client.sendText(phone, text);
      void sent;
      setTimeout(() => void syncNow(), 800); // server already saved it into the lead history
      setJustLogged(true);
      setTimeout(() => setJustLogged(false), 3000);
      return true;
    } catch (e: any) {
      setLiveError(e?.message || 'Send failed');
      alert(e?.message || 'WhatsApp send failed');
      return false;
    }
  };

  const handleLaunchWhatsApp = (studentLead?: Lead, customText?: string) => {
    const phone = getCleanPhone(studentLead?.phone);
    if (!phone || phone.length < 10) {
      alert('Please enter or select a valid 10-digit mobile number.');
      return;
    }

    const textToSend = customText !== undefined ? customText : messageBody;

    if (gw.connected) {
      const id = studentLead?.id || selectedStudent?.id;
      if (id) {
        // Optimistic bubble immediately (single tick → double on API success)
        sendWhatsAppMessage(id, textToSend, 'counsellor');
        setContactedSet((prev) => new Set(prev).add(id));
        setJustLogged(true);
        setTimeout(() => setJustLogged(false), 3000);
        setTimeout(() => {
          try {
            refreshDbMessages();
          } catch { /* ignore */ }
        }, 900);
      } else {
        void sendLive(phone, textToSend);
      }
      return;
    }
    const encodedText = encodeURIComponent(textToSend);

    // If dispatchMode is 'web': open WhatsApp Web directly
    // If dispatchMode is 'app': open wa.me / whatsapp://
    const finalUrl =
      dispatchMode === 'web'
        ? `https://web.whatsapp.com/send?phone=${phone}&text=${encodedText}`
        : `https://wa.me/${phone}?text=${encodedText}`;

    window.open(finalUrl, '_blank', 'noopener,noreferrer');

    // Auto-log interaction in CRM
    const targetLeadId = studentLead?.id || selectedStudent?.id;
    if (targetLeadId) {
      sendWhatsAppMessage(targetLeadId, textToSend, 'counsellor');
      setJustLogged(true);
      setContactedSet((prev) => new Set(prev).add(targetLeadId));
      setTimeout(() => setJustLogged(false), 3000);
    }
  };

  // 2. Open pop-out dedicated WhatsApp Web window
  const handleOpenCompanionWindow = () => {
    const phone = getCleanPhone();
    const encoded = encodeURIComponent(messageBody);
    const targetUrl = phone
      ? `https://web.whatsapp.com/send?phone=${phone}&text=${encoded}`
      : 'https://web.whatsapp.com';
    const width = 1000;
    const height = 750;
    const left = window.screen.width - width - 40;
    const top = 60;
    window.open(
      targetUrl,
      'WhatsAppWebCompanion',
      `width=${width},height=${height},left=${left},top=${top},resizable=yes,scrollbars=yes,status=no`
    );
  };

  // 3. Send message in-desk & record in CRM lead activity
  const handleSendInDesk = (customLeadId?: string, overrideText?: string) => {
    const targetLeadId = customLeadId || selectedStudent?.id;
    const textToSend = overrideText || messageBody;

    if (!textToSend.trim()) return;
    if (!targetLeadId) {
      alert('Please select a student from CRM leads.');
      return;
    }

    if (gw.connected) {
      const target = leads.find((l) => l.id === targetLeadId) || selectedStudent;
      const phone = getCleanPhone(target?.whatsapp || target?.phone);
      if (!phone || phone.length < 10) {
        alert('This student has no valid WhatsApp number.');
        return;
      }
    }

    // Always show the bubble immediately (single tick). Gateway/API success flips to double tick.
    sendWhatsAppMessage(targetLeadId, textToSend, 'counsellor');
    if (!overrideText) {
      setMessageBody('');
    }
    setJustLogged(true);
    setTimeout(() => setJustLogged(false), 3000);

    // Scroll chat to bottom + refresh WA DB mirror shortly after send
    setTimeout(() => {
      chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
      embeddedChatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 50);
    if (gw.connected) {
      setTimeout(() => {
        try {
          refreshDbMessages();
        } catch { /* ignore */ }
      }, 900);
      return; // real two-way: no simulated student reply when gateway is linked
    }

    // Simulated 2-Way Reply (offline / demo desk only)
    if (autoReplyEnabled) {
      setIsTypingSimulated(true);
      setTimeout(() => {
        setIsTypingSimulated(false);
        const leadObj = leads.find((l) => l.id === targetLeadId) || selectedStudent;
        const studentName = leadObj?.studentName?.split(' ')[0] || 'Student';
        const simulatedResponses = [
          `Thank you counselor! I received the details. Let me discuss with my parents and I will confirm by 5 PM.`,
          `Understood. I have downloaded the brochure. Can you please also confirm if the semester exams are held online?`,
          `I have uploaded my 10th and 12th marksheets. Please check if they are verified.`,
          `Thanks! Could you also share the 0% interest EMI payment link so I can block my seat?`,
          `Yes, 3:00 PM today works great for the 5-minute call. Talk to you then!`,
        ];
        const randomReply =
          simulatedResponses[Math.floor(Math.random() * simulatedResponses.length)];
        sendWhatsAppMessage(targetLeadId, randomReply, 'student');

        addNotification({
          type: 'whatsapp',
          title: `WhatsApp from ${leadObj?.studentName || 'Student'}`,
          description: randomReply.substring(0, 70) + '...',
          read: false,
        });

        setTimeout(() => {
          chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
          embeddedChatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      }, 3200);
    }
  };

  // Copy text to clipboard
  const handleCopyText = () => {
    navigator.clipboard.writeText(messageBody);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2000);
  };

  // Manual save to CRM history
  const handleLogManual = () => {
    if (selectedStudent?.id && messageBody.trim()) {
      sendWhatsAppMessage(selectedStudent.id, messageBody, 'counsellor');
      setJustLogged(true);
      setTimeout(() => setJustLogged(false), 3000);
    }
  };

  // --------------------------------------------------------------------------
  // Pairing State Machine Triggers
  // --------------------------------------------------------------------------
  const handleSimulateScan = () => {
    setConnectionStatus('syncing');
    setSyncProgress(15);
    setSyncStepText('Scanning QR code & handshake with WhatsApp Web...');

    setTimeout(() => {
      setSyncProgress(55);
      setSyncStepText('Syncing cryptographic session keys & contact list...');
    }, 1200);

    setTimeout(() => {
      setSyncProgress(90);
      setSyncStepText('Loading student chats and activity history...');
    }, 2400);

    setTimeout(() => {
      setSyncProgress(100);
      setSyncStepText('Connected successfully to +91 99050 86662');
      setConnectionStatus('connected');
      localStorage.setItem('vm_wa_md_state', 'connected');
      setSaveNotice('Multi-Device session linked! WhatsApp Web Desk is active.');
      setTimeout(() => setSaveNotice(''), 4000);
    }, 3200);
  };

  const handleDisconnect = () => {
    setConnectionStatus('disconnected');
    localStorage.setItem('vm_wa_md_state', 'disconnected');
    setSyncProgress(0);
    setSaveNotice('Device unlinked. Session ended.');
    setTimeout(() => setSaveNotice(''), 3000);
  };

  const handleGeneratePhoneCode = () => {
    setIsGeneratingCode(true);
    setTimeout(() => {
      const code = `VM-${Math.random().toString(36).substring(2, 6).toUpperCase()}-${Math.floor(
        1000 + Math.random() * 9000
      )}`;
      setPhonePairingCode(code);
      setIsGeneratingCode(false);
    }, 800);
  };

  // --------------------------------------------------------------------------
  // Filtered Queues & Students
  // --------------------------------------------------------------------------
  const batchStudents = useMemo(() => {
    return (filteredLeadsForUser || []).filter((l) => {
      const matchesStage = queueStageFilter === 'ALL' || l.stage === queueStageFilter;
      const matchesSearch =
        !queueSearch ||
        String(l.studentName || '').toLowerCase().includes(queueSearch.toLowerCase()) ||
        String(l.phone || '').includes(queueSearch) ||
        String(l.studentId || '').toLowerCase().includes(queueSearch.toLowerCase()) ||
        String(l.interestedCourse || '').toLowerCase().includes(queueSearch.toLowerCase());
      return matchesStage && matchesSearch;
    });
  }, [filteredLeadsForUser, queueStageFilter, queueSearch]);

  const activeMessages = dedupeWhatsAppHistory(selectedStudent?.whatsappHistory || []);

  // -------------------------------------------------------------------------
  // Real-time message polling from WhatsApp gateway DB
  // chatKey = phone digits with country code (e.g. "919905086662")
  // -------------------------------------------------------------------------
  const activeChatKey = (() => {
    const candidates = [selectedStudent?.whatsapp, selectedStudent?.phone].filter(Boolean) as string[];
    for (const raw of candidates) {
      const d = String(raw).replace(/\D/g, '');
      if (d.length === 10) return '91' + d;
      if (d.length >= 11) return d;
    }
    return '';
  })();

  const {
    messages: dbMessages,
    loading: dbLoading,
    loadingOlder: dbLoadingOlder,
    hasMore: dbHasMore,
    loadOlder: loadOlderDbMessages,
    refresh: refreshDbMessages,
  } = useWaMessages(activeChatKey || null);

  const chatScrollRef = useRef<HTMLDivElement>(null);
  const embeddedScrollRef = useRef<HTMLDivElement>(null);
  const stickToBottomRef = useRef(true);
  const prevChatKeyForScrollRef = useRef<string>('');
  const prevBubbleCountRef = useRef(0);
  const prevOldestIdRef = useRef<string>('');

  // Merge gateway DB + windowed CRM history (don't dump entire long CRM chat at once)
  type DeskBubble = {
    id: string;
    fromMe: boolean;
    text: string;
    ts: number;
    status?: string;
    pushName?: string | null;
    edited?: boolean;
    deleted?: boolean;
  };

  const deskBubbles: DeskBubble[] = React.useMemo(() => {
    const STATUS_RANK: Record<string, number> = {
      failed: 0,
      pending: 1,
      sent: 2,
      delivered: 3,
      read: 4,
    };

    const normalizeBubbleId = (id: string) => {
      if (!id) return id;
      if (id.startsWith('WA-optimistic-')) return id;
      if (id.startsWith('WA-')) return id.slice(3);
      return id;
    };

    const bubbleTs = (msg: { ts?: number; timestamp?: number | string }) => {
      if (typeof msg.ts === 'number' && Number.isFinite(msg.ts) && msg.ts > 0) return msg.ts;
      if (typeof msg.timestamp === 'number' && msg.timestamp > 0) return msg.timestamp;
      if (typeof msg.timestamp === 'string' && msg.timestamp) {
        const parsed = Date.parse(msg.timestamp);
        if (Number.isFinite(parsed) && parsed > 0) return parsed;
      }
      return 0;
    };

    const mergeBubble = (a: DeskBubble, b: DeskBubble): DeskBubble => {
      const aRank = STATUS_RANK[String(a.status || '').toLowerCase()] ?? 1;
      const bRank = STATUS_RANK[String(b.status || '').toLowerCase()] ?? 1;
      const higher = bRank >= aRank ? b : a;
      const lower = higher === b ? a : b;

      let id = higher.id;
      if (a.id.startsWith('WA-optimistic-') && !b.id.startsWith('WA-optimistic-')) id = b.id;
      else if (b.id.startsWith('WA-optimistic-') && !a.id.startsWith('WA-optimistic-')) id = a.id;
      else if (a.id.startsWith('WA-') && !b.id.startsWith('WA-') && !b.id.startsWith('WA-optimistic-')) id = b.id;
      else if (b.id.startsWith('WA-') && !a.id.startsWith('WA-') && !a.id.startsWith('WA-optimistic-')) id = a.id;

      return {
        ...lower,
        ...higher,
        id,
        text: higher.text || lower.text,
        ts: Math.max(a.ts || 0, b.ts || 0) || higher.ts || lower.ts,
        status: higher.status || lower.status,
        pushName: higher.pushName ?? lower.pushName,
        edited: !!(higher.edited || lower.edited),
        deleted: !!(higher.deleted || lower.deleted),
      };
    };

    const dbList = (dbMessages || []).filter((m) => m && !m.deleted);
    const oldestDbTs = dbList.length ? Math.min(...dbList.map((m) => m.ts)) : null;
    const newestDbTs = dbList.length ? Math.max(...dbList.map((m) => m.ts)) : null;

    const byNormId = new Map<string, DeskBubble>();
    const upsert = (b: DeskBubble) => {
      const key = normalizeBubbleId(b.id);
      const prev = byNormId.get(key);
      byNormId.set(key, prev ? mergeBubble(prev, b) : b);
    };

    const crmAsBubbles: DeskBubble[] = [];
    for (const msg of activeMessages) {
      if (!msg?.id) continue;
      crmAsBubbles.push({
        id: String(msg.id),
        fromMe: msg.sender !== 'student',
        text: String(msg.message || ''),
        ts: bubbleTs(msg),
        status: msg.status,
      });
    }

    if (dbList.length === 0) {
      for (const b of crmAsBubbles.slice(-40)) upsert(b);
    } else {
      for (const b of crmAsBubbles) {
        const isOptimistic = b.id.startsWith('WA-optimistic-');
        const inWindow =
          oldestDbTs != null &&
          newestDbTs != null &&
          (b.ts === 0 || (b.ts >= oldestDbTs - 5_000 && b.ts <= newestDbTs + 120_000));
        if (isOptimistic || inWindow) upsert(b);
      }
      for (const msg of dbList) {
        upsert({
          id: msg.id,
          fromMe: msg.fromMe,
          text: msg.text,
          ts: msg.ts,
          status: msg.status,
          pushName: msg.pushName,
          edited: msg.edited,
          deleted: msg.deleted,
        });
      }
    }

    // Final content collapse: optimistic + CRM WA-id + DB raw id → one bubble
    const sorted = Array.from(byNormId.values()).sort((a, b) => (a.ts || 0) - (b.ts || 0));
    const out: DeskBubble[] = [];
    for (const m of sorted) {
      if (m.deleted) continue;
      const twinAt = out.findIndex(
        (p) =>
          p.fromMe === m.fromMe &&
          String(p.text || '').trim() === String(m.text || '').trim() &&
          (p.ts === 0 || m.ts === 0 || Math.abs(p.ts - m.ts) < 120_000),
      );
      if (twinAt === -1) out.push(m);
      else out[twinAt] = mergeBubble(out[twinAt], m);
    }
    return out;
  }, [activeMessages, dbMessages]);
  const hasDeskMessages = deskBubbles.length > 0;

  const preserveScrollAndLoadOlder = React.useCallback(
    async (el: HTMLDivElement | null) => {
      if (!el || !dbHasMore || dbLoadingOlder) return;
      stickToBottomRef.current = false;
      const prevHeight = el.scrollHeight;
      const prevTop = el.scrollTop;
      const loaded = await loadOlderDbMessages();
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          const grow = el.scrollHeight - prevHeight;
          if (grow > 0) el.scrollTop = prevTop + grow;
          else if (loaded) el.scrollTop = prevTop;
        });
      });
    },
    [dbHasMore, dbLoadingOlder, loadOlderDbMessages],
  );

  const onChatScroll = React.useCallback(
    (el: HTMLDivElement | null) => {
      if (!el) return;
      const distBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
      stickToBottomRef.current = distBottom < 80;
      if (el.scrollTop < 120) void preserveScrollAndLoadOlder(el);
    },
    [preserveScrollAndLoadOlder],
  );

  // If first page doesn't fill the viewport, keep pulling older until it scrolls or ends
  React.useEffect(() => {
    if (dbLoading || dbLoadingOlder || !dbHasMore || !hasDeskMessages) return;
    const el = chatScrollRef.current || embeddedScrollRef.current;
    if (!el) return;
    if (el.scrollHeight <= el.clientHeight + 8) {
      void preserveScrollAndLoadOlder(el);
    }
  }, [dbMessages.length, dbHasMore, dbLoading, dbLoadingOlder, hasDeskMessages, preserveScrollAndLoadOlder]);

  // Scroll to bottom on chat switch / new bottom messages — not when prepending older
  React.useEffect(() => {
    const key = activeChatKey || '';
    const oldestId = deskBubbles[0]?.id || '';
    const count = deskBubbles.length;
    const chatChanged = key !== prevChatKeyForScrollRef.current;
    const prepended =
      !chatChanged &&
      oldestId &&
      prevOldestIdRef.current &&
      oldestId !== prevOldestIdRef.current &&
      count > prevBubbleCountRef.current;

    prevChatKeyForScrollRef.current = key;
    prevOldestIdRef.current = oldestId;
    prevBubbleCountRef.current = count;

    if (prepended) return;
    if (chatChanged) stickToBottomRef.current = true;
    if (chatChanged || stickToBottomRef.current) {
      requestAnimationFrame(() => {
        chatBottomRef.current?.scrollIntoView({ behavior: chatChanged ? 'auto' : 'smooth' });
        embeddedChatBottomRef.current?.scrollIntoView({ behavior: chatChanged ? 'auto' : 'smooth' });
      });
    }
  }, [activeChatKey, deskBubbles]);

  const renderHistoryTopBanner = (scrollEl: React.RefObject<HTMLDivElement | null>) => (
    <div className="flex flex-col items-center justify-center gap-1.5 py-2">
      {dbLoadingOlder && (
        <div className="flex items-center gap-2 text-zinc-700 dark:text-zinc-200">
          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
          <span className="text-[10px]">Loading older messages…</span>
        </div>
      )}
      {!dbLoadingOlder && dbHasMore && hasDeskMessages && (
        <button
          type="button"
          onClick={() => void preserveScrollAndLoadOlder(scrollEl.current)}
          className="text-[10px] px-2.5 py-1 rounded-full bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-100 border border-zinc-300 dark:border-zinc-700"
        >
          Load older messages
        </button>
      )}
      {!dbLoadingOlder && !dbHasMore && hasDeskMessages && (
        <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400 font-medium">
          Beginning of conversation · No more messages
        </span>
      )}
    </div>
  );

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-zinc-50 dark:bg-black text-zinc-900 dark:text-zinc-50 overflow-hidden">
      {/* ==================================================================== */}
      {/* 1. TOP HEADER & MULTI-DEVICE CONTROLS BAR (Old Version UI/UX)         */}
      {/* ==================================================================== */}
      <header className="shrink-0 bg-white dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800 px-3.5 sm:px-5 py-2.5 sm:py-3 shadow-lg z-20">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Left: Branding & Status */}
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-10 h-10 rounded-lg bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black flex items-center justify-center shadow-lg shadow-zinc-200 dark:shadow-black/40 ring-2 ring-zinc-200 dark:ring-zinc-800">
                <MessageSquare className="w-5 h-5 fill-current" />
              </div>
              <span
                className={`absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2 border-zinc-200 dark:border-zinc-800 ${connectionStatus === 'connected'
                  ? 'bg-zinc-700 ring-2 ring-zinc-300 animate-pulse'
                  : connectionStatus === 'syncing'
                    ? 'bg-zinc-100 dark:bg-zinc-900 animate-spin'
                    : 'bg-red-500'
                  }`}
              />
            </div>

            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-base sm:text-lg font-black text-zinc-900 dark:text-zinc-50 tracking-tight flex items-center gap-2">
                  <span>WhatsApp Web & Business Desk</span>
                </h1>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 font-mono font-bold border border-zinc-200 dark:border-zinc-800">
                  Non-API Direct • Multi-Device
                </span>
                {connectionStatus === 'connected' && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-200 flex items-center gap-1 font-mono">
                    <Wifi className="w-3 h-3 text-zinc-700 dark:text-zinc-200" />
                    <span>Live Linked</span>
                  </span>
                )}
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 line-clamp-1">
                Direct WhatsApp Web integration without costly Meta per-message tokens. Instant 1-click CRM sync.
              </p>
            </div>
          </div>

          {/* Right: Active Line Pill + Launch Mode Switcher + Action Buttons */}
          <div className="flex items-center gap-2 flex-wrap justify-between md:justify-end">
            {/* Active Line Pill */}
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-zinc-50 dark:bg-black/80 border border-zinc-200 dark:border-zinc-800 text-xs">
              <span
                className={`w-2 h-2 rounded-full ${connectionStatus === 'connected' ? 'bg-zinc-700 animate-pulse' : 'bg-zinc-100 dark:bg-zinc-900'
                  }`}
              />
              <span className="text-zinc-500 dark:text-zinc-400 text-[11px] hidden sm:inline">Active Line:</span>
              <span className="font-mono text-zinc-700 dark:text-zinc-200 font-bold text-xs">
                {currentUser.role === 'B2B_PARTNER'
                  ? `Partner: ${partnerAgencyPhone}`
                  : senderMode === 'CENTRAL_DESK'
                    ? '+91 99050 86662'
                    : counsellorPhone}
              </span>
              {connectionStatus === 'connected' && (
                <span className="text-[10px] text-zinc-500 dark:text-zinc-400 font-mono hidden lg:inline">
                  ⚡ 88%
                </span>
              )}
            </div>

            {/* Launch In: Switcher */}
            <div className="flex items-center bg-zinc-50 dark:bg-black rounded-xl p-0.5 border border-zinc-200 dark:border-zinc-800 text-[11px]">
              <button
                onClick={() => {
                  setDispatchMode('web');
                  localStorage.setItem('vm_wa_mode', 'web');
                }}
                className={`px-2.5 py-1 rounded-lg font-bold flex items-center gap-1 transition-all ${dispatchMode === 'web'
                  ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black shadow-sm'
                  : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-100 dark:text-zinc-100'
                  }`}
                title="Opens in web.whatsapp.com directly in your browser"
              >
                <Laptop className="w-3 h-3" />
                <span>Web.WA</span>
              </button>
              <button
                onClick={() => {
                  setDispatchMode('app');
                  localStorage.setItem('vm_wa_mode', 'app');
                }}
                className={`px-2.5 py-1 rounded-lg font-bold flex items-center gap-1 transition-all ${dispatchMode === 'app'
                  ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black shadow-sm'
                  : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-100 dark:text-zinc-100'
                  }`}
                title="Opens in WhatsApp Desktop app or mobile app via wa.me"
              >
                <Smartphone className="w-3 h-3" />
                <span>App / Desktop</span>
              </button>
            </div>

            {/* Pop-out Companion Window */}
            <button
              onClick={handleOpenCompanionWindow}
              className="px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-100 text-xs font-bold flex items-center gap-1.5 border border-zinc-300 dark:border-zinc-700 transition-colors shadow-sm active:scale-95"
              title="Open WhatsApp Web in a dedicated side-dock pop-out window"
            >
              <ExternalLink className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" />
              <span className="hidden sm:inline">Side Pop-out</span>
            </button>
          </div>
        </div>

        {/* Global Save Notice Banner */}
        {saveNotice && (
          <div className="mt-2 p-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-200 text-xs font-bold flex items-center gap-2 animate-in fade-in duration-200">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{saveNotice}</span>
          </div>
        )}
      </header>

      {/* ==================================================================== */}
      {/* 2. NAVIGATION TAB BAR (Direct Chat | Fast Queue | Device Link | Workspace) */}
      {/* ==================================================================== */}
      <nav className="shrink-0 bg-white dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800 px-3.5 sm:px-5 flex items-center justify-between overflow-x-auto gap-2">
        <div className="flex items-center gap-1">
          <button
            onClick={() => setActiveTab('chat')}
            className={`px-3.5 py-2.5 text-xs font-bold flex items-center gap-2 transition-all border-b-2 whitespace-nowrap ${activeTab === 'chat'
              ? 'border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 bg-zinc-50 dark:bg-black/60'
              : 'border-transparent text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-100 dark:text-zinc-100'
              }`}
          >
            <Send className="w-3.5 h-3.5" />
            <span>Direct Student Chat</span>
            {selectedStudent && (
              <span className="text-[10px] px-1.5 py-0.2 rounded-md bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 font-mono">
                {selectedStudent.studentName.split(' ')[0]}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('embedded')}
            className={`px-3.5 py-2.5 text-xs font-bold flex items-center gap-2 transition-all border-b-2 whitespace-nowrap ${activeTab === 'embedded'
              ? 'border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 bg-zinc-50 dark:bg-black/60'
              : 'border-transparent text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-100 dark:text-zinc-100'
              }`}
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>Embedded Split Desk</span>
            <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 font-mono font-bold">
              Live
            </span>
          </button>

          <button
            onClick={() => setActiveTab('queue')}
            className={`px-3.5 py-2.5 text-xs font-bold flex items-center gap-2 transition-all border-b-2 whitespace-nowrap ${activeTab === 'queue'
              ? 'border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 bg-zinc-50 dark:bg-black/60'
              : 'border-transparent text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-100 dark:text-zinc-100'
              }`}
          >
            <CheckCheck className="w-3.5 h-3.5" />
            <span>Fast 1-by-1 Queue</span>
            <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 font-mono">
              {batchStudents.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('device')}
            className={`px-3.5 py-2.5 text-xs font-bold flex items-center gap-2 transition-all border-b-2 whitespace-nowrap ${activeTab === 'device'
              ? 'border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 bg-zinc-50 dark:bg-black/60'
              : 'border-transparent text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-100 dark:text-zinc-100'
              }`}
          >
            <QrCode className="w-3.5 h-3.5" />
            <span>WhatsApp Web QR / Device Link</span>
            <span
              className={`w-2 h-2 rounded-full ${connectionStatus === 'connected' ? 'bg-zinc-700' : 'bg-zinc-100 dark:bg-zinc-900'
                }`}
            />
          </button>
        </div>

        {/* Quick Helpers */}
        <div className="flex items-center gap-2 py-1">
          <label className="text-[11px] text-zinc-500 dark:text-zinc-400 hidden xl:flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={autoReplyEnabled}
              onChange={(e) => setAutoReplyEnabled(e.target.checked)}
              className="rounded bg-zinc-50 dark:bg-black border-zinc-300 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300 focus:ring-0"
            />
            <span>Simulate Student Replies</span>
          </label>

          <button
            onClick={() => setActiveView('scheduler')}
            className="px-3 py-1.5 rounded-xl bg-[var(--vm-surface)] hover:from-zinc-800 hover:to-zinc-700 text-zinc-900 dark:text-zinc-50 font-bold text-xs flex items-center gap-1.5 shadow-md shadow-zinc-200 dark:shadow-black/40 active:scale-95 transition-all"
            title="Open WhatsApp Bulk Scheduler"
          >
            <CalendarClock className="w-3.5 h-3.5" />
            <span>Bulk Scheduler ↗</span>
          </button>
        </div>
      </nav>

      {/* ==================================================================== */}
      {/* 3. MAIN WORKSPACE CONTENT AREA                                        */}
      {/* ==================================================================== */}
      <div className="flex-1 min-h-0 overflow-y-auto p-3 sm:p-5">
        {/* ================================================================== */}
        {/* TAB 1: DIRECT STUDENT CHAT (THE BELOVED OLD VERSION DESK)           */}
        {/* ================================================================== */}
        {activeTab === 'chat' && (
          <div className="max-w-6xl mx-auto space-y-4">
            {/* Recipient Selection Bar */}
            <div className="p-3.5 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-2.5 shadow-md">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="text-xs font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
                  <User className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />
                  <span>Select Student Recipient from CRM</span>
                  <span className="text-[10px] text-zinc-500 dark:text-zinc-400 font-normal">
                    ({filteredLeadsForUser.length} leads in your roster)
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setIsManualInput(!isManualInput)}
                  className="text-xs text-zinc-700 dark:text-zinc-200 hover:text-zinc-800 dark:hover:text-zinc-100 dark:text-zinc-100 font-semibold underline flex items-center gap-1"
                >
                  {isManualInput ? '← Pick from CRM Leads' : '+ Enter Custom Phone Number'}
                </button>
              </div>

              {!isManualInput ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  <div className="relative">
                    <Search className="w-4 h-4 text-zinc-500 dark:text-zinc-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      placeholder="Search student by name, phone, course, or ID..."
                      value={searchStudent}
                      onChange={(e) => setSearchStudent(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-300 dark:border-zinc-700 text-xs text-zinc-900 dark:text-zinc-50 placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <select
                    value={selectedStudentId}
                    onChange={(e) => {
                      setSelectedStudentId(e.target.value);
                      const s = filteredLeadsForUser.find((l) => l.id === e.target.value);
                      if (s) {
                        setMessageBody(formatText(COACHING_TEMPLATES[0].text, s));
                      }
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-300 dark:border-zinc-700 text-xs text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-blue-500"
                  >
                    {filteredLeadsForUser
                      .filter(
                        (l) =>
                          !searchStudent ||
                          l.studentName.toLowerCase().includes(searchStudent.toLowerCase()) ||
                          l.phone.includes(searchStudent) ||
                          l.id.toLowerCase().includes(searchStudent.toLowerCase()) ||
                          l.interestedCourse.toLowerCase().includes(searchStudent.toLowerCase())
                      )
                      .map((lead) => (
                        <option key={lead.id} value={lead.id}>
                          {lead.studentName} ({lead.studentId}) — {lead.interestedCourse} (+91 {lead.phone})
                        </option>
                      ))}
                  </select>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 items-center">
                  <input
                    type="text"
                    placeholder="Enter 10-digit mobile number (e.g. 9905086662)"
                    value={manualPhone}
                    onChange={(e) => setManualPhone(e.target.value)}
                    className="px-3 py-2 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-300 dark:border-zinc-700 text-xs text-zinc-900 dark:text-zinc-50 font-mono placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:border-blue-500"
                  />
                  <div className="text-xs text-zinc-500 dark:text-zinc-400">
                    Dispatching to:{' '}
                    <span className="font-mono text-zinc-700 dark:text-zinc-200 font-bold">
                      +91 {manualPhone || '...'}
                    </span>
                  </div>
                </div>
              )}

              {/* Selected Student Profile Chip */}
              {!isManualInput && selectedStudent && (
                <div className="p-2.5 rounded-xl bg-zinc-50 dark:bg-black/80 border border-zinc-200 dark:border-zinc-800 flex items-center justify-between text-xs flex-wrap gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-zinc-900 dark:text-zinc-50 text-sm">{selectedStudent.studentName}</span>
                    <StudentIdBadge studentId={selectedStudent.studentId} size="xs" showBreakdown={true} copyable={true} />
                    <span className="text-zinc-500 dark:text-zinc-400">•</span>
                    <span className="text-zinc-700 dark:text-zinc-200">{selectedStudent.interestedCourse}</span>
                    <span className="text-zinc-500 dark:text-zinc-400">•</span>
                    <span className="text-zinc-700 dark:text-zinc-200 font-mono font-bold">
                      +91 {selectedStudent.phone}
                    </span>
                    <span className="text-zinc-500 dark:text-zinc-400">•</span>
                    <span className="text-zinc-500 dark:text-zinc-400">Fee: ₹{(selectedStudent.totalFee || 0).toLocaleString('en-IN')}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 font-semibold">
                      {selectedStudent.stage.replace(/_/g, ' ')}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedLeadId(selectedStudent.id)}
                      className="text-[11px] text-zinc-700 dark:text-zinc-200 hover:text-zinc-700 dark:text-zinc-200 font-bold flex items-center gap-0.5"
                    >
                      <span>Full CRM View</span>
                      <ChevronRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Quick Ready-Made Coaching Templates */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" />
                  <span>1-Click Coaching Templates (Auto-Personalized)</span>
                </span>
                <span className="text-[10px] text-zinc-500 dark:text-zinc-400">
                  Inserts name, course, university & fee automatically
                </span>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                {COACHING_TEMPLATES.map((tmpl) => {
                  const Icon = tmpl.icon;
                  return (
                    <button
                      key={tmpl.id}
                      type="button"
                      onClick={() => setMessageBody(formatText(tmpl.text))}
                      className="px-3 py-1.5 rounded-xl bg-white dark:bg-zinc-950 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 hover:text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800 hover:border-zinc-200 dark:border-zinc-800 text-xs font-semibold flex items-center gap-1.5 transition-all shadow-sm active:scale-95"
                    >
                      <Icon className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" />
                      <span>{tmpl.title}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Two-Way Message Stream & Composer Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              {/* Left/Main: Message Composer & Quick Actions (7 Cols) */}
              <div className="lg:col-span-7 space-y-3">
                <div className="p-4 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-3 shadow-md">
                  <div className="flex items-center justify-between text-xs">
                    <label className="text-xs font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" />
                      <span>Message Composer</span>
                    </label>
                    <span className="text-[10px] text-zinc-500 dark:text-zinc-400 font-mono">
                      {messageBody.length} characters • Shift+Enter for new line
                    </span>
                  </div>

                  <div className="relative">
                    <textarea
                      rows={7}
                      value={messageBody}
                      onChange={(e) => setMessageBody(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          handleSendInDesk();
                        }
                      }}
                      placeholder="Type your message here or pick a coaching template above..."
                      className="w-full p-3.5 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-50 leading-relaxed focus:outline-none focus:border-blue-500 font-sans shadow-inner select-text"
                    />

                    {/* Emoji Drawer Toggle */}
                    <div className="absolute right-3 bottom-3 flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                        className="p-1.5 rounded-lg bg-white dark:bg-zinc-950 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-100 dark:text-zinc-100 border border-zinc-300 dark:border-zinc-700 transition-colors"
                        title="Add emojis"
                      >
                        <Smile className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedAttachment(
                            selectedAttachment ? null : `${selectedStudent?.interestedCourse || 'Course'}_Curriculum_2025.pdf`
                          )
                        }
                        className={`p-1.5 rounded-lg border transition-colors ${selectedAttachment
                          ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border-zinc-200 dark:border-zinc-800'
                          : 'bg-white dark:bg-zinc-950 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 border-zinc-300 dark:border-zinc-700'
                          }`}
                        title="Attach curriculum PDF"
                      >
                        <Paperclip className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Attachment Pill if active */}
                  {selectedAttachment && (
                    <div className="p-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2 text-zinc-700 dark:text-zinc-200">
                        <FileText className="w-3.5 h-3.5" />
                        <span className="font-semibold">{selectedAttachment}</span>
                        <span className="text-[10px] text-zinc-500 dark:text-zinc-400">(2.4 MB PDF)</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedAttachment(null)}
                        className="text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}

                  {/* Emoji Quick Picker */}
                  {showEmojiPicker && (
                    <div className="p-2 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 flex items-center gap-1.5 flex-wrap animate-in fade-in duration-150">
                      {EMOJI_LIST.map((emoji) => (
                        <button
                          key={emoji}
                          type="button"
                          onClick={() => {
                            setMessageBody((prev) => prev + emoji);
                            setShowEmojiPicker(false);
                          }}
                          className="w-7 h-7 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 flex items-center justify-center text-sm transition-all"
                        >
                          {emoji}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Action Buttons Bar */}
                  <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 border-t border-zinc-200 dark:border-zinc-800">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleCopyText}
                        className="px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                      >
                        {copiedText ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" />
                            <span className="text-zinc-700 dark:text-zinc-200">Copied!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copy Text</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={handleLogManual}
                        className="px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                        title="Logs this message directly into CRM history"
                      >
                        {justLogged ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" />
                            <span className="text-zinc-700 dark:text-zinc-200">Saved in CRM!</span>
                          </>
                        ) : (
                          <span>Save History</span>
                        )}
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      {/* Send in Desk (Real In-App 2-Way) */}
                      <button
                        type="button"
                        onClick={() => handleSendInDesk()}
                        className="flex-1 sm:flex-initial px-4 py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800 text-xs font-bold flex items-center justify-center gap-2 transition-all active:scale-95"
                      >
                        <Send className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" />
                        <span>Send in Desk</span>
                      </button>

                      {/* Open in WhatsApp Web (100% Working) */}
                      <button
                        type="button"
                        onClick={() => handleLaunchWhatsApp()}
                        className="flex-1 sm:flex-initial px-5 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:text-black dark:hover:bg-white font-black text-xs flex items-center justify-center gap-2 shadow-lg shadow-zinc-200 dark:shadow-black/40 transition-all active:scale-95"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>
                          {dispatchMode === 'web' ? 'Open in WhatsApp Web' : 'Open in WhatsApp App'}
                        </span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right: Live Two-Way Chat Conversation Stream (5 Cols) */}
              <div className="lg:col-span-5 flex flex-col h-[420px] min-w-0 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 overflow-hidden shadow-md">
                {/* Chat Top Bar */}
                <div className="p-3 bg-zinc-50 dark:bg-black/90 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-2 min-w-0 shrink-0">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 font-bold flex items-center justify-center text-xs shrink-0 shadow-inner">
                      {selectedStudent?.studentName?.charAt(0) || 'S'}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-zinc-900 dark:text-zinc-50 leading-tight truncate">
                        {selectedStudent?.studentName || 'Student'}
                      </div>
                      <div className="text-[10px] text-zinc-700 dark:text-zinc-200 flex items-center gap-1 truncate">
                        <span className="w-1.5 h-1.5 rounded-full bg-zinc-700 animate-pulse shrink-0" />
                        <span className="truncate">Online • +91 {selectedStudent?.phone}</span>
                      </div>
                    </div>
                  </div>

                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 shrink-0">
                    {deskBubbles.length} messages
                  </span>
                </div>

                {/* Message Stream */}
                <div
                  ref={chatScrollRef}
                  onScroll={(e) => onChatScroll(e.currentTarget)}
                  className="flex-1 min-h-0 min-w-0 p-3 overflow-y-auto overflow-x-hidden space-y-3 bg-[var(--vm-surface)] scroll-smooth"
                >
                  <div className="flex items-center justify-center gap-1.5 py-0.5 px-3 rounded-full bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-[10px] text-zinc-500 dark:text-zinc-400 mx-auto w-fit shadow-sm">
                    TODAY • END-TO-END ENCRYPTED
                  </div>

                  {renderHistoryTopBanner(chatScrollRef)}

                  {dbLoading && !hasDeskMessages && (
                    <div className="flex items-center justify-center py-6 gap-2 text-zinc-700 dark:text-zinc-200">
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span className="text-xs">Loading latest messages...</span>
                    </div>
                  )}

                  {!hasDeskMessages && !dbLoading ? (
                    <div className="text-center py-10 space-y-2">
                      <MessageCircle className="w-8 h-8 text-zinc-400 dark:text-zinc-500 mx-auto" />
                      <div className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">No previous messages logged</div>
                      <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                        Type a message or select a coaching template above to start chatting.
                      </div>
                    </div>
                  ) : (
                    deskBubbles.map((msg) => {
                      const isMe = msg.fromMe;
                      const timeStr = new Date(msg.ts || Date.now()).toLocaleTimeString('en-IN', {
                        timeZone: 'Asia/Kolkata',
                        hour: '2-digit',
                        minute: '2-digit',
                        hour12: true,
                      });
                      return (
                        <div key={msg.id} className={`flex flex-col w-full min-w-0 ${isMe ? 'items-end' : 'items-start'}`}>
                          <div
                            className={`w-fit max-w-[85%] sm:max-w-md min-w-0 p-3 rounded-lg text-xs space-y-1 shadow-md leading-relaxed break-words ${isMe
                              ? 'bg-[var(--vm-surface)] text-zinc-600 dark:text-zinc-300 rounded-br-sm border border-zinc-200 dark:border-zinc-800'
                              : 'bg-white dark:bg-zinc-950 text-zinc-800 dark:text-zinc-100 rounded-bl-sm border border-zinc-200 dark:border-zinc-800'
                              }`}
                          >
                            {!isMe && msg.pushName && (
                              <div className="text-[10px] opacity-70 font-bold truncate">{msg.pushName}</div>
                            )}
                            <p className={`whitespace-pre-wrap break-words [overflow-wrap:anywhere] text-[11px] sm:text-xs ${msg.deleted ? 'italic text-zinc-500 dark:text-zinc-400' : ''}`}>
                              {msg.deleted ? '🚫 This message was deleted' : msg.text}
                            </p>
                            {msg.edited && <span className="text-[9px] opacity-60">(edited)</span>}
                            <div className="flex items-center justify-end gap-1 text-[9px] text-zinc-700 dark:text-zinc-200/80 pt-0.5">
                              <span className="font-mono">{timeStr}</span>
                              {isMe && <MessageTicks status={msg.status as any} className="w-3 h-3" />}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}

                  {/* Simulated typing indicator */}
                  {isTypingSimulated && (
                    <div className="flex items-center gap-1.5 p-2.5 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 w-fit text-zinc-700 dark:text-zinc-200 text-xs animate-pulse shadow-sm">
                      <span className="w-1.5 h-1.5 rounded-full bg-zinc-500" />
                      <span className="w-1.5 h-1.5 rounded-full bg-zinc-500" />
                      <span className="w-1.5 h-1.5 rounded-full bg-zinc-500" />
                      <span className="text-[10px] text-zinc-500 dark:text-zinc-400 ml-1">
                        {selectedStudent?.studentName?.split(' ')[0]} is typing...
                      </span>
                    </div>
                  )}

                  <div ref={chatBottomRef} />
                </div>

                {/* Quick Chat Bottom Bar */}
                <div className="p-2.5 bg-white dark:bg-zinc-950 border-t border-zinc-200 dark:border-zinc-800 flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="Quick reply in desk..."
                    value={chatInputText}
                    onChange={(e) => setChatInputText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        if (chatInputText.trim()) {
                          handleSendInDesk(selectedStudent?.id, chatInputText);
                          setChatInputText('');
                        }
                      }
                    }}
                    className="flex-1 px-3 py-1.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-50 placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (chatInputText.trim()) {
                        handleSendInDesk(selectedStudent?.id, chatInputText);
                        setChatInputText('');
                      }
                    }}
                    className="p-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:text-black dark:hover:bg-white transition-colors"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================================================================== */}
        {/* TAB 2: EMBEDDED SPLIT WORKSPACE (FULL-WIDTH WHATSAPP WEB FEEL)     */}
        {/* ================================================================== */}
        {activeTab === 'embedded' && (
          <div className="h-[680px] max-h-[80vh] rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 overflow-hidden flex flex-col shadow-2xl">
            {/* Top Workspace Bar */}
            <div className="p-2.5 bg-zinc-50 dark:bg-black border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between px-4">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-zinc-700 animate-pulse" />
                <span className="text-xs font-bold text-zinc-900 dark:text-zinc-50">
                  Embedded WhatsApp Web Workspace
                </span>
                <span className="text-[10px] text-zinc-500 dark:text-zinc-400 hidden sm:inline">
                  • 2-Way CRM Synced Active Dock
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleOpenCompanionWindow}
                  className="px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-xs text-zinc-800 dark:text-zinc-100 font-semibold flex items-center gap-1.5"
                >
                  <ExternalLink className="w-3 h-3 text-zinc-700 dark:text-zinc-200" />
                  <span>Launch Official web.whatsapp.com</span>
                </button>
              </div>
            </div>

            {/* Split 3-Column Body */}
            <div className="flex-1 min-h-0 min-w-0 flex divide-x divide-zinc-100 dark:divide-zinc-800 overflow-hidden">
              {/* Left Pane: Contacts & Recent Chats (300px) */}
              <div className="w-64 sm:w-72 shrink-0 min-w-0 flex flex-col bg-zinc-50 dark:bg-black/70 overflow-hidden">
                {/* Search in chats */}
                <div className="p-2.5 border-b border-zinc-200 dark:border-zinc-800">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      placeholder="Search or start new chat..."
                      value={embeddedSearch}
                      onChange={(e) => setEmbeddedSearch(e.target.value)}
                      className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 text-xs text-zinc-900 dark:text-zinc-50 placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                {/* Filter tags */}
                <div className="px-2.5 py-1.5 border-b border-zinc-200 dark:border-zinc-800 flex items-center gap-1 text-[11px] overflow-x-auto">
                  <button
                    onClick={() => setEmbeddedFilter('all')}
                    className={`px-2 py-0.5 rounded-md font-semibold ${embeddedFilter === 'all'
                      ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200'
                      : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-100 dark:text-zinc-100'
                      }`}
                  >
                    All ({filteredLeadsForUser.length})
                  </button>
                  <button
                    onClick={() => setEmbeddedFilter('unread')}
                    className={`px-2 py-0.5 rounded-md font-semibold ${embeddedFilter === 'unread'
                      ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200'
                      : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-100 dark:text-zinc-100'
                      }`}
                  >
                    Unread
                  </button>
                  <button
                    onClick={() => setEmbeddedFilter('fee')}
                    className={`px-2 py-0.5 rounded-md font-semibold ${embeddedFilter === 'fee'
                      ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200'
                      : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-100 dark:text-zinc-100'
                      }`}
                  >
                    Fee Due
                  </button>
                </div>

                {/* Chat list items */}
                <div className="flex-1 overflow-y-auto divide-y divide-zinc-100 dark:divide-zinc-800">
                  {[...filteredLeadsForUser]
                    .filter((l) => {
                      if (embeddedFilter === 'fee') return l.stage === 'FEE_PENDING';
                      if (!embeddedSearch) return true;
                      return (
                        l.studentName.toLowerCase().includes(embeddedSearch.toLowerCase()) ||
                        l.phone.includes(embeddedSearch) ||
                        l.interestedCourse.toLowerCase().includes(embeddedSearch.toLowerCase())
                      );
                    })
                    .sort((a, b) => getLastWhatsAppTs(b.whatsappHistory) - getLastWhatsAppTs(a.whatsappHistory))
                    .map((lead) => {
                      const isSelected = lead.id === selectedStudent?.id;
                      const waHistory = lead.whatsappHistory || [];
                      const lastMsg = waHistory[waHistory.length - 1];
                      return (
                        <div
                          key={lead.id}
                          onClick={() => setSelectedStudentId(lead.id)}
                          className={`p-3 flex items-start gap-2.5 cursor-pointer transition-colors ${isSelected
                            ? 'bg-zinc-100 dark:bg-zinc-900 border-l-4 border-zinc-300 dark:border-zinc-700'
                            : 'hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900/40 bg-transparent'
                            }`}
                        >
                          <div className="w-10 h-10 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 font-bold flex items-center justify-center shrink-0 text-xs shadow-inner">
                            {lead.studentName.charAt(0)}
                          </div>

                          <div className="flex-1 min-w-0 overflow-hidden">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-bold text-xs text-zinc-900 dark:text-zinc-50 truncate">
                                {lead.studentName}
                              </span>
                              <span className="text-[10px] text-zinc-500 dark:text-zinc-400 font-mono shrink-0">
                                {formatWaListTime(lastMsg)}
                              </span>
                            </div>

                            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate mt-0.5">
                              {lastMsg ? lastMsg.message : lead.interestedCourse}
                            </p>

                            <div className="flex items-center gap-1.5 mt-1 min-w-0">
                              <span className="text-[9px] px-1.5 py-0.2 rounded bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 font-mono truncate">
                                {lead.stage.replace(/_/g, ' ')}
                              </span>
                              <span className="text-[10px] text-zinc-700 dark:text-zinc-200 font-mono truncate">
                                +91 {lead.phone}
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>

              {/* Middle Pane: Active Conversation (Flex-1) */}
              <div className="flex-1 min-h-0 min-w-0 flex flex-col bg-white dark:bg-zinc-950 overflow-hidden">
                {/* Chat Header */}
                <div className="p-3 bg-zinc-50 dark:bg-black border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-2 min-w-0 shrink-0">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 font-bold flex items-center justify-center text-xs shrink-0 shadow-inner">
                      {selectedStudent?.studentName?.charAt(0) || 'S'}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-zinc-900 dark:text-zinc-50 truncate">
                        {selectedStudent?.studentName}
                      </div>
                      <div className="text-[10px] text-zinc-700 dark:text-zinc-200 flex items-center gap-1 font-mono truncate">
                        <span className="w-1.5 h-1.5 rounded-full bg-zinc-700 shrink-0" />
                        <span className="truncate">Online • +91 {selectedStudent?.phone}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleLaunchWhatsApp(selectedStudent)}
                      className="px-2.5 py-1 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:text-black dark:hover:bg-white text-xs font-bold flex items-center gap-1"
                    >
                      <ExternalLink className="w-3 h-3" />
                      <span className="hidden sm:inline">Open WA Web</span>
                    </button>
                  </div>
                </div>

                {/* Message Stream */}
                <div
                  ref={embeddedScrollRef}
                  onScroll={(e) => onChatScroll(e.currentTarget)}
                  className="flex-1 min-h-0 min-w-0 p-3 sm:p-4 overflow-y-auto overflow-x-hidden space-y-3 bg-[var(--vm-surface)] scroll-smooth"
                >
                  <div className="flex items-center justify-center gap-1.5 py-0.5 px-3 rounded-full bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-[10px] text-zinc-500 dark:text-zinc-400 mx-auto w-fit shadow-sm">
                    TODAY • 256-BIT ENCRYPTED
                  </div>

                  {renderHistoryTopBanner(embeddedScrollRef)}

                  {dbLoading && !hasDeskMessages && (
                    <div className="flex items-center justify-center py-6 gap-2 text-zinc-700 dark:text-zinc-200">
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span className="text-xs">Loading latest messages...</span>
                    </div>
                  )}

                  {deskBubbles.map((msg) => {
                    const isMe = msg.fromMe;
                    const timeStr = new Date(msg.ts || Date.now()).toLocaleTimeString('en-IN', {
                      timeZone: 'Asia/Kolkata',
                      hour: '2-digit',
                      minute: '2-digit',
                      hour12: true,
                    });
                    return (
                      <div key={msg.id} className={`flex flex-col w-full min-w-0 ${isMe ? 'items-end' : 'items-start'}`}>
                        <div
                          className={`w-fit max-w-[85%] sm:max-w-md min-w-0 p-3 rounded-lg text-xs space-y-1 shadow-md leading-relaxed break-words ${isMe
                            ? 'bg-[var(--vm-surface)] text-zinc-600 dark:text-zinc-300 rounded-br-sm border border-zinc-200 dark:border-zinc-800'
                            : 'bg-white dark:bg-zinc-950 text-zinc-800 dark:text-zinc-100 rounded-bl-sm border border-zinc-200 dark:border-zinc-800'
                            }`}
                        >
                          {!isMe && msg.pushName && (
                            <div className="text-[10px] opacity-70 font-bold truncate">{msg.pushName}</div>
                          )}
                          <p className={`whitespace-pre-wrap break-words [overflow-wrap:anywhere] text-[11px] sm:text-xs ${msg.deleted ? 'italic text-zinc-500 dark:text-zinc-400' : ''}`}>
                            {msg.deleted ? '🚫 This message was deleted' : msg.text}
                          </p>
                          {msg.edited && <span className="text-[9px] opacity-60">(edited)</span>}
                          <div className="flex items-center justify-end gap-1 text-[9px] text-zinc-700 dark:text-zinc-200/80 pt-0.5">
                            <span className="font-mono">{timeStr}</span>
                            {isMe && <MessageTicks status={msg.status as any} className="w-3 h-3" />}
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  {isTypingSimulated && (
                    <div className="flex items-center gap-1.5 p-2.5 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 w-fit text-zinc-700 dark:text-zinc-200 text-xs animate-pulse shadow-sm">
                      <span className="w-1.5 h-1.5 rounded-full bg-zinc-500" />
                      <span className="w-1.5 h-1.5 rounded-full bg-zinc-500" />
                      <span className="w-1.5 h-1.5 rounded-full bg-zinc-500" />
                      <span className="text-[10px] text-zinc-500 dark:text-zinc-400 ml-1">
                        {selectedStudent?.studentName?.split(' ')[0]} is typing...
                      </span>
                    </div>
                  )}

                  <div ref={embeddedChatBottomRef} />
                </div>

                {/* Input Bar */}
                <div className="p-3 bg-white dark:bg-zinc-950 border-t border-zinc-200 dark:border-zinc-800 flex items-center gap-2 min-w-0 shrink-0">
                  <input
                    type="text"
                    placeholder="Type message and press Enter..."
                    value={chatInputText}
                    onChange={(e) => setChatInputText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        if (chatInputText.trim()) {
                          handleSendInDesk(selectedStudent?.id, chatInputText);
                          setChatInputText('');
                        }
                      }
                    }}
                    className="flex-1 min-w-0 px-3.5 py-2 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-50 placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (chatInputText.trim()) {
                        handleSendInDesk(selectedStudent?.id, chatInputText);
                        setChatInputText('');
                      }
                    }}
                    className="px-4 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:text-black dark:hover:bg-white font-bold text-xs flex items-center gap-1.5 shrink-0"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Send</span>
                  </button>
                </div>
              </div>

              {/* Right Pane: Student CRM Profile Drawer (280px) */}
              <div className="w-64 xl:w-72 shrink-0 min-w-0 p-4 bg-zinc-50 dark:bg-black/80 flex-col space-y-4 overflow-y-auto overflow-x-hidden hidden lg:flex">
                <div className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" />
                  <span>Student CRM Profile</span>
                </div>

                {selectedStudent && (
                  <div className="space-y-3">
                    <div className="p-3 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-2">
                      <div className="font-extrabold text-sm text-zinc-900 dark:text-zinc-50">
                        {selectedStudent.studentName}
                      </div>
                      <div className="text-xs text-zinc-800 dark:text-zinc-100 font-mono">
                        {selectedStudent.studentId}
                      </div>
                      <div className="text-xs text-zinc-700 dark:text-zinc-200">
                        {selectedStudent.interestedCourse}
                      </div>
                      <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                        {selectedStudent.preferredUniversity}
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-2 text-xs">
                      <div className="flex justify-between">
                        <span className="text-zinc-500 dark:text-zinc-400">Total Fee:</span>
                        <span className="font-bold text-zinc-700 dark:text-zinc-200">
                          ₹{(selectedStudent.totalFee || 0).toLocaleString('en-IN')}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-zinc-500 dark:text-zinc-400">Stage:</span>
                        <span className="text-zinc-800 dark:text-zinc-100 font-semibold">
                          {selectedStudent.stage.replace(/_/g, ' ')}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-zinc-500 dark:text-zinc-400">Counsellor:</span>
                        <span className="text-zinc-700 dark:text-zinc-200">
                          {selectedStudent.assignedCounsellorName || currentUser.name}
                        </span>
                      </div>
                    </div>

                    {/* Quick Stage Update */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase">
                        Update CRM Stage
                      </label>
                      <select
                        value={selectedStudent.stage}
                        onChange={(e) => moveLeadStage(selectedStudent.id, e.target.value as LeadStage)}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 text-xs text-zinc-900 dark:text-zinc-50 focus:outline-none"
                      >
                        <option value="NEW">New Lead</option>
                        <option value="COUNSELLING">In Counselling</option>
                        <option value="DOCUMENTS_PENDING">Documents Pending</option>
                        <option value="FEE_PENDING">Fee Pending</option>
                        <option value="ADMISSION_CONFIRMED">Admission Confirmed</option>
                      </select>
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedLeadId(selectedStudent.id)}
                      className="w-full py-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <User className="w-3.5 h-3.5" />
                      <span>Open Full CRM Lead Dossier</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ================================================================== */}
        {/* TAB 3: FAST 1-BY-1 BATCH QUEUE (THE ANTI-BAN CRM DISPATCH)          */}
        {/* ================================================================== */}
        {activeTab === 'queue' && (
          <div className="max-w-6xl mx-auto space-y-4">
            <div className="p-4 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 flex items-center justify-between flex-wrap gap-3 shadow-md">
              <div>
                <h2 className="text-sm font-extrabold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />
                  <span>Anti-Ban 1-Click Fast Dispatch Queue</span>
                </h2>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                  Launches each student's chat in WhatsApp Web one-by-one. Completely safe from Meta automated bans.
                </p>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <input
                  type="text"
                  placeholder="Filter student queue..."
                  value={queueSearch}
                  onChange={(e) => setQueueSearch(e.target.value)}
                  className="px-3 py-1.5 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-300 dark:border-zinc-700 text-xs text-zinc-900 dark:text-zinc-50 placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:border-blue-500"
                />

                <select
                  value={queueStageFilter}
                  onChange={(e) => setQueueStageFilter(e.target.value)}
                  className="px-3 py-1.5 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-300 dark:border-zinc-700 text-xs text-zinc-900 dark:text-zinc-50 focus:outline-none"
                >
                  <option value="ALL">All Stages ({filteredLeadsForUser.length})</option>
                  <option value="NEW">New Leads</option>
                  <option value="COUNSELLING">In Counselling</option>
                  <option value="DOCUMENTS_PENDING">Documents Pending</option>
                  <option value="FEE_PENDING">Fee Pending</option>
                  <option value="ADMISSION_CONFIRMED">Admission Confirmed</option>
                </select>
              </div>
            </div>

            {/* Students Table */}
            <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-black overflow-hidden shadow-xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-zinc-50 dark:bg-black text-zinc-500 dark:text-zinc-400 text-[10px] uppercase font-bold sticky top-0 border-b border-zinc-200 dark:border-zinc-800">
                    <tr>
                      <th className="p-3">Student Name</th>
                      <th className="p-3">Mobile & WhatsApp</th>
                      <th className="p-3">Course & University</th>
                      <th className="p-3">CRM Stage</th>
                      <th className="p-3 text-center">Status</th>
                      <th className="p-3 text-right">Instant Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/70">
                    {batchStudents.map((lead) => {
                      const isContacted = contactedSet.has(lead.id) || (lead.whatsappHistory || []).length > 0;
                      return (
                        <tr key={lead.id} className="hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900/40 transition-colors">
                          <td className="p-3">
                            <div className="font-bold text-zinc-900 dark:text-zinc-50 text-xs">{lead.studentName}</div>
                            <div className="text-[10px] font-mono text-zinc-700 dark:text-zinc-200">{lead.studentId}</div>
                          </td>
                          <td className="p-3 font-mono text-zinc-700 dark:text-zinc-200 font-bold text-xs">
                            +91 {lead.phone}
                          </td>
                          <td className="p-3 text-zinc-700 dark:text-zinc-200">
                            <div className="font-medium">{lead.interestedCourse}</div>
                            <div className="text-[10px] text-zinc-500 dark:text-zinc-400">{lead.preferredUniversity}</div>
                          </td>
                          <td className="p-3">
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 font-semibold">
                              {lead.stage.replace(/_/g, ' ')}
                            </span>
                          </td>
                          <td className="p-3 text-center">
                            {isContacted ? (
                              <span className="text-[10px] px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 font-bold border border-zinc-200 dark:border-zinc-800">
                                Contacted
                              </span>
                            ) : (
                              <span className="text-[10px] px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400">
                                Pending
                              </span>
                            )}
                          </td>
                          <td className="p-3 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedStudentId(lead.id);
                                  setMessageBody(formatText(COACHING_TEMPLATES[0].text, lead));
                                  setActiveTab('chat');
                                }}
                                className="px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-100 font-bold text-xs"
                                title="Open in Direct Student Chat"
                              >
                                Edit
                              </button>

                              <button
                                type="button"
                                onClick={() => handleLaunchWhatsApp(lead, formatText(COACHING_TEMPLATES[0].text, lead))}
                                className="px-3 py-1 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:text-black dark:hover:bg-white font-black text-xs flex items-center gap-1 shadow-sm transition-all active:scale-95"
                              >
                                <Send className="w-3 h-3 fill-current" />
                                <span>Chat</span>
                              </button>
                            </div>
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

        {/* ================================================================== */}
        {/* TAB 4: WHATSAPP WEB QR / DEVICE LINK STATION                        */}
        {/* ================================================================== */}
        {activeTab === 'device' && (
          <div className="max-w-4xl mx-auto space-y-4">
            {/* Multi-Login Mode Selector */}
            <div className="p-4 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-3 shadow-xl">
              <div className="flex items-center justify-between flex-wrap gap-2 pb-2 border-b border-zinc-200 dark:border-zinc-800">
                <div>
                  <h3 className="text-sm font-extrabold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
                    <QrCode className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />
                    <span>WhatsApp Multi-Device Station & Multi-Login</span>
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                    Connect Vidya Marg's Central Master WhatsApp Business or your personal Counselor WhatsApp.
                  </p>
                </div>

                <span className="px-2.5 py-1 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 text-xs font-bold border border-zinc-200 dark:border-zinc-800 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-zinc-700 animate-pulse" />
                  <span>
                    {senderMode === 'CENTRAL_DESK'
                      ? 'Central Master (+91 99050 86662)'
                      : 'Personal Line Active'}
                  </span>
                </span>
              </div>

              {/* Mode Options Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {/* Option A: Central Master WhatsApp Business */}
                <div
                  onClick={() => {
                    setSenderMode('CENTRAL_DESK');
                    updateUserWhatsAppConfig(currentUser.id, {
                      whatsappSenderMode: 'CENTRAL_DESK',
                      whatsappQrLinked: true,
                    });
                    setSaveNotice('Switched to Central Master WhatsApp Business (+91 99050 86662)!');
                    setTimeout(() => setSaveNotice(''), 3000);
                  }}
                  className={`p-3.5 rounded-lg border cursor-pointer transition-all space-y-2 ${senderMode === 'CENTRAL_DESK'
                    ? 'bg-zinc-100 dark:bg-zinc-900 border-zinc-300 dark:border-zinc-700 ring-2 ring-zinc-200 dark:ring-zinc-800'
                    : 'bg-zinc-50 dark:bg-black border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:border-zinc-700'
                    }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-xl bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 flex items-center justify-center font-bold">
                        <QrCode className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="font-extrabold text-xs text-zinc-900 dark:text-zinc-50">
                          Option A: Central Master WhatsApp
                        </div>
                        <div className="text-[10px] text-zinc-500 dark:text-zinc-400">
                          Vidya Marg Official Desk
                        </div>
                      </div>
                    </div>
                    <div
                      className={`w-4 h-4 rounded-full border flex items-center justify-center ${senderMode === 'CENTRAL_DESK'
                        ? 'border-zinc-300 dark:border-zinc-700 bg-zinc-700'
                        : 'border-zinc-200 dark:border-zinc-800'
                        }`}
                    >
                      {senderMode === 'CENTRAL_DESK' && (
                        <Check className="w-2.5 h-2.5 text-white stroke-[3]" />
                      )}
                    </div>
                  </div>

                  <div className="p-2 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-[11px] space-y-1">
                    <div className="flex justify-between items-center text-zinc-700 dark:text-zinc-200">
                      <span>Central Number:</span>
                      <span className="font-mono text-zinc-700 dark:text-zinc-200 font-bold">+91 99050 86662</span>
                    </div>
                    <p className="text-[10px] text-zinc-500 dark:text-zinc-400">
                      Shared master desk for central student admissions and verification.
                    </p>
                  </div>
                </div>

                {/* Option B: Counselor Personal WhatsApp */}
                <div
                  onClick={() => {
                    setSenderMode('OWN_NUMBER');
                    updateUserWhatsAppConfig(currentUser.id, {
                      whatsappSenderMode: 'OWN_NUMBER',
                      whatsappNumber: counsellorPhone,
                    });
                    setSaveNotice('Switched to Personal Counselor WhatsApp line!');
                    setTimeout(() => setSaveNotice(''), 3000);
                  }}
                  className={`p-3.5 rounded-lg border cursor-pointer transition-all space-y-2 ${senderMode === 'OWN_NUMBER'
                    ? 'bg-zinc-100 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 ring-2 ring-zinc-300 dark:ring-zinc-700'
                    : 'bg-zinc-50 dark:bg-black border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:border-zinc-700'
                    }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-xl bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 flex items-center justify-center font-bold">
                        <Smartphone className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="font-extrabold text-xs text-zinc-900 dark:text-zinc-50">
                          Option B: Counselor Personal Line
                        </div>
                        <div className="text-[10px] text-zinc-500 dark:text-zinc-400">
                          Direct Assigned Mobile Number
                        </div>
                      </div>
                    </div>
                    <div
                      className={`w-4 h-4 rounded-full border flex items-center justify-center ${senderMode === 'OWN_NUMBER'
                        ? 'border-zinc-300 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-900'
                        : 'border-zinc-200 dark:border-zinc-800'
                        }`}
                    >
                      {senderMode === 'OWN_NUMBER' && (
                        <Check className="w-2.5 h-2.5 text-white stroke-[3]" />
                      )}
                    </div>
                  </div>

                  <div className="p-2 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-[11px] space-y-1">
                    <div className="flex justify-between items-center text-zinc-700 dark:text-zinc-200">
                      <span>Counselor Number:</span>
                      <span className="font-mono text-zinc-700 dark:text-zinc-200 font-bold">{counsellorPhone}</span>
                    </div>
                    <p className="text-[10px] text-zinc-500 dark:text-zinc-400">
                      Messages dispatch directly from your assigned number.
                    </p>
                  </div>
                </div>
              </div>

              {/* Real WhatsApp linking (Baileys gateway) */}
              <WhatsAppGatewayPanel />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// Helper Icon component for log out
function LogLogOutIcon(props: any) {
  return <LogOut {...props} />;
}
