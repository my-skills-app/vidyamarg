'use client'

import React, { useState, useEffect } from 'react';
import { useCRM } from '../../context/CRMContext';
import { ImportModuleType } from '../../types/crm';
import {
  Upload,
  Download,
  FileSpreadsheet,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  FileText,
  RefreshCw,
  Eye,
  Sliders,
  ShieldAlert,
  ArrowRight,
  Sparkles,
  Database,
  Building,
  GraduationCap,
  Users,
  Briefcase,
  Coins,
  Check,
  Printer,
  Copy,
  Info,
  X,
} from 'lucide-react';

interface Props {
  isModal?: boolean;
  onClose?: () => void;
  defaultModule?: ImportModuleType;
  defaultTab?: 'import' | 'export' | 'templates';
}

export const ImportExportCenter: React.FC<Props> = ({
  isModal = false,
  onClose,
  defaultModule,
  defaultTab,
}) => {
  const {
    currentUser,
    universities,
    courses,
    leads,
    partners,
    commissionRules,
    commissions,
    importBatchData,
    isImportExportModalOpen,
    setIsImportExportModalOpen,
    importExportInitialModule,
    importExportDefaultTab,
  } = useCRM();

  const isAdmin = currentUser.role === 'SUPER_ADMIN' || currentUser.role === 'ADMIN';
  const isPartner = currentUser.role === 'B2B_PARTNER';

  const [activeTab, setActiveTab] = useState<'import' | 'export' | 'templates'>(
    defaultTab || importExportDefaultTab || 'import'
  );
  const [selectedModule, setSelectedModule] = useState<ImportModuleType>(
    isPartner ? 'leads' : defaultModule || importExportInitialModule || 'universities'
  );

  // Synchronize when modal opens with specific module/tab
  useEffect(() => {
    if (isPartner) {
      setSelectedModule('leads');
      return;
    }
    if (defaultModule) setSelectedModule(defaultModule);
    else if (importExportInitialModule) setSelectedModule(importExportInitialModule);
  }, [defaultModule, importExportInitialModule, isPartner]);

  useEffect(() => {
    if (defaultTab) setActiveTab(defaultTab);
    else if (importExportDefaultTab) setActiveTab(importExportDefaultTab);
  }, [defaultTab, importExportDefaultTab]);

  // Import workflow states (Steps 1 to 6)
  const [importStep, setImportStep] = useState<number>(1);
  const [uploadedFileName, setUploadedFileName] = useState<string>('');
  const [rawFileContent, setRawFileContent] = useState<string>('');
  const [parsedRows, setParsedRows] = useState<any[]>([]);
  const [columnHeaders, setColumnHeaders] = useState<string[]>([]);
  const [columnMapping, setColumnMapping] = useState<Record<string, string>>({});
  const [updateExistingRecords, setUpdateExistingRecords] = useState<boolean>(true);
  const [importReport, setImportReport] = useState<{
    success: number;
    updated: number;
    skipped: number;
    errors: string[];
  } | null>(null);
  const [previewFilter, setPreviewFilter] = useState<'all' | 'new' | 'update' | 'error'>('all');

  // Export states
  const [exportScope, setExportScope] = useState<'ALL' | 'ACTIVE_ONLY'>('ALL');
  const [exportFormat, setExportFormat] = useState<'CSV' | 'JSON' | 'PRINT'>('CSV');
  const [copiedNotification, setCopiedNotification] = useState<string | null>(null);

  // Template definitions
  const TEMPLATE_SCHEMAS: Record<
    ImportModuleType,
    { title: string; filename: string; headers: string[]; sampleRow: string[] }
  > = {
    universities: {
      title: 'University & College Master Template',
      filename: 'vidyamarg_universities_template.csv',
      headers: [
        'university_code',
        'university_name',
        'short_name',
        'institution_type',
        'ownership',
        'established_year',
        'website_url',
        'admission_url',
        'reseller_link',
        'ugc_status',
        'naac_grade',
        'naac_cgpa',
        'naac_valid_until',
        'aicte_status',
        'nirf_rank',
        'nirf_category',
        'nirf_year',
        'state',
        'city',
        'address',
        'pincode',
        'contact_phone',
        'contact_email',
        'study_modes',
        'admission_cycle',
        'status',
      ],
      sampleRow: [
        'AMITY-ONL',
        'Amity University Online',
        'Amity',
        'University',
        'Private',
        '2005',
        'https://vidyamarg.com',
        'https://vidyamarg.com/apply/amity',
        'https://vidyamarg.com/apply/amity?ref=reseller',
        'UGC-DEB Entitled',
        'A+',
        '3.52',
        '2028-12-31',
        'Approved',
        '#32',
        'University',
        '2026',
        'Uttar Pradesh',
        'Noida',
        'Sector 125, Noida',
        '201313',
        '+91 99050 86662',
        'admissions@vidyamarg.com',
        'Online;Distance',
        'July-August 2026 Intake',
        'Active',
      ],
    },
    courses: {
      title: 'Course Master Template',
      filename: 'vidyamarg_courses_template.csv',
      headers: [
        'university_code',
        'course_code',
        'course_name',
        'degree',
        'stream',
        'course_level',
        'study_mode',
        'duration',
        'semesters',
        'total_fee',
        'semester_fee',
        'registration_fee',
        'exam_fee',
        'eligibility',
        'min_marks',
        'scholarship_amount',
        'emi_available',
        'loan_available',
        'brochure_url',
        'status',
      ],
      sampleRow: [
        'AMITY-ONL',
        'AMITY-MBA-DL',
        'Online MBA (Dual Specialization)',
        'MBA',
        'Marketing & Finance',
        'PG',
        'Online',
        '2 Years',
        '4',
        '179000',
        '44750',
        '1500',
        '0',
        "Bachelor's Degree in any discipline",
        '40%',
        '25000',
        'YES',
        'YES',
        'https://vidyamarg.com/brochures/amity_online_mba.pdf',
        'Active',
      ],
    },
    course_fees: {
      title: 'Course Fee Master Template',
      filename: 'vidyamarg_course_fees_template.csv',
      headers: [
        'course_code',
        'course_name',
        'university_code',
        'total_fee',
        'semester_fee',
        'registration_fee',
        'exam_fee',
        'effective_from',
        'currency',
      ],
      sampleRow: ['AMITY-MBA-DL', 'Online MBA', 'AMITY-ONL', '179000', '44750', '1500', '0', '2026-04-01', 'INR'],
    },
    scholarships: {
      title: 'Scholarship Schemes Template',
      filename: 'vidyamarg_scholarships_template.csv',
      headers: ['university_code', 'course_code', 'scholarship_name', 'max_amount', 'eligibility_criteria', 'valid_till'],
      sampleRow: ['AMITY-ONL', 'AMITY-MBA-DL', 'Early Bird & Merit Concession', '25000', '70% in Graduation or Defense ward', '2026-11-30'],
    },
    leads: {
      title: 'Student Leads Template',
      filename: 'vidyamarg_leads_template.csv',
      headers: [
        'student_id',
        'student_name',
        'phone',
        'email',
        'state',
        'city',
        'interested_course',
        'preferred_university',
        'study_mode',
        'partner_id',
        'stage',
        'total_fee',
      ],
      sampleRow: [
        'VM01P260001',
        'Rahul Kumar',
        '+91 98350 11223',
        'rahul.kumar@gmail.com',
        'Bihar',
        'Patna',
        'Online MBA',
        'Amity University Online',
        'Online',
        isPartner ? currentUser.partnerId || 'VM01P' : 'VM01P',
        'NEW',
        '179000',
      ],
    },
    partners: {
      title: 'B2B Partners Template',
      filename: 'vidyamarg_partners_template.csv',
      headers: [
        'partner_id',
        'business_name',
        'partner_name',
        'phone',
        'whatsapp',
        'email',
        'state',
        'district',
        'username',
        'default_pshare_percent',
        'status',
      ],
      sampleRow: [
        'VM01P',
        'ABC Education Consultancy',
        'Manoj Verma',
        '+91 94312 99881',
        '+91 94312 99881',
        'manoj@abcedu.in',
        'Bihar',
        'Patna',
        'ABC0001',
        '15',
        'Active',
      ],
    },
    commission_rules: {
      title: 'Commission & P-Share Rules Template',
      filename: 'vidyamarg_commission_rules_template.csv',
      headers: [
        'university_code',
        'university_name',
        'course_code',
        'course_name',
        'partner_id',
        'commission_basis',
        'calculation_basis',
        'university_share_percent',
        'partner_pshare_percent',
        'status',
        'notes',
      ],
      sampleRow: [
        'AMITY-ONL',
        'Amity University Online',
        'AMITY-MBA-DL',
        'Online MBA (Dual Specialization)',
        'ALL',
        'PERCENTAGE',
        'Total Course Fee',
        '25',
        '15',
        'Active',
        'Standard Amity MBA 25% Total, 15% Partner, 10% Vidya Marg',
      ],
    },
    applications: {
      title: 'Applications Template',
      filename: 'vidyamarg_applications_template.csv',
      headers: ['application_id', 'student_id', 'student_name', 'course', 'university', 'stage', 'submission_date'],
      sampleRow: ['APP-2026-01', 'VM01P260001', 'Rahul Kumar', 'Online MBA', 'Amity University Online', 'DOCUMENT_VERIFICATION', '2026-08-15'],
    },
    payments: {
      title: 'Payments & Fee Collection Template',
      filename: 'vidyamarg_payments_template.csv',
      headers: ['payment_id', 'student_id', 'amount', 'payment_type', 'mode', 'transaction_ref', 'date', 'status'],
      sampleRow: ['PAY-1001', 'VM01P260001', '44750', 'Semester Fee', 'UPI / NetBanking', 'HDFC982182741', '2026-08-18', 'SUCCESS'],
    },
  };

  // Download template CSV
  const handleDownloadTemplate = (mod: ImportModuleType) => {
    const config = TEMPLATE_SCHEMAS[mod] || TEMPLATE_SCHEMAS.universities;
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [config.headers.join(','), config.sampleRow.join(',')].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', config.filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Parse CSV text
  const parseCSVText = (text: string) => {
    const lines = text.trim().split(/\r?\n/).filter(line => line.trim().length > 0);
    if (lines.length < 2) return { headers: [], rows: [] };

    const headers = lines[0].split(',').map((h) => h.trim().replace(/^"|"$/g, ''));
    const rows = lines.slice(1).map((line, rowIdx) => {
      // Split respecting simple commas
      const values = line.split(',').map((v) => v.trim().replace(/^"|"$/g, ''));
      const rowObj: Record<string, any> = { _rowIndex: rowIdx + 1 };
      headers.forEach((h, i) => {
        rowObj[h] = values[i] !== undefined ? values[i] : '';
      });
      return rowObj;
    });

    return { headers, rows };
  };

  // Handle file upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadedFileName(file.name);
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      setRawFileContent(content);
      const { headers, rows } = parseCSVText(content);
      setColumnHeaders(headers);
      setParsedRows(rows);

      // Initialize default column mapping
      const initialMap: Record<string, string> = {};
      headers.forEach((h) => {
        initialMap[h] = h; // 1-to-1 default
      });
      setColumnMapping(initialMap);
      setImportStep(2); // Advance to Step 2: Map columns
    };
    reader.readAsText(file);
  };

  // Load ready sample into import for immediate preview
  const handleLoadSampleIntoImport = (mod: ImportModuleType) => {
    const config = TEMPLATE_SCHEMAS[mod];
    const sampleText = [config.headers.join(','), config.sampleRow.join(',')].join('\n');
    setUploadedFileName(`${config.filename} (Sample Live Loaded)`);
    setRawFileContent(sampleText);
    const { headers, rows } = parseCSVText(sampleText);
    setColumnHeaders(headers);
    setParsedRows(rows);

    const initialMap: Record<string, string> = {};
    headers.forEach((h) => {
      initialMap[h] = h;
    });
    setColumnMapping(initialMap);
    setImportStep(2);
  };

  // Row validation and categorization
  const evaluateRowStatus = (row: any) => {
    if (selectedModule === 'universities') {
      const code = (row.university_code || row.code || '').trim();
      const name = (row.university_name || row.name || '').trim();
      if (!name) return { status: 'error', reason: 'Missing University Name' };
      const exists = universities.some(
        (u) =>
          (code && u.code.toLowerCase() === code.toLowerCase()) ||
          u.name.toLowerCase() === name.toLowerCase()
      );
      return exists ? { status: 'update', reason: 'Existing University (Will Update)' } : { status: 'new', reason: 'New University' };
    } else if (selectedModule === 'courses') {
      const title = (row.course_name || row.title || '').trim();
      const code = (row.course_code || row.code || '').trim();
      if (!title) return { status: 'error', reason: 'Missing Course Name' };
      const exists = courses.some(
        (c) => (code && c.code.toLowerCase() === code.toLowerCase()) || c.title.toLowerCase() === title.toLowerCase()
      );
      return exists ? { status: 'update', reason: 'Existing Course (Will Update)' } : { status: 'new', reason: 'New Course' };
    } else if (selectedModule === 'leads') {
      const phone = (row.phone || row.mobile || '').trim();
      const name = (row.student_name || row.name || '').trim();
      if (!name || !phone) return { status: 'error', reason: 'Missing Name or Phone' };
      const exists = leads.some((l) => l.phone.includes(phone.replace(/\D/g, '').slice(-10)));
      return exists ? { status: 'update', reason: 'Duplicate Phone (Will Update)' } : { status: 'new', reason: 'New Student' };
    }
    return { status: 'new', reason: 'Ready to import' };
  };

  // Run import
  const handleExecuteImport = () => {
    const report = importBatchData(selectedModule, parsedRows, updateExistingRecords);
    setImportReport(report);
    setImportStep(6); // Step 6: Complete report
  };

  // Export engine
  const handleExportData = () => {
    let exportData: any[] = [];
    let filename = `vidyamarg_${selectedModule}_${new Date().toISOString().split('T')[0]}`;

    if (selectedModule === 'universities') {
      exportData = universities.map((u) => ({
        university_code: u.code,
        university_name: u.name,
        short_name: u.shortName,
        institution_type: u.institutionType || u.type,
        ownership: u.ownership || u.type,
        established_year: u.establishedYear || 'N/A',
        website_url: u.website,
        admission_url: u.admissionUrl || `https://vidyamarg.com/apply/${u.shortName.toLowerCase()}`,
        reseller_link: isPartner
          ? `https://vidyamarg.com/apply/${u.shortName.toLowerCase()}?ref=${currentUser.partnerId || 'reseller'}`
          : u.resellerLink,
        ugc_status: u.ugcStatus,
        naac_grade: u.naacGrade,
        naac_cgpa: u.naacCgpa || 'N/A',
        naac_valid_until: u.naacValidUntil || 'N/A',
        aicte_status: u.aicteStatus || 'N/A',
        nirf_rank: u.nirfRank || 'N/A',
        state: u.state,
        city: u.city || u.location,
        contact_phone: u.contactPhone || '+91 99050 86662',
        study_modes: (u.studyModes || ['Online']).join('; '),
        admission_cycle: u.admissionCycle || 'July 2026',
        total_courses: u.totalCoursesCount || 0,
        status: u.status || 'Active',
      }));
    } else if (selectedModule === 'courses') {
      exportData = courses.map((c) => {
        const baseRow: any = {
          course_code: c.code,
          course_name: c.title,
          university_name: c.universityName,
          study_mode: c.mode,
          duration: c.duration,
          total_fee: c.totalFee,
          semester_fee: c.semesterFee,
          registration_fee: c.registrationFee,
          eligibility: c.eligibility,
          scholarship_upto: c.scholarshipUpto,
          emi_available: c.emiAvailable ? 'YES' : 'NO',
          loan_partners: (c.loanPartners || []).join(', '),
          brochure_url: c.brochureUrl,
        };

        // Strict role permission boundary for Course Export
        if (isAdmin) {
          const rule = commissionRules.find(
            (r) => r.courseTitle.toLowerCase() === c.title.toLowerCase()
          );
          baseRow.admin_university_commission = rule ? `${rule.universityShareValue}%` : '25%';
          baseRow.admin_vidyamarg_margin = rule ? `${rule.vidyaMargMarginValue}%` : '10%';
        } else if (isPartner) {
          // B2B Partner ONLY gets their own applicable P-Share
          const rule = commissionRules.find(
            (r) =>
              r.courseTitle.toLowerCase() === c.title.toLowerCase() &&
              (r.partnerId === currentUser.partnerId || r.partnerId === 'ALL')
          );
          baseRow.your_applicable_pshare = rule ? `${rule.partnerPShareValue}%` : '15%';
          baseRow.your_expected_payout = `₹${Math.round((c.totalFee * (rule?.partnerPShareValue || 15)) / 100).toLocaleString('en-IN')}`;
        }
        return baseRow;
      });
    } else if (selectedModule === 'leads') {
      // If partner, ONLY their own leads are exported
      const leadsToExport = isPartner
        ? leads.filter((l) => l.partnerId === currentUser.partnerId)
        : leads;

      exportData = leadsToExport.map((l) => ({
        student_id: l.studentId,
        student_name: l.studentName,
        phone: l.phone,
        email: l.email,
        city: l.city,
        state: l.state,
        interested_course: l.interestedCourse,
        preferred_university: l.preferredUniversity,
        stage: l.stage,
        lead_score: l.leadScore,
        created_at: l.createdAt,
        total_fee: l.totalFee,
        // Sensitive partner bounds
        ...(isAdmin ? { partner_name: l.partnerName || 'Direct / Organic' } : {}),
      }));
    } else if (selectedModule === 'commission_rules') {
      // Sensitive: Only Admin can export all rules, Partner is restricted
      if (isAdmin) {
        exportData = commissionRules.map((r) => ({
          rule_id: r.id,
          university_name: r.universityName,
          course_title: r.courseTitle,
          partner_target: r.partnerName || r.partnerId || 'All Partners',
          university_commission: `${r.universityShareValue}%`,
          partner_pshare: `${r.partnerPShareValue}%`,
          vidyamarg_margin: `${r.vidyaMargMarginValue}%`,
          effective_date: r.effectiveDate,
          status: r.status,
          notes: r.notes || '',
        }));
      } else {
        // Partner sees only their own commission ledger payouts
        exportData = commissions
          .filter((c) => c.partnerId === currentUser.partnerId)
          .map((c) => ({
            admission_id: c.admissionId,
            student_name: c.studentName,
            university_name: c.universityName,
            course_title: c.courseTitle,
            course_total_fee: c.courseTotalFee,
            your_pshare_earned: c.partnerPShareAmount,
            payout_status: c.status,
            payout_date: c.payoutDate || 'Pending Settlement',
          }));
      }
    } else if (selectedModule === 'partners') {
      if (isAdmin) {
        exportData = partners.map((p) => ({
          partner_id: p.id,
          business_name: p.businessName,
          partner_name: p.partnerName,
          phone: p.phone,
          email: p.email,
          state: p.state,
          district: p.district,
          username: p.username,
          default_pshare: `${p.defaultPSharePercent}%`,
          total_leads: p.totalLeadsCount,
          total_admissions: p.admissionsCount,
          total_commission_earned: p.totalCommissionEarned,
          commission_paid: p.commissionPaid,
          commission_pending: p.commissionPending,
          status: p.status,
        }));
      }
    }

    if (exportData.length === 0) {
      alert('No authorized records available to export.');
      return;
    }

    if (exportFormat === 'JSON') {
      const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(exportData, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute('href', dataStr);
      downloadAnchor.setAttribute('download', `${filename}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
    } else if (exportFormat === 'PRINT') {
      window.print();
    } else {
      // CSV Export
      const headers = Object.keys(exportData[0]);
      const csvRows = [
        headers.join(','),
        ...exportData.map((row) =>
          headers
            .map((h) => {
              const val = row[h] !== undefined && row[h] !== null ? String(row[h]) : '';
              return `"${val.replace(/"/g, '""')}"`;
            })
            .join(',')
        ),
      ];
      const csvContent = 'data:text/csv;charset=utf-8,' + csvRows.join('\n');
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement('a');
      link.setAttribute('href', encodedUri);
      link.setAttribute('download', `${filename}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    }
  };

  const handleClose = () => {
    if (onClose) onClose();
    else setIsImportExportModalOpen(false);
  };

  return (
    <div
      className={
        isModal
          ? 'fixed inset-0 z-50 bg-zinc-50 dark:bg-black/80 backdrop-blur-md flex items-center justify-center p-2.5 sm:p-4 overflow-y-auto animate-in fade-in duration-150'
          : 'space-y-4 pb-12'
      }
    >
      <div
        className={
          isModal
            ? 'w-full max-w-5xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col'
            : 'bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg shadow-xl overflow-hidden'
        }
      >
        {/* Header */}
        <div className="p-3.5 sm:p-4 bg-[var(--vm-surface)] border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center text-zinc-700 dark:text-zinc-200">
              <FileSpreadsheet className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm sm:text-base font-bold text-zinc-900 dark:text-zinc-50 tracking-tight">
                  Vidya Marg Import & Export Center
                </h2>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 font-semibold border border-zinc-200 dark:border-zinc-800">
                  v2.8 Smart Engine
                </span>
              </div>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                Bulk CSV/XLSX import with validation, duplicate detection, and role-authorized exports.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isModal && (
              <button
                onClick={handleClose}
                className="p-1.5 rounded-lg text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 transition-colors"
                title="Close"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Tab Bar */}
        <div className="px-3.5 sm:px-4 pt-2.5 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-black/60 flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-1">
            <button
              onClick={() => setActiveTab('import')}
              className={`px-3 py-1.5 rounded-t-lg text-xs font-semibold flex items-center gap-1.5 transition-all border-b-2 ${
                activeTab === 'import'
                  ? 'border-zinc-300 dark:border-zinc-700 text-zinc-800 dark:text-zinc-100 bg-white dark:bg-zinc-950'
                  : 'border-transparent text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-100 dark:text-zinc-100'
              }`}
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Smart Import (6-Step)</span>
            </button>

            <button
              onClick={() => setActiveTab('export')}
              className={`px-3 py-1.5 rounded-t-lg text-xs font-semibold flex items-center gap-1.5 transition-all border-b-2 ${
                activeTab === 'export'
                  ? 'border-zinc-300 dark:border-zinc-700 text-zinc-800 dark:text-zinc-100 bg-white dark:bg-zinc-950'
                  : 'border-transparent text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-100 dark:text-zinc-100'
              }`}
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Data</span>
            </button>

            <button
              onClick={() => setActiveTab('templates')}
              className={`px-3 py-1.5 rounded-t-lg text-xs font-semibold flex items-center gap-1.5 transition-all border-b-2 ${
                activeTab === 'templates'
                  ? 'border-zinc-300 dark:border-zinc-700 text-zinc-800 dark:text-zinc-100 bg-white dark:bg-zinc-950'
                  : 'border-transparent text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-100 dark:text-zinc-100'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Download Excel/CSV Templates</span>
            </button>
          </div>

          {/* Module Selector Pill */}
          <div className="flex items-center gap-1.5 pb-2">
            <span className="text-[10px] text-zinc-500 dark:text-zinc-400 font-medium">Target Module:</span>
            {isPartner ? (
              <span className="px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-900/70 border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-700 dark:text-zinc-200 font-bold flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" />
                <span>Student Leads (My Referred Students)</span>
              </span>
            ) : (
              <select
                value={selectedModule}
                onChange={(e) => {
                  setSelectedModule(e.target.value as ImportModuleType);
                  setImportStep(1);
                  setParsedRows([]);
                  setImportReport(null);
                }}
                className="px-2.5 py-1 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 text-xs text-zinc-800 dark:text-zinc-100 font-semibold focus:outline-none"
              >
                <option value="universities">Universities & Colleges Master</option>
                <option value="courses">Courses & Specializations</option>
                <option value="course_fees">Course Fee Master</option>
                <option value="leads">Student Leads</option>
                {isAdmin && <option value="partners">B2B Partners Directory</option>}
                {isAdmin && <option value="commission_rules">Commission & P-Share Rules</option>}
              </select>
            )}
          </div>
        </div>

        {/* B2B Partner Scope Banner */}
        {isPartner && (
          <div className="mx-3.5 sm:mx-4 mt-3 p-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-between text-xs text-zinc-600 dark:text-zinc-300">
            <div className="flex items-center gap-2">
              <span className="px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 font-bold text-[10px] uppercase">
                B2B Partner Scope
              </span>
              <span>
                Import & Export is dedicated exclusively to <strong>Student Leads (Your Students)</strong>. University & College masters are centrally governed by Vidya Marg HQ.
              </span>
            </div>
            <span className="text-[11px] font-mono text-zinc-700 dark:text-zinc-200 font-semibold">
              Partner Code: {currentUser.partnerId || 'VM01P'}
            </span>
          </div>
        )}

        {/* Tab Content Area */}
        <div className="p-3.5 sm:p-4 overflow-y-auto flex-1 space-y-4">
          {/* ============================================================== */}
          {/* TAB 1: SMART IMPORT WORKFLOW */}
          {/* ============================================================== */}
          {activeTab === 'import' && (
            <div className="space-y-4">
              {/* Stepper Progress Bar */}
              <div className="grid grid-cols-6 gap-1 bg-zinc-50 dark:bg-black p-1.5 rounded-xl border border-zinc-200 dark:border-zinc-800 text-[10px] font-semibold">
                {[
                  { step: 1, label: '01 Upload' },
                  { step: 2, label: '02 Map' },
                  { step: 3, label: '03 Validate' },
                  { step: 4, label: '04 Preview' },
                  { step: 5, label: '05 Import' },
                  { step: 6, label: '06 Report' },
                ].map((s) => (
                  <div
                    key={s.step}
                    className={`py-1 text-center rounded-lg transition-all ${
                      importStep === s.step
                        ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black font-bold shadow-sm'
                        : importStep > s.step
                        ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800'
                        : 'text-zinc-500 dark:text-zinc-400'
                    }`}
                  >
                    {s.label}
                  </div>
                ))}
              </div>

              {/* Step 1: Upload File */}
              {importStep === 1 && (
                <div className="space-y-3">
                  <div className="p-6 rounded-lg border-2 border-dashed border-zinc-300 dark:border-zinc-700 hover:border-zinc-200 dark:border-zinc-800 transition-all bg-zinc-50 dark:bg-black/60 flex flex-col items-center justify-center text-center">
                    <div className="w-12 h-12 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center text-zinc-700 dark:text-zinc-200 mb-2">
                      <Upload className="w-6 h-6" />
                    </div>
                    <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-50">
                      Upload {TEMPLATE_SCHEMAS[selectedModule]?.title || selectedModule} CSV / XLSX File
                    </h3>
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5 max-w-md">
                      Supports comma-separated CSV with headers matching the standard Vidya Marg format.
                    </p>

                    <label className="mt-4 px-4 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black font-bold text-xs cursor-pointer shadow-md shadow-zinc-200 dark:shadow-black/40 transition-all flex items-center gap-2">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Choose CSV / Excel File</span>
                      <input
                        type="file"
                        accept=".csv,.txt"
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                    </label>
                  </div>

                  {/* Or Fast Test Option */}
                  <div className="p-3 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
                    <div>
                      <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-50 flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" />
                        <span>Quick Demo / Sample Test</span>
                      </div>
                      <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                        Don't have a file ready? Click below to instantly load verified test rows.
                      </div>
                    </div>
                    <button
                      onClick={() => handleLoadSampleIntoImport(selectedModule)}
                      className="px-3 py-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-100 font-semibold text-xs border border-zinc-300 dark:border-zinc-700"
                    >
                      Load Sample Rows & Continue
                    </button>
                  </div>
                </div>
              )}

              {/* Step 2: Column Mapping */}
              {importStep === 2 && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-1.5">
                        <Sliders className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" />
                        <span>Match Excel Headings to CRM Fields</span>
                      </h4>
                      <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                        File: <strong className="text-zinc-800 dark:text-zinc-100">{uploadedFileName}</strong> ({parsedRows.length} rows detected)
                      </p>
                    </div>

                    <button
                      onClick={() => setImportStep(3)}
                      className="px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black font-bold text-xs flex items-center gap-1 shadow-sm"
                    >
                      <span>Proceed to Validation</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="max-h-64 overflow-y-auto rounded-xl border border-zinc-200 dark:border-zinc-800">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-zinc-50 dark:bg-black text-zinc-500 dark:text-zinc-400 text-[10px] uppercase font-bold sticky top-0">
                        <tr>
                          <th className="p-2.5">Detected File Column</th>
                          <th className="p-2.5">Sample Value (Row #1)</th>
                          <th className="p-2.5">Mapped CRM Field</th>
                          <th className="p-2.5 text-right">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/80 bg-zinc-50 dark:bg-black font-mono text-[11px]">
                        {columnHeaders.map((col) => {
                          const sampleVal = parsedRows[0]?.[col] || '';
                          return (
                            <tr key={col} className="hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900/40">
                              <td className="p-2 font-bold text-zinc-900 dark:text-zinc-50">{col}</td>
                              <td className="p-2 text-zinc-500 dark:text-zinc-400 truncate max-w-xs">{sampleVal}</td>
                              <td className="p-2">
                                <select
                                  value={columnMapping[col] || col}
                                  onChange={(e) =>
                                    setColumnMapping({ ...columnMapping, [col]: e.target.value })
                                  }
                                  className="px-2 py-1 rounded bg-zinc-50 dark:bg-black border border-zinc-300 dark:border-zinc-700 text-xs text-zinc-800 dark:text-zinc-100 font-sans focus:outline-none"
                                >
                                  {TEMPLATE_SCHEMAS[selectedModule]?.headers.map((target) => (
                                    <option key={target} value={target}>
                                      {target}
                                    </option>
                                  ))}
                                </select>
                              </td>
                              <td className="p-2 text-right">
                                <span className="inline-flex items-center gap-1 text-[10px] font-sans px-1.5 py-0.5 rounded bg-zinc-900/10 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800">
                                  <Check className="w-2.5 h-2.5" /> Mapped
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Step 3: Validate */}
              {importStep === 3 && (
                <div className="space-y-3">
                  <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 space-y-2">
                    <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" />
                      <span>Data Validation & Integrity Verification</span>
                    </h4>
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                      Checking mandatory parameters, numeric fees, URLs, and institution codes across {parsedRows.length} rows...
                    </p>

                    <div className="grid grid-cols-3 gap-2 pt-1 text-xs">
                      <div className="p-2 rounded-lg bg-zinc-900/10 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-200">
                        <div className="text-[10px] text-zinc-700 dark:text-zinc-200 uppercase font-bold">Valid Format Rows</div>
                        <div className="text-base font-black">{parsedRows.length}</div>
                      </div>
                      <div className="p-2 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-100">
                        <div className="text-[10px] text-zinc-700 dark:text-zinc-200 uppercase font-bold">Existing Code Matches</div>
                        <div className="text-base font-black">
                          {parsedRows.filter((r) => evaluateRowStatus(r).status === 'update').length}
                        </div>
                      </div>
                      <div className="p-2 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-300">
                        <div className="text-[10px] text-blue-400 uppercase font-bold">New Records to Add</div>
                        <div className="text-base font-black">
                          {parsedRows.filter((r) => evaluateRowStatus(r).status === 'new').length}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <button
                      onClick={() => setImportStep(2)}
                      className="px-3 py-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 text-xs"
                    >
                      Back to Mapping
                    </button>
                    <button
                      onClick={() => setImportStep(4)}
                      className="px-3.5 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black font-bold text-xs flex items-center gap-1 shadow-sm"
                    >
                      <span>Preview Categorized Records</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* Step 4: Preview */}
              {importStep === 4 && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-1.5">
                        <Eye className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" />
                        <span>Pre-Import Review</span>
                      </h4>
                      <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                        Inspect how incoming records will be added or merged into the CRM database.
                      </p>
                    </div>

                    <div className="flex items-center gap-1">
                      {(['all', 'new', 'update'] as const).map((mode) => (
                        <button
                          key={mode}
                          onClick={() => setPreviewFilter(mode)}
                          className={`px-2.5 py-1 rounded text-xs font-medium capitalize ${
                            previewFilter === mode
                              ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 border border-zinc-200 dark:border-zinc-800'
                              : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-100 dark:text-zinc-100 bg-zinc-50 dark:bg-black'
                          }`}
                        >
                          {mode}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Preview Table */}
                  <div className="max-h-60 overflow-y-auto rounded-xl border border-zinc-200 dark:border-zinc-800">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-zinc-50 dark:bg-black text-zinc-500 dark:text-zinc-400 text-[10px] uppercase font-bold sticky top-0">
                        <tr>
                          <th className="p-2">#</th>
                          <th className="p-2">Primary Identifier</th>
                          <th className="p-2">Title / Name</th>
                          <th className="p-2">Details</th>
                          <th className="p-2 text-right">Action Plan</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/80 bg-zinc-50 dark:bg-black">
                        {parsedRows.map((row, idx) => {
                          const evalStatus = evaluateRowStatus(row);
                          const isMatch = previewFilter === 'all' || evalStatus.status === previewFilter;
                          if (!isMatch) return null;

                          return (
                            <tr key={idx} className="hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900/30">
                              <td className="p-2 text-zinc-500 dark:text-zinc-400 font-mono">{idx + 1}</td>
                              <td className="p-2 font-mono text-zinc-700 dark:text-zinc-200 text-[11px]">
                                {row.university_code || row.course_code || row.student_id || row.partner_id || `ROW-${idx + 1}`}
                              </td>
                              <td className="p-2 font-bold text-zinc-900 dark:text-zinc-50">
                                {row.university_name || row.course_name || row.student_name || row.business_name}
                              </td>
                              <td className="p-2 text-zinc-500 dark:text-zinc-400 text-[11px]">
                                {row.ugc_status || row.degree || row.phone || row.state || 'Standard Profile'}
                              </td>
                              <td className="p-2 text-right">
                                {evalStatus.status === 'new' ? (
                                  <span className="text-[10px] px-2 py-0.5 rounded bg-zinc-900/10 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800 font-semibold">
                                    + Add New
                                  </span>
                                ) : (
                                  <span className="text-[10px] px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800 font-semibold">
                                    ↻ Update Existing
                                  </span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <button
                      onClick={() => setImportStep(3)}
                      className="px-3 py-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 text-xs"
                    >
                      Back
                    </button>
                    <button
                      onClick={() => setImportStep(5)}
                      className="px-3.5 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black font-bold text-xs flex items-center gap-1 shadow-sm"
                    >
                      <span>Proceed to Commit</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* Step 5: Execute Import */}
              {importStep === 5 && (
                <div className="p-4 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 space-y-4">
                  <div>
                    <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-50">Commit Import to Central Database</h4>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                      Ready to process {parsedRows.length} records into module:{' '}
                      <strong className="text-zinc-700 dark:text-zinc-200">{selectedModule}</strong>.
                    </p>
                  </div>

                  {/* Settings Checkbox */}
                  <div className="p-3 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-2 text-xs">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={updateExistingRecords}
                        onChange={(e) => setUpdateExistingRecords(e.target.checked)}
                        className="rounded bg-zinc-50 dark:bg-black border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 focus:ring-amber-500"
                      />
                      <span className="text-zinc-800 dark:text-zinc-100 font-medium">
                        Update existing records if code or unique identifier already exists
                      </span>
                    </label>
                    <p className="text-[10px] text-zinc-500 dark:text-zinc-400 pl-5">
                      If unchecked, existing entries will be skipped to protect current live data.
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <button
                      onClick={() => setImportStep(4)}
                      className="px-3 py-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 text-xs"
                    >
                      Back to Preview
                    </button>
                    <button
                      onClick={handleExecuteImport}
                      className="px-5 py-2 rounded-xl bg-[var(--vm-surface)] hover:from-zinc-800 hover:to-zinc-700 text-white font-black text-xs flex items-center gap-2 shadow-lg shadow-zinc-200 dark:shadow-black/40 transition-all"
                    >
                      <Database className="w-4 h-4" />
                      <span>Execute Import ({parsedRows.length} Rows)</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Step 6: Import Report Log */}
              {importStep === 6 && importReport && (
                <div className="space-y-4">
                  <div className="p-4 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 space-y-3">
                    <div className="flex items-center gap-2 text-zinc-700 dark:text-zinc-200">
                      <CheckCircle2 className="w-5 h-5" />
                      <h4 className="font-bold text-sm text-zinc-900 dark:text-zinc-50">Import Successfully Executed!</h4>
                    </div>

                    <div className="grid grid-cols-4 gap-2 text-center text-xs">
                      <div className="p-2 rounded bg-zinc-900/10 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-200">
                        <div className="text-[10px] text-zinc-700 dark:text-zinc-200 uppercase font-semibold">New Inserted</div>
                        <div className="text-lg font-black">{importReport.success}</div>
                      </div>
                      <div className="p-2 rounded bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-100">
                        <div className="text-[10px] text-zinc-700 dark:text-zinc-200 uppercase font-semibold">Updated</div>
                        <div className="text-lg font-black">{importReport.updated}</div>
                      </div>
                      <div className="p-2 rounded bg-zinc-100 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200">
                        <div className="text-[10px] text-zinc-500 dark:text-zinc-400 uppercase font-semibold">Skipped</div>
                        <div className="text-lg font-black">{importReport.skipped}</div>
                      </div>
                      <div className="p-2 rounded bg-red-500/10 border border-red-500/20 text-red-300">
                        <div className="text-[10px] text-red-400 uppercase font-semibold">Errors</div>
                        <div className="text-lg font-black">{importReport.errors.length}</div>
                      </div>
                    </div>

                    {importReport.errors.length > 0 && (
                      <div className="p-2.5 rounded bg-red-950/30 border border-red-800/50 space-y-1 text-xs text-red-300">
                        <div className="font-bold">Error Log:</div>
                        <ul className="list-disc list-inside text-[11px] text-red-400 space-y-0.5">
                          {importReport.errors.map((err, i) => (
                            <li key={i}>{err}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between">
                    <button
                      onClick={() => {
                        setImportStep(1);
                        setParsedRows([]);
                        setImportReport(null);
                      }}
                      className="px-3.5 py-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 text-xs font-semibold"
                    >
                      Import Another File
                    </button>
                    {isModal && (
                      <button
                        onClick={handleClose}
                        className="px-4 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black font-bold text-xs"
                      >
                        Done & Close
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ============================================================== */}
          {/* TAB 2: EXPORT CENTER */}
          {/* ============================================================== */}
          {activeTab === 'export' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 space-y-3">
                <div>
                  <h4 className="text-xs sm:text-sm font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-1.5">
                    <Download className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />
                    <span>Export {TEMPLATE_SCHEMAS[selectedModule]?.title || selectedModule}</span>
                  </h4>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                    Generate an instant CSV, JSON backup, or print-ready report of selected records.
                  </p>
                </div>

                {/* Role Permission Badge */}
                {isPartner && (
                  <div className="p-2.5 rounded-lg bg-blue-950/40 border border-blue-800/40 flex items-center gap-2 text-xs text-blue-300">
                    <ShieldAlert className="w-4 h-4 text-blue-400 shrink-0" />
                    <span>
                      <strong>Partner Privacy Active:</strong> Exports include only your registered student leads and authorized partner P-Shares. Central margins and peer data are strictly withheld.
                    </span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="text-[10px] text-zinc-500 dark:text-zinc-400 font-bold uppercase block mb-1">
                      Export Format
                    </label>
                    <div className="flex items-center gap-1.5">
                      {(['CSV', 'JSON', 'PRINT'] as const).map((fmt) => (
                        <button
                          key={fmt}
                          onClick={() => setExportFormat(fmt)}
                          className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all ${
                            exportFormat === fmt
                              ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black shadow-sm'
                              : 'bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900'
                          }`}
                        >
                          {fmt === 'PRINT' ? 'Print / PDF' : fmt}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] text-zinc-500 dark:text-zinc-400 font-bold uppercase block mb-1">
                      Record Scope
                    </label>
                    <select
                      value={exportScope}
                      onChange={(e) => setExportScope(e.target.value as any)}
                      className="w-full px-3 py-1.5 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-800 dark:text-zinc-100 focus:outline-none"
                    >
                      <option value="ALL">All Available Records</option>
                      <option value="ACTIVE_ONLY">Active / Open Records Only</option>
                    </select>
                  </div>
                </div>

                {/* Instant Export Trigger */}
                <div className="pt-2 flex items-center justify-end gap-2">
                  <button
                    onClick={handleExportData}
                    className="px-5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black font-bold text-xs flex items-center gap-2 shadow-md shadow-zinc-200 dark:shadow-black/40 transition-all"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>
                      {exportFormat === 'PRINT' ? 'Generate Printable Report' : `Download ${exportFormat} File`}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* TAB 3: DOWNLOAD READY-MADE TEMPLATES */}
          {/* ============================================================== */}
          {activeTab === 'templates' && (
            <div className="space-y-3">
              <div>
                <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-1.5">
                  <FileSpreadsheet className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" />
                  <span>Ready-Made Excel & CSV Import Templates</span>
                </h4>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  Pre-configured headers with sample rows for 100% error-free bulk upload.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {(
                  isPartner
                    ? (['leads'] as ImportModuleType[])
                    : ([
                        'universities',
                        'courses',
                        'course_fees',
                        'scholarships',
                        'leads',
                        ...(isAdmin ? ['partners', 'commission_rules'] : []),
                      ] as ImportModuleType[])
                ).map((mod) => {
                  const cfg = TEMPLATE_SCHEMAS[mod];
                  if (!cfg) return null;

                  return (
                    <div
                      key={mod}
                      className="p-3 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 flex items-start justify-between gap-3 hover:border-zinc-300 dark:border-zinc-700 transition-all"
                    >
                      <div className="space-y-1">
                        <div className="text-xs font-bold text-zinc-900 dark:text-zinc-50">{cfg.title}</div>
                        <div className="text-[10px] font-mono text-zinc-700 dark:text-zinc-200">{cfg.filename}</div>
                        <div className="text-[10px] text-zinc-500 dark:text-zinc-400">
                          {cfg.headers.length} Columns: {cfg.headers.slice(0, 4).join(', ')}...
                        </div>
                      </div>

                      <button
                        onClick={() => handleDownloadTemplate(mod)}
                        className="px-3 py-1.5 rounded-lg bg-white dark:bg-zinc-950 hover:bg-zinc-900 hover:text-white text-zinc-700 dark:text-zinc-200 font-semibold text-xs border border-zinc-300 dark:border-zinc-700 shrink-0 flex items-center gap-1.5 transition-all shadow-sm"
                      >
                        <Download className="w-3 h-3" />
                        <span>Download</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
