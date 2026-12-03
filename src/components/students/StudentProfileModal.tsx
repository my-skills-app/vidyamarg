'use client'

import React, { useState } from 'react';
import { useCRM } from '../../context/CRMContext';
import { LeadStage, DocumentStatus } from '../../types/crm';
import {
  X,
  Phone,
  MessageSquare,
  Mail,
  Calendar,
  Clock,
  FileCheck2,
  FileText,
  CreditCard,
  History,
  Coins,
  Send,
  Plus,
  CheckCircle,
  AlertCircle,
  XCircle,
  Sparkles,
  ArrowRight,
  User,
  MapPin,
  GraduationCap,
  Briefcase,
  ChevronRight,
  ShieldCheck,
  Lock,
  Edit3,
  Check,
  Save,
  CheckCircle2,
  Laptop,
  Trash2,
} from 'lucide-react';
import { StudentIdBadge } from '../common/StudentIdBadge';
import { DateOfBirthPicker } from '../common/DateOfBirthPicker';

export const StudentProfileModal: React.FC = () => {
  const {
    selectedLeadId,
    setSelectedLeadId,
    leads,
    moveLeadStage,
    updateLead,
    deleteLead,
    addLeadNote,
    addCallLog,
    sendWhatsAppMessage,
    scheduleFollowUp,
    updateDocumentStatus,
    addStudentDocument,
    addPaymentRecord,
    calculateCommissionSplit,
    currentUser,
    openWhatsAppWebModal,
    universities,
    courses,
    syncNow,
  } = useCRM();

  const isPartner = currentUser.role === 'B2B_PARTNER';
  const canDeleteStudent = currentUser.role === 'SUPER_ADMIN' || currentUser.role === 'ADMIN';

  const [activeTab, setActiveTab] = useState<
    'overview' | 'timeline' | 'calls' | 'whatsapp' | 'emails' | 'followups' | 'applications' | 'documents' | 'payments' | 'notes' | 'commission' | 'pshare'
  >(isPartner ? 'overview' : 'overview');

  // Input state for quick actions
  const [newNote, setNewNote] = useState('');
  const [newWaText, setNewWaText] = useState('');
  const [callDuration, setCallDuration] = useState('180');
  const [callOutcome, setCallOutcome] = useState<'Answered - Interested' | 'Answered - Callback' | 'Switched Off' | 'Busy'>('Answered - Interested');
  const [callNotes, setCallNotes] = useState('');

  // Follow-up inputs
  const [fuDate, setFuDate] = useState(new Date().toISOString().split('T')[0]);
  const [fuTime, setFuTime] = useState('11:00 AM');
  const [fuType, setFuType] = useState('Call');

  // New Doc inputs
  const [newDocType, setNewDocType] = useState<'10th Marksheet' | '12th Marksheet' | 'Graduation Marksheet' | 'Aadhaar Card' | 'PAN Card' | 'Passport Photo'>('Graduation Marksheet');
  const [docFile, setDocFile] = useState<File | null>(null);
  const [docUploading, setDocUploading] = useState(false);
  const [mailSubject, setMailSubject] = useState('');
  const [mailBody, setMailBody] = useState('');
  const [mailSending, setMailSending] = useState(false);
  const [mailMsg, setMailMsg] = useState<{ ok: boolean; text: string } | null>(null);

  // Payment inputs
  const [payAmount, setPayAmount] = useState('1000');
  const [payType, setPayType] = useState<'Registration Fee' | 'Semester Fee' | 'Application Fee'>('Registration Fee');
  const [payMode, setPayMode] = useState<'UPI' | 'NetBanking' | 'Education Loan' | 'Credit Card'>('UPI');
  const [payTxnId, setPayTxnId] = useState('');

  // Student Edit Details State & Handlers
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [editNotice, setEditNotice] = useState<string>('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [editForm, setEditForm] = useState({
    studentName: '',
    phone: '',
    whatsapp: '',
    email: '',
    dob: '',
    gender: 'Male' as 'Male' | 'Female' | 'Other',
    city: '',
    district: '',
    state: '',
    qualification: '',
    passingYear: '',
    percentage: '',
    interestedCourse: '',
    preferredUniversity: '',
    totalFee: 0,
    budget: '',
    stage: 'NEW' as LeadStage,
    scoreCategory: '🟡 WARM' as '🔥 HOT' | '🟡 WARM' | '🔵 COLD' | '⚪ UNQUALIFIED',
    assignedCounsellorName: '',
  });

  const handleStartEdit = () => {
    if (!lead) return;
    setEditForm({
      studentName: lead.studentName || '',
      phone: lead.phone || '',
      whatsapp: lead.whatsapp || lead.phone || '',
      email: lead.email || '',
      dob: lead.dob || '',
      gender: (lead.gender as any) || 'Male',
      city: lead.city || '',
      district: lead.district || '',
      state: lead.state || '',
      qualification: lead.qualification || '',
      passingYear: lead.passingYear || '',
      percentage: lead.percentage || '',
      interestedCourse: lead.interestedCourse || '',
      preferredUniversity: lead.preferredUniversity || '',
      totalFee: lead.totalFee || 0,
      budget: lead.budget || '',
      stage: lead.stage || 'NEW',
      scoreCategory: lead.scoreCategory || '🟡 WARM',
      assignedCounsellorName: lead.assignedCounsellorName || currentUser.name,
    });
    setIsEditing(true);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!lead) return;
    if (!editForm.studentName.trim() || !editForm.phone.trim()) {
      alert('Student Name and Phone Number are required.');
      return;
    }

    updateLead(lead.id, {
      studentName: editForm.studentName.trim(),
      phone: editForm.phone.trim(),
      whatsapp: editForm.whatsapp.trim() || editForm.phone.trim(),
      email: editForm.email.trim(),
      dob: editForm.dob,
      gender: editForm.gender,
      city: editForm.city.trim(),
      district: editForm.district.trim(),
      state: editForm.state.trim(),
      qualification: editForm.qualification.trim(),
      passingYear: editForm.passingYear.trim(),
      percentage: editForm.percentage.trim(),
      interestedCourse: editForm.interestedCourse.trim(),
      preferredUniversity: editForm.preferredUniversity.trim(),
      totalFee: Number(editForm.totalFee) || 0,
      budget: editForm.budget.trim(),
      stage: editForm.stage,
      scoreCategory: editForm.scoreCategory,
      assignedCounsellorName: editForm.assignedCounsellorName.trim(),
    });

    setIsEditing(false);
    setEditNotice('✅ Student profile details updated successfully!');
    setTimeout(() => setEditNotice(''), 4000);
  };

  if (!selectedLeadId) return null;

  const lead = leads.find((l) => l.id === selectedLeadId);
  if (!lead) return null;

  // =========================================================================
  // STRICT DATA ISOLATION GUARD:
  // If currentUser is a B2B Partner and this student does NOT belong to them:
  // Immediately block access. No data leakage!
  // =========================================================================
  if (isPartner && lead.partnerId !== currentUser.partnerId) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-50 dark:bg-black/85 backdrop-blur-sm animate-fadeIn">
        <div className="bg-white dark:bg-zinc-950 border border-red-200 p-6 rounded-xl max-w-md text-center space-y-4 shadow-2xl">
          <div className="w-12 h-12 rounded-lg bg-red-500/20 text-red-600 mx-auto flex items-center justify-center border border-red-200">
            <Lock className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-50">Confidential Record — Access Denied</h3>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
            This student lead belongs to another consultancy agency or the direct central admissions pool. Under Vidya Marg partner isolation policy, your agency ({currentUser.partnerBusinessName}) does not have access permissions.
          </p>
          <button
            onClick={() => setSelectedLeadId(null)}
            className="w-full py-2.5 bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 text-xs font-bold rounded-xl transition-colors"
          >
            Return to My Workspace
          </button>
        </div>
      </div>
    );
  }

  // Calculate commission shares via rule engine
  const split = calculateCommissionSplit(
    lead.preferredUniversity,
    lead.interestedCourse,
    lead.totalFee || 175000,
    lead.partnerId
  );

  const handleSendWA = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWaText.trim()) return;
    sendWhatsAppMessage(lead.id, newWaText.trim());
    setNewWaText('');
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNote.trim()) return;
    addLeadNote(lead.id, newNote.trim());
    setNewNote('');
  };

  const handleAddCall = (e: React.FormEvent) => {
    e.preventDefault();
    addCallLog(lead.id, {
      durationSeconds: parseInt(callDuration) || 120,
      outcome: callOutcome as any,
      notes: callNotes || 'Regular counseling discussion regarding course structure.',
    });
    setCallNotes('');
  };

  const handleScheduleFollowUp = (e: React.FormEvent) => {
    e.preventDefault();
    scheduleFollowUp(lead.id, fuDate, fuTime, fuType);
    alert(`Follow-up scheduled for ${fuDate} at ${fuTime}!`);
  };

  const handleAddPayment = (e: React.FormEvent) => {
    e.preventDefault();
    addPaymentRecord(lead.id, {
      type: payType as any,
      amount: parseInt(payAmount) || 1000,
      paymentMode: payMode as any,
      transactionId: payTxnId || `TXN-${Math.floor(100000 + Math.random() * 900000)}`,
      date: new Date().toISOString().split('T')[0],
      status: 'Successful',
      universityName: lead.preferredUniversity,
      courseTitle: lead.interestedCourse,
      receiptNumber: `REC-${Math.floor(10000 + Math.random() * 90000)}`,
    });
    setPayTxnId('');
  };

  // Partner allowed tabs vs Admin/Counsellor full tabs
  const allowedTabs = isPartner
    ? [
        { id: 'overview', label: 'Overview' },
        { id: 'whatsapp', label: `WhatsApp (${lead.whatsappHistory.length})` },
        { id: 'applications', label: 'Application Status' },
        { id: 'documents', label: `Documents (${lead.documents.length})` },
        { id: 'payments', label: `Payments (${lead.payments.length})` },
        { id: 'pshare', label: 'My P-Share & Payout' },
      ]
    : [
        { id: 'overview', label: 'Overview' },
        { id: 'timeline', label: `Timeline (${lead.activities.length})` },
        { id: 'calls', label: `Calls (${lead.callLogs.length})` },
        { id: 'whatsapp', label: `WhatsApp (${lead.whatsappHistory.length})` },
        { id: 'emails', label: `Emails (${lead.emails.length})` },
        { id: 'followups', label: 'Follow-ups' },
        { id: 'applications', label: 'Application' },
        { id: 'documents', label: `Documents (${lead.documents.length})` },
        { id: 'payments', label: `Payments (${lead.payments.length})` },
        { id: 'notes', label: `Internal Notes (${lead.notes.length})` },
        { id: 'commission', label: 'Commission Engine' },
      ];

  const handleConfirmDelete = async () => {
    // Strict: delete only this lead.id — no other student records are touched
    const targetId = lead.id;
    setDeleteBusy(true);
    try {
      const ok = deleteLead(targetId);
      if (ok) {
        setShowDeleteConfirm(false);
        await syncNow();
      }
    } finally {
      setDeleteBusy(false);
    }
  };

  return (
    <>
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-3 bg-zinc-50 dark:bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 w-full max-w-5xl h-[95vh] sm:h-[90vh] rounded-lg shadow-2xl flex flex-col overflow-hidden text-zinc-900 dark:text-zinc-50">
        {/* Header Bar with Prominent Top Information Box - Compact & Dense */}
        <div className="p-2.5 sm:p-3.5 bg-zinc-50 dark:bg-black border-b border-zinc-200 dark:border-zinc-800">
          <div className="bg-[var(--vm-surface)] p-3 sm:p-3.5 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-2.5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-zinc-200 dark:border-zinc-800 pb-2">
              <div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  <StudentIdBadge studentId={lead.studentId} size="sm" showBreakdown={true} />
                  {lead.applicationId && (
                    <span className="font-mono text-[11px] px-2 py-0.2 rounded-md bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 font-bold border border-zinc-200 dark:border-zinc-800">
                      App: {lead.applicationId}
                    </span>
                  )}
                  <span className="text-[11px] px-2 py-0.2 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 font-bold border border-zinc-300 dark:border-zinc-700">
                    Status: {lead.stage.replace(/_/g, ' ')}
                  </span>
                </div>
                <h1 className="text-lg sm:text-xl font-black text-zinc-900 dark:text-zinc-50 tracking-tight mt-1 flex items-center gap-1.5">
                  <span>{lead.studentName}</span>
                  <span className="text-xs font-normal text-zinc-500 dark:text-zinc-400">({lead.gender || 'Student'}, {lead.city || lead.state})</span>
                </h1>
              </div>

              {/* Quick Stage Mover & Close */}
              <div className="flex items-center gap-1.5">
                {!isPartner && (
                  <div className="flex items-center gap-1 bg-zinc-50 dark:bg-black p-1 rounded-lg border border-zinc-200 dark:border-zinc-800">
                    <span className="text-[10px] text-zinc-500 dark:text-zinc-400 font-medium pl-1">Stage:</span>
                    <select
                      value={lead.stage}
                      onChange={(e) => moveLeadStage(lead.id, e.target.value as LeadStage)}
                      className="bg-white dark:bg-zinc-950 text-zinc-700 dark:text-zinc-200 text-xs font-bold rounded px-1.5 py-0.5 border border-zinc-200 dark:border-zinc-800 focus:outline-none"
                    >
                      <option value="NEW">New</option>
                      <option value="CONTACTED">Contacted</option>
                      <option value="QUALIFIED">Qualified</option>
                      <option value="INTERESTED">Interested</option>
                      <option value="COUNSELLING">Counselling</option>
                      <option value="APPLICATION_STARTED">Application Started</option>
                      <option value="DOCUMENTS_PENDING">Documents Pending</option>
                      <option value="DOCUMENT_VERIFICATION">Document Verification</option>
                      <option value="FEE_PENDING">Fee Pending</option>
                      <option value="FEE_PAID">Fee Paid</option>
                      <option value="ADMISSION_CONFIRMED">Admission Confirmed 🎉</option>
                      <option value="LOST">Lost</option>
                      <option value="NOT_INTERESTED">Not Interested</option>
                    </select>
                  </div>
                )}

                {/* Edit Student Details Button */}
                <button
                  type="button"
                  onClick={isEditing ? () => setIsEditing(false) : handleStartEdit}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all border active:scale-95 ${
                    isEditing
                      ? 'bg-red-500/20 text-red-600 border-red-200 hover:bg-red-500/30'
                      : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900'
                  }`}
                  title={isEditing ? 'Cancel Editing' : 'Edit Student Details'}
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>{isEditing ? 'Cancel Edit' : 'Edit Details'}</span>
                </button>

                {canDeleteStudent && (
                  <button
                    type="button"
                    onClick={() => setShowDeleteConfirm(true)}
                    className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all border active:scale-95 bg-red-500/20 text-red-600 border-red-200 hover:bg-red-500/30"
                    title={`Delete student ${lead.studentId || lead.id}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                )}

                <button
                  onClick={() => setSelectedLeadId(null)}
                  className="p-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Ownership & Identification Grid - Single Unified Student ID and One-Click WhatsApp */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              <div className="bg-zinc-50 dark:bg-black/80 p-2 rounded-lg border border-zinc-200 dark:border-zinc-800">
                <div className="text-[9px] text-zinc-500 dark:text-zinc-400 font-semibold uppercase tracking-wider">Universal Student ID</div>
                <div className="mt-0.5">
                  <StudentIdBadge studentId={lead.studentId} size="xs" copyable={true} />
                </div>
              </div>

              <div className="bg-zinc-50 dark:bg-black/80 p-2 rounded-lg border border-zinc-200 dark:border-zinc-800">
                <div className="text-[9px] text-zinc-500 dark:text-zinc-400 font-semibold uppercase tracking-wider">
                  {lead.partnerId ? 'B2B Partner ID' : 'Own Center ID'}
                </div>
                <div className="font-mono text-xs font-black text-zinc-700 dark:text-zinc-200 mt-0.5">
                  {lead.partnerId ? lead.partnerId : (lead.centerCode || 'VM01C')}
                </div>
              </div>

              <div className="bg-zinc-50 dark:bg-black/80 p-2 rounded-lg border border-zinc-200 dark:border-zinc-800">
                <div className="text-[9px] text-zinc-500 dark:text-zinc-400 font-semibold uppercase tracking-wider">Student Mobile</div>
                <div className="flex items-center justify-between gap-1 mt-0.5">
                  <span className="font-semibold text-zinc-800 dark:text-zinc-100 text-xs">+91 {lead.phone}</span>
                  <a
                    href={`https://wa.me/91${lead.whatsapp || lead.phone}?text=${encodeURIComponent(`Hello ${lead.studentName}, I am connecting with you from Vidya Marg regarding your admission.`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1 rounded bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:text-black dark:hover:bg-white shrink-0"
                    title="One-Click WhatsApp Chat"
                  >
                    <MessageSquare className="w-3 h-3" />
                  </a>
                </div>
              </div>

              <div className="bg-zinc-50 dark:bg-black/80 p-2 rounded-lg border border-zinc-200 dark:border-zinc-800">
                <div className="text-[9px] text-zinc-500 dark:text-zinc-400 font-semibold uppercase tracking-wider">Target Course & University</div>
                <div className="font-semibold text-zinc-900 dark:text-zinc-50 mt-0.5 truncate text-xs">
                  {lead.interestedCourse} • {lead.preferredUniversity}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tab Navigation - Compact */}
        <div className="px-2.5 sm:px-4 bg-zinc-50 dark:bg-black border-b border-zinc-200 dark:border-zinc-800 flex gap-1 sm:gap-1.5 overflow-x-auto text-xs shrink-0 scrollbar-none">
          {allowedTabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`py-2 px-2.5 font-semibold border-b-2 whitespace-nowrap transition-all text-xs ${
                activeTab === tab.id
                  ? 'border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200'
                  : 'border-transparent text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-100 dark:text-zinc-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content Body */}
        <div className="flex-1 overflow-y-auto p-3.5 sm:p-6 space-y-4 sm:space-y-6">
          {isEditing ? (
            <form onSubmit={handleSaveEdit} className="space-y-6 animate-fadeIn">
              <div className="flex items-center justify-between pb-3 border-b border-zinc-200 dark:border-zinc-800">
                <div>
                  <h3 className="text-base font-extrabold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
                    <Edit3 className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />
                    <span>Edit Student Profile & Enrollment Details</span>
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                    Update student demographics, academic background, contact details, and target course.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 text-xs font-bold transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:text-black dark:hover:bg-white text-xs font-bold flex items-center gap-1.5 shadow-md transition-all active:scale-95"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Save Changes</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {/* 1. Personal & Contact Details */}
                <div className="p-4 sm:p-5 rounded-lg bg-zinc-50 dark:bg-black/80 border border-zinc-200 dark:border-zinc-800 space-y-3.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-zinc-700 dark:text-zinc-200 uppercase tracking-wider">
                    <User className="w-4 h-4" />
                    <span>1. Personal & Contact</span>
                  </div>

                  <div className="space-y-3 text-xs">
                    <div>
                      <label className="block text-zinc-500 dark:text-zinc-400 mb-1 font-medium">Student Full Name *</label>
                      <input
                        type="text"
                        required
                        value={editForm.studentName}
                        onChange={(e) => setEditForm({ ...editForm, studentName: e.target.value })}
                        className="w-full px-3 py-1.5 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-zinc-500 dark:text-zinc-400 mb-1 font-medium">Phone Number (10 digits) *</label>
                      <input
                        type="tel"
                        required
                        value={editForm.phone}
                        onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                        className="w-full px-3 py-1.5 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-blue-500 font-mono"
                      />
                    </div>

                    <div>
                      <label className="block text-zinc-500 dark:text-zinc-400 mb-1 font-medium">WhatsApp Number</label>
                      <input
                        type="tel"
                        value={editForm.whatsapp}
                        onChange={(e) => setEditForm({ ...editForm, whatsapp: e.target.value })}
                        className="w-full px-3 py-1.5 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-blue-500 font-mono"
                      />
                    </div>

                    <div>
                      <label className="block text-zinc-500 dark:text-zinc-400 mb-1 font-medium">Email Address</label>
                      <input
                        type="email"
                        value={editForm.email}
                        onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                        className="w-full px-3 py-1.5 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-blue-500"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-zinc-500 dark:text-zinc-400 mb-1 font-medium">Gender</label>
                        <select
                          value={editForm.gender}
                          onChange={(e) => setEditForm({ ...editForm, gender: e.target.value as any })}
                          className="w-full px-2.5 py-1.5 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-blue-500"
                        >
                          <option value="Male">Male</option>
                          <option value="Female">Female</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>
                      <div className="sm:col-span-2 mt-1">
                        <DateOfBirthPicker
                          value={editForm.dob}
                          onChange={(newDob) => setEditForm({ ...editForm, dob: newDob })}
                          label="Date of Birth"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* 2. Academic Background & Location */}
                <div className="p-4 sm:p-5 rounded-lg bg-zinc-50 dark:bg-black/80 border border-zinc-200 dark:border-zinc-800 space-y-3.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-zinc-600 dark:text-zinc-300 uppercase tracking-wider">
                    <GraduationCap className="w-4 h-4" />
                    <span>2. Academics & Location</span>
                  </div>

                  <div className="space-y-3 text-xs">
                    <div>
                      <label className="block text-zinc-500 dark:text-zinc-400 mb-1 font-medium">Highest Qualification</label>
                      <input
                        type="text"
                        value={editForm.qualification}
                        onChange={(e) => setEditForm({ ...editForm, qualification: e.target.value })}
                        placeholder="e.g. 12th Commerce, Graduation, B.Com"
                        className="w-full px-3 py-1.5 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-zinc-200 dark:border-zinc-800"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-zinc-500 dark:text-zinc-400 mb-1 font-medium">Passing Year</label>
                        <input
                          type="text"
                          value={editForm.passingYear}
                          onChange={(e) => setEditForm({ ...editForm, passingYear: e.target.value })}
                          placeholder="e.g. 2023"
                          className="w-full px-3 py-1.5 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-zinc-200 dark:border-zinc-800 font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-zinc-500 dark:text-zinc-400 mb-1 font-medium">Aggregate Marks %</label>
                        <input
                          type="text"
                          value={editForm.percentage}
                          onChange={(e) => setEditForm({ ...editForm, percentage: e.target.value })}
                          placeholder="e.g. 68.5%"
                          className="w-full px-3 py-1.5 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-zinc-200 dark:border-zinc-800 font-mono"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-zinc-500 dark:text-zinc-400 mb-1 font-medium">State</label>
                      <input
                        type="text"
                        value={editForm.state}
                        onChange={(e) => setEditForm({ ...editForm, state: e.target.value })}
                        placeholder="e.g. Bihar, Delhi, Uttar Pradesh"
                        className="w-full px-3 py-1.5 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-zinc-200 dark:border-zinc-800"
                      />
                    </div>

                    <div>
                      <label className="block text-zinc-500 dark:text-zinc-400 mb-1 font-medium">City / District</label>
                      <input
                        type="text"
                        value={editForm.city}
                        onChange={(e) => setEditForm({ ...editForm, city: e.target.value, district: e.target.value })}
                        placeholder="e.g. Patna, New Delhi, Lucknow"
                        className="w-full px-3 py-1.5 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-zinc-200 dark:border-zinc-800"
                      />
                    </div>
                  </div>
                </div>

                {/* 3. Target Course & University Selection */}
                <div className="p-4 sm:p-5 rounded-lg bg-zinc-50 dark:bg-black/80 border border-zinc-200 dark:border-zinc-800 space-y-3.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-zinc-700 dark:text-zinc-200 uppercase tracking-wider">
                    <Briefcase className="w-4 h-4" />
                    <span>3. Course & Admissions</span>
                  </div>

                  <div className="space-y-3 text-xs">
                    <div>
                      <label className="block text-zinc-500 dark:text-zinc-400 mb-1 font-medium">Interested Course *</label>
                      <input
                        type="text"
                        required
                        value={editForm.interestedCourse}
                        onChange={(e) => setEditForm({ ...editForm, interestedCourse: e.target.value })}
                        placeholder="e.g. Online MBA, BCA, MCA, BBA"
                        className="w-full px-3 py-1.5 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-zinc-500 dark:text-zinc-400 mb-1 font-medium">Preferred University *</label>
                      <input
                        type="text"
                        required
                        value={editForm.preferredUniversity}
                        onChange={(e) => setEditForm({ ...editForm, preferredUniversity: e.target.value })}
                        placeholder="e.g. Amity University Online, Chandigarh University"
                        className="w-full px-3 py-1.5 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-blue-500"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-zinc-500 dark:text-zinc-400 mb-1 font-medium">Total Fee (₹)</label>
                        <input
                          type="number"
                          value={editForm.totalFee}
                          onChange={(e) => setEditForm({ ...editForm, totalFee: Number(e.target.value) || 0 })}
                          className="w-full px-3 py-1.5 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-blue-500 font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-zinc-500 dark:text-zinc-400 mb-1 font-medium">Budget</label>
                        <input
                          type="text"
                          value={editForm.budget}
                          onChange={(e) => setEditForm({ ...editForm, budget: e.target.value })}
                          placeholder="e.g. ₹1.5L - ₹2L"
                          className="w-full px-3 py-1.5 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-blue-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-zinc-500 dark:text-zinc-400 mb-1 font-medium">Pipeline Stage</label>
                      <select
                        value={editForm.stage}
                        onChange={(e) => setEditForm({ ...editForm, stage: e.target.value as any })}
                        className="w-full px-2.5 py-1.5 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 text-zinc-800 dark:text-zinc-100 font-bold focus:outline-none focus:border-blue-500"
                      >
                        <option value="NEW">New Lead</option>
                        <option value="CONTACTED">Contacted</option>
                        <option value="QUALIFIED">Qualified</option>
                        <option value="INTERESTED">Interested</option>
                        <option value="COUNSELLING">Counselling</option>
                        <option value="APPLICATION_STARTED">Application Started</option>
                        <option value="DOCUMENTS_PENDING">Documents Pending</option>
                        <option value="DOCUMENT_VERIFICATION">Document Verification</option>
                        <option value="FEE_PENDING">Fee Pending</option>
                        <option value="FEE_PAID">Fee Paid</option>
                        <option value="ADMISSION_CONFIRMED">Admission Confirmed 🎉</option>
                        <option value="LOST">Lost</option>
                        <option value="NOT_INTERESTED">Not Interested</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-zinc-500 dark:text-zinc-400 mb-1 font-medium">Priority / Lead Score</label>
                      <select
                        value={editForm.scoreCategory}
                        onChange={(e) => setEditForm({ ...editForm, scoreCategory: e.target.value as any })}
                        className="w-full px-2.5 py-1.5 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-blue-500"
                      >
                        <option value="🔥 HOT">🔥 HOT (High Intent)</option>
                        <option value="🟡 WARM">🟡 WARM (Considering)</option>
                        <option value="🔵 COLD">🔵 COLD (Future Intake)</option>
                        <option value="⚪ UNQUALIFIED">⚪ UNQUALIFIED</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Action Footer */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-zinc-200 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 text-xs font-bold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:text-black dark:hover:bg-white text-xs font-bold flex items-center gap-2 shadow-lg transition-all active:scale-95"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Student Details</span>
                </button>
              </div>
            </form>
          ) : (
            <>
              {/* TAB: OVERVIEW */}
              {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Personal Information */}
                <div className="p-5 rounded-lg bg-zinc-50 dark:bg-black/70 border border-zinc-200 dark:border-zinc-800 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-zinc-700 dark:text-zinc-200 uppercase tracking-wider">
                    <User className="w-4 h-4" />
                    <span>Personal Details</span>
                  </div>
                  <div className="space-y-2 text-xs divide-y divide-zinc-100 dark:divide-zinc-800">
                    <div className="flex justify-between pt-1">
                      <span className="text-zinc-500 dark:text-zinc-400">Full Name</span>
                      <span className="font-semibold text-zinc-900 dark:text-zinc-50">{lead.studentName}</span>
                    </div>
                    <div className="flex justify-between pt-2">
                      <span className="text-zinc-500 dark:text-zinc-400">Phone Number</span>
                      <a href={`tel:${lead.phone}`} className="font-semibold text-zinc-600 dark:text-zinc-300 hover:underline">
                        +91 {lead.phone}
                      </a>
                    </div>
                    <div className="flex justify-between pt-2">
                      <span className="text-zinc-500 dark:text-zinc-400">WhatsApp</span>
                      <a href={`https://wa.me/91${lead.whatsapp}`} target="_blank" rel="noreferrer" className="font-semibold text-zinc-700 dark:text-zinc-200 hover:underline">
                        +91 {lead.whatsapp}
                      </a>
                    </div>
                    <div className="flex justify-between pt-2">
                      <span className="text-zinc-500 dark:text-zinc-400">Email Address</span>
                      <span className="font-semibold text-zinc-800 dark:text-zinc-100">{lead.email}</span>
                    </div>
                    <div className="flex justify-between pt-2">
                      <span className="text-zinc-500 dark:text-zinc-400">Date of Birth</span>
                      <span className="font-semibold text-zinc-800 dark:text-zinc-100">{lead.dob || 'Not provided'}</span>
                    </div>
                    <div className="flex justify-between pt-2">
                      <span className="text-zinc-500 dark:text-zinc-400">Gender</span>
                      <span className="font-semibold text-zinc-800 dark:text-zinc-100">{lead.gender || 'Not specified'}</span>
                    </div>
                  </div>
                </div>

                {/* Academic & Geographic Details */}
                <div className="p-5 rounded-lg bg-zinc-50 dark:bg-black/70 border border-zinc-200 dark:border-zinc-800 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-zinc-600 dark:text-zinc-300 uppercase tracking-wider">
                    <GraduationCap className="w-4 h-4" />
                    <span>Academic & Location</span>
                  </div>
                  <div className="space-y-2 text-xs divide-y divide-zinc-100 dark:divide-zinc-800">
                    <div className="flex justify-between pt-1">
                      <span className="text-zinc-500 dark:text-zinc-400">Highest Qualification</span>
                      <span className="font-semibold text-zinc-900 dark:text-zinc-50">{lead.qualification}</span>
                    </div>
                    <div className="flex justify-between pt-2">
                      <span className="text-zinc-500 dark:text-zinc-400">Passing Year</span>
                      <span className="font-semibold text-zinc-800 dark:text-zinc-100">{lead.passingYear}</span>
                    </div>
                    <div className="flex justify-between pt-2">
                      <span className="text-zinc-500 dark:text-zinc-400">Aggregate Marks</span>
                      <span className="font-semibold text-zinc-700 dark:text-zinc-200">{lead.percentage || '65%'}</span>
                    </div>
                    <div className="flex justify-between pt-2">
                      <span className="text-zinc-500 dark:text-zinc-400">State</span>
                      <span className="font-semibold text-zinc-800 dark:text-zinc-100">{lead.state}</span>
                    </div>
                    <div className="flex justify-between pt-2">
                      <span className="text-zinc-500 dark:text-zinc-400">District / City</span>
                      <span className="font-semibold text-zinc-800 dark:text-zinc-100">{lead.district || lead.city}</span>
                    </div>
                  </div>
                </div>

                {/* Course & Attribution */}
                <div className="p-5 rounded-lg bg-zinc-50 dark:bg-black/70 border border-zinc-200 dark:border-zinc-800 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-zinc-600 dark:text-zinc-300 uppercase tracking-wider">
                    <Briefcase className="w-4 h-4" />
                    <span>Program & Intake</span>
                  </div>
                  <div className="space-y-2 text-xs divide-y divide-zinc-100 dark:divide-zinc-800">
                    <div className="flex justify-between pt-1">
                      <span className="text-zinc-500 dark:text-zinc-400">Target University</span>
                      <span className="font-semibold text-zinc-900 dark:text-zinc-50">{lead.preferredUniversity}</span>
                    </div>
                    <div className="flex justify-between pt-2">
                      <span className="text-zinc-500 dark:text-zinc-400">Target Course</span>
                      <span className="font-semibold text-zinc-800 dark:text-zinc-100">{lead.interestedCourse}</span>
                    </div>
                    <div className="flex justify-between pt-2">
                      <span className="text-zinc-500 dark:text-zinc-400">Learning Mode</span>
                      <span className="font-semibold text-zinc-800 dark:text-zinc-100">{lead.mode || 'Online'}</span>
                    </div>
                    <div className="flex justify-between pt-2">
                      <span className="text-zinc-500 dark:text-zinc-400">Total Program Fee</span>
                      <span className="font-semibold text-zinc-700 dark:text-zinc-200">₹{lead.totalFee.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex justify-between pt-2">
                      <span className="text-zinc-500 dark:text-zinc-400">Lead Source</span>
                      <span className="font-semibold text-zinc-600 dark:text-zinc-300">{lead.source}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Quick Contact Bar */}
              <div className="p-4 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-zinc-900 dark:text-zinc-50">Direct Connect:</span>
                  <a
                    href={`tel:${lead.phone}`}
                    className="px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 text-xs font-semibold flex items-center gap-1.5 border border-zinc-200 dark:border-zinc-800"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>Call +91 {lead.phone}</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => openWhatsAppWebModal(lead.id)}
                    className="px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 text-xs font-semibold flex items-center gap-1.5 border border-zinc-200 dark:border-zinc-800 transition-all active:scale-95"
                    title="Open WhatsApp Web & Business Desk"
                  >
                    <MessageSquare className="w-3.5 h-3.5 fill-current" />
                    <span>WhatsApp Web Desk</span>
                  </button>
                  <a
                    href={`https://web.whatsapp.com/send?phone=91${lead.whatsapp || lead.phone}`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-2.5 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 text-xs font-medium flex items-center gap-1 border border-zinc-300 dark:border-zinc-700"
                    title="Launch directly in web.whatsapp.com"
                  >
                    <Laptop className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" />
                    <span>Direct Web</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleStartEdit}
                    className="px-2.5 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 text-xs font-semibold flex items-center gap-1 border border-zinc-200 dark:border-zinc-800 transition-all active:scale-95"
                    title="Edit Student Information"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit Profile</span>
                  </button>
                </div>

                <div className="text-xs text-zinc-500 dark:text-zinc-400">
                  Admission Status: <strong className="text-zinc-700 dark:text-zinc-200">{lead.stage.replace(/_/g, ' ')}</strong>
                </div>
              </div>

              {/* Remarks / Candidate Background */}
              {lead.notes && lead.notes.length > 0 && (
                <div className="p-4 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-zinc-700 dark:text-zinc-200 uppercase tracking-wider">
                    <FileText className="w-4 h-4" />
                    <span>Remarks / Candidate Background</span>
                  </div>
                  <div className="space-y-1.5">
                    {lead.notes.map((note, idx) => (
                      <div key={idx} className="p-2.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-700 dark:text-zinc-200 leading-relaxed">
                        {note}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB: B2B PARTNER P-SHARE (PARTNER ONLY VIEW - ZERO EXPOSURE OF INTERNAL MARGINS) */}
          {activeTab === 'pshare' && isPartner && (
            <div className="space-y-6">
              <div className="p-6 rounded-xl bg-[var(--vm-surface)] border border-zinc-200 dark:border-zinc-800 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Coins className="w-5 h-5 text-zinc-700 dark:text-zinc-200" />
                    <span className="text-sm font-bold text-zinc-900 dark:text-zinc-50">Your Authorized P-Share Terms</span>
                  </div>
                  <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 font-bold">
                    Partner Code: {currentUser.partnerId}
                  </span>
                </div>

                <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                  Commission earned for enrolling {lead.studentName} into {lead.preferredUniversity} ({lead.interestedCourse}).
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                  <div className="p-4 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
                    <div className="text-[11px] text-zinc-500 dark:text-zinc-400">Total Course Fee</div>
                    <div className="text-xl font-black text-zinc-900 dark:text-zinc-50 mt-1">
                      ₹{lead.totalFee.toLocaleString('en-IN')}
                    </div>
                    <div className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-0.5">Approved university tariff</div>
                  </div>

                  <div className="p-4 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
                    <div className="text-[11px] text-zinc-700 dark:text-zinc-200 font-semibold">Your Contracted P-Share</div>
                    <div className="text-2xl font-black text-zinc-700 dark:text-zinc-200 mt-1">
                      ₹{split.partnerPShareAmount.toLocaleString('en-IN')}
                    </div>
                    <div className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                      Rate: {split.partnerPShareValue}% of course fee
                    </div>
                  </div>

                  <div className="p-4 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
                    <div className="text-[11px] text-zinc-500 dark:text-zinc-400">Payout Settlement Status</div>
                    <div className="text-lg font-black text-zinc-700 dark:text-zinc-200 mt-1">
                      {lead.stage === 'ADMISSION_CONFIRMED' ? 'Eligible for Payout' : 'Pending Admission'}
                    </div>
                    <div className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-0.5">Disbursed via bank transfer</div>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-[11px] text-zinc-500 dark:text-zinc-400">
                  ℹ️ Commission payouts are processed on the 10th and 25th of each month directly to your verified consultancy bank account upon university confirmation of 1st semester fees.
                </div>
              </div>
            </div>
          )}

          {/* TAB: APPLICATIONS */}
          {activeTab === 'applications' && (
            <div className="space-y-4">
              <div className="p-5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold text-zinc-900 dark:text-zinc-50">University Formal Application</div>
                    <div className="text-[11px] font-mono text-zinc-600 dark:text-zinc-300">
                      Application ID: {lead.applicationId || 'Pending initiation'}
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200">
                    {lead.stage.replace(/_/g, ' ')}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-zinc-200 dark:border-zinc-800 text-xs">
                  <div>
                    <div className="text-zinc-500 dark:text-zinc-400 text-[11px]">University</div>
                    <div className="font-semibold text-zinc-900 dark:text-zinc-50">{lead.preferredUniversity}</div>
                  </div>
                  <div>
                    <div className="text-zinc-500 dark:text-zinc-400 text-[11px]">Course</div>
                    <div className="font-semibold text-zinc-900 dark:text-zinc-50">{lead.interestedCourse}</div>
                  </div>
                  <div>
                    <div className="text-zinc-500 dark:text-zinc-400 text-[11px]">Intake Session</div>
                    <div className="font-semibold text-zinc-900 dark:text-zinc-50">July 2026 Batch</div>
                  </div>
                  <div>
                    <div className="text-zinc-500 dark:text-zinc-400 text-[11px]">Total Fee</div>
                    <div className="font-semibold text-zinc-700 dark:text-zinc-200">₹{lead.totalFee.toLocaleString('en-IN')}</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB: DOCUMENTS */}
          {activeTab === 'documents' && (
            <div className="space-y-6">
              {/* Add / Upload new document form */}
              <div className="p-4 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 space-y-3">
                <div className="text-xs font-bold text-zinc-700 dark:text-zinc-200 uppercase tracking-wider flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5" />
                  <span>Upload / Record Student Document</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] text-zinc-500 dark:text-zinc-400">Document Type</label>
                    <select
                      value={newDocType}
                      onChange={(e) => setNewDocType(e.target.value as any)}
                      className="w-full mt-1 bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-xl px-3 py-2 text-xs text-zinc-900 dark:text-zinc-50"
                    >
                      <option value="10th Marksheet">10th Marksheet</option>
                      <option value="12th Marksheet">12th Marksheet</option>
                      <option value="Graduation Marksheet">Graduation Marksheet</option>
                      <option value="Graduation Certificate">Graduation Certificate</option>
                      <option value="Aadhaar Card">Aadhaar Card</option>
                      <option value="Passport Photo">Passport Photo</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] text-zinc-500 dark:text-zinc-400">File (PDF / JPG / PNG, max 8 MB)</label>
                    <input
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx"
                      onChange={(e) => setDocFile(e.target.files?.[0] || null)}
                      className="w-full mt-1 bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-xl px-3 py-1.5 text-xs text-zinc-900 dark:text-zinc-50 file:mr-3 file:rounded-lg file:border-0 file:bg-zinc-200 dark:bg-zinc-800 file:px-3 file:py-1 file:text-xs file:text-zinc-900 dark:text-zinc-50"
                    />
                  </div>
                </div>
                <button
                  type="button"
                  disabled={docUploading}
                  onClick={async () => {
                    if (!docFile) return alert('Please choose a file first.');
                    setDocUploading(true);
                    try {
                      const fd = new FormData();
                      fd.append('leadId', lead.id);
                      fd.append('docType', newDocType);
                      fd.append('file', docFile);
                      const res = await fetch('/api/files', { method: 'POST', body: fd, credentials: 'same-origin' });
                      const j = await res.json().catch(() => ({}));
                      if (!res.ok) throw new Error(j.error || 'Upload failed');
                      addStudentDocument(lead.id, {
                        docType: newDocType,
                        status: 'Uploaded',
                        fileName: j.file.name,
                        fileUrl: j.file.url,
                        uploadedAt: new Date().toLocaleString('en-IN'),
                        uploadedBy: currentUser.name,
                      });
                      setDocFile(null);
                    } catch (err: any) {
                      alert(err?.message || 'Upload failed');
                    } finally {
                      setDocUploading(false);
                    }
                  }}
                  className="px-4 py-2 bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 disabled:opacity-60 text-white font-bold text-xs rounded-xl"
                >
                  {docUploading ? 'Uploading...' : 'Upload Document'}
                </button>
              </div>

              {/* Document List */}
              <div className="space-y-3">
                <div className="text-xs font-bold text-zinc-900 dark:text-zinc-50">Document Checklist</div>
                {lead.documents.length === 0 ? (
                  <div className="p-6 text-center text-xs text-zinc-500 dark:text-zinc-400 bg-zinc-50 dark:bg-black rounded-lg border border-zinc-200 dark:border-zinc-800">
                    No documents uploaded yet.
                  </div>
                ) : (
                  lead.documents.map((doc) => {
                    const isVerified = doc.status === 'Verified';
                    const isRejected = doc.status === 'Rejected';

                    return (
                      <div
                        key={doc.id}
                        className="p-4 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div>
                          <div className="font-bold text-xs text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
                            <span>{doc.docType}</span>
                            <span
                              className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                                isVerified
                                  ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800'
                                  : isRejected
                                  ? 'bg-red-500/20 text-red-600'
                                  : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100'
                              }`}
                            >
                              {doc.status}
                            </span>
                          </div>
                          <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5 font-mono">
                            {doc.fileUrl ? (
                              <a href={doc.fileUrl} target="_blank" rel="noreferrer" className="text-zinc-600 dark:text-zinc-300 hover:underline">
                                {doc.fileName || 'Open file'}
                              </a>
                            ) : (
                              doc.fileName || 'Pending File Upload'
                            )}
                          </div>
                          {doc.verifiedBy && (
                            <div className="text-[10px] text-zinc-700 dark:text-zinc-200 mt-1">
                              ✓ Verified by {doc.verifiedBy} ({doc.verifiedAt})
                            </div>
                          )}
                        </div>

                        {!isPartner && (
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => updateDocumentStatus(lead.id, doc.id, 'Verified')}
                              className="px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 text-xs font-semibold flex items-center gap-1 border border-zinc-200 dark:border-zinc-800 transition-colors"
                            >
                              <CheckCircle className="w-3.5 h-3.5" />
                              <span>Verify</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                const reason = prompt('Reason for rejection:');
                                if (reason) updateDocumentStatus(lead.id, doc.id, 'Rejected', reason);
                              }}
                              className="px-3 py-1.5 rounded-xl bg-red-500/20 hover:bg-red-500/30 text-red-600 text-xs font-semibold flex items-center gap-1 border border-red-200 transition-colors"
                            >
                              <XCircle className="w-3.5 h-3.5" />
                              <span>Reject</span>
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* TAB: PAYMENTS */}
          {activeTab === 'payments' && (
            <div className="space-y-6">
              {!isPartner && (
                <form onSubmit={handleAddPayment} className="p-4 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 space-y-3">
                  <div className="text-xs font-bold text-zinc-700 dark:text-zinc-200 uppercase tracking-wider flex items-center gap-1.5">
                    <CreditCard className="w-3.5 h-3.5" />
                    <span>Record Student Fee Payment</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="text-[11px] text-zinc-500 dark:text-zinc-400">Payment Type</label>
                      <select
                        value={payType}
                        onChange={(e) => setPayType(e.target.value as any)}
                        className="w-full mt-1 bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-xl px-3 py-2 text-xs text-zinc-900 dark:text-zinc-50"
                      >
                        <option value="Registration Fee">Registration Fee</option>
                        <option value="Semester Fee">Semester Fee</option>
                        <option value="Application Fee">Application Fee</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[11px] text-zinc-500 dark:text-zinc-400">Amount (₹)</label>
                      <input
                        type="number"
                        value={payAmount}
                        onChange={(e) => setPayAmount(e.target.value)}
                        className="w-full mt-1 bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-xl px-3 py-2 text-xs text-zinc-900 dark:text-zinc-50"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] text-zinc-500 dark:text-zinc-400">Payment Mode</label>
                      <select
                        value={payMode}
                        onChange={(e) => setPayMode(e.target.value as any)}
                        className="w-full mt-1 bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-xl px-3 py-2 text-xs text-zinc-900 dark:text-zinc-50"
                      >
                        <option value="UPI">UPI (GPay / PhonePe / Paytm)</option>
                        <option value="NetBanking">NetBanking</option>
                        <option value="Education Loan">Education Loan</option>
                        <option value="Credit Card">Credit Card / EMI</option>
                      </select>
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-zinc-900 hover:bg-zinc-700 text-white font-bold text-xs rounded-xl"
                  >
                    Record Payment
                  </button>
                </form>
              )}

              {/* Payments History */}
              <div className="space-y-3">
                <div className="text-xs font-bold text-zinc-900 dark:text-zinc-50">Payment Transactions</div>
                {lead.payments.length === 0 ? (
                  <div className="p-6 text-center text-xs text-zinc-500 dark:text-zinc-400 bg-zinc-50 dark:bg-black rounded-lg border border-zinc-200 dark:border-zinc-800">
                    No payments logged yet.
                  </div>
                ) : (
                  lead.payments.map((p) => (
                    <div key={p.id} className="p-4 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
                      <div>
                        <div className="font-bold text-xs text-zinc-900 dark:text-zinc-50">{p.type}</div>
                        <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                          {p.paymentMode} • Txn: <span className="font-mono text-zinc-700 dark:text-zinc-200">{p.transactionId}</span>
                        </div>
                        <div className="text-[10px] text-zinc-500 dark:text-zinc-400">{p.date} • Receipt: {p.receiptNumber}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-black text-zinc-700 dark:text-zinc-200">
                          ₹{p.amount.toLocaleString('en-IN')}
                        </div>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200">
                          {p.status}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB: WHATSAPP (Universal: Available to Admin, Counsellor, and Partner for their student) */}
          {activeTab === 'whatsapp' && (
            <div className="space-y-3">
              {/* Chat History Box */}
              <div className="bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl p-3 h-56 overflow-y-auto space-y-2">
                {lead.whatsappHistory.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-xs text-zinc-500 dark:text-zinc-400 gap-1">
                    <MessageSquare className="w-5 h-5 text-zinc-400 dark:text-zinc-500" />
                    <span>No WhatsApp chat history recorded yet.</span>
                    <span className="text-[10px] text-zinc-400 dark:text-zinc-500">Select a template below to start conversation.</span>
                  </div>
                ) : (
                  lead.whatsappHistory.map((m) => (
                    <div
                      key={m.id}
                      className={`max-w-md p-2.5 rounded-xl text-xs ${
                        m.sender === 'student'
                          ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 mr-auto rounded-bl-none'
                          : 'bg-zinc-100 dark:bg-zinc-900/70 border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300 ml-auto rounded-br-none'
                      }`}
                    >
                      <div className="text-[10px] opacity-60 mb-0.5">
                        {m.sender === 'student' ? lead.studentName : isPartner ? currentUser.name : 'Admissions Advisor'}
                      </div>
                      <div>{m.message}</div>
                      <div className="text-[9px] opacity-50 text-right mt-0.5">{m.timestamp}</div>
                    </div>
                  ))
                )}
              </div>

              {/* 1-Click Fast Template Inserters */}
              <div className="space-y-1">
                <div className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider flex items-center justify-between flex-wrap gap-2">
                  <span>Insert Pre-Approved WhatsApp Template:</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openWhatsAppWebModal(lead.id, newWaText)}
                      className="text-zinc-700 dark:text-zinc-200 hover:text-zinc-700 dark:text-zinc-200 font-bold flex items-center gap-1 text-[10px] bg-zinc-100 dark:bg-zinc-900/60 px-2 py-0.5 rounded border border-zinc-200 dark:border-zinc-800"
                    >
                      <Laptop className="w-3 h-3" />
                      <span>WhatsApp Web Desk (Non-API) ↗</span>
                    </button>
                    <a
                      href={`https://web.whatsapp.com/send?phone=91${lead.whatsapp || lead.phone}&text=${encodeURIComponent(newWaText || `Hello ${lead.studentName}, connecting from Vidya Marg regarding your application for ${lead.interestedCourse}.`)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-zinc-700 dark:text-zinc-200 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 font-medium flex items-center gap-1 text-[10px]"
                    >
                      <span>Direct Web ↗</span>
                    </a>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs scrollbar-none">
                  <button
                    type="button"
                    onClick={() => setNewWaText(`Hello ${lead.studentName}, greetings from Vidya Marg! 🎓\n\nThank you for your interest in the ${lead.interestedCourse} program at ${lead.preferredUniversity}. Your student reference code is ${lead.studentId}.\n\nWould today 11:30 AM or 3:00 PM be convenient for a quick 5-minute clarity call with our Academic Advisor?\n\nBest regards,\nVidya Marg Admissions Desk`)}
                    className="px-2.5 py-1 rounded-lg bg-white dark:bg-zinc-950 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800 text-[11px] whitespace-nowrap active:scale-95"
                  >
                    👋 Welcome
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewWaText(`Dear ${lead.studentName},\n\nHere are the program highlights for ${lead.interestedCourse} at ${lead.preferredUniversity}:\n✅ UGC-DEB / NAAC A++ Entitled\n✅ Total Academic Fee: ₹${lead.totalFee.toLocaleString('en-IN')}\n✅ Flexible 0% Interest EMI Available\n\nReply YES once reviewed, and we will reserve your scholarship seat!\n\nRegards,\nVidya Marg Admissions`)}
                    className="px-2.5 py-1 rounded-lg bg-white dark:bg-zinc-950 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800 text-[11px] whitespace-nowrap active:scale-95"
                  >
                    📖 Prospectus
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewWaText(`Namaste ${lead.studentName} ji! 🙏\n\nAapke ${lead.interestedCourse} admission ke liye document verification pending hai:\n1. 10th & 12th Marksheet\n2. Graduation Marksheet\n3. Aadhaar Card\n\nAap directly is WhatsApp number par photos send kar sakte hain. Student ID: ${lead.studentId}.\n\nThank you,\nVidya Marg Verification Desk`)}
                    className="px-2.5 py-1 rounded-lg bg-white dark:bg-zinc-950 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800 text-[11px] whitespace-nowrap active:scale-95"
                  >
                    📋 Docs Required
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewWaText(`Dear ${lead.studentName},\n\nYour eligibility for ${lead.interestedCourse} at ${lead.preferredUniversity} is verified! 🎉\n\nTo lock your seat in this batch, monthly EMI is available starting at ₹3,500/mo (0% Interest via GrayQuest/Avanse).\nOfficial Payment Link: https://vidyamarg.com/pay/${lead.studentId}\n\nReply if you need help with EMI!\nVidya Marg Team`)}
                    className="px-2.5 py-1 rounded-lg bg-white dark:bg-zinc-950 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800 text-[11px] whitespace-nowrap active:scale-95"
                  >
                    💳 Fee & EMI
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewWaText(`🎉 CONGRATULATIONS ${lead.studentName}! 🎉\n\nYour admission has been officially confirmed for ${lead.interestedCourse} at ${lead.preferredUniversity}!\nStudent ID: ${lead.studentId}\nStatus: ADMISSION CONFIRMED ✅\n\nWelcome to your academic journey with Vidya Marg!`)}
                    className="px-2.5 py-1 rounded-lg bg-white dark:bg-zinc-950 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800 text-[11px] whitespace-nowrap active:scale-95"
                  >
                    🎉 Confirmed
                  </button>
                </div>
              </div>

              {/* Send Form */}
              <form onSubmit={handleSendWA} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Type or customize WhatsApp message..."
                  value={newWaText}
                  onChange={(e) => setNewWaText(e.target.value)}
                  className="flex-1 bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-900 dark:text-zinc-50 placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:border-zinc-300 dark:border-zinc-700"
                />
                <button
                  type="submit"
                  className="px-3.5 py-2 bg-zinc-900 hover:bg-zinc-700 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition-all active:scale-95 shadow-sm"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send</span>
                </button>
              </form>
            </div>
          )}

          {/* ADMIN ONLY TABS: TIMELINE, CALLS, EMAILS, FOLLOWUPS, NOTES, COMMISSION */}
          {!isPartner && (
            <>
              {/* TAB: TIMELINE */}
              {activeTab === 'timeline' && (
                <div className="space-y-4">
                  <h2 className="text-sm font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
                    <History className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />
                    <span>Complete Activity Audit Log (Internal)</span>
                  </h2>
                  <div className="relative border-l border-zinc-200 dark:border-zinc-800 ml-4 pl-6 space-y-6">
                    {lead.activities.map((act) => (
                      <div key={act.id} className="relative group">
                        <div className="absolute -left-[31px] top-1 w-3.5 h-3.5 rounded-full bg-zinc-100 dark:bg-zinc-900 border-2 border-zinc-300 dark:border-zinc-700 group-hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 transition-colors"></div>
                        <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
                          <span className="font-semibold text-zinc-800 dark:text-zinc-100">{act.title}</span>
                          <span className="text-[10px] text-zinc-500 dark:text-zinc-400">{act.timestamp}</span>
                        </div>
                        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">{act.description}</p>
                        <div className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-1">
                          By: <strong className="text-zinc-500 dark:text-zinc-400">{act.performedBy}</strong> ({act.role})
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB: CALLS */}
              {activeTab === 'calls' && (
                <div className="space-y-6">
                  <form onSubmit={handleAddCall} className="p-4 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 space-y-3">
                    <div className="text-xs font-bold text-zinc-600 dark:text-zinc-300 flex items-center gap-1.5 uppercase">
                      <Phone className="w-3.5 h-3.5" />
                      <span>Log Tele-Counselling Call</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-[11px] text-zinc-500 dark:text-zinc-400">Call Outcome</label>
                        <select
                          value={callOutcome}
                          onChange={(e) => setCallOutcome(e.target.value as any)}
                          className="w-full mt-1 bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-xl px-3 py-2 text-xs text-zinc-900 dark:text-zinc-50"
                        >
                          <option value="Answered - Interested">Answered - Interested</option>
                          <option value="Answered - Callback">Answered - Callback Requested</option>
                          <option value="Switched Off">Switched Off / Not Reachable</option>
                          <option value="Busy">Line Busy</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-[11px] text-zinc-500 dark:text-zinc-400">Call Duration (seconds)</label>
                        <input
                          type="number"
                          value={callDuration}
                          onChange={(e) => setCallDuration(e.target.value)}
                          className="w-full mt-1 bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-xl px-3 py-2 text-xs text-zinc-900 dark:text-zinc-50"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-[11px] text-zinc-500 dark:text-zinc-400">Discussion Notes</label>
                      <textarea
                        rows={2}
                        value={callNotes}
                        onChange={(e) => setCallNotes(e.target.value)}
                        placeholder="Candidate wants to verify loan EMI option..."
                        className="w-full mt-1 bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-xl p-3 text-xs text-zinc-900 dark:text-zinc-50 placeholder-zinc-400 dark:placeholder-zinc-500"
                      />
                    </div>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black font-bold text-xs rounded-xl"
                    >
                      Save Call Log
                    </button>
                  </form>
                </div>
              )}

              {/* TAB: EMAILS */}
              {activeTab === 'emails' && (
                <div className="space-y-4">
                  {currentUser.role !== 'B2B_PARTNER' && (
                    <form
                      className="p-4 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 space-y-2"
                      onSubmit={async (e) => {
                        e.preventDefault();
                        setMailSending(true);
                        setMailMsg(null);
                        try {
                          const res = await fetch('/api/email/send', {
                            method: 'POST',
                            credentials: 'same-origin',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ leadId: lead.id, subject: mailSubject, body: mailBody }),
                          });
                          const j = await res.json().catch(() => ({}));
                          if (!res.ok) throw new Error(j.error || 'Email failed');
                          setMailSubject('');
                          setMailBody('');
                          setMailMsg({ ok: true, text: `Email sent to ${lead.email}` });
                          setTimeout(() => void syncNow(), 600);
                        } catch (err: any) {
                          setMailMsg({ ok: false, text: err?.message || 'Email failed' });
                        } finally {
                          setMailSending(false);
                        }
                      }}
                    >
                      <div className="text-xs font-bold text-zinc-900 dark:text-zinc-50">Send email to {lead.email || '(no email on file)'}</div>
                      <input
                        required
                        value={mailSubject}
                        onChange={(e) => setMailSubject(e.target.value)}
                        placeholder="Subject"
                        className="w-full bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-xl px-3 py-2 text-xs text-zinc-900 dark:text-zinc-50"
                      />
                      <textarea
                        required
                        rows={5}
                        value={mailBody}
                        onChange={(e) => setMailBody(e.target.value)}
                        placeholder="Message"
                        className="w-full bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-xl px-3 py-2 text-xs text-zinc-900 dark:text-zinc-50"
                      />
                      {mailMsg && <div className={`text-xs ${mailMsg.ok ? 'text-zinc-700 dark:text-zinc-200' : 'text-red-600'}`}>{mailMsg.text}</div>}
                      <button
                        type="submit"
                        disabled={mailSending || !lead.email}
                        className="px-4 py-2 bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 disabled:opacity-60 text-white font-bold text-xs rounded-xl"
                      >
                        {mailSending ? 'Sending...' : 'Send email'}
                      </button>
                    </form>
                  )}
                  <div className="text-xs text-zinc-500 dark:text-zinc-400">Sent emails to {lead.email}</div>
                  {lead.emails.map((em) => (
                    <div key={em.id} className="p-4 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-zinc-900 dark:text-zinc-50">{em.subject}</span>
                        <span className="text-[10px] text-zinc-500 dark:text-zinc-400">{em.timestamp}</span>
                      </div>
                      <div className="text-xs text-zinc-700 dark:text-zinc-200 bg-zinc-50 dark:bg-black p-3 rounded-xl whitespace-pre-line border border-zinc-200 dark:border-zinc-800">
                        {em.body}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* TAB: FOLLOWUPS */}
              {activeTab === 'followups' && (
                <div className="space-y-4">
                  <form onSubmit={handleScheduleFollowUp} className="p-4 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 space-y-4">
                    <div className="text-xs font-bold text-zinc-700 dark:text-zinc-200 uppercase tracking-wider">
                      Schedule Next Follow-Up / Task
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="text-[11px] text-zinc-500 dark:text-zinc-400">Date</label>
                        <input
                          type="date"
                          value={fuDate}
                          onChange={(e) => setFuDate(e.target.value)}
                          className="w-full mt-1 bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-xl px-3 py-2 text-xs text-zinc-900 dark:text-zinc-50"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-zinc-500 dark:text-zinc-400">Time</label>
                        <input
                          type="text"
                          value={fuTime}
                          onChange={(e) => setFuTime(e.target.value)}
                          className="w-full mt-1 bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-xl px-3 py-2 text-xs text-zinc-900 dark:text-zinc-50"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-zinc-500 dark:text-zinc-400">Type</label>
                        <select
                          value={fuType}
                          onChange={(e) => setFuType(e.target.value)}
                          className="w-full mt-1 bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-xl px-3 py-2 text-xs text-zinc-900 dark:text-zinc-50"
                        >
                          <option value="Call">Call</option>
                          <option value="WhatsApp">WhatsApp</option>
                          <option value="Document Verification">Document Verification</option>
                          <option value="Fee Follow-up">Fee Follow-up</option>
                        </select>
                      </div>
                    </div>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-zinc-900 hover:bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black font-bold text-xs rounded-xl"
                    >
                      Save Schedule
                    </button>
                  </form>
                </div>
              )}

              {/* TAB: NOTES (INTERNAL ONLY) */}
              {activeTab === 'notes' && (
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-xs text-zinc-700 dark:text-zinc-200 font-bold">
                    <ShieldCheck className="w-4 h-4" />
                    <span>Confidential Internal Counsellor Remarks (Never Exposed to Partners)</span>
                  </div>
                  <form onSubmit={handleAddNote} className="space-y-2">
                    <textarea
                      rows={3}
                      value={newNote}
                      onChange={(e) => setNewNote(e.target.value)}
                      placeholder="Add confidential internal remarks for this student..."
                      className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-lg p-3 text-xs text-zinc-900 dark:text-zinc-50 placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:border-blue-500/50"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 bg-zinc-900 hover:bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black font-bold text-xs rounded-xl"
                    >
                      Save Internal Note
                    </button>
                  </form>

                  <div className="space-y-2 pt-2">
                    {lead.notes.map((note, idx) => (
                      <div key={idx} className="p-3 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-700 dark:text-zinc-200">
                        💡 {note}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB: COMMISSION (INTERNAL ADMIN ONLY) */}
              {activeTab === 'commission' && (
                <div className="space-y-4">
                  <div className="p-5 rounded-lg bg-[var(--vm-surface)] border border-zinc-200 dark:border-zinc-800 space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="text-xs font-bold text-zinc-700 dark:text-zinc-200 uppercase tracking-wider flex items-center gap-1.5">
                        <Coins className="w-4 h-4" />
                        <span>University Commission & Margin Calculation (Admin Only)</span>
                      </div>
                      <span className="text-xs text-zinc-500 dark:text-zinc-400">
                        Rule Applied: {split.universityShareValue}% Univ / {split.partnerPShareValue}% Partner
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="p-4 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
                        <div className="text-[11px] text-zinc-500 dark:text-zinc-400 font-semibold">1. University Share (From {lead.preferredUniversity})</div>
                        <div className="text-2xl font-black text-zinc-700 dark:text-zinc-200 mt-1">
                          ₹{split.universityShareAmount.toLocaleString('en-IN')}
                        </div>
                        <div className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                          {split.universityShareValue}% of total ₹{lead.totalFee.toLocaleString('en-IN')}
                        </div>
                      </div>

                      <div className="p-4 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
                        <div className="text-[11px] text-zinc-700 dark:text-zinc-200 font-semibold">2. Partner P-Share ({lead.partnerName || 'None'})</div>
                        <div className="text-2xl font-black text-zinc-700 dark:text-zinc-200 mt-1">
                          ₹{split.partnerPShareAmount.toLocaleString('en-IN')}
                        </div>
                        <div className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                          {lead.partnerId ? `${split.partnerPShareValue}% to ${lead.partnerName}` : '₹0 (Direct Admission)'}
                        </div>
                      </div>

                      <div className="p-4 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
                        <div className="text-[11px] text-zinc-700 dark:text-zinc-200 font-semibold">3. Vidya Marg Retained Margin</div>
                        <div className="text-2xl font-black text-zinc-900 dark:text-zinc-50 mt-1">
                          ₹{split.vidyaMargMarginAmount.toLocaleString('en-IN')}
                        </div>
                        <div className="text-[10px] text-zinc-700 dark:text-zinc-200 mt-0.5">
                          Net company operating profit
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </>
      )}
    </div>
      </div>
    </div>

    {showDeleteConfirm && (
      <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
        <div className="w-full max-w-md rounded-lg bg-white dark:bg-zinc-950 border border-red-200 shadow-2xl overflow-hidden">
          <div className="px-4 py-3 border-b border-zinc-200 dark:border-zinc-800 flex items-center gap-2">
            <Trash2 className="w-4 h-4 text-red-600" />
            <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-50">Delete student?</h3>
          </div>
          <div className="px-4 py-4 space-y-2 text-xs text-zinc-700 dark:text-zinc-200">
            <p>
              This will permanently remove only this student from All Students. Other students will not be affected.
            </p>
            <div className="rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 p-3 space-y-1 font-mono text-[11px]">
              <div>
                <span className="text-zinc-500 dark:text-zinc-400">Name:</span> {lead.studentName}
              </div>
              <div>
                <span className="text-zinc-500 dark:text-zinc-400">Student ID:</span> {lead.studentId || '—'}
              </div>
              <div>
                <span className="text-zinc-500 dark:text-zinc-400">Record ID:</span> {lead.id}
              </div>
            </div>
            <p className="text-red-600/90">This action cannot be undone.</p>
          </div>
          <div className="px-4 py-3 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-end gap-2">
            <button
              type="button"
              disabled={deleteBusy}
              onClick={() => setShowDeleteConfirm(false)}
              className="px-3 py-2 rounded-lg text-xs font-bold bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={deleteBusy}
              onClick={() => void handleConfirmDelete()}
              className="px-3 py-2 rounded-lg text-xs font-bold bg-zinc-100 dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 hover:bg-red-500 disabled:opacity-50 flex items-center gap-1.5"
            >
              <Trash2 className="w-3.5 h-3.5" />
              {deleteBusy ? 'Deleting…' : 'Delete student'}
            </button>
          </div>
        </div>
      </div>
    )}
    </>
  );
};
