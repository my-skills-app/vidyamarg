'use client'

import React, { useState } from 'react';
import { useCRM } from '../../context/CRMContext';
import {
  MessageSquare,
  Copy,
  Check,
  Send,
  Plus,
  Trash2,
  UserCheck,
  GraduationCap,
  Sparkles,
  Phone,
  Search,
  BookOpen,
  FileCheck,
  Coins,
  PartyPopper,
  Filter,
  Laptop,
  QrCode,
  ExternalLink,
  ListOrdered,
  Inbox,
} from 'lucide-react';

export interface WhatsAppTemplate {
  id: string;
  title: string;
  category: 'welcome' | 'prospectus' | 'documents' | 'fees' | 'confirmed' | 'followup' | 'custom';
  language: 'English' | 'Hinglish';
  description: string;
  content: string;
}

const DEFAULT_TEMPLATES: WhatsAppTemplate[] = [
  {
    id: 'tmpl-welcome',
    title: 'Welcome & University Information',
    category: 'welcome',
    language: 'English',
    description: 'First introduction message sent right after student expresses interest.',
    content: `Hello {student_name}, greetings from Vidya Marg! 🎓

Thank you for your interest in the {course} program at {university}. 

We are pleased to assist you with UGC-DEB approved admissions, curriculum highlights, semester syllabus, and scholarship guidance.

Your dedicated student reference code is: {student_id}.

Would 11:30 AM or 3:00 PM today be convenient for a quick 5-minute clarity call with our Senior Academic Advisor?

Best regards,
Vidya Marg Admissions Desk
Direct: +91 9905086662`,
  },
  {
    id: 'tmpl-prospectus',
    title: 'Prospectus & Course Curriculum Delivery',
    category: 'prospectus',
    language: 'English',
    description: 'Share university accreditations, brochure link, and mode of examination.',
    content: `Dear {student_name},

As discussed, here are the key highlights for {course} at {university}:

✅ Accreditations: NAAC A++ / UGC-DEB Entitled
✅ Duration: Complete Online Mode (Live + Recorded LMS)
✅ Total Academic Fee: ₹{fee}
✅ Flexible 0% Interest EMI Available

📥 Download Official Brochure & Syllabus:
https://vidyamarg.com/brochures/{university_slug}

Please reply "YES" once you review the brochure, and we will reserve your scholarship seat.

Warm regards,
{counsellor_name} | Vidya Marg`,
  },
  {
    id: 'tmpl-docs',
    title: 'Document Submission & Verification Request',
    category: 'documents',
    language: 'Hinglish',
    description: 'Reminder to submit academic marksheets for university eligibility verification.',
    content: `Namaste {student_name} ji! 🙏

Aapke {course} admission process ko start karne ke liye university portal par document verification required hai:

📋 Required Documents:
1. 10th & 12th Marksheet (Scan/Clear Photo)
2. Graduation Marksheet (if applying for PG)
3. Aadhaar Card (Front & Back)
4. Passport-size Photo

Aap directly is WhatsApp number par photos send kar sakte hain ya email karein. Student ID: {student_id}.

Jaise hi documents aayenge, hum 2 ghante mein provisional eligibility issue karwa denge.

Thank you,
Vidya Marg Verification Desk`,
  },
  {
    id: 'tmpl-fee-emi',
    title: 'Fee Payment & 0% EMI Options',
    category: 'fees',
    language: 'English',
    description: 'Assistance for semester fee clearance with no-cost EMI partners.',
    content: `Dear {student_name},

Your eligibility for {course} at {university} has been verified successfully! 🎉

To lock your enrollment seat in this batch, the semester fee is ready for payment.

💳 Flexible Payment Options:
- 0% No-Cost EMI via Avanse & GrayQuest (Starts at ₹3,500/month)
- Credit Card / Debit Card / Net Banking / UPI
- Official University Payment Gateway Link:
https://vidyamarg.com/pay/{student_id}

If you need help setting up the monthly EMI without credit card, reply to this message and our finance officer will assist you immediately.

Regards,
Vidya Marg Admissions Team`,
  },
  {
    id: 'tmpl-confirmed',
    title: 'Admission Confirmed & Seat Allocation 🎉',
    category: 'confirmed',
    language: 'English',
    description: 'Congratulatory message on official enrollment confirmation.',
    content: `🎉 CONGRATULATIONS {student_name}! 🎉

Your admission has been officially confirmed for {course} at {university}!

📄 Student Details:
- Student ID: {student_id}
- Program: {course}
- University: {university}
- Enrollment Status: ADMISSION CONFIRMED ✅

Your University LMS credentials, digital ID card, and orientation timetable will be sent to your registered email shortly.

Welcome to your academic journey with Vidya Marg! 🚀

For any queries, contact our student support anytime at +91 9905086662.`,
  },
  {
    id: 'tmpl-followup-hinglish',
    title: 'Friendly Follow-Up & Call Callback',
    category: 'followup',
    language: 'Hinglish',
    description: 'Polite callback reminder for busy or working professional students.',
    content: `Hello {student_name} ji! 

Humne aapko connect karne ki koshish ki thi regarding aapke {course} application ({university}).

Kyunki is batch ke university registration cutoffs bohot jaldi close ho rahe hain, kya hum aaj baat kar sakte hain?

Aap conveniently callback ka time bata dijiye (Morning / Afternoon / Evening).

Thank you!
{counsellor_name} | Vidya Marg CRM`,
  },
];

export const WhatsAppTemplateCenter: React.FC<{
  initialStudentId?: string;
  onClose?: () => void;
}> = ({ initialStudentId, onClose }) => {
  const { filteredLeadsForUser, currentUser, openWhatsAppWebModal, setActiveView } = useCRM();

  const [templates, setTemplates] = useState<WhatsAppTemplate[]>(() => {
    try {
      const saved = localStorage.getItem('vm_custom_wa_templates');
      if (saved) {
        return [...DEFAULT_TEMPLATES, ...JSON.parse(saved)];
      }
    } catch {
      // fallback
    }
    return DEFAULT_TEMPLATES;
  });

  const [selectedStudentId, setSelectedStudentId] = useState<string>(
    initialStudentId || (filteredLeadsForUser.length > 0 ? filteredLeadsForUser[0].id : '')
  );

  // Manual Recipient Mode so anybody can send to any number
  const [isManualRecipient, setIsManualRecipient] = useState<boolean>(false);
  const [manualName, setManualName] = useState<string>('');
  const [manualPhone, setManualPhone] = useState<string>('');
  const [manualCourse, setManualCourse] = useState<string>('Online MBA');
  const [manualUniv, setManualUniv] = useState<string>('Amity University Online');

  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [copiedTemplateId, setCopiedTemplateId] = useState<string | null>(null);

  // New Template Form
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<WhatsAppTemplate['category']>('custom');
  const [newContent, setNewContent] = useState('');

  const selectedStudent = filteredLeadsForUser.find((l) => l.id === selectedStudentId);

  // Format message text with student specifics
  const formatTemplateText = (rawContent: string) => {
    if (isManualRecipient) {
      return rawContent
        .replace(/{student_name}/g, manualName || 'Student')
        .replace(/{student_id}/g, 'VM01C260001')
        .replace(/{course}/g, manualCourse || 'Online MBA')
        .replace(/{university}/g, manualUniv || 'Partner University')
        .replace(/{university_slug}/g, (manualUniv || 'university').toLowerCase().replace(/\s+/g, '_'))
        .replace(/{fee}/g, '1,75,000')
        .replace(/{counsellor_name}/g, currentUser.name);
    }

    if (!selectedStudent) {
      return rawContent
        .replace(/{student_name}/g, 'Student Name')
        .replace(/{student_id}/g, 'VM01P260001')
        .replace(/{course}/g, 'Online MBA')
        .replace(/{university}/g, 'Amity University Online')
        .replace(/{university_slug}/g, 'amity_online')
        .replace(/{fee}/g, '1,75,000')
        .replace(/{counsellor_name}/g, currentUser.name);
    }

    return rawContent
      .replace(/{student_name}/g, selectedStudent.studentName)
      .replace(/{student_id}/g, selectedStudent.studentId)
      .replace(/{course}/g, selectedStudent.interestedCourse)
      .replace(/{university}/g, selectedStudent.preferredUniversity)
      .replace(/{university_slug}/g, selectedStudent.preferredUniversity.toLowerCase().replace(/\s+/g, '_'))
      .replace(/{fee}/g, (selectedStudent.totalFee || 0).toLocaleString('en-IN'))
      .replace(/{counsellor_name}/g, selectedStudent.assignedCounsellorName || currentUser.name);
  };

  const handleCopy = (templateId: string, content: string) => {
    const formatted = formatTemplateText(content);
    navigator.clipboard.writeText(formatted);
    setCopiedTemplateId(templateId);
    setTimeout(() => setCopiedTemplateId(null), 2500);
  };

  const handleSendWhatsApp = (content: string, forceWeb: boolean = true) => {
    const formatted = formatTemplateText(content);
    const phone = isManualRecipient ? manualPhone : (selectedStudent ? selectedStudent.whatsapp || selectedStudent.phone : '');
    const cleanPhone = phone.replace(/[^0-9]/g, '');
    const fullPhone = cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone;
    const waUrl = forceWeb
      ? (fullPhone ? `https://web.whatsapp.com/send?phone=${fullPhone}&text=${encodeURIComponent(formatted)}` : `https://web.whatsapp.com/`)
      : (fullPhone ? `https://wa.me/${fullPhone}?text=${encodeURIComponent(formatted)}` : `https://wa.me/?text=${encodeURIComponent(formatted)}`);
    window.open(waUrl, '_blank');
  };

  const handleAddTemplate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) return;

    const newTmpl: WhatsAppTemplate = {
      id: `custom-${Date.now()}`,
      title: newTitle.trim(),
      category: newCategory,
      language: 'English',
      description: 'Custom CRM template',
      content: newContent.trim(),
    };

    const updated = [...templates, newTmpl];
    setTemplates(updated);

    // Save customs
    const customOnly = updated.filter((t) => t.id.startsWith('custom-'));
    localStorage.setItem('vm_custom_wa_templates', JSON.stringify(customOnly));

    setNewTitle('');
    setNewContent('');
    setShowAddForm(false);
  };

  const handleDeleteCustom = (id: string) => {
    const updated = templates.filter((t) => t.id !== id);
    setTemplates(updated);
    const customOnly = updated.filter((t) => t.id.startsWith('custom-'));
    localStorage.setItem('vm_custom_wa_templates', JSON.stringify(customOnly));
  };

  const filteredTemplates =
    activeCategory === 'all'
      ? templates
      : templates.filter((t) => t.category === activeCategory);

  return (
    <div className="space-y-4">
      {/* Header Banner - Compact & Clean */}
      <div className="bg-[var(--vm-surface)] p-4 rounded-lg border border-zinc-200 dark:border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-md">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 flex items-center justify-center">
              <MessageSquare className="w-4 h-4 fill-current" />
            </div>
            <h1 className="text-base font-extrabold text-zinc-900 dark:text-zinc-50 tracking-tight">
              WhatsApp Templates & 1-Click Dispatch
            </h1>
            <span className="text-[10px] px-2 py-0.2 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 font-bold border border-zinc-200 dark:border-zinc-800">
              Universal Access
            </span>
          </div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Personalize and send official Vidya Marg admission messages, fee notices, brochures, and status updates directly to students.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto flex-wrap">
          <button
            onClick={() => setActiveView('whatsapp-logs')}
            className="px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 font-bold text-xs flex items-center gap-1.5 border border-zinc-300 dark:border-zinc-700 transition-all active:scale-95 shadow-sm"
            title="View complete WhatsApp message audit logs"
          >
            <ListOrdered className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" />
            <span>WA Logs</span>
          </button>

          <button
            onClick={() => setActiveView('inbox')}
            className="px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 font-bold text-xs flex items-center gap-1.5 border border-zinc-300 dark:border-zinc-700 transition-all active:scale-95 shadow-sm"
            title="Open Unified Inbox"
          >
            <Inbox className="w-3.5 h-3.5 text-zinc-600 dark:text-zinc-300" />
            <span>Unified Inbox</span>
          </button>

          <button
            onClick={() => openWhatsAppWebModal(selectedStudentId)}
            className="px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 font-bold text-xs flex items-center gap-1.5 border border-zinc-200 dark:border-zinc-800 transition-all active:scale-95 shadow-sm"
            title="Open interactive WhatsApp Web QR, Business Device Pair & Fast Chat Desk"
          >
            <Laptop className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" />
            <span>WhatsApp Web Desk (Non-API)</span>
          </button>

          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-700 text-white font-bold text-xs flex items-center gap-1.5 transition-all active:scale-95 shadow-sm"
          >
            <Plus className="w-3.5 h-3.5 stroke-[3]" />
            <span>{showAddForm ? 'Cancel' : 'Add Custom Template'}</span>
          </button>
        </div>
      </div>

      {/* Target Student Personalizer Bar - Compact & Dual Mode */}
      <div className="bg-white dark:bg-zinc-950 p-2.5 sm:p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 space-y-2">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <UserCheck className="w-4 h-4 text-zinc-700 dark:text-zinc-200 shrink-0" />
            <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-200">Target Recipient:</span>
            <div className="flex items-center bg-zinc-50 dark:bg-black p-0.5 rounded-lg border border-zinc-200 dark:border-zinc-800">
              <button
                type="button"
                onClick={() => setIsManualRecipient(false)}
                className={`px-2 py-0.5 rounded-md text-[10px] font-bold transition-all ${
                  !isManualRecipient
                    ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black shadow-sm'
                    : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50'
                }`}
              >
                CRM Student
              </button>
              <button
                type="button"
                onClick={() => setIsManualRecipient(true)}
                className={`px-2 py-0.5 rounded-md text-[10px] font-bold transition-all ${
                  isManualRecipient
                    ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black shadow-sm'
                    : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50'
                }`}
              >
                Direct / Any Phone
              </button>
            </div>
          </div>

          {!isManualRecipient && selectedStudent && (
            <div className="flex items-center gap-2 text-[11px] text-zinc-500 dark:text-zinc-400 font-mono">
              <span className="text-zinc-900 dark:text-zinc-50 font-semibold">Mob: +91 {selectedStudent.phone}</span>
              <span className="text-zinc-400 dark:text-zinc-500">•</span>
              <span className="text-zinc-700 dark:text-zinc-200">{selectedStudent.preferredUniversity}</span>
            </div>
          )}
        </div>

        {!isManualRecipient ? (
          <div className="flex items-center gap-2">
            <select
              value={selectedStudentId}
              onChange={(e) => setSelectedStudentId(e.target.value)}
              className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-50 rounded-xl px-2.5 py-1.5 focus:outline-none focus:border-zinc-300 dark:border-zinc-700"
            >
              {filteredLeadsForUser.map((student) => (
                <option key={student.id} value={student.id}>
                  {student.studentName} ({student.studentId}) — {student.interestedCourse} ({student.phone})
                </option>
              ))}
            </select>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 pt-0.5 animate-fadeIn">
            <div>
              <label className="text-[10px] text-zinc-500 dark:text-zinc-400">Mobile (10 Digits) *</label>
              <input
                type="text"
                placeholder="e.g. 9905086662"
                value={manualPhone}
                onChange={(e) => setManualPhone(e.target.value)}
                className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-lg px-2.5 py-1 text-xs text-zinc-900 dark:text-zinc-50 placeholder-zinc-400 dark:placeholder-zinc-500 font-mono"
              />
            </div>
            <div>
              <label className="text-[10px] text-zinc-500 dark:text-zinc-400">Student Name</label>
              <input
                type="text"
                placeholder="e.g. Ritesh Kumar"
                value={manualName}
                onChange={(e) => setManualName(e.target.value)}
                className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-lg px-2.5 py-1 text-xs text-zinc-900 dark:text-zinc-50 placeholder-zinc-400 dark:placeholder-zinc-500"
              />
            </div>
            <div>
              <label className="text-[10px] text-zinc-500 dark:text-zinc-400">Course</label>
              <input
                type="text"
                placeholder="e.g. Online MBA"
                value={manualCourse}
                onChange={(e) => setManualCourse(e.target.value)}
                className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-lg px-2.5 py-1 text-xs text-zinc-900 dark:text-zinc-50 placeholder-zinc-400 dark:placeholder-zinc-500"
              />
            </div>
            <div>
              <label className="text-[10px] text-zinc-500 dark:text-zinc-400">Target University</label>
              <input
                type="text"
                placeholder="e.g. Amity Online"
                value={manualUniv}
                onChange={(e) => setManualUniv(e.target.value)}
                className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-lg px-2.5 py-1 text-xs text-zinc-900 dark:text-zinc-50 placeholder-zinc-400 dark:placeholder-zinc-500"
              />
            </div>
          </div>
        )}
      </div>

      {/* Add Custom Template Form */}
      {showAddForm && (
        <form onSubmit={handleAddTemplate} className="p-4 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-3 animate-fadeIn">
          <div className="font-bold text-xs text-zinc-700 dark:text-zinc-200 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Create New WhatsApp Template</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] text-zinc-500 dark:text-zinc-400 font-semibold">Template Title *</label>
              <input
                type="text"
                required
                placeholder="e.g. Scholarship Concession Last Call"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="w-full mt-1 bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-1.5 text-xs text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-zinc-300 dark:border-zinc-700"
              />
            </div>

            <div>
              <label className="text-[11px] text-zinc-500 dark:text-zinc-400 font-semibold">Category</label>
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as any)}
                className="w-full mt-1 bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-1.5 text-xs text-zinc-700 dark:text-zinc-200 focus:outline-none"
              >
                <option value="welcome">Welcome</option>
                <option value="prospectus">Prospectus</option>
                <option value="documents">Documents</option>
                <option value="fees">Fees & EMI</option>
                <option value="confirmed">Admission Confirmed</option>
                <option value="followup">Follow-up</option>
                <option value="custom">Custom</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-[11px] text-zinc-500 dark:text-zinc-400 font-semibold flex items-center justify-between">
              <span>Message Content (use &#123;student_name&#125;, &#123;course&#125;, &#123;university&#125;, &#123;fee&#125;, &#123;student_id&#125;) *</span>
            </label>
            <textarea
              required
              rows={4}
              placeholder="Write your template here..."
              value={newContent}
              onChange={(e) => setNewContent(e.target.value)}
              className="w-full mt-1 bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl p-2.5 text-xs text-zinc-900 dark:text-zinc-50 font-mono focus:outline-none focus:border-zinc-300 dark:border-zinc-700"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 text-xs text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-3.5 py-1.5 rounded-xl bg-zinc-900 text-xs font-bold text-white hover:bg-zinc-700"
            >
              Save Template
            </button>
          </div>
        </form>
      )}

      {/* Category Filter Pills - Compact */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs scrollbar-none">
        {[
          { id: 'all', label: 'All Templates' },
          { id: 'welcome', label: 'Welcome & Info' },
          { id: 'prospectus', label: 'Prospectus Delivery' },
          { id: 'documents', label: 'Documents Required' },
          { id: 'fees', label: 'Fees & 0% EMI' },
          { id: 'confirmed', label: 'Admission Confirmed 🎉' },
          { id: 'followup', label: 'Follow-ups' },
        ].map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={`px-2.5 py-1 rounded-xl whitespace-nowrap text-xs font-semibold transition-all ${
              activeCategory === cat.id
                ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black shadow-sm'
                : 'bg-white dark:bg-zinc-950 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 border border-zinc-200 dark:border-zinc-800'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Templates Grid - Compact Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
        {filteredTemplates.map((tmpl) => {
          const personalizedBody = formatTemplateText(tmpl.content);
          const isCopied = copiedTemplateId === tmpl.id;
          const isCustom = tmpl.id.startsWith('custom-');

          return (
            <div
              key={tmpl.id}
              className="p-3.5 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 hover:border-zinc-200 dark:border-zinc-800 transition-all flex flex-col justify-between space-y-2.5 group shadow-sm"
            >
              <div className="space-y-1.5">
                {/* Card Header */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs text-zinc-900 dark:text-zinc-50 group-hover:text-zinc-700 dark:text-zinc-200 transition-colors">
                      {tmpl.title}
                    </span>
                    <span className="text-[9px] px-1.5 py-0.2 rounded bg-zinc-100 dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400 uppercase font-mono">
                      {tmpl.language}
                    </span>
                  </div>

                  {isCustom && (
                    <button
                      onClick={() => handleDeleteCustom(tmpl.id)}
                      className="text-zinc-500 dark:text-zinc-400 hover:text-red-600 p-1"
                      title="Delete custom template"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <p className="text-[11px] text-zinc-500 dark:text-zinc-400 line-clamp-1">{tmpl.description}</p>

                {/* Personalized Message Preview Box */}
                <div className="p-2.5 rounded-xl bg-zinc-50 dark:bg-black/80 border border-zinc-200 dark:border-zinc-800 text-[11px] text-zinc-700 dark:text-zinc-200 font-sans whitespace-pre-wrap max-h-36 overflow-y-auto leading-relaxed select-text">
                  {personalizedBody}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between gap-2 pt-1 border-t border-zinc-200 dark:border-zinc-800">
                <div className="text-[10px] text-zinc-500 dark:text-zinc-400 truncate">
                  Ready to send to: <strong className="text-zinc-700 dark:text-zinc-200">{selectedStudent?.studentName || 'Student'}</strong>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={() => handleCopy(tmpl.id, tmpl.content)}
                    className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 text-xs font-semibold transition-colors"
                    title="Copy formatted message"
                  >
                    {isCopied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" />
                        <span className="text-zinc-700 dark:text-zinc-200">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={() => handleSendWhatsApp(tmpl.content, true)}
                    className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:text-black dark:hover:bg-white text-xs font-bold shadow-sm transition-all active:scale-95"
                    title="Launch directly in web.whatsapp.com (Non-API)"
                  >
                    <Laptop className="w-3.5 h-3.5" />
                    <span>WhatsApp Web</span>
                  </button>

                  <button
                    onClick={() => openWhatsAppWebModal(selectedStudentId, personalizedBody)}
                    className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 text-xs font-semibold border border-zinc-200 dark:border-zinc-800 transition-all active:scale-95"
                    title="Open Desk to preview, log, or pair business phone"
                  >
                    <Send className="w-3.5 h-3.5 fill-current" />
                    <span>Desk</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
