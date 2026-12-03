'use client'

import React, { useState } from 'react';
import { useCRM } from '../../context/CRMContext';
import { Course, StudyMode } from '../../types/crm';
import {
  BookOpen,
  GraduationCap,
  Download,
  CreditCard,
  CheckCircle,
  Search,
  History,
  Coins,
  Plus,
  Share2,
  Copy,
  Check,
  ExternalLink,
  Edit3,
  Trash2,
  Link,
  MessageCircle,
  ShieldCheck,
  Briefcase,
  Layers,
  Award,
  Sparkles,
  FileText,
  Percent,
} from 'lucide-react';

export const CourseFeeMaster: React.FC = () => {
  const {
    courses,
    universities,
    addCourse,
    updateCourse,
    deleteCourse,
    currentUser,
    commissionRules,
    openImportExportModal,
    setActiveView,
  } = useCRM();

  const isAdmin = currentUser.role === 'SUPER_ADMIN' || currentUser.role === 'ADMIN';
  const isPartner = currentUser.role === 'B2B_PARTNER';

  const [search, setSearch] = useState('');
  const [selectedUniv, setSelectedUniv] = useState('ALL');
  const [levelFilter, setLevelFilter] = useState('ALL');
  const [modeFilter, setModeFilter] = useState('ALL');
  const [copiedCourseLink, setCopiedCourseLink] = useState<string | null>(null);

  // Add/Edit Course Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCourseId, setEditingCourseId] = useState<string | null>(null);
  const [modalTab, setModalTab] = useState<'info' | 'eligibility' | 'fees' | 'documents' | 'placement'>('info');

  // Form Fields - Tab A: Course Information
  const [formUniId, setFormUniId] = useState(universities[0]?.id || '');
  const [formTitle, setFormTitle] = useState('');
  const [formCode, setFormCode] = useState('');
  const [formDegree, setFormDegree] = useState('MBA');
  const [formStream, setFormStream] = useState('Dual Specialization');
  const [formLevel, setFormLevel] = useState<'UG' | 'PG' | 'Diploma' | 'Certificate' | 'Doctoral'>('PG');
  const [formMode, setFormMode] = useState<StudyMode>('Online');
  const [formDuration, setFormDuration] = useState('2 Years');
  const [formSemesters, setFormSemesters] = useState('4');
  const [formLanguage, setFormLanguage] = useState('English');
  const [formIntakeSeats, setFormIntakeSeats] = useState('Open');
  const [formStatus, setFormStatus] = useState<'Active' | 'Inactive' | 'Upcoming' | 'Closed'>('Active');

  // Form Fields - Tab B: Eligibility & Admission
  const [formMinQualification, setFormMinQualification] = useState("Bachelor's Degree in any discipline");
  const [formMinMarks, setFormMinMarks] = useState('Min 40% aggregate');
  const [formRequiredSubjects, setFormRequiredSubjects] = useState('None');
  const [formEntranceExam, setFormEntranceExam] = useState('Direct Admission / No Entrance');
  const [formWorkExp, setFormWorkExp] = useState('Not Required');
  const [formAgeCriteria, setFormAgeCriteria] = useState('No Age Limit');
  const [formRequiredDocs, setFormRequiredDocs] = useState('10th, 12th, Graduation Marksheets, ID Proof');
  const [formAppProcess, setFormAppProcess] = useState('1. Form Fill -> 2. Document Upload -> 3. Fee Payment -> 4. LMS Access');

  // Form Fields - Tab C: Fees & Financial Details
  const [formTotalFee, setFormTotalFee] = useState('179000');
  const [formRegFee, setFormRegFee] = useState('1500');
  const [formAppFee, setFormAppFee] = useState('1000');
  const [formSemFee, setFormSemFee] = useState('44750');
  const [formAnnualFee, setFormAnnualFee] = useState('89500');
  const [formExamFee, setFormExamFee] = useState('0');
  const [formScholarshipUpto, setFormScholarshipUpto] = useState('25000');
  const [formScholarshipElig, setFormScholarshipElig] = useState('60%+ aggregate or Armed Forces background');
  const [formEmiAvailable, setFormEmiAvailable] = useState(true);
  const [formLoanAvailable, setFormLoanAvailable] = useState(true);
  const [formLoanPartners, setFormLoanPartners] = useState('Avanse Financial, GrayQuest, Propelld, Finz');

  // Form Fields - Tab D: Documents & Media
  const [formBrochureUrl, setFormBrochureUrl] = useState('https://vidyamarg.com/brochures/course_syllabus.pdf');
  const [formOfficialUrl, setFormOfficialUrl] = useState('https://vidyamarg.com');
  const [formSyllabusUrl, setFormSyllabusUrl] = useState('https://vidyamarg.com/brochures/syllabus.pdf');
  const [formCurriculum, setFormCurriculum] = useState('Financial Management, Marketing Strategies, Business Analytics, Leadership');
  const [formDescription, setFormDescription] = useState('Premier industry-oriented master degree program.');

  // Form Fields - Tab E: Placement & Career
  const [formPlacementAssist, setFormPlacementAssist] = useState('Dedicated Placement Cell, Resume Reviews, 300+ Hiring Partners');
  const [formAvgPackage, setFormAvgPackage] = useState('₹6.5 LPA');
  const [formHighestPackage, setFormHighestPackage] = useState('₹18.0 LPA');
  const [formPlacementRate, setFormPlacementRate] = useState('88%');
  const [formHiringPartners, setFormHiringPartners] = useState('TCS, Deloitte, Amazon, HDFC Bank, Infosys, Wipro');

  // Fee History Modal state
  const [viewHistoryCourse, setViewHistoryCourse] = useState<Course | null>(null);

  // Filter Courses
  const filtered = courses.filter((c) => {
    const matchesSearch =
      c.title.toLowerCase().includes(search.toLowerCase()) ||
      c.universityName.toLowerCase().includes(search.toLowerCase()) ||
      c.code.toLowerCase().includes(search.toLowerCase()) ||
      (c.streamSpecialization || '').toLowerCase().includes(search.toLowerCase()) ||
      c.eligibility.toLowerCase().includes(search.toLowerCase());

    const matchesUniv = selectedUniv === 'ALL' || c.universityId === selectedUniv;
    const matchesLevel = levelFilter === 'ALL' || (c.courseLevel || (c.title.includes('MBA') || c.title.includes('MCA') ? 'PG' : 'UG')) === levelFilter;
    const matchesMode = modeFilter === 'ALL' || c.mode === modeFilter;

    return matchesSearch && matchesUniv && matchesLevel && matchesMode;
  });

  // Helper: Partner Reseller Link for a Course
  const getCourseResellerLink = (course: Course) => {
    const uni = universities.find((u) => u.id === course.universityId);
    const uniSlug = uni?.shortName ? uni.shortName.toLowerCase().replace(/\s+/g, '') : 'apply';
    const partnerCode = isPartner ? currentUser.partnerId || 'VM01P' : 'reseller';
    return `https://vidyamarg.com/apply/${uniSlug}/${course.code.toLowerCase()}?ref=${partnerCode}`;
  };

  const handleCopyLink = (linkToCopy: string) => {
    navigator.clipboard.writeText(linkToCopy);
    setCopiedCourseLink(linkToCopy);
    setTimeout(() => setCopiedCourseLink(null), 2500);
  };

  const handleOpenAddModal = () => {
    setEditingCourseId(null);
    setModalTab('info');
    setFormUniId(universities[0]?.id || '');
    setFormTitle('');
    setFormCode('');
    setFormDegree('MBA');
    setFormStream('General');
    setFormLevel('PG');
    setFormMode('Online');
    setFormDuration('2 Years');
    setFormSemesters('4');
    setFormTotalFee('175000');
    setFormSemFee('43750');
    setFormRegFee('1500');
    setFormScholarshipUpto('25000');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (course: Course) => {
    setEditingCourseId(course.id);
    setModalTab('info');
    setFormUniId(course.universityId);
    setFormTitle(course.title);
    setFormCode(course.code);
    setFormDegree(course.degree || 'MBA');
    setFormStream(course.streamSpecialization || 'General');
    setFormLevel(course.courseLevel || 'PG');
    setFormMode(course.mode);
    setFormDuration(course.duration);
    setFormSemesters(String(course.semesters || '4'));
    setFormLanguage(course.studyLanguage || 'English');
    setFormIntakeSeats(String(course.intakeSeats || 'Open'));
    setFormStatus(course.courseStatus || 'Active');

    // Eligibility
    setFormMinQualification(course.minQualification || course.eligibility);
    setFormMinMarks(course.minMarks || 'Min 40% aggregate');
    setFormRequiredSubjects(course.requiredSubjects || 'None');
    setFormEntranceExam(course.entranceExam || 'Direct Admission / No Entrance');
    setFormWorkExp(course.workExperience || 'Not Required');
    setFormAgeCriteria(course.ageCriteria || 'No Age Limit');
    setFormRequiredDocs((course.requiredDocuments || []).join(', ') || '10th, 12th, Graduation Marksheets');
    setFormAppProcess(course.admissionProcess || 'Standard Online Registration');

    // Fees
    setFormTotalFee(String(course.totalFee));
    setFormRegFee(String(course.registrationFee));
    setFormAppFee(String(course.applicationFee || 1000));
    setFormSemFee(String(course.semesterFee));
    setFormAnnualFee(String(course.annualFee || course.totalFee / 2));
    setFormExamFee(String(course.examFee));
    setFormScholarshipUpto(String(course.scholarshipUpto));
    setFormScholarshipElig(course.scholarshipEligibility || 'Merit Concession');
    setFormEmiAvailable(course.emiAvailable);
    setFormLoanAvailable(course.loanAvailable);
    setFormLoanPartners((course.loanPartners || []).join(', '));

    // Media & Placement
    setFormBrochureUrl(course.brochureUrl);
    setFormOfficialUrl(course.officialCourseUrl || 'https://vidyamarg.com');
    setFormSyllabusUrl(course.syllabusUrl || course.brochureUrl);
    setFormCurriculum((course.curriculumSubjects || []).join(', '));
    setFormDescription(course.description || '');

    setFormPlacementAssist(course.placementAssistance || 'Active Placement Support');
    setFormAvgPackage(course.averagePackage || '₹6.5 LPA');
    setFormHighestPackage(course.highestPackage || '₹18.0 LPA');
    setFormPlacementRate(course.placementRate || '88%');
    setFormHiringPartners((course.hiringPartners || []).join(', '));

    setIsModalOpen(true);
  };

  const handleSaveCourse = (e: React.FormEvent) => {
    e.preventDefault();
    const parentUni = universities.find((u) => u.id === formUniId) || universities[0];
    if (!formTitle.trim() || !parentUni) {
      alert('Please fill the Course Name and select a University.');
      return;
    }

    const payload: Omit<Course, 'id' | 'feeHistory'> = {
      universityId: parentUni.id,
      universityName: parentUni.name,
      title: formTitle,
      code: formCode || `${parentUni.shortName.toUpperCase()}-${formTitle.substring(0, 3).toUpperCase()}`,
      degree: formDegree,
      streamSpecialization: formStream,
      courseLevel: formLevel,
      mode: formMode,
      duration: formDuration,
      semesters: parseInt(formSemesters) || 4,
      studyLanguage: formLanguage,
      intakeSeats: formIntakeSeats,
      courseStatus: formStatus,

      eligibility: formMinQualification,
      minQualification: formMinQualification,
      minMarks: formMinMarks,
      requiredSubjects: formRequiredSubjects,
      entranceExam: formEntranceExam,
      workExperience: formWorkExp,
      ageCriteria: formAgeCriteria,
      requiredDocuments: formRequiredDocs.split(',').map((s) => s.trim()).filter(Boolean),
      admissionProcess: formAppProcess,

      totalFee: parseInt(formTotalFee) || 160000,
      registrationFee: parseInt(formRegFee) || 1500,
      applicationFee: parseInt(formAppFee) || 1000,
      semesterFee: parseInt(formSemFee) || 40000,
      annualFee: parseInt(formAnnualFee) || 80000,
      examFee: parseInt(formExamFee) || 0,
      scholarshipUpto: parseInt(formScholarshipUpto) || 20000,
      scholarshipEligibility: formScholarshipElig,
      emiAvailable: formEmiAvailable,
      loanAvailable: formLoanAvailable,
      loanPartners: formLoanPartners.split(',').map((s) => s.trim()).filter(Boolean),

      brochureUrl: formBrochureUrl,
      officialCourseUrl: formOfficialUrl,
      syllabusUrl: formSyllabusUrl,
      curriculumSubjects: formCurriculum.split(',').map((s) => s.trim()).filter(Boolean),
      description: formDescription,

      placementAssistance: formPlacementAssist,
      averagePackage: formAvgPackage,
      highestPackage: formHighestPackage,
      placementRate: formPlacementRate,
      hiringPartners: formHiringPartners.split(',').map((s) => s.trim()).filter(Boolean),
    };

    if (editingCourseId) {
      updateCourse(editingCourseId, payload);
    } else {
      addCourse(payload);
    }

    setIsModalOpen(false);
  };

  return (
    <div className="space-y-4 pb-12">
      {/* Top Banner */}
      <div className="bg-[var(--vm-surface)] p-4 sm:p-5 rounded-lg border border-zinc-200 dark:border-zinc-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-zinc-700 dark:text-zinc-200" />
            <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 font-bold border border-zinc-200 dark:border-zinc-800">
              Course & Fee Master Database
            </span>
            <span className="text-xs text-zinc-500 dark:text-zinc-400">
              {courses.length} Degree Programs Registered
            </span>
          </div>
          <h1 className="text-lg sm:text-xl font-black text-zinc-900 dark:text-zinc-50 tracking-tight mt-1">
            Course Master & Specializations
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Admin panel: Manage university courses, semester fee schedules, scholarships, brochures, and partner commissions.
          </p>
        </div>

        {/* Action Toolbar */}
        <div className="flex items-center gap-2 flex-wrap">
          {isAdmin && (
            <button
              onClick={handleOpenAddModal}
              className="px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black font-bold text-xs flex items-center gap-1.5 shadow-md shadow-zinc-200 dark:shadow-black/40 transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>+ Add New Course</span>
            </button>
          )}

          <button
            onClick={() => openImportExportModal('courses', 'import')}
            className="px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-100 font-semibold text-xs border border-zinc-300 dark:border-zinc-700 flex items-center gap-1.5 transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" />
            <span>Import Courses</span>
          </button>

          <button
            onClick={() => openImportExportModal('courses', 'export')}
            className="px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-100 font-semibold text-xs border border-zinc-300 dark:border-zinc-700 flex items-center gap-1.5 transition-colors"
          >
            <Share2 className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" />
            <span>Export Courses</span>
          </button>
        </div>
      </div>

      {/* Filter Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 bg-white dark:bg-zinc-950 p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 text-xs">
        <div className="relative lg:col-span-2">
          <Search className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search programs (MBA, MCA, BBA, Data Science)..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-50 placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:border-blue-500/50"
          />
        </div>

        <div>
          <select
            value={selectedUniv}
            onChange={(e) => setSelectedUniv(e.target.value)}
            className="w-full px-2.5 py-1.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-700 dark:text-zinc-200 focus:outline-none"
          >
            <option value="ALL">All Partner Universities</option>
            {universities.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <select
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value)}
            className="w-full px-2.5 py-1.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-700 dark:text-zinc-200 focus:outline-none"
          >
            <option value="ALL">Degree Level: All</option>
            <option value="PG">Postgraduate (PG)</option>
            <option value="UG">Undergraduate (UG)</option>
            <option value="Diploma">Diploma</option>
            <option value="Certificate">Certificate</option>
          </select>
        </div>

        <div>
          <select
            value={modeFilter}
            onChange={(e) => setModeFilter(e.target.value)}
            className="w-full px-2.5 py-1.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-700 dark:text-zinc-200 focus:outline-none"
          >
            <option value="ALL">Study Mode: All</option>
            <option value="Online">Online</option>
            <option value="Distance">ODL / Distance</option>
            <option value="Regular">Regular</option>
          </select>
        </div>
      </div>

      {/* Courses Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {filtered.map((course) => {
          const resellerLink = getCourseResellerLink(course);

          // Find Commission Rule for this Course
          const adminRule = commissionRules.find(
            (r) =>
              r.status === 'Active' &&
              r.courseTitle.toLowerCase() === course.title.toLowerCase() &&
              (!r.partnerId || r.partnerId === 'ALL')
          );

          const partnerSpecificRule = isPartner
            ? commissionRules.find(
                (r) =>
                  r.status === 'Active' &&
                  r.courseTitle.toLowerCase() === course.title.toLowerCase() &&
                  r.partnerId === currentUser.partnerId
              )
            : null;

          const activePartnerRule = partnerSpecificRule || adminRule;
          const partnerPSharePct = activePartnerRule?.partnerPShareValue || 15;
          const partnerExpectedPayout = Math.round((course.totalFee * partnerPSharePct) / 100);

          return (
            <div
              key={course.id}
              className="p-4 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-3.5 shadow-lg hover:border-zinc-300 dark:border-zinc-700 transition-all flex flex-col justify-between"
            >
              <div>
                {/* Header: Code, Title, University & Fee */}
                <div className="flex items-start justify-between gap-2.5">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-zinc-100 dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400">
                        {course.code}
                      </span>
                      <span className="text-[9px] px-1.5 py-0.2 rounded bg-zinc-900/10 text-zinc-700 dark:text-zinc-200 font-semibold border border-zinc-200 dark:border-zinc-800">
                        {course.courseLevel || 'PG'}
                      </span>
                    </div>

                    <h3 className="font-extrabold text-xs sm:text-sm text-zinc-900 dark:text-zinc-50 mt-1">
                      {course.title}
                    </h3>

                    <div className="text-[11px] text-zinc-700 dark:text-zinc-200 flex items-center gap-1 mt-0.5">
                      <GraduationCap className="w-3 h-3" />
                      <span>{course.universityName}</span>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="text-base font-black text-zinc-900 dark:text-zinc-50">
                      ₹{course.totalFee.toLocaleString('en-IN')}
                    </div>
                    <div className="text-[10px] text-zinc-500 dark:text-zinc-400">
                      ₹{course.semesterFee.toLocaleString('en-IN')} / sem
                    </div>
                  </div>
                </div>

                {/* Details Breakdown */}
                <div className="p-2.5 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 space-y-1.5 text-[11px] mt-2.5">
                  <div className="text-zinc-700 dark:text-zinc-200">
                    <strong>Duration:</strong> {course.duration} • <strong>Mode:</strong> {course.mode}
                  </div>
                  <div className="text-zinc-500 dark:text-zinc-400 line-clamp-1">
                    <strong>Eligibility:</strong> {course.eligibility}
                  </div>
                  <div className="text-zinc-500 dark:text-zinc-400 flex items-center gap-2 flex-wrap pt-0.5">
                    <span className="text-zinc-700 dark:text-zinc-200 font-semibold">✓ 0% Interest EMI</span>
                    <span>•</span>
                    <span className="truncate max-w-[200px]">
                      Loans: {(course.loanPartners || ['Avanse', 'GrayQuest']).join(', ')}
                    </span>
                  </div>
                  {course.scholarshipUpto > 0 && (
                    <div className="text-zinc-800 dark:text-zinc-100 font-medium">
                      Scholarship: Up to ₹{course.scholarshipUpto.toLocaleString('en-IN')}
                    </div>
                  )}
                </div>

                {/* FINANCIAL & COMMISSION PERMISSION ACCORDION */}
                {/* ADMIN VIEW: Full university commission, partner P-share, and Vidya Marg margin */}
                {isAdmin && (
                  <div className="mt-2.5 p-2.5 rounded-xl bg-[var(--vm-surface)] border border-zinc-200 dark:border-zinc-800 space-y-1 text-[11px]">
                    <div className="flex items-center justify-between font-bold text-zinc-800 dark:text-zinc-100">
                      <div className="flex items-center gap-1">
                        <Coins className="w-3.5 h-3.5" />
                        <span>Commission Structure (Admin View)</span>
                      </div>
                      <button
                        onClick={() => setActiveView('commission')}
                        className="text-[10px] underline hover:text-zinc-800 dark:hover:text-zinc-100 dark:text-zinc-100"
                      >
                        Manage Rules →
                      </button>
                    </div>
                    <div className="grid grid-cols-3 gap-1 pt-1 text-center font-mono">
                      <div className="p-1 rounded bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
                        <div className="text-[9px] text-zinc-500 dark:text-zinc-400">Uni Commission</div>
                        <div className="text-zinc-700 dark:text-zinc-200 font-bold">
                          {adminRule?.universityShareValue || 25}%
                        </div>
                      </div>
                      <div className="p-1 rounded bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
                        <div className="text-[9px] text-zinc-500 dark:text-zinc-400">Partner P-Share</div>
                        <div className="text-zinc-700 dark:text-zinc-200 font-bold">
                          {adminRule?.partnerPShareValue || 15}%
                        </div>
                      </div>
                      <div className="p-1 rounded bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
                        <div className="text-[9px] text-zinc-500 dark:text-zinc-400">Vidya Marg Margin</div>
                        <div className="text-zinc-600 dark:text-zinc-300 font-bold">
                          {adminRule?.vidyaMargMarginValue || 10}%
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* B2B PARTNER VIEW: Strict Isolation - University commission & VM margin HIDDEN */}
                {isPartner && (
                  <div className="mt-2.5 p-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-900/30 border border-zinc-200 dark:border-zinc-800 space-y-1 text-[11px]">
                    <div className="flex items-center justify-between font-bold text-zinc-700 dark:text-zinc-200">
                      <div className="flex items-center gap-1">
                        <Coins className="w-3.5 h-3.5" />
                        <span>Your Partner P-Share Payout</span>
                      </div>
                      <span className="text-[10px] px-1.5 py-0.2 rounded bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200">
                        Applicable Tier
                      </span>
                    </div>
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-zinc-700 dark:text-zinc-200">Commission Rate:</span>
                      <strong className="text-zinc-700 dark:text-zinc-200 font-mono text-xs">
                        {partnerPSharePct}% Course Fee
                      </strong>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-zinc-700 dark:text-zinc-200">Expected Payout per Admission:</span>
                      <strong className="text-zinc-900 dark:text-zinc-50 font-mono text-xs">
                        ₹{partnerExpectedPayout.toLocaleString('en-IN')}
                      </strong>
                    </div>
                  </div>
                )}
              </div>

              {/* Bottom Actions: Reseller Link, Brochure, Edit */}
              <div className="pt-2 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => handleCopyLink(resellerLink)}
                    className="px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-900 text-zinc-800 dark:text-zinc-100 hover:text-white text-[11px] font-semibold flex items-center gap-1 border border-zinc-200 dark:border-zinc-800 transition-all"
                    title="Copy Course Reseller Link"
                  >
                    {copiedCourseLink === resellerLink ? (
                      <>
                        <Check className="w-3 h-3" />
                        <span>Copied!</span>
                      </>
                    ) : (
                      <>
                        <Link className="w-3 h-3" />
                        <span>Reseller Link</span>
                      </>
                    )}
                  </button>

                  <a
                    href={`https://api.whatsapp.com/send?text=${encodeURIComponent(
                      `Explore ${course.title} at ${course.universityName} (Total Fee: ₹${course.totalFee.toLocaleString(
                        'en-IN'
                      )}). 0% Interest EMI available. Apply now: ${resellerLink}`
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="p-1 rounded-lg bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-900 text-zinc-700 dark:text-zinc-200 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 transition-colors"
                    title="Share via WhatsApp"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                  </a>

                  <a
                    href={course.brochureUrl || 'https://vidyamarg.com/brochures/syllabus.pdf'}
                    target="_blank"
                    rel="noreferrer"
                    className="px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 text-[11px] font-semibold flex items-center gap-1 border border-zinc-300 dark:border-zinc-700 transition-colors"
                  >
                    <Download className="w-3 h-3 text-zinc-700 dark:text-zinc-200" />
                    <span>Brochure</span>
                  </a>

                  {course.feeHistory?.length > 1 && (
                    <button
                      onClick={() => setViewHistoryCourse(course)}
                      className="p-1 rounded-lg bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50"
                      title="View Fee History"
                    >
                      <History className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {isAdmin && (
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleOpenEditModal(course)}
                      className="p-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50"
                      title="Edit Course"
                    >
                      <Edit3 className="w-3 h-3" />
                    </button>
                    <button
                      onClick={() => {
                        if (confirm(`Delete course ${course.title}?`)) {
                          deleteCourse(course.id);
                        }
                      }}
                      className="p-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-900 hover:bg-red-950/40 text-zinc-500 dark:text-zinc-400 hover:text-red-400"
                      title="Delete Course"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* ============================================================== */}
      {/* ADD / EDIT COURSE MODAL (5 Comprehensive Sections) */}
      {/* ============================================================== */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-zinc-50 dark:bg-black/80 backdrop-blur-sm flex items-center justify-center p-2.5 sm:p-4 overflow-y-auto animate-in fade-in duration-150">
          <div className="w-full max-w-4xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col">
            {/* Header */}
            <div className="p-4 bg-[var(--vm-surface)] border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
              <div>
                <h3 className="text-sm sm:text-base font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />
                  <span>{editingCourseId ? 'Edit Course Master' : 'Add New Degree Program / Course'}</span>
                </h3>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                  Configure program code, fee breakdowns, scholarships, brochures, and eligibility.
                </p>
              </div>

              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900"
              >
                ✕
              </button>
            </div>

            {/* Modal Tabs */}
            <div className="px-4 pt-2 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-black/60 flex items-center gap-1 overflow-x-auto">
              {[
                { id: 'info', label: 'A. Course Information' },
                { id: 'eligibility', label: 'B. Eligibility & Admission' },
                { id: 'fees', label: 'C. Fees & Financials' },
                { id: 'documents', label: 'D. Documents & Media' },
                { id: 'placement', label: 'E. Placement & Career' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setModalTab(tab.id as any)}
                  className={`px-3 py-1.5 rounded-t-lg text-xs font-semibold whitespace-nowrap border-b-2 transition-all ${
                    modalTab === tab.id
                      ? 'border-zinc-300 dark:border-zinc-700 text-zinc-800 dark:text-zinc-100 bg-white dark:bg-zinc-950'
                      : 'border-transparent text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-100 dark:text-zinc-100'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSaveCourse} className="p-4 overflow-y-auto flex-1 space-y-4">
              {/* TAB A: COURSE INFORMATION */}
              {modalTab === 'info' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block mb-1">
                      Parent University / College *
                    </label>
                    <select
                      value={formUniId}
                      onChange={(e) => setFormUniId(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-50 focus:outline-none"
                    >
                      {universities.map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.name} ({u.shortName})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block mb-1">
                      Course Name (e.g. Online MBA) *
                    </label>
                    <input
                      type="text"
                      required
                      value={formTitle}
                      onChange={(e) => setFormTitle(e.target.value)}
                      placeholder="Online MBA (Dual Specialization)"
                      className="w-full px-3 py-1.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-50 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block mb-1">
                      Course Code *
                    </label>
                    <input
                      type="text"
                      value={formCode}
                      onChange={(e) => setFormCode(e.target.value)}
                      placeholder="AMITY-MBA-DL"
                      className="w-full px-3 py-1.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-50 font-mono focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block mb-1">
                      Degree / Qualification
                    </label>
                    <input
                      type="text"
                      value={formDegree}
                      onChange={(e) => setFormDegree(e.target.value)}
                      placeholder="MBA / MCA / BBA / B.Com"
                      className="w-full px-3 py-1.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-50 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block mb-1">
                      Stream / Specialization
                    </label>
                    <input
                      type="text"
                      value={formStream}
                      onChange={(e) => setFormStream(e.target.value)}
                      placeholder="Marketing, Finance, AI & Cloud"
                      className="w-full px-3 py-1.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-50 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block mb-1">
                      Course Level
                    </label>
                    <select
                      value={formLevel}
                      onChange={(e) => setFormLevel(e.target.value as any)}
                      className="w-full px-3 py-1.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-50 focus:outline-none"
                    >
                      <option value="PG">Postgraduate (PG)</option>
                      <option value="UG">Undergraduate (UG)</option>
                      <option value="Diploma">Diploma</option>
                      <option value="Certificate">Certificate</option>
                      <option value="Doctoral">Doctoral (Ph.D)</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block mb-1">
                      Study Mode
                    </label>
                    <select
                      value={formMode}
                      onChange={(e) => setFormMode(e.target.value as any)}
                      className="w-full px-3 py-1.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-50 focus:outline-none"
                    >
                      <option value="Online">Online</option>
                      <option value="Distance">ODL / Distance</option>
                      <option value="Regular">Regular</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block mb-1">
                      Duration & Semesters
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={formDuration}
                        onChange={(e) => setFormDuration(e.target.value)}
                        placeholder="2 Years"
                        className="w-full px-3 py-1.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-50 focus:outline-none"
                      />
                      <input
                        type="number"
                        value={formSemesters}
                        onChange={(e) => setFormSemesters(e.target.value)}
                        placeholder="4 Semesters"
                        className="w-full px-3 py-1.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-50 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* TAB B: ELIGIBILITY & ADMISSION */}
              {modalTab === 'eligibility' && (
                <div className="space-y-3 text-xs">
                  <div>
                    <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block mb-1">
                      Minimum Qualification *
                    </label>
                    <input
                      type="text"
                      value={formMinQualification}
                      onChange={(e) => setFormMinQualification(e.target.value)}
                      placeholder="Graduation in any stream with min 50% from recognized university"
                      className="w-full px-3 py-1.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-50 focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block mb-1">
                        Minimum Marks / CGPA
                      </label>
                      <input
                        type="text"
                        value={formMinMarks}
                        onChange={(e) => setFormMinMarks(e.target.value)}
                        placeholder="50% (45% for SC/ST)"
                        className="w-full px-3 py-1.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-50 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block mb-1">
                        Entrance Exam Requirement
                      </label>
                      <input
                        type="text"
                        value={formEntranceExam}
                        onChange={(e) => setFormEntranceExam(e.target.value)}
                        placeholder="Direct Admission / No Entrance Required"
                        className="w-full px-3 py-1.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-50 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block mb-1">
                        Work Experience Required
                      </label>
                      <input
                        type="text"
                        value={formWorkExp}
                        onChange={(e) => setFormWorkExp(e.target.value)}
                        placeholder="Not Required"
                        className="w-full px-3 py-1.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-50 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block mb-1">
                        Age Criteria
                      </label>
                      <input
                        type="text"
                        value={formAgeCriteria}
                        onChange={(e) => setFormAgeCriteria(e.target.value)}
                        placeholder="No Age Limit"
                        className="w-full px-3 py-1.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-50 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block mb-1">
                      Required Documents (Comma separated)
                    </label>
                    <input
                      type="text"
                      value={formRequiredDocs}
                      onChange={(e) => setFormRequiredDocs(e.target.value)}
                      placeholder="10th Marksheet, 12th Marksheet, Graduation Certificate, Aadhaar Card"
                      className="w-full px-3 py-1.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-50 focus:outline-none"
                    />
                  </div>
                </div>
              )}

              {/* TAB C: FEES & FINANCIALS */}
              {modalTab === 'fees' && (
                <div className="space-y-3 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block mb-1">
                        Total Course Fee (₹) *
                      </label>
                      <input
                        type="number"
                        required
                        value={formTotalFee}
                        onChange={(e) => {
                          setFormTotalFee(e.target.value);
                          const tf = parseInt(e.target.value) || 0;
                          setFormSemFee(String(Math.round(tf / 4)));
                          setFormAnnualFee(String(Math.round(tf / 2)));
                        }}
                        className="w-full px-3 py-1.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-50 font-mono focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block mb-1">
                        Semester Fee (₹)
                      </label>
                      <input
                        type="number"
                        value={formSemFee}
                        onChange={(e) => setFormSemFee(e.target.value)}
                        className="w-full px-3 py-1.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-50 font-mono focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block mb-1">
                        Registration Fee (₹)
                      </label>
                      <input
                        type="number"
                        value={formRegFee}
                        onChange={(e) => setFormRegFee(e.target.value)}
                        className="w-full px-3 py-1.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-50 font-mono focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block mb-1">
                        Scholarship Amount (₹)
                      </label>
                      <input
                        type="number"
                        value={formScholarshipUpto}
                        onChange={(e) => setFormScholarshipUpto(e.target.value)}
                        className="w-full px-3 py-1.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-50 font-mono focus:outline-none"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block mb-1">
                        Financing Partners (0% EMI)
                      </label>
                      <input
                        type="text"
                        value={formLoanPartners}
                        onChange={(e) => setFormLoanPartners(e.target.value)}
                        placeholder="Avanse Financial, GrayQuest, Propelld, LiquiLoans"
                        className="w-full px-3 py-1.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-50 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* TAB D: DOCUMENTS & MEDIA */}
              {modalTab === 'documents' && (
                <div className="space-y-3 text-xs">
                  <div>
                    <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block mb-1">
                      Course Brochure PDF URL
                    </label>
                    <input
                      type="url"
                      value={formBrochureUrl}
                      onChange={(e) => setFormBrochureUrl(e.target.value)}
                      placeholder="https://vidyamarg.com/brochures/syllabus.pdf"
                      className="w-full px-3 py-1.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-50 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block mb-1">
                      Official Course Webpage
                    </label>
                    <input
                      type="url"
                      value={formOfficialUrl}
                      onChange={(e) => setFormOfficialUrl(e.target.value)}
                      placeholder="https://vidyamarg.com/courses/mba"
                      className="w-full px-3 py-1.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-50 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block mb-1">
                      Curriculum / Key Subjects
                    </label>
                    <textarea
                      rows={3}
                      value={formCurriculum}
                      onChange={(e) => setFormCurriculum(e.target.value)}
                      placeholder="Semester 1: Marketing, Accounting. Semester 2: Business Analytics..."
                      className="w-full p-2.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-50 focus:outline-none"
                    />
                  </div>
                </div>
              )}

              {/* TAB E: PLACEMENT & CAREER */}
              {modalTab === 'placement' && (
                <div className="space-y-3 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block mb-1">
                        Average Package
                      </label>
                      <input
                        type="text"
                        value={formAvgPackage}
                        onChange={(e) => setFormAvgPackage(e.target.value)}
                        placeholder="₹6.5 LPA"
                        className="w-full px-3 py-1.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-50 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block mb-1">
                        Highest Package
                      </label>
                      <input
                        type="text"
                        value={formHighestPackage}
                        onChange={(e) => setFormHighestPackage(e.target.value)}
                        placeholder="₹18.0 LPA"
                        className="w-full px-3 py-1.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-50 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block mb-1">
                        Placement Rate
                      </label>
                      <input
                        type="text"
                        value={formPlacementRate}
                        onChange={(e) => setFormPlacementRate(e.target.value)}
                        placeholder="88%"
                        className="w-full px-3 py-1.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-50 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block mb-1">
                      Recruiters & Hiring Partners (Comma separated)
                    </label>
                    <input
                      type="text"
                      value={formHiringPartners}
                      onChange={(e) => setFormHiringPartners(e.target.value)}
                      placeholder="TCS, Amazon, Deloitte, HDFC Bank, Infosys, Wipro, Accenture"
                      className="w-full px-3 py-1.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-50 focus:outline-none"
                    />
                  </div>
                </div>
              )}

              {/* Modal Footer */}
              <div className="pt-3 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-3 py-1.5 rounded-lg text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 text-xs"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="px-5 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black font-bold text-xs shadow-md shadow-zinc-200 dark:shadow-black/40"
                >
                  Save Course
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* FEE HISTORY MODAL */}
      {/* ============================================================== */}
      {viewHistoryCourse && (
        <div className="fixed inset-0 z-50 bg-zinc-50 dark:bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
                  <History className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />
                  <span>Fee Version Audit History</span>
                </h3>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">{viewHistoryCourse.title}</p>
              </div>
              <button
                onClick={() => setViewHistoryCourse(null)}
                className="text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 text-xs"
              >
                ✕
              </button>
            </div>

            <div className="space-y-2 text-xs">
              {(viewHistoryCourse.feeHistory || []).map((ver, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 space-y-1">
                  <div className="flex items-center justify-between font-bold text-zinc-900 dark:text-zinc-50">
                    <span>{ver.version}</span>
                    <span className="text-zinc-700 dark:text-zinc-200">₹{ver.totalFee.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="text-[11px] text-zinc-500 dark:text-zinc-400 flex items-center justify-between">
                    <span>Effective: {ver.effectiveFrom}</span>
                    <span>Updated by: {ver.updatedBy}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
