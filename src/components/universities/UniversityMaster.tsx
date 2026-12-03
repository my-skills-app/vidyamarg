'use client'

import React, { useState } from 'react';
import { useCRM } from '../../context/CRMContext';
import { University, Course, StudyMode } from '../../types/crm';
import {
  GraduationCap,
  BookOpen,
  Download,
  ExternalLink,
  Plus,
  ShieldCheck,
  Award,
  Calendar,
  Building,
  CheckCircle,
  FileText,
  History,
  Layers,
  Sparkles,
  CreditCard,
  Share2,
  Copy,
  Check,
  Search,
  Filter,
  MapPin,
  Phone,
  Mail,
  Globe,
  Sliders,
  AlertCircle,
  Trash2,
  Edit3,
  Heart,
  ChevronRight,
  Eye,
  FileSpreadsheet,
  Link,
  MessageCircle,
} from 'lucide-react';

export const UniversityMaster: React.FC = () => {
  const {
    universities,
    courses,
    addUniversity,
    updateUniversity,
    deleteUniversity,
    toggleFavoriteUniversity,
    addCourse,
    currentUser,
    openImportExportModal,
    partners,
  } = useCRM();

  const isAdmin = currentUser.role === 'SUPER_ADMIN' || currentUser.role === 'ADMIN';
  const isPartner = currentUser.role === 'B2B_PARTNER';

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('ALL');
  const [ownershipFilter, setOwnershipFilter] = useState<string>('ALL');
  const [modeFilter, setModeFilter] = useState<string>('ALL');
  const [selectedUniId, setSelectedUniId] = useState<string>(universities[0]?.id || '');
  const [copiedLink, setCopiedLink] = useState<string | null>(null);

  // Add/Edit University Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUniId, setEditingUniId] = useState<string | null>(null);
  const [modalTab, setModalTab] = useState<'basic' | 'recognition' | 'location' | 'admission'>('basic');

  // Form Fields - Tab A: Basic Information
  const [formName, setFormName] = useState('');
  const [formShortName, setFormShortName] = useState('');
  const [formCode, setFormCode] = useState('');
  const [formInstitutionType, setFormInstitutionType] = useState<'University' | 'College' | 'Institute'>('University');
  const [formOwnership, setFormOwnership] = useState<'Government' | 'Private' | 'Deemed' | 'Central' | 'State'>('Private');
  const [formEstablishedYear, setFormEstablishedYear] = useState('2005');
  const [formWebsite, setFormWebsite] = useState('https://vidyamarg.com');
  const [formAdmissionUrl, setFormAdmissionUrl] = useState('');
  const [formResellerLink, setFormResellerLink] = useState('');
  const [formLogo, setFormLogo] = useState('https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=120&auto=format&fit=crop&q=80');
  const [formCoverImage, setFormCoverImage] = useState('https://images.unsplash.com/photo-1562774053-701939374585?w=800&auto=format&fit=crop&q=80');
  const [formShortDesc, setFormShortDesc] = useState('');
  const [formDetailedDesc, setFormDetailedDesc] = useState('');
  const [formStatus, setFormStatus] = useState<'Active' | 'Inactive'>('Active');
  const [formIsFavorite, setFormIsFavorite] = useState(false);

  // Form Fields - Tab B: Accreditation & Recognition
  const [formUgcStatus, setFormUgcStatus] = useState('UGC-DEB Entitled');
  const [formNaacGrade, setFormNaacGrade] = useState('A+');
  const [formNaacCgpa, setFormNaacCgpa] = useState('3.52 / 4.0');
  const [formNaacValidUntil, setFormNaacValidUntil] = useState('2028-12-31');
  const [formAicteStatus, setFormAicteStatus] = useState('Approved');
  const [formNirfRank, setFormNirfRank] = useState('#32 University Category');
  const [formNirfCategory, setFormNirfCategory] = useState('University');
  const [formNirfYear, setFormNirfYear] = useState('2026');
  const [formNbaAccreditation, setFormNbaAccreditation] = useState('Accredited Tier-1');
  const [formOtherApprovals, setFormOtherApprovals] = useState('WES Recognized, AIU Member, QS Ranked');
  const [formVerificationSourceUrl, setFormVerificationSourceUrl] = useState('https://deb.ugc.ac.in');
  const [formLastVerifiedDate, setFormLastVerifiedDate] = useState('2026-09-15');

  // Form Fields - Tab C: Location & Contact
  const [formCountry, setFormCountry] = useState('India');
  const [formState, setFormState] = useState('Uttar Pradesh');
  const [formDistrict, setFormDistrict] = useState('Gautam Buddha Nagar');
  const [formCity, setFormCity] = useState('Noida');
  const [formAddress, setFormAddress] = useState('Sector 125, Expressway Campus');
  const [formPincode, setFormPincode] = useState('201313');
  const [formStudyCentres, setFormStudyCentres] = useState('Noida, Lucknow, Patna');
  const [formGoogleMapsUrl, setFormGoogleMapsUrl] = useState('https://maps.google.com');
  const [formContactPhone, setFormContactPhone] = useState('+91 99050 86662');
  const [formContactEmail, setFormContactEmail] = useState('admissions@vidyamarg.com');
  const [formContactPerson, setFormContactPerson] = useState('Director of Admissions');
  const [formRegionalOffices, setFormRegionalOffices] = useState('Patna: Fraser Road, Lucknow: Hazratganj');

  // Form Fields - Tab D: Admission & Marketing
  const [formStudyModes, setFormStudyModes] = useState<StudyMode[]>(['Online', 'Distance']);
  const [formAdmissionCycle, setFormAdmissionCycle] = useState('July-August 2026 Batch (Admissions Open)');
  const [formAdmissionStatus, setFormAdmissionStatus] = useState<'Open' | 'Closing Soon' | 'Closed'>('Open');
  const [formApplicationStart, setFormApplicationStart] = useState('2026-06-01');
  const [formApplicationEnd, setFormApplicationEnd] = useState('2026-11-30');
  const [formEligibilitySummary, setFormEligibilitySummary] = useState('10+2 / Graduation from recognized board');
  const [formScholarshipInfo, setFormScholarshipInfo] = useState('Up to ₹25,000 Early Bird & Armed Forces Concession');
  const [formProspectusUrl, setFormProspectusUrl] = useState('https://vidyamarg.com/brochures/university_guide.pdf');
  const [formFeeStructurePdfUrl, setFormFeeStructurePdfUrl] = useState('https://vidyamarg.com/brochures/fee_structure.pdf');
  const [formPlacementReportPdfUrl, setFormPlacementReportPdfUrl] = useState('https://vidyamarg.com/brochures/placement_report.pdf');
  const [formBrochureUrl, setFormBrochureUrl] = useState('https://vidyamarg.com/brochures/university_guide.pdf');
  const [formDisplayOrder, setFormDisplayOrder] = useState('1');
  const [formIsFeatured, setFormIsFeatured] = useState(true);

  // Quick Add Course Modal state
  const [isQuickAddCourseOpen, setIsQuickAddCourseOpen] = useState(false);
  const [quickCourseTitle, setQuickCourseTitle] = useState('');
  const [quickCourseDuration, setQuickCourseDuration] = useState('2 Years');
  const [quickCourseFee, setQuickCourseFee] = useState('175000');
  const [quickCourseSemFee, setQuickCourseSemFee] = useState('43750');
  const [quickCourseElig, setQuickCourseElig] = useState('Graduation with min 50%');

  // Filter logic
  const filteredUniversities = universities.filter((u) => {
    const matchesSearch =
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.shortName.toLowerCase().includes(search.toLowerCase()) ||
      u.code.toLowerCase().includes(search.toLowerCase()) ||
      (u.city || u.location || '').toLowerCase().includes(search.toLowerCase());

    const matchesType = typeFilter === 'ALL' || (u.institutionType || 'University') === typeFilter;
    const matchesOwnership = ownershipFilter === 'ALL' || (u.ownership || u.type) === ownershipFilter;
    const matchesMode =
      modeFilter === 'ALL' ||
      (u.studyModes && u.studyModes.includes(modeFilter as StudyMode));

    return matchesSearch && matchesType && matchesOwnership && matchesMode;
  });

  const selectedUni =
    universities.find((u) => u.id === selectedUniId) ||
    filteredUniversities[0] ||
    universities[0];

  const coursesUnderSelectedUni = courses.filter((c) => c.universityId === selectedUni?.id);

  // Dynamic Partner Reseller Link Generator
  const getPartnerResellerLink = (uni: University) => {
    const baseSlug = uni.shortName ? uni.shortName.toLowerCase().replace(/\s+/g, '') : 'apply';
    const partnerCode = isPartner ? currentUser.partnerId || 'VM01P' : 'reseller';
    // Base URL default is vidyamarg.com as specified in prompt
    return `https://vidyamarg.com/apply/${baseSlug}?ref=${partnerCode}`;
  };

  const handleCopyResellerLink = (linkToCopy: string) => {
    navigator.clipboard.writeText(linkToCopy);
    setCopiedLink(linkToCopy);
    setTimeout(() => setCopiedLink(null), 2500);
  };

  const handleOpenAddModal = () => {
    setEditingUniId(null);
    setModalTab('basic');
    setFormName('');
    setFormShortName('');
    setFormCode('');
    setFormInstitutionType('University');
    setFormOwnership('Private');
    setFormEstablishedYear('2005');
    setFormWebsite('https://vidyamarg.com');
    setFormAdmissionUrl('https://vidyamarg.com/apply');
    setFormResellerLink('https://vidyamarg.com/apply?ref=reseller');
    setFormShortDesc('');
    setFormDetailedDesc('');
    setFormStatus('Active');
    setFormIsFavorite(false);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (uni: University) => {
    setEditingUniId(uni.id);
    setModalTab('basic');
    setFormName(uni.name);
    setFormShortName(uni.shortName);
    setFormCode(uni.code);
    setFormInstitutionType(uni.institutionType || 'University');
    setFormOwnership(uni.ownership || 'Private');
    setFormEstablishedYear(String(uni.establishedYear || '2005'));
    setFormWebsite(uni.website || 'https://vidyamarg.com');
    setFormAdmissionUrl(uni.admissionUrl || `https://vidyamarg.com/apply/${uni.shortName.toLowerCase()}`);
    setFormResellerLink(uni.resellerLink || getPartnerResellerLink(uni));
    setFormLogo(uni.logo);
    setFormCoverImage(uni.coverImage || '');
    setFormShortDesc(uni.shortDescription || '');
    setFormDetailedDesc(uni.description);
    setFormStatus(uni.status || 'Active');
    setFormIsFavorite(Boolean(uni.isFavorite));

    // Accreditations
    setFormUgcStatus(uni.ugcStatus);
    setFormNaacGrade(uni.naacGrade);
    setFormNaacCgpa(uni.naacCgpa || '3.52 / 4.0');
    setFormNaacValidUntil(uni.naacValidUntil || '2028-12-31');
    setFormAicteStatus(uni.aicteStatus || 'Approved');
    setFormNirfRank(uni.nirfRank || '#32');
    setFormNirfCategory(uni.nirfCategory || 'University');
    setFormNirfYear(uni.nirfYear || '2026');
    setFormNbaAccreditation(uni.nbaAccreditation || 'Accredited');
    setFormOtherApprovals((uni.otherApprovals || []).join(', '));
    setFormVerificationSourceUrl(uni.verificationSourceUrl || 'https://deb.ugc.ac.in');
    setFormLastVerifiedDate(uni.lastVerifiedDate || '2026-09-15');

    // Location
    setFormCountry(uni.country || 'India');
    setFormState(uni.state);
    setFormDistrict(uni.district || '');
    setFormCity(uni.city || uni.location);
    setFormAddress(uni.address || '');
    setFormPincode(uni.pincode || '');
    setFormStudyCentres(uni.studyCentres || '');
    setFormGoogleMapsUrl(uni.googleMapsUrl || 'https://maps.google.com');
    setFormContactPhone(uni.contactPhone || '+91 99050 86662');
    setFormContactEmail(uni.contactEmail || 'admissions@vidyamarg.com');
    setFormContactPerson(uni.contactPerson || '');
    setFormRegionalOffices((uni.regionalOffices || []).join(', '));

    // Admission & Marketing
    setFormStudyModes(uni.studyModes || ['Online', 'Distance']);
    setFormAdmissionCycle(uni.admissionCycle || 'July 2026 Intake');
    setFormAdmissionStatus(uni.admissionStatus);
    setFormApplicationStart(uni.applicationStart);
    setFormApplicationEnd(uni.applicationEnd);
    setFormEligibilitySummary(uni.admissionEligibilitySummary || '');
    setFormScholarshipInfo(uni.scholarshipInfo || '');
    setFormProspectusUrl(uni.prospectusUrl || uni.brochureUrl || '');
    setFormFeeStructurePdfUrl(uni.feeStructurePdfUrl || '');
    setFormPlacementReportPdfUrl(uni.placementReportPdfUrl || '');
    setFormBrochureUrl(uni.brochureUrl || '');
    setFormDisplayOrder(String(uni.displayOrder || '1'));
    setFormIsFeatured(Boolean(uni.isFeatured));

    setIsModalOpen(true);
  };

  const handleSaveUniversity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formShortName.trim()) {
      alert('Please fill the University Name and Short Name.');
      return;
    }

    const payload: Omit<University, 'id' | 'totalCoursesCount'> = {
      name: formName,
      shortName: formShortName,
      code: formCode || `${formShortName.toUpperCase()}-ONL`,
      institutionType: formInstitutionType,
      ownership: formOwnership,
      establishedYear: parseInt(formEstablishedYear) || 2005,
      website: formWebsite || 'https://vidyamarg.com',
      admissionUrl: formAdmissionUrl || `https://vidyamarg.com/apply/${formShortName.toLowerCase()}`,
      resellerLink: formResellerLink || `https://vidyamarg.com/apply/${formShortName.toLowerCase()}?ref=reseller`,
      logo: formLogo,
      coverImage: formCoverImage,
      shortDescription: formShortDesc,
      description: formDetailedDesc || `${formName} offers recognized online and hybrid programs.`,
      status: formStatus,
      isFavorite: formIsFavorite,

      // Recognition
      ugcStatus: formUgcStatus,
      naacGrade: formNaacGrade,
      naacCgpa: formNaacCgpa,
      naacValidUntil: formNaacValidUntil,
      aicteStatus: formAicteStatus,
      nirfRank: formNirfRank,
      nirfCategory: formNirfCategory,
      nirfYear: formNirfYear,
      nbaAccreditation: formNbaAccreditation,
      otherApprovals: formOtherApprovals.split(',').map((s) => s.trim()).filter(Boolean),
      verificationSourceUrl: formVerificationSourceUrl,
      lastVerifiedDate: formLastVerifiedDate,

      // Location
      country: formCountry,
      state: formState,
      district: formDistrict,
      city: formCity,
      location: `${formCity}, ${formState}`,
      address: formAddress,
      pincode: formPincode,
      studyCentres: formStudyCentres,
      googleMapsUrl: formGoogleMapsUrl,
      contactPhone: formContactPhone,
      contactEmail: formContactEmail,
      contactPerson: formContactPerson,
      regionalOffices: formRegionalOffices.split(',').map((s) => s.trim()).filter(Boolean),

      // Admission
      type: formOwnership === 'Government' ? 'State' : (formOwnership as any),
      studyModes: formStudyModes,
      admissionCycle: formAdmissionCycle,
      admissionStatus: formAdmissionStatus,
      applicationStart: formApplicationStart,
      applicationEnd: formApplicationEnd,
      admissionEligibilitySummary: formEligibilitySummary,
      scholarshipInfo: formScholarshipInfo,
      prospectusUrl: formProspectusUrl,
      feeStructurePdfUrl: formFeeStructurePdfUrl,
      placementReportPdfUrl: formPlacementReportPdfUrl,
      brochureUrl: formBrochureUrl,
      displayOrder: parseInt(formDisplayOrder) || 1,
      isFeatured: formIsFeatured,
    };

    if (editingUniId) {
      updateUniversity(editingUniId, payload);
    } else {
      addUniversity(payload);
    }

    setIsModalOpen(false);
  };

  const handleQuickAddCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickCourseTitle.trim() || !selectedUni) return;

    addCourse({
      universityId: selectedUni.id,
      universityName: selectedUni.name,
      title: quickCourseTitle,
      code: `${selectedUni.shortName.toUpperCase()}-${quickCourseTitle.substring(0, 3).toUpperCase()}`,
      duration: quickCourseDuration,
      mode: 'Online',
      eligibility: quickCourseElig,
      totalFee: parseInt(quickCourseFee) || 175000,
      registrationFee: 1500,
      examFee: 0,
      semesterFee: parseInt(quickCourseSemFee) || 43750,
      emiAvailable: true,
      loanAvailable: true,
      loanPartners: ['Avanse Financial', 'GrayQuest', 'Finz Capital'],
      scholarshipUpto: 25000,
      brochureUrl: 'https://vidyamarg.com/brochures/syllabus.pdf',
    });

    setIsQuickAddCourseOpen(false);
    setQuickCourseTitle('');
  };

  return (
    <div className="space-y-4 pb-12">
      {/* Top Header Card */}
      <div className="bg-[var(--vm-surface)] p-4 sm:p-5 rounded-lg border border-zinc-200 dark:border-zinc-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-zinc-700 dark:text-zinc-200" />
            <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 font-bold border border-zinc-200 dark:border-zinc-800">
              Admin & Partner Master
            </span>
            <span className="text-xs text-zinc-500 dark:text-zinc-400">
              {universities.length} Institutions Registered
            </span>
          </div>
          <h1 className="text-lg sm:text-xl font-black text-zinc-900 dark:text-zinc-50 tracking-tight mt-1">
            Universities & Colleges Master
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Admin panel: Add/edit institutions, course offerings, verified accreditations, and unique B2B reseller links.
          </p>
        </div>

        {/* Action Toolbar: Add New → Import → Export */}
        <div className="flex items-center gap-2 flex-wrap">
          {isAdmin && (
            <button
              onClick={handleOpenAddModal}
              className="px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black font-bold text-xs flex items-center gap-1.5 shadow-md shadow-zinc-200 dark:shadow-black/40 transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>+ Add New University</span>
            </button>
          )}

          <button
            onClick={() => openImportExportModal('universities', 'import')}
            className="px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-100 font-semibold text-xs border border-zinc-300 dark:border-zinc-700 flex items-center gap-1.5 transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" />
            <span>Import Data</span>
          </button>

          <button
            onClick={() => openImportExportModal('universities', 'export')}
            className="px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-100 font-semibold text-xs border border-zinc-300 dark:border-zinc-700 flex items-center gap-1.5 transition-colors"
          >
            <Share2 className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" />
            <span>Export Data</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white dark:bg-zinc-950 p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 text-xs">
        <div className="relative lg:col-span-2">
          <Search className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search universities by name, code, state, or NIRF..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-50 placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:border-blue-500/50"
          />
        </div>

        <div>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="w-full px-2.5 py-1.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-700 dark:text-zinc-200 focus:outline-none"
          >
            <option value="ALL">Institution: All Types</option>
            <option value="University">Universities</option>
            <option value="College">Colleges</option>
            <option value="Institute">Institutes</option>
          </select>
        </div>

        <div>
          <select
            value={ownershipFilter}
            onChange={(e) => setOwnershipFilter(e.target.value)}
            className="w-full px-2.5 py-1.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-700 dark:text-zinc-200 focus:outline-none"
          >
            <option value="ALL">Ownership: All</option>
            <option value="Private">Private</option>
            <option value="Government">Government / Central</option>
            <option value="Deemed">Deemed-to-be</option>
            <option value="State">State University</option>
          </select>
        </div>

        <div>
          <select
            value={modeFilter}
            onChange={(e) => setModeFilter(e.target.value)}
            className="w-full px-2.5 py-1.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-700 dark:text-zinc-200 focus:outline-none"
          >
            <option value="ALL">Study Mode: All</option>
            <option value="Online">Online Degree</option>
            <option value="Distance">ODL / Distance</option>
            <option value="Regular">Regular Campus</option>
          </select>
        </div>
      </div>

      {/* Main 2-Column Grid: University List & Detailed View */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Left Column: University List Cards */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-zinc-500 dark:text-zinc-400 px-1">
            <span>Universities & Colleges ({filteredUniversities.length})</span>
            <span className="text-[10px] text-zinc-700 dark:text-zinc-200">Click to inspect</span>
          </div>

          <div className="space-y-2 max-h-[850px] overflow-y-auto pr-1">
            {filteredUniversities.map((uni) => {
              const isSelected = uni.id === selectedUni?.id;
              const uniCoursesCount = courses.filter((c) => c.universityId === uni.id).length;
              const resellerLink = getPartnerResellerLink(uni);

              return (
                <div
                  key={uni.id}
                  onClick={() => setSelectedUniId(uni.id)}
                  className={`p-3 rounded-xl border cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-[var(--vm-surface)] border-zinc-200 dark:border-zinc-800 shadow-md ring-1 ring-zinc-300 dark:ring-zinc-700'
                      : 'bg-white dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:border-zinc-700'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 flex items-center justify-center font-black text-zinc-700 dark:text-zinc-200 text-xs overflow-hidden shrink-0">
                        {uni.logo ? (
                          <img
                            src={uni.logo}
                            alt={uni.shortName}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              (e.target as any).style.display = 'none';
                            }}
                          />
                        ) : (
                          uni.shortName.substring(0, 2)
                        )}
                      </div>
                      <div>
                        <div className="font-bold text-xs text-zinc-900 dark:text-zinc-50 leading-tight flex items-center gap-1.5">
                          <span>{uni.name}</span>
                          {uni.isFavorite && (
                            <Heart className="w-2.5 h-2.5 text-red-600 fill-rose-400" />
                          )}
                        </div>
                        <div className="text-[10px] text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5 mt-0.5">
                          <span>{uni.city || uni.location}</span>
                          <span>•</span>
                          <span className="text-zinc-700 dark:text-zinc-200 font-mono">{uni.code}</span>
                        </div>
                      </div>
                    </div>

                    <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 border border-zinc-200 dark:border-zinc-800 shrink-0">
                      NAAC {uni.naacGrade}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[10px] text-zinc-500 dark:text-zinc-400 mt-2.5 pt-2 border-t border-zinc-200 dark:border-zinc-800">
                    <span className="text-zinc-700 dark:text-zinc-200 font-medium truncate max-w-[140px]">
                      ● {uni.ugcStatus}
                    </span>
                    <span className="text-zinc-700 dark:text-zinc-200 font-semibold">{uniCoursesCount} Courses</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Detailed View of Selected University */}
        <div className="lg:col-span-2 space-y-4">
          {selectedUni ? (
            <div className="p-4 sm:p-5 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 shadow-xl space-y-4">
              {/* University Profile Header */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-3.5 border-b border-zinc-200 dark:border-zinc-800">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 font-bold border border-zinc-200 dark:border-zinc-800">
                      Status: {selectedUni.admissionStatus}
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 font-bold border border-blue-500/30">
                      {selectedUni.institutionType || 'University'} ({selectedUni.ownership || selectedUni.type})
                    </span>
                    <span className="text-[10px] font-mono text-zinc-500 dark:text-zinc-400">
                      NIRF: {selectedUni.nirfRank || 'Top Ranked'}
                    </span>
                    {selectedUni.establishedYear && (
                      <span className="text-[10px] text-zinc-500 dark:text-zinc-400">
                        Est. {selectedUni.establishedYear}
                      </span>
                    )}
                  </div>

                  <h2 className="text-base sm:text-lg font-black text-zinc-900 dark:text-zinc-50 mt-1">
                    {selectedUni.name}
                  </h2>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                    {selectedUni.description}
                  </p>
                </div>

                {/* Right Top Buttons */}
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => toggleFavoriteUniversity(selectedUni.id)}
                    className={`p-2 rounded-xl border transition-colors ${
                      selectedUni.isFavorite
                        ? 'bg-red-500/20 border-red-200 text-red-600'
                        : 'bg-zinc-100 dark:bg-zinc-900 border-zinc-300 dark:border-zinc-700 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50'
                    }`}
                    title="Toggle Favorite"
                  >
                    <Heart
                      className={`w-4 h-4 ${selectedUni.isFavorite ? 'fill-rose-400' : ''}`}
                    />
                  </button>

                  {isAdmin && (
                    <button
                      onClick={() => handleOpenEditModal(selectedUni)}
                      className="px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-100 text-xs font-semibold flex items-center gap-1.5 border border-zinc-300 dark:border-zinc-700 transition-colors"
                    >
                      <Edit3 className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" />
                      <span>Edit</span>
                    </button>
                  )}

                  {isAdmin && (
                    <button
                      onClick={() => {
                        if (
                          confirm(
                            `Are you sure you want to delete ${selectedUni.name}? All associated courses will also be removed.`
                          )
                        ) {
                          deleteUniversity(selectedUni.id);
                        }
                      }}
                      className="p-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-red-950/40 text-zinc-500 dark:text-zinc-400 hover:text-red-400 border border-zinc-300 dark:border-zinc-700 transition-colors"
                      title="Delete University"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* B2B Reseller Link Bar - Key User Specification */}
              <div className="p-3.5 rounded-xl bg-[var(--vm-surface)] border border-zinc-200 dark:border-zinc-800 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <Link className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />
                    <span className="text-xs font-bold text-zinc-900 dark:text-zinc-50">
                      B2B Partner Dedicated Reseller Link
                    </span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 font-mono">
                      Domain: vidyamarg.com
                    </span>
                  </div>
                  <span className="text-[10px] text-zinc-500 dark:text-zinc-400">
                    Auto-attributes student applications to partner
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex-1 px-3 py-1.5 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 text-xs font-mono text-zinc-800 dark:text-zinc-100 truncate">
                    {getPartnerResellerLink(selectedUni)}
                  </div>

                  <button
                    onClick={() => handleCopyResellerLink(getPartnerResellerLink(selectedUni))}
                    className="px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all"
                  >
                    {copiedLink === getPartnerResellerLink(selectedUni) ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Link</span>
                      </>
                    )}
                  </button>

                  <a
                    href={`https://api.whatsapp.com/send?text=${encodeURIComponent(
                      `Hello! Admissions are open for ${selectedUni.name} UGC-DEB approved degree programs. Check details and apply directly here: ${getPartnerResellerLink(
                        selectedUni
                      )}`
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:text-black dark:hover:bg-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </div>

              {/* Detailed Breakdown Tabs / Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                {/* Accreditation & Recognition Card */}
                <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 space-y-2">
                  <div className="font-bold text-zinc-800 dark:text-zinc-100 flex items-center gap-1.5 border-b border-zinc-200 dark:border-zinc-800 pb-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" />
                    <span>Accreditation & Approvals</span>
                  </div>
                  <div className="space-y-1 text-[11px] text-zinc-500 dark:text-zinc-400">
                    <div className="flex justify-between">
                      <span>UGC Recognition:</span>
                      <strong className="text-zinc-700 dark:text-zinc-200 font-semibold">{selectedUni.ugcStatus}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span>NAAC Grade & CGPA:</span>
                      <strong className="text-zinc-900 dark:text-zinc-50">
                        {selectedUni.naacGrade} ({selectedUni.naacCgpa || 'CGPA 3.52'})
                      </strong>
                    </div>
                    <div className="flex justify-between">
                      <span>NAAC Validity:</span>
                      <span className="text-zinc-700 dark:text-zinc-200">{selectedUni.naacValidUntil || 'Valid till 2028'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>AICTE Approval:</span>
                      <strong className="text-zinc-900 dark:text-zinc-50">{selectedUni.aicteStatus || 'Approved'}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span>NIRF Ranking:</span>
                      <strong className="text-zinc-700 dark:text-zinc-200">{selectedUni.nirfRank || 'Ranked'}</strong>
                    </div>
                    <div className="flex justify-between pt-1 border-t border-zinc-200 dark:border-zinc-800">
                      <span>Verification Source:</span>
                      <a
                        href={selectedUni.verificationSourceUrl || 'https://deb.ugc.ac.in'}
                        target="_blank"
                        rel="noreferrer"
                        className="text-zinc-700 dark:text-zinc-200 underline truncate max-w-[150px]"
                      >
                        {selectedUni.verificationSourceUrl || 'deb.ugc.ac.in'}
                      </a>
                    </div>
                  </div>
                </div>

                {/* Location & Contact Card */}
                <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 space-y-2">
                  <div className="font-bold text-zinc-800 dark:text-zinc-100 flex items-center gap-1.5 border-b border-zinc-200 dark:border-zinc-800 pb-1.5">
                    <MapPin className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" />
                    <span>Location & Admission Helpline</span>
                  </div>
                  <div className="space-y-1 text-[11px] text-zinc-500 dark:text-zinc-400">
                    <div className="flex justify-between">
                      <span>Campus Address:</span>
                      <span className="text-zinc-900 dark:text-zinc-50 text-right truncate max-w-[180px]">
                        {selectedUni.address || selectedUni.location}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>State & City:</span>
                      <span className="text-zinc-700 dark:text-zinc-200">
                        {selectedUni.city}, {selectedUni.state} ({selectedUni.pincode || '201313'})
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Official Phone:</span>
                      <strong className="text-zinc-900 dark:text-zinc-50">{selectedUni.contactPhone || '+91 99050 86662'}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span>Official Email:</span>
                      <span className="text-zinc-700 dark:text-zinc-200">{selectedUni.contactEmail || 'admissions@vidyamarg.com'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Study Modes:</span>
                      <span className="text-zinc-700 dark:text-zinc-200 font-semibold">
                        {(selectedUni.studyModes || ['Online']).join(', ')}
                      </span>
                    </div>
                    <div className="flex justify-between pt-1 border-t border-zinc-200 dark:border-zinc-800">
                      <span>Official Website:</span>
                      <a
                        href={selectedUni.website}
                        target="_blank"
                        rel="noreferrer"
                        className="text-zinc-700 dark:text-zinc-200 underline"
                      >
                        {selectedUni.website}
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              {/* Degree Programs Under This University */}
              <div className="space-y-2.5 pt-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs sm:text-sm font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-1.5">
                    <BookOpen className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />
                    <span>Degree Programs & Fees ({coursesUnderSelectedUni.length})</span>
                  </h3>

                  {isAdmin && (
                    <button
                      onClick={() => setIsQuickAddCourseOpen(true)}
                      className="px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-900 text-zinc-800 dark:text-zinc-100 hover:text-white font-bold text-xs border border-zinc-200 dark:border-zinc-800 flex items-center gap-1 transition-all"
                    >
                      <Plus className="w-3 h-3" />
                      <span>+ Add Course</span>
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {coursesUnderSelectedUni.map((course) => (
                    <div
                      key={course.id}
                      className="p-3 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 space-y-2 hover:border-zinc-300 dark:border-zinc-700 transition-all"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-zinc-100 dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400">
                            {course.code}
                          </span>
                          <h4 className="font-bold text-xs text-zinc-900 dark:text-zinc-50 mt-0.5">{course.title}</h4>
                        </div>
                        <div className="text-right">
                          <div className="text-xs font-black text-zinc-900 dark:text-zinc-50">
                            ₹{course.totalFee.toLocaleString('en-IN')}
                          </div>
                          <div className="text-[10px] text-zinc-500 dark:text-zinc-400">
                            ₹{course.semesterFee.toLocaleString('en-IN')} / sem
                          </div>
                        </div>
                      </div>

                      <div className="text-[10px] text-zinc-500 dark:text-zinc-400 flex items-center justify-between pt-1 border-t border-zinc-200 dark:border-zinc-800">
                        <span>
                          {course.duration} • {course.mode}
                        </span>
                        <a
                          href={course.brochureUrl || '#'}
                          target="_blank"
                          rel="noreferrer"
                          className="text-zinc-700 dark:text-zinc-200 hover:underline flex items-center gap-1"
                        >
                          <Download className="w-3 h-3" />
                          <span>Brochure</span>
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="p-8 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-center text-zinc-500 dark:text-zinc-400 text-xs">
              No institution selected. Choose one from the left list.
            </div>
          )}
        </div>
      </div>

      {/* ============================================================== */}
      {/* ADD / EDIT UNIVERSITY MODAL (Comprehensive 4 Sections) */}
      {/* ============================================================== */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-zinc-50 dark:bg-black/80 backdrop-blur-sm flex items-center justify-center p-2.5 sm:p-4 overflow-y-auto animate-in fade-in duration-150">
          <div className="w-full max-w-4xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col">
            {/* Modal Header */}
            <div className="p-4 bg-[var(--vm-surface)] border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
              <div>
                <h3 className="text-sm sm:text-base font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
                  <GraduationCap className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />
                  <span>
                    {editingUniId ? 'Edit Institution Master' : 'Add New University / College'}
                  </span>
                </h3>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                  Complete official registry information, accreditation details, and reseller URLs.
                </p>
              </div>

              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900"
              >
                ✕
              </button>
            </div>

            {/* Modal Section Tabs */}
            <div className="px-4 pt-2 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-black/60 flex items-center gap-1 overflow-x-auto">
              {[
                { id: 'basic', label: 'A. Basic Information' },
                { id: 'recognition', label: 'B. Recognition & UGC' },
                { id: 'location', label: 'C. Location & Contact' },
                { id: 'admission', label: 'D. Admission & Marketing' },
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

            {/* Modal Body Form */}
            <form onSubmit={handleSaveUniversity} className="p-4 overflow-y-auto flex-1 space-y-4">
              {/* SECTION A: BASIC INFORMATION */}
              {modalTab === 'basic' && (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block mb-1">
                        University / College Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={formName}
                        onChange={(e) => setFormName(e.target.value)}
                        placeholder="e.g. Amity University Online"
                        className="w-full px-3 py-1.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-blue-500"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block mb-1">
                        Short Name / Display Code *
                      </label>
                      <input
                        type="text"
                        required
                        value={formShortName}
                        onChange={(e) => {
                          setFormShortName(e.target.value);
                          if (!formCode) setFormCode(`${e.target.value.toUpperCase()}-ONL`);
                        }}
                        placeholder="e.g. Amity"
                        className="w-full px-3 py-1.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-blue-500"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block mb-1">
                        Institution Type
                      </label>
                      <select
                        value={formInstitutionType}
                        onChange={(e) => setFormInstitutionType(e.target.value as any)}
                        className="w-full px-3 py-1.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-50 focus:outline-none"
                      >
                        <option value="University">University</option>
                        <option value="College">College</option>
                        <option value="Institute">Institute</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block mb-1">
                        Ownership Classification
                      </label>
                      <select
                        value={formOwnership}
                        onChange={(e) => setFormOwnership(e.target.value as any)}
                        className="w-full px-3 py-1.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-50 focus:outline-none"
                      >
                        <option value="Private">Private</option>
                        <option value="Deemed">Deemed-to-be University</option>
                        <option value="Central">Central University</option>
                        <option value="State">State Government University</option>
                        <option value="Government">Government Autonomous</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block mb-1">
                        Established Year
                      </label>
                      <input
                        type="number"
                        value={formEstablishedYear}
                        onChange={(e) => setFormEstablishedYear(e.target.value)}
                        placeholder="2005"
                        className="w-full px-3 py-1.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-50 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block mb-1">
                        Official Website (Default: vidyamarg.com)
                      </label>
                      <input
                        type="url"
                        value={formWebsite}
                        onChange={(e) => setFormWebsite(e.target.value)}
                        placeholder="https://vidyamarg.com"
                        className="w-full px-3 py-1.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-50 focus:outline-none"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block mb-1">
                        Custom B2B Reseller / Referral Link URL
                      </label>
                      <input
                        type="text"
                        value={formResellerLink}
                        onChange={(e) => setFormResellerLink(e.target.value)}
                        placeholder="https://vidyamarg.com/apply/amity?ref=reseller"
                        className="w-full px-3 py-1.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-800 dark:text-zinc-100 font-mono focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block mb-1">
                        Logo Image URL
                      </label>
                      <input
                        type="url"
                        value={formLogo}
                        onChange={(e) => setFormLogo(e.target.value)}
                        className="w-full px-3 py-1.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-50 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block mb-1">
                        Campus Cover / Banner URL
                      </label>
                      <input
                        type="url"
                        value={formCoverImage}
                        onChange={(e) => setFormCoverImage(e.target.value)}
                        className="w-full px-3 py-1.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-50 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block mb-1">
                      Detailed University Description
                    </label>
                    <textarea
                      rows={3}
                      value={formDetailedDesc}
                      onChange={(e) => setFormDetailedDesc(e.target.value)}
                      placeholder="Comprehensive overview of university, ranking, and educational offerings..."
                      className="w-full p-2.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-50 focus:outline-none"
                    />
                  </div>
                </div>
              )}

              {/* SECTION B: ACCREDITATION & RECOGNITION */}
              {modalTab === 'recognition' && (
                <div className="space-y-3">
                  <div className="p-2.5 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-800 dark:text-zinc-100 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 text-zinc-700 dark:text-zinc-200" />
                    <span>
                      UGC, NAAC, AICTE, and NIRF details are strictly maintained in separate fields with verification source URLs.
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block mb-1">
                        UGC Recognition Status
                      </label>
                      <select
                        value={formUgcStatus}
                        onChange={(e) => setFormUgcStatus(e.target.value)}
                        className="w-full px-3 py-1.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-50 focus:outline-none"
                      >
                        <option value="UGC-DEB Entitled">UGC-DEB Entitled (Category-1)</option>
                        <option value="UGC Recognized">UGC Recognized</option>
                        <option value="AICTE Approved">AICTE Approved</option>
                        <option value="Under Verification">Under Verification</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block mb-1">
                        NAAC Grade
                      </label>
                      <select
                        value={formNaacGrade}
                        onChange={(e) => setFormNaacGrade(e.target.value)}
                        className="w-full px-3 py-1.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-50 focus:outline-none"
                      >
                        <option value="A++">A++ (CGPA 3.51 - 4.00)</option>
                        <option value="A+">A+ (CGPA 3.26 - 3.50)</option>
                        <option value="A">A (CGPA 3.01 - 3.25)</option>
                        <option value="B++">B++</option>
                        <option value="NA">NA / In Process</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block mb-1">
                        NAAC CGPA & Validity
                      </label>
                      <input
                        type="text"
                        value={formNaacCgpa}
                        onChange={(e) => setFormNaacCgpa(e.target.value)}
                        placeholder="3.52 / 4.0 (Valid till 2028)"
                        className="w-full px-3 py-1.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-50 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block mb-1">
                        AICTE Status
                      </label>
                      <input
                        type="text"
                        value={formAicteStatus}
                        onChange={(e) => setFormAicteStatus(e.target.value)}
                        placeholder="Approved for MBA & MCA"
                        className="w-full px-3 py-1.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-50 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block mb-1">
                        NIRF Rank, Category & Year
                      </label>
                      <input
                        type="text"
                        value={formNirfRank}
                        onChange={(e) => setFormNirfRank(e.target.value)}
                        placeholder="#32 University Category (2026)"
                        className="w-full px-3 py-1.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-50 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block mb-1">
                        Official Verification Source URL
                      </label>
                      <input
                        type="url"
                        value={formVerificationSourceUrl}
                        onChange={(e) => setFormVerificationSourceUrl(e.target.value)}
                        placeholder="https://deb.ugc.ac.in"
                        className="w-full px-3 py-1.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-50 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* SECTION C: LOCATION & CONTACT */}
              {modalTab === 'location' && (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block mb-1">
                        State
                      </label>
                      <input
                        type="text"
                        value={formState}
                        onChange={(e) => setFormState(e.target.value)}
                        placeholder="Uttar Pradesh"
                        className="w-full px-3 py-1.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-50 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block mb-1">
                        City / Campus Location
                      </label>
                      <input
                        type="text"
                        value={formCity}
                        onChange={(e) => setFormCity(e.target.value)}
                        placeholder="Noida"
                        className="w-full px-3 py-1.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-50 focus:outline-none"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block mb-1">
                        Complete Postal Address
                      </label>
                      <input
                        type="text"
                        value={formAddress}
                        onChange={(e) => setFormAddress(e.target.value)}
                        placeholder="Amity Road, Sector 125, Noida, Uttar Pradesh"
                        className="w-full px-3 py-1.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-50 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block mb-1">
                        Admission Helpline Number
                      </label>
                      <input
                        type="text"
                        value={formContactPhone}
                        onChange={(e) => setFormContactPhone(e.target.value)}
                        placeholder="+91 99050 86662"
                        className="w-full px-3 py-1.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-50 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block mb-1">
                        Official Admission Email
                      </label>
                      <input
                        type="email"
                        value={formContactEmail}
                        onChange={(e) => setFormContactEmail(e.target.value)}
                        placeholder="admissions@vidyamarg.com"
                        className="w-full px-3 py-1.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-50 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* SECTION D: ADMISSION & MARKETING */}
              {modalTab === 'admission' && (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block mb-1">
                        Admission Cycle / Session
                      </label>
                      <input
                        type="text"
                        value={formAdmissionCycle}
                        onChange={(e) => setFormAdmissionCycle(e.target.value)}
                        placeholder="July-August 2026 Batch"
                        className="w-full px-3 py-1.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-50 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block mb-1">
                        Admission Status
                      </label>
                      <select
                        value={formAdmissionStatus}
                        onChange={(e) => setFormAdmissionStatus(e.target.value as any)}
                        className="w-full px-3 py-1.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-50 focus:outline-none"
                      >
                        <option value="Open">Open</option>
                        <option value="Closing Soon">Closing Soon</option>
                        <option value="Closed">Closed</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block mb-1">
                        Scholarship Information
                      </label>
                      <input
                        type="text"
                        value={formScholarshipInfo}
                        onChange={(e) => setFormScholarshipInfo(e.target.value)}
                        placeholder="Up to ₹25,000 Early Bird scholarship"
                        className="w-full px-3 py-1.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-50 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block mb-1">
                        University Prospectus PDF Link
                      </label>
                      <input
                        type="url"
                        value={formProspectusUrl}
                        onChange={(e) => setFormProspectusUrl(e.target.value)}
                        placeholder="https://vidyamarg.com/brochures/guide.pdf"
                        className="w-full px-3 py-1.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-50 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Modal Footer Buttons */}
              <div className="pt-3 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  {modalTab !== 'basic' && (
                    <button
                      type="button"
                      onClick={() => {
                        if (modalTab === 'admission') setModalTab('location');
                        else if (modalTab === 'location') setModalTab('recognition');
                        else if (modalTab === 'recognition') setModalTab('basic');
                      }}
                      className="px-3 py-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 text-xs hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50"
                    >
                      Previous Tab
                    </button>
                  )}
                  {modalTab !== 'admission' && (
                    <button
                      type="button"
                      onClick={() => {
                        if (modalTab === 'basic') setModalTab('recognition');
                        else if (modalTab === 'recognition') setModalTab('location');
                        else if (modalTab === 'location') setModalTab('admission');
                      }}
                      className="px-3 py-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 text-xs hover:bg-zinc-200 dark:bg-zinc-800"
                    >
                      Next Tab →
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2">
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
                    Save Institution
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* QUICK ADD COURSE MODAL */}
      {/* ============================================================== */}
      {isQuickAddCourseOpen && selectedUni && (
        <div className="fixed inset-0 z-50 bg-zinc-50 dark:bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg shadow-2xl p-5 space-y-4">
            <div>
              <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
                <Plus className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />
                <span>Add Course to {selectedUni.shortName}</span>
              </h3>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                Creates a new course linked under {selectedUni.name}.
              </p>
            </div>

            <form onSubmit={handleQuickAddCourse} className="space-y-3 text-xs">
              <div>
                <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 block mb-1">
                  Course Name (e.g. Online MCA) *
                </label>
                <input
                  type="text"
                  required
                  value={quickCourseTitle}
                  onChange={(e) => setQuickCourseTitle(e.target.value)}
                  placeholder="Online MCA (Cloud & AI)"
                  className="w-full px-3 py-1.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 block mb-1">Total Fee (₹)</label>
                  <input
                    type="number"
                    value={quickCourseFee}
                    onChange={(e) => setQuickCourseFee(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-50 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 block mb-1">Semester Fee (₹)</label>
                  <input
                    type="number"
                    value={quickCourseSemFee}
                    onChange={(e) => setQuickCourseSemFee(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-50 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 block mb-1">Duration</label>
                <input
                  type="text"
                  value={quickCourseDuration}
                  onChange={(e) => setQuickCourseDuration(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-50 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 block mb-1">Eligibility Criteria</label>
                <input
                  type="text"
                  value={quickCourseElig}
                  onChange={(e) => setQuickCourseElig(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-50 focus:outline-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsQuickAddCourseOpen(false)}
                  className="px-3 py-1.5 rounded-lg text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black font-bold shadow-md shadow-zinc-200 dark:shadow-black/40"
                >
                  Add Course
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
