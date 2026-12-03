import { Role } from './crm';

export type CampaignStatus =
  | 'DRAFT'
  | 'SCHEDULED'
  | 'READY_FOR_REVIEW'
  | 'IN_PROGRESS'
  | 'PAUSED'
  | 'SENT'
  | 'FAILED'
  | 'CANCELLED';

export type ScheduleRecurrence =
  | 'SEND_NOW'
  | 'SCHEDULE_ONCE'
  | 'DAILY'
  | 'WEEKLY'
  | 'CUSTOM';

export type CampaignCategory =
  | 'FEE_EMI'
  | 'DOCUMENT_VERIFICATION'
  | 'PROSPECTUS_INFO'
  | 'ADMISSION_DEADLINE'
  | 'WELCOME_ORIENTATION'
  | 'GENERAL_ANNOUNCEMENT';

export type MessageMode = 'TEXT_WITH_ATTACHMENTS' | 'SEPARATE_MESSAGES';

export type RecipientStatus =
  | 'PENDING'
  | 'SCHEDULED'
  | 'READY_FOR_REVIEW'
  | 'OPENED_IN_WHATSAPP'
  | 'SEND_ATTEMPTED'
  | 'CONFIRMED_SENT'
  | 'DELIVERY_CONFIRMED'
  | 'FAILED'
  | 'SKIPPED'
  | 'CANCELLED'
  | 'OPTED_OUT'
  | 'UNKNOWN_OUTCOME';

export type AttachmentType = 'photo' | 'video' | 'pdf' | 'doc' | 'xls' | 'link';

export interface WhatsAppAttachmentItem {
  id: string;
  type: AttachmentType;
  name: string;
  filename: string;
  url: string;
  sizeBytes: number;
  sizeFormatted: string;
  mimeType: string;
  caption?: string;
  thumbnailUrl?: string;
  createdAt: string;
  usedInCampaignIds?: string[];
}

export interface CampaignRecipient {
  id: string;
  campaignId: string;
  studentId: string;
  leadId?: string;
  studentName: string;
  phone: string; // E.164 or normalized (e.g., +91 9905086662)
  cleanDigits: string; // Only digits for WhatsApp link (e.g., 919905086662)
  maskedPhone: string;
  courseName: string;
  universityName: string;
  counsellorName: string;
  source: string;
  partnerId?: string;
  partnerBusinessName?: string;
  status: RecipientStatus;
  lastAttemptAt?: string;
  confirmedSentAt?: string;
  errorReason?: string;
  personalizedMessage: string;
  attachmentCount: number;
  retryCount: number;
  idempotencyKey: string;
}

export interface CampaignAuditLogEntry {
  id: string;
  campaignId: string;
  timestamp: string;
  operatorName: string;
  operatorRole: Role;
  action:
    | 'CREATED'
    | 'EDITED'
    | 'SCHEDULED'
    | 'PAUSED'
    | 'RESUMED'
    | 'CANCELLED'
    | 'CHAT_OPENED'
    | 'ATTEMPTED'
    | 'CONFIRMED_SENT'
    | 'SKIPPED'
    | 'FAILED'
    | 'RETRY_INITIATED';
  details: string;
  recipientStudentId?: string;
}

export interface WhatsAppCampaign {
  id: string;
  name: string;
  description: string;
  category: CampaignCategory;
  createdBy: string;
  createdByRole: Role;
  partnerId?: string; // If created by B2B partner, scoped to their students
  createdAt: string;
  updatedAt: string;
  status: CampaignStatus;
  scheduleType: ScheduleRecurrence;
  scheduledDate: string; // YYYY-MM-DD
  scheduledTime: string; // HH:mm
  endDate?: string;
  timezone: string; // e.g., 'Asia/Kolkata'
  permittedSendingHoursStart: string; // '09:00'
  permittedSendingHoursEnd: string; // '20:00'
  cadenceSeconds: number; // e.g., 3, 4, 6, 8
  messageMode: MessageMode;
  templateText: string;
  attachments: WhatsAppAttachmentItem[];
  recipients: CampaignRecipient[];
  stats: {
    total: number;
    queued: number;
    readyForReview: number;
    openedInWhatsApp: number;
    sendAttempted: number;
    confirmedSent: number;
    failed: number;
    skipped: number;
    cancelled: number;
    optedOut: number;
  };
  auditLogs: CampaignAuditLogEntry[];
}

export interface WhatsAppTemplate {
  id: string;
  title: string;
  category: string;
  description?: string;
  content: string;
  suggestedVariables: string[];
  attachments?: WhatsAppAttachmentItem[];
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  isSystem?: boolean;
}

export interface ContactImportResult {
  totalRows: number;
  validRecipients: Partial<CampaignRecipient>[];
  invalidNumbers: { row: number; rawValue: string; reason: string }[];
  duplicateCount: number;
  optedOutCount: number;
}

export interface OptOutContact {
  phone: string;
  studentName?: string;
  optedOutAt: string;
  reason?: string;
  source?: string;
}

export interface WhatsAppSchedulerSettings {
  defaultCountryCode: string;
  defaultTimezone: string;
  allowedSendingHoursStart: string;
  allowedSendingHoursEnd: string;
  dailyCampaignLimit: number;
  dailySentCountToday: number;
  lastDailyResetDate: string;
  maxRetryCount: number;
  maxFileSizeMB: number;
  defaultMessageSignature: string;
  defaultOptOutWording: string;
  operatorNotifications: boolean;
  sessionAvailabilityWarnings: boolean;
  cadenceThrottleSeconds: number;
}

export type WhatsAppSubView =
  | 'inbox'
  | 'scheduler'
  | 'campaigns'
  | 'templates'
  | 'contacts'
  | 'media'
  | 'calendar'
  | 'history'
  | 'failed'
  | 'settings';
