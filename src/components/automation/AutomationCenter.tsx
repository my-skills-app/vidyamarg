'use client'

import React, { useState, useEffect } from 'react';
import { useCRM } from '../../context/CRMContext';
import { Lead, LeadStage } from '../../types/crm';
import {
  Bot,
  MessageSquare,
  Play,
  Pause,
  RefreshCw,
  Plus,
  Trash2,
  SlidersHorizontal,
  Sparkles,
  Laptop,
  CheckCircle2,
  Clock,
  ArrowRight,
  ArrowDown,
  Layers,
  Settings2,
  Filter,
  Zap,
  CheckCheck,
  Send,
  Eye,
  GripVertical,
  Check,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  ShieldAlert,
  AlertTriangle,
  RotateCcw,
  SkipForward,
  Timer,
  Calendar,
  UserCheck,
  User,
  Target,
  Volume2,
  FileSpreadsheet,
  Inbox,
  UserPlus,
  UserMinus,
  Tag,
  CalendarClock,
  BookmarkCheck,
  ListFilter,
  Users,
  Search,
  CheckSquare,
  Edit3,
  X,
  Image,
  Video,
  Link,
  Paperclip,
  FileText,
  CheckCircle,
  BarChart2,
  Share2,
  Download,
  Smile,
  Bold,
  Italic,
  Wand2,
  MessageSquarePlus,
  Upload,
  FileUp,
  FileCheck,
  Copy,
  PlusCircle,
  Phone,
} from 'lucide-react';

export interface WorkflowNode {
  id: string;
  type: 'trigger' | 'condition' | 'delay' | 'action';
  title: string;
  subtitle: string;
  iconType: 'zap' | 'filter' | 'delay' | 'message' | 'advance' | 'assign' | 'schedule';
  config: Record<string, any>;
}

export interface PaletteBlock {
  type: 'trigger' | 'condition' | 'delay' | 'action';
  title: string;
  subtitle: string;
  iconType: 'zap' | 'filter' | 'delay' | 'message' | 'advance' | 'assign' | 'schedule';
  defaultConfig: Record<string, any>;
}

export interface ScheduledCampaignAttachment {
  type: 'link' | 'image' | 'video' | 'file';
  url: string;
  name: string;
  caption?: string;
}

export interface CampaignExecutionReport {
  completedAt: string;
  totalRecipients: number;
  sentCount: number;
  skippedCount: number;
  failedCount: number;
  deliverySuccessRate: number; // percentage
  logs: {
    studentId: string;
    studentName: string;
    phone: string;
    status: 'sent' | 'skipped' | 'failed';
    time: string;
    details?: string;
  }[];
}

// Custom Variable Definition Interface
export interface CustomVariableDef {
  key: string;
  label: string;
  fallback: string;
}

// Scheduled Campaign Data Interface
export interface ScheduledCampaign {
  id: string;
  title: string;
  targetMilestone: string;
  targetTags: string[];
  targetUniversity: string;
  targetCourse: string;
  minLeadScore: number;
  scheduledDate: string; // YYYY-MM-DD
  scheduledTime: string; // HH:mm
  cadenceSeconds: number;
  templateText: string;
  attachments?: ScheduledCampaignAttachment[];
  studentPersonalNotes?: Record<string, string>;
  studentCustomOverrides?: Record<string, string>;
  customVariablesList?: CustomVariableDef[];
  studentCustomVariables?: Record<string, Record<string, string>>;
  manualRecipients?: Lead[];
  excludedRecipientIds?: string[];
  autoAdvanceStage: boolean;
  nextStage?: LeadStage;
  status: 'SCHEDULED' | 'RUNNING' | 'COMPLETED' | 'PAUSED';
  createdAt: string;
  recipientCount?: number;
  executionReport?: CampaignExecutionReport;
}

// Pre-defined Educational Tags
export const AVAILABLE_STUDENT_TAGS = [
  '#hot-lead',
  '#0-emi-interested',
  '#scholarship-approved',
  '#doc-pending',
  '#high-intent',
  '#mba-aspirant',
  '#tech-aspirant',
  '#b2b-referred',
  '#jan-2026-intake',
  '#working-professional',
  '#fee-installment-1',
];

// Pre-defined Enrollment Milestones
export const ENROLLMENT_MILESTONES = [
  { id: 'NONE', label: '🚫 None of These / Any Stage (No Milestone Restriction)', desc: 'Stage-independent custom broadcast to selected CRM leads or direct contacts' },
  { id: 'ALL', label: 'All Admission Milestones (All Qualified Leads)', desc: 'Every registered lead in CRM' },
  { id: 'NEW_ENQUIRY', label: 'Milestone 1: Fresh Enquiry (NEW)', desc: 'Prospectus downloaded, not yet contacted' },
  { id: 'COUNSELING_DONE', label: 'Milestone 2: Academic Counseling Completed', desc: 'Degree options explained by advisor' },
  { id: 'ELIGIBILITY_APPROVED', label: 'Milestone 3: Eligibility Approved', desc: 'Qualifying graduation/12th criteria verified' },
  { id: 'DOCS_VERIFICATION_PENDING', label: 'Milestone 4: Marksheets Pending', desc: '10th/12th/Aadhaar file incomplete' },
  { id: 'FEE_PENDING_0_EMI', label: 'Milestone 5: 1st Sem Fee Due (0% EMI Available)', desc: 'Admission seat blocked awaiting payment' },
  { id: 'TUITION_FEE_CONFIRMED', label: 'Milestone 6: Tuition Fee Paid & Verified', desc: 'Bank receipt generated, file sent to uni' },
  { id: 'PRN_ISSUED_ENROLLED', label: 'Milestone 7: University PRN Issued (Admitted)', desc: 'Official permanent registration number live' },
];

const PALETTE_BLOCKS: PaletteBlock[] = [
  {
    type: 'trigger',
    title: 'Trigger: Stage changes to FEE PENDING',
    subtitle: 'When marksheet verified and 1st sem fee is due',
    iconType: 'zap',
    defaultConfig: { triggerEvent: 'STAGE_CHANGED', targetStage: 'FEE_PENDING' },
  },
  {
    type: 'trigger',
    title: 'Trigger: Stage changes to DOCUMENTS PENDING',
    subtitle: 'When student application misses required marksheets',
    iconType: 'zap',
    defaultConfig: { triggerEvent: 'STAGE_CHANGED', targetStage: 'DOCUMENTS_PENDING' },
  },
  {
    type: 'trigger',
    title: 'Trigger: Fresh Inbound Lead (NEW)',
    subtitle: 'Arrived from vidyamarg.com or B2B Partner portal',
    iconType: 'zap',
    defaultConfig: { triggerEvent: 'STAGE_CHANGED', targetStage: 'NEW' },
  },
  {
    type: 'condition',
    title: 'Filter: Lead Score >= 75 (Hot Leads)',
    subtitle: 'Target verified high-intent students',
    iconType: 'filter',
    defaultConfig: { minScore: 75, targetUniversity: 'ALL', onlyWithPhone: true },
  },
  {
    type: 'condition',
    title: 'Filter: Valid 10-Digit WhatsApp Mobile',
    subtitle: 'Ensure recipient has active Indian mobile',
    iconType: 'filter',
    defaultConfig: { minScore: 50, targetUniversity: 'ALL', onlyWithPhone: true },
  },
  {
    type: 'delay',
    title: 'Safe Throttle: 4-Sec Delay Between Reminders',
    subtitle: 'Prevents browser flooding during 1-by-1 WhatsApp Web dispatch',
    iconType: 'delay',
    defaultConfig: { delaySeconds: 4 },
  },
  {
    type: 'action',
    title: 'Action: 1-by-1 WhatsApp Web Reminder',
    subtitle: 'Send personalized text with payment / EMI link',
    iconType: 'message',
    defaultConfig: {
      templateText: `Dear {student_name}, greetings from Vidya Marg! 🎓\n\nYour eligibility for {course} at {university} is verified!\n\nTo lock your seat, semester fee is due: ₹{fee}\n💳 0% No-Cost EMI is available (Starts at ₹3,800/mo).\n\nOfficial University Link: https://vidyamarg.com/pay/{student_id}\n\nReply to this message if you need help with paperless EMI setup!`,
      autoAdvanceStage: false,
      nextStage: 'FEE_PENDING',
    },
  },
  {
    type: 'action',
    title: 'Action: Auto-Advance Stage to CONTACTED',
    subtitle: 'Move pipeline card to contacted upon dispatch',
    iconType: 'advance',
    defaultConfig: {
      templateText: `Hello {student_name}, greetings from Vidya Marg! 🎓\n\nThank you for choosing {course} at {university}. I am your dedicated counsellor {counsellor_name}.\n\nWhen would be a good time for a quick 5-min clarity call today?`,
      autoAdvanceStage: true,
      nextStage: 'CONTACTED',
    },
  },
];

// Helper to resolve lead tags consistently
export const getLeadTags = (lead: Lead): string[] => {
  if (lead.tags && lead.tags.length > 0) return lead.tags;
  const tags: string[] = [];
  if (lead.leadScore >= 80) tags.push('#hot-lead');
  if (lead.leadScore >= 70) tags.push('#high-intent');
  if (lead.stage === 'FEE_PENDING') {
    tags.push('#0-emi-interested');
    tags.push('#fee-installment-1');
  }
  if (lead.stage === 'DOCUMENTS_PENDING') tags.push('#doc-pending');
  if (lead.source === 'B2B Partner') tags.push('#b2b-referred');
  if (lead.totalFee >= 140000) tags.push('#scholarship-approved');
  if (lead.interestedCourse.toLowerCase().includes('mba')) tags.push('#mba-aspirant');
  if (lead.interestedCourse.toLowerCase().includes('mca') || lead.interestedCourse.toLowerCase().includes('bca')) tags.push('#tech-aspirant');
  tags.push('#jan-2026-intake');
  return Array.from(new Set(tags));
};

// Helper to resolve lead enrollment milestone consistently
export const getLeadMilestone = (lead: Lead): string => {
  if (lead.enrollmentMilestone) return lead.enrollmentMilestone;
  switch (lead.stage) {
    case 'NEW':
      return 'NEW_ENQUIRY';
    case 'CONTACTED':
      return 'COUNSELING_DONE';
    case 'QUALIFIED':
    case 'INTERESTED':
    case 'COUNSELLING':
      return 'ELIGIBILITY_APPROVED';
    case 'APPLICATION_STARTED':
    case 'DOCUMENTS_PENDING':
    case 'DOCUMENT_VERIFICATION':
      return 'DOCS_VERIFICATION_PENDING';
    case 'FEE_PENDING':
      return 'FEE_PENDING_0_EMI';
    case 'FEE_PAID':
      return 'TUITION_FEE_CONFIRMED';
    case 'ADMISSION_CONFIRMED':
      return 'PRN_ISSUED_ENROLLED';
    default:
      return 'ELIGIBILITY_APPROVED';
  }
};

export const AutomationCenter: React.FC<{
  initialTab?: 'builder' | 'scheduler' | 'runner' | 'templates';
}> = ({ initialTab = 'builder' }) => {
  const { filteredLeadsForUser, sendWhatsAppMessage, moveLeadStage, currentUser, openWhatsAppWebModal } = useCRM();

  // Mode: 'builder' | 'scheduler' | 'runner' | 'templates'
  const [viewMode, setViewMode] = useState<'builder' | 'scheduler' | 'runner' | 'templates'>(initialTab);

  useEffect(() => {
    if (initialTab) {
      setViewMode(initialTab);
    }
  }, [initialTab]);

  // Active Workflow Name & Status
  const [workflowTitle, setWorkflowTitle] = useState('Fee Pending 0% EMI Auto-Reminder Queue (WhatsApp Web 1-by-1)');
  const [isWorkflowActive, setIsWorkflowActive] = useState(true);

  // Workflow Nodes (Connected Trigger ➔ Condition ➔ Delay ➔ Action)
  const [workflowNodes, setWorkflowNodes] = useState<WorkflowNode[]>([
    {
      id: 'node-trigger-1',
      type: 'trigger',
      title: 'Trigger: Stage changes to FEE PENDING',
      subtitle: 'Triggers when student marksheet is verified and 1st sem fee is due',
      iconType: 'zap',
      config: {
        triggerEvent: 'STAGE_CHANGED',
        targetStage: 'FEE_PENDING',
      },
    },
    {
      id: 'node-condition-1',
      type: 'condition',
      title: 'Filter: Lead Score >= 75 (Hot Leads) & Has Mobile',
      subtitle: 'Only target verified applicants with valid 10-digit WhatsApp numbers',
      iconType: 'filter',
      config: {
        minScore: 75,
        targetUniversity: 'ALL',
        onlyWithPhone: true,
      },
    },
    {
      id: 'node-delay-1',
      type: 'delay',
      title: 'Safe Throttle: 4-Sec Delay Between Reminders',
      subtitle: 'Waits between students for reliable browser loading and anti-ban cadence',
      iconType: 'delay',
      config: {
        delaySeconds: 4,
      },
    },
    {
      id: 'node-action-1',
      type: 'action',
      title: 'Action: 1-by-1 WhatsApp Web Dispatch (Non-API)',
      subtitle: 'Personalized 0% No-Cost EMI calculation & payment gateway link',
      iconType: 'message',
      config: {
        templateText: `Dear {student_name}, greetings from Vidya Marg! 🎓\n\nYour eligibility for {course} at {university} has been verified successfully!\n\nTo lock your scholarship seat in this batch, the semester fee is ready:\n💳 Total Fee: ₹{fee}\n💳 0% No-Cost EMI available via Avanse & GrayQuest (Starts at ₹3,800/month)\n\nOfficial University Payment Gateway:\nhttps://vidyamarg.com/pay/{student_id}\n\nReply to this message if you would like me to assist you with instant paperless EMI setup!`,
        autoAdvanceStage: false,
        nextStage: 'FEE_PENDING',
      },
    },
  ]);

  // Selected Node for editing
  const [selectedNodeId, setSelectedNodeId] = useState<string>('node-action-1');
  const [draggedNodeIndex, setDraggedNodeIndex] = useState<number | null>(null);

  // Execution Runner State
  const [executingQueue, setExecutingQueue] = useState<{
    lead: Lead;
    formattedText: string;
    status: 'pending' | 'sent' | 'skipped';
    sentAt?: string;
  }[]>([]);
  const [currentQueueIndex, setCurrentQueueIndex] = useState<number>(0);

  // Autonomous "Auto-Work" Engine State
  const [isAutoWorking, setIsAutoWorking] = useState<boolean>(false);
  const [autoWorkDelaySeconds, setAutoWorkDelaySeconds] = useState<number>(4);
  const [countdownRemaining, setCountdownRemaining] = useState<number>(4);
  const [auditLogs, setAuditLogs] = useState<{ id: string; text: string; time: string; type: 'success' | 'skip' | 'info' }[]>([]);

  // =========================================================
  // BULK MESSAGE SCHEDULER STATE
  // =========================================================
  const [showCreateSchedulerForm, setShowCreateSchedulerForm] = useState(false);
  const [selectedCampaignForPreview, setSelectedCampaignForPreview] = useState<ScheduledCampaign | null>(null);

  // New Scheduler Form Inputs
  const [schedulerTitle, setSchedulerTitle] = useState('Tomorrow 10:30 AM: Fee Due 0% EMI Nudge');
  const [schedulerMilestone, setSchedulerMilestone] = useState<string>('NONE');
  const [schedulerSelectedTags, setSchedulerSelectedTags] = useState<string[]>(['#0-emi-interested', '#hot-lead']);
  const [schedulerUniversity, setSchedulerUniversity] = useState<string>('ALL');
  const [schedulerCourse, setSchedulerCourse] = useState<string>('ALL');
  const [schedulerMinScore, setSchedulerMinScore] = useState<number>(65);
  const [schedulerDate, setSchedulerDate] = useState<string>(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  });
  const [schedulerTime, setSchedulerTime] = useState<string>('10:30');
  const [schedulerCadence, setSchedulerCadence] = useState<number>(4);
  const [schedulerAutoAdvance, setSchedulerAutoAdvance] = useState<boolean>(false);
  const [schedulerTemplateText, setSchedulerTemplateText] = useState<string>(
    `Dear {student_name}, greetings from Vidya Marg! 🎓\n\nYour milestone status for {course} at {university} is ready for enrollment closure.\n\nTotal Semester Fee: ₹{fee}\n💳 0% No-Cost EMI is active (Starts at ₹3,800/mo via Avanse)\n{personal_note}\n\nOfficial Secure University Payment Link:\nhttps://vidyamarg.com/pay/{student_id}\n\nPlease reply if you need assistance locking your batch seat today!`
  );

  // Personal custom notes per student in bulk
  const [schedulerStudentPersonalNotes, setSchedulerStudentPersonalNotes] = useState<Record<string, string>>({
    'VM01P260001': 'Aapka 12th marksheet submit hona baki hai, kripya scan copy send karein.',
    'VM01P260002': 'Aapko special ₹5,000 early-bird scholarship offer provide kiya gaya hai.',
  });
  const [schedulerStudentOverrides, setSchedulerStudentOverrides] = useState<Record<string, string>>({});
  const [showPersonalNotesDrawer, setShowPersonalNotesDrawer] = useState(false);
  const [previewLeadIndex, setPreviewLeadIndex] = useState(0);
  const [editingQueueIndex, setEditingQueueIndex] = useState<number | null>(null);
  const [editingQueueText, setEditingQueueText] = useState('');
  const [personalNotesSearch, setPersonalNotesSearch] = useState('');
  const [personalNotesFilter, setPersonalNotesFilter] = useState<'all' | 'customized' | 'crm' | 'manual' | 'excluded'>('all');
  const [composerSubTab, setComposerSubTab] = useState<'template' | 'personal_notes' | 'preview'>('template');

  // Member Inclusion / Exclusion Controls (Add and Remove Person from Campaign)
  const [excludedRecipientIds, setExcludedRecipientIds] = useState<Record<string, boolean>>({});
  const [explicitAddedLeads, setExplicitAddedLeads] = useState<Lead[]>([]);
  const [showAddMemberModal, setShowAddMemberModal] = useState<boolean>(false);
  const [addMemberSearch, setAddMemberSearch] = useState<string>('');
  const [addMemberStageFilter, setAddMemberStageFilter] = useState<string>('ALL');
  const [addMemberUniversityFilter, setAddMemberUniversityFilter] = useState<string>('ALL');
  const [addMemberTab, setAddMemberTab] = useState<'crm' | 'direct'>('crm');
  const [crmNoneStageMode, setCrmNoneStageMode] = useState<'all_stages' | 'picked_only'>('picked_only');
  const [includeCrmInBulkUpload, setIncludeCrmInBulkUpload] = useState<boolean>(false);

  // Direct contact inputs inside Add Member Modal
  const [modalDirectName, setModalDirectName] = useState('');
  const [modalDirectPhone, setModalDirectPhone] = useState('');
  const [modalDirectCourse, setModalDirectCourse] = useState('Online MBA');
  const [modalDirectUniversity, setModalDirectUniversity] = useState('Amity University Online');
  const [modalDirectNote, setModalDirectNote] = useState('');

  // Custom Variables Management
  const [customVariablesList, setCustomVariablesList] = useState<CustomVariableDef[]>([
    { key: 'discount_offer', label: 'Scholarship / Discount', fallback: 'Special ₹5,000 Early Bird Scholarship' },
    { key: 'interview_slot', label: 'Counselling Slot', fallback: 'Tomorrow at 11:30 AM' },
  ]);
  const [newVarKey, setNewVarKey] = useState('');
  const [newVarLabel, setNewVarLabel] = useState('');
  const [newVarFallback, setNewVarFallback] = useState('');
  const [showAddVarModal, setShowAddVarModal] = useState(false);
  const [studentCustomVariables, setStudentCustomVariables] = useState<Record<string, Record<string, string>>>({
    'VM01P260001': { discount_offer: '₹7,500 Merit Concession', interview_slot: 'Friday 3:00 PM' },
  });

  // Audience Source Mode & Manual Phone Numbers / CSV Upload
  const [audienceSourceTab, setAudienceSourceTab] = useState<'crm' | 'manual_numbers' | 'csv_upload'>('crm');
  const [manualRecipientsList, setManualRecipientsList] = useState<Lead[]>([]);
  const [singleManualName, setSingleManualName] = useState('');
  const [singleManualPhone, setSingleManualPhone] = useState('');
  const [singleManualCourse, setSingleManualCourse] = useState('Online MBA');
  const [singleManualUniversity, setSingleManualUniversity] = useState('Amity University Online');
  const [singleManualNote, setSingleManualNote] = useState('');

  // Bulk phone numbers paste
  const [bulkPasteNumbersText, setBulkPasteNumbersText] = useState('');
  const [bulkPasteDefaultCourse, setBulkPasteDefaultCourse] = useState('Online Degree');

  // CSV/Excel upload state
  const [csvImportPreview, setCsvImportPreview] = useState<{
    fileName: string;
    totalParsed: number;
    validRows: Lead[];
    invalidCount: number;
    duplicateCount: number;
  } | null>(null);
  const [showCsvModal, setShowCsvModal] = useState(false);
  const [csvFeedbackMessage, setCsvFeedbackMessage] = useState<string | null>(null);

  // Individual Person Message Personalization Modal
  const [editingPersonMessageLead, setEditingPersonMessageLead] = useState<Lead | null>(null);
  const [editingPersonCustomText, setEditingPersonCustomText] = useState('');
  const [editingPersonPersonalNote, setEditingPersonPersonalNote] = useState('');
  const [editingPersonCustomVars, setEditingPersonCustomVars] = useState<Record<string, string>>({});
  const [useCustomOverrideForPerson, setUseCustomOverrideForPerson] = useState(false);

  // Attachment states for New Schedule
  const [schedulerAttachments, setSchedulerAttachments] = useState<ScheduledCampaignAttachment[]>([
    {
      type: 'link',
      url: 'https://vidyamarg.com/pay/instant-emi-portal',
      name: 'Official 0% No-Cost EMI Payment Link',
      caption: 'Avanse & GrayQuest Instant Approval Portal',
    },
    {
      type: 'image',
      url: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=600&auto=format&fit=crop',
      name: 'VidyaMarg_Admission_Brochure_2026.jpg',
      caption: 'Official UGC-DEB Approved Degree Infographic',
    },
  ]);
  const [newAttachmentType, setNewAttachmentType] = useState<'link' | 'image' | 'video' | 'file'>('link');
  const [newAttachmentUrl, setNewAttachmentUrl] = useState('');
  const [newAttachmentName, setNewAttachmentName] = useState('');
  const [newAttachmentCaption, setNewAttachmentCaption] = useState('');
  const [showAddAttachmentInput, setShowAddAttachmentInput] = useState(false);

  // Active Campaign being run (to track report generation)
  const [activeCampaignBeingRun, setActiveCampaignBeingRun] = useState<ScheduledCampaign | null>(null);

  // Post-Execution Report Modal State
  const [completedCampaignReport, setCompletedCampaignReport] = useState<{
    campaignTitle: string;
    targetMilestone: string;
    report: CampaignExecutionReport;
  } | null>(null);

  // Scheduled Campaigns List
  const [scheduledCampaigns, setScheduledCampaigns] = useState<ScheduledCampaign[]>([
    {
      id: 'camp-101',
      title: 'Fee Pending 0% No-Cost EMI Milestone Broadcast',
      targetMilestone: 'FEE_PENDING_0_EMI',
      targetTags: ['#0-emi-interested', '#hot-lead'],
      targetUniversity: 'ALL',
      targetCourse: 'ALL',
      minLeadScore: 65,
      scheduledDate: 'Tomorrow',
      scheduledTime: '10:30 AM',
      cadenceSeconds: 4,
      templateText: `Dear {student_name}, greetings from Vidya Marg! 🎓\n\nYour eligibility for {course} at {university} has been verified successfully!\n\nTo lock your scholarship seat in this batch, the semester fee is ready:\n💳 Total Fee: ₹{fee}\n💳 0% No-Cost EMI available via Avanse & GrayQuest (Starts at ₹3,800/month)\n\nOfficial University Payment Gateway:\nhttps://vidyamarg.com/pay/{student_id}\n\nReply to this message if you would like me to assist you with instant paperless EMI setup!`,
      attachments: [
        {
          type: 'link',
          url: 'https://vidyamarg.com/pay/{student_id}',
          name: 'Direct Admission Payment Link',
          caption: 'Razorpay / BillDesk Gateway with 0% EMI',
        },
        {
          type: 'image',
          url: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=600&auto=format&fit=crop',
          name: 'Fee_Structure_0_EMI_Breakup.png',
          caption: 'Semester-wise fee schedule verified by university registrar',
        },
      ],
      autoAdvanceStage: false,
      nextStage: 'FEE_PENDING',
      status: 'SCHEDULED',
      createdAt: 'Today, 08:30 AM',
    },
    {
      id: 'camp-102',
      title: 'Urgent 10th & 12th Marksheets WhatsApp Submission Cohort',
      targetMilestone: 'DOCS_VERIFICATION_PENDING',
      targetTags: ['#doc-pending'],
      targetUniversity: 'ALL',
      targetCourse: 'ALL',
      minLeadScore: 50,
      scheduledDate: 'Today',
      scheduledTime: '04:30 PM',
      cadenceSeconds: 5,
      templateText: `Namaste {student_name} ji! 🙏\n\nAapke {course} ({university}) admission ke liye document verification pending hai:\n\n1. 10th & 12th Marksheet Photo\n2. Graduation Marksheet\n3. Aadhaar Card (Front/Back)\n\nAap directly is WhatsApp number par photo send kar sakte hain. Student ID: {student_id}.\n\nThank you,\nVidya Marg Verification Desk`,
      attachments: [
        {
          type: 'file',
          url: 'https://vidyamarg.com/docs/Document_Checklist_Guidelines.pdf',
          name: 'Mandatory_Document_Checklist_Guide.pdf',
          caption: 'Document specifications (Self-attested copy required)',
        },
      ],
      autoAdvanceStage: false,
      nextStage: 'DOCUMENTS_PENDING',
      status: 'SCHEDULED',
      createdAt: 'Today, 09:15 AM',
    },
    {
      id: 'camp-103',
      title: 'Jan 2026 Batch Orientation & LMS Login Delivery',
      targetMilestone: 'PRN_ISSUED_ENROLLED',
      targetTags: ['#jan-2026-intake'],
      targetUniversity: 'ALL',
      targetCourse: 'ALL',
      minLeadScore: 70,
      scheduledDate: '12 Oct 2026',
      scheduledTime: '11:00 AM',
      cadenceSeconds: 6,
      templateText: `Hearty Congratulations {student_name}! 🎓\n\nYour enrollment for {course} at {university} is confirmed with PRN generation.\n\nStudent Reference Code: {student_id}\nOrientation Webinar link & student LMS credentials will be delivered to this WhatsApp desk 24 hours prior.\n\nVidya Marg Academic Central`,
      attachments: [
        {
          type: 'video',
          url: 'https://youtube.com/watch?v=vidyamarg-lms-walkthrough',
          name: 'Student_LMS_Orientation_Video.mp4',
          caption: 'Step-by-step video guide to activate online classroom',
        },
      ],
      autoAdvanceStage: false,
      status: 'SCHEDULED',
      createdAt: 'Yesterday',
    },
    {
      id: 'camp-104',
      title: 'High-Intent Scholarship Deadline Urgency Broadcast',
      targetMilestone: 'ELIGIBILITY_APPROVED',
      targetTags: ['#scholarship-approved', '#high-intent'],
      targetUniversity: 'ALL',
      targetCourse: 'ALL',
      minLeadScore: 75,
      scheduledDate: '14 Oct 2026',
      scheduledTime: '03:00 PM',
      cadenceSeconds: 4,
      templateText: `Hello {student_name}! ⚡\n\nNotice regarding {course} at {university}: Only 3 merit scholarship seats are remaining in this semester allocation.\n\nTotal Semester Fee: ₹{fee}\nYour verified Student Code: {student_id}\n\nPlease confirm if you would like me to lock this seat for you before 5:00 PM today.`,
      attachments: [
        {
          type: 'link',
          url: 'https://vidyamarg.com/scholarship/seat-booking',
          name: 'Merit Seat Booking Portal',
          caption: 'Lock scholarship allocation before 5:00 PM today',
        },
      ],
      autoAdvanceStage: true,
      nextStage: 'FEE_PENDING',
      status: 'COMPLETED',
      createdAt: '08 Oct 2026',
      recipientCount: 6,
      executionReport: {
        completedAt: 'Yesterday, 05:42 PM',
        totalRecipients: 6,
        sentCount: 6,
        skippedCount: 0,
        failedCount: 0,
        deliverySuccessRate: 100,
        logs: [
          {
            studentId: 'VM-PAT-2026-001',
            studentName: 'Aarav Patel',
            phone: '9876543210',
            status: 'sent',
            time: '05:38:12 PM',
            details: 'Dispatched with scholarship booking link via WhatsApp Web',
          },
          {
            studentId: 'VM-PAT-2026-002',
            studentName: 'Sneha Kumari',
            phone: '9876543211',
            status: 'sent',
            time: '05:38:20 PM',
            details: 'Dispatched with scholarship booking link via WhatsApp Web',
          },
          {
            studentId: 'VM-PAT-2026-003',
            studentName: 'Rohan Sharma',
            phone: '9876543212',
            status: 'sent',
            time: '05:38:28 PM',
            details: 'Dispatched with scholarship booking link via WhatsApp Web',
          },
          {
            studentId: 'VM-PAT-2026-004',
            studentName: 'Priya Verma',
            phone: '9876543213',
            status: 'sent',
            time: '05:38:36 PM',
            details: 'Dispatched with scholarship booking link via WhatsApp Web',
          },
          {
            studentId: 'VM-PAT-2026-005',
            studentName: 'Vikram Singh',
            phone: '9876543214',
            status: 'sent',
            time: '05:38:44 PM',
            details: 'Dispatched with scholarship booking link via WhatsApp Web',
          },
          {
            studentId: 'VM-PAT-2026-006',
            studentName: 'Ananya Roy',
            phone: '9876543215',
            status: 'sent',
            time: '05:38:52 PM',
            details: 'Dispatched with scholarship booking link via WhatsApp Web',
          },
        ],
      },
    },
  ]);

  // Search & Filters for scheduled campaigns list
  const [schedulerSearchQuery, setSchedulerSearchQuery] = useState('');
  const [schedulerStatusFilter, setSchedulerStatusFilter] = useState<'ALL' | 'SCHEDULED' | 'RUNNING' | 'PAUSED' | 'COMPLETED'>('ALL');
  const [schedulerMilestoneFilter, setSchedulerMilestoneFilter] = useState<string>('ALL');

  // Toggle Campaign Pause/Resume
  const toggleCampaignStatus = (campaignId: string) => {
    setScheduledCampaigns((prev) =>
      prev.map((c) => {
        if (c.id === campaignId) {
          const nextStatus = c.status === 'PAUSED' ? 'SCHEDULED' : 'PAUSED';
          return { ...c, status: nextStatus };
        }
        return c;
      })
    );
  };

  // Quick Presets Loader
  const applyPresetCampaign = (presetType: 'fee' | 'docs' | 'prn' | 'hot' | 'jan' | 'none') => {
    setShowCreateSchedulerForm(true);
    if (presetType === 'none') {
      setSchedulerTitle('Custom Stage-Independent WhatsApp Broadcast');
      setSchedulerMilestone('NONE');
      setCrmNoneStageMode('picked_only');
      setSchedulerSelectedTags([]);
      setSchedulerMinScore(30);
      setSchedulerCadence(3);
      setSchedulerTemplateText(
        `Dear {student_name}, greetings from Vidya Marg! 🎓\n\n{personal_note}\n\nFeel free to reply to this message if you have any questions!`
      );
      setCsvFeedbackMessage('Loaded None of These mode: 0 auto-selected recipients. Pick CRM members or add ME.');
      setTimeout(() => setCsvFeedbackMessage(null), 3500);
    } else if (presetType === 'fee') {
      setSchedulerTitle('Semester Fee Due & 0% EMI Setup (Pre-approved)');
      setSchedulerMilestone('FEE_PENDING_0_EMI');
      setSchedulerSelectedTags(['#0-emi-interested', '#hot-lead']);
      setSchedulerMinScore(60);
      setSchedulerCadence(4);
      setSchedulerTemplateText(
        `Dear {student_name}, greetings from Vidya Marg! 🎓\n\nYour eligibility for {course} at {university} is approved.\n\nSemester Fee is ready: ₹{fee}\n💳 0% No-Cost EMI available (Starts at ₹3,800/mo)\n\nPayment Link: https://vidyamarg.com/pay/{student_id}\n\nReply to this message if you need paperless EMI approval support!`
      );
    } else if (presetType === 'docs') {
      setSchedulerTitle('Urgent Document Verification Check (10th/12th/Aadhaar)');
      setSchedulerMilestone('DOCS_VERIFICATION_PENDING');
      setSchedulerSelectedTags(['#doc-pending']);
      setSchedulerMinScore(50);
      setSchedulerCadence(5);
      setSchedulerTemplateText(
        `Namaste {student_name} ji! 🙏\n\nAapke {course} ({university}) admission ke liye marksheet verification pending hai:\n1. 10th & 12th Marksheet\n2. Aadhaar Card (Front/Back)\n\nAap directly is WhatsApp number par photo send kar sakte hain. Student ID: {student_id}.\n\nThank you,\nVidya Marg Verification Desk`
      );
    } else if (presetType === 'prn') {
      setSchedulerTitle('University PRN Generated: Official LMS Welcome');
      setSchedulerMilestone('PRN_ISSUED_ENROLLED');
      setSchedulerSelectedTags(['#jan-2026-intake']);
      setSchedulerMinScore(60);
      setSchedulerCadence(6);
      setSchedulerTemplateText(
        `Hearty Congratulations {student_name}! 🎓\n\nYour enrollment for {course} at {university} is confirmed with PRN generation.\n\nStudent Reference Code: {student_id}\nOrientation Webinar link & student LMS credentials will be delivered to this WhatsApp desk 24 hours prior.\n\nVidya Marg Academic Central`
      );
    } else if (presetType === 'hot') {
      setSchedulerTitle('Priority Merit Seat Confirmation (Closing Today)');
      setSchedulerMilestone('ELIGIBILITY_APPROVED');
      setSchedulerSelectedTags(['#hot-lead', '#scholarship-approved']);
      setSchedulerMinScore(75);
      setSchedulerCadence(4);
      setSchedulerTemplateText(
        `Hello {student_name}! ⚡\n\nNotice regarding {course} at {university}: Only 3 merit scholarship seats are remaining in this semester allocation.\n\nTotal Semester Fee: ₹{fee}\nYour verified Student Code: {student_id}\n\nPlease confirm if you would like me to lock this seat for you before 5:00 PM today.`
      );
    } else if (presetType === 'jan') {
      setSchedulerTitle('Jan 2026 Intake Deadline Notice');
      setSchedulerMilestone('ALL');
      setSchedulerSelectedTags(['#jan-2026-intake']);
      setSchedulerMinScore(55);
      setSchedulerCadence(5);
      setSchedulerTemplateText(
        `Dear {student_name}, greeting from Vidya Marg admissions! 🎓\n\nThis is a friendly reminder that registration for {course} at {university} (Jan 2026 Batch) closes this weekend.\n\nStudent Code: {student_id}\n\nLet me know if you wish to proceed or if you have any questions before registration window closes!`
      );
    }
  };

  // Helper to format templates with student specifics, custom personal notes, and custom variables
  const formatTemplateForLead = (
    templateStr: string,
    lead: Lead,
    personalNoteOverride?: string,
    customVarsOverride?: Record<string, string>
  ) => {
    const personalNote =
      personalNoteOverride !== undefined
        ? personalNoteOverride
        : schedulerStudentPersonalNotes[lead.id] ||
          schedulerStudentPersonalNotes[lead.studentId] ||
          '';

    const mergedVars: Record<string, string> = {
      ...(lead.customVariables || {}),
      ...(studentCustomVariables[lead.id] || {}),
      ...(studentCustomVariables[lead.studentId] || {}),
      ...(customVarsOverride || {}),
    };

    let formatted = templateStr
      .replace(/({student_name}|{{student_name}})/g, lead.studentName || 'Student')
      .replace(/({student_id}|{{student_id}})/g, lead.studentId || lead.id)
      .replace(/({course}|{{course}})/g, lead.interestedCourse || 'Degree Course')
      .replace(/({university}|{{university}})/g, lead.preferredUniversity || 'University')
      .replace(/({fee}|{{fee}})/g, (lead.totalFee || 0).toLocaleString('en-IN'))
      .replace(/({phone}|{{phone}})/g, lead.phone || '')
      .replace(/({counsellor_name}|{{counsellor_name}})/g, lead.assignedCounsellorName || currentUser.name)
      .replace(/({website}|{{website}})/g, 'https://vidyamarg.com')
      .replace(/({milestone}|{{milestone}})/g, getLeadMilestone(lead).replace(/_/g, ' '));

    // Replace defined custom variables
    customVariablesList.forEach((cVar) => {
      const val = mergedVars[cVar.key] || cVar.fallback || '';
      const r1 = new RegExp(`{${cVar.key}}`, 'g');
      const r2 = new RegExp(`{{${cVar.key}}}`, 'g');
      formatted = formatted.replace(r1, val).replace(r2, val);
    });

    // Replace arbitrary remaining custom variables
    Object.entries(mergedVars).forEach(([k, v]) => {
      const r1 = new RegExp(`{${k}}`, 'g');
      const r2 = new RegExp(`{{${k}}}`, 'g');
      formatted = formatted.replace(r1, v).replace(r2, v);
    });

    // Handle individual personal note / custom message insertion
    if (personalNote.trim()) {
      formatted = formatted.replace(
        /({personal_note}|{{personal_note}}|{custom_message}|{{custom_message}})/g,
        `\n\n📌 *Personal Note for you:*\n${personalNote.trim()}`
      );
    } else {
      // If no personal note for this student, gracefully clear the tag
      formatted = formatted
        .replace(/\n*({personal_note}|{{personal_note}}|{custom_message}|{{custom_message}})\n*/g, '\n')
        .trim();
    }

    return formatted;
  };

  // Compute matching students from CRM for the scheduler form
  const getMatchingLeadsForScheduler = (
    milestone: string,
    tags: string[],
    uni: string,
    crs: string,
    score: number
  ) => {
    // If milestone is NONE and mode is 'picked_only', user wants to only target handpicked CRM contacts
    if (milestone === 'NONE' && crmNoneStageMode === 'picked_only') {
      return [];
    }

    return filteredLeadsForUser.filter((l) => {
      // Milestone match - if NONE or ALL, do not filter by milestone (stage-independent)
      if (milestone !== 'ALL' && milestone !== 'NONE') {
        const leadMilestone = getLeadMilestone(l);
        if (leadMilestone !== milestone) return false;
      }

      // Tags match (if tags selected, lead must have at least one of the tags)
      if (tags.length > 0) {
        const leadTags = getLeadTags(l);
        const hasTag = tags.some((t) => leadTags.includes(t));
        if (!hasTag) return false;
      }

      // University match
      if (uni !== 'ALL' && l.preferredUniversity !== uni) return false;

      // Course match
      if (crs !== 'ALL' && !l.interestedCourse.toLowerCase().includes(crs.toLowerCase())) return false;

      // Min Score
      if (l.leadScore < score) return false;

      // Must have valid phone
      if (!l.phone || l.phone.trim().length < 10) return false;

      return true;
    });
  };

  const currentMatchedLeads = getMatchingLeadsForScheduler(
    schedulerMilestone,
    schedulerSelectedTags,
    schedulerUniversity,
    schedulerCourse,
    schedulerMinScore
  );

  // Combine unique candidates from CRM pipeline filters (only when on CRM tab or explicit opt-in), explicitly added CRM members, and direct/CSV lists
  const combinedRecipientsMap = new Map<string, Lead>();

  // Only auto-include filtered CRM leads if on CRM tab or if user explicitly opted in
  if (audienceSourceTab === 'crm' || includeCrmInBulkUpload) {
    currentMatchedLeads.forEach((l) => combinedRecipientsMap.set(l.id, l));
  }

  // Always include explicitly picked CRM members (from + Add Member modal)
  explicitAddedLeads.forEach((l) => combinedRecipientsMap.set(l.id, l));

  // Include manual / bulk direct numbers or CSV uploaded leads
  manualRecipientsList.forEach((l) => combinedRecipientsMap.set(l.id, l));

  const allCombinedCandidates = Array.from(combinedRecipientsMap.values());

  // Active target recipients (minus excluded)
  const allTargetRecipients = allCombinedCandidates.filter(
    (l) => !excludedRecipientIds[l.id] && !excludedRecipientIds[l.studentId]
  );

  // Excluded recipients
  const allExcludedRecipients = allCombinedCandidates.filter(
    (l) => Boolean(excludedRecipientIds[l.id] || excludedRecipientIds[l.studentId])
  );

  const currentUserCleanPhone = (currentUser.phone || currentUser.whatsappNumber || '9876543210').replace(/\D/g, '').slice(-10);
  const isMeInCampaign = allTargetRecipients.some(
    (r) => r.id === `me_${currentUser.id}` || r.phone === currentUserCleanPhone
  );

  // Handler: Remove / Exclude member from campaign
  const handleRemoveRecipientFromCampaign = (leadId: string, leadName?: string) => {
    setExcludedRecipientIds((prev) => ({ ...prev, [leadId]: true }));
    setManualRecipientsList((prev) => prev.filter((m) => m.id !== leadId));
    setCsvFeedbackMessage(`Removed ${leadName || 'recipient'} from this campaign.`);
    setTimeout(() => setCsvFeedbackMessage(null), 3000);
  };

  // Handler: Restore / Re-add member to campaign
  const handleRestoreRecipientToCampaign = (leadId: string, leadName?: string) => {
    setExcludedRecipientIds((prev) => {
      const next = { ...prev };
      delete next[leadId];
      return next;
    });
    setCsvFeedbackMessage(`Restored ${leadName || 'recipient'} to campaign.`);
    setTimeout(() => setCsvFeedbackMessage(null), 3000);
  };

  // Handler: Restore all excluded members
  const handleRestoreAllExcluded = () => {
    setExcludedRecipientIds({});
    setCsvFeedbackMessage('Restored all excluded members to campaign.');
    setTimeout(() => setCsvFeedbackMessage(null), 3000);
  };

  // Handler: Exclude all current recipients
  const handleExcludeAllRecipients = () => {
    const newExcl: Record<string, boolean> = {};
    allCombinedCandidates.forEach((l) => {
      newExcl[l.id] = true;
      if (l.studentId) newExcl[l.studentId] = true;
    });
    setExcludedRecipientIds(newExcl);
    setCsvFeedbackMessage(`Excluded all ${allCombinedCandidates.length} recipients. You can now add specific members.`);
    setTimeout(() => setCsvFeedbackMessage(null), 3000);
  };

  // Handler: Completely reset active recipients count to 0
  const handleClearAllRecipientsToZero = () => {
    setCrmNoneStageMode('picked_only');
    setExplicitAddedLeads([]);
    setManualRecipientsList([]);
    setIncludeCrmInBulkUpload(false);
    const newExcl: Record<string, boolean> = {};
    allCombinedCandidates.forEach((l) => {
      newExcl[l.id] = true;
      if (l.studentId) newExcl[l.studentId] = true;
    });
    setExcludedRecipientIds(newExcl);
    setCsvFeedbackMessage('Target recipients reset to 0. You can now add or upload only the contacts you want.');
    setTimeout(() => setCsvFeedbackMessage(null), 3500);
  };

  // Handler: Add ANY CRM lead explicitly to this campaign (regardless of stage)
  const handleAddCrmLeadToCampaign = (lead: Lead) => {
    setExcludedRecipientIds((prev) => {
      const next = { ...prev };
      delete next[lead.id];
      delete next[lead.studentId];
      return next;
    });
    if (!explicitAddedLeads.some((e) => e.id === lead.id)) {
      setExplicitAddedLeads((prev) => [lead, ...prev]);
    }
    setCsvFeedbackMessage(`✅ Added ${lead.studentName} (+91 ${lead.phone}) to campaign!`);
    setTimeout(() => setCsvFeedbackMessage(null), 3500);
  };

  // Handler: Add / Toggle ME (Logged-in User / Counsellor) as recipient
  const handleAddMeAsRecipient = () => {
    const meId = `me_${currentUser.id}`;
    const cleanPhone = (currentUser.phone || currentUser.whatsappNumber || '9876543210').replace(/\D/g, '').slice(-10);
    const isAlreadyIn = allTargetRecipients.some((r) => r.id === meId || r.phone === cleanPhone);

    if (isAlreadyIn) {
      handleRemoveRecipientFromCampaign(meId, `${currentUser.name} (ME)`);
      setCsvFeedbackMessage(`Removed ME (${currentUser.name}) from campaign recipients.`);
      setTimeout(() => setCsvFeedbackMessage(null), 3000);
      return;
    }

    setExcludedRecipientIds((prev) => {
      const next = { ...prev };
      delete next[meId];
      return next;
    });

    const meLead: Lead = {
      id: meId,
      studentId: `ME-${currentUser.role === 'SUPER_ADMIN' ? 'ADMIN' : 'COUNS'}`,
      studentName: `${currentUser.name} (ME)`,
      phone: cleanPhone,
      whatsapp: cleanPhone,
      email: currentUser.email,
      city: 'Head Office',
      district: 'Patna',
      state: 'Bihar',
      interestedCourse: currentUser.assignedCourseTypes?.[0] || 'Online MBA',
      preferredUniversity: 'Amity University Online',
      totalFee: 50000,
      stage: 'QUALIFIED',
      leadScore: 99,
      scoreCategory: '🔥 HOT',
      source: 'Manual',
      assignedCounsellorId: currentUser.id,
      assignedCounsellorName: currentUser.name,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      mode: 'Online',
      qualification: 'Graduation',
      passingYear: '2024',
      budget: 'Flexible',
      expectedCommission: 0,
      notes: [`Added logged-in user as personal test recipient`],
      activities: [],
      callLogs: [],
      whatsappHistory: [],
      emails: [],
      documents: [],
      payments: [],
      tags: ['#self-test', '#counsellor-me'],
      isManualOrImported: true,
    };

    setExplicitAddedLeads((prev) => [meLead, ...prev.filter((l) => l.id !== meId)]);
    setCsvFeedbackMessage(`✅ Added ME (${currentUser.name} - +91 ${cleanPhone}) to campaign!`);
    setTimeout(() => setCsvFeedbackMessage(null), 3500);
  };

  // Handler: Add direct recipient from Add Member Modal
  const handleAddDirectMemberFromModal = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPhone = modalDirectPhone.replace(/\D/g, '').slice(-10);
    if (cleanPhone.length !== 10) {
      alert('Please enter a valid 10-digit mobile number.');
      return;
    }
    const newLead: Lead = {
      id: `manual_recipient_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      studentId: `DIR-${Date.now().toString().slice(-6)}`,
      studentName: modalDirectName.trim() || `Direct Contact ${manualRecipientsList.length + 1}`,
      phone: cleanPhone,
      whatsapp: cleanPhone,
      email: `${cleanPhone}@direct.vidyamarg.com`,
      city: 'India',
      district: 'India',
      state: 'India',
      interestedCourse: modalDirectCourse,
      preferredUniversity: modalDirectUniversity,
      totalFee: 45000,
      stage: 'NEW',
      leadScore: 70,
      scoreCategory: '🟡 WARM',
      source: 'Manual',
      assignedCounsellorId: currentUser.id,
      assignedCounsellorName: currentUser.name,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      mode: 'Online',
      qualification: '12th / Graduation',
      passingYear: '2024',
      budget: 'Flexible',
      expectedCommission: 4500,
      notes: modalDirectNote ? [`Note: ${modalDirectNote}`] : ['Direct manual member addition'],
      activities: [],
      callLogs: [],
      whatsappHistory: [],
      emails: [],
      documents: [],
      payments: [],
      tags: ['#direct-contact'],
      isManualOrImported: true,
    };

    setManualRecipientsList((prev) => [newLead, ...prev]);
    if (modalDirectNote.trim()) {
      handleSetStudentPersonalNote(newLead.id, modalDirectNote.trim());
    }
    setModalDirectName('');
    setModalDirectPhone('');
    setModalDirectNote('');
    setCsvFeedbackMessage(`✅ Added direct recipient ${newLead.studentName} (+91 ${newLead.phone})`);
    setTimeout(() => setCsvFeedbackMessage(null), 3500);
  };

  // Candidates displayed in Add Member Modal from CRM
  const crmCandidatesInModal = filteredLeadsForUser.filter((l) => {
    if (addMemberStageFilter !== 'ALL' && l.stage !== addMemberStageFilter) return false;
    if (addMemberUniversityFilter !== 'ALL' && l.preferredUniversity !== addMemberUniversityFilter) return false;
    if (addMemberSearch.trim()) {
      const q = addMemberSearch.toLowerCase();
      const matchName = l.studentName.toLowerCase().includes(q);
      const matchPhone = l.phone.includes(q);
      const matchId = Boolean(l.studentId && l.studentId.toLowerCase().includes(q));
      const matchCrs = l.interestedCourse.toLowerCase().includes(q);
      const matchUni = Boolean(l.preferredUniversity && l.preferredUniversity.toLowerCase().includes(q));
      if (!matchName && !matchPhone && !matchId && !matchCrs && !matchUni) return false;
    }
    return true;
  });

  // Handler: Bulk add all matching CRM leads in modal
  const handleBulkAddMatchingCrmLeads = () => {
    let addedCount = 0;
    crmCandidatesInModal.forEach((lead) => {
      const isAlreadyIncluded = allTargetRecipients.some(
        (r) => r.id === lead.id || r.studentId === lead.studentId
      );
      if (!isAlreadyIncluded) {
        handleAddCrmLeadToCampaign(lead);
        addedCount++;
      }
    });
    setCsvFeedbackMessage(`Added ${addedCount} CRM members to campaign!`);
    setTimeout(() => setCsvFeedbackMessage(null), 3500);
  };

  const filteredScheduledCampaigns = scheduledCampaigns.filter((c: ScheduledCampaign) => {
    if (schedulerStatusFilter !== 'ALL' && c.status !== schedulerStatusFilter) return false;
    if (schedulerMilestoneFilter !== 'ALL' && c.targetMilestone !== schedulerMilestoneFilter) return false;
    if (schedulerSearchQuery.trim()) {
      const q = schedulerSearchQuery.toLowerCase();
      const matchTitle = c.title.toLowerCase().includes(q);
      const matchText = c.templateText.toLowerCase().includes(q);
      const matchTag = c.targetTags.some((t: string) => t.toLowerCase().includes(q));
      if (!matchTitle && !matchText && !matchTag) return false;
    }
    return true;
  });

  // Toggle a tag in scheduler form
  const toggleSchedulerTag = (tag: string) => {
    if (schedulerSelectedTags.includes(tag)) {
      setSchedulerSelectedTags(schedulerSelectedTags.filter((t) => t !== tag));
    } else {
      setSchedulerSelectedTags([...schedulerSelectedTags, tag]);
    }
  };

  // Helper to insert a variable tag into scheduler template
  const handleInsertVariable = (varTag: string) => {
    setSchedulerTemplateText((prev) => {
      const needsSpace = prev.length > 0 && !prev.endsWith(' ') && !prev.endsWith('\n');
      return `${prev}${needsSpace ? ' ' : ''}${varTag}`;
    });
  };

  // Helper to create a new custom variable
  const handleCreateCustomVariable = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanKey = newVarKey.trim().toLowerCase().replace(/[^a-z0-9_]/g, '_');
    if (!cleanKey) return;

    if (!customVariablesList.some((v) => v.key === cleanKey)) {
      setCustomVariablesList((prev) => [
        ...prev,
        {
          key: cleanKey,
          label: newVarLabel.trim() || cleanKey.replace(/_/g, ' '),
          fallback: newVarFallback.trim(),
        },
      ]);
    }

    handleInsertVariable(`{${cleanKey}}`);
    setNewVarKey('');
    setNewVarLabel('');
    setNewVarFallback('');
    setShowAddVarModal(false);
  };

  // Helper to insert WhatsApp markdown formatting
  const handleInsertFormatting = (prefix: string, suffix: string) => {
    setSchedulerTemplateText((prev) => `${prev} ${prefix}text${suffix}`);
  };

  // Helper to insert emoji
  const handleInsertEmoji = (emoji: string) => {
    setSchedulerTemplateText((prev) => `${prev}${emoji}`);
  };

  // Quick Add Single Manual Phone Number
  const handleQuickAddSingleNumber = (e: React.FormEvent) => {
    e.preventDefault();
    const digits = singleManualPhone.replace(/\D/g, '');
    let cleanPhone = digits;
    if (digits.length === 12 && digits.startsWith('91')) cleanPhone = digits.slice(2);
    else if (digits.length === 11 && digits.startsWith('0')) cleanPhone = digits.slice(1);
    else if (digits.length >= 10) cleanPhone = digits.slice(-10);

    if (cleanPhone.length !== 10) {
      setCsvFeedbackMessage('⚠️ Please enter a valid 10-digit mobile number.');
      setTimeout(() => setCsvFeedbackMessage(null), 3000);
      return;
    }

    const leadId = `lead-manual-${Date.now()}`;
    const newLead: Lead = {
      id: leadId,
      studentId: `VM-MAN${String(manualRecipientsList.length + 1).padStart(4, '0')}`,
      studentName: singleManualName.trim() || `Direct Contact ${manualRecipientsList.length + 1}`,
      phone: cleanPhone,
      whatsapp: cleanPhone,
      email: `${cleanPhone}@direct.vidyamarg.com`,
      city: 'India',
      district: 'India',
      state: 'India',
      interestedCourse: singleManualCourse || 'Online Degree',
      preferredUniversity: singleManualUniversity || 'Partner University',
      totalFee: 48000,
      stage: 'NEW',
      leadScore: 70,
      scoreCategory: '🟡 WARM',
      source: 'Manual',
      assignedCounsellorId: currentUser.id,
      assignedCounsellorName: currentUser.name,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      mode: 'Online',
      qualification: '12th / Graduation',
      passingYear: '2024',
      budget: 'Flexible',
      expectedCommission: 4800,
      notes: [singleManualNote ? `Note: ${singleManualNote}` : 'Direct single phone addition'],
      activities: [],
      callLogs: [],
      whatsappHistory: [],
      emails: [],
      documents: [],
      payments: [],
      tags: ['#direct-phone-number'],
      isManualOrImported: true,
    };

    if (singleManualNote.trim()) {
      setSchedulerStudentPersonalNotes((prev) => ({ ...prev, [leadId]: singleManualNote.trim() }));
    }

    setManualRecipientsList((prev) => [newLead, ...prev]);
    setSingleManualName('');
    setSingleManualPhone('');
    setSingleManualNote('');
    setCsvFeedbackMessage(`✅ Added +91 ${cleanPhone} to campaign recipients!`);
    setTimeout(() => setCsvFeedbackMessage(null), 3500);
  };

  // Bulk Numbers Paste Handler
  const handleBulkPasteNumbers = () => {
    if (!bulkPasteNumbersText.trim()) return;

    const entries = bulkPasteNumbersText
      .split(/[\n;]+/)
      .map((e) => e.trim())
      .filter(Boolean);

    const newLeads: Lead[] = [];
    const seen = new Set(manualRecipientsList.map((m) => m.phone));

    entries.forEach((entry, idx) => {
      const parts = entry.split(/[,\-|]+/).map((p) => p.trim());
      let phoneCandidate = '';
      let nameCandidate = '';
      let courseCandidate = bulkPasteDefaultCourse || 'Online Degree';

      for (const part of parts) {
        const dig = part.replace(/\D/g, '');
        if (dig.length >= 10 && !phoneCandidate) {
          phoneCandidate = dig;
        } else if (!nameCandidate && isNaN(Number(part))) {
          nameCandidate = part;
        } else if (isNaN(Number(part)) && part.length > 2) {
          courseCandidate = part;
        }
      }

      if (!phoneCandidate) return;

      let cleanPhone = phoneCandidate;
      if (cleanPhone.length === 12 && cleanPhone.startsWith('91')) {
        cleanPhone = cleanPhone.slice(2);
      } else if (cleanPhone.length === 11 && cleanPhone.startsWith('0')) {
        cleanPhone = cleanPhone.slice(1);
      } else if (cleanPhone.length >= 10) {
        cleanPhone = cleanPhone.slice(-10);
      }

      if (cleanPhone.length !== 10) return;
      if (seen.has(cleanPhone)) return;
      seen.add(cleanPhone);

      const leadId = `lead-bulk-${Date.now()}-${idx}`;
      newLeads.push({
        id: leadId,
        studentId: `VM-NUM${String(manualRecipientsList.length + newLeads.length + 1).padStart(4, '0')}`,
        studentName: nameCandidate || `Direct Contact ${manualRecipientsList.length + newLeads.length + 1}`,
        phone: cleanPhone,
        whatsapp: cleanPhone,
        email: `${cleanPhone}@direct.vidyamarg.com`,
        city: 'India',
        district: 'India',
        state: 'India',
        interestedCourse: courseCandidate,
        preferredUniversity: 'Partner University',
        totalFee: 45000,
        stage: 'NEW',
        leadScore: 65,
        scoreCategory: '🟡 WARM',
        source: 'Manual',
        assignedCounsellorId: currentUser.id,
        assignedCounsellorName: currentUser.name,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        mode: 'Online',
        qualification: 'Graduation / 12th',
        passingYear: '2024',
        budget: 'Flexible',
        expectedCommission: 4500,
        notes: ['Added via Bulk Numbers Paste'],
        activities: [],
        callLogs: [],
        whatsappHistory: [],
        emails: [],
        documents: [],
        payments: [],
        tags: ['#direct-phone-number'],
        isManualOrImported: true,
      });
    });

    if (newLeads.length > 0) {
      setManualRecipientsList((prev) => [...prev, ...newLeads]);
      setBulkPasteNumbersText('');
      setCsvFeedbackMessage(`✅ Successfully added ${newLeads.length} valid phone numbers!`);
      setTimeout(() => setCsvFeedbackMessage(null), 4000);
    } else {
      setCsvFeedbackMessage('⚠️ No valid 10-digit mobile numbers found in the pasted text.');
      setTimeout(() => setCsvFeedbackMessage(null), 4000);
    }
  };

  // CSV File Upload & Parsing Handler
  const handleCsvFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = (event.target?.result as string) || '';
      const lines = text
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);

      if (lines.length === 0) {
        setCsvFeedbackMessage('Uploaded file is empty.');
        return;
      }

      let delimiter = ',';
      if (lines[0].includes('\t')) delimiter = '\t';
      else if (lines[0].includes(';')) delimiter = ';';

      const headerParts = lines[0]
        .split(delimiter)
        .map((h) => h.trim().toLowerCase().replace(/^["']|["']$/g, ''));

      const hasPhoneHeader = headerParts.some((h) =>
        ['phone', 'mobile', 'contact', 'number', 'whatsapp', 'mob', 'cell'].includes(h)
      );

      let dataRows = lines;
      let phoneColIdx = -1;
      let nameColIdx = -1;
      let courseColIdx = -1;
      let uniColIdx = -1;
      let feeColIdx = -1;
      let noteColIdx = -1;
      const customVarColIndices: { key: string; idx: number }[] = [];

      if (hasPhoneHeader) {
        dataRows = lines.slice(1);
        headerParts.forEach((h, idx) => {
          if (['phone', 'mobile', 'contact', 'number', 'whatsapp', 'mob', 'cell'].includes(h)) {
            phoneColIdx = idx;
          } else if (['name', 'student_name', 'student', 'candidate', 'fullname'].includes(h)) {
            nameColIdx = idx;
          } else if (['course', 'program', 'degree', 'stream'].includes(h)) {
            courseColIdx = idx;
          } else if (['university', 'college', 'institute', 'uni'].includes(h)) {
            uniColIdx = idx;
          } else if (['fee', 'fees', 'amount'].includes(h)) {
            feeColIdx = idx;
          } else if (['note', 'notes', 'personal_note', 'remark'].includes(h)) {
            noteColIdx = idx;
          } else if (h.length > 1) {
            customVarColIndices.push({ key: h.replace(/\s+/g, '_'), idx });
          }
        });
      } else {
        phoneColIdx = 0;
        nameColIdx = 1;
      }

      const seenPhones = new Set<string>();
      const validLeads: Lead[] = [];
      let invalidCount = 0;
      let duplicateCount = 0;

      dataRows.forEach((line, rIdx) => {
        const cols = line.split(delimiter).map((c) => c.trim().replace(/^["']|["']$/g, ''));
        if (cols.length === 0 || !cols.some(Boolean)) return;

        let rawPhone = '';
        if (phoneColIdx >= 0 && cols[phoneColIdx]) {
          rawPhone = cols[phoneColIdx];
        } else {
          const found = cols.find((c) => c.replace(/\D/g, '').length >= 10);
          rawPhone = found || '';
        }

        const digits = rawPhone.replace(/\D/g, '');
        let cleanPhone = '';
        if (digits.length === 12 && digits.startsWith('91')) {
          cleanPhone = digits.slice(2);
        } else if (digits.length === 11 && digits.startsWith('0')) {
          cleanPhone = digits.slice(1);
        } else if (digits.length >= 10) {
          cleanPhone = digits.slice(-10);
        }

        if (!cleanPhone || cleanPhone.length !== 10) {
          invalidCount++;
          return;
        }

        if (seenPhones.has(cleanPhone)) {
          duplicateCount++;
          return;
        }
        seenPhones.add(cleanPhone);

        const name = nameColIdx >= 0 && cols[nameColIdx] ? cols[nameColIdx] : `Applicant ${validLeads.length + 1}`;
        const course = courseColIdx >= 0 && cols[courseColIdx] ? cols[courseColIdx] : 'Online Degree';
        const university = uniColIdx >= 0 && cols[uniColIdx] ? cols[uniColIdx] : 'Partner University';
        const fee = feeColIdx >= 0 && cols[feeColIdx] ? parseInt(cols[feeColIdx].replace(/\D/g, ''), 10) || 45000 : 45000;
        const note = noteColIdx >= 0 && cols[noteColIdx] ? cols[noteColIdx] : '';

        const customVars: Record<string, string> = {};
        customVarColIndices.forEach(({ key, idx }) => {
          if (cols[idx]) customVars[key] = cols[idx];
        });

        const leadId = `lead-csv-${Date.now()}-${rIdx}`;
        const newLead: Lead = {
          id: leadId,
          studentId: `VM-CSV${String(validLeads.length + 1).padStart(4, '0')}`,
          studentName: name,
          phone: cleanPhone,
          whatsapp: cleanPhone,
          email: `${cleanPhone}@applicant.vidyamarg.com`,
          city: 'India',
          district: 'India',
          state: 'India',
          interestedCourse: course,
          preferredUniversity: university,
          totalFee: fee,
          stage: 'NEW',
          leadScore: 65,
          scoreCategory: '🟡 WARM',
          source: 'Manual',
          assignedCounsellorId: currentUser.id,
          assignedCounsellorName: currentUser.name,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          mode: 'Online',
          qualification: 'Graduation / 12th',
          passingYear: '2024',
          budget: 'Flexible',
          expectedCommission: 4500,
          notes: [note ? `CSV Note: ${note}` : `Imported from CSV ${file.name}`],
          activities: [],
          callLogs: [],
          whatsappHistory: [],
          emails: [],
          documents: [],
          payments: [],
          tags: ['#csv-imported'],
          isManualOrImported: true,
          customVariables: customVars,
        };

        if (note) {
          schedulerStudentPersonalNotes[leadId] = note;
        }
        if (Object.keys(customVars).length > 0) {
          studentCustomVariables[leadId] = customVars;
        }

        validLeads.push(newLead);
      });

      setCsvImportPreview({
        fileName: file.name,
        totalParsed: lines.length,
        validRows: validLeads,
        invalidCount,
        duplicateCount,
      });
      setShowCsvModal(true);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // Open Individual Person Message Personalization Modal
  const handleOpenEditPersonMessage = (lead: Lead) => {
    setEditingPersonMessageLead(lead);
    const existingOverride = schedulerStudentOverrides[lead.id] || schedulerStudentOverrides[lead.studentId];
    if (existingOverride) {
      setEditingPersonCustomText(existingOverride);
      setUseCustomOverrideForPerson(true);
    } else {
      setEditingPersonCustomText(formatTemplateForLead(schedulerTemplateText, lead));
      setUseCustomOverrideForPerson(false);
    }
    setEditingPersonPersonalNote(
      schedulerStudentPersonalNotes[lead.id] || schedulerStudentPersonalNotes[lead.studentId] || ''
    );
    setEditingPersonCustomVars({
      ...(studentCustomVariables[lead.id] || studentCustomVariables[lead.studentId] || {}),
    });
  };

  // Save Individual Person Message Modal
  const handleSavePersonMessageModal = () => {
    if (!editingPersonMessageLead) return;
    const leadId = editingPersonMessageLead.id;

    if (useCustomOverrideForPerson && editingPersonCustomText.trim()) {
      setSchedulerStudentOverrides((prev) => ({
        ...prev,
        [leadId]: editingPersonCustomText.trim(),
      }));
    } else {
      setSchedulerStudentOverrides((prev) => {
        const next = { ...prev };
        delete next[leadId];
        delete next[editingPersonMessageLead.studentId];
        return next;
      });
    }

    if (editingPersonPersonalNote.trim()) {
      setSchedulerStudentPersonalNotes((prev) => ({
        ...prev,
        [leadId]: editingPersonPersonalNote.trim(),
      }));
    } else {
      setSchedulerStudentPersonalNotes((prev) => {
        const next = { ...prev };
        delete next[leadId];
        delete next[editingPersonMessageLead.studentId];
        return next;
      });
    }

    if (Object.keys(editingPersonCustomVars).length > 0) {
      setStudentCustomVariables((prev) => ({
        ...prev,
        [leadId]: { ...editingPersonCustomVars },
      }));
    }

    setEditingPersonMessageLead(null);
  };

  // Reset Individual Person Message back to Global Template
  const handleResetPersonMessageToTemplate = () => {
    if (!editingPersonMessageLead) return;
    setUseCustomOverrideForPerson(false);
    setEditingPersonCustomText(formatTemplateForLead(schedulerTemplateText, editingPersonMessageLead));
  };

  // Set or clear personal note for a student
  const handleSetStudentPersonalNote = (leadId: string, noteText: string) => {
    setSchedulerStudentPersonalNotes((prev) => {
      if (!noteText.trim()) {
        const next = { ...prev };
        delete next[leadId];
        return next;
      }
      return { ...prev, [leadId]: noteText };
    });
  };

  // Append preset snippet to student's personal note
  const handleAppendSnippetToStudentNote = (leadId: string, snippet: string) => {
    setSchedulerStudentPersonalNotes((prev) => {
      const existing = prev[leadId] || '';
      const updated = existing ? `${existing} ${snippet}` : snippet;
      return { ...prev, [leadId]: updated };
    });
  };

  // Create a new Scheduled Campaign
  const handleSaveScheduledCampaign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!schedulerTitle.trim()) return;

    const newCamp: ScheduledCampaign = {
      id: `camp-${Date.now()}`,
      title: schedulerTitle.trim(),
      targetMilestone: schedulerMilestone,
      targetTags: [...schedulerSelectedTags],
      targetUniversity: schedulerUniversity,
      targetCourse: schedulerCourse,
      minLeadScore: schedulerMinScore,
      scheduledDate: schedulerDate,
      scheduledTime: schedulerTime,
      cadenceSeconds: schedulerCadence,
      templateText: schedulerTemplateText,
      attachments: [...schedulerAttachments],
      studentPersonalNotes: { ...schedulerStudentPersonalNotes },
      studentCustomOverrides: { ...schedulerStudentOverrides },
      customVariablesList: [...customVariablesList],
      studentCustomVariables: { ...studentCustomVariables },
      manualRecipients: [...manualRecipientsList, ...explicitAddedLeads],
      excludedRecipientIds: Object.keys(excludedRecipientIds),
      autoAdvanceStage: schedulerAutoAdvance,
      nextStage: 'FEE_PENDING',
      status: 'SCHEDULED',
      createdAt: 'Just now',
      recipientCount: allTargetRecipients.length,
    };

    setScheduledCampaigns([newCamp, ...scheduledCampaigns]);
    setShowCreateSchedulerForm(false);
  };

  // Launch a scheduled campaign immediately into the Auto-Work Engine
  const handleLaunchCampaignNow = (camp: ScheduledCampaign) => {
    const matched = getMatchingLeadsForScheduler(
      camp.targetMilestone,
      camp.targetTags,
      camp.targetUniversity,
      camp.targetCourse,
      camp.minLeadScore
    );

    const excludedSet = new Set(camp.excludedRecipientIds || []);
    const combinedMap = new Map<string, Lead>();
    matched.forEach((l) => combinedMap.set(l.id, l));
    (camp.manualRecipients || []).forEach((l) => combinedMap.set(l.id, l));

    const allLeads = Array.from(combinedMap.values()).filter(
      (l) => !excludedSet.has(l.id) && !excludedSet.has(l.studentId)
    );

    const queueItems = allLeads.map((l) => ({
      lead: l,
      formattedText:
        camp.studentCustomOverrides?.[l.id] ||
        camp.studentCustomOverrides?.[l.studentId] ||
        formatTemplateForLead(
          camp.templateText,
          l,
          camp.studentPersonalNotes?.[l.id] || camp.studentPersonalNotes?.[l.studentId],
          camp.studentCustomVariables?.[l.id] || camp.studentCustomVariables?.[l.studentId]
        ),
      status: 'pending' as const,
    }));

    setExecutingQueue(queueItems);
    setCurrentQueueIndex(0);
    setAutoWorkDelaySeconds(camp.cadenceSeconds || 4);
    setCountdownRemaining(camp.cadenceSeconds || 4);
    setIsAutoWorking(false);
    setViewMode('runner');
    setActiveCampaignBeingRun(camp);

    // Update campaign status
    setScheduledCampaigns(
      scheduledCampaigns.map((c) => (c.id === camp.id ? { ...c, status: 'RUNNING' } : c))
    );

    setAuditLogs([
      {
        id: `audit-${Date.now()}`,
        text: `Launched Scheduled Campaign "${camp.title}". Populated ${queueItems.length} student recipients with ${camp.attachments?.length || 0} attachments.`,
        time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        type: 'info',
      },
    ]);
  };

  // Build the live execution queue based on active visual workflow
  const handlePrepareRun = () => {
    const triggerNode = workflowNodes.find((n) => n.type === 'trigger');
    const conditionNode = workflowNodes.find((n) => n.type === 'condition');
    const delayNode = workflowNodes.find((n) => n.type === 'delay');
    const actionNode = workflowNodes.find((n) => n.type === 'action');

    const targetStage = triggerNode?.config.targetStage || 'FEE_PENDING';
    const minScore = conditionNode?.config.minScore || 0;
    const templateText = actionNode?.config.templateText || '';
    const delaySec = delayNode?.config.delaySeconds || 4;

    setAutoWorkDelaySeconds(delaySec);
    setCountdownRemaining(delaySec);

    // Match leads from CRM
    const matchedLeads = filteredLeadsForUser.filter((l) => {
      const stageMatch = targetStage === 'ALL' || l.stage === targetStage;
      const scoreMatch = l.leadScore >= minScore;
      const hasPhone = l.phone && l.phone.trim().length >= 10;
      return stageMatch && scoreMatch && hasPhone;
    });

    const queueItems = matchedLeads.map((l) => ({
      lead: l,
      formattedText: formatTemplateForLead(templateText, l),
      status: 'pending' as const,
    }));

    setExecutingQueue(queueItems);
    setCurrentQueueIndex(0);
    setIsAutoWorking(false);
    setViewMode('runner');
    setActiveCampaignBeingRun(null);

    setAuditLogs([
      {
        id: `audit-${Date.now()}`,
        text: `Queue generated: ${queueItems.length} student leads match criteria [Stage: ${targetStage}, Score >= ${minScore}].`,
        time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        type: 'info',
      },
    ]);
  };

  // Finalize execution report and mark campaign completed
  const finalizeCampaignReport = (finalQueue: typeof executingQueue) => {
    const sentItems = finalQueue.filter((q) => q.status === 'sent');
    const skippedItems = finalQueue.filter((q) => q.status === 'skipped');
    const total = finalQueue.length;
    const successRate = total > 0 ? Math.round((sentItems.length / total) * 100) : 0;

    const reportLogs = finalQueue.map((item) => ({
      studentId: item.lead.studentId,
      studentName: item.lead.studentName,
      phone: item.lead.whatsapp || item.lead.phone,
      status: item.status === 'sent' ? ('sent' as const) : ('skipped' as const),
      time: item.sentAt || new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
      details:
        item.status === 'sent'
          ? `Dispatched via WhatsApp Web to ${item.lead.studentName} for ${item.lead.interestedCourse}`
          : 'Skipped by operator',
    }));

    const report: CampaignExecutionReport = {
      completedAt: new Date().toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
      totalRecipients: total,
      sentCount: sentItems.length,
      skippedCount: skippedItems.length,
      failedCount: 0,
      deliverySuccessRate: successRate,
      logs: reportLogs,
    };

    if (activeCampaignBeingRun) {
      setScheduledCampaigns((prev) =>
        prev.map((c) =>
          c.id === activeCampaignBeingRun.id
            ? { ...c, status: 'COMPLETED', executionReport: report }
            : c
        )
      );
      setCompletedCampaignReport({
        campaignTitle: activeCampaignBeingRun.title,
        targetMilestone: activeCampaignBeingRun.targetMilestone,
        report,
      });
    } else {
      setCompletedCampaignReport({
        campaignTitle: workflowTitle,
        targetMilestone: 'Visual Auto-Work Flow',
        report,
      });
    }
  };

  // Launch WhatsApp Web for single queue item and record
  const handleDispatchQueueItem = (index: number) => {
    const item = executingQueue[index];
    if (!item) return;

    const phone = item.lead.whatsapp || item.lead.phone;
    const digits = phone.replace(/\D/g, '');
    const cleanPhone = digits.length === 10 ? `91${digits}` : digits;

    const encodedText = encodeURIComponent(item.formattedText);
    const waUrl = `https://web.whatsapp.com/send?phone=${cleanPhone}&text=${encodedText}`;

    try {
      window.open(waUrl, '_blank');
    } catch {
      // safe fallback
    }

    sendWhatsAppMessage(item.lead.id, item.formattedText, 'counsellor');

    const actionNode = workflowNodes.find((n) => n.type === 'action');
    if (actionNode?.config.autoAdvanceStage && actionNode?.config.nextStage) {
      moveLeadStage(item.lead.id, actionNode.config.nextStage);
    }

    const updated = [...executingQueue];
    updated[index].status = 'sent';
    updated[index].sentAt = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setExecutingQueue(updated);

    setAuditLogs((prev) => [
      {
        id: `audit-${Date.now()}`,
        text: `Dispatched WhatsApp reminder to ${item.lead.studentName} (${cleanPhone}) for ${item.lead.interestedCourse}. CRM log saved.`,
        time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        type: 'success',
      },
      ...prev.slice(0, 49),
    ]);

    if (index + 1 < executingQueue.length) {
      setCurrentQueueIndex(index + 1);
      setCountdownRemaining(autoWorkDelaySeconds);
    } else {
      setIsAutoWorking(false);
      setAuditLogs((prev) => [
        {
          id: `audit-finish-${Date.now()}`,
          text: `🎉 Auto-Work Completed! All ${executingQueue.length} student reminders processed successfully. Report generated.`,
          time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
          type: 'info',
        },
        ...prev,
      ]);
      finalizeCampaignReport(updated);
    }
  };

  // Skip queue item
  const handleSkipQueueItem = (index: number) => {
    const item = executingQueue[index];
    const updated = [...executingQueue];
    updated[index].status = 'skipped';
    setExecutingQueue(updated);

    if (item) {
      setAuditLogs((prev) => [
        {
          id: `audit-${Date.now()}`,
          text: `Skipped ${item.lead.studentName} (${item.lead.studentId}). Moving to next student.`,
          time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
          type: 'skip',
        },
        ...prev,
      ]);
    }

    if (index + 1 < executingQueue.length) {
      setCurrentQueueIndex(index + 1);
      setCountdownRemaining(autoWorkDelaySeconds);
    } else {
      setIsAutoWorking(false);
      finalizeCampaignReport(updated);
    }
  };

  // Autonomous Auto-Work Interval Loop
  useEffect(() => {
    if (!isAutoWorking || viewMode !== 'runner') return;

    const currentItem = executingQueue[currentQueueIndex];
    if (!currentItem || currentItem.status !== 'pending') {
      const nextPendingIdx = executingQueue.findIndex((q, i) => i >= currentQueueIndex && q.status === 'pending');
      if (nextPendingIdx !== -1) {
        setCurrentQueueIndex(nextPendingIdx);
        setCountdownRemaining(autoWorkDelaySeconds);
      } else {
        setIsAutoWorking(false);
        return;
      }
    }

    const timer = setInterval(() => {
      setCountdownRemaining((prev) => {
        if (prev <= 1) {
          handleDispatchQueueItem(currentQueueIndex);
          return autoWorkDelaySeconds;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isAutoWorking, currentQueueIndex, executingQueue, autoWorkDelaySeconds, viewMode]);

  // Drag and Drop canvas handlers
  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDraggedNodeIndex(index);
    e.dataTransfer.setData('text/plain', `reorder:${index}`);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, targetIndex: number) => {
    e.preventDefault();
    const data = e.dataTransfer.getData('text/plain');

    if (data.startsWith('palette:')) {
      const blockIndex = parseInt(data.replace('palette:', ''), 10);
      const block = PALETTE_BLOCKS[blockIndex];
      if (block) {
        const id = `node-${block.type}-${Date.now()}`;
        const newNode: WorkflowNode = {
          id,
          type: block.type,
          title: block.title,
          subtitle: block.subtitle,
          iconType: block.iconType,
          config: { ...block.defaultConfig },
        };
        const newNodes = [...workflowNodes];
        newNodes.splice(targetIndex + 1, 0, newNode);
        setWorkflowNodes(newNodes);
        setSelectedNodeId(id);
      }
      return;
    }

    if (draggedNodeIndex === null || draggedNodeIndex === targetIndex) return;

    const newNodes = [...workflowNodes];
    const [moved] = newNodes.splice(draggedNodeIndex, 1);
    newNodes.splice(targetIndex, 0, moved);
    setWorkflowNodes(newNodes);
    setDraggedNodeIndex(null);
  };

  const handlePaletteDragStart = (e: React.DragEvent, blockIdx: number) => {
    e.dataTransfer.setData('text/plain', `palette:${blockIdx}`);
  };

  const handleAddPaletteBlock = (block: PaletteBlock) => {
    const id = `node-${block.type}-${Date.now()}`;
    const newNode: WorkflowNode = {
      id,
      type: block.type,
      title: block.title,
      subtitle: block.subtitle,
      iconType: block.iconType,
      config: { ...block.defaultConfig },
    };
    setWorkflowNodes([...workflowNodes, newNode]);
    setSelectedNodeId(id);
  };

  const handleDeleteNode = (id: string) => {
    if (workflowNodes.length <= 1) return;
    const remaining = workflowNodes.filter((n) => n.id !== id);
    setWorkflowNodes(remaining);
    if (selectedNodeId === id) {
      setSelectedNodeId(remaining[0]?.id || '');
    }
  };

  const selectedNode = workflowNodes.find((n) => n.id === selectedNodeId);

  return (
    <div className="space-y-5 pb-12 max-w-7xl mx-auto">
      {/* Top Banner */}
      <div className="bg-[var(--vm-surface)] p-5 sm:p-6 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-[var(--vm-surface)] text-white flex items-center justify-center font-bold shadow-md shadow-zinc-200 dark:shadow-black/40">
              <Bot className="w-4 h-4 fill-current" />
            </div>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 font-bold border border-zinc-200 dark:border-zinc-800">
              Automation & Milestone Broadcast Center
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-zinc-900 dark:text-zinc-50 tracking-tight mt-1.5 flex items-center gap-2 flex-wrap">
            <span>Visual Automation & Bulk Message Scheduler</span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 font-mono font-bold border border-zinc-200 dark:border-zinc-800">
              Non-API Anti-Ban
            </span>
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 max-w-3xl leading-relaxed">
            Drag & drop blocks to create workflow logic, or schedule targeted cohort broadcasts based on <strong>student tags</strong> (#hot-lead, #0-emi-interested) and <strong>enrollment milestones</strong> with autonomous 1-by-1 WhatsApp Web delivery.
          </p>
        </div>

        {/* View Switchers Bar */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center bg-zinc-50 dark:bg-black p-1 rounded-xl border border-zinc-200 dark:border-zinc-800 text-xs font-bold flex-wrap gap-1">
            <button
              onClick={() => setViewMode('builder')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                viewMode === 'builder' ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black shadow-sm' : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50'
              }`}
            >
              Visual Canvas
            </button>

            {/* Featured Bulk Message Scheduler Tab */}
            <button
              onClick={() => setViewMode('scheduler')}
              className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
                viewMode === 'scheduler'
                  ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black shadow-sm font-extrabold'
                  : 'text-zinc-700 dark:text-zinc-200 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50'
              }`}
            >
              <CalendarClock className="w-3.5 h-3.5" />
              <span>Bulk Message Scheduler</span>
              <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-white dark:bg-zinc-950 text-zinc-800 dark:text-zinc-100 border border-zinc-200 dark:border-zinc-800 font-mono">
                {scheduledCampaigns.length}
              </span>
            </button>

            <button
              onClick={() => setViewMode('templates')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                viewMode === 'templates' ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black shadow-sm' : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50'
              }`}
            >
              Blueprints
            </button>

            <button
              onClick={handlePrepareRun}
              className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
                viewMode === 'runner' ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black shadow-sm' : 'text-zinc-700 dark:text-zinc-200 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50'
              }`}
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Auto-Work Queue</span>
            </button>
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* MODE: BULK MESSAGE SCHEDULER (TAGS & ENROLLMENT MILESTONES) */}
      {/* ========================================================= */}
      {viewMode === 'scheduler' && (
        <div className="space-y-5 animate-fadeIn">
          {/* Scheduler Control Strip */}
          <div className="p-4 sm:p-5 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <CalendarClock className="w-5 h-5 text-zinc-700 dark:text-zinc-200" />
                <h2 className="text-base font-extrabold text-zinc-900 dark:text-zinc-50">
                  Milestone & Tag-Based Scheduled Broadcasts
                </h2>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 font-bold border border-zinc-200 dark:border-zinc-800">
                  Targeted Cohorts
                </span>
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 max-w-2xl leading-relaxed">
                Send pre-approved WhatsApp reminders to students at key milestone checkpoints (e.g. Marksheet Verified, 1st Sem Fee Due, 0% EMI Setup, PRN Issued) using dynamic variables and safe 1-by-1 delivery.
              </p>
            </div>

            <button
              onClick={() => setShowCreateSchedulerForm(!showCreateSchedulerForm)}
              className="px-4 py-2.5 rounded-xl bg-[var(--vm-surface)] hover:from-zinc-800 hover:to-zinc-700 text-white font-black text-xs flex items-center gap-2 shadow-lg shadow-zinc-200 dark:shadow-black/40 active:scale-95 transition-all self-start sm:self-auto"
            >
              <Plus className="w-4 h-4 stroke-[3]" />
              <span>{showCreateSchedulerForm ? 'Close Creator' : '+ Schedule New Campaign'}</span>
            </button>
          </div>

          {/* Quick Presets Strip */}
          <div className="p-3 sm:p-4 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-2 shadow-lg">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-zinc-800 dark:text-zinc-100 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" />
                <span>1-Click Milestone Campaign Presets</span>
              </span>
              <span className="text-[10px] text-zinc-500 dark:text-zinc-400 hidden sm:inline">
                Pre-configured with cohort tags & dynamic variables
              </span>
            </div>
            <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
              <button
                type="button"
                onClick={() => applyPresetCampaign('none')}
                className="px-3 py-1.5 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-300 dark:border-zinc-700 hover:border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 font-bold whitespace-nowrap transition-colors flex items-center gap-1.5 shadow-sm"
              >
                <span>🚫 Custom (None of These - 0 Contacts)</span>
              </button>
              <button
                type="button"
                onClick={() => applyPresetCampaign('fee')}
                className="px-3 py-1.5 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 hover:border-zinc-200 dark:border-zinc-800 hover:text-zinc-800 dark:hover:text-zinc-100 dark:text-zinc-100 text-zinc-700 dark:text-zinc-200 font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 shadow-sm"
              >
                <span>💰 1st Sem Fee (0% EMI)</span>
              </button>
              <button
                type="button"
                onClick={() => applyPresetCampaign('docs')}
                className="px-3 py-1.5 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 hover:border-zinc-200 dark:border-zinc-800 hover:text-zinc-800 dark:hover:text-zinc-100 dark:text-zinc-100 text-zinc-700 dark:text-zinc-200 font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 shadow-sm"
              >
                <span>📄 Pending Marksheets</span>
              </button>
              <button
                type="button"
                onClick={() => applyPresetCampaign('prn')}
                className="px-3 py-1.5 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 hover:border-zinc-200 dark:border-zinc-800 hover:text-zinc-800 dark:hover:text-zinc-100 dark:text-zinc-100 text-zinc-700 dark:text-zinc-200 font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 shadow-sm"
              >
                <span>🎓 PRN Issued Welcome</span>
              </button>
              <button
                type="button"
                onClick={() => applyPresetCampaign('hot')}
                className="px-3 py-1.5 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 hover:border-zinc-200 dark:border-zinc-800 hover:text-zinc-800 dark:hover:text-zinc-100 dark:text-zinc-100 text-zinc-700 dark:text-zinc-200 font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 shadow-sm"
              >
                <span>🔥 Priority Merit Seat Closing</span>
              </button>
              <button
                type="button"
                onClick={() => applyPresetCampaign('jan')}
                className="px-3 py-1.5 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 hover:border-zinc-200 dark:border-zinc-800 hover:text-zinc-800 dark:hover:text-zinc-100 dark:text-zinc-100 text-zinc-700 dark:text-zinc-200 font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 shadow-sm"
              >
                <span>📅 Jan 2026 Batch Intake</span>
              </button>
            </div>
          </div>

          {/* Interactive Create Scheduled Campaign Form Drawer */}
          {showCreateSchedulerForm && (
            <form
              onSubmit={handleSaveScheduledCampaign}
              className="p-5 sm:p-6 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 shadow-2xl space-y-5 animate-fadeIn"
            >
              <div className="flex items-center justify-between pb-3 border-b border-zinc-200 dark:border-zinc-800">
                <div className="flex items-center gap-2">
                  <BookmarkCheck className="w-5 h-5 text-zinc-700 dark:text-zinc-200" />
                  <h3 className="font-extrabold text-sm text-zinc-900 dark:text-zinc-50">
                    Create Scheduled WhatsApp Milestone Broadcast
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowCreateSchedulerForm(false)}
                  className="text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Campaign Title */}
                <div>
                  <label className="text-xs font-bold text-zinc-700 dark:text-zinc-200 block mb-1">
                    Campaign / Broadcast Name
                  </label>
                  <input
                    type="text"
                    value={schedulerTitle}
                    onChange={(e) => setSchedulerTitle(e.target.value)}
                    placeholder="e.g. Tomorrow 10:30 AM: Fee Pending 0% EMI Nudge"
                    required
                    className="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-50 placeholder-slate-600 focus:outline-none focus:border-blue-500 font-semibold"
                  />
                </div>

                {/* Target Enrollment Milestone & Audience Cohort Selector */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-zinc-700 dark:text-zinc-200 flex items-center gap-1.5">
                      <Target className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" />
                      <span>Target Enrollment Milestone:</span>
                    </label>
                    <span className="text-[10px] text-zinc-500 dark:text-zinc-400 font-mono">Admission Funnel Stage</span>
                  </div>

                  {/* 3 Clear Primary Tabs / Modes */}
                  <div className="grid grid-cols-3 gap-1.5 p-1 bg-zinc-50 dark:bg-black rounded-lg border border-zinc-200 dark:border-zinc-800 text-xs font-bold">
                    <button
                      type="button"
                      onClick={() => {
                        setSchedulerMilestone('NONE');
                        setCrmNoneStageMode('picked_only');
                      }}
                      className={`py-2 px-1.5 rounded-xl flex items-center justify-center gap-1 transition-all text-center ${
                        schedulerMilestone === 'NONE' && crmNoneStageMode === 'picked_only'
                          ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black shadow-md font-black'
                          : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 hover:bg-white dark:bg-zinc-950'
                      }`}
                    >
                      <span>🚫 None of These</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (schedulerMilestone === 'NONE') setSchedulerMilestone('FEE_PENDING_0_EMI');
                      }}
                      className={`py-2 px-1.5 rounded-xl flex items-center justify-center gap-1 transition-all text-center ${
                        schedulerMilestone !== 'NONE'
                          ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black shadow-md font-black'
                          : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 hover:bg-white dark:bg-zinc-950'
                      }`}
                    >
                      <span>🎯 By Milestone Stage</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSchedulerMilestone('NONE');
                        setCrmNoneStageMode('all_stages');
                      }}
                      className={`py-2 px-1.5 rounded-xl flex items-center justify-center gap-1 transition-all text-center ${
                        schedulerMilestone === 'NONE' && crmNoneStageMode === 'all_stages'
                          ? 'bg-zinc-900 dark:bg-zinc-100 text-zinc-900 dark:text-zinc-50 shadow-md font-black'
                          : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 hover:bg-white dark:bg-zinc-950'
                      }`}
                    >
                      <span>🌐 All CRM ({filteredLeadsForUser.length})</span>
                    </button>
                  </div>

                  {/* Mode 1: NONE OF THESE (Handpicked Only - 0 Auto Selected) */}
                  {schedulerMilestone === 'NONE' && crmNoneStageMode === 'picked_only' && (
                    <div className="p-3 rounded-lg bg-zinc-100 dark:bg-zinc-900/30 border border-zinc-200 dark:border-zinc-800 space-y-2 text-xs">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-zinc-700 animate-pulse shrink-0" />
                          <span className="font-bold text-zinc-700 dark:text-zinc-200 text-xs">
                            None of These Active: 0 CRM contacts auto-selected
                          </span>
                        </div>
                        <span className="text-[10px] text-zinc-700 dark:text-zinc-200 font-mono bg-zinc-900/10 px-2 py-0.5 rounded-full border border-zinc-200 dark:border-zinc-800 font-bold">
                          {allTargetRecipients.length} in Campaign
                        </span>
                      </div>
                      <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-relaxed">
                        Milestone restriction disabled. This broadcast will strictly go only to persons you add (from CRM in any stage, direct numbers, or yourself).
                      </p>
                      <div className="flex items-center gap-2 pt-1 border-t border-zinc-300 dark:border-zinc-700 flex-wrap">
                        <button
                          type="button"
                          onClick={() => setShowAddMemberModal(true)}
                          className="px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
                        >
                          <UserPlus className="w-3.5 h-3.5" />
                          <span>+ Pick from CRM ({filteredLeadsForUser.length} in Any Stage)</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleAddMeAsRecipient}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                            isMeInCampaign
                              ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black shadow-sm font-black'
                              : 'bg-white dark:bg-zinc-950 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800'
                          }`}
                        >
                          <User className="w-3.5 h-3.5" />
                          <span>{isMeInCampaign ? `✓ ME Added (+91 ${currentUserCleanPhone})` : `+ Add ME (+91 ${currentUserCleanPhone})`}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setAudienceSourceTab('manual_numbers')}
                          className="px-3 py-1.5 rounded-xl bg-white dark:bg-zinc-950 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800 text-xs font-semibold flex items-center gap-1.5 transition-all"
                        >
                          <Phone className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" />
                          <span>+ Direct Mobile Number</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Mode 2: BY ADMISSION MILESTONE */}
                  {schedulerMilestone !== 'NONE' && (
                    <div className="space-y-2">
                      <select
                        value={schedulerMilestone}
                        onChange={(e) => {
                          const val = e.target.value;
                          setSchedulerMilestone(val);
                          if (val === 'NONE') setCrmNoneStageMode('picked_only');
                        }}
                        className="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-800 dark:text-zinc-100 font-semibold focus:outline-none focus:border-blue-500"
                      >
                        {ENROLLMENT_MILESTONES.filter((m) => m.id !== 'NONE').map((m) => (
                          <option key={m.id} value={m.id} className="bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50">
                            {m.label}
                          </option>
                        ))}
                      </select>
                      <div className="flex items-center justify-between text-[10px] text-zinc-500 dark:text-zinc-400">
                        <span>Auto-targets CRM students in this milestone ({currentMatchedLeads.length} qualified).</span>
                        <button
                          type="button"
                          onClick={() => {
                            setSchedulerMilestone('NONE');
                            setCrmNoneStageMode('picked_only');
                          }}
                          className="text-zinc-700 dark:text-zinc-200 hover:text-zinc-800 dark:hover:text-zinc-100 dark:text-zinc-100 underline font-semibold"
                        >
                          Switch back to None of These 🚫
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Mode 3: ALL CRM LEADS */}
                  {schedulerMilestone === 'NONE' && crmNoneStageMode === 'all_stages' && (
                    <div className="p-3 rounded-lg bg-zinc-900 dark:bg-zinc-100 border border-zinc-200 dark:border-zinc-800 space-y-2 text-xs">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full bg-zinc-900 dark:bg-zinc-100 animate-pulse shrink-0" />
                          <span className="font-bold text-zinc-700 dark:text-zinc-200 dark:text-zinc-300 text-xs">
                            Targeting All {filteredLeadsForUser.length} CRM Leads Across Any Stage
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setCrmNoneStageMode('picked_only')}
                          className="text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 underline text-[11px]"
                        >
                          Switch to Handpicked Only (0)
                        </button>
                      </div>
                      <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                        All registered students in the CRM pipeline will receive this message. You can remove individual persons in the Personalize tab.
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Audience Source Selector: CRM, Direct Phone Numbers, CSV File */}
              <div className="space-y-3 pt-2 border-t border-zinc-200 dark:border-zinc-800">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />
                    <span className="text-xs font-bold text-zinc-900 dark:text-zinc-50 uppercase tracking-wider">
                      Target Audience & Contacts
                    </span>
                  </div>

                  {/* 3 Source Tabs */}
                  <div className="flex items-center p-1 bg-zinc-50 dark:bg-black rounded-xl border border-zinc-200 dark:border-zinc-800 text-xs">
                    <button
                      type="button"
                      onClick={() => setAudienceSourceTab('crm')}
                      className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-all ${
                        audienceSourceTab === 'crm'
                          ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black shadow-sm'
                          : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-100 dark:text-zinc-100'
                      }`}
                    >
                      <Users className="w-3.5 h-3.5" />
                      <span>1. CRM Leads ({currentMatchedLeads.length})</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setAudienceSourceTab('manual_numbers')}
                      className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-all ${
                        audienceSourceTab === 'manual_numbers'
                          ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black shadow-sm'
                          : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-100 dark:text-zinc-100'
                      }`}
                    >
                      <Phone className="w-3.5 h-3.5" />
                      <span>2. Direct / Bulk Numbers ({manualRecipientsList.length})</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setAudienceSourceTab('csv_upload')}
                      className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-all ${
                        audienceSourceTab === 'csv_upload'
                          ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black shadow-sm'
                          : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-100 dark:text-zinc-100'
                      }`}
                    >
                      <FileSpreadsheet className="w-3.5 h-3.5" />
                      <span>3. Upload CSV / Excel</span>
                    </button>
                  </div>
                </div>

                {/* Feedback Toast */}
                {csvFeedbackMessage && (
                  <div className="p-2.5 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs font-semibold text-zinc-800 dark:text-zinc-100 animate-fadeIn flex items-center justify-between">
                    <span>{csvFeedbackMessage}</span>
                    <button
                      type="button"
                      onClick={() => setCsvFeedbackMessage(null)}
                      className="text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                {/* TAB 1: CRM LEADS FILTERS */}
                {audienceSourceTab === 'crm' && (
                  <div className="p-3.5 rounded-lg bg-zinc-50 dark:bg-black/80 border border-zinc-200 dark:border-zinc-800 space-y-3 animate-fadeIn">
                    <div className="flex items-center justify-between text-xs font-bold text-zinc-700 dark:text-zinc-200 flex-wrap gap-2">
                      <span>Filter Student Leads from CRM Pipeline:</span>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-zinc-700 dark:text-zinc-200 font-mono">
                          {currentMatchedLeads.length} Students Qualified
                        </span>
                        <button
                          type="button"
                          onClick={() => setShowAddMemberModal(true)}
                          className="px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800 text-[10px] font-bold flex items-center gap-1 transition-all cursor-pointer"
                        >
                          <UserPlus className="w-3 h-3" />
                          <span>+ Pick Specific CRM Members</span>
                        </button>
                      </div>
                    </div>

                    {/* Student Tags Multi-Selector */}
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400 flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <Tag className="w-3 h-3 text-zinc-700 dark:text-zinc-200" />
                          <span>Student Cohort Tags</span>
                        </div>
                        <span className="text-[10px] text-zinc-500 dark:text-zinc-400">
                          Matches any selected tag
                        </span>
                      </label>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {AVAILABLE_STUDENT_TAGS.map((tag) => {
                          const isSelected = schedulerSelectedTags.includes(tag);
                          return (
                            <button
                              type="button"
                              key={tag}
                              onClick={() => toggleSchedulerTag(tag)}
                              className={`px-2 py-0.5 rounded-lg text-xs font-mono font-bold transition-all ${
                                isSelected
                                  ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black shadow-sm'
                                  : 'bg-white dark:bg-zinc-950 text-zinc-500 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-800 hover:text-zinc-800 dark:hover:text-zinc-100 dark:text-zinc-100'
                              }`}
                            >
                              {tag}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Secondary Filters: University, Course, Min Score */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-zinc-200 dark:border-zinc-800">
                      <div>
                        <label className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block mb-1">
                          University Filter
                        </label>
                        <select
                          value={schedulerUniversity}
                          onChange={(e) => setSchedulerUniversity(e.target.value)}
                          className="w-full px-2.5 py-1.5 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-50 focus:outline-none"
                        >
                          <option value="ALL">All Universities & Colleges</option>
                          <option value="Amity University Online">Amity University Online</option>
                          <option value="Chandigarh University Online">Chandigarh University Online</option>
                          <option value="Manipal University Online">Manipal University Online</option>
                          <option value="Jain University Online">Jain University Online</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block mb-1">
                          Course Filter
                        </label>
                        <select
                          value={schedulerCourse}
                          onChange={(e) => setSchedulerCourse(e.target.value)}
                          className="w-full px-2.5 py-1.5 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-50 focus:outline-none"
                        >
                          <option value="ALL">All Degree Courses</option>
                          <option value="MBA">Online MBA Aspirants</option>
                          <option value="MCA">Online MCA Aspirants</option>
                          <option value="BCA">Online BCA Aspirants</option>
                          <option value="BBA">Online BBA Aspirants</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block mb-1">
                          Minimum Lead Score: {schedulerMinScore}
                        </label>
                        <input
                          type="range"
                          min="30"
                          max="90"
                          value={schedulerMinScore}
                          onChange={(e) => setSchedulerMinScore(parseInt(e.target.value, 10))}
                          className="w-full accent-amber-500 cursor-pointer"
                        />
                        <div className="flex justify-between text-[10px] text-zinc-500 dark:text-zinc-400 font-mono">
                          <span>30 (All)</span>
                          <span>70 (Hot)</span>
                          <span>90 (Ultra)</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* TAB 2: DIRECT MOBILE NUMBERS & BULK PASTE */}
                {audienceSourceTab === 'manual_numbers' && (
                  <div className="p-4 rounded-lg bg-zinc-50 dark:bg-black/80 border border-zinc-200 dark:border-zinc-800 space-y-4 animate-fadeIn">
                    <div className="flex items-center justify-between text-xs font-bold text-zinc-800 dark:text-zinc-100">
                      <div className="flex items-center gap-1.5">
                        <Phone className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />
                        <span>Add Any Custom Number or Bulk Paste List</span>
                      </div>
                      <span className="text-[10px] text-zinc-500 dark:text-zinc-400">
                        {manualRecipientsList.length} Direct Numbers Added
                      </span>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                      {/* Left: Quick Add Single Contact */}
                      <div className="p-3.5 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-2.5">
                        <div className="text-xs font-bold text-zinc-700 dark:text-zinc-200 flex items-center gap-1">
                          <PlusCircle className="w-3.5 h-3.5" />
                          <span>Quick Add Single Number</span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                          <div>
                            <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block mb-0.5">
                              Name (Optional)
                            </label>
                            <input
                              type="text"
                              value={singleManualName}
                              onChange={(e) => setSingleManualName(e.target.value)}
                              placeholder="e.g. Rahul Sharma"
                              className="w-full px-2.5 py-1.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-50 placeholder-slate-600 focus:outline-none focus:border-blue-500"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block mb-0.5">
                              Mobile Number (10 Digits) *
                            </label>
                            <input
                              type="tel"
                              value={singleManualPhone}
                              onChange={(e) => setSingleManualPhone(e.target.value)}
                              placeholder="9876543210 or +91"
                              className="w-full px-2.5 py-1.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-50 placeholder-slate-600 focus:outline-none focus:border-blue-500 font-mono"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                          <div>
                            <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block mb-0.5">
                              Course
                            </label>
                            <input
                              type="text"
                              value={singleManualCourse}
                              onChange={(e) => setSingleManualCourse(e.target.value)}
                              placeholder="Online MBA"
                              className="w-full px-2.5 py-1.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-50 placeholder-slate-600 focus:outline-none focus:border-blue-500"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block mb-0.5">
                              University
                            </label>
                            <input
                              type="text"
                              value={singleManualUniversity}
                              onChange={(e) => setSingleManualUniversity(e.target.value)}
                              placeholder="Amity University Online"
                              className="w-full px-2.5 py-1.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-50 placeholder-slate-600 focus:outline-none focus:border-blue-500"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block mb-0.5">
                            Personal Remark / Custom Note (Optional)
                          </label>
                          <input
                            type="text"
                            value={singleManualNote}
                            onChange={(e) => setSingleManualNote(e.target.value)}
                            placeholder="e.g. Enquired on WhatsApp for Sunday counseling session"
                            className="w-full px-2.5 py-1.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-50 placeholder-slate-600 focus:outline-none focus:border-blue-500"
                          />
                        </div>

                        <button
                          type="button"
                          onClick={handleQuickAddSingleNumber}
                          className="w-full py-2 rounded-xl bg-zinc-900 hover:bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>+ Add to Campaign Recipients</span>
                        </button>
                      </div>

                      {/* Right: Bulk Paste Numbers Textarea */}
                      <div className="p-3.5 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-2.5 flex flex-col justify-between">
                        <div className="space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-zinc-700 dark:text-zinc-200 flex items-center gap-1">
                              <Copy className="w-3.5 h-3.5" />
                              <span>Bulk Numbers Fast Paste (10 - 1000+)</span>
                            </span>
                            <span className="text-[10px] text-zinc-500 dark:text-zinc-400">One per line or comma</span>
                          </div>
                          <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                            Paste phone numbers directly. Format: <code className="text-zinc-800 dark:text-zinc-100">9876543210</code>, or <code className="text-zinc-800 dark:text-zinc-100">Name, 9876543210</code>
                          </p>
                          <textarea
                            rows={4}
                            value={bulkPasteNumbersText}
                            onChange={(e) => setBulkPasteNumbersText(e.target.value)}
                            placeholder={`9876543210\n9876543211, Amit Kumar\n+91 9876543212, Priya, Online MBA\n9988776655, Rohan`}
                            className="w-full p-2.5 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-50 font-mono placeholder-slate-600 focus:outline-none focus:border-blue-500 leading-relaxed"
                          />
                        </div>

                        <button
                          type="button"
                          onClick={handleBulkPasteNumbers}
                          className="w-full py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:text-black dark:hover:bg-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>⚡ Parse & Add Bulk Numbers to Queue</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* TAB 3: CSV / EXCEL CONTACT UPLOAD */}
                {audienceSourceTab === 'csv_upload' && (
                  <div className="p-4 rounded-lg bg-zinc-50 dark:bg-black/80 border border-zinc-200 dark:border-zinc-800 space-y-3 animate-fadeIn">
                    <div className="flex items-center justify-between text-xs font-bold text-zinc-800 dark:text-zinc-100">
                      <div className="flex items-center gap-1.5">
                        <FileSpreadsheet className="w-4 h-4 text-zinc-600 dark:text-zinc-300" />
                        <span>Upload CSV, XLSX or TXT Contact List</span>
                      </div>
                      <span className="text-[10px] text-zinc-500 dark:text-zinc-400">
                        Auto-maps Phone, Name, Course, University & Custom Variables
                      </span>
                    </div>

                    <div className="p-6 rounded-lg border-2 border-dashed border-zinc-200 dark:border-zinc-800 hover:border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-black text-center space-y-3 transition-colors">
                      <div className="w-12 h-12 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-200 mx-auto flex items-center justify-center">
                        <Upload className="w-6 h-6" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-zinc-900 dark:text-zinc-50">
                          Select CSV, Excel or TXT File to Import
                        </div>
                        <p className="text-[11px] text-zinc-500 dark:text-zinc-400 max-w-md mx-auto mt-1">
                          File should contain at least a <strong className="text-zinc-800 dark:text-zinc-100">phone / mobile number</strong> column. Optional columns: <code className="text-zinc-700 dark:text-zinc-200">name, course, university, fee, custom_note, discount_offer</code>.
                        </p>
                      </div>

                      <div className="flex justify-center">
                        <label className="px-4 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black font-bold text-xs flex items-center gap-2 cursor-pointer shadow-md transition-all">
                          <FileUp className="w-4 h-4" />
                          <span>Browse CSV / XLSX File</span>
                          <input
                            type="file"
                            accept=".csv, .xlsx, .xls, .txt"
                            onChange={handleCsvFileUpload}
                            className="hidden"
                          />
                        </label>
                      </div>
                    </div>

                    {/* CRM Pipeline Opt-in Toggle for CSV Upload */}
                    <div className="flex items-center justify-between p-3 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs flex-wrap gap-2">
                      <div className="flex items-center gap-2">
                        <Users className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400 shrink-0" />
                        <div>
                          <div className="text-zinc-900 dark:text-zinc-50 font-semibold">Also combine CRM pipeline leads into this broadcast?</div>
                          <div className="text-[10px] text-zinc-500 dark:text-zinc-400">By default, only your uploaded CSV contacts are targeted.</div>
                        </div>
                      </div>
                      <label className="flex items-center gap-2 cursor-pointer bg-zinc-50 dark:bg-black px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800">
                        <input
                          type="checkbox"
                          checked={includeCrmInBulkUpload}
                          onChange={(e) => setIncludeCrmInBulkUpload(e.target.checked)}
                          className="rounded border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 focus:ring-0"
                        />
                        <span className={`text-xs font-bold ${includeCrmInBulkUpload ? 'text-zinc-800 dark:text-zinc-100' : 'text-zinc-500 dark:text-zinc-400'}`}>
                          {includeCrmInBulkUpload ? `Include (+${currentMatchedLeads.length} CRM)` : 'Only CSV List (0 CRM)'}
                        </span>
                      </label>
                    </div>
                  </div>
                )}

                {/* Matched Audience Real-time Banner (Combined CRM + Direct Numbers) */}
                <div className="p-3 rounded-lg bg-[var(--vm-surface)] border border-zinc-200 dark:border-zinc-800 flex items-center justify-between flex-wrap gap-2 shadow-inner">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 flex items-center justify-center font-bold shrink-0 border border-zinc-200 dark:border-zinc-800">
                      <Users className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-1.5">
                        <span>Total Target Recipients:</span>
                        <span className="text-zinc-700 dark:text-zinc-200 font-mono font-black text-sm">
                          {allTargetRecipients.length} Contacts
                        </span>
                      </div>
                      <div className="text-[10px] text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5 flex-wrap">
                        <span className="text-zinc-800 dark:text-zinc-100">
                          {audienceSourceTab === 'crm' || includeCrmInBulkUpload ? `${currentMatchedLeads.length} CRM` : '0 CRM (CSV Mode)'}
                        </span>
                        {explicitAddedLeads.length > 0 && (
                          <>
                            <span>•</span>
                            <span className="text-zinc-700 dark:text-zinc-200">+{explicitAddedLeads.length} Picked</span>
                          </>
                        )}
                        <span>•</span>
                        <span className="text-zinc-700 dark:text-zinc-200">{manualRecipientsList.length} Direct/CSV</span>
                        {allExcludedRecipients.length > 0 && (
                          <>
                            <span>•</span>
                            <span className="text-red-600 font-bold">{allExcludedRecipients.length} Excluded</span>
                          </>
                        )}
                        <span>•</span>
                        <span className="text-zinc-700 dark:text-zinc-200 font-medium">
                          {Object.keys(schedulerStudentOverrides).length} Custom Edited
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Actions & Recipient sample chips */}
                  <div className="flex items-center gap-2">
                    {/* Clear to 0 button */}
                    {allTargetRecipients.length > 0 && (
                      <button
                        type="button"
                        onClick={handleClearAllRecipientsToZero}
                        className="px-2.5 py-1 rounded-lg bg-white dark:bg-zinc-950 hover:bg-red-50 text-zinc-500 dark:text-zinc-400 hover:text-red-600 border border-zinc-200 dark:border-zinc-800 hover:border-red-200 text-[11px] font-semibold flex items-center gap-1 transition-all"
                        title="Clear all active recipients back to 0"
                      >
                        <RotateCcw className="w-3 h-3 text-red-600" />
                        <span>Clear to 0</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={handleAddMeAsRecipient}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 transition-all cursor-pointer ${
                        isMeInCampaign
                          ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black shadow-sm font-black'
                          : 'bg-white dark:bg-zinc-950 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800'
                      }`}
                      title={`Add or remove logged-in user (${currentUser.name}) from campaign`}
                    >
                      <User className="w-3 h-3" />
                      <span>{isMeInCampaign ? '✓ ME Added' : '+ Add ME'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowAddMemberModal(true)}
                      className="px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 border border-zinc-200 dark:border-zinc-800 text-[11px] font-bold flex items-center gap-1 transition-all"
                    >
                      <UserPlus className="w-3 h-3 text-zinc-700 dark:text-zinc-200" />
                      <span>+ Add Member</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setComposerSubTab('personal_notes')}
                      className="px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-900/80 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800 text-[11px] font-bold flex items-center gap-1 transition-all"
                    >
                      <Edit3 className="w-3 h-3" />
                      <span>Review & Personalize All ({allTargetRecipients.length})</span>
                    </button>

                    {manualRecipientsList.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setManualRecipientsList([]);
                          setCsvFeedbackMessage('Cleared manual / CSV contacts.');
                          setTimeout(() => setCsvFeedbackMessage(null), 3000);
                        }}
                        className="p-1 text-zinc-500 dark:text-zinc-400 hover:text-red-600 rounded-lg hover:bg-white dark:bg-zinc-950"
                        title="Clear manual contacts"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Schedule Timing & Cadence Pacing */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-zinc-200 dark:border-zinc-800">
                <div>
                  <label className="text-xs font-bold text-zinc-700 dark:text-zinc-200 block mb-1">
                    Scheduled Date
                  </label>
                  <input
                    type="date"
                    value={schedulerDate}
                    onChange={(e) => setSchedulerDate(e.target.value)}
                    required
                    className="w-full px-3 py-1.5 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-zinc-700 dark:text-zinc-200 block mb-1">
                    Scheduled Time (IST)
                  </label>
                  <input
                    type="time"
                    value={schedulerTime}
                    onChange={(e) => setSchedulerTime(e.target.value)}
                    required
                    className="w-full px-3 py-1.5 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-zinc-700 dark:text-zinc-200 block mb-1">
                    Safe Dispatch Pacing
                  </label>
                  <select
                    value={schedulerCadence}
                    onChange={(e) => setSchedulerCadence(parseInt(e.target.value, 10))}
                    className="w-full px-3 py-1.5 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-blue-500"
                  >
                    <option value="3">3 Sec / Student (Fast)</option>
                    <option value="4">4 Sec / Student (Recommended)</option>
                    <option value="6">6 Sec / Student (Anti-Throttle)</option>
                    <option value="8">8 Sec / Student (Conservative)</option>
                  </select>
                </div>
              </div>

              {/* Advanced WhatsApp Message Composer & Personal Notes Center */}
              <div className="space-y-3 pt-2 border-t border-zinc-200 dark:border-zinc-800">
                {/* Header & Sub-Tab Navigation */}
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center p-1 bg-zinc-50 dark:bg-black rounded-xl border border-zinc-200 dark:border-zinc-800">
                    <button
                      type="button"
                      onClick={() => setComposerSubTab('template')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
                        composerSubTab === 'template'
                          ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black shadow-sm'
                          : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-100 dark:text-zinc-100'
                      }`}
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>1. Custom Template</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setComposerSubTab('personal_notes')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
                        composerSubTab === 'personal_notes'
                          ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black shadow-sm'
                          : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-100 dark:text-zinc-100'
                      }`}
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>2. Student Personal Notes</span>
                      <span
                        className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono font-bold ${
                          composerSubTab === 'personal_notes'
                            ? 'bg-zinc-50 dark:bg-black text-zinc-700 dark:text-zinc-200'
                            : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200'
                        }`}
                      >
                        {Object.keys(schedulerStudentPersonalNotes).length}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setComposerSubTab('preview')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
                        composerSubTab === 'preview'
                          ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black shadow-sm'
                          : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-100 dark:text-zinc-100'
                      }`}
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>3. Live WhatsApp Bubble</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-2 text-[11px] text-zinc-500 dark:text-zinc-400">
                    <span>
                      {schedulerTemplateText.length} characters
                    </span>
                    <span>·</span>
                    <span className="font-mono text-zinc-700 dark:text-zinc-200">
                      ~{Math.max(1, Math.ceil(schedulerTemplateText.length / 160))} WA parts
                    </span>
                  </div>
                </div>

                {/* SUB-TAB 1: TEMPLATE & DYNAMIC VARIABLES */}
                {composerSubTab === 'template' && (
                  <div className="space-y-3 animate-fadeIn">
                    {/* Formatting & Emoji Bar */}
                    <div className="p-2.5 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 flex items-center justify-between flex-wrap gap-2">
                      {/* Markdown Toolbar */}
                      <div className="flex items-center gap-1">
                        <span className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase mr-1 hidden sm:inline">Format:</span>
                        <button
                          type="button"
                          onClick={() => handleInsertFormatting('*', '*')}
                          className="px-2 py-1 rounded bg-white dark:bg-zinc-950 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 font-bold text-xs border border-zinc-200 dark:border-zinc-800"
                          title="Bold (*bold*)"
                        >
                          <Bold className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleInsertFormatting('_', '_')}
                          className="px-2 py-1 rounded bg-white dark:bg-zinc-950 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 italic text-xs border border-zinc-200 dark:border-zinc-800"
                          title="Italic (_italic_)"
                        >
                          <Italic className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleInsertFormatting('~', '~')}
                          className="px-2 py-1 rounded bg-white dark:bg-zinc-950 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 line-through text-xs border border-zinc-200 dark:border-zinc-800"
                          title="Strikethrough (~strike~)"
                        >
                          ~S~
                        </button>
                        <button
                          type="button"
                          onClick={() => handleInsertFormatting('```', '```')}
                          className="px-2 py-1 rounded bg-white dark:bg-zinc-950 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 font-mono text-[10px] border border-zinc-200 dark:border-zinc-800"
                          title="Monospace (```code```)"
                        >
                          `C`
                        </button>
                      </div>

                      {/* Emoji Quick Picker */}
                      <div className="flex items-center gap-1 overflow-x-auto py-0.5">
                        <span className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase mr-1 hidden sm:inline">
                          <Smile className="w-3 h-3 inline text-zinc-700 dark:text-zinc-200" />
                        </span>
                        {['🎓', '📚', '💼', '💰', '⚠️', '✅', '📞', '🎉', '📄', '👇', '🔥', '⏳'].map((em) => (
                          <button
                            type="button"
                            key={em}
                            onClick={() => handleInsertEmoji(em)}
                            className="w-6 h-6 rounded hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 text-xs flex items-center justify-center transition-transform hover:scale-110"
                          >
                            {em}
                          </button>
                        ))}
                      </div>

                      {/* Presets Quick Picker */}
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => applyPresetCampaign('fee')}
                          className="px-2 py-1 rounded-lg bg-white dark:bg-zinc-950 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 text-[10px] text-zinc-800 dark:text-zinc-100 font-bold border border-zinc-200 dark:border-zinc-800"
                        >
                          EMI Nudge
                        </button>
                        <button
                          type="button"
                          onClick={() => applyPresetCampaign('docs')}
                          className="px-2 py-1 rounded-lg bg-white dark:bg-zinc-950 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 text-[10px] text-zinc-700 dark:text-zinc-200 font-bold border border-zinc-200 dark:border-zinc-800"
                        >
                          Docs Checklist
                        </button>
                      </div>
                    </div>

                    {/* Textarea */}
                    <textarea
                      rows={6}
                      value={schedulerTemplateText}
                      onChange={(e) => setSchedulerTemplateText(e.target.value)}
                      required
                      placeholder="Write your custom message with {student_name}, {personal_note}, {course}, {fee}..."
                      className="w-full p-3.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-50 placeholder-slate-600 focus:outline-none focus:border-blue-500 font-mono leading-relaxed shadow-inner"
                    />

                    {/* Click-to-Insert Dynamic Variable Chips & Custom Variables */}
                    <div className="space-y-2.5 p-3.5 rounded-lg bg-zinc-50 dark:bg-black/70 border border-zinc-200 dark:border-zinc-800">
                      <div className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider flex items-center justify-between">
                        <span>Standard Student Placeholders:</span>
                        <span className="text-zinc-700 dark:text-zinc-200 font-normal">Replaced automatically per student</span>
                      </div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <button
                          type="button"
                          onClick={() => handleInsertVariable('{student_name}')}
                          className="px-2.5 py-1 rounded-lg bg-white dark:bg-zinc-950 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 border border-zinc-200 dark:border-zinc-800 text-[11px] font-mono transition-colors"
                        >
                          👤 &#123;student_name&#125;
                        </button>

                        {/* Special Personal Note Button */}
                        <button
                          type="button"
                          onClick={() => handleInsertVariable('{personal_note}')}
                          className="px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-900/80 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 hover:text-zinc-600 dark:text-zinc-300 border border-zinc-300 dark:border-zinc-700 text-[11px] font-mono font-bold transition-all shadow-sm flex items-center gap-1"
                          title="Injects student-specific personal notes written in the 'Student Personal Notes' tab"
                        >
                          <Sparkles className="w-3 h-3 text-zinc-700 dark:text-zinc-200" />
                          <span>✨ &#123;personal_note&#125;</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleInsertVariable('{course}')}
                          className="px-2.5 py-1 rounded-lg bg-white dark:bg-zinc-950 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 border border-zinc-200 dark:border-zinc-800 text-[11px] font-mono transition-colors"
                        >
                          🎓 &#123;course&#125;
                        </button>

                        <button
                          type="button"
                          onClick={() => handleInsertVariable('{university}')}
                          className="px-2.5 py-1 rounded-lg bg-white dark:bg-zinc-950 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 border border-zinc-200 dark:border-zinc-800 text-[11px] font-mono transition-colors"
                        >
                          🏛️ &#123;university&#125;
                        </button>

                        <button
                          type="button"
                          onClick={() => handleInsertVariable('{fee}')}
                          className="px-2.5 py-1 rounded-lg bg-white dark:bg-zinc-950 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 border border-zinc-200 dark:border-zinc-800 text-[11px] font-mono transition-colors"
                        >
                          💳 &#123;fee&#125;
                        </button>

                        <button
                          type="button"
                          onClick={() => handleInsertVariable('{student_id}')}
                          className="px-2.5 py-1 rounded-lg bg-white dark:bg-zinc-950 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 border border-zinc-200 dark:border-zinc-800 text-[11px] font-mono transition-colors"
                        >
                          🆔 &#123;student_id&#125;
                        </button>

                        <button
                          type="button"
                          onClick={() => handleInsertVariable('{counsellor_name}')}
                          className="px-2.5 py-1 rounded-lg bg-white dark:bg-zinc-950 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 border border-zinc-200 dark:border-zinc-800 text-[11px] font-mono transition-colors"
                        >
                          👔 &#123;counsellor_name&#125;
                        </button>

                        <button
                          type="button"
                          onClick={() => handleInsertVariable('{phone}')}
                          className="px-2.5 py-1 rounded-lg bg-white dark:bg-zinc-950 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 border border-zinc-200 dark:border-zinc-800 text-[11px] font-mono transition-colors"
                        >
                          📱 &#123;phone&#125;
                        </button>

                        <button
                          type="button"
                          onClick={() => handleInsertVariable('{website}')}
                          className="px-2.5 py-1 rounded-lg bg-white dark:bg-zinc-950 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 border border-zinc-200 dark:border-zinc-800 text-[11px] font-mono transition-colors"
                        >
                          🌐 &#123;website&#125;
                        </button>
                      </div>

                      {/* Custom User-Defined Variables Row */}
                      <div className="pt-2 border-t border-zinc-200 dark:border-zinc-800">
                        <div className="text-[10px] font-bold text-zinc-700 dark:text-zinc-200 uppercase tracking-wider flex items-center justify-between mb-1.5">
                          <span className="flex items-center gap-1">
                            <Tag className="w-3 h-3" />
                            <span>Custom User-Defined Variables ({customVariablesList.length}):</span>
                          </span>
                          <button
                            type="button"
                            onClick={() => setShowAddVarModal(true)}
                            className="px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 font-bold text-[10px] border border-zinc-200 dark:border-zinc-800 flex items-center gap-1 transition-all"
                          >
                            <Plus className="w-3 h-3" />
                            <span>+ Add Custom Variable</span>
                          </button>
                        </div>

                        <div className="flex items-center gap-1.5 flex-wrap">
                          {customVariablesList.map((cVar) => (
                            <div
                              key={cVar.key}
                              className="inline-flex items-center rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs overflow-hidden"
                            >
                              <button
                                type="button"
                                onClick={() => handleInsertVariable(`{${cVar.key}}`)}
                                className="px-2 py-1 text-zinc-800 dark:text-zinc-100 hover:text-zinc-700 dark:text-zinc-200 font-mono text-[11px] font-semibold flex items-center gap-1 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900"
                                title={`Click to insert {${cVar.key}}. Fallback: "${cVar.fallback || 'Empty'}"`}
                              >
                                <span>&#123;{cVar.key}&#125;</span>
                                <span className="text-[9px] text-zinc-500 dark:text-zinc-400 font-sans font-normal">({cVar.label})</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setCustomVariablesList(customVariablesList.filter((v) => v.key !== cVar.key));
                                }}
                                className="px-1.5 py-1 text-zinc-500 dark:text-zinc-400 hover:text-red-600 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 border-l border-zinc-200 dark:border-zinc-800"
                                title="Delete variable"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </div>
                          ))}

                          <button
                            type="button"
                            onClick={() => setShowAddVarModal(true)}
                            className="px-2.5 py-1 rounded-lg bg-zinc-50 dark:bg-black hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-100 dark:text-zinc-100 border border-dashed border-zinc-300 dark:border-zinc-700 text-[11px] font-bold flex items-center gap-1 transition-all"
                          >
                            <PlusCircle className="w-3 h-3 text-zinc-700 dark:text-zinc-200" />
                            <span>Create Variable...</span>
                          </button>
                        </div>
                      </div>

                      <div className="text-[10px] text-zinc-500 dark:text-zinc-400 pt-0.5">
                        Tip: Place <span className="text-zinc-700 dark:text-zinc-200 font-bold">&#123;personal_note&#125;</span> to insert each student's personal remark, or click <span className="text-zinc-700 dark:text-zinc-200 font-bold">+ Add Custom Variable</span> to inject any personalized field like interview date, seat concession, or campus slot.
                      </div>
                    </div>
                  </div>
                )}

                {/* SUB-TAB 2: STUDENT PERSONAL NOTES & INDIVIDUAL MESSAGE PERSONALIZATION PER RECIPIENT */}
                {composerSubTab === 'personal_notes' && (
                  <div className="space-y-3 p-4 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 animate-fadeIn">
                    <div className="flex items-start justify-between flex-wrap gap-2 pb-2 border-b border-zinc-200 dark:border-zinc-800">
                      <div>
                        <div className="text-xs font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-1.5">
                          <Sparkles className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />
                          <span>Recipient Personalization Hub ({allTargetRecipients.length} Active Candidates)</span>
                        </div>
                        <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                          Add or remove any individual student/candidate, customize messages, and attach personalized notes before bulk scheduling.
                        </p>
                      </div>
                      <div className="flex items-center gap-2 flex-wrap">
                        {/* + Add Member to Campaign */}
                        <button
                          type="button"
                          onClick={() => setShowAddMemberModal(true)}
                          className="px-3.5 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-zinc-200 dark:shadow-black/40 transition-all cursor-pointer"
                        >
                          <UserPlus className="w-3.5 h-3.5" />
                          <span>+ Add Member</span>
                        </button>

                        {/* + Add ME button */}
                        <button
                          type="button"
                          onClick={handleAddMeAsRecipient}
                          className={`px-3 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer ${
                            isMeInCampaign
                              ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black shadow-md font-black'
                              : 'bg-white dark:bg-zinc-950 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800'
                          }`}
                          title={`Add or remove logged-in user (${currentUser.name}) from campaign`}
                        >
                          <User className="w-3.5 h-3.5" />
                          <span>{isMeInCampaign ? `✓ ME Added (+91 ${currentUserCleanPhone})` : `+ Add ME (+91 ${currentUserCleanPhone})`}</span>
                        </button>

                        {/* Restore Excluded if any */}
                        {allExcludedRecipients.length > 0 && (
                          <button
                            type="button"
                            onClick={handleRestoreAllExcluded}
                            className="px-2.5 py-1.5 rounded-xl bg-white dark:bg-zinc-950 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 border border-zinc-200 dark:border-zinc-800 text-xs font-semibold flex items-center gap-1 transition-all"
                            title="Restore all excluded members back to this campaign"
                          >
                            <RotateCcw className="w-3 h-3 text-zinc-700 dark:text-zinc-200" />
                            <span>Restore Excluded ({allExcludedRecipients.length})</span>
                          </button>
                        )}

                        {/* Exclude All */}
                        {allTargetRecipients.length > 0 && (
                          <button
                            type="button"
                            onClick={handleExcludeAllRecipients}
                            className="px-2.5 py-1.5 rounded-xl bg-white dark:bg-zinc-950 hover:bg-red-50 text-zinc-500 dark:text-zinc-400 hover:text-red-600 border border-zinc-200 dark:border-zinc-800 text-xs font-semibold flex items-center gap-1 transition-all"
                            title="Exclude all currently matching recipients to build a custom handpicked list"
                          >
                            <UserMinus className="w-3 h-3 text-zinc-500 dark:text-zinc-400" />
                            <span>Exclude All</span>
                          </button>
                        )}

                        <span className="text-xs font-mono px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800 font-bold">
                          {Object.keys(schedulerStudentOverrides).length} Overrides
                        </span>
                        <span className="text-xs font-mono px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 border border-zinc-200 dark:border-zinc-800 font-bold">
                          {Object.keys(schedulerStudentPersonalNotes).length} Notes
                        </span>
                      </div>
                    </div>

                    {/* Filter & Search Bar */}
                    <div className="flex flex-col sm:flex-row gap-2 items-center justify-between">
                      {/* Search student */}
                      <div className="relative flex-1 w-full">
                        <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-zinc-500 dark:text-zinc-400" />
                        <input
                          type="text"
                          value={personalNotesSearch}
                          onChange={(e) => setPersonalNotesSearch(e.target.value)}
                          placeholder="Search recipients by name, phone, student ID, course..."
                          className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-50 placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:border-blue-500"
                        />
                      </div>

                      {/* Filter Chips */}
                      <div className="flex items-center gap-1 text-[11px] w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
                        <button
                          type="button"
                          onClick={() => setPersonalNotesFilter('all')}
                          className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                            personalNotesFilter === 'all'
                              ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black'
                              : 'bg-white dark:bg-zinc-950 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 border border-zinc-200 dark:border-zinc-800'
                          }`}
                        >
                          All Active ({allTargetRecipients.length})
                        </button>
                        <button
                          type="button"
                          onClick={() => setPersonalNotesFilter('customized')}
                          className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                            personalNotesFilter === 'customized'
                              ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black'
                              : 'bg-white dark:bg-zinc-950 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 border border-zinc-200 dark:border-zinc-800'
                          }`}
                        >
                          Customized ({Object.keys(schedulerStudentOverrides).length + Object.keys(schedulerStudentPersonalNotes).length})
                        </button>
                        <button
                          type="button"
                          onClick={() => setPersonalNotesFilter('crm')}
                          className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                            personalNotesFilter === 'crm'
                              ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black'
                              : 'bg-white dark:bg-zinc-950 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 border border-zinc-200 dark:border-zinc-800'
                          }`}
                        >
                          CRM ({allTargetRecipients.filter((l) => !l.isManualOrImported).length})
                        </button>
                        <button
                          type="button"
                          onClick={() => setPersonalNotesFilter('manual')}
                          className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                            personalNotesFilter === 'manual'
                              ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black'
                              : 'bg-white dark:bg-zinc-950 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 border border-zinc-200 dark:border-zinc-800'
                          }`}
                        >
                          Direct/CSV ({allTargetRecipients.filter((l) => l.isManualOrImported).length})
                        </button>
                        {allExcludedRecipients.length > 0 && (
                          <button
                            type="button"
                            onClick={() => setPersonalNotesFilter('excluded')}
                            className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                              personalNotesFilter === 'excluded'
                                ? 'bg-red-500 text-zinc-900 dark:text-zinc-50 shadow-sm'
                                : 'bg-white dark:bg-zinc-950 text-red-600 hover:text-red-600 border border-zinc-200 dark:border-zinc-800'
                            }`}
                          >
                            🚫 Excluded ({allExcludedRecipients.length})
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Quick Snippet Click-to-Apply Buttons */}
                    <div className="space-y-1 p-2.5 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800">
                      <span className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider block">
                        Quick Snippet Inspiration (Click below student row to apply):
                      </span>
                      <div className="flex items-center gap-1.5 flex-wrap text-[10px]">
                        <span className="px-2 py-0.5 rounded-md bg-zinc-50 dark:bg-black text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800">
                          📄 "Aapka 10th/12th marksheet submit hona baki hai."
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-zinc-50 dark:bg-black text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800">
                          💰 "Aapko special ₹5,000 scholarship concession diya gaya hai."
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-zinc-50 dark:bg-black text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800">
                          ⏰ "Kal subah 11 baje counsellor se guidance call scheduled hai."
                        </span>
                      </div>
                    </div>

                    {/* Students List for Personal Notes & Message Personalization */}
                    <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
                      {/* VIEW 1: EXCLUDED MEMBERS LIST */}
                      {personalNotesFilter === 'excluded' ? (
                        allExcludedRecipients.length === 0 ? (
                          <div className="text-center py-8 text-xs text-zinc-500 dark:text-zinc-400 space-y-1">
                            <CheckCircle2 className="w-8 h-8 text-zinc-600 dark:text-zinc-300 mx-auto" />
                            <p>No members are excluded from this campaign.</p>
                          </div>
                        ) : (
                          allExcludedRecipients
                            .filter((l) => {
                              if (!personalNotesSearch.trim()) return true;
                              const q = personalNotesSearch.toLowerCase();
                              return (
                                l.studentName.toLowerCase().includes(q) ||
                                l.phone.includes(q) ||
                                (l.studentId && l.studentId.toLowerCase().includes(q))
                              );
                            })
                            .map((st) => (
                              <div
                                key={st.id}
                                className="p-3 rounded-lg border bg-zinc-100 dark:bg-zinc-900 border-red-200 flex items-center justify-between gap-3 flex-wrap"
                              >
                                <div className="flex items-center gap-2.5">
                                  <div className="w-8 h-8 rounded-xl bg-red-500/20 text-red-600 font-bold text-xs flex items-center justify-center shrink-0 border border-red-200">
                                    {st.studentName.charAt(0)}
                                  </div>
                                  <div>
                                    <div className="flex items-center gap-1.5 flex-wrap">
                                      <span className="font-bold text-zinc-900 dark:text-zinc-50 text-xs">{st.studentName}</span>
                                      <span className="text-[10px] text-zinc-500 dark:text-zinc-400 font-mono">({st.studentId})</span>
                                      <span className="text-[9px] px-1.5 py-0.5 rounded bg-red-500/20 text-red-600 font-mono border border-red-200">
                                        Excluded
                                      </span>
                                    </div>
                                    <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                                      +91 {st.phone} • {st.interestedCourse} • {st.preferredUniversity}
                                    </div>
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => handleRestoreRecipientToCampaign(st.id, st.studentName)}
                                  className="px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-700 text-white font-bold text-xs flex items-center gap-1 shadow-sm transition-all"
                                >
                                  <Plus className="w-3.5 h-3.5" />
                                  <span>Restore to Campaign</span>
                                </button>
                              </div>
                            ))
                        )
                      ) : allTargetRecipients.length === 0 ? (
                        <div className="text-center py-8 text-xs text-zinc-500 dark:text-zinc-400 space-y-2">
                          <Users className="w-8 h-8 text-zinc-400 dark:text-zinc-500 mx-auto" />
                          <p className="font-semibold text-zinc-500 dark:text-zinc-400">No active recipients match currently.</p>
                          <p className="text-[11px]">You can add members from CRM or enter direct phone numbers.</p>
                          <button
                            type="button"
                            onClick={() => setShowAddMemberModal(true)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black text-xs font-bold shadow hover:bg-zinc-700 transition-all cursor-pointer mt-1"
                          >
                            <UserPlus className="w-3.5 h-3.5" />
                            <span>+ Add Member from CRM or Direct</span>
                          </button>
                        </div>
                      ) : (
                        allTargetRecipients
                          .filter((l) => {
                            // Filter logic
                            const hasNote = Boolean(
                              (schedulerStudentPersonalNotes[l.id] || schedulerStudentPersonalNotes[l.studentId] || '').trim()
                            );
                            const hasOverride = Boolean(
                              (schedulerStudentOverrides[l.id] || schedulerStudentOverrides[l.studentId] || '').trim()
                            );

                            if (personalNotesFilter === 'customized' && !hasNote && !hasOverride) return false;
                            if (personalNotesFilter === 'crm' && l.isManualOrImported) return false;
                            if (personalNotesFilter === 'manual' && !l.isManualOrImported) return false;

                            if (!personalNotesSearch.trim()) return true;
                            const q = personalNotesSearch.toLowerCase();
                            return (
                              l.studentName.toLowerCase().includes(q) ||
                              l.phone.includes(q) ||
                              (l.studentId && l.studentId.toLowerCase().includes(q)) ||
                              l.interestedCourse.toLowerCase().includes(q)
                            );
                          })
                          .map((st) => {
                            const existingNote =
                              schedulerStudentPersonalNotes[st.id] ||
                              schedulerStudentPersonalNotes[st.studentId] ||
                              '';
                            const hasNote = Boolean(existingNote.trim());
                            const existingOverride =
                              schedulerStudentOverrides[st.id] || schedulerStudentOverrides[st.studentId];
                            const hasOverride = Boolean(existingOverride?.trim());

                            return (
                              <div
                                key={st.id}
                                className={`p-3 rounded-lg border transition-all space-y-2.5 ${
                                  hasOverride
                                    ? 'bg-zinc-100 dark:bg-zinc-900/20 border-zinc-200 dark:border-zinc-800'
                                    : hasNote
                                    ? 'bg-zinc-100 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800'
                                    : 'bg-zinc-50 dark:bg-black border-zinc-200 dark:border-zinc-800'
                                }`}
                              >
                                <div className="flex items-center justify-between gap-2 flex-wrap">
                                  <div className="flex items-center gap-2.5">
                                    <div
                                      className={`w-7 h-7 rounded-xl font-bold text-xs flex items-center justify-center shrink-0 ${
                                        hasOverride
                                          ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800'
                                          : hasNote
                                          ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 border border-zinc-200 dark:border-zinc-800'
                                          : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400'
                                      }`}
                                    >
                                      {st.studentName.charAt(0)}
                                    </div>
                                    <div>
                                      <div className="flex items-center gap-1.5 flex-wrap">
                                        <span className="font-bold text-zinc-900 dark:text-zinc-50 text-xs">{st.studentName}</span>
                                        <span className="text-[10px] text-zinc-500 dark:text-zinc-400 font-mono">({st.studentId})</span>
                                        {st.id.startsWith('me_') ? (
                                          <span className="text-[9px] px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 font-bold font-mono border border-zinc-200 dark:border-zinc-800 flex items-center gap-1">
                                            <User className="w-2.5 h-2.5" />
                                            <span>ME (Logged-in User)</span>
                                          </span>
                                        ) : st.isManualOrImported ? (
                                          <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 font-mono border border-zinc-200 dark:border-zinc-800">
                                            {st.tags?.includes('#csv-imported') ? 'CSV Import' : 'Direct Number'}
                                          </span>
                                        ) : (
                                          <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400 font-mono flex items-center gap-1">
                                            <span>CRM Lead</span>
                                            {st.stage && <span className="text-zinc-700 dark:text-zinc-200 font-bold">• {st.stage}</span>}
                                          </span>
                                        )}
                                      </div>
                                      <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                                        {st.interestedCourse} • {st.preferredUniversity}
                                      </div>
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-2">
                                    <span className="text-[11px] text-zinc-700 dark:text-zinc-200 font-mono font-bold">
                                      +91 {st.phone}
                                    </span>

                                    {/* Prominent Edit Message for This Person Button */}
                                    <button
                                      type="button"
                                      onClick={() => handleOpenEditPersonMessage(st)}
                                      className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer ${
                                        hasOverride
                                          ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black hover:bg-zinc-700'
                                          : 'bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 border border-zinc-200 dark:border-zinc-800'
                                      }`}
                                      title="Open full message editor for this recipient"
                                    >
                                      <Edit3 className="w-3.5 h-3.5" />
                                      <span>{hasOverride ? 'Custom Message Edited ✏️' : 'Edit Message for Person'}</span>
                                    </button>

                                    {/* Remove / Exclude Member from Campaign */}
                                    <button
                                      type="button"
                                      onClick={() => handleRemoveRecipientFromCampaign(st.id, st.studentName)}
                                      className="px-2.5 py-1.5 rounded-xl bg-red-50 hover:bg-red-500/25 text-red-600 hover:text-red-700 border border-red-200 text-xs font-bold flex items-center gap-1 transition-all cursor-pointer"
                                      title="Remove / Exclude member from this campaign"
                                    >
                                      <Trash2 className="w-3.5 h-3.5 text-red-600" />
                                      <span>Remove ✕</span>
                                    </button>
                                  </div>
                                </div>

                                {/* Quick Note Input for this student */}
                                <div className="space-y-1">
                                  <div className="flex items-center gap-2">
                                    <div className="relative flex-1">
                                      <span className="absolute left-2.5 top-2 text-[10px] text-zinc-700 dark:text-zinc-200 font-bold">
                                        Note:
                                      </span>
                                      <input
                                        type="text"
                                        value={existingNote}
                                        onChange={(e) => handleSetStudentPersonalNote(st.id, e.target.value)}
                                        placeholder="Add student-specific personal note (replaces {personal_note})..."
                                        className="w-full pl-12 pr-3 py-1.5 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-50 placeholder-slate-600 focus:outline-none focus:border-blue-500"
                                      />
                                    </div>
                                    {hasNote && (
                                      <button
                                        type="button"
                                        onClick={() => handleSetStudentPersonalNote(st.id, '')}
                                        className="p-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 hover:text-red-600"
                                        title="Clear note"
                                      >
                                        <X className="w-3.5 h-3.5" />
                                      </button>
                                    )}
                                  </div>

                                  {/* Quick Snippets for this student */}
                                  <div className="flex items-center gap-1 flex-wrap pt-0.5 text-[10px]">
                                    <span className="text-zinc-500 dark:text-zinc-400">Quick Fill:</span>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleAppendSnippetToStudentNote(
                                          st.id,
                                          'Aapka 10th & 12th marksheet submission pending hai.'
                                        )
                                      }
                                      className="px-2 py-0.5 rounded bg-zinc-50 dark:bg-black hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800"
                                    >
                                      + Marksheet Pending
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleAppendSnippetToStudentNote(
                                          st.id,
                                          'Aapke admission par ₹5,000 special scholarship offer approved hai.'
                                        )
                                      }
                                      className="px-2 py-0.5 rounded bg-zinc-50 dark:bg-black hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800"
                                    >
                                      + ₹5,000 Scholarship
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleAppendSnippetToStudentNote(
                                          st.id,
                                          'Kal subah 11 baje senior counsellor se follow-up call scheduled hai.'
                                        )
                                      }
                                      className="px-2 py-0.5 rounded bg-zinc-50 dark:bg-black hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800"
                                    >
                                      + Call Scheduled
                                    </button>
                                  </div>
                                </div>
                              </div>
                            );
                          })
                      )}
                    </div>
                  </div>
                )}

                {/* SUB-TAB 3: LIVE WHATSAPP BUBBLE PREVIEW */}
                {composerSubTab === 'preview' && (
                  <div className="space-y-3 p-4 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 animate-fadeIn">
                    <div className="flex items-center justify-between flex-wrap gap-2 pb-2 border-b border-zinc-200 dark:border-zinc-800">
                      <div>
                        <div className="text-xs font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-1.5">
                          <Laptop className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />
                          <span>Simulated WhatsApp Web Chat Screen</span>
                        </div>
                        <div className="text-[10px] text-zinc-500 dark:text-zinc-400">
                          Inspect how each recipient will see this message with their unique personal notes and custom overrides.
                        </div>
                      </div>

                      {/* Recipient Picker across allTargetRecipients */}
                      {allTargetRecipients.length > 0 && (
                        <div className="flex items-center gap-1.5">
                          <span className="text-[11px] text-zinc-500 dark:text-zinc-400">Preview as:</span>
                          <select
                            value={previewLeadIndex}
                            onChange={(e) => setPreviewLeadIndex(parseInt(e.target.value, 10))}
                            className="px-2.5 py-1 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 text-xs text-zinc-900 dark:text-zinc-50 font-semibold focus:outline-none"
                          >
                            {allTargetRecipients.map((l, idx) => (
                              <option key={l.id} value={idx}>
                                {l.studentName} (+91 {l.phone}) {schedulerStudentOverrides[l.id] ? '★ Custom Edited' : ''}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}
                    </div>

                    {/* WhatsApp Chat Container */}
                    {allTargetRecipients[previewLeadIndex] ? (
                      <div className="max-w-xl mx-auto rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 p-4 space-y-3 shadow-xl">
                        {/* Chat Header Bar */}
                        <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-2.5">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 font-bold flex items-center justify-center text-xs border border-zinc-200 dark:border-zinc-800">
                              {allTargetRecipients[previewLeadIndex].studentName.charAt(0)}
                            </div>
                            <div>
                              <div className="text-xs font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-1.5">
                                <span>{allTargetRecipients[previewLeadIndex].studentName}</span>
                                <span className="text-[10px] text-zinc-500 dark:text-zinc-400 font-mono">
                                  (+91 {allTargetRecipients[previewLeadIndex].phone})
                                </span>
                                {schedulerStudentOverrides[allTargetRecipients[previewLeadIndex].id] && (
                                  <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 font-bold border border-zinc-200 dark:border-zinc-800">
                                    Custom Override Active
                                  </span>
                                )}
                              </div>
                              <div className="text-[10px] text-zinc-700 dark:text-zinc-200 flex items-center gap-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-zinc-700" />
                                <span>Vidya Marg Official Student Broadcast</span>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleOpenEditPersonMessage(allTargetRecipients[previewLeadIndex])}
                              className="px-2 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-100 text-[10px] font-bold flex items-center gap-1"
                              title="Edit message specifically for this student"
                            >
                              <Edit3 className="w-3 h-3" />
                              <span>Edit Message</span>
                            </button>
                            <span className="text-[10px] text-zinc-500 dark:text-zinc-400 font-mono">
                              {schedulerTime} IST
                            </span>
                          </div>
                        </div>

                        {/* WhatsApp Bubble */}
                        <div className="p-3.5 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-50 font-sans leading-relaxed whitespace-pre-wrap select-text relative shadow-md">
                          {schedulerStudentOverrides[allTargetRecipients[previewLeadIndex].id] ||
                            schedulerStudentOverrides[allTargetRecipients[previewLeadIndex].studentId] ||
                            formatTemplateForLead(
                              schedulerTemplateText,
                              allTargetRecipients[previewLeadIndex]
                            )}

                          {/* Attachments inside bubble */}
                          {schedulerAttachments.length > 0 && (
                            <div className="mt-3 pt-2.5 border-t border-zinc-200 dark:border-zinc-800 space-y-1.5">
                              <span className="text-[10px] font-bold text-zinc-700 dark:text-zinc-200 uppercase tracking-wider block">
                                Attached Media & Files ({schedulerAttachments.length}):
                              </span>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                                {schedulerAttachments.map((att, aIdx) => (
                                  <div
                                    key={aIdx}
                                    className="p-2 rounded-xl bg-zinc-50 dark:bg-black/70 border border-zinc-200 dark:border-zinc-800 text-[11px] flex items-center gap-2"
                                  >
                                    {att.type === 'link' && <Link className="w-3.5 h-3.5 text-zinc-600 dark:text-zinc-300 shrink-0" />}
                                    {att.type === 'image' && <Image className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200 shrink-0" />}
                                    {att.type === 'video' && <Video className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200 shrink-0" />}
                                    {att.type === 'file' && <FileText className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200 dark:text-zinc-300 shrink-0" />}
                                    <div className="truncate">
                                      <div className="font-bold text-zinc-900 dark:text-zinc-50 truncate">{att.name}</div>
                                      <div className="text-[9px] text-zinc-500 dark:text-zinc-400 truncate">{att.caption || att.url}</div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* WhatsApp Timestamp & Blue Double Ticks */}
                          <div className="flex items-center justify-end gap-1 mt-2 text-[10px] text-zinc-500 dark:text-zinc-400 font-mono">
                            <span>{schedulerTime}</span>
                            <CheckCheck className="w-3.5 h-3.5 text-zinc-600 dark:text-zinc-300 inline" />
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-6 text-xs text-zinc-500 dark:text-zinc-400">
                        No students match the criteria for preview.
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Attachments Section: Link, File, Image, Video */}
              <div className="space-y-3 pt-2 border-t border-zinc-200 dark:border-zinc-800">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Paperclip className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />
                    <label className="text-xs font-bold text-zinc-800 dark:text-zinc-100">
                      Attach Media, Links & Files to Broadcast ({schedulerAttachments.length})
                    </label>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowAddAttachmentInput(!showAddAttachmentInput)}
                    className="text-xs text-zinc-700 dark:text-zinc-200 hover:text-zinc-800 dark:hover:text-zinc-100 dark:text-zinc-100 font-bold flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{showAddAttachmentInput ? 'Close Attachment Bar' : '+ Add Attachment'}</span>
                  </button>
                </div>

                {/* Attached items list */}
                {schedulerAttachments.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {schedulerAttachments.map((att, idx) => (
                      <div
                        key={idx}
                        className="p-2.5 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-2.5 text-xs group hover:border-zinc-300 dark:border-zinc-700"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <div className="w-7 h-7 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-200 flex items-center justify-center shrink-0">
                            {att.type === 'link' && <Link className="w-3.5 h-3.5" />}
                            {att.type === 'image' && <Image className="w-3.5 h-3.5" />}
                            {att.type === 'video' && <Video className="w-3.5 h-3.5" />}
                            {att.type === 'file' && <FileText className="w-3.5 h-3.5" />}
                          </div>
                          <div className="min-w-0">
                            <div className="font-bold text-zinc-900 dark:text-zinc-50 truncate text-[11px]">{att.name}</div>
                            <div className="text-[10px] text-zinc-500 dark:text-zinc-400 truncate font-mono">
                              {att.caption || att.url}
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            setSchedulerAttachments(schedulerAttachments.filter((_, i) => i !== idx));
                          }}
                          className="p-1 text-zinc-500 dark:text-zinc-400 hover:text-red-600 rounded-lg hover:bg-white dark:bg-zinc-950 transition-colors"
                          title="Remove attachment"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Add new attachment form drawer */}
                {showAddAttachmentInput && (
                  <div className="p-3.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 space-y-3 animate-fadeIn">
                    <div className="flex items-center justify-between text-xs font-bold text-zinc-800 dark:text-zinc-100">
                      <span>Add New Media / File / Link</span>
                      <span className="text-[10px] text-zinc-500 dark:text-zinc-400">Supported: Web Link, Image URL, MP4 Video, PDF/Doc</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <div>
                        <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 block mb-1">Attachment Type</label>
                        <select
                          value={newAttachmentType}
                          onChange={(e) => setNewAttachmentType(e.target.value as any)}
                          className="w-full px-2.5 py-1.5 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 text-xs text-zinc-900 dark:text-zinc-50"
                        >
                          <option value="link">🔗 Payment or Reseller Link</option>
                          <option value="image">🖼️ Course Image / Poster / Fee Chart</option>
                          <option value="video">🎥 Orientation / LMS Video Link</option>
                          <option value="file">📄 PDF Prospectus / Marksheet Guide</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 block mb-1">Attachment Title / Label</label>
                        <input
                          type="text"
                          value={newAttachmentName}
                          onChange={(e) => setNewAttachmentName(e.target.value)}
                          placeholder="e.g. 0% No-Cost EMI Approval Link"
                          className="w-full px-2.5 py-1.5 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 text-xs text-zinc-900 dark:text-zinc-50 placeholder-zinc-400 dark:placeholder-zinc-500"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 block mb-1">Resource URL or File Path</label>
                        <input
                          type="text"
                          value={newAttachmentUrl}
                          onChange={(e) => setNewAttachmentUrl(e.target.value)}
                          placeholder="https://... or /assets/..."
                          className="w-full px-2.5 py-1.5 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 text-xs text-zinc-900 dark:text-zinc-50 placeholder-zinc-400 dark:placeholder-zinc-500 font-mono"
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1">
                      <input
                        type="text"
                        value={newAttachmentCaption}
                        onChange={(e) => setNewAttachmentCaption(e.target.value)}
                        placeholder="Optional caption / student instructions..."
                        className="flex-1 px-2.5 py-1.5 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 text-xs text-zinc-900 dark:text-zinc-50 placeholder-zinc-400 dark:placeholder-zinc-500"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!newAttachmentName.trim() || !newAttachmentUrl.trim()) return;
                          setSchedulerAttachments([
                            ...schedulerAttachments,
                            {
                              type: newAttachmentType,
                              name: newAttachmentName.trim(),
                              url: newAttachmentUrl.trim(),
                              caption: newAttachmentCaption.trim() || undefined,
                            },
                          ]);
                          setNewAttachmentName('');
                          setNewAttachmentUrl('');
                          setNewAttachmentCaption('');
                          setShowAddAttachmentInput(false);
                        }}
                        className="px-3 py-1.5 rounded-xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black font-bold text-xs hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 transition-colors shrink-0"
                      >
                        Add to List
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Form Buttons */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-zinc-200 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => setShowCreateSchedulerForm(false)}
                  className="px-4 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={allTargetRecipients.length === 0}
                  className="px-5 py-2.5 rounded-xl bg-[var(--vm-surface)] hover:from-zinc-800 hover:to-zinc-700 text-white font-black text-xs flex items-center gap-1.5 shadow-lg shadow-zinc-200 dark:shadow-black/40 active:scale-95 transition-all disabled:opacity-50"
                >
                  <CalendarClock className="w-4 h-4 stroke-[2.5]" />
                  <span>Save & Schedule Campaign ({allTargetRecipients.length} Recipients)</span>
                </button>
              </div>
            </form>
          )}

          {/* Scheduled Campaigns List & Filter Controls */}
          <div className="space-y-3">
            <div className="p-3 sm:p-4 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-md">
              <div className="flex items-center gap-2 flex-1 max-w-md">
                <Search className="w-4 h-4 text-zinc-500 dark:text-zinc-400 shrink-0" />
                <input
                  type="text"
                  value={schedulerSearchQuery}
                  onChange={(e) => setSchedulerSearchQuery(e.target.value)}
                  placeholder="Filter campaigns by keyword, tag (#0-emi), student..."
                  className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-1.5 text-xs text-zinc-900 dark:text-zinc-50 placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="flex items-center gap-2 flex-wrap text-xs">
                {/* Milestone Filter */}
                <select
                  value={schedulerMilestoneFilter}
                  onChange={(e) => setSchedulerMilestoneFilter(e.target.value)}
                  className="bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-1.5 text-xs text-zinc-700 dark:text-zinc-200 focus:outline-none focus:border-blue-500"
                >
                  <option value="ALL">All Milestones</option>
                  {ENROLLMENT_MILESTONES.filter((m) => m.id !== 'ALL').map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.label}
                    </option>
                  ))}
                </select>

                {/* Status Filter */}
                <select
                  value={schedulerStatusFilter}
                  onChange={(e) => setSchedulerStatusFilter(e.target.value as any)}
                  className="bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-1.5 text-xs text-zinc-700 dark:text-zinc-200 focus:outline-none focus:border-blue-500"
                >
                  <option value="ALL">All Statuses</option>
                  <option value="SCHEDULED">Scheduled</option>
                  <option value="RUNNING">Running</option>
                  <option value="PAUSED">Paused</option>
                  <option value="COMPLETED">Completed</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs font-bold text-zinc-500 dark:text-zinc-400 px-1">
              <span>Matching Scheduled Campaigns ({filteredScheduledCampaigns.length})</span>
              <span className="text-zinc-500 dark:text-zinc-400 font-normal">Sorted by upcoming schedule</span>
            </div>

            <div className="grid grid-cols-1 gap-3.5">
              {filteredScheduledCampaigns.map((camp) => {
                const recipients = getMatchingLeadsForScheduler(
                  camp.targetMilestone,
                  camp.targetTags,
                  camp.targetUniversity,
                  camp.targetCourse,
                  camp.minLeadScore
                );

                const milestoneObj = ENROLLMENT_MILESTONES.find((m) => m.id === camp.targetMilestone);

                return (
                  <div
                    key={camp.id}
                    className="p-4 sm:p-5 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:border-zinc-700 transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-lg group"
                  >
                    {/* Left Campaign Meta */}
                    <div className="space-y-2 flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`w-2.5 h-2.5 rounded-full ${
                            camp.status === 'RUNNING'
                              ? 'bg-zinc-700 animate-pulse'
                              : camp.status === 'PAUSED'
                              ? 'bg-zinc-100 dark:bg-zinc-900'
                              : 'bg-zinc-100 dark:bg-zinc-900'
                          }`}
                        />
                        <h3 className="font-extrabold text-sm sm:text-base text-zinc-900 dark:text-zinc-50 group-hover:text-zinc-800 dark:hover:text-zinc-100 dark:text-zinc-100 transition-colors">
                          {camp.title}
                        </h3>
                        <span
                          className={`text-[10px] font-mono px-2 py-0.5 rounded-full border font-bold ${
                            camp.status === 'PAUSED'
                              ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 border-zinc-200 dark:border-zinc-800'
                              : camp.status === 'RUNNING'
                              ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border-zinc-200 dark:border-zinc-800'
                              : 'bg-zinc-50 dark:bg-black border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-200'
                          }`}
                        >
                          {camp.status}
                        </span>
                      </div>

                      {/* Milestone badge & tags */}
                      <div className="flex items-center gap-2 flex-wrap text-xs">
                        <span className="px-2 py-0.5 rounded-lg bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 border border-zinc-200 dark:border-zinc-800 text-[11px] font-bold">
                          🎯 {milestoneObj?.label || camp.targetMilestone}
                        </span>

                        {camp.targetTags.map((tag) => (
                          <span
                            key={tag}
                            className="px-2 py-0.5 rounded-lg bg-zinc-50 dark:bg-black text-zinc-500 dark:text-zinc-400 font-mono text-[10px] border border-zinc-200 dark:border-zinc-800"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>

                      {/* Timing & Audience stats */}
                      <div className="flex items-center gap-3 text-xs text-zinc-500 dark:text-zinc-400 flex-wrap pt-0.5">
                        <span className="flex items-center gap-1 text-zinc-700 dark:text-zinc-200 font-semibold">
                          <Calendar className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" />
                          <span>
                            {camp.scheduledDate} at {camp.scheduledTime}
                          </span>
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1 text-zinc-700 dark:text-zinc-200 font-mono font-bold">
                          <Users className="w-3.5 h-3.5" />
                          <span>{recipients.length} Recipient Students</span>
                        </span>
                        <span>•</span>
                        <span className="text-zinc-500 dark:text-zinc-400">
                          Pacing: {camp.cadenceSeconds}s safe throttle
                        </span>
                      </div>

                      {/* Attachments Pills */}
                      {camp.attachments && camp.attachments.length > 0 && (
                        <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
                          <span className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase flex items-center gap-1">
                            <Paperclip className="w-3 h-3 text-zinc-700 dark:text-zinc-200" />
                            <span>Attachments ({camp.attachments.length}):</span>
                          </span>
                          {camp.attachments.map((att, i) => (
                            <span
                              key={i}
                              className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-lg bg-zinc-50 dark:bg-black text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800"
                              title={`${att.type.toUpperCase()}: ${att.url}`}
                            >
                              {att.type === 'link' && <Link className="w-3 h-3 text-zinc-600 dark:text-zinc-300" />}
                              {att.type === 'image' && <Image className="w-3 h-3 text-zinc-700 dark:text-zinc-200" />}
                              {att.type === 'video' && <Video className="w-3 h-3 text-zinc-700 dark:text-zinc-200" />}
                              {att.type === 'file' && <FileText className="w-3 h-3 text-zinc-700 dark:text-zinc-200 dark:text-zinc-300" />}
                              <span className="truncate max-w-[140px] font-medium">{att.name}</span>
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Message preview snippet */}
                      <p className="text-[11px] text-zinc-500 dark:text-zinc-400 line-clamp-1 italic bg-zinc-50 dark:bg-black/60 p-2 rounded-xl border border-zinc-200 dark:border-zinc-800 font-sans">
                        "{camp.templateText}"
                      </p>
                    </div>

                    {/* Right Action Buttons */}
                    <div className="flex items-center gap-2 shrink-0 self-end lg:self-auto flex-wrap">
                      {/* View Report Button if completed or has report */}
                      {camp.executionReport && (
                        <button
                          onClick={() => {
                            setCompletedCampaignReport({
                              campaignTitle: camp.title,
                              targetMilestone: camp.targetMilestone,
                              report: camp.executionReport!,
                            });
                          }}
                          className="px-3 py-2 rounded-xl bg-zinc-900 dark:bg-zinc-100 hover:bg-zinc-900 dark:bg-zinc-100 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-200 dark:text-zinc-300 text-xs font-bold flex items-center gap-1.5 transition-colors shadow-sm"
                          title="View complete delivery report and student audit trail"
                        >
                          <BarChart2 className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200 dark:text-zinc-300" />
                          <span>Show Report 📊</span>
                        </button>
                      )}

                      <button
                        onClick={() => setSelectedCampaignForPreview(camp)}
                        className="px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 text-xs font-semibold border border-zinc-300 dark:border-zinc-700 flex items-center gap-1.5 transition-colors"
                        title="View list of matching students in this campaign"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Recipients ({recipients.length})</span>
                      </button>

                      {/* Pause / Resume Button */}
                      <button
                        onClick={() => toggleCampaignStatus(camp.id)}
                        className={`px-3 py-2 rounded-xl text-xs font-semibold border flex items-center gap-1.5 transition-colors ${
                          camp.status === 'PAUSED'
                            ? 'bg-zinc-100 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900'
                            : 'bg-zinc-100 dark:bg-zinc-900 border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-200 dark:bg-zinc-800'
                        }`}
                        title={camp.status === 'PAUSED' ? 'Resume campaign' : 'Pause campaign'}
                      >
                        {camp.status === 'PAUSED' ? (
                          <>
                            <Play className="w-3.5 h-3.5 fill-current text-zinc-700 dark:text-zinc-200" />
                            <span>Resume</span>
                          </>
                        ) : (
                          <>
                            <Pause className="w-3.5 h-3.5" />
                            <span>Pause</span>
                          </>
                        )}
                      </button>

                      {/* Main Launch Button */}
                      <button
                        onClick={() => handleLaunchCampaignNow(camp)}
                        className="px-4 py-2 rounded-xl bg-[var(--vm-surface)] hover:from-zinc-800 hover:to-zinc-700 text-zinc-900 dark:text-zinc-50 font-bold text-xs flex items-center gap-1.5 shadow-md shadow-zinc-200 dark:shadow-black/40 active:scale-95 transition-all"
                        title="Load recipients and start Auto-Work 1-by-1 WhatsApp Web dispatch now"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>Launch Now ↗</span>
                      </button>

                      <button
                        onClick={() => {
                          setScheduledCampaigns(scheduledCampaigns.filter((c) => c.id !== camp.id));
                        }}
                        className="p-2 rounded-xl text-zinc-500 dark:text-zinc-400 hover:text-red-600 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 transition-colors"
                        title="Cancel campaign"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Modal to preview recipients for a campaign */}
          {selectedCampaignForPreview && (
            <div className="fixed inset-0 z-50 bg-zinc-50 dark:bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
              <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl max-w-2xl w-full p-5 sm:p-6 space-y-4 shadow-2xl max-h-[85vh] overflow-y-auto">
                <div className="flex items-center justify-between pb-3 border-b border-zinc-200 dark:border-zinc-800">
                  <div>
                    <h3 className="font-extrabold text-sm text-zinc-900 dark:text-zinc-50">
                      Recipient Cohort Preview: {selectedCampaignForPreview.title}
                    </h3>
                    <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                      Milestone: {selectedCampaignForPreview.targetMilestone} • Scheduled: {selectedCampaignForPreview.scheduledDate}
                    </div>
                  </div>
                  <button
                    onClick={() => setSelectedCampaignForPreview(null)}
                    className="p-1 rounded-lg text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Recipient Students Table */}
                <div className="space-y-2">
                  {getMatchingLeadsForScheduler(
                    selectedCampaignForPreview.targetMilestone,
                    selectedCampaignForPreview.targetTags,
                    selectedCampaignForPreview.targetUniversity,
                    selectedCampaignForPreview.targetCourse,
                    selectedCampaignForPreview.minLeadScore
                  ).map((st) => (
                    <div
                      key={st.id}
                      className="p-3 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-lg bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 font-bold flex items-center justify-center text-xs">
                          {st.studentName.charAt(0)}
                        </div>
                        <div>
                          <div className="font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-1.5">
                            <span>{st.studentName}</span>
                            <span className="text-[10px] text-zinc-500 dark:text-zinc-400 font-mono">{st.studentId}</span>
                          </div>
                          <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                            {st.interestedCourse} • {st.preferredUniversity}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <div className="text-right">
                          <div className="text-zinc-700 dark:text-zinc-200 font-mono font-bold">+91 {st.phone}</div>
                          <div className="text-[10px] text-zinc-500 dark:text-zinc-400">Score: {st.leadScore}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedCampaignForPreview(null);
                            openWhatsAppWebModal(st.id);
                          }}
                          className="px-2.5 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-900/60 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-200 font-bold text-[10px] flex items-center gap-1 transition-colors active:scale-95"
                          title="Open WhatsApp Web Desk for this student"
                        >
                          <MessageSquare className="w-3 h-3" />
                          <span>Chat</span>
                        </button>
                      </div>

                      {/* Display Personal Note if set for this student */}
                      {(selectedCampaignForPreview.studentPersonalNotes?.[st.id] ||
                        selectedCampaignForPreview.studentPersonalNotes?.[st.studentId]) && (
                        <div className="w-full mt-2 pt-1.5 border-t border-zinc-200 dark:border-zinc-800 text-[11px] text-zinc-700 dark:text-zinc-200 flex items-center gap-1.5 font-sans">
                          <Sparkles className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200 shrink-0" />
                          <span>
                            Personal Note: "
                            {selectedCampaignForPreview.studentPersonalNotes[st.id] ||
                              selectedCampaignForPreview.studentPersonalNotes[st.studentId]}
                            "
                          </span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-zinc-200 dark:border-zinc-800">
                  <button
                    onClick={() => setSelectedCampaignForPreview(null)}
                    className="px-4 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 text-xs font-semibold"
                  >
                    Close
                  </button>
                  <button
                    onClick={() => {
                      const camp = selectedCampaignForPreview;
                      setSelectedCampaignForPreview(null);
                      handleLaunchCampaignNow(camp);
                    }}
                    className="px-4 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:text-black dark:hover:bg-white text-xs font-bold flex items-center gap-1.5"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Launch This Batch Now</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Execution Report Modal (Shown After Complete or by Clicking 'Show Report') */}
          {completedCampaignReport && (
            <div className="fixed inset-0 z-50 bg-zinc-50 dark:bg-black/85 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
              <div className="bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-xl max-w-3xl w-full p-5 sm:p-7 space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="flex items-start justify-between pb-4 border-b border-zinc-200 dark:border-zinc-800">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-200 flex items-center justify-center shrink-0">
                      <CheckCircle className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-black text-base text-zinc-900 dark:text-zinc-50">
                          Campaign Execution Report
                        </h3>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 font-bold border border-zinc-200 dark:border-zinc-800">
                          {completedCampaignReport.report.deliverySuccessRate}% Success
                        </span>
                      </div>
                      <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                        {completedCampaignReport.campaignTitle} • Finished: {completedCampaignReport.report.completedAt}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => setCompletedCampaignReport(null)}
                    className="p-1 rounded-xl text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* KPI Metrics Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800">
                    <div className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Total Cohort</div>
                    <div className="text-xl font-black text-zinc-900 dark:text-zinc-50 mt-1">
                      {completedCampaignReport.report.totalRecipients}
                    </div>
                    <div className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-0.5">Targeted Students</div>
                  </div>

                  <div className="p-3.5 rounded-lg bg-zinc-100 dark:bg-zinc-900/30 border border-zinc-200 dark:border-zinc-800">
                    <div className="text-[10px] font-bold text-zinc-700 dark:text-zinc-200 uppercase tracking-wider">Dispatched</div>
                    <div className="text-xl font-black text-zinc-700 dark:text-zinc-200 mt-1">
                      {completedCampaignReport.report.sentCount}
                    </div>
                    <div className="text-[10px] text-zinc-600 dark:text-zinc-300/80 mt-0.5">WhatsApp Web Sent ✓</div>
                  </div>

                  <div className="p-3.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800">
                    <div className="text-[10px] font-bold text-zinc-700 dark:text-zinc-200 uppercase tracking-wider">Skipped</div>
                    <div className="text-xl font-black text-zinc-800 dark:text-zinc-100 mt-1">
                      {completedCampaignReport.report.skippedCount}
                    </div>
                    <div className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-0.5">Manual Skip</div>
                  </div>

                  <div className="p-3.5 rounded-lg bg-zinc-900 dark:bg-zinc-100 border border-zinc-200 dark:border-zinc-800">
                    <div className="text-[10px] font-bold text-zinc-700 dark:text-zinc-200 dark:text-zinc-300 uppercase tracking-wider">Success Rate</div>
                    <div className="text-xl font-black text-zinc-700 dark:text-zinc-200 dark:text-zinc-300 mt-1">
                      {completedCampaignReport.report.deliverySuccessRate}%
                    </div>
                    <div className="text-[10px] text-zinc-700 dark:text-zinc-200 dark:text-zinc-300 mt-0.5">Zero Ban Throttling</div>
                  </div>
                </div>

                {/* Progress bar visual */}
                <div className="space-y-1.5 p-3 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-zinc-500 dark:text-zinc-400">Delivery Distribution:</span>
                    <span className="text-zinc-700 dark:text-zinc-200 font-mono">
                      {completedCampaignReport.report.sentCount} / {completedCampaignReport.report.totalRecipients} Completed
                    </span>
                  </div>
                  <div className="w-full bg-white dark:bg-zinc-950 h-2.5 rounded-full overflow-hidden flex border border-zinc-200 dark:border-zinc-800">
                    <div
                      className="bg-zinc-900 h-full"
                      style={{
                        width: `${(completedCampaignReport.report.sentCount / (completedCampaignReport.report.totalRecipients || 1)) * 100}%`,
                      }}
                      title="Dispatched"
                    />
                    <div
                      className="bg-zinc-900 h-full"
                      style={{
                        width: `${(completedCampaignReport.report.skippedCount / (completedCampaignReport.report.totalRecipients || 1)) * 100}%`,
                      }}
                      title="Skipped"
                    />
                  </div>
                </div>

                {/* Detailed Student Delivery Log */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-zinc-700 dark:text-zinc-200 px-1">
                    <span>Student-by-Student Audit Trail ({completedCampaignReport.report.logs.length})</span>
                    <span className="text-[10px] text-zinc-500 dark:text-zinc-400 font-normal">Recorded in CRM Timeline</span>
                  </div>

                  <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                    {completedCampaignReport.report.logs.map((log, index) => (
                      <div
                        key={index}
                        className="p-3 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-3 text-xs"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div
                            className={`w-7 h-7 rounded-lg font-bold flex items-center justify-center shrink-0 text-xs ${
                              log.status === 'sent'
                                ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800'
                                : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400 border border-zinc-300 dark:border-zinc-700'
                            }`}
                          >
                            {log.status === 'sent' ? '✓' : '—'}
                          </div>
                          <div className="min-w-0">
                            <div className="font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-1.5 truncate">
                              <span>{log.studentName}</span>
                              <span className="text-[10px] text-zinc-500 dark:text-zinc-400 font-mono">({log.studentId})</span>
                            </div>
                            <div className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                              {log.details || 'Processed via Auto-Work'}
                            </div>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <div className="font-mono text-zinc-700 dark:text-zinc-200 font-bold">+91 {log.phone}</div>
                          <div className="text-[10px] text-zinc-500 dark:text-zinc-400">{log.time}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Footer Controls */}
                <div className="flex items-center justify-between gap-3 pt-4 border-t border-zinc-200 dark:border-zinc-800 flex-wrap">
                  <div className="text-xs text-zinc-500 dark:text-zinc-400">
                    Data saved to CRM logs and WhatsApp Web Desk history.
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const csvContent =
                          'data:text/csv;charset=utf-8,' +
                          [
                            ['Student ID', 'Student Name', 'Phone', 'Status', 'Timestamp', 'Details'].join(','),
                            ...completedCampaignReport.report.logs.map((l) =>
                              [
                                `"${l.studentId}"`,
                                `"${l.studentName}"`,
                                `"${l.phone}"`,
                                `"${l.status}"`,
                                `"${l.time}"`,
                                `"${l.details || ''}"`,
                              ].join(',')
                            ),
                          ].join('\n');
                        const encodedUri = encodeURI(csvContent);
                        const link = document.createElement('a');
                        link.setAttribute('href', encodedUri);
                        link.setAttribute(
                          'download',
                          `Campaign_Report_${completedCampaignReport.campaignTitle.replace(/\s+/g, '_')}.csv`
                        );
                        document.body.appendChild(link);
                        link.click();
                        document.body.removeChild(link);
                      }}
                      className="px-3.5 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-100 text-xs font-semibold flex items-center gap-1.5 transition-colors border border-zinc-300 dark:border-zinc-700"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Export CSV Report</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setCompletedCampaignReport(null)}
                      className="px-4 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black text-xs font-bold transition-colors"
                    >
                      Done
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================= */}
      {/* MODE 1: VISUAL DRAG AND DROP BUILDER CANVAS */}
      {/* ========================================================= */}
      {viewMode === 'builder' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Col 1-3: Draggable Blocks Palette */}
          <div className="lg:col-span-3 space-y-3">
            <div className="p-4 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-3 shadow-md">
              <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-2">
                <div className="flex items-center gap-2">
                  <Layers className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />
                  <span className="font-bold text-xs text-zinc-900 dark:text-zinc-50 uppercase tracking-wider">
                    Block Library
                  </span>
                </div>
                <span className="text-[10px] text-zinc-500 dark:text-zinc-400">Drag or click</span>
              </div>

              <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-relaxed">
                Drag blocks onto the canvas or click to append to sequence.
              </p>

              <div className="space-y-2">
                {PALETTE_BLOCKS.map((block, idx) => {
                  const isTrig = block.type === 'trigger';
                  const isCond = block.type === 'condition';
                  const isDelay = block.type === 'delay';

                  return (
                    <div
                      key={idx}
                      draggable
                      onDragStart={(e) => handlePaletteDragStart(e, idx)}
                      onClick={() => handleAddPaletteBlock(block)}
                      className={`p-2.5 rounded-xl border text-left cursor-grab active:cursor-grabbing hover:scale-[1.02] transition-all group ${
                        isTrig
                          ? 'bg-zinc-100 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:border-zinc-700'
                          : isCond
                          ? 'bg-zinc-100 dark:bg-zinc-900/20 border-zinc-200 dark:border-zinc-800 hover:border-zinc-200 dark:border-zinc-800'
                          : isDelay
                          ? 'bg-zinc-100 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 hover:border-zinc-200 dark:border-zinc-800'
                          : 'bg-zinc-100 dark:bg-zinc-900/20 border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:border-zinc-700'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <GripVertical className="w-3 h-3 text-zinc-400 dark:text-zinc-500 group-hover:text-zinc-700 dark:text-zinc-200" />
                          <span
                            className={`text-[9px] font-mono px-1 py-0.2 rounded font-bold uppercase ${
                              isTrig
                                ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100'
                                : isCond
                                ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200'
                                : isDelay
                                ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200'
                                : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200'
                            }`}
                          >
                            {block.type}
                          </span>
                        </div>
                        <Plus className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400 group-hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50" />
                      </div>
                      <div className="font-semibold text-xs text-zinc-900 dark:text-zinc-50 mt-1 group-hover:text-zinc-800 dark:hover:text-zinc-100 dark:text-zinc-100 line-clamp-1">
                        {block.title.replace(/^[^:]+:\s*/, '')}
                      </div>
                      <div className="text-[10px] text-zinc-500 dark:text-zinc-400 line-clamp-1 mt-0.5">
                        {block.subtitle}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Col 4-8: Main Drag & Drop Visual Flow Canvas */}
          <div className="lg:col-span-5 space-y-4">
            {/* Control Header */}
            <div className="p-3.5 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 flex items-center justify-between flex-wrap gap-2 shadow-md">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={workflowTitle}
                  onChange={(e) => setWorkflowTitle(e.target.value)}
                  className="bg-transparent font-bold text-xs sm:text-sm text-zinc-900 dark:text-zinc-50 focus:outline-none border-b border-dashed border-zinc-300 dark:border-zinc-700 hover:border-zinc-300 dark:border-zinc-700 pb-0.5"
                />
                <button
                  onClick={() => setIsWorkflowActive(!isWorkflowActive)}
                  className={`text-[10px] px-2 py-0.5 rounded-full font-bold border transition-colors ${
                    isWorkflowActive
                      ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border-zinc-200 dark:border-zinc-800'
                      : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400 border-zinc-300 dark:border-zinc-700'
                  }`}
                >
                  {isWorkflowActive ? 'Active' : 'Paused'}
                </button>
              </div>

              <button
                onClick={handlePrepareRun}
                className="px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:text-black dark:hover:bg-white text-xs font-bold flex items-center gap-1.5 shadow-md active:scale-95 transition-all"
              >
                <Play className="w-3 h-3 fill-current" />
                <span>Launch Auto-Work</span>
              </button>
            </div>

            {/* Drag & Drop Visual Pipeline Canvas */}
            <div
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, workflowNodes.length - 1)}
              className="space-y-3 p-4 rounded-xl bg-zinc-50 dark:bg-black/80 border border-zinc-200 dark:border-zinc-800 relative min-h-[460px]"
            >
              <div className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-2 flex items-center justify-between">
                <span>Drag handle (⋮⋮) to reorder flow execution</span>
                <span>{workflowNodes.length} Blocks in Flow</span>
              </div>

              {workflowNodes.map((node, index) => {
                const isSelected = node.id === selectedNodeId;
                const isTrigger = node.type === 'trigger';
                const isCondition = node.type === 'condition';
                const isDelay = node.type === 'delay';

                return (
                  <React.Fragment key={node.id}>
                    <div
                      draggable
                      onDragStart={(e) => handleDragStart(e, index)}
                      onDragOver={handleDragOver}
                      onDrop={(e) => handleDrop(e, index)}
                      onClick={() => setSelectedNodeId(node.id)}
                      className={`p-3.5 rounded-lg transition-all cursor-pointer flex items-center justify-between gap-3 border shadow-md relative ${
                        isSelected
                          ? 'bg-white dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800 ring-2 ring-zinc-300 dark:ring-zinc-700'
                          : 'bg-zinc-50 dark:bg-black border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:border-zinc-700'
                      }`}
                    >
                      {/* Drag Handle & Icon */}
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className="text-zinc-400 dark:text-zinc-500 hover:text-zinc-700 dark:text-zinc-200 cursor-grab active:cursor-grabbing p-1"
                          title="Drag to reorder"
                        >
                          <GripVertical className="w-4 h-4" />
                        </div>

                        <div
                          className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold text-xs shrink-0 ${
                            isTrigger
                              ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800'
                              : isCondition
                              ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-800'
                              : isDelay
                              ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-800'
                              : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800'
                          }`}
                        >
                          {isTrigger ? (
                            <Zap className="w-4 h-4" />
                          ) : isCondition ? (
                            <Filter className="w-4 h-4" />
                          ) : isDelay ? (
                            <Timer className="w-4 h-4" />
                          ) : (
                            <MessageSquare className="w-4 h-4" />
                          )}
                        </div>

                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-[9px] font-mono px-1.5 py-0.2 rounded font-bold uppercase bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400">
                              Step {index + 1} • {node.type}
                            </span>
                            <h4 className="font-bold text-xs text-zinc-900 dark:text-zinc-50 truncate">{node.title}</h4>
                          </div>
                          <p className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-0.5 truncate">{node.subtitle}</p>
                        </div>
                      </div>

                      {/* Right node actions */}
                      <div className="flex items-center gap-1 shrink-0">
                        {workflowNodes.length > 1 && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteNode(node.id);
                            }}
                            className="p-1 text-zinc-500 dark:text-zinc-400 hover:text-red-600 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 transition-colors"
                            title="Delete this block"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <ChevronRight className={`w-4 h-4 ${isSelected ? 'text-zinc-700 dark:text-zinc-200' : 'text-zinc-400 dark:text-zinc-500'}`} />
                      </div>
                    </div>

                    {/* Flow Connector Line between nodes */}
                    {index < workflowNodes.length - 1 && (
                      <div className="flex justify-center my-0.5">
                        <div className="w-0.5 h-4 bg-[var(--vm-surface)] rounded flex items-center justify-center">
                          <ArrowDown className="w-2.5 h-2.5 text-zinc-500 dark:text-zinc-400" />
                        </div>
                      </div>
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </div>

          {/* Col 9-12: Right Node Configuration Inspector */}
          <div className="lg:col-span-4 space-y-4">
            <div className="p-4 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-4 sticky top-4 shadow-xl">
              <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-3">
                <div className="flex items-center gap-2">
                  <Settings2 className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />
                  <h3 className="font-extrabold text-xs text-zinc-900 dark:text-zinc-50 uppercase tracking-wider">
                    Block Inspector
                  </h3>
                </div>
                {selectedNode && (
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-zinc-50 dark:bg-black text-zinc-800 dark:text-zinc-100 border border-zinc-200 dark:border-zinc-800 font-bold uppercase">
                    {selectedNode.type}
                  </span>
                )}
              </div>

              {selectedNode ? (
                <div className="space-y-3.5 text-xs">
                  <div>
                    <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block mb-1">
                      Block Label
                    </label>
                    <input
                      type="text"
                      value={selectedNode.title}
                      onChange={(e) => {
                        const updated = workflowNodes.map((n) =>
                          n.id === selectedNode.id ? { ...n, title: e.target.value } : n
                        );
                        setWorkflowNodes(updated);
                      }}
                      className="w-full px-3 py-1.5 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-300 dark:border-zinc-700 text-xs text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  {/* CONFIGURATION BASED ON NODE TYPE */}
                  {selectedNode.type === 'trigger' && (
                    <div className="space-y-3 pt-1">
                      <div>
                        <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block mb-1">
                          Trigger Event
                        </label>
                        <select
                          value={selectedNode.config.targetStage || 'FEE_PENDING'}
                          onChange={(e) => {
                            const updated = workflowNodes.map((n) =>
                              n.id === selectedNode.id
                                ? { ...n, config: { ...n.config, targetStage: e.target.value } }
                                : n
                            );
                            setWorkflowNodes(updated);
                          }}
                          className="w-full px-3 py-1.5 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-300 dark:border-zinc-700 text-xs text-zinc-900 dark:text-zinc-50 focus:outline-none"
                        >
                          <option value="FEE_PENDING">⚡ Student reaches FEE_PENDING stage</option>
                          <option value="DOCUMENTS_PENDING">⚡ Student reaches DOCUMENTS_PENDING stage</option>
                          <option value="NEW">⚡ New Inbound Student Lead Ingestion</option>
                          <option value="INTERESTED">⚡ Student reviewed brochure (INTERESTED)</option>
                          <option value="ADMISSION_CONFIRMED">⚡ Enrollment Confirmed (PRN Generated)</option>
                          <option value="ALL">⚡ All Active Pipeline Leads</option>
                        </select>
                      </div>

                      <div className="p-3 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-[11px] text-zinc-500 dark:text-zinc-400 leading-relaxed">
                        This trigger runs continuously across all matching leads in Vidya Marg CRM.
                      </div>
                    </div>
                  )}

                  {selectedNode.type === 'condition' && (
                    <div className="space-y-3 pt-1">
                      <div>
                        <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block mb-1">
                          Minimum Lead Score Filter
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={100}
                          value={selectedNode.config.minScore || 70}
                          onChange={(e) => {
                            const updated = workflowNodes.map((n) =>
                              n.id === selectedNode.id
                                ? { ...n, config: { ...n.config, minScore: parseInt(e.target.value) || 0 } }
                                : n
                            );
                            setWorkflowNodes(updated);
                          }}
                          className="w-full px-3 py-1.5 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-300 dark:border-zinc-700 text-xs text-zinc-900 dark:text-zinc-50 focus:outline-none font-mono"
                        />
                        <span className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-0.5 block">
                          Targets students with lead score &gt;= {selectedNode.config.minScore || 70} (Hot/Warm)
                        </span>
                      </div>

                      <div className="flex items-center justify-between p-2.5 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800">
                        <span className="text-zinc-700 dark:text-zinc-200 text-[11px]">Require 10-Digit Mobile Number</span>
                        <input
                          type="checkbox"
                          checked={selectedNode.config.onlyWithPhone !== false}
                          onChange={(e) => {
                            const updated = workflowNodes.map((n) =>
                              n.id === selectedNode.id
                                ? { ...n, config: { ...n.config, onlyWithPhone: e.target.checked } }
                                : n
                            );
                            setWorkflowNodes(updated);
                          }}
                          className="rounded text-zinc-700 dark:text-zinc-200 focus:ring-0"
                        />
                      </div>
                    </div>
                  )}

                  {selectedNode.type === 'delay' && (
                    <div className="space-y-3 pt-1">
                      <div>
                        <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block mb-1">
                          Interval Delay (Seconds between Students)
                        </label>
                        <select
                          value={selectedNode.config.delaySeconds || 4}
                          onChange={(e) => {
                            const val = parseInt(e.target.value, 10);
                            const updated = workflowNodes.map((n) =>
                              n.id === selectedNode.id
                                ? { ...n, config: { ...n.config, delaySeconds: val } }
                                : n
                            );
                            setWorkflowNodes(updated);
                          }}
                          className="w-full px-3 py-1.5 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-300 dark:border-zinc-700 text-xs text-zinc-900 dark:text-zinc-50 focus:outline-none"
                        >
                          <option value="3">3 Seconds (Fast)</option>
                          <option value="4">4 Seconds (Recommended Balanced)</option>
                          <option value="6">6 Seconds (Safe Browser Throttle)</option>
                          <option value="10">10 Seconds (Ultra-Safe Anti-Spam)</option>
                        </select>
                      </div>

                      <div className="p-3 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-[11px] text-zinc-500 dark:text-zinc-400 leading-relaxed">
                        This timer controls the cadence when running Auto-Work mode so WhatsApp Web has ample time to initialize without browser throttling.
                      </div>
                    </div>
                  )}

                  {selectedNode.type === 'action' && (
                    <div className="space-y-3 pt-1">
                      <div>
                        <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block mb-1 flex items-center justify-between">
                          <span>WhatsApp Web Message Template</span>
                          <span className="text-zinc-700 dark:text-zinc-200 font-mono">Dynamic Tags</span>
                        </label>
                        <textarea
                          rows={6}
                          value={selectedNode.config.templateText || ''}
                          onChange={(e) => {
                            const updated = workflowNodes.map((n) =>
                              n.id === selectedNode.id
                                ? { ...n, config: { ...n.config, templateText: e.target.value } }
                                : n
                            );
                            setWorkflowNodes(updated);
                          }}
                          className="w-full p-2.5 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-300 dark:border-zinc-700 text-xs text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-blue-500 font-mono leading-relaxed"
                          placeholder="Write message template with {student_name}, {course}, {university}, {fee}..."
                        />
                        <div className="text-[10px] text-zinc-500 dark:text-zinc-400 flex flex-wrap gap-1 mt-1">
                          <code className="bg-zinc-50 dark:bg-black px-1 rounded text-zinc-800 dark:text-zinc-100">&#123;student_name&#125;</code>
                          <code className="bg-zinc-50 dark:bg-black px-1 rounded text-zinc-800 dark:text-zinc-100">&#123;course&#125;</code>
                          <code className="bg-zinc-50 dark:bg-black px-1 rounded text-zinc-800 dark:text-zinc-100">&#123;university&#125;</code>
                          <code className="bg-zinc-50 dark:bg-black px-1 rounded text-zinc-800 dark:text-zinc-100">&#123;fee&#125;</code>
                          <code className="bg-zinc-50 dark:bg-black px-1 rounded text-zinc-800 dark:text-zinc-100">&#123;student_id&#125;</code>
                        </div>
                      </div>

                      <div className="p-2.5 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-zinc-700 dark:text-zinc-200 text-[11px] font-semibold">Auto-Advance Lead Stage</span>
                          <input
                            type="checkbox"
                            checked={selectedNode.config.autoAdvanceStage || false}
                            onChange={(e) => {
                              const updated = workflowNodes.map((n) =>
                                n.id === selectedNode.id
                                  ? { ...n, config: { ...n.config, autoAdvanceStage: e.target.checked } }
                                  : n
                              );
                              setWorkflowNodes(updated);
                            }}
                            className="rounded text-zinc-700 dark:text-zinc-200 focus:ring-0"
                          />
                        </div>

                        {selectedNode.config.autoAdvanceStage && (
                          <select
                            value={selectedNode.config.nextStage || 'CONTACTED'}
                            onChange={(e) => {
                              const updated = workflowNodes.map((n) =>
                                n.id === selectedNode.id
                                  ? { ...n, config: { ...n.config, nextStage: e.target.value } }
                                  : n
                              );
                              setWorkflowNodes(updated);
                            }}
                            className="w-full px-2 py-1 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 text-xs text-zinc-900 dark:text-zinc-50"
                          >
                            <option value="CONTACTED">Move to CONTACTED</option>
                            <option value="COUNSELLING">Move to COUNSELLING</option>
                            <option value="DOCUMENTS_PENDING">Move to DOCUMENTS_PENDING</option>
                            <option value="FEE_PENDING">Move to FEE_PENDING</option>
                            <option value="FEE_PAID">Move to FEE_PAID</option>
                          </select>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="pt-2 border-t border-zinc-200 dark:border-zinc-800">
                    <button
                      onClick={handlePrepareRun}
                      className="w-full py-2.5 rounded-xl bg-[var(--vm-surface)] hover:from-zinc-800 hover:to-zinc-700 text-zinc-900 dark:text-zinc-50 font-bold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-zinc-200 dark:shadow-black/40 active:scale-95 transition-all"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>Launch Auto-Work Execution</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="text-center text-xs text-zinc-500 dark:text-zinc-400 py-8">
                  Click on any block in the canvas to configure its settings.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODE 2: AUTONOMOUS "AUTO-WORK" EXECUTION QUEUE */}
      {/* ========================================================= */}
      {viewMode === 'runner' && (
        <div className="space-y-4 animate-fadeIn">
          {/* Runner Control Header */}
          <div className="p-5 rounded-xl bg-[var(--vm-surface)] border border-zinc-200 dark:border-zinc-800 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xl">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`w-3 h-3 rounded-full ${isAutoWorking ? 'bg-zinc-700 animate-ping' : 'bg-slate-500'}`} />
                <h3 className="font-extrabold text-base text-zinc-900 dark:text-zinc-50">
                  Autonomous 1-by-1 WhatsApp Web Auto-Work Engine
                </h3>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 font-mono font-bold border border-zinc-200 dark:border-zinc-800">
                  {executingQueue.filter((q) => q.status === 'sent').length} / {executingQueue.length} Dispatched
                </span>
                {isAutoWorking && (
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 font-bold animate-pulse">
                    ⚡ Auto-Working Active
                  </span>
                )}
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 max-w-2xl">
                Processes each student in queue one by one: personalizes template, opens WhatsApp Web safely, and auto-records delivery in CRM timeline.
              </p>
            </div>

            {/* Auto-Work Main Controls */}
            <div className="flex items-center gap-2 flex-wrap">
              {isAutoWorking ? (
                <button
                  onClick={() => setIsAutoWorking(false)}
                  className="px-4 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black font-black text-xs flex items-center gap-1.5 shadow-lg shadow-zinc-200 dark:shadow-black/40 active:scale-95 transition-all"
                >
                  <Pause className="w-4 h-4 fill-current" />
                  <span>Pause Auto-Work</span>
                </button>
              ) : (
                <button
                  onClick={() => {
                    if (executingQueue.length === 0) return;
                    setIsAutoWorking(true);
                    setCountdownRemaining(autoWorkDelaySeconds);
                  }}
                  disabled={executingQueue.length === 0 || executingQueue.every((q) => q.status === 'sent')}
                  className="px-4 py-2.5 rounded-xl bg-[var(--vm-surface)] hover:from-zinc-800 hover:to-zinc-700 text-white font-black text-xs flex items-center gap-1.5 shadow-lg shadow-zinc-200 dark:shadow-black/40 active:scale-95 transition-all disabled:opacity-50"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>▶️ Start Auto-Work (Auto Send Reminders 1-by-1)</span>
                </button>
              )}

              <button
                onClick={() => setViewMode('scheduler')}
                className="px-3.5 py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-100 text-xs font-semibold border border-zinc-300 dark:border-zinc-700 transition-colors"
              >
                Back to Scheduler
              </button>

              <button
                onClick={handlePrepareRun}
                className="p-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 text-xs border border-zinc-300 dark:border-zinc-700 transition-colors"
                title="Restart & Re-populate Queue"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Auto-Work Live Status Strip */}
          {isAutoWorking && (
            <div className="p-3.5 rounded-lg bg-[var(--vm-surface)] border border-zinc-300 dark:border-zinc-700 flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center font-mono font-black text-zinc-700 dark:text-zinc-200 text-sm">
                  {countdownRemaining}s
                </div>
                <div>
                  <div className="text-xs font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-1.5">
                    <span>Sending to Student {currentQueueIndex + 1} of {executingQueue.length}:</span>
                    <strong className="text-zinc-800 dark:text-zinc-100">
                      {executingQueue[currentQueueIndex]?.lead.studentName || 'Finished'}
                    </strong>
                  </div>
                  <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    Auto-triggering WhatsApp Web in {countdownRemaining}s... Interval is set to {autoWorkDelaySeconds}s for safe non-API delivery.
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleSkipQueueItem(currentQueueIndex)}
                  className="px-2.5 py-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 text-xs font-semibold flex items-center gap-1"
                >
                  <SkipForward className="w-3.5 h-3.5" />
                  <span>Skip</span>
                </button>
                <button
                  onClick={() => handleDispatchQueueItem(currentQueueIndex)}
                  className="px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:text-black dark:hover:bg-white text-xs font-bold flex items-center gap-1"
                >
                  <Zap className="w-3.5 h-3.5" />
                  <span>Send Immediately</span>
                </button>
              </div>
            </div>
          )}

          {/* Queue Progress Bar */}
          {executingQueue.length > 0 && (
            <div className="p-4 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-2">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-zinc-500 dark:text-zinc-400">
                  Auto-Work Progress: {executingQueue.filter((q) => q.status === 'sent').length} Sent • {executingQueue.filter((q) => q.status === 'skipped').length} Skipped • {executingQueue.filter((q) => q.status === 'pending').length} Remaining
                </span>
                <span className="text-zinc-700 dark:text-zinc-200 font-mono font-bold">
                  {Math.round(
                    (executingQueue.filter((q) => q.status === 'sent').length / (executingQueue.length || 1)) * 100
                  )}
                  % Completed
                </span>
              </div>
              <div className="w-full bg-zinc-50 dark:bg-black h-3 rounded-full overflow-hidden border border-zinc-200 dark:border-zinc-800">
                <div
                  className="bg-[var(--vm-surface)] h-full transition-all duration-300"
                  style={{
                    width: `${Math.round(
                      (executingQueue.filter((q) => q.status === 'sent').length / (executingQueue.length || 1)) * 100
                    )}%`,
                  }}
                />
              </div>
            </div>
          )}

          {/* Student Queue List & Live Audit Log */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Left 8 Cols: Queue Students */}
            <div className="lg:col-span-8 space-y-3">
              {executingQueue.length === 0 ? (
                <div className="p-12 text-center text-xs text-zinc-500 dark:text-zinc-400 bg-white dark:bg-zinc-950 rounded-xl border border-zinc-200 dark:border-zinc-800 space-y-3">
                  <Bot className="w-12 h-12 text-slate-700 mx-auto" />
                  <div className="text-sm font-bold text-zinc-900 dark:text-zinc-50">No Leads Match Active Automation Filter</div>
                  <p className="max-w-md mx-auto text-zinc-500 dark:text-zinc-400">
                    Check your trigger stage or minimum score criteria. All students might already be contacted or fee pending criteria might be adjusted.
                  </p>
                  <button
                    onClick={() => setViewMode('scheduler')}
                    className="px-4 py-2 rounded-xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black font-bold text-xs"
                  >
                    View Bulk Message Scheduler
                  </button>
                </div>
              ) : (
                executingQueue.map((item, idx) => {
                  const isCurrent = idx === currentQueueIndex && item.status === 'pending';
                  const isSent = item.status === 'sent';
                  const isSkipped = item.status === 'skipped';

                  return (
                    <div
                      key={item.lead.id}
                      className={`p-4 rounded-lg border transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                        isCurrent
                          ? 'bg-white dark:bg-zinc-950 border-zinc-300 dark:border-zinc-700 ring-2 ring-zinc-200 dark:ring-zinc-800 shadow-lg'
                          : isSent
                          ? 'bg-zinc-50 dark:bg-black/80 border-zinc-200 dark:border-zinc-800 opacity-75'
                          : 'bg-zinc-50 dark:bg-black border-zinc-200 dark:border-zinc-800'
                      }`}
                    >
                      {/* Student Info */}
                      <div className="flex items-start gap-3 flex-1 min-w-0">
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm shrink-0 border ${
                            isSent
                              ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border-zinc-200 dark:border-zinc-800'
                              : isCurrent
                              ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 border-zinc-200 dark:border-zinc-800'
                              : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400 border-zinc-300 dark:border-zinc-700'
                          }`}
                        >
                          {isSent ? <Check className="w-5 h-5" /> : item.lead.studentName.charAt(0)}
                        </div>

                        <div className="space-y-1 min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-extrabold text-sm text-zinc-900 dark:text-zinc-50">{item.lead.studentName}</span>
                            <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-zinc-50 dark:bg-black text-zinc-800 dark:text-zinc-100 border border-zinc-200 dark:border-zinc-800 font-bold">
                              {item.lead.studentId}
                            </span>
                            <span className="text-xs font-mono font-bold text-zinc-700 dark:text-zinc-200">
                              +91 {item.lead.phone}
                            </span>
                            <span className="text-[10px] px-2 py-0.2 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border border-zinc-300 dark:border-zinc-700">
                              {item.lead.stage.replace(/_/g, ' ')}
                            </span>
                          </div>

                          <div className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
                            {item.lead.interestedCourse} • {item.lead.preferredUniversity} • Total: ₹{item.lead.totalFee.toLocaleString('en-IN')}
                          </div>

                          {/* Message Preview Box or Inline Editor */}
                          {editingQueueIndex === idx ? (
                            <div className="space-y-1.5 p-2 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800">
                              <div className="flex items-center justify-between text-[10px] text-zinc-700 dark:text-zinc-200 font-bold">
                                <span>Editing Message for {item.lead.studentName}:</span>
                                <span>Custom Mode</span>
                              </div>
                              <textarea
                                rows={4}
                                value={editingQueueText}
                                onChange={(e) => setEditingQueueText(e.target.value)}
                                className="w-full p-2 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 text-xs text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-blue-500 font-mono leading-relaxed"
                              />
                              <div className="flex justify-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => setEditingQueueIndex(null)}
                                  className="px-2.5 py-1 rounded bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 text-[10px]"
                                >
                                  Cancel
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setExecutingQueue((prev) =>
                                      prev.map((q, qIdx) =>
                                        qIdx === idx ? { ...q, formattedText: editingQueueText } : q
                                      )
                                    );
                                    setEditingQueueIndex(null);
                                  }}
                                  className="px-3 py-1 rounded bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:text-black dark:hover:bg-white text-[10px] font-bold"
                                >
                                  Save Message ✓
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="relative group">
                              <div className="p-2.5 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-[11px] font-sans text-zinc-700 dark:text-zinc-200 whitespace-pre-wrap max-h-24 overflow-y-auto leading-relaxed select-text">
                                {item.formattedText}
                              </div>
                              {!isSent && !isSkipped && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingQueueIndex(idx);
                                    setEditingQueueText(item.formattedText);
                                  }}
                                  className="absolute top-2 right-2 px-2 py-0.5 rounded bg-white dark:bg-zinc-950 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 border border-zinc-300 dark:border-zinc-700 text-[10px] font-bold flex items-center gap-1 opacity-80 hover:opacity-100 shadow-sm transition-all"
                                  title="Edit or customize this student's message before dispatch"
                                >
                                  <Edit3 className="w-3 h-3" />
                                  <span>Edit</span>
                                </button>
                              )}
                            </div>
                          )}

                          {/* Campaign Attachments Preview in Runner */}
                          {activeCampaignBeingRun?.attachments && activeCampaignBeingRun.attachments.length > 0 && (
                            <div className="flex items-center gap-1.5 flex-wrap pt-1">
                              <span className="text-[10px] text-zinc-500 dark:text-zinc-400 font-bold uppercase tracking-wider">
                                Attached ({activeCampaignBeingRun.attachments.length}):
                              </span>
                              {activeCampaignBeingRun.attachments.map((att, attIdx) => (
                                <a
                                  key={attIdx}
                                  href={att.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-zinc-50 dark:bg-black hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:border-zinc-700 text-[11px] transition-colors"
                                  title={`Open ${att.name}`}
                                >
                                  {att.type === 'image' && <Image className="w-3 h-3 text-pink-400" />}
                                  {att.type === 'video' && <Video className="w-3 h-3 text-zinc-600 dark:text-zinc-300" />}
                                  {att.type === 'link' && <Link className="w-3 h-3 text-zinc-600 dark:text-zinc-300" />}
                                  {att.type === 'file' && <FileText className="w-3 h-3 text-zinc-700 dark:text-zinc-200" />}
                                  <span className="truncate max-w-[140px] font-medium">{att.name}</span>
                                </a>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Action Dispatcher Button */}
                      <div className="flex items-center gap-2 shrink-0 self-end md:self-auto">
                        {isSent ? (
                          <div className="text-right">
                            <span className="px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 font-bold text-xs flex items-center gap-1 border border-zinc-200 dark:border-zinc-800">
                              <CheckCheck className="w-4 h-4" />
                              <span>Dispatched ✓</span>
                            </span>
                            {item.sentAt && (
                              <div className="text-[10px] text-zinc-500 dark:text-zinc-400 font-mono mt-0.5">
                                at {item.sentAt}
                              </div>
                            )}
                          </div>
                        ) : isSkipped ? (
                          <span className="px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400 font-bold text-xs">
                            Skipped
                          </span>
                        ) : (
                          <>
                            <button
                              onClick={() => handleSkipQueueItem(idx)}
                              className="px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 text-xs font-semibold border border-zinc-300 dark:border-zinc-700"
                            >
                              Skip
                            </button>

                            <button
                              onClick={() => handleDispatchQueueItem(idx)}
                              className="px-4 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:text-black dark:hover:bg-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-zinc-200 dark:shadow-black/40 active:scale-95 transition-all"
                              title="Open in WhatsApp Web and record in CRM"
                            >
                              <Laptop className="w-3.5 h-3.5" />
                              <span>Send Now ↗</span>
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Right 4 Cols: Live Auto-Work Audit Feed */}
            <div className="lg:col-span-4 space-y-3">
              <div className="p-4 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-3 shadow-md sticky top-4">
                <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-2">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />
                    <span className="font-bold text-xs text-zinc-900 dark:text-zinc-50 uppercase tracking-wider">
                      Auto-Work Execution Log
                    </span>
                  </div>
                  <span className="text-[10px] text-zinc-700 dark:text-zinc-200 font-mono font-bold">Live Stream</span>
                </div>

                <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
                  {auditLogs.length === 0 ? (
                    <div className="text-center text-xs text-zinc-500 dark:text-zinc-400 py-6">
                      Execution events will appear here once Auto-Work starts.
                    </div>
                  ) : (
                    auditLogs.map((log) => (
                      <div
                        key={log.id}
                        className={`p-2.5 rounded-xl text-xs border leading-relaxed ${
                          log.type === 'success'
                            ? 'bg-zinc-100 dark:bg-zinc-900/20 border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300'
                            : log.type === 'skip'
                            ? 'bg-zinc-50 dark:bg-black border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400'
                            : 'bg-zinc-50 dark:bg-black border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-200'
                        }`}
                      >
                        <div className="flex items-center justify-between text-[10px] text-zinc-500 dark:text-zinc-400 mb-0.5">
                          <span>{log.type === 'success' ? 'Dispatched' : log.type === 'skip' ? 'Skipped' : 'System'}</span>
                          <span className="font-mono">{log.time}</span>
                        </div>
                        <div>{log.text}</div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODE 3: READY-MADE BLUEPRINTS */}
      {/* ========================================================= */}
      {viewMode === 'templates' && (
        <div className="space-y-4 animate-fadeIn">
          <div className="text-xs text-zinc-500 dark:text-zinc-400">
            Select any pre-configured automation flow to load into the visual builder canvas:
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              {
                id: 'blueprint-fee',
                title: 'Fee Due 0% EMI Auto-Reminder Queue (WhatsApp Web)',
                desc: 'Dispatches personalized EMI calculation and payment links to students in FEE_PENDING stage one-by-one.',
              },
              {
                id: 'blueprint-docs',
                title: 'Pending Documents Checklist 1-by-1 Follow-up',
                desc: 'Reminds students who submitted applications to upload 10th/12th/Graduation marksheets on WhatsApp.',
              },
              {
                id: 'blueprint-welcome',
                title: 'New Lead Instant Welcome & Prospectus Dispatch',
                desc: 'Sends welcome intro, NAAC A++ accreditation proof, and scholarship seat reservation right after lead expresses interest.',
              },
            ].map((bp) => (
              <div
                key={bp.id}
                className="p-5 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 hover:border-zinc-200 dark:border-zinc-800 transition-all flex flex-col justify-between space-y-4 shadow-md group"
              >
                <div className="space-y-2">
                  <div className="w-9 h-9 rounded-xl bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center font-bold">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <h3 className="font-extrabold text-sm text-zinc-900 dark:text-zinc-50 group-hover:text-zinc-800 dark:hover:text-zinc-100 dark:text-zinc-100 transition-colors">
                    {bp.title}
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">{bp.desc}</p>
                </div>

                <div className="space-y-2 pt-2 border-t border-zinc-200 dark:border-zinc-800">
                  <div className="text-[10px] text-zinc-500 dark:text-zinc-400 font-mono">
                    Steps: Trigger ➔ Condition ➔ Delay ➔ WhatsApp Web
                  </div>
                  <button
                    onClick={() => {
                      setViewMode('builder');
                    }}
                    className="w-full py-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 group-hover:bg-zinc-900 group-hover:text-white text-zinc-800 dark:text-zinc-100 text-xs font-bold transition-all"
                  >
                    Load into Visual Canvas ➔
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL 1: ADD CUSTOM CAMPAIGN VARIABLE MODAL */}
      {/* ========================================================= */}
      {showAddVarModal && (
        <div className="fixed inset-0 z-50 bg-zinc-50 dark:bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto animate-fadeIn">
          <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl max-w-lg w-full p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center font-bold">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-sm sm:text-base text-zinc-900 dark:text-zinc-50">Create Custom Variable</h3>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400">Dynamic placeholder for personalized bulk messages</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAddVarModal(false)}
                className="p-1.5 rounded-xl text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateCustomVariable} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-zinc-700 dark:text-zinc-200 block mb-1">
                  Variable Placeholder Key (Tag) *
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2 text-xs font-mono text-zinc-700 dark:text-zinc-200 font-bold">&#123;</span>
                  <input
                    type="text"
                    required
                    value={newVarKey}
                    onChange={(e) => setNewVarKey(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '_'))}
                    placeholder="e.g. discount_offer, interview_slot, mentor_name"
                    className="w-full pl-6 pr-6 py-2 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-50 placeholder-slate-600 font-mono focus:outline-none focus:border-blue-500"
                  />
                  <span className="absolute right-3 top-2 text-xs font-mono text-zinc-700 dark:text-zinc-200 font-bold">&#125;</span>
                </div>
                <span className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-1 block">
                  Lowercase letters, digits and underscores only. Used as tag in template.
                </span>
              </div>

              <div>
                <label className="text-xs font-bold text-zinc-700 dark:text-zinc-200 block mb-1">
                  Display Label / Description *
                </label>
                <input
                  type="text"
                  required
                  value={newVarLabel}
                  onChange={(e) => setNewVarLabel(e.target.value)}
                  placeholder="e.g. Scholarship Concession Amount"
                  className="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-50 placeholder-slate-600 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-zinc-700 dark:text-zinc-200 block mb-1">
                  Default Fallback Value
                </label>
                <input
                  type="text"
                  value={newVarFallback}
                  onChange={(e) => setNewVarFallback(e.target.value)}
                  placeholder="e.g. Flat ₹5,000 Early Bird Scholarship"
                  className="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-50 placeholder-slate-600 focus:outline-none focus:border-blue-500"
                />
                <span className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-1 block">
                  Inserted when a recipient has no specific value assigned.
                </span>
              </div>

              {/* Quick Preset Ideas */}
              <div className="space-y-1.5 p-3 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-[11px]">
                <span className="text-zinc-500 dark:text-zinc-400 font-bold uppercase text-[10px] block">Quick Inspiration:</span>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {[
                    { key: 'scholarship_amount', label: 'Scholarship Concession', fallback: '₹5,000 Early Offer' },
                    { key: 'interview_slot', label: 'Counselling Slot', fallback: 'Tomorrow at 11:30 AM' },
                    { key: 'mentor_name', label: 'Assigned Academic Mentor', fallback: 'Senior Academic Advisor' },
                    { key: 'fee_deadline', label: 'Fee Concession Deadline', fallback: 'This Saturday, 5:00 PM' },
                  ].map((preset) => (
                    <button
                      type="button"
                      key={preset.key}
                      onClick={() => {
                        setNewVarKey(preset.key);
                        setNewVarLabel(preset.label);
                        setNewVarFallback(preset.fallback);
                      }}
                      className="px-2 py-0.5 rounded bg-white dark:bg-zinc-950 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 border border-zinc-200 dark:border-zinc-800 text-[10px] font-mono"
                    >
                      +{preset.key}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-zinc-200 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => setShowAddVarModal(false)}
                  className="px-4 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!newVarKey.trim()}
                  className="px-5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black text-xs font-bold flex items-center gap-1.5 shadow-md disabled:opacity-50"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Create & Insert Tag</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL 2: CSV / EXCEL CONTACT IMPORT PREVIEW MODAL */}
      {/* ========================================================= */}
      {showCsvModal && csvImportPreview && (
        <div className="fixed inset-0 z-50 bg-zinc-50 dark:bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto animate-fadeIn">
          <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl max-w-2xl w-full p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center font-bold">
                  <FileSpreadsheet className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-sm sm:text-base text-zinc-900 dark:text-zinc-50">CSV Contact Upload Preview</h3>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400">File: {csvImportPreview.fileName}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowCsvModal(false)}
                className="p-1.5 rounded-xl text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Stat Counters */}
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-3 rounded-lg bg-zinc-100 dark:bg-zinc-900/30 border border-zinc-200 dark:border-zinc-800">
                <div className="text-xl font-black text-zinc-700 dark:text-zinc-200 font-mono">
                  {csvImportPreview.validRows.length}
                </div>
                <div className="text-[10px] text-zinc-600 dark:text-zinc-300 font-bold uppercase mt-0.5">Valid Qualified Contacts</div>
              </div>

              <div className="p-3 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800">
                <div className="text-xl font-black text-zinc-700 dark:text-zinc-200 font-mono">
                  {csvImportPreview.duplicateCount}
                </div>
                <div className="text-[10px] text-zinc-500 dark:text-zinc-400 font-bold uppercase mt-0.5">Duplicates Filtered</div>
              </div>

              <div className="p-3 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800">
                <div className="text-xl font-black text-red-600 font-mono">
                  {csvImportPreview.invalidCount}
                </div>
                <div className="text-[10px] text-zinc-500 dark:text-zinc-400 font-bold uppercase mt-0.5">Invalid Rows Skipped</div>
              </div>
            </div>

            {/* Table Preview */}
            <div className="space-y-1.5">
              <div className="text-xs font-bold text-zinc-700 dark:text-zinc-200 flex items-center justify-between">
                <span>Top Detected Contacts (Sample):</span>
                <span className="text-[10px] text-zinc-500 dark:text-zinc-400">Auto-mapped from CSV headers</span>
              </div>
              <div className="max-h-48 overflow-y-auto rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-black">
                <table className="w-full text-left text-xs">
                  <thead className="bg-white dark:bg-zinc-950 text-zinc-500 dark:text-zinc-400 text-[10px] uppercase font-bold sticky top-0">
                    <tr>
                      <th className="p-2">#</th>
                      <th className="p-2">Name</th>
                      <th className="p-2">Phone</th>
                      <th className="p-2">Course</th>
                      <th className="p-2">Custom Note / Vars</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-900 text-zinc-700 dark:text-zinc-200 text-[11px]">
                    {csvImportPreview.validRows.slice(0, 8).map((row, idx) => (
                      <tr key={idx} className="hover:bg-zinc-50 dark:hover:bg-zinc-900 dark:bg-black">
                        <td className="p-2 text-zinc-500 dark:text-zinc-400 font-mono">{idx + 1}</td>
                        <td className="p-2 font-bold text-zinc-900 dark:text-zinc-50">{row.studentName}</td>
                        <td className="p-2 font-mono text-zinc-700 dark:text-zinc-200">+91 {row.phone}</td>
                        <td className="p-2">{row.interestedCourse}</td>
                        <td className="p-2 text-[10px] text-zinc-800 dark:text-zinc-100 font-mono truncate max-w-[140px]">
                          {row.notes?.[0] || '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-zinc-200 dark:border-zinc-800">
              <button
                type="button"
                onClick={() => setShowCsvModal(false)}
                className="px-4 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setManualRecipientsList((prev) => [...prev, ...csvImportPreview.validRows]);
                  setCsvFeedbackMessage(`✅ Successfully imported ${csvImportPreview.validRows.length} contacts into campaign!`);
                  setShowCsvModal(false);
                  setTimeout(() => setCsvFeedbackMessage(null), 4000);
                }}
                className="px-5 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:text-black dark:hover:bg-white font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-zinc-200 dark:shadow-black/40"
              >
                <Check className="w-4 h-4" />
                <span>Confirm & Add {csvImportPreview.validRows.length} Contacts to Schedule</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL 3: INDIVIDUAL PERSON MESSAGE PERSONALIZATION MODAL */}
      {/* ========================================================= */}
      {editingPersonMessageLead && (
        <div className="fixed inset-0 z-50 bg-zinc-50 dark:bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto animate-fadeIn">
          <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl max-w-3xl w-full p-6 space-y-5 shadow-2xl">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center font-bold text-base">
                  {editingPersonMessageLead.studentName.charAt(0)}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-extrabold text-base text-zinc-900 dark:text-zinc-50">
                      {editingPersonMessageLead.studentName}
                    </h3>
                    <span className="text-xs font-mono text-zinc-700 dark:text-zinc-200 font-bold">
                      (+91 {editingPersonMessageLead.phone})
                    </span>
                  </div>
                  <div className="text-xs text-zinc-500 dark:text-zinc-400">
                    {editingPersonMessageLead.studentId} • {editingPersonMessageLead.interestedCourse} • {editingPersonMessageLead.preferredUniversity}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditingPersonMessageLead(null)}
                className="p-1.5 rounded-xl text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Mode Toggle: Global Template vs Custom Override */}
            <div className="p-3 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 flex items-center justify-between flex-wrap gap-2">
              <div className="space-y-0.5">
                <div className="text-xs font-bold text-zinc-900 dark:text-zinc-50">Dispatch Message Mode for this Person</div>
                <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  {useCustomOverrideForPerson
                    ? 'Using custom standalone message (overrides global campaign template)'
                    : 'Using campaign template with dynamic variables and personal note'}
                </div>
              </div>

              <div className="flex items-center p-1 bg-white dark:bg-zinc-950 rounded-xl border border-zinc-200 dark:border-zinc-800 text-xs">
                <button
                  type="button"
                  onClick={() => handleResetPersonMessageToTemplate()}
                  className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                    !useCustomOverrideForPerson
                      ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black shadow-sm'
                      : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50'
                  }`}
                >
                  Template + Personal Note
                </button>
                <button
                  type="button"
                  onClick={() => setUseCustomOverrideForPerson(true)}
                  className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                    useCustomOverrideForPerson
                      ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black shadow-sm'
                      : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50'
                  }`}
                >
                  ✏️ Custom Override Message
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Left Column: Message Editor & Notes */}
              <div className="space-y-3.5">
                {useCustomOverrideForPerson ? (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-bold text-zinc-700 dark:text-zinc-200">
                      <span>✏️ Custom Message Text (For this Person Only):</span>
                      <span className="text-[10px] text-zinc-500 dark:text-zinc-400 font-mono">
                        {editingPersonCustomText.length} chars
                      </span>
                    </div>
                    <textarea
                      rows={7}
                      value={editingPersonCustomText}
                      onChange={(e) => setEditingPersonCustomText(e.target.value)}
                      placeholder="Write exact message for this student..."
                      className="w-full p-3 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-50 font-sans focus:outline-none focus:border-blue-500 leading-relaxed"
                    />
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-bold text-zinc-800 dark:text-zinc-100">
                      <span>📌 Personal Note for this Person:</span>
                      <span className="text-[10px] text-zinc-500 dark:text-zinc-400">Replaces &#123;personal_note&#125;</span>
                    </div>
                    <textarea
                      rows={3}
                      value={editingPersonPersonalNote}
                      onChange={(e) => setEditingPersonPersonalNote(e.target.value)}
                      placeholder="e.g. Aapka 12th marksheet submit hona baki hai, kripya scan copy send karein."
                      className="w-full p-2.5 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-blue-500"
                    />
                    <div className="flex items-center gap-1 flex-wrap pt-0.5 text-[10px]">
                      <span className="text-zinc-500 dark:text-zinc-400">Quick Fill:</span>
                      <button
                        type="button"
                        onClick={() =>
                          setEditingPersonPersonalNote('Aapka 10th & 12th marksheet submission pending hai.')
                        }
                        className="px-2 py-0.5 rounded bg-zinc-50 dark:bg-black hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800"
                      >
                        + Marksheet Pending
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setEditingPersonPersonalNote('Aapke admission par ₹5,000 special scholarship offer approved hai.')
                        }
                        className="px-2 py-0.5 rounded bg-zinc-50 dark:bg-black hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800"
                      >
                        + ₹5,000 Scholarship
                      </button>
                    </div>
                  </div>
                )}

                {/* Per-Student Custom Variables Values */}
                {customVariablesList.length > 0 && (
                  <div className="space-y-2 p-3 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800">
                    <div className="text-[11px] font-bold text-zinc-700 dark:text-zinc-200 flex items-center justify-between">
                      <span>Custom Variable Values for this Student:</span>
                      <span className="text-[10px] text-zinc-500 dark:text-zinc-400">Overrides default fallback</span>
                    </div>
                    <div className="space-y-2">
                      {customVariablesList.map((cVar) => (
                        <div key={cVar.key} className="space-y-0.5">
                          <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 flex items-center justify-between">
                            <span>&#123;{cVar.key}&#125; ({cVar.label})</span>
                            <span className="text-[9px] text-zinc-500 dark:text-zinc-400 font-mono">Fallback: {cVar.fallback || 'none'}</span>
                          </label>
                          <input
                            type="text"
                            value={editingPersonCustomVars[cVar.key] || ''}
                            onChange={(e) =>
                              setEditingPersonCustomVars({
                                ...editingPersonCustomVars,
                                [cVar.key]: e.target.value,
                              })
                            }
                            placeholder={cVar.fallback || `Value for ${cVar.key}`}
                            className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-50 placeholder-slate-600 focus:outline-none focus:border-blue-500"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Right Column: Live Simulated WhatsApp Bubble */}
              <div className="space-y-2">
                <div className="text-xs font-bold text-zinc-700 dark:text-zinc-200 flex items-center gap-1.5">
                  <Laptop className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />
                  <span>Live WhatsApp Bubble for {editingPersonMessageLead.studentName}:</span>
                </div>

                <div className="p-4 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 space-y-3">
                  <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-2">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 font-bold text-xs flex items-center justify-center">
                        {editingPersonMessageLead.studentName.charAt(0)}
                      </div>
                      <div>
                        <div className="text-xs font-bold text-zinc-900 dark:text-zinc-50">{editingPersonMessageLead.studentName}</div>
                        <div className="text-[10px] text-zinc-500 dark:text-zinc-400 font-mono">+91 {editingPersonMessageLead.phone}</div>
                      </div>
                    </div>
                    <span className="text-[10px] text-zinc-500 dark:text-zinc-400 font-mono">{schedulerTime} IST</span>
                  </div>

                  <div className="p-3.5 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-50 font-sans leading-relaxed whitespace-pre-wrap select-text">
                    {useCustomOverrideForPerson && editingPersonCustomText.trim()
                      ? editingPersonCustomText
                      : formatTemplateForLead(
                          schedulerTemplateText,
                          editingPersonMessageLead,
                          editingPersonPersonalNote,
                          editingPersonCustomVars
                        )}

                    <div className="flex items-center justify-end gap-1 mt-2 text-[10px] text-zinc-500 dark:text-zinc-400 font-mono">
                      <span>{schedulerTime}</span>
                      <CheckCheck className="w-3.5 h-3.5 text-zinc-600 dark:text-zinc-300 inline" />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer Buttons */}
            <div className="flex items-center justify-between pt-3 border-t border-zinc-200 dark:border-zinc-800">
              <button
                type="button"
                onClick={handleResetPersonMessageToTemplate}
                className="px-3 py-1.5 rounded-xl text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 text-xs font-semibold hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 transition-colors"
              >
                Reset to Global Template
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditingPersonMessageLead(null)}
                  className="px-4 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSavePersonMessageModal}
                  className="px-5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:text-black dark:hover:bg-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-zinc-200 dark:shadow-black/40"
                >
                  <Check className="w-4 h-4" />
                  <span>Save Personalization for Student ✓</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL 4: ADD MEMBER / RECIPIENT TO CAMPAIGN (FROM CRM OR DIRECT) */}
      {/* ========================================================= */}
      {showAddMemberModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
          <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl w-full max-w-4xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden animate-fadeIn">
            {/* Header */}
            <div className="p-4 sm:p-5 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between bg-zinc-50 dark:bg-black/80">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center shadow-inner">
                  <UserPlus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
                    <span>Add Member to Campaign</span>
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800">
                      {allTargetRecipients.length} Active in Campaign
                    </span>
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                    Pick any candidate from CRM pipeline (even if not in any specific stage or milestone) or enter a new contact directly.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAddMemberModal(false)}
                className="p-2 rounded-xl text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Add ME Bar */}
            <div className="px-5 py-2.5 bg-[var(--vm-surface)] border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 font-bold text-xs flex items-center justify-center border border-zinc-200 dark:border-zinc-800">
                  <User className="w-3.5 h-3.5" />
                </div>
                <div>
                  <div className="text-xs font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-1.5">
                    <span>Logged In User (ME):</span>
                    <span className="text-zinc-700 dark:text-zinc-200 font-semibold">{currentUser.name}</span>
                    <span className="text-[10px] text-zinc-700 dark:text-zinc-200 font-mono font-bold">+91 {currentUserCleanPhone}</span>
                  </div>
                  <div className="text-[10px] text-zinc-500 dark:text-zinc-400">
                    Want to receive this broadcast on your phone or test personalized templates?
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleAddMeAsRecipient}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-sm ${
                  isMeInCampaign
                    ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black shadow-sky-500/20 font-black'
                    : 'bg-white dark:bg-zinc-950 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800'
                }`}
              >
                <User className="w-3.5 h-3.5" />
                <span>{isMeInCampaign ? '✓ ME Added in Campaign' : '+ Add ME to Campaign'}</span>
              </button>
            </div>

            {/* Sub-tabs: CRM Leads vs Direct / Custom Person */}
            <div className="px-5 pt-3 pb-0 bg-zinc-50 dark:bg-black/40 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setAddMemberTab('crm')}
                  className={`px-4 py-2 rounded-t-xl font-bold flex items-center gap-1.5 transition-all border-b-2 ${
                    addMemberTab === 'crm'
                      ? 'border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 bg-white dark:bg-zinc-950'
                      : 'border-transparent text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50'
                  }`}
                >
                  <Users className="w-4 h-4" />
                  <span>1. Pick from CRM Leads ({crmCandidatesInModal.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setAddMemberTab('direct')}
                  className={`px-4 py-2 rounded-t-xl font-bold flex items-center gap-1.5 transition-all border-b-2 ${
                    addMemberTab === 'direct'
                      ? 'border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 bg-white dark:bg-zinc-950'
                      : 'border-transparent text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50'
                  }`}
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>2. Add Direct / New Person</span>
                </button>
              </div>

              {addMemberTab === 'crm' && crmCandidatesInModal.length > 0 && (
                <button
                  type="button"
                  onClick={handleBulkAddMatchingCrmLeads}
                  className="px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800 text-xs font-bold flex items-center gap-1 transition-all mb-1 cursor-pointer"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  <span>+ Add All Filtered ({crmCandidatesInModal.length}) to Campaign</span>
                </button>
              )}
            </div>

            {/* Modal Body */}
            <div className="p-4 sm:p-5 flex-1 overflow-y-auto space-y-4">
              {/* TAB 1: PICK FROM CRM */}
              {addMemberTab === 'crm' && (
                <div className="space-y-3">
                  {/* Filter & Search Bar */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {/* Search by text */}
                    <div className="relative sm:col-span-1">
                      <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-zinc-500 dark:text-zinc-400" />
                      <input
                        type="text"
                        value={addMemberSearch}
                        onChange={(e) => setAddMemberSearch(e.target.value)}
                        placeholder="Search name, phone, student ID..."
                        className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-50 placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:border-blue-500"
                      />
                    </div>

                    {/* Stage Filter Dropdown */}
                    <div>
                      <select
                        value={addMemberStageFilter}
                        onChange={(e) => setAddMemberStageFilter(e.target.value)}
                        className="w-full px-3 py-1.5 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-800 dark:text-zinc-100 font-semibold focus:outline-none focus:border-blue-500"
                      >
                        <option value="ALL">Stage: Any Stage / Stage Independent</option>
                        <option value="NEW">Stage: NEW (Fresh Leads)</option>
                        <option value="HOT">Stage: HOT (High Intent)</option>
                        <option value="INTERESTED">Stage: INTERESTED</option>
                        <option value="COUNSELING">Stage: COUNSELING</option>
                        <option value="ELIGIBILITY_APPROVED">Stage: ELIGIBILITY APPROVED</option>
                        <option value="DOCUMENTS_PENDING">Stage: DOCUMENTS PENDING</option>
                        <option value="FEE_PENDING">Stage: FEE PENDING</option>
                        <option value="ENROLLED">Stage: ENROLLED</option>
                        <option value="COLD">Stage: COLD</option>
                      </select>
                    </div>

                    {/* University Filter Dropdown */}
                    <div>
                      <select
                        value={addMemberUniversityFilter}
                        onChange={(e) => setAddMemberUniversityFilter(e.target.value)}
                        className="w-full px-3 py-1.5 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-blue-500"
                      >
                        <option value="ALL">University: All Universities</option>
                        <option value="Amity University Online">Amity University Online</option>
                        <option value="Chandigarh University Online">Chandigarh University Online</option>
                        <option value="Manipal University Online">Manipal University Online</option>
                        <option value="Jain University Online">Jain University Online</option>
                      </select>
                    </div>
                  </div>

                  {/* List of CRM Leads */}
                  <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                    {crmCandidatesInModal.length === 0 ? (
                      <div className="text-center py-12 text-zinc-500 dark:text-zinc-400 text-xs space-y-1">
                        <Users className="w-8 h-8 mx-auto text-zinc-400 dark:text-zinc-500" />
                        <p className="font-semibold text-zinc-500 dark:text-zinc-400">No CRM leads found matching this filter.</p>
                        <p className="text-[11px]">Try searching by another name or select "Stage: Any Stage".</p>
                      </div>
                    ) : (
                      crmCandidatesInModal.map((lead) => {
                        const isIncluded = allTargetRecipients.some(
                          (r) => r.id === lead.id || r.studentId === lead.studentId
                        );

                        return (
                          <div
                            key={lead.id}
                            className={`p-3 rounded-lg border transition-all flex items-center justify-between gap-3 flex-wrap ${
                              isIncluded
                                ? 'bg-zinc-100 dark:bg-zinc-900/20 border-zinc-200 dark:border-zinc-800'
                                : 'bg-zinc-50 dark:bg-black/60 border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:border-zinc-700'
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <div
                                className={`w-9 h-9 rounded-xl font-bold text-xs flex items-center justify-center shrink-0 ${
                                  isIncluded
                                    ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800'
                                    : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400'
                                }`}
                              >
                                {lead.studentName.charAt(0)}
                              </div>
                              <div>
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="font-bold text-zinc-900 dark:text-zinc-50 text-xs">{lead.studentName}</span>
                                  <span className="text-[10px] text-zinc-500 dark:text-zinc-400 font-mono">({lead.studentId})</span>
                                  {lead.stage && (
                                    <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 font-mono border border-zinc-200 dark:border-zinc-800">
                                      Stage: {lead.stage}
                                    </span>
                                  )}
                                  {isIncluded && (
                                    <span className="text-[9px] px-2 py-0.2 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 font-bold border border-zinc-200 dark:border-zinc-800">
                                      In Campaign ✓
                                    </span>
                                  )}
                                </div>
                                <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                                  <span className="text-zinc-700 dark:text-zinc-200 font-mono font-bold">+91 {lead.phone}</span>
                                  <span> • {lead.interestedCourse} • {lead.preferredUniversity}</span>
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center gap-2">
                              {isIncluded ? (
                                <button
                                  type="button"
                                  onClick={() => handleRemoveRecipientFromCampaign(lead.id, lead.studentName)}
                                  className="px-3 py-1.5 rounded-xl bg-white dark:bg-zinc-950 hover:bg-red-50 text-zinc-500 dark:text-zinc-400 hover:text-red-600 border border-zinc-200 dark:border-zinc-800 hover:border-red-200 text-xs font-semibold flex items-center gap-1 transition-all"
                                >
                                  <Trash2 className="w-3.5 h-3.5 text-red-600" />
                                  <span>Remove</span>
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => handleAddCrmLeadToCampaign(lead)}
                                  className="px-3.5 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all"
                                >
                                  <Plus className="w-3.5 h-3.5" />
                                  <span>+ Add to Campaign</span>
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              )}

              {/* TAB 2: DIRECT / NEW PERSON FORM */}
              {addMemberTab === 'direct' && (
                <form onSubmit={handleAddDirectMemberFromModal} className="p-4 rounded-lg bg-zinc-50 dark:bg-black/60 border border-zinc-200 dark:border-zinc-800 space-y-4">
                  <div className="flex items-center gap-2 pb-2 border-b border-zinc-200 dark:border-zinc-800">
                    <UserPlus className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />
                    <div>
                      <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-50">Add New Candidate Contact</h4>
                      <p className="text-[10px] text-zinc-500 dark:text-zinc-400">Instantly register a contact into this campaign with optional personalized notes.</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block mb-1">
                        Full Name
                      </label>
                      <input
                        type="text"
                        value={modalDirectName}
                        onChange={(e) => setModalDirectName(e.target.value)}
                        placeholder="e.g. Vikas Sharma"
                        className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-50 placeholder-slate-600 focus:outline-none focus:border-blue-500"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block mb-1">
                        Mobile / WhatsApp Number (10 Digits) *
                      </label>
                      <input
                        type="tel"
                        value={modalDirectPhone}
                        onChange={(e) => setModalDirectPhone(e.target.value)}
                        placeholder="9876543210"
                        required
                        className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-50 placeholder-slate-600 focus:outline-none focus:border-blue-500 font-mono"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block mb-1">
                        Interested Degree / Course
                      </label>
                      <input
                        type="text"
                        value={modalDirectCourse}
                        onChange={(e) => setModalDirectCourse(e.target.value)}
                        placeholder="Online MBA, BCA, MCA..."
                        className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-50 placeholder-slate-600 focus:outline-none focus:border-blue-500"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block mb-1">
                        Preferred University
                      </label>
                      <input
                        type="text"
                        value={modalDirectUniversity}
                        onChange={(e) => setModalDirectUniversity(e.target.value)}
                        placeholder="Amity University Online, Chandigarh..."
                        className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-50 placeholder-slate-600 focus:outline-none focus:border-blue-500"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block mb-1">
                        Personal Note for this Candidate (Optional)
                      </label>
                      <input
                        type="text"
                        value={modalDirectNote}
                        onChange={(e) => setModalDirectNote(e.target.value)}
                        placeholder="e.g. Aapke documents verify ho gaye hain, 1st sem fee submit kijiye."
                        className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-50 placeholder-slate-600 focus:outline-none focus:border-blue-500"
                      />
                      <span className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-1 block">
                        Replaces &#123;personal_note&#125; in template for this candidate.
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-2 border-t border-zinc-200 dark:border-zinc-800">
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-zinc-200 dark:shadow-black/40 transition-all cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add Candidate to Campaign ✓</span>
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-between bg-zinc-50 dark:bg-black/80">
              <div className="text-xs text-zinc-500 dark:text-zinc-400">
                Active Campaign Recipients: <strong className="text-zinc-700 dark:text-zinc-200 font-mono">{allTargetRecipients.length}</strong>
              </div>
              <button
                type="button"
                onClick={() => setShowAddMemberModal(false)}
                className="px-5 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 font-bold text-xs transition-colors"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
