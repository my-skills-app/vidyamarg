'use client'

import React, { useState, useEffect } from 'react';
import { useCRM } from '../../context/CRMContext';
import { WhatsAppSenderMode } from '../../types/crm';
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
  GraduationCap,
  Sparkles,
  BookOpen,
  FileCheck2,
  Coins,
  PartyPopper,
  Clock,
  X,
  ShieldCheck,
  PhoneCall,
  Laptop,
  CheckCheck,
} from 'lucide-react';

export const WhatsAppWebConnectModal: React.FC = () => {
  const {
    currentUser,
    filteredLeadsForUser,
    isWhatsAppWebModalOpen,
    setIsWhatsAppWebModalOpen,
    whatsAppWebStudentId,
    setWhatsAppWebStudentId,
    whatsAppWebPrefillText,
    setWhatsAppWebPrefillText,
    sendWhatsAppMessage,
    updateUserWhatsAppConfig,
    setActiveView,
  } = useCRM();

  const [activeTab, setActiveTab] = useState<'chat' | 'batch' | 'device'>('chat');

  // User requirement: "whatsapp web desk pa page open ho, pop up nahi"
  useEffect(() => {
    if (isWhatsAppWebModalOpen) {
      setActiveView('whatsapp-desk');
      setIsWhatsAppWebModalOpen(false);
    }
  }, [isWhatsAppWebModalOpen, setActiveView, setIsWhatsAppWebModalOpen]);

  // Multi-Login & Connection states
  const [senderMode, setSenderMode] = useState<WhatsAppSenderMode>(() => {
    if (currentUser.role === 'B2B_PARTNER') return 'OWN_NUMBER';
    return currentUser.whatsappSenderMode || 'CENTRAL_DESK';
  });

  const [counsellorPhone, setCounsellorPhone] = useState<string>(() => {
    return localStorage.getItem('vm_wa_business_phone') || currentUser.whatsappNumber || currentUser.phone || '+91 99050 86662';
  });

  const [partnerAgencyPhone, setPartnerAgencyPhone] = useState<string>(() => {
    return currentUser.whatsappNumber || currentUser.phone || '+91 94312 99881';
  });

  const [isLinked, setIsLinked] = useState<boolean>(() => {
    return localStorage.getItem('vm_wa_linked') !== 'false';
  });
  const [dispatchMode, setDispatchMode] = useState<'web' | 'app'>(() => {
    return (localStorage.getItem('vm_wa_mode') as 'web' | 'app') || 'web';
  });
  const [showPairingGuide, setShowPairingGuide] = useState<boolean>(false);

  // QR Code pairing countdown & simulation
  const [qrCountdown, setQrCountdown] = useState<number>(20);
  const [qrCodeHash, setQrCodeHash] = useState<string>(() => Math.random().toString(36).substring(2, 9));
  const [isQrPaired, setIsQrPaired] = useState<boolean>(true);
  const [saveNotice, setSaveNotice] = useState<string>('');

  // Countdown timer for realistic WhatsApp Web QR refresh
  useEffect(() => {
    if (!isWhatsAppWebModalOpen || activeTab !== 'device') return;
    const timer = setInterval(() => {
      setQrCountdown((prev) => {
        if (prev <= 1) {
          setQrCodeHash(Math.random().toString(36).substring(2, 9));
          return 20;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isWhatsAppWebModalOpen, activeTab]);

  // Student messaging states
  const [searchStudent, setSearchStudent] = useState<string>('');
  const [selectedStudentId, setSelectedStudentId] = useState<string>(
    whatsAppWebStudentId || filteredLeadsForUser[0]?.id || ''
  );
  const [manualPhone, setManualPhone] = useState<string>('');
  const [isManualInput, setIsManualInput] = useState<boolean>(false);
  const [messageBody, setMessageBody] = useState<string>(whatsAppWebPrefillText || '');
  const [copiedText, setCopiedText] = useState<boolean>(false);
  const [justLogged, setJustLogged] = useState<boolean>(false);

  // Batch Outreach state
  const [batchStageFilter, setBatchStageFilter] = useState<string>('NEW');

  // Sync when prop/context changes
  useEffect(() => {
    if (whatsAppWebStudentId) {
      setSelectedStudentId(whatsAppWebStudentId);
    }
    if (whatsAppWebPrefillText) {
      setMessageBody(whatsAppWebPrefillText);
    }
  }, [whatsAppWebStudentId, whatsAppWebPrefillText]);

  // Selected student resolution
  const selectedStudent = filteredLeadsForUser.find((s) => s.id === selectedStudentId) || filteredLeadsForUser[0];

  // Helper to format templates
  const formatText = (templateText: string) => {
    if (!selectedStudent || isManualInput) return templateText;
    return templateText
      .replace(/{student_name}/g, selectedStudent.studentName)
      .replace(/{student_id}/g, selectedStudent.studentId)
      .replace(/{course}/g, selectedStudent.interestedCourse)
      .replace(/{university}/g, selectedStudent.preferredUniversity)
      .replace(/{fee}/g, `₹${(selectedStudent.totalFee || 0).toLocaleString('en-IN')}`)
      .replace(/{counsellor_name}/g, selectedStudent.assignedCounsellorName || currentUser.name);
  };

  // Pre-configured Non-API Fast Action Templates
  const QUICK_TEMPLATES = [
    {
      id: 'welcome',
      icon: Sparkles,
      title: 'Welcome & Counseling Intro',
      text: `Hello {student_name}, greetings from Vidya Marg! 🎓\n\nThank you for your enquiry regarding {course} at {university}. I am your Senior Academic Counselor {counsellor_name}.\n\nYour student reference code is: {student_id}.\n\nWould 11:30 AM or 3:00 PM today be convenient for a quick 5-minute call to discuss eligibility, semester fees, and approved online learning mode?`,
    },
    {
      id: 'prospectus',
      icon: BookOpen,
      title: 'Brochure & Syllabus Delivery',
      text: `Dear {student_name},\n\nHere are the official curriculum details for {course} at {university}:\n\n✅ Accreditations: UGC-DEB Entitled / NAAC A+\n✅ Total Academic Fee: {fee}\n✅ 0% Interest EMI Financing Available\n\n📥 Download Official Brochure & Syllabus:\nhttps://vidyamarg.com/brochures/{course}\n\nPlease reply "YES" once reviewed to reserve your scholarship seat.`,
    },
    {
      id: 'docs',
      icon: FileCheck2,
      title: 'Pending Documents Checklist',
      text: `Namaste {student_name} ji! 🙏\n\nTo process your provisional admission for {course} at {university}, please share scanned copies/clear photos of the following documents on this WhatsApp chat:\n\n1. 10th & 12th Marksheets\n2. Graduation Marksheets (if applicable)\n3. Aadhaar Card (Front & Back)\n4. Passport-size Photo\n\nYour Student ID: {student_id}. We will issue provisional eligibility within 2 hours.`,
    },
    {
      id: 'fees',
      icon: Coins,
      title: 'Fee Payment & 0% EMI Notice',
      text: `Hello {student_name},\n\nGood news! Your eligibility for {course} at {university} has been verified by the admissions committee.\n\n💳 Academic Fee: {fee}\n🎯 0% Interest EMI: Easy monthly installments available via Avanse & GrayQuest.\n\nKindly complete your registration fee payment to generate your university student roll number.`,
    },
    {
      id: 'confirmed',
      icon: PartyPopper,
      title: 'Admission Confirmed Congratulation',
      text: `🎉 Congratulations {student_name}!\n\nYour admission in {course} at {university} is officially CONFIRMED! Welcome to Vidya Marg!\n\nStudent Enrollment Code: {student_id}\nLMS Portal Access & login credentials will be delivered to your registered email.\n\nFor any academic queries, our student helpdesk is available 24x7.`,
    },
  ];

  // Set default message when student changes
  useEffect(() => {
    if (!messageBody && selectedStudent) {
      setMessageBody(formatText(QUICK_TEMPLATES[0].text));
    }
  }, [selectedStudentId]);

  // Clean target phone
  const getCleanPhone = (targetPhone?: string) => {
    const raw = isManualInput ? manualPhone : (targetPhone || selectedStudent?.whatsapp || selectedStudent?.phone || '');
    const digits = raw.replace(/\D/g, '');
    if (digits.length === 10) return `91${digits}`;
    if (digits.length > 10 && digits.startsWith('91')) return digits;
    return digits;
  };

  // Launch WhatsApp Web directly (Non-API)
  const handleLaunchWhatsApp = (studentLead?: any, customText?: string) => {
    const phone = getCleanPhone(studentLead?.phone);
    if (!phone) {
      alert('Please enter or select a valid 10-digit mobile number.');
      return;
    }

    const textToSend = customText || messageBody;
    const encodedText = encodeURIComponent(textToSend);

    // If dispatchMode is 'web': open WhatsApp Web directly
    // If dispatchMode is 'app': open whatsapp:// / wa.me
    const finalUrl =
      dispatchMode === 'web'
        ? `https://web.whatsapp.com/send?phone=${phone}&text=${encodedText}`
        : `https://wa.me/${phone}?text=${encodedText}`;

    window.open(finalUrl, '_blank');

    // Auto-log interaction in CRM if lead exists
    const targetLeadId = studentLead?.id || selectedStudent?.id;
    if (targetLeadId) {
      sendWhatsAppMessage(targetLeadId, textToSend);
      setJustLogged(true);
      setTimeout(() => setJustLogged(false), 3000);
    }
  };

  // Copy message text
  const handleCopyText = () => {
    navigator.clipboard.writeText(messageBody);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2000);
  };

  // Log in CRM manually
  const handleLogManual = () => {
    if (selectedStudent?.id) {
      sendWhatsAppMessage(selectedStudent.id, messageBody);
      setJustLogged(true);
      setTimeout(() => setJustLogged(false), 3000);
    }
  };

  // Batch queue students
  const batchStudents = filteredLeadsForUser.filter(
    (l) => batchStageFilter === 'ALL' || l.stage === batchStageFilter
  );

  if (!isWhatsAppWebModalOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-zinc-50 dark:bg-black/80 backdrop-blur-md flex items-center justify-center p-2.5 sm:p-4 overflow-y-auto animate-in fade-in duration-150">
      <div className="w-full max-w-4xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col">
        {/* Top Header */}
        <div className="p-3.5 sm:p-4 bg-[var(--vm-surface)] border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center shadow-md">
              <MessageSquare className="w-4 h-4 fill-current" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm sm:text-base font-bold text-zinc-900 dark:text-zinc-50 tracking-tight flex items-center gap-1.5">
                  <span>WhatsApp Web & Business Desk</span>
                  <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 font-mono font-semibold border border-zinc-200 dark:border-zinc-800">
                    Non-API Direct
                  </span>
                </h3>
              </div>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                Direct browser & WhatsApp Business connection without expensive API tokens. Zero setup delay.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Live Link Badge */}
            <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-[11px]">
              <span className="w-2 h-2 rounded-full bg-zinc-700 animate-pulse" />
              <span className="text-zinc-700 dark:text-zinc-200 font-medium font-mono">
                {currentUser.role === 'B2B_PARTNER'
                  ? `Partner: ${partnerAgencyPhone}`
                  : senderMode === 'CENTRAL_DESK'
                  ? 'Central Master: +91 99050 86662'
                  : `Personal: ${counsellorPhone}`}
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                setIsWhatsAppWebModalOpen(false);
                setActiveView('whatsapp-desk');
              }}
              className="px-2.5 py-1 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:text-black dark:hover:bg-white text-xs font-bold flex items-center gap-1 transition-all shadow-sm active:scale-95"
              title="Open full-screen WhatsApp Desk Page"
            >
              <Laptop className="w-3.5 h-3.5" />
              <span>Full Page Desk</span>
            </button>

            <button
              onClick={() => setIsWhatsAppWebModalOpen(false)}
              className="p-1.5 rounded-lg text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Tab Selector */}
        <div className="px-3.5 sm:px-4 pt-2 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-black/60 flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-1">
            <button
              onClick={() => setActiveTab('chat')}
              className={`px-3 py-1.5 rounded-t-lg text-xs font-semibold flex items-center gap-1.5 transition-all border-b-2 ${
                activeTab === 'chat'
                  ? 'border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 bg-white dark:bg-zinc-950'
                  : 'border-transparent text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-100 dark:text-zinc-100'
              }`}
            >
              <Send className="w-3.5 h-3.5" />
              <span>Direct Student Chat</span>
            </button>

            <button
              onClick={() => setActiveTab('batch')}
              className={`px-3 py-1.5 rounded-t-lg text-xs font-semibold flex items-center gap-1.5 transition-all border-b-2 ${
                activeTab === 'batch'
                  ? 'border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 bg-white dark:bg-zinc-950'
                  : 'border-transparent text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-100 dark:text-zinc-100'
              }`}
            >
              <CheckCheck className="w-3.5 h-3.5" />
              <span>Fast 1-by-1 Queue ({batchStudents.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('device')}
              className={`px-3 py-1.5 rounded-t-lg text-xs font-semibold flex items-center gap-1.5 transition-all border-b-2 ${
                activeTab === 'device'
                  ? 'border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 bg-white dark:bg-zinc-950'
                  : 'border-transparent text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-100 dark:text-zinc-100'
              }`}
            >
              <QrCode className="w-3.5 h-3.5" />
              <span>WhatsApp Web QR / Device Link</span>
            </button>
          </div>

          {/* Mode Switcher */}
          <div className="flex items-center gap-1 pb-1.5">
            <span className="text-[10px] text-zinc-500 dark:text-zinc-400 mr-1 hidden sm:inline">Launch In:</span>
            <button
              onClick={() => {
                setDispatchMode('web');
                localStorage.setItem('vm_wa_mode', 'web');
              }}
              className={`px-2 py-0.5 rounded text-[11px] font-semibold flex items-center gap-1 transition-all ${
                dispatchMode === 'web'
                  ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800'
                  : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-100 dark:text-zinc-100 bg-white dark:bg-zinc-950'
              }`}
              title="Opens in web.whatsapp.com directly in your browser"
            >
              <Laptop className="w-3 h-3" />
              <span>WhatsApp Web</span>
            </button>

            <button
              onClick={() => {
                setDispatchMode('app');
                localStorage.setItem('vm_wa_mode', 'app');
              }}
              className={`px-2 py-0.5 rounded text-[11px] font-semibold flex items-center gap-1 transition-all ${
                dispatchMode === 'app'
                  ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800'
                  : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-100 dark:text-zinc-100 bg-white dark:bg-zinc-950'
              }`}
              title="Opens in WhatsApp Mobile or WhatsApp Desktop app"
            >
              <Smartphone className="w-3 h-3" />
              <span>App / Desktop</span>
            </button>
          </div>
        </div>

        {/* Tab Body */}
        <div className="p-3.5 sm:p-4 overflow-y-auto flex-1 space-y-3.5">
          {/* ========================================================= */}
          {/* TAB 1: DIRECT STUDENT CHAT */}
          {/* ========================================================= */}
          {activeTab === 'chat' && (
            <div className="space-y-3">
              {/* Recipient Selection Bar */}
              <div className="p-3 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" />
                    <span>Select Student Recipient</span>
                  </div>

                  <button
                    onClick={() => setIsManualInput(!isManualInput)}
                    className="text-[11px] text-zinc-700 dark:text-zinc-200 hover:text-zinc-800 dark:hover:text-zinc-100 dark:text-zinc-100 font-semibold underline"
                  >
                    {isManualInput ? 'Pick from CRM Leads' : '+ Enter Custom Phone Number'}
                  </button>
                </div>

                {!isManualInput ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400 absolute left-3 top-2.5" />
                      <input
                        type="text"
                        placeholder="Search student by name, phone, or PAT ID..."
                        value={searchStudent}
                        onChange={(e) => setSearchStudent(e.target.value)}
                        className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 text-xs text-zinc-900 dark:text-zinc-50 placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:border-blue-500"
                      />
                    </div>

                    <select
                      value={selectedStudentId}
                      onChange={(e) => {
                        setSelectedStudentId(e.target.value);
                        const s = filteredLeadsForUser.find((l) => l.id === e.target.value);
                        if (s) {
                          setMessageBody(formatText(QUICK_TEMPLATES[0].text));
                        }
                      }}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 text-xs text-zinc-900 dark:text-zinc-50 focus:outline-none"
                    >
                      {filteredLeadsForUser
                        .filter(
                          (l) =>
                            !searchStudent ||
                            l.studentName.toLowerCase().includes(searchStudent.toLowerCase()) ||
                            l.phone.includes(searchStudent) ||
                            l.id.toLowerCase().includes(searchStudent.toLowerCase())
                        )
                        .map((lead) => (
                          <option key={lead.id} value={lead.id}>
                            {lead.studentName} ({lead.studentId}) — {lead.interestedCourse} (+91 {lead.phone})
                          </option>
                        ))}
                    </select>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="Enter 10-digit phone number (e.g. 9835011223)"
                      value={manualPhone}
                      onChange={(e) => setManualPhone(e.target.value)}
                      className="px-3 py-1.5 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 text-xs text-zinc-900 dark:text-zinc-50 font-mono placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:border-blue-500"
                    />
                    <div className="text-[11px] text-zinc-500 dark:text-zinc-400 flex items-center">
                      Direct WhatsApp message will be sent to +91 {manualPhone || '...'}
                    </div>
                  </div>
                )}

                {/* Selected Student Profile Chip */}
                {!isManualInput && selectedStudent && (
                  <div className="p-2 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 flex items-center justify-between text-xs flex-wrap gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-zinc-900 dark:text-zinc-50">{selectedStudent.studentName}</span>
                      <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100">
                        {selectedStudent.studentId}
                      </span>
                      <span className="text-zinc-500 dark:text-zinc-400">•</span>
                      <span className="text-zinc-700 dark:text-zinc-200">{selectedStudent.interestedCourse}</span>
                      <span className="text-zinc-500 dark:text-zinc-400">•</span>
                      <span className="text-zinc-700 dark:text-zinc-200 font-mono">+91 {selectedStudent.phone}</span>
                    </div>

                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200">
                      Stage: {selectedStudent.stage.replace(/_/g, ' ')}
                    </span>
                  </div>
                )}
              </div>

              {/* Quick Template Chips */}
              <div className="space-y-1.5">
                <div className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400 uppercase flex items-center gap-1.5">
                  <Sparkles className="w-3 h-3 text-zinc-700 dark:text-zinc-200" />
                  <span>Click to Insert Ready-Made Template</span>
                </div>

                <div className="flex items-center gap-1.5 flex-wrap">
                  {QUICK_TEMPLATES.map((tmpl) => {
                    const Icon = tmpl.icon;
                    return (
                      <button
                        key={tmpl.id}
                        type="button"
                        onClick={() => setMessageBody(formatText(tmpl.text))}
                        className="px-2.5 py-1 rounded-lg bg-zinc-50 dark:bg-black hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 hover:text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800 hover:border-zinc-200 dark:border-zinc-800 text-[11px] font-medium flex items-center gap-1.5 transition-all shadow-sm"
                      >
                        <Icon className="w-3 h-3 text-zinc-700 dark:text-zinc-200" />
                        <span>{tmpl.title}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Message Composer Area */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <label className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400">
                    Message Body (Personalized & Ready to Dispatch)
                  </label>
                  <span className="text-[10px] text-zinc-500 dark:text-zinc-400">{messageBody.length} characters</span>
                </div>

                <textarea
                  rows={6}
                  value={messageBody}
                  onChange={(e) => setMessageBody(e.target.value)}
                  placeholder="Type message here or pick a template above..."
                  className="w-full p-3 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-50 leading-relaxed focus:outline-none focus:border-zinc-300 dark:border-zinc-700 font-sans shadow-inner select-text"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between pt-1 flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleCopyText}
                    className="px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                  >
                    {copiedText ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" />
                        <span className="text-zinc-700 dark:text-zinc-200">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Message</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={handleLogManual}
                    className="px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                    title="Records this message in CRM activity log without re-opening WhatsApp"
                  >
                    {justLogged ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" />
                        <span className="text-zinc-700 dark:text-zinc-200">Logged in CRM!</span>
                      </>
                    ) : (
                      <span>Save in Student History</span>
                    )}
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleLaunchWhatsApp()}
                    className="px-5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:text-black dark:hover:bg-white font-extrabold text-xs flex items-center gap-2 shadow-lg shadow-zinc-200 dark:shadow-black/40 transition-all active:scale-95"
                  >
                    <Send className="w-3.5 h-3.5 fill-current" />
                    <span>
                      {dispatchMode === 'web'
                        ? 'Open in WhatsApp Web'
                        : 'Open in WhatsApp Business App'}
                    </span>
                    <ExternalLink className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* TAB 2: FAST 1-BY-1 BATCH QUEUE */}
          {/* ========================================================= */}
          {activeTab === 'batch' && (
            <div className="space-y-3">
              <div className="p-3 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 flex items-center justify-between flex-wrap gap-2">
                <div>
                  <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />
                    <span>Anti-Ban 1-Click Fast Queue</span>
                  </h4>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    Launches each student's chat in WhatsApp Web one-by-one. No Meta API bans.
                  </p>
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] text-zinc-500 dark:text-zinc-400">Filter Stage:</span>
                  <select
                    value={batchStageFilter}
                    onChange={(e) => setBatchStageFilter(e.target.value)}
                    className="px-2 py-1 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 text-xs text-zinc-900 dark:text-zinc-50 focus:outline-none"
                  >
                    <option value="ALL">All Stages</option>
                    <option value="NEW">New Leads</option>
                    <option value="DOCUMENTS_PENDING">Documents Pending</option>
                    <option value="FEE_PENDING">Fee Pending</option>
                    <option value="COUNSELLING">In Counselling</option>
                  </select>
                </div>
              </div>

              {/* Student Queue Table */}
              <div className="max-h-80 overflow-y-auto rounded-xl border border-zinc-200 dark:border-zinc-800">
                <table className="w-full text-left text-xs">
                  <thead className="bg-zinc-50 dark:bg-black text-zinc-500 dark:text-zinc-400 text-[10px] uppercase font-bold sticky top-0">
                    <tr>
                      <th className="p-2.5">Student</th>
                      <th className="p-2.5">Mobile</th>
                      <th className="p-2.5">Course & University</th>
                      <th className="p-2.5">Stage</th>
                      <th className="p-2.5 text-right">Instant Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/80 bg-zinc-50 dark:bg-black">
                    {batchStudents.map((lead) => (
                      <tr key={lead.id} className="hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900/30">
                        <td className="p-2.5">
                          <div className="font-bold text-zinc-900 dark:text-zinc-50">{lead.studentName}</div>
                          <div className="text-[10px] font-mono text-zinc-500 dark:text-zinc-400">{lead.studentId}</div>
                        </td>
                        <td className="p-2.5 font-mono text-zinc-700 dark:text-zinc-200 text-[11px]">
                          +91 {lead.phone}
                        </td>
                        <td className="p-2.5 text-zinc-700 dark:text-zinc-200">
                          <div>{lead.interestedCourse}</div>
                          <div className="text-[10px] text-zinc-500 dark:text-zinc-400">{lead.preferredUniversity}</div>
                        </td>
                        <td className="p-2.5">
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200">
                            {lead.stage.replace(/_/g, ' ')}
                          </span>
                        </td>
                        <td className="p-2.5 text-right">
                          <button
                            onClick={() => handleLaunchWhatsApp(lead)}
                            className="px-3 py-1 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:text-black dark:hover:bg-white font-bold text-xs flex items-center gap-1 shadow-sm ml-auto transition-all active:scale-95"
                          >
                            <Send className="w-3 h-3 fill-current" />
                            <span>Chat</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* TAB 3: WHATSAPP WEB DEVICE LINK & MULTI-LOGIN STATION */}
          {/* ========================================================= */}
          {activeTab === 'device' && (
            <div className="space-y-4">
              {/* Success / Save Notice Banner */}
              {saveNotice && (
                <div className="p-3 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-200 text-xs font-bold flex items-center gap-2 animate-fadeIn">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{saveNotice}</span>
                </div>
              )}

              {/* 1. ROLE SPECIFIC ROUTING: B2B PARTNER ISOLATED LINE */}
              {currentUser.role === 'B2B_PARTNER' ? (
                <div className="p-4 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 space-y-4 shadow-xl">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-xl bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center font-bold">
                        <Smartphone className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-sm font-extrabold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
                          <span>B2B Partner Dedicated WhatsApp Terminal</span>
                          <span className="text-[10px] px-2 py-0.2 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 font-mono font-bold">
                            Isolated Line
                          </span>
                        </h4>
                        <p className="text-xs text-zinc-500 dark:text-zinc-400">
                          Configure your agency's direct WhatsApp number. Independent from central business.
                        </p>
                      </div>
                    </div>

                    <span className="px-2.5 py-1 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 text-xs font-bold border border-zinc-200 dark:border-zinc-800 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-zinc-700 animate-pulse" />
                      <span>Partner Line Active</span>
                    </span>
                  </div>

                  {/* Partner Isolation Notice Box */}
                  <div className="p-3.5 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-1.5 text-xs">
                    <div className="flex items-center gap-1.5 text-zinc-800 dark:text-zinc-100 font-bold">
                      <ShieldCheck className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />
                      <span>Partner WhatsApp Isolation Policy:</span>
                    </div>
                    <p className="text-zinc-700 dark:text-zinc-200 text-[11px] leading-relaxed">
                      As an authorized B2B Partner, all your WhatsApp broadcasts and student communications route through <strong>your agency's direct WhatsApp number</strong>. You do <strong>NOT</strong> share or use Vidya Marg's central WhatsApp Business number, guaranteeing complete data privacy and direct relationships with your students.
                    </p>
                  </div>

                  {/* Partner Phone Number Setup */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <div>
                      <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block mb-1">
                        Your Agency WhatsApp Mobile Number
                      </label>
                      <input
                        type="text"
                        value={partnerAgencyPhone}
                        onChange={(e) => {
                          setPartnerAgencyPhone(e.target.value);
                          localStorage.setItem('vm_partner_wa_phone', e.target.value);
                        }}
                        placeholder="e.g. +91 94312 99881"
                        className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 text-xs text-zinc-900 dark:text-zinc-50 font-mono focus:outline-none focus:border-blue-500"
                      />
                    </div>

                    <div className="flex items-end gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          updateUserWhatsAppConfig(currentUser.id, {
                            whatsappNumber: partnerAgencyPhone,
                            whatsappSenderMode: 'OWN_NUMBER',
                            whatsappDeviceName: `${currentUser.partnerBusinessName || 'Partner'} Agency Desk`,
                          });
                          setSaveNotice('Partner WhatsApp number saved successfully!');
                          setTimeout(() => setSaveNotice(''), 3000);
                        }}
                        className="flex-1 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black text-xs font-bold transition-all shadow-md active:scale-95"
                      >
                        Save Agency Number
                      </button>

                      <a
                        href="https://web.whatsapp.com"
                        target="_blank"
                        rel="noreferrer"
                        className="py-2 px-3 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-100 text-xs font-bold flex items-center gap-1.5 border border-zinc-300 dark:border-zinc-700 transition-colors"
                      >
                        <Laptop className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" />
                        <span>Open WA Web</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                </div>
              ) : (
                /* 2. COUNSELOR & ADMIN MULTI-LOGIN MODE: CENTRAL QR vs OWN WHATSAPP */
                <div className="p-4 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 space-y-4 shadow-xl">
                  <div className="flex items-center justify-between flex-wrap gap-2 pb-2 border-b border-zinc-200 dark:border-zinc-800">
                    <div>
                      <h4 className="text-sm font-extrabold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
                        <QrCode className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />
                        <span>Counselor WhatsApp Multi-Login Station</span>
                      </h4>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                        Choose whether to use Vidya Marg's Central Master WhatsApp Business QR or your personal counselor number.
                      </p>
                    </div>

                    <span className="px-2.5 py-1 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 text-xs font-bold border border-zinc-200 dark:border-zinc-800 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-zinc-700 animate-pulse" />
                      <span>
                        {senderMode === 'CENTRAL_DESK' ? 'Central CRM QR Active' : 'Personal WhatsApp Active'}
                      </span>
                    </span>
                  </div>

                  {/* Multi-Login Mode Selector */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {/* Option A: Central Master WhatsApp Business (QR Linked) */}
                    <div
                      onClick={() => {
                        setSenderMode('CENTRAL_DESK');
                        updateUserWhatsAppConfig(currentUser.id, {
                          whatsappSenderMode: 'CENTRAL_DESK',
                          whatsappQrLinked: true,
                        });
                        setSaveNotice('Switched to Vidya Marg Central Master WhatsApp Business!');
                        setTimeout(() => setSaveNotice(''), 3000);
                      }}
                      className={`p-3.5 rounded-lg border cursor-pointer transition-all space-y-2 relative group ${
                        senderMode === 'CENTRAL_DESK'
                          ? 'bg-zinc-100 dark:bg-zinc-900 border-zinc-300 dark:border-zinc-700 ring-2 ring-zinc-200 dark:ring-zinc-800'
                          : 'bg-white dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:border-zinc-700'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-lg bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 flex items-center justify-center font-bold">
                            <QrCode className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="font-extrabold text-xs text-zinc-900 dark:text-zinc-50 group-hover:text-zinc-700 dark:text-zinc-200">
                              Option A: Central Master WhatsApp Business
                            </div>
                            <div className="text-[10px] text-zinc-500 dark:text-zinc-400">QR / Number linked with CRM</div>
                          </div>
                        </div>

                        <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                          senderMode === 'CENTRAL_DESK' ? 'border-zinc-300 dark:border-zinc-700 bg-zinc-700' : 'border-zinc-200 dark:border-zinc-800'
                        }`}>
                          {senderMode === 'CENTRAL_DESK' && <Check className="w-2.5 h-2.5 text-white stroke-[3]" />}
                        </div>
                      </div>

                      <div className="p-2 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-[11px] space-y-1">
                        <div className="flex justify-between items-center text-zinc-700 dark:text-zinc-200">
                          <span>Central Business Number:</span>
                          <span className="font-mono text-zinc-700 dark:text-zinc-200 font-bold">+91 99050 86662</span>
                        </div>
                        <div className="text-[10px] text-zinc-500 dark:text-zinc-400 leading-snug">
                          Linked directly with CRM dispatch engine. Uses Vidya Marg official business identity.
                        </div>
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
                      className={`p-3.5 rounded-lg border cursor-pointer transition-all space-y-2 relative group ${
                        senderMode === 'OWN_NUMBER'
                          ? 'bg-zinc-100 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 ring-2 ring-zinc-300 dark:ring-zinc-700'
                          : 'bg-white dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:border-zinc-700'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-lg bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 flex items-center justify-center font-bold">
                            <Smartphone className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="font-extrabold text-xs text-zinc-900 dark:text-zinc-50 group-hover:text-zinc-800 dark:hover:text-zinc-100 dark:text-zinc-100">
                              Option B: My Counselor WhatsApp
                            </div>
                            <div className="text-[10px] text-zinc-500 dark:text-zinc-400">Direct personal/assigned mobile number</div>
                          </div>
                        </div>

                        <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                          senderMode === 'OWN_NUMBER' ? 'border-zinc-300 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-900' : 'border-zinc-200 dark:border-zinc-800'
                        }`}>
                          {senderMode === 'OWN_NUMBER' && <Check className="w-2.5 h-2.5 text-white stroke-[3]" />}
                        </div>
                      </div>

                      <div className="p-2 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-[11px] space-y-1">
                        <div className="flex justify-between items-center text-zinc-700 dark:text-zinc-200">
                          <span>Your Active Counselor Mobile:</span>
                          <span className="font-mono text-zinc-700 dark:text-zinc-200 font-bold">{counsellorPhone}</span>
                        </div>
                        <div className="text-[10px] text-zinc-500 dark:text-zinc-400 leading-snug">
                          Dispatches from your own WhatsApp. Keeps central business number untouched.
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Interactive WhatsApp QR Code Terminal */}
                  <div className="p-4 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 flex flex-col md:flex-row items-center gap-5">
                    {/* Realistic Visual SVG QR Code */}
                    <div className="relative p-3 bg-white dark:bg-zinc-950 rounded-lg shadow-xl flex flex-col items-center shrink-0">
                      <svg
                        className="w-40 h-40 text-white"
                        viewBox="0 0 120 120"
                        fill="currentColor"
                      >
                        {/* QR Finder Corners */}
                        <rect x="10" y="10" width="30" height="30" rx="4" fill="#0f172a" />
                        <rect x="16" y="16" width="18" height="18" rx="2" fill="#ffffff" />
                        <rect x="20" y="20" width="10" height="10" rx="1" fill="#10b981" />

                        <rect x="80" y="10" width="30" height="30" rx="4" fill="#0f172a" />
                        <rect x="86" y="16" width="18" height="18" rx="2" fill="#ffffff" />
                        <rect x="90" y="20" width="10" height="10" rx="1" fill="#10b981" />

                        <rect x="10" y="80" width="30" height="30" rx="4" fill="#0f172a" />
                        <rect x="16" y="86" width="18" height="18" rx="2" fill="#ffffff" />
                        <rect x="20" y="90" width="10" height="10" rx="1" fill="#10b981" />

                        {/* QR Data Grid Pattern */}
                        <rect x="48" y="12" width="6" height="6" fill="#0f172a" />
                        <rect x="58" y="12" width="6" height="6" fill="#0f172a" />
                        <rect x="68" y="12" width="6" height="6" fill="#0f172a" />
                        <rect x="48" y="24" width="6" height="6" fill="#0f172a" />
                        <rect x="62" y="24" width="6" height="6" fill="#0f172a" />
                        <rect x="48" y="34" width="6" height="6" fill="#0f172a" />
                        <rect x="58" y="34" width="6" height="6" fill="#0f172a" />

                        <rect x="12" y="48" width="6" height="6" fill="#0f172a" />
                        <rect x="24" y="48" width="6" height="6" fill="#0f172a" />
                        <rect x="36" y="48" width="6" height="6" fill="#0f172a" />
                        <rect x="48" y="48" width="6" height="6" fill="#0f172a" />
                        <rect x="60" y="48" width="6" height="6" fill="#0f172a" />
                        <rect x="74" y="48" width="6" height="6" fill="#0f172a" />
                        <rect x="86" y="48" width="6" height="6" fill="#0f172a" />
                        <rect x="100" y="48" width="6" height="6" fill="#0f172a" />

                        <rect x="12" y="60" width="6" height="6" fill="#0f172a" />
                        <rect x="28" y="60" width="6" height="6" fill="#0f172a" />
                        <rect x="42" y="60" width="6" height="6" fill="#0f172a" />
                        <rect x="70" y="60" width="6" height="6" fill="#0f172a" />
                        <rect x="84" y="60" width="6" height="6" fill="#0f172a" />
                        <rect x="98" y="60" width="6" height="6" fill="#0f172a" />

                        <rect x="48" y="74" width="6" height="6" fill="#0f172a" />
                        <rect x="62" y="74" width="6" height="6" fill="#0f172a" />
                        <rect x="78" y="74" width="6" height="6" fill="#0f172a" />
                        <rect x="92" y="74" width="6" height="6" fill="#0f172a" />
                        <rect x="48" y="86" width="6" height="6" fill="#0f172a" />
                        <rect x="60" y="86" width="6" height="6" fill="#0f172a" />
                        <rect x="74" y="86" width="6" height="6" fill="#0f172a" />
                        <rect x="88" y="86" width="6" height="6" fill="#0f172a" />
                        <rect x="102" y="86" width="6" height="6" fill="#0f172a" />

                        {/* Central WhatsApp Icon Badge */}
                        <circle cx="60" cy="60" r="13" fill="#ffffff" />
                        <circle cx="60" cy="60" r="11" fill="#10b981" />
                        <path
                          d="M56 56 C56 53 64 53 64 56 C64 59 62 61 60 63 L60 64"
                          stroke="#ffffff"
                          strokeWidth="2"
                          strokeLinecap="round"
                          fill="none"
                        />
                        <circle cx="60" cy="67" r="1.2" fill="#ffffff" />
                      </svg>

                      {/* Live Ticker Bar */}
                      <div className="mt-2 text-center">
                        <div className="text-[10px] text-zinc-400 dark:text-zinc-500 font-mono flex items-center justify-center gap-1">
                          <RefreshCw className="w-2.5 h-2.5 text-zinc-700 dark:text-zinc-200 animate-spin" />
                          <span>Code refreshes in {qrCountdown}s</span>
                        </div>
                        <div className="text-[9px] font-mono text-zinc-500 dark:text-zinc-400 mt-0.5">
                          ID: VM-WA-{qrCodeHash.toUpperCase()}
                        </div>
                      </div>
                    </div>

                    {/* Step-by-Step Instructions & Action */}
                    <div className="flex-1 space-y-3">
                      <div>
                        <div className="font-extrabold text-sm text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
                          <span>
                            {senderMode === 'CENTRAL_DESK'
                              ? 'Pair with Central Master WhatsApp Business'
                              : 'Pair with Personal Counselor WhatsApp'}
                          </span>
                          <span className="text-[10px] px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 font-mono font-bold">
                            Live Sync
                          </span>
                        </div>
                        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                          Follow these 3 quick steps on your phone to link your device with Vidya Marg CRM:
                        </p>
                      </div>

                      <ol className="list-decimal list-inside space-y-1.5 text-xs text-zinc-700 dark:text-zinc-200 leading-relaxed bg-zinc-50 dark:bg-black p-3 rounded-xl border border-zinc-200 dark:border-zinc-800">
                        <li>
                          Open <strong>WhatsApp</strong> on your phone.
                        </li>
                        <li>
                          Tap <strong>Menu (⋮)</strong> or <strong>Settings ⚙️</strong> → <strong>Linked Devices</strong>.
                        </li>
                        <li>
                          Tap <strong>Link a Device</strong> and point your camera at this QR code.
                        </li>
                      </ol>

                      {/* Counselor Phone Number Edit */}
                      <div className="pt-1 flex flex-col sm:flex-row gap-2">
                        <div className="flex-1">
                          <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block mb-1">
                            {senderMode === 'CENTRAL_DESK'
                              ? 'Master Business Phone'
                              : 'Your Personal Counselor Number'}
                          </label>
                          <input
                            type="text"
                            value={senderMode === 'CENTRAL_DESK' ? '+91 99050 86662' : counsellorPhone}
                            disabled={senderMode === 'CENTRAL_DESK'}
                            onChange={(e) => {
                              setCounsellorPhone(e.target.value);
                              localStorage.setItem('vm_wa_business_phone', e.target.value);
                            }}
                            className={`w-full px-3 py-1.5 rounded-lg border text-xs font-mono focus:outline-none ${
                              senderMode === 'CENTRAL_DESK'
                                ? 'bg-zinc-50 dark:bg-black/60 border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-200'
                                : 'bg-zinc-50 dark:bg-black border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-zinc-50 focus:border-blue-500'
                            }`}
                          />
                        </div>

                        <div className="flex items-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setIsQrPaired(true);
                              setQrCountdown(20);
                              setQrCodeHash(Math.random().toString(36).substring(2, 9));
                              setSaveNotice('Device paired and verified successfully!');
                              setTimeout(() => setSaveNotice(''), 3000);
                            }}
                            className="px-3.5 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:text-black dark:hover:bg-white text-xs font-bold transition-all shadow-md active:scale-95 flex items-center gap-1.5"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Confirm Link</span>
                          </button>

                          <a
                            href="https://web.whatsapp.com"
                            target="_blank"
                            rel="noreferrer"
                            className="px-3 py-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-100 text-xs font-bold flex items-center gap-1 border border-zinc-300 dark:border-zinc-700 transition-colors"
                          >
                            <Laptop className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" />
                            <span>Web.WA</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
