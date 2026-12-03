export type Role = 'SUPER_ADMIN' | 'ADMIN' | 'COUNSELLOR' | 'B2B_PARTNER';

export type LeadStage =
  | 'NEW'
  | 'CONTACTED'
  | 'QUALIFIED'
  | 'INTERESTED'
  | 'COUNSELLING'
  | 'APPLICATION_STARTED'
  | 'DOCUMENTS_PENDING'
  | 'DOCUMENT_VERIFICATION'
  | 'FEE_PENDING'
  | 'FEE_PAID'
  | 'ADMISSION_CONFIRMED'
  | 'LOST'
  | 'NOT_INTERESTED'
  | 'NO_RESPONSE'
  | 'DUPLICATE'
  | 'ALREADY_ADMITTED';

export type LeadSource =
  | 'Website'
  | 'Google Ads'
  | 'Meta Ads'
  | 'Instagram'
  | 'Facebook'
  | 'YouTube'
  | 'WhatsApp'
  | 'Organic Search'
  | 'Google Business'
  | 'B2B Partner'
  | 'Walk-in'
  | 'Referral'
  | 'Call'
  | 'Manual';

export type StudyMode = 'Online' | 'Distance' | 'Regular';

export type DocumentStatus = 'Pending Upload' | 'Uploaded' | 'Pending Verification' | 'Verified' | 'Rejected';

export type CommissionStatus = 'PENDING' | 'ELIGIBLE' | 'APPROVED' | 'PROCESSING' | 'PAID' | 'HOLD' | 'CANCELLED';

export type WhatsAppSenderMode = 'CENTRAL_DESK' | 'OWN_NUMBER';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatar?: string;
  phone?: string;
  partnerId?: string; // If role is B2B_PARTNER
  partnerBusinessName?: string;
  username?: string; // optional login alias (partners / custom IDs)
  assignedCourseTypes?: string[];
  assignedCenterCode?: string; // Branch/Center C-Channel link (e.g. 'VM01C')
  assignedCenterName?: string;
  status?: 'Active' | 'Inactive' | 'Suspended';
  admissionTarget?: number;
  designation?: string;
  department?: string;
  joiningDate?: string;
  // Multi-login & WhatsApp sender configuration
  whatsappSenderMode?: WhatsAppSenderMode;
  whatsappNumber?: string;
  whatsappDeviceName?: string;
  whatsappQrLinked?: boolean;
  mustChangePassword?: boolean; // set by server after admin created / reset the account
}

export type QuickReplyCategory =
  | 'FEES_AND_EMI'
  | 'DOCUMENTS'
  | 'ELIGIBILITY'
  | 'ADMISSION_STEPS'
  | 'GENERAL';

export interface QuickReply {
  id: string;
  title: string;
  shortcut: string; // e.g. "/welcome", "/emi", "/docs", "/fees", "/confirmed"
  category: QuickReplyCategory;
  content: string;
  tags?: string[];
  createdByRole?: Role;
  isSystem?: boolean;
}

export interface University {
  id: string;
  name: string;
  shortName: string;
  code: string;
  institutionType?: 'University' | 'College' | 'Institute';
  ownership?: 'Government' | 'Private' | 'Deemed' | 'Central' | 'State';
  establishedYear?: number | string;
  website: string; // Default: 'https://vidyamarg.com'
  admissionUrl?: string; // e.g. 'https://vidyamarg.com/apply/amity'
  resellerLink?: string; // Default: 'https://vidyamarg.com/apply/amity?ref=reseller'
  logo: string;
  coverImage?: string;
  banner?: string;
  campusPhotos?: string[];
  shortDescription?: string;
  description: string;
  status?: 'Active' | 'Inactive';
  isFavorite?: boolean;

  // Accreditation & Recognition
  ugcStatus: 'UGC-DEB Approved' | 'UGC Recognized' | 'AICTE Approved' | 'UGC-DEB Entitled' | string;
  naacGrade: 'A++' | 'A+' | 'A' | 'B++' | 'NA' | string;
  naacCgpa?: string;
  naacValidUntil?: string;
  aicteStatus?: string;
  nirfRank?: string;
  nirfCategory?: string;
  nirfYear?: string;
  nbaAccreditation?: string;
  otherApprovals?: string[];
  verificationSourceUrl?: string;
  lastVerifiedDate?: string;
  supportingCertificates?: string[];

  // Location & Contact
  country?: string;
  state: string;
  district?: string;
  city?: string;
  location: string;
  address?: string;
  pincode?: string;
  studyCentres?: string;
  googleMapsUrl?: string;
  contactPhone?: string;
  contactEmail?: string;
  contactPerson?: string;
  regionalOffices?: string[];

  // Admission & Marketing
  type: 'Central' | 'State' | 'Deemed' | 'Private' | 'Autonomous';
  studyModes?: StudyMode[];
  admissionCycle?: string;
  admissionStatus: 'Open' | 'Closing Soon' | 'Closed';
  applicationStart: string;
  applicationEnd: string;
  admissionEligibilitySummary?: string;
  scholarshipInfo?: string;
  prospectusUrl?: string;
  feeStructurePdfUrl?: string;
  placementReportPdfUrl?: string;
  brochureUrl?: string;
  displayOrder?: number;
  isFeatured?: boolean;
  totalCoursesCount: number;
}

export interface FeeVersion {
  version: string;
  effectiveFrom: string;
  effectiveTo?: string;
  totalFee: number;
  registrationFee: number;
  examFee: number;
  updatedBy: string;
}

export interface Course {
  id: string;
  universityId: string;
  universityName: string;
  title: string;
  code: string;
  degree?: string;
  streamSpecialization?: string;
  courseLevel?: 'UG' | 'PG' | 'Diploma' | 'Certificate' | 'Doctoral';
  mode: StudyMode;
  duration: string;
  minDuration?: string;
  maxDuration?: string;
  semesters?: number | string;
  studyLanguage?: string;
  intakeSeats?: string | number;
  courseStatus?: 'Active' | 'Inactive' | 'Upcoming' | 'Closed';

  // Eligibility & Admission
  eligibility: string;
  minQualification?: string;
  minMarks?: string;
  requiredSubjects?: string;
  entranceExam?: string;
  workExperience?: string;
  ageCriteria?: string;
  admissionStart?: string;
  admissionEnd?: string;
  requiredDocuments?: string[];
  applicationLink?: string;
  admissionProcess?: string;

  // Fees & Financial Details
  totalFee: number;
  registrationFee: number;
  applicationFee?: number;
  semesterFee: number;
  annualFee?: number;
  examFee: number;
  oneTimeCharges?: number;
  otherCharges?: number;
  scholarshipUpto: number;
  scholarshipEligibility?: string;
  scholarshipValidity?: string;
  emiAvailable: boolean;
  loanAvailable: boolean;
  loanPartners: string[];
  refundPolicyUrl?: string;
  feeCurrency?: string;
  effectiveFrom?: string;
  effectiveTo?: string;
  feeStructurePdf?: string;

  // Documents & Media
  brochureUrl: string;
  officialCourseUrl?: string;
  syllabusUrl?: string;
  curriculumSubjects?: string[];
  sampleCertificateUrl?: string;
  placementReportUrl?: string;
  thumbnailUrl?: string;
  promoVideoUrl?: string;
  description?: string;
  faqList?: { q: string; a: string }[];

  // Placement & Career
  placementAssistance?: string;
  averagePackage?: string;
  highestPackage?: string;
  placementRate?: string;
  hiringPartners?: string[];
  careerOpportunities?: string;
  internshipDetails?: string;
  placementDataYear?: string;

  feeHistory: FeeVersion[];
}

export interface StudentDocument {
  id: string;
  studentId: string;
  docType:
    | 'Aadhaar Card'
    | 'PAN Card'
    | 'Passport Photo'
    | 'Digital Signature'
    | '10th Marksheet'
    | '12th Marksheet'
    | 'Graduation Marksheet'
    | 'Graduation Certificate'
    | 'Migration Certificate'
    | 'Other';
  status: DocumentStatus;
  fileUrl?: string;
  fileName?: string;
  uploadedAt?: string;
  uploadedBy?: string;
  verifiedAt?: string;
  verifiedBy?: string;
  remarks?: string;
}

export interface PaymentRecord {
  id: string;
  studentId: string;
  leadId: string;
  type: 'Application Fee' | 'Registration Fee' | 'Semester Fee' | 'Full Fee' | 'EMI Payment';
  amount: number;
  paymentMode: 'UPI' | 'NetBanking' | 'Credit Card' | 'Debit Card' | 'Education Loan' | 'Cash / Bank Transfer';
  transactionId: string;
  date: string;
  status: 'Successful' | 'Pending' | 'Failed';
  universityName: string;
  courseTitle: string;
  receiptNumber: string;
}

export interface Application {
  id: string; // e.g. VM-APP-000245
  leadId: string;
  studentId: string;
  universityId: string;
  universityName: string;
  courseId: string;
  courseTitle: string;
  session: string; // e.g. July 2026 / Jan 2027
  status:
    | 'Application Started'
    | 'Documents Submitted'
    | 'Under University Review'
    | 'Conditional Offer Issued'
    | 'Fee Paid'
    | 'Admission Confirmed'
    | 'Rejected';
  enrollmentNo?: string;
  submittedAt: string;
  admittedAt?: string;
}

export interface ActivityLog {
  id: string;
  timestamp: string;
  type: 'status_change' | 'call' | 'whatsapp' | 'email' | 'note' | 'document' | 'payment' | 'assignment';
  title: string;
  description: string;
  performedBy: string;
  role: string;
}

export interface CallLog {
  id: string;
  timestamp: string;
  counsellor: string;
  durationSeconds: number;
  outcome: 'Answered - Interested' | 'Answered - Callback' | 'Switched Off' | 'Not Reachable' | 'Busy' | 'Wrong Number';
  notes: string;
}

export interface WhatsAppMessage {
  id: string;
  /** Epoch ms — preferred for sorting / accurate display (IST formatted on UI). */
  ts?: number;
  timestamp: string;
  sender: 'student' | 'counsellor' | 'system' | 'partner';
  message: string;
  status: 'pending' | 'sent' | 'delivered' | 'read' | 'failed';
  senderChannel?: 'CENTRAL_OFFICIAL_DESK' | 'COUNSELLOR_DIRECT' | 'PARTNER_OWN_WHATSAPP';
  senderNumber?: string;
  /** Deleted for everyone (WhatsApp revoke + CRM placeholder). */
  deleted?: boolean;
  /** Hidden only for the current CRM user ("Delete for me"). */
  deletedForMe?: boolean;
}

export interface EmailRecord {
  id: string;
  timestamp: string;
  subject: string;
  sender: string;
  recipient: string;
  body: string;
}

export interface FollowUpTask {
  id: string;
  leadId: string;
  studentName: string;
  phone: string;
  course: string;
  university: string;
  dueDate: string;
  dueTime: string;
  type: 'Call' | 'WhatsApp' | 'Email' | 'Document Verification' | 'Fee Follow-up' | 'Meeting';
  status: 'Pending' | 'Completed' | 'Overdue';
  priority: 'High' | 'Medium' | 'Low';
  counsellorId: string;
  counsellorName: string;
  remarks?: string;
}

export interface UTMParameters {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
  utm_term?: string;
}

export interface Lead {
  id: string; // Universal ID e.g. VM01P260001, VM01C260001
  studentId: string; // Universal ID e.g. VM01P260001, VM01C260001
  studentName: string;
  phone: string;
  whatsapp: string;
  email: string;
  dob?: string;
  gender?: 'Male' | 'Female' | 'Other';
  state: string;
  district: string;
  city: string;
  qualification: string;
  passingYear: string;
  percentage?: string;
  interestedCourse: string;
  preferredUniversity: string;
  budget: string;
  mode: StudyMode;
  source: LeadSource;
  partnerId?: string; // B2B Partner ID e.g. VM01P, VM02P
  partnerName?: string;
  centerCode?: string; // Own Center/Branch ID e.g. VM01C, VM02C
  channel?: 'P' | 'C'; // 'P' = Partner, 'C' = Center / Own Branch
  branchName?: string;
  utm?: UTMParameters;
  stage: LeadStage;
  leadScore: number; // 0 - 100
  scoreCategory: '🔥 HOT' | '🟡 WARM' | '🔵 COLD' | '⚪ UNQUALIFIED';
  assignedCounsellorId: string;
  assignedCounsellorName: string;
  createdAt: string;
  updatedAt: string;
  nextFollowUpDate?: string;
  nextFollowUpTime?: string;
  nextFollowUpType?: 'Call' | 'WhatsApp' | 'Email' | 'Document' | 'Payment' | 'Fee Follow-up' | 'Document Verification';
  totalFee: number;
  expectedCommission: number;
  applicationId?: string;
  notes: string[];
  activities: ActivityLog[];
  callLogs: CallLog[];
  whatsappHistory: WhatsAppMessage[];
  emails: EmailRecord[];
  documents: StudentDocument[];
  payments: PaymentRecord[];
  tags?: string[];
  enrollmentMilestone?: string;
  customVariables?: Record<string, string>;
  isManualOrImported?: boolean;
}

export interface B2BPartner {
  id: string; // Universal B2B ID e.g. VM01P, VM02P, VM03P
  partnerName: string;
  businessName: string;
  phone: string;
  whatsapp: string;
  email: string;
  state: string;
  district: string;
  address: string;
  username: string; // Login ID e.g. ABC0001
  password?: string; // Login password
  status: 'Active' | 'Deactive' | 'Under Review' | 'Suspended';
  joiningDate: string;
  totalLeadsCount: number;
  applicationsCount: number;
  admissionsCount: number;
  totalCommissionEarned: number;
  commissionPaid: number;
  commissionPending: number;
  pShareRate: string; // e.g. "60% of University Share" or "15% Course Fee"
  defaultPSharePercent?: number; // e.g. 15
  bankDetails?: {
    accountHolder: string;
    bankName: string;
    accountNumber: string;
    ifsc: string;
  };
}

export interface CenterBranch {
  code: string; // 'VM01C', 'VM02C', 'VM03C'
  unitNo: string; // '01', '02', '03'
  name: string; // 'Main Center (Head Office, Patna)' or 'Branch 2 (Ranchi Regional Center)'
  city: string;
  state: string;
  isHeadOffice?: boolean;
  address?: string;
  phone?: string;
  email?: string;
  managerName?: string;
  managerPhone?: string;
  managerEmail?: string;
  status?: 'Active' | 'Inactive' | 'Under Setup';
  counsellorsCount?: number;
  admissionsTarget?: number;
  establishedDate?: string;
  notes?: string;
}

export interface CommissionRule {
  id: string;
  universityId: string;
  universityName: string;
  courseId: string;
  courseTitle: string;
  partnerId?: string; // If specified, applies only to this partner (e.g. ABC or XYZ). If 'ALL' or empty, default for all partners.
  partnerName?: string;
  commissionBasis?: 'PERCENTAGE' | 'FIXED' | 'SLAB';
  calculationBasis?: 'Tuition Fee' | 'Net Eligible Fee' | 'Total Course Fee' | 'Fixed Amount';
  universityShareType: 'PERCENTAGE' | 'FIXED';
  universityShareValue: number; // e.g. 25 (%) or 20000 (INR)
  partnerPShareType: 'PERCENTAGE' | 'FIXED';
  partnerPShareValue: number; // e.g. 15 (%) or 12000 (INR)
  vidyaMargMarginValue: number; // e.g. 10 (%) or 8000 (INR)
  effectiveDate: string;
  effectiveStartDate?: string;
  effectiveEndDate?: string;
  eligibilityConditions?: string;
  minAdmissionsRequired?: number;
  approvalStatus?: 'Active' | 'Draft' | 'Under Review';
  status: 'Active' | 'Inactive';
  notes?: string;
  auditHistory?: { updatedBy: string; timestamp: string; action: string }[];
}

export interface CommissionTransaction {
  id: string;
  admissionId: string;
  studentName: string;
  studentLeadId: string;
  universityName: string;
  courseTitle: string;
  courseTotalFee: number;
  admissionDate: string;
  universityShareAmount: number;
  vidyaMargMarginAmount: number;
  partnerId?: string;
  partnerName?: string;
  partnerPShareAmount: number;
  status: CommissionStatus;
  receivedFromUniversityDate?: string;
  payoutDate?: string;
  payoutTransactionRef?: string;
  notes?: string;
}

export interface SourceROI {
  source: LeadSource;
  leadsCount: number;
  applicationsCount: number;
  admissionsCount: number;
  cost: number;
  revenue: number;
  roiLevel: 'High' | 'Medium' | 'Low' | 'Excellent';
  conversionRate: number;
}

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  time: string;
  read: boolean;
  type: 'lead' | 'partner' | 'doc' | 'payment' | 'commission' | 'followup' | 'system' | 'whatsapp';
  linkToLeadId?: string;
  studentName?: string;
  actorName?: string;
  priority?: 'low' | 'normal' | 'high' | 'urgent';
  createdAt?: string;
}

export type ImportModuleType =
  | 'universities'
  | 'courses'
  | 'course_fees'
  | 'scholarships'
  | 'partners'
  | 'commission_rules'
  | 'leads'
  | 'applications'
  | 'payments';

export interface ImportFieldMapping {
  csvHeader: string;
  crmField: string;
  required: boolean;
  sampleValue?: string;
}

export interface ImportPreviewRow {
  rowIndex: number;
  data: Record<string, any>;
  status: 'new' | 'update' | 'duplicate' | 'error';
  matchedId?: string;
  errors?: string[];
  warnings?: string[];
}

export interface ImportReportSummary {
  module: ImportModuleType;
  totalRows: number;
  successCount: number;
  updatedCount: number;
  skippedCount: number;
  failedCount: number;
  timestamp: string;
  downloadUrl?: string;
}
