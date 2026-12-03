'use client'

import React, { useState, useMemo } from 'react';
import {
  WhatsAppCampaign,
  CampaignCategory,
  ScheduleRecurrence,
  MessageMode,
  WhatsAppAttachmentItem,
  CampaignRecipient,
  AttachmentType,
} from '../../../types/whatsappScheduler';
import {
  whatsappSchedulerService,
  normalizeIndianPhoneNumber,
  interpolatePersonalizedTemplate,
} from '../../../services/whatsappSchedulerService';
import { Lead, User } from '../../../types/crm';
import {
  X,
  Check,
  Plus,
  Trash2,
  Paperclip,
  Image,
  Video,
  FileText,
  Link,
  Users,
  Search,
  Filter,
  Calendar,
  Clock,
  Sparkles,
  FileSpreadsheet,
  AlertTriangle,
  Send,
  Eye,
  ShieldCheck,
  CheckCircle2,
  Copy,
  ChevronRight,
  Smile,
  Info,
} from 'lucide-react';

interface CampaignCreationWizardProps {
  currentUser: User;
  leads: Lead[];
  onClose: () => void;
  onCampaignCreated: (campaign: WhatsAppCampaign) => void;
}

const EMOJI_PICKER_LIST = [
  '🎓', '📚', '💳', '✅', '⚡', '🎉', '🙏', '🔥', '🎯', '📄', '🚀', '💡', '🕒', '📞', '📍', '🤝'
];

export const CampaignCreationWizard: React.FC<CampaignCreationWizardProps> = ({
  currentUser,
  leads,
  onClose,
  onCampaignCreated,
}) => {
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3 | 4 | 5>(1);

  // --------------------------------------------------------------------------
  // STEP 1: Campaign Details
  // --------------------------------------------------------------------------
  const [campaignName, setCampaignName] = useState('Jan 2026 Batch: 1st Sem Fee Due (0% EMI Nudge)');
  const [description, setDescription] = useState(
    '1-by-1 WhatsApp Web reminder to students whose eligibility has been approved for online degree programs.'
  );
  const [category, setCategory] = useState<CampaignCategory>('FEE_EMI');
  const [saveAsDraft, setSaveAsDraft] = useState(false);

  // --------------------------------------------------------------------------
  // STEP 2: Recipients Selection & Import
  // --------------------------------------------------------------------------
  const [recipientSourceMode, setRecipientSourceMode] = useState<'crm' | 'import' | 'manual'>('crm');

  // Filters for CRM leads
  const [stageFilter, setStageFilter] = useState<string>('ALL');
  const [courseFilter, setCourseFilter] = useState<string>('ALL');
  const [uniFilter, setUniFilter] = useState<string>('ALL');
  const [searchLeadQuery, setSearchLeadQuery] = useState('');

  // Selected lead IDs
  const permittedLeads = useMemo(() => {
    return leads.filter((l) => {
      if (currentUser.role === 'B2B_PARTNER') {
        return l.partnerId === currentUser.partnerId;
      }
      return true;
    });
  }, [leads, currentUser]);

  const filteredCRMLeads = useMemo(() => {
    return permittedLeads.filter((l) => {
      const matchStage = stageFilter === 'ALL' || l.stage === stageFilter;
      const matchCourse = courseFilter === 'ALL' || l.interestedCourse.toLowerCase().includes(courseFilter.toLowerCase());
      const matchUni = uniFilter === 'ALL' || l.preferredUniversity === uniFilter;
      const q = searchLeadQuery.toLowerCase().trim();
      const matchQuery =
        !q ||
        l.studentName.toLowerCase().includes(q) ||
        l.studentId.toLowerCase().includes(q) ||
        l.phone.includes(q);
      return matchStage && matchCourse && matchUni && matchQuery;
    });
  }, [permittedLeads, stageFilter, courseFilter, uniFilter, searchLeadQuery]);

  const [selectedLeadIds, setSelectedLeadIds] = useState<string[]>(() => {
    return permittedLeads.slice(0, 5).map((l) => l.id);
  });

  // Manual phone paste
  const [manualPhoneInput, setManualPhoneInput] = useState('');
  const [manualImportLogs, setManualImportLogs] = useState<{
    valid: number;
    invalid: number;
    duplicates: number;
    optedOut: number;
  }>({ valid: 0, invalid: 0, duplicates: 0, optedOut: 0 });

  // --------------------------------------------------------------------------
  // STEP 3: Compose Message
  // --------------------------------------------------------------------------
  const templates = useMemo(() => whatsappSchedulerService.getTemplates(), []);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('tpl-01');
  const [messageText, setMessageText] = useState(
    `Dear {{student_name}}, greetings from Vidya Marg! 🎓\n\nYour application for {{course_name}} at {{university_name}} has been cleared by the academic committee.\n\n💳 0% No-Cost EMI has been activated for your profile (Starts at ₹3,800/month via Avanse & GrayQuest).\n\nOfficial University Payment Gateway:\n{{website}}/pay\n\nFor any help with paperless EMI documentation, feel free to reply directly to this chat.\n\nAssigned Counselor: {{counsellor_name}}`
  );
  const [includeSignature, setIncludeSignature] = useState(true);
  const [includeOptOut, setIncludeOptOut] = useState(true);
  const [saveAsTemplateChecked, setSaveAsTemplateChecked] = useState(false);
  const [newTemplateTitle, setNewTemplateTitle] = useState('');

  // --------------------------------------------------------------------------
  // STEP 4: Attachments
  // --------------------------------------------------------------------------
  const mediaLibrary = useMemo(() => whatsappSchedulerService.getMediaLibrary(), []);
  const [attachedItems, setAttachedItems] = useState<WhatsAppAttachmentItem[]>([
    mediaLibrary[0] || {
      id: 'med-01',
      type: 'pdf',
      name: 'VidyaMarg_Prospectus_2026.pdf',
      filename: 'VidyaMarg_Prospectus_2026.pdf',
      url: 'https://vidyamarg.com/brochures/VidyaMarg_Prospectus_2026.pdf',
      sizeBytes: 3450000,
      sizeFormatted: '3.45 MB',
      mimeType: 'application/pdf',
      createdAt: new Date().toISOString(),
    },
    mediaLibrary[1] || {
      id: 'med-02',
      type: 'photo',
      name: 'Zero_Cost_EMI_Breakup.png',
      filename: 'Zero_Cost_EMI_Breakup.png',
      url: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=800&auto=format&fit=crop',
      sizeBytes: 1250000,
      sizeFormatted: '1.25 MB',
      mimeType: 'image/png',
      createdAt: new Date().toISOString(),
    },
  ]);

  const [messageMode, setMessageMode] = useState<MessageMode>('TEXT_WITH_ATTACHMENTS');
  const [showAddAttachmentDrawer, setShowAddAttachmentDrawer] = useState(false);
  const [newAttType, setNewAttType] = useState<AttachmentType>('link');
  const [newAttName, setNewAttName] = useState('');
  const [newAttUrl, setNewAttUrl] = useState('');
  const [newAttCaption, setNewAttCaption] = useState('');

  // --------------------------------------------------------------------------
  // STEP 5: Scheduling & Cadence
  // --------------------------------------------------------------------------
  const [scheduleType, setScheduleType] = useState<ScheduleRecurrence>('SCHEDULE_ONCE');
  const [scheduledDate, setScheduledDate] = useState<string>(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  });
  const [scheduledTime, setScheduledTime] = useState('10:30');
  const [timezone, setTimezone] = useState('Asia/Kolkata');
  const [cadenceSeconds, setCadenceSeconds] = useState(4);
  const [sendingHoursStart, setSendingHoursStart] = useState('09:00');
  const [sendingHoursEnd, setSendingHoursEnd] = useState('20:00');

  // Resolved final recipients
  const finalRecipients = useMemo(() => {
    const selectedLeads = permittedLeads.filter((l) => selectedLeadIds.includes(l.id));
    const settings = whatsappSchedulerService.getSettings();

    const sig = includeSignature ? settings.defaultMessageSignature : undefined;
    const opt = includeOptOut ? settings.defaultOptOutWording : undefined;

    return whatsappSchedulerService.mapLeadsToRecipients(
      selectedLeads,
      'new-campaign',
      messageText,
      sig,
      opt
    );
  }, [permittedLeads, selectedLeadIds, messageText, includeSignature, includeOptOut]);

  // Preview lead
  const sampleLead = permittedLeads.find((l) => selectedLeadIds.includes(l.id)) || permittedLeads[0];
  const sampleRenderedText = useMemo(() => {
    if (!sampleLead) return messageText;
    const settings = whatsappSchedulerService.getSettings();
    return interpolatePersonalizedTemplate(
      messageText,
      {
        student_name: sampleLead.studentName,
        phone: sampleLead.phone,
        course_name: sampleLead.interestedCourse,
        university_name: sampleLead.preferredUniversity,
        counsellor_name: sampleLead.assignedCounsellorName || currentUser.name,
        website: 'https://vidyamarg.com',
      },
      includeSignature ? settings.defaultMessageSignature : undefined,
      includeOptOut ? settings.defaultOptOutWording : undefined
    );
  }, [messageText, sampleLead, includeSignature, includeOptOut, currentUser.name]);

  // Handle template selection
  const handleSelectTemplate = (tplId: string) => {
    setSelectedTemplateId(tplId);
    const found = templates.find((t) => t.id === tplId);
    if (found) {
      setMessageText(found.content);
    }
  };

  // Insert variable into messageText
  const insertVariable = (variableTag: string) => {
    setMessageText((prev) => `${prev} {{${variableTag}}}`);
  };

  // Insert emoji
  const insertEmoji = (emoji: string) => {
    setMessageText((prev) => `${prev} ${emoji}`);
  };

  // Add attachment from custom form
  const handleAddCustomAttachment = () => {
    if (!newAttName.trim() || !newAttUrl.trim()) return;
    const item: WhatsAppAttachmentItem = {
      id: `att-${Date.now()}`,
      type: newAttType,
      name: newAttName.trim(),
      filename: newAttName.trim(),
      url: newAttUrl.trim(),
      sizeBytes: 1500000,
      sizeFormatted: newAttType === 'link' ? 'Link Asset' : '1.5 MB',
      mimeType: newAttType === 'photo' ? 'image/png' : newAttType === 'video' ? 'video/mp4' : 'application/pdf',
      caption: newAttCaption.trim() || undefined,
      createdAt: new Date().toISOString(),
    };
    setAttachedItems([...attachedItems, item]);
    setNewAttName('');
    setNewAttUrl('');
    setNewAttCaption('');
    setShowAddAttachmentDrawer(false);
  };

  // Save campaign
  const handleSaveCampaign = () => {
    if (!campaignName.trim()) return;

    if (saveAsTemplateChecked && newTemplateTitle.trim()) {
      whatsappSchedulerService.addTemplate({
        title: newTemplateTitle.trim(),
        category,
        content: messageText,
        suggestedVariables: ['student_name', 'course_name', 'university_name', 'counsellor_name'],
        createdBy: currentUser.name,
      });
    }

    const newCamp = whatsappSchedulerService.createCampaign({
      name: campaignName.trim(),
      description: description.trim(),
      category,
      createdBy: currentUser.name,
      createdByRole: currentUser.role,
      partnerId: currentUser.role === 'B2B_PARTNER' ? currentUser.partnerId : undefined,
      status: saveAsDraft ? 'DRAFT' : 'SCHEDULED',
      scheduleType,
      scheduledDate,
      scheduledTime,
      timezone,
      permittedSendingHoursStart: sendingHoursStart,
      permittedSendingHoursEnd: sendingHoursEnd,
      cadenceSeconds,
      messageMode,
      templateText: messageText,
      attachments: attachedItems,
      recipients: finalRecipients,
    });

    onCampaignCreated(newCamp);
  };

  return (
    <div className="fixed inset-0 z-50 bg-zinc-50 dark:bg-black/85 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 animate-fadeIn">
      <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl max-w-4xl w-full flex flex-col max-h-[92vh] shadow-2xl overflow-hidden">
        {/* Wizard Header */}
        <div className="shrink-0 p-4 sm:p-5 border-b border-zinc-200 dark:border-zinc-800 bg-[var(--vm-surface)] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center font-bold">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-zinc-900 dark:text-zinc-50">Create WhatsApp Bulk Campaign</h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                5-Step Wizard • Non-API WhatsApp Web Desk Scheduler with Rich Media
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step Indicator Bar */}
        <div className="shrink-0 px-4 py-2.5 bg-zinc-50 dark:bg-black border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between overflow-x-auto gap-2">
          {[
            { step: 1, label: '1. Details' },
            { step: 2, label: `2. Recipients (${finalRecipients.length})` },
            { step: 3, label: '3. Message & Vars' },
            { step: 4, label: `4. Attachments (${attachedItems.length})` },
            { step: 5, label: '5. Schedule & Timing' },
          ].map((s) => (
            <button
              key={s.step}
              type="button"
              onClick={() => setCurrentStep(s.step as any)}
              className={`px-3 py-1 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 ${
                currentStep === s.step
                  ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black shadow-sm'
                  : currentStep > s.step
                  ? 'bg-zinc-100 dark:bg-zinc-900/70 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800'
                  : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-100 dark:text-zinc-100'
              }`}
            >
              {currentStep > s.step && <Check className="w-3 h-3 text-zinc-700 dark:text-zinc-200" />}
              <span>{s.label}</span>
            </button>
          ))}
        </div>

        {/* Step Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {/* ============================================================== */}
          {/* STEP 1: CAMPAIGN DETAILS                                       */}
          {/* ============================================================== */}
          {currentStep === 1 && (
            <div className="space-y-4 animate-fadeIn">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-zinc-700 dark:text-zinc-200 block mb-1">Campaign Name *</label>
                  <input
                    type="text"
                    value={campaignName}
                    onChange={(e) => setCampaignName(e.target.value)}
                    placeholder="e.g. 1st Semester Fee Due & 0% EMI Notice"
                    required
                    className="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-50 placeholder-slate-600 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-zinc-700 dark:text-zinc-200 block mb-1">Campaign Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-800 dark:text-zinc-100 font-semibold focus:outline-none focus:border-blue-500"
                  >
                    <option value="FEE_EMI">💰 Fee Due & 0% EMI Setup</option>
                    <option value="DOCUMENT_VERIFICATION">📄 Marksheet & Document Verification</option>
                    <option value="PROSPECTUS_INFO">📚 Syllabus & Prospectus Delivery</option>
                    <option value="ADMISSION_DEADLINE">⚡ Batch Deadline & Seat Closure</option>
                    <option value="WELCOME_ORIENTATION">🎓 PRN Welcome & LMS Orientation</option>
                    <option value="GENERAL_ANNOUNCEMENT">📢 General Educational Notice</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-zinc-700 dark:text-zinc-200 block mb-1">Internal Description</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Internal notes for counselors and admission supervisors..."
                  className="w-full p-3 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-50 placeholder-slate-600 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="p-3 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-zinc-800 dark:text-zinc-100 block">Save as Draft</span>
                  <span className="text-[10px] text-zinc-500 dark:text-zinc-400">
                    Draft campaigns can be edited and scheduled later before queue launch
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={saveAsDraft}
                  onChange={(e) => setSaveAsDraft(e.target.checked)}
                  className="rounded text-zinc-700 dark:text-zinc-200 focus:ring-0 w-4 h-4"
                />
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* STEP 2: RECIPIENTS SELECTION                                   */}
          {/* ============================================================== */}
          {currentStep === 2 && (
            <div className="space-y-4 animate-fadeIn">
              {/* Filter controls */}
              <div className="p-3.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 space-y-3">
                <div className="flex items-center justify-between gap-2 flex-wrap text-xs font-bold text-zinc-700 dark:text-zinc-200">
                  <span className="flex items-center gap-1.5">
                    <Filter className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" />
                    <span>Filter CRM Student Leads:</span>
                  </span>
                  <span className="text-zinc-700 dark:text-zinc-200 font-mono">
                    {selectedLeadIds.length} / {permittedLeads.length} Students Selected
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs">
                  <div>
                    <input
                      type="text"
                      value={searchLeadQuery}
                      onChange={(e) => setSearchLeadQuery(e.target.value)}
                      placeholder="Search name, phone, ID..."
                      className="w-full px-2.5 py-1.5 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-50 placeholder-zinc-400 dark:placeholder-zinc-500"
                    />
                  </div>

                  <div>
                    <select
                      value={stageFilter}
                      onChange={(e) => setStageFilter(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-50"
                    >
                      <option value="ALL">All Funnel Stages</option>
                      <option value="NEW">New Enquiries</option>
                      <option value="CONTACTED">Contacted</option>
                      <option value="DOCUMENTS_PENDING">Documents Pending</option>
                      <option value="FEE_PENDING">Fee Due (0% EMI)</option>
                      <option value="FEE_PAID">Tuition Fee Confirmed</option>
                      <option value="ADMISSION_CONFIRMED">PRN Enrolled</option>
                    </select>
                  </div>

                  <div>
                    <select
                      value={courseFilter}
                      onChange={(e) => setCourseFilter(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-50"
                    >
                      <option value="ALL">All Degree Courses</option>
                      <option value="MBA">MBA Aspirants</option>
                      <option value="MCA">MCA Aspirants</option>
                      <option value="BCA">BCA Aspirants</option>
                      <option value="BBA">BBA Aspirants</option>
                    </select>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setSelectedLeadIds(filteredCRMLeads.map((l) => l.id))}
                      className="flex-1 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 text-[11px] font-bold"
                    >
                      Select All ({filteredCRMLeads.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedLeadIds([])}
                      className="px-2.5 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 text-[11px]"
                    >
                      Clear
                    </button>
                  </div>
                </div>
              </div>

              {/* Lead Table List */}
              <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1">
                {filteredCRMLeads.map((l) => {
                  const isChecked = selectedLeadIds.includes(l.id);
                  const isOptedOut = whatsappSchedulerService.isPhoneOptedOut(l.phone);

                  return (
                    <div
                      key={l.id}
                      onClick={() => {
                        if (isOptedOut) return;
                        if (isChecked) {
                          setSelectedLeadIds(selectedLeadIds.filter((id) => id !== l.id));
                        } else {
                          setSelectedLeadIds([...selectedLeadIds, l.id]);
                        }
                      }}
                      className={`p-2.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-3 text-xs ${
                        isOptedOut
                          ? 'bg-zinc-50 dark:bg-black/40 border-zinc-200 dark:border-zinc-800 opacity-50 cursor-not-allowed'
                          : isChecked
                          ? 'bg-zinc-50 dark:bg-black border-zinc-200 dark:border-zinc-800 shadow-sm'
                          : 'bg-zinc-50 dark:bg-black/70 border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:border-zinc-700'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          disabled={isOptedOut}
                          onChange={() => {}}
                          className="rounded text-zinc-700 dark:text-zinc-200 focus:ring-0"
                        />
                        <div className="min-w-0">
                          <div className="font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-1.5 truncate">
                            <span>{l.studentName}</span>
                            <span className="text-[10px] text-zinc-500 dark:text-zinc-400 font-mono">({l.studentId})</span>
                            {isOptedOut && (
                              <span className="text-[9px] px-1 rounded bg-zinc-100 dark:bg-zinc-900 text-red-600 border border-red-200">
                                Opted-Out
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                            {l.interestedCourse} • {l.preferredUniversity}
                          </div>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <div className="font-mono text-zinc-700 dark:text-zinc-200 font-bold">{l.phone}</div>
                        <span className="text-[9px] px-1.5 py-0.2 rounded bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200">
                          {l.stage.replace(/_/g, ' ')}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* STEP 3: COMPOSE MESSAGE & VARIABLES                            */}
          {/* ============================================================== */}
          {currentStep === 3 && (
            <div className="space-y-4 animate-fadeIn">
              {/* Template selector */}
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-zinc-700 dark:text-zinc-200">Quick Template:</span>
                  <select
                    value={selectedTemplateId}
                    onChange={(e) => handleSelectTemplate(e.target.value)}
                    className="px-2.5 py-1 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-800 dark:text-zinc-100 font-semibold"
                  >
                    {templates.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-1 text-[10px] text-zinc-500 dark:text-zinc-400">
                  <span>Character count:</span>
                  <strong className="text-zinc-700 dark:text-zinc-200 font-mono">{messageText.length}</strong>
                </div>
              </div>

              {/* Variable chips */}
              <div className="space-y-1.5 p-3 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800">
                <div className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400 flex items-center justify-between">
                  <span>Click variable to insert into message:</span>
                  <span className="text-zinc-700 dark:text-zinc-200 font-mono text-[10px]">Zero unresolved brackets</span>
                </div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {[
                    { tag: 'student_name', label: '{{student_name}}' },
                    { tag: 'course_name', label: '{{course_name}}' },
                    { tag: 'university_name', label: '{{university_name}}' },
                    { tag: 'counsellor_name', label: '{{counsellor_name}}' },
                    { tag: 'phone', label: '{{phone}}' },
                    { tag: 'website', label: '{{website}}' },
                  ].map((v) => (
                    <button
                      key={v.tag}
                      type="button"
                      onClick={() => insertVariable(v.tag)}
                      className="px-2 py-0.5 rounded-lg bg-white dark:bg-zinc-950 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 font-mono text-[10px] border border-zinc-300 dark:border-zinc-700 transition-colors"
                    >
                      + {v.label}
                    </button>
                  ))}
                </div>

                {/* Emoji bar */}
                <div className="flex items-center gap-1 pt-1 overflow-x-auto text-xs">
                  <Smile className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400 shrink-0" />
                  {EMOJI_PICKER_LIST.map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => insertEmoji(emoji)}
                      className="hover:scale-125 transition-transform px-1"
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>

              {/* Message textarea */}
              <div>
                <textarea
                  rows={7}
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  placeholder="Compose your personalized WhatsApp message..."
                  required
                  className="w-full p-3 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-50 placeholder-slate-600 focus:outline-none focus:border-blue-500 font-mono leading-relaxed"
                />
              </div>

              {/* Signature and Opt-out toggles */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <label className="p-3 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 flex items-center justify-between cursor-pointer">
                  <span>Append Admissions Team Signature</span>
                  <input
                    type="checkbox"
                    checked={includeSignature}
                    onChange={(e) => setIncludeSignature(e.target.checked)}
                    className="rounded text-zinc-700 dark:text-zinc-200"
                  />
                </label>

                <label className="p-3 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 flex items-center justify-between cursor-pointer">
                  <span>Append Legal Opt-Out Text (STOP)</span>
                  <input
                    type="checkbox"
                    checked={includeOptOut}
                    onChange={(e) => setIncludeOptOut(e.target.checked)}
                    className="rounded text-zinc-700 dark:text-zinc-200"
                  />
                </label>
              </div>

              {/* Live Preview Card */}
              {sampleLead && (
                <div className="p-3.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between text-[11px] text-zinc-500 dark:text-zinc-400 font-bold">
                    <span>Live Preview for {sampleLead.studentName} (+91 {sampleLead.phone}):</span>
                    <span className="text-zinc-700 dark:text-zinc-200 font-mono">100% Dynamic Output</span>
                  </div>
                  <div className="p-3 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-100 whitespace-pre-wrap leading-relaxed select-text font-sans">
                    {sampleRenderedText}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ============================================================== */}
          {/* STEP 4: ATTACHMENTS & MEDIA                                    */}
          {/* ============================================================== */}
          {currentStep === 4 && (
            <div className="space-y-4 animate-fadeIn">
              {/* Mode Switcher: Text with attachments vs Separate messages */}
              <div className="p-3 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-3 flex-wrap text-xs">
                <div>
                  <span className="font-bold text-zinc-900 dark:text-zinc-50 block">WhatsApp Message Dispatch Mode:</span>
                  <span className="text-[10px] text-zinc-500 dark:text-zinc-400">
                    Controls whether file links are attached to text or sent sequentially
                  </span>
                </div>
                <div className="flex items-center gap-1 bg-white dark:bg-zinc-950 p-1 rounded-xl border border-zinc-200 dark:border-zinc-800">
                  <button
                    type="button"
                    onClick={() => setMessageMode('TEXT_WITH_ATTACHMENTS')}
                    className={`px-3 py-1 rounded-lg font-bold text-xs transition-colors ${
                      messageMode === 'TEXT_WITH_ATTACHMENTS'
                        ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black'
                        : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50'
                    }`}
                  >
                    Mode A: Text with Attachments
                  </button>
                  <button
                    type="button"
                    onClick={() => setMessageMode('SEPARATE_MESSAGES')}
                    className={`px-3 py-1 rounded-lg font-bold text-xs transition-colors ${
                      messageMode === 'SEPARATE_MESSAGES'
                        ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black'
                        : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50'
                    }`}
                  >
                    Mode B: Separate Messages
                  </button>
                </div>
              </div>

              {/* Attachments List */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-zinc-700 dark:text-zinc-200">
                  <span className="flex items-center gap-1.5">
                    <Paperclip className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" />
                    <span>Attached Media Files ({attachedItems.length}):</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowAddAttachmentDrawer(!showAddAttachmentDrawer)}
                    className="text-zinc-700 dark:text-zinc-200 hover:text-zinc-800 dark:hover:text-zinc-100 dark:text-zinc-100 flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{showAddAttachmentDrawer ? 'Close Form' : '+ Add / Upload File'}</span>
                  </button>
                </div>

                {attachedItems.length === 0 ? (
                  <div className="p-6 text-center rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-500 dark:text-zinc-400">
                    No attachments added. Message will send as clean text only.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {attachedItems.map((att, idx) => (
                      <div
                        key={att.id || idx}
                        className="p-3 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-3 text-xs group hover:border-zinc-300 dark:border-zinc-700"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-8 h-8 rounded-xl bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center shrink-0">
                            {att.type === 'photo' && <Image className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />}
                            {att.type === 'video' && <Video className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />}
                            {att.type === 'pdf' && <FileText className="w-4 h-4 text-red-600" />}
                            {att.type === 'doc' && <FileText className="w-4 h-4 text-zinc-600 dark:text-zinc-300" />}
                            {att.type === 'link' && <Link className="w-4 h-4 text-zinc-700 dark:text-zinc-200 dark:text-zinc-300" />}
                          </div>
                          <div className="min-w-0">
                            <div className="font-bold text-zinc-900 dark:text-zinc-50 truncate text-[11px]">{att.name}</div>
                            <div className="text-[10px] text-zinc-500 dark:text-zinc-400 truncate">
                              {att.sizeFormatted} • {att.caption || att.url}
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => setAttachedItems(attachedItems.filter((_, i) => i !== idx))}
                          className="p-1 text-zinc-500 dark:text-zinc-400 hover:text-red-600 rounded-lg hover:bg-white dark:bg-zinc-950 transition-colors"
                          title="Detach from campaign"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Add Attachment Drawer */}
                {showAddAttachmentDrawer && (
                  <div className="p-4 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 space-y-3 animate-fadeIn">
                    <div className="flex items-center justify-between text-xs font-bold text-zinc-800 dark:text-zinc-100">
                      <span>Add / Upload Media Attachment</span>
                      <span className="text-[10px] text-zinc-500 dark:text-zinc-400">Supported: Photo (16MB), PDF/Doc (100MB), Video (64MB)</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                      <div>
                        <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 block mb-1">Type</label>
                        <select
                          value={newAttType}
                          onChange={(e) => setNewAttType(e.target.value as any)}
                          className="w-full p-2 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-zinc-50"
                        >
                          <option value="link">🔗 Payment or Reseller Link</option>
                          <option value="photo">🖼️ Photo / Poster / Fee Chart</option>
                          <option value="pdf">📄 PDF Prospectus / Brochure</option>
                          <option value="video">🎥 LMS Induction Video</option>
                          <option value="doc">📝 Word Document / Guide</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 block mb-1">Title / Label</label>
                        <input
                          type="text"
                          value={newAttName}
                          onChange={(e) => setNewAttName(e.target.value)}
                          placeholder="e.g. 0% EMI Approval Link"
                          className="w-full p-2 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-zinc-50 placeholder-zinc-400 dark:placeholder-zinc-500"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 block mb-1">URL / File Link</label>
                        <input
                          type="text"
                          value={newAttUrl}
                          onChange={(e) => setNewAttUrl(e.target.value)}
                          placeholder="https://vidyamarg.com/..."
                          className="w-full p-2 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-zinc-50 placeholder-zinc-400 dark:placeholder-zinc-500 font-mono"
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={newAttCaption}
                        onChange={(e) => setNewAttCaption(e.target.value)}
                        placeholder="Optional caption / student instructions..."
                        className="flex-1 p-2 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 text-xs text-zinc-900 dark:text-zinc-50 placeholder-zinc-400 dark:placeholder-zinc-500"
                      />
                      <button
                        type="button"
                        onClick={handleAddCustomAttachment}
                        className="px-4 py-2 rounded-xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black font-bold text-xs hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900"
                      >
                        Attach File
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* STEP 5: SCHEDULING & TIMING                                    */}
          {/* ============================================================== */}
          {currentStep === 5 && (
            <div className="space-y-4 animate-fadeIn">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-zinc-700 dark:text-zinc-200 block mb-1">Schedule Recurrence</label>
                  <select
                    value={scheduleType}
                    onChange={(e) => setScheduleType(e.target.value as any)}
                    className="w-full p-2.5 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-800 dark:text-zinc-100 font-bold focus:outline-none"
                  >
                    <option value="SCHEDULE_ONCE">Schedule Once (Specific Date & Time)</option>
                    <option value="SEND_NOW">Send Now (Queue immediately into Desk)</option>
                    <option value="DAILY">Daily Recurrence (Same time daily)</option>
                    <option value="WEEKLY">Weekly Recurrence (Every week)</option>
                    <option value="CUSTOM">Custom Milestone Recurring</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-zinc-700 dark:text-zinc-200 block mb-1">Timezone</label>
                  <select
                    value={timezone}
                    onChange={(e) => setTimezone(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-50"
                  >
                    <option value="Asia/Kolkata">Asia/Kolkata (IST • UTC+05:30)</option>
                    <option value="Asia/Dubai">Asia/Dubai (GST • UTC+04:00)</option>
                    <option value="UTC">UTC (Universal Time)</option>
                  </select>
                </div>
              </div>

              {scheduleType !== 'SEND_NOW' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-zinc-700 dark:text-zinc-200 block mb-1">Scheduled Date</label>
                    <input
                      type="date"
                      value={scheduledDate}
                      onChange={(e) => setScheduledDate(e.target.value)}
                      className="w-full p-2.5 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-50"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-zinc-700 dark:text-zinc-200 block mb-1">Scheduled Time (IST)</label>
                    <input
                      type="time"
                      value={scheduledTime}
                      onChange={(e) => setScheduledTime(e.target.value)}
                      className="w-full p-2.5 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-50"
                    />
                  </div>
                </div>
              )}

              {/* Safe Cadence & Sending Hours */}
              <div className="p-3.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="font-bold text-zinc-700 dark:text-zinc-200 block mb-1">Safe Dispatch Cadence</label>
                  <select
                    value={cadenceSeconds}
                    onChange={(e) => setCadenceSeconds(parseInt(e.target.value, 10))}
                    className="w-full p-2 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-50"
                  >
                    <option value="3">3 Sec / Student (Fast)</option>
                    <option value="4">4 Sec / Student (Recommended non-ban cadence)</option>
                    <option value="6">6 Sec / Student (High-volume safety)</option>
                    <option value="8">8 Sec / Student (Conservative)</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-zinc-700 dark:text-zinc-200 block mb-1">Permitted Sending Hours</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="time"
                      value={sendingHoursStart}
                      onChange={(e) => setSendingHoursStart(e.target.value)}
                      className="w-full p-2 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-50"
                    />
                    <span className="text-zinc-500 dark:text-zinc-400">to</span>
                    <input
                      type="time"
                      value={sendingHoursEnd}
                      onChange={(e) => setSendingHoursEnd(e.target.value)}
                      className="w-full p-2 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-50"
                    />
                  </div>
                </div>
              </div>

              {/* Final Campaign Summary Card */}
              <div className="p-4 rounded-lg bg-[var(--vm-surface)] border border-zinc-200 dark:border-zinc-800 space-y-2 text-xs">
                <div className="flex items-center justify-between font-bold text-zinc-900 dark:text-zinc-50">
                  <span>Campaign Summary Review:</span>
                  <span className="text-zinc-700 dark:text-zinc-200 font-mono font-black">{finalRecipients.length} Students Queued</span>
                </div>
                <div className="text-zinc-700 dark:text-zinc-200 grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px]">
                  <div>
                    <span className="text-zinc-500 dark:text-zinc-400">Mode:</span>{' '}
                    <strong>{scheduleType === 'SEND_NOW' ? 'Send Now' : `Scheduled (${scheduledDate})`}</strong>
                  </div>
                  <div>
                    <span className="text-zinc-500 dark:text-zinc-400">Attachments:</span> <strong>{attachedItems.length} Files</strong>
                  </div>
                  <div>
                    <span className="text-zinc-500 dark:text-zinc-400">Cadence:</span> <strong>{cadenceSeconds}s Throttle</strong>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Wizard Footer Controls */}
        <div className="shrink-0 p-4 sm:p-5 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-black flex items-center justify-between gap-3">
          {currentStep > 1 ? (
            <button
              type="button"
              onClick={() => setCurrentStep((currentStep - 1) as any)}
              className="px-4 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 text-xs font-semibold"
            >
              Back
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 text-xs"
            >
              Cancel
            </button>
          )}

          <div className="flex items-center gap-2">
            {currentStep < 5 ? (
              <button
                type="button"
                onClick={() => setCurrentStep((currentStep + 1) as any)}
                className="px-5 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black font-black text-xs flex items-center gap-1.5 shadow-md shadow-zinc-200 dark:shadow-black/40 active:scale-95 transition-all"
              >
                <span>Continue to Step {currentStep + 1}</span>
                <ChevronRight className="w-4 h-4 stroke-[3]" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSaveCampaign}
                disabled={finalRecipients.length === 0}
                className="px-6 py-2.5 rounded-xl bg-[var(--vm-surface)] hover:from-zinc-800 hover:to-zinc-700 text-white font-black text-xs flex items-center gap-2 shadow-lg shadow-zinc-200 dark:shadow-black/40 active:scale-95 transition-all disabled:opacity-50"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Save & Schedule Campaign ({finalRecipients.length} Students)</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
