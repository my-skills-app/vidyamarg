'use client'

import React, { useState, useMemo } from 'react';
import { useCRM } from '../../context/CRMContext';
import { B2BPartner, CenterBranch, User, Role } from '../../types/crm';
import {
  Briefcase,
  Plus,
  Users,
  Coins,
  ShieldCheck,
  CheckCircle,
  ExternalLink,
  MapPin,
  Phone,
  Mail,
  UserCheck,
  KeyRound,
  Eye,
  EyeOff,
  Building,
  Download,
  Share2,
  Power,
  Edit3,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Landmark,
  UserPlus,
  GraduationCap,
  Store,
  Layers,
  Sparkles,
  ChevronRight,
  Check,
  Copy,
  BarChart3,
  Target,
  Clock,
  SlidersHorizontal,
  Laptop,
} from 'lucide-react';

export const B2BPartnerMaster: React.FC = () => {
  const {
    partners,
    addB2BPartner,
    updateB2BPartner,
    togglePartnerStatus,
    currentUser,
    users,
    addUser,
    updateUser,
    deleteUser,
    toggleUserStatus,
    resetUserPassword,
    centers,
    currentCenter,
    setCurrentCenter,
    addCenter,
    updateCenter,
    deleteCenter,
    toggleCenterStatus,
    leads,
    setActiveView,
    openImportExportModal,
  } = useCRM();

  // Top Module Tab Selection
  const [activeModuleTab, setActiveModuleTab] = useState<'b2b' | 'centers' | 'admins' | 'counsellors'>('b2b');

  // =========================================================================
  // TAB 1: B2B PARTNERS STATE
  // =========================================================================
  const [isAddPartnerOpen, setIsAddPartnerOpen] = useState(false);
  const [isEditPartnerOpen, setIsEditPartnerOpen] = useState(false);
  const [editingPartner, setEditingPartner] = useState<B2BPartner | null>(null);
  const [showPasswordMap, setShowPasswordMap] = useState<Record<string, boolean>>({});
  const [partnerStatusFilter, setPartnerStatusFilter] = useState<'ALL' | 'Active' | 'Deactive'>('ALL');
  const [partnerSearchQuery, setPartnerSearchQuery] = useState('');
  const [copiedPartnerId, setCopiedPartnerId] = useState<string | null>(null);

  // Edit partner form states
  const [editBizName, setEditBizName] = useState('');
  const [editPartnerName, setEditPartnerName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editWhatsapp, setEditWhatsapp] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editState, setEditState] = useState('');
  const [editDistrict, setEditDistrict] = useState('');
  const [editAddress, setEditAddress] = useState('');
  const [editUsername, setEditUsername] = useState('');
  const [editPassword, setEditPassword] = useState('');
  const [editStatus, setEditStatus] = useState<'Active' | 'Deactive' | 'Under Review' | 'Suspended'>('Active');
  const [editRate, setEditRate] = useState('');

  // New partner form states
  const [newBizName, setNewBizName] = useState('');
  const [newPartnerName, setNewPartnerName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newWhatsapp, setNewWhatsapp] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newState, setNewState] = useState('Bihar');
  const [newDistrict, setNewDistrict] = useState('Patna');
  const [newAddress, setNewAddress] = useState('');
  const [newUsername, setNewUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newStatus, setNewStatus] = useState<'Active' | 'Under Review' | 'Suspended'>('Active');
  const [newRate, setNewRate] = useState('15% - 20% Course Fee (₹12,000 Avg)');

  // =========================================================================
  // TAB 2: ACTIVE CENTER / BRANCH (C-CHANNEL) STATE
  // =========================================================================
  const [isAddCenterOpen, setIsAddCenterOpen] = useState(false);
  const [isEditCenterOpen, setIsEditCenterOpen] = useState(false);
  const [editingCenter, setEditingCenter] = useState<CenterBranch | null>(null);
  const [centerSearchQuery, setCenterSearchQuery] = useState('');
  const [centerStatusFilter, setCenterStatusFilter] = useState<'ALL' | 'Active' | 'Inactive'>('ALL');

  // New Center Form State
  const [newCenterName, setNewCenterName] = useState('');
  const [newCenterCode, setNewCenterCode] = useState('');
  const [newCenterCity, setNewCenterCity] = useState('');
  const [newCenterState, setNewCenterState] = useState('Bihar');
  const [newCenterAddress, setNewCenterAddress] = useState('');
  const [newCenterPhone, setNewCenterPhone] = useState('');
  const [newCenterEmail, setNewCenterEmail] = useState('');
  const [newCenterManagerName, setNewCenterManagerName] = useState('');
  const [newCenterManagerPhone, setNewCenterManagerPhone] = useState('');
  const [newCenterManagerEmail, setNewCenterManagerEmail] = useState('');
  const [newCenterTarget, setNewCenterTarget] = useState<number>(30);
  const [newCenterIsHeadOffice, setNewCenterIsHeadOffice] = useState(false);
  const [newCenterNotes, setNewCenterNotes] = useState('');

  // Edit Center Form State
  const [editCenterName, setEditCenterName] = useState('');
  const [editCenterCity, setEditCenterCity] = useState('');
  const [editCenterState, setEditCenterState] = useState('');
  const [editCenterAddress, setEditCenterAddress] = useState('');
  const [editCenterPhone, setEditCenterPhone] = useState('');
  const [editCenterEmail, setEditCenterEmail] = useState('');
  const [editCenterManagerName, setEditCenterManagerName] = useState('');
  const [editCenterManagerPhone, setEditCenterManagerPhone] = useState('');
  const [editCenterManagerEmail, setEditCenterManagerEmail] = useState('');
  const [editCenterTarget, setEditCenterTarget] = useState<number>(30);
  const [editCenterStatus, setEditCenterStatus] = useState<'Active' | 'Inactive' | 'Under Setup'>('Active');
  const [editCenterNotes, setEditCenterNotes] = useState('');

  // =========================================================================
  // TAB 3: ADMINS STATE
  // =========================================================================
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
  const [isEditAdminModalOpen, setIsEditAdminModalOpen] = useState(false);
  const [editingAdmin, setEditingAdmin] = useState<User | null>(null);
  const [adminSearchQuery, setAdminSearchQuery] = useState('');
  const [adminRoleFilter, setAdminRoleFilter] = useState<'ALL' | 'SUPER_ADMIN' | 'ADMIN'>('ALL');

  // New Admin Form
  const [newAdminName, setNewAdminName] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminPhone, setNewAdminPhone] = useState('');
  const [newAdminRole, setNewAdminRole] = useState<'SUPER_ADMIN' | 'ADMIN'>('ADMIN');
  const [newAdminCenterCode, setNewAdminCenterCode] = useState('VM01C');
  const [newAdminDesignation, setNewAdminDesignation] = useState('Operations & Admissions Manager');
  const [newAdminDepartment, setNewAdminDepartment] = useState('Central Admissions');

  // Edit Admin Form
  const [editAdminName, setEditAdminName] = useState('');
  const [editAdminEmail, setEditAdminEmail] = useState('');
  const [editAdminPhone, setEditAdminPhone] = useState('');
  const [editAdminRole, setEditAdminRole] = useState<'SUPER_ADMIN' | 'ADMIN'>('ADMIN');
  const [editAdminCenterCode, setEditAdminCenterCode] = useState('VM01C');
  const [editAdminDesignation, setEditAdminDesignation] = useState('');
  const [editAdminDepartment, setEditAdminDepartment] = useState('');
  const [editAdminStatus, setEditAdminStatus] = useState<'Active' | 'Inactive'>('Active');

  // =========================================================================
  // TAB 4: COUNSELLORS STATE
  // =========================================================================
  const [isCounsellorModalOpen, setIsCounsellorModalOpen] = useState(false);
  const [isEditCounsellorModalOpen, setIsEditCounsellorModalOpen] = useState(false);
  const [editingCounsellor, setEditingCounsellor] = useState<User | null>(null);
  const [counsellorSearchQuery, setCounsellorSearchQuery] = useState('');
  const [counsellorBranchFilter, setCounsellorBranchFilter] = useState<string>('ALL');

  // Available course specializations for counsellors
  const ALL_COURSE_SPECIALIZATIONS = [
    'Online MBA',
    'Executive MBA',
    'Online MCA',
    'Online BCA',
    'Online BBA',
    'Online M.Com',
    'Online B.Com',
    'Online MA',
    'Online BA',
  ];

  // New Counsellor Form
  const [newCounsellorName, setNewCounsellorName] = useState('');
  const [newCounsellorEmail, setNewCounsellorEmail] = useState('');
  const [newCounsellorPhone, setNewCounsellorPhone] = useState('');
  const [newCounsellorCenterCode, setNewCounsellorCenterCode] = useState('VM01C');
  const [newCounsellorDesignation, setNewCounsellorDesignation] = useState('Senior Academic Counsellor');
  const [newCounsellorTarget, setNewCounsellorTarget] = useState<number>(20);
  const [newCounsellorCourses, setNewCounsellorCourses] = useState<string[]>(['Online MBA', 'Executive MBA']);
  const [newCounsellorSenderMode, setNewCounsellorSenderMode] = useState<'CENTRAL_DESK' | 'OWN_NUMBER'>('CENTRAL_DESK');

  // Edit Counsellor Form
  const [editCounsellorName, setEditCounsellorName] = useState('');
  const [editCounsellorEmail, setEditCounsellorEmail] = useState('');
  const [editCounsellorPhone, setEditCounsellorPhone] = useState('');
  const [editCounsellorCenterCode, setEditCounsellorCenterCode] = useState('VM01C');
  const [editCounsellorDesignation, setEditCounsellorDesignation] = useState('');
  const [editCounsellorTarget, setEditCounsellorTarget] = useState<number>(20);
  const [editCounsellorCourses, setNewEditCounsellorCourses] = useState<string[]>([]);
  const [editCounsellorStatus, setEditCounsellorStatus] = useState<'Active' | 'Inactive'>('Active');
  const [editCounsellorSenderMode, setEditCounsellorSenderMode] = useState<'CENTRAL_DESK' | 'OWN_NUMBER'>('CENTRAL_DESK');

  // =========================================================================
  // COMPUTED METRICS
  // =========================================================================
  // Admins & Counsellors list
  const admins = useMemo(() => users.filter((u) => u.role === 'SUPER_ADMIN' || u.role === 'ADMIN'), [users]);
  const counsellors = useMemo(() => users.filter((u) => u.role === 'COUNSELLOR'), [users]);

  // B2B Stats
  const totalPartners = partners.length;
  const totalReferredStudents = partners.reduce((acc, curr) => acc + curr.totalLeadsCount, 0);
  const totalCommissionsEarned = partners.reduce((acc, curr) => acc + curr.totalCommissionEarned, 0);
  const totalPendingPayouts = partners.reduce((acc, curr) => acc + curr.commissionPending, 0);

  // Center Stats
  const totalCenters = centers.length;
  const activeCenters = centers.filter((c) => c.status !== 'Inactive');
  const totalBranchLeads = leads.filter((l) => l.channel === 'C').length;
  const totalBranchAdmissions = leads.filter((l) => l.channel === 'C' && l.stage === 'ADMISSION_CONFIRMED').length;

  // Filtered Partners
  const filteredPartners = useMemo(() => {
    return partners.filter((p) => {
      const matchesStatus =
        partnerStatusFilter === 'ALL' ||
        (partnerStatusFilter === 'Active' && p.status === 'Active') ||
        (partnerStatusFilter === 'Deactive' && p.status !== 'Active');
      const matchesSearch =
        p.businessName.toLowerCase().includes(partnerSearchQuery.toLowerCase()) ||
        p.partnerName.toLowerCase().includes(partnerSearchQuery.toLowerCase()) ||
        p.id.toLowerCase().includes(partnerSearchQuery.toLowerCase()) ||
        p.username.toLowerCase().includes(partnerSearchQuery.toLowerCase()) ||
        p.phone.includes(partnerSearchQuery) ||
        p.district.toLowerCase().includes(partnerSearchQuery.toLowerCase());
      return matchesStatus && matchesSearch;
    });
  }, [partners, partnerStatusFilter, partnerSearchQuery]);

  // Filtered Centers
  const filteredCenters = useMemo(() => {
    return centers.filter((c) => {
      const matchesStatus =
        centerStatusFilter === 'ALL' ||
        (centerStatusFilter === 'Active' && c.status !== 'Inactive') ||
        (centerStatusFilter === 'Inactive' && c.status === 'Inactive');
      const q = centerSearchQuery.toLowerCase();
      const matchesSearch =
        c.name.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q) ||
        c.state.toLowerCase().includes(q) ||
        (c.managerName && c.managerName.toLowerCase().includes(q)) ||
        (c.address && c.address.toLowerCase().includes(q));
      return matchesStatus && matchesSearch;
    });
  }, [centers, centerStatusFilter, centerSearchQuery]);

  // Filtered Admins
  const filteredAdmins = useMemo(() => {
    return admins.filter((a) => {
      const matchesRole = adminRoleFilter === 'ALL' || a.role === adminRoleFilter;
      const q = adminSearchQuery.toLowerCase();
      const matchesSearch =
        a.name.toLowerCase().includes(q) ||
        a.email.toLowerCase().includes(q) ||
        (a.phone && a.phone.includes(q)) ||
        (a.designation && a.designation.toLowerCase().includes(q));
      return matchesRole && matchesSearch;
    });
  }, [admins, adminRoleFilter, adminSearchQuery]);

  // Filtered Counsellors
  const filteredCounsellors = useMemo(() => {
    return counsellors.filter((c) => {
      const matchesBranch = counsellorBranchFilter === 'ALL' || c.assignedCenterCode === counsellorBranchFilter;
      const q = counsellorSearchQuery.toLowerCase();
      const matchesSearch =
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        (c.phone && c.phone.includes(q)) ||
        (c.assignedCourseTypes && c.assignedCourseTypes.some((course) => course.toLowerCase().includes(q)));
      return matchesBranch && matchesSearch;
    });
  }, [counsellors, counsellorBranchFilter, counsellorSearchQuery]);

  // =========================================================================
  // ACTIONS: B2B PARTNER
  // =========================================================================
  const togglePassword = (partnerId: string) => {
    setShowPasswordMap((prev) => ({ ...prev, [partnerId]: !prev[partnerId] }));
  };

  const copyCredentials = (partner: B2BPartner) => {
    const text = `VIDYA MARG CRM Partner Login:\nURL: https://vidyamarg.com/crm\nUsername: ${partner.username}\nPassword: (given to you separately - use Reset password if lost)\nPartner ID: ${partner.id}`;
    navigator.clipboard?.writeText(text);
    setCopiedPartnerId(partner.id);
    setTimeout(() => setCopiedPartnerId(null), 2500);
  };

  const handleSimulateLogin = (partner: B2BPartner) => {
    alert(`To see ${partner.businessName}'s portal, sign out and sign in with their partner login.`);
  };

  const handleCreatePartner = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBizName.trim() || !newPartnerName.trim() || !newPhone.trim()) {
      alert('Please fill in Business Name, Partner Name, and Phone.');
      return;
    }
    if (!newEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail.trim())) {
      alert('Please enter a valid Partner Email — this is required for panel login.');
      return;
    }
    if (!newPassword.trim() || newPassword.trim().length < 8) {
      alert('Login Password must be at least 8 characters.');
      return;
    }

    const generatedUsername = newUsername.trim() || `PARTNER000${partners.length + 1}`;
    addB2BPartner({
      businessName: newBizName,
      partnerName: newPartnerName,
      phone: newPhone,
      whatsapp: newWhatsapp || newPhone,
      email: newEmail.trim().toLowerCase(),
      state: newState,
      district: newDistrict,
      address: newAddress || `${newDistrict}, ${newState}`,
      username: generatedUsername,
      password: newPassword.trim(),
      status: newStatus,
      pShareRate: newRate,
    });

    // Reset Form
    setNewBizName('');
    setNewPartnerName('');
    setNewPhone('');
    setNewWhatsapp('');
    setNewEmail('');
    setNewAddress('');
    setNewUsername('');
    setNewPassword('');
    setIsAddPartnerOpen(false);
  };

  const openEditModal = (partner: B2BPartner) => {
    setEditingPartner(partner);
    setEditBizName(partner.businessName);
    setEditPartnerName(partner.partnerName);
    setEditPhone(partner.phone);
    setEditWhatsapp(partner.whatsapp);
    setEditEmail(partner.email);
    setEditState(partner.state);
    setEditDistrict(partner.district);
    setEditAddress(partner.address);
    setEditUsername(partner.username);
    setEditPassword('');
    setEditStatus(partner.status);
    setEditRate(partner.pShareRate);
    setIsEditPartnerOpen(true);
  };

  const handleUpdatePartner = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPartner) return;

    updateB2BPartner(editingPartner.id, {
      businessName: editBizName,
      partnerName: editPartnerName,
      phone: editPhone,
      whatsapp: editWhatsapp,
      email: editEmail,
      state: editState,
      district: editDistrict,
      address: editAddress,
      username: editUsername,
      password: editPassword,
      status: editStatus,
      pShareRate: editRate,
    });

    setIsEditPartnerOpen(false);
    setEditingPartner(null);
  };

  // =========================================================================
  // ACTIONS: CENTER / BRANCH (C-CHANNEL)
  // =========================================================================
  const openAddCenterModal = () => {
    const existingUnitNos = centers.map((c) => parseInt(c.unitNo || '0', 10)).filter((n) => !isNaN(n));
    const nextUnit = existingUnitNos.length > 0 ? Math.max(...existingUnitNos) + 1 : centers.length + 1;
    const formattedUnit = String(nextUnit).padStart(2, '0');
    setNewCenterCode(`VM${formattedUnit}C`);
    setNewCenterName(`Branch ${nextUnit} Regional Center`);
    setNewCenterCity('Varanasi');
    setNewCenterState('Uttar Pradesh');
    setNewCenterAddress('Civil Lines, Main Center Complex');
    setNewCenterPhone('+91 98000 11223');
    setNewCenterEmail(`center.vm${formattedUnit.toLowerCase()}c@vidyamarg.com`);
    setNewCenterManagerName('Center In-charge');
    setNewCenterManagerPhone('+91 98000 11223');
    setNewCenterManagerEmail(`manager.branch${nextUnit}@vidyamarg.com`);
    setNewCenterTarget(30);
    setNewCenterIsHeadOffice(false);
    setNewCenterNotes('');
    setIsAddCenterOpen(true);
  };

  const handleCreateCenter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCenterName.trim() || !newCenterCity.trim()) {
      alert('Please fill in Branch Name and City.');
      return;
    }

    addCenter({
      code: newCenterCode.trim().toUpperCase(),
      name: newCenterName.trim(),
      city: newCenterCity.trim(),
      state: newCenterState.trim(),
      isHeadOffice: newCenterIsHeadOffice,
      address: newCenterAddress.trim(),
      phone: newCenterPhone.trim(),
      email: newCenterEmail.trim(),
      managerName: newCenterManagerName.trim(),
      managerPhone: newCenterManagerPhone.trim(),
      managerEmail: newCenterManagerEmail.trim(),
      admissionsTarget: Number(newCenterTarget) || 25,
      status: 'Active',
      notes: newCenterNotes.trim(),
    });

    setIsAddCenterOpen(false);
  };

  const openEditCenterModal = (center: CenterBranch) => {
    setEditingCenter(center);
    setEditCenterName(center.name);
    setEditCenterCity(center.city);
    setEditCenterState(center.state);
    setEditCenterAddress(center.address || `${center.city}, ${center.state}`);
    setEditCenterPhone(center.phone || '');
    setEditCenterEmail(center.email || '');
    setEditCenterManagerName(center.managerName || '');
    setEditCenterManagerPhone(center.managerPhone || '');
    setEditCenterManagerEmail(center.managerEmail || '');
    setEditCenterTarget(center.admissionsTarget || 30);
    setEditCenterStatus(center.status || 'Active');
    setEditCenterNotes(center.notes || '');
    setIsEditCenterOpen(true);
  };

  const handleUpdateCenter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCenter) return;

    updateCenter(editingCenter.code, {
      name: editCenterName,
      city: editCenterCity,
      state: editCenterState,
      address: editCenterAddress,
      phone: editCenterPhone,
      email: editCenterEmail,
      managerName: editCenterManagerName,
      managerPhone: editCenterManagerPhone,
      managerEmail: editCenterManagerEmail,
      admissionsTarget: Number(editCenterTarget) || 30,
      status: editCenterStatus,
      notes: editCenterNotes,
    });

    setIsEditCenterOpen(false);
    setEditingCenter(null);
  };

  // =========================================================================
  // ACTIONS: ADMIN
  // =========================================================================
  const openAddAdminModal = () => {
    setNewAdminName('');
    setNewAdminEmail('');
    setNewAdminPhone('+91 98350 ');
    setNewAdminRole('ADMIN');
    setNewAdminCenterCode(currentCenter.code || 'VM01C');
    setNewAdminDesignation('Operations & Admissions Manager');
    setNewAdminDepartment('Central Admissions');
    setIsAdminModalOpen(true);
  };

  const tempPassword = () => `Vm${Math.random().toString(36).slice(2, 8)}${Math.floor(1000 + Math.random() * 9000)}`;

  const handleResetPassword = async (u: User) => {
    const pw = window.prompt(`Set a new temporary password for ${u.name} (min 8 characters).\nThey must change it at next sign-in:`, '');
    if (!pw) return;
    const err = await resetUserPassword(u.id, pw);
    alert(err ? err : 'Password reset. Share it with the user securely.');
  };

  const handleCreateAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdminName.trim() || !newAdminEmail.trim()) {
      alert('Please fill in Admin Name and Email.');
      return;
    }

    const assignedCenter = centers.find((c) => c.code === newAdminCenterCode);
    const adminPw = tempPassword();
    const createdAdmin = await addUser({
      password: adminPw,
      name: newAdminName.trim(),
      email: newAdminEmail.trim().toLowerCase(),
      phone: newAdminPhone.trim(),
      role: newAdminRole,
      assignedCenterCode: newAdminCenterCode,
      assignedCenterName: assignedCenter ? assignedCenter.name : 'Main Center (Patna)',
      designation: newAdminDesignation.trim(),
      department: newAdminDepartment.trim(),
      status: 'Active',
      whatsappSenderMode: 'CENTRAL_DESK',
      whatsappNumber: newAdminPhone.trim(),
    });
    if (createdAdmin) window.prompt(`Account created for ${createdAdmin.email}.\nCopy the temporary password now (shown once):`, adminPw);

    setIsAdminModalOpen(false);
  };

  const openEditAdminModal = (admin: User) => {
    setEditingAdmin(admin);
    setEditAdminName(admin.name);
    setEditAdminEmail(admin.email);
    setEditAdminPhone(admin.phone || '');
    setEditAdminRole((admin.role as 'SUPER_ADMIN' | 'ADMIN') || 'ADMIN');
    setEditAdminCenterCode(admin.assignedCenterCode || 'VM01C');
    setEditAdminDesignation(admin.designation || '');
    setEditAdminDepartment(admin.department || '');
    setEditAdminStatus((admin.status as 'Active' | 'Inactive') || 'Active');
    setIsEditAdminModalOpen(true);
  };

  const handleUpdateAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAdmin) return;

    const assignedCenter = centers.find((c) => c.code === editAdminCenterCode);
    updateUser(editingAdmin.id, {
      name: editAdminName,
      email: editAdminEmail,
      phone: editAdminPhone,
      role: editAdminRole,
      assignedCenterCode: editAdminCenterCode,
      assignedCenterName: assignedCenter ? assignedCenter.name : editingAdmin.assignedCenterName,
      designation: editAdminDesignation,
      department: editAdminDepartment,
      status: editAdminStatus,
    });

    setIsEditAdminModalOpen(false);
    setEditingAdmin(null);
  };

  // =========================================================================
  // ACTIONS: COUNSELLOR
  // =========================================================================
  const openAddCounsellorModal = () => {
    setNewCounsellorName('');
    setNewCounsellorEmail('');
    setNewCounsellorPhone('+91 99050 ');
    setNewCounsellorCenterCode(currentCenter.code || 'VM01C');
    setNewCounsellorDesignation('Academic Admission Counsellor');
    setNewCounsellorTarget(20);
    setNewCounsellorCourses(['Online MBA', 'Executive MBA']);
    setNewCounsellorSenderMode('CENTRAL_DESK');
    setIsCounsellorModalOpen(true);
  };

  const toggleNewCounsellorCourse = (course: string) => {
    setNewCounsellorCourses((prev) =>
      prev.includes(course) ? prev.filter((c) => c !== course) : [...prev, course]
    );
  };

  const toggleEditCounsellorCourse = (course: string) => {
    setNewEditCounsellorCourses((prev) =>
      prev.includes(course) ? prev.filter((c) => c !== course) : [...prev, course]
    );
  };

  const handleCreateCounsellor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCounsellorName.trim() || !newCounsellorEmail.trim()) {
      alert('Please fill in Counsellor Name and Email.');
      return;
    }

    const assignedCenter = centers.find((c) => c.code === newCounsellorCenterCode);
    const counsellorPw = tempPassword();
    const createdCounsellor = await addUser({
      password: counsellorPw,
      name: newCounsellorName.trim(),
      email: newCounsellorEmail.trim().toLowerCase(),
      phone: newCounsellorPhone.trim(),
      role: 'COUNSELLOR',
      assignedCenterCode: newCounsellorCenterCode,
      assignedCenterName: assignedCenter ? assignedCenter.name : 'Main Center (Patna)',
      designation: newCounsellorDesignation.trim(),
      department: 'Academic Counselling Desk',
      admissionTarget: Number(newCounsellorTarget) || 20,
      assignedCourseTypes: newCounsellorCourses,
      status: 'Active',
      whatsappSenderMode: newCounsellorSenderMode,
      whatsappNumber: newCounsellorPhone.trim(),
      whatsappDeviceName: `${newCounsellorName.trim()} Direct WhatsApp Desk`,
      whatsappQrLinked: true,
    });
    if (createdCounsellor) window.prompt(`Account created for ${createdCounsellor.email}.\nCopy the temporary password now (shown once):`, counsellorPw);

    setIsCounsellorModalOpen(false);
  };

  const openEditCounsellorModal = (counsellor: User) => {
    setEditingCounsellor(counsellor);
    setEditCounsellorName(counsellor.name);
    setEditCounsellorEmail(counsellor.email);
    setEditCounsellorPhone(counsellor.phone || '');
    setEditCounsellorCenterCode(counsellor.assignedCenterCode || 'VM01C');
    setEditCounsellorDesignation(counsellor.designation || 'Academic Counsellor');
    setEditCounsellorTarget(counsellor.admissionTarget || 20);
    setNewEditCounsellorCourses(counsellor.assignedCourseTypes || ['Online MBA']);
    setEditCounsellorStatus((counsellor.status as 'Active' | 'Inactive') || 'Active');
    setEditCounsellorSenderMode(counsellor.whatsappSenderMode || 'CENTRAL_DESK');
    setIsEditCounsellorModalOpen(true);
  };

  const handleUpdateCounsellor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCounsellor) return;

    const assignedCenter = centers.find((c) => c.code === editCounsellorCenterCode);
    updateUser(editingCounsellor.id, {
      name: editCounsellorName,
      email: editCounsellorEmail,
      phone: editCounsellorPhone,
      assignedCenterCode: editCounsellorCenterCode,
      assignedCenterName: assignedCenter ? assignedCenter.name : editingCounsellor.assignedCenterName,
      designation: editCounsellorDesignation,
      admissionTarget: Number(editCounsellorTarget) || 20,
      assignedCourseTypes: editCounsellorCourses,
      status: editCounsellorStatus,
      whatsappSenderMode: editCounsellorSenderMode,
    });

    setIsEditCounsellorModalOpen(false);
    setEditingCounsellor(null);
  };

  return (
    <div className="space-y-4">
      {/* =========================================================================
          MODULE HEADER & GLOBAL TABS
         ========================================================================= */}
      <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg p-4 sm:p-5 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-200 flex items-center justify-center shrink-0">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-xl sm:text-2xl font-black text-zinc-900 dark:text-zinc-50 tracking-tight">
                    User Management & Organization
                  </h1>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 border border-zinc-200 dark:border-zinc-800 uppercase tracking-wider">
                    B2B & Center Operations
                  </span>
                </div>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                  Universal administrative hub for B2B Partners, Active Centers / Branches (C-Channel), Central Admins, and Academic Counsellors.
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start md:self-auto">
            <button
              onClick={() => openImportExportModal('partners', 'import')}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 text-xs font-semibold border border-zinc-300 dark:border-zinc-700 transition-all cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" />
              <span>Import / Export</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 mt-5 border-t border-zinc-200 dark:border-zinc-800 pt-3 overflow-x-auto pb-1 scrollbar-none">
          <button
            onClick={() => setActiveModuleTab('b2b')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeModuleTab === 'b2b'
                ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black shadow-md shadow-zinc-200 dark:shadow-black/40'
                : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 border border-zinc-200 dark:border-zinc-800'
            }`}
          >
            <Briefcase className="w-4 h-4" />
            <span>B2B Partners</span>
            <span
              className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono font-bold ${
                activeModuleTab === 'b2b' ? 'bg-zinc-50 dark:bg-black/20 text-white' : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200'
              }`}
            >
              {partners.length}
            </span>
          </button>

          <button
            onClick={() => setActiveModuleTab('centers')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeModuleTab === 'centers'
                ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black shadow-md shadow-sky-500/20'
                : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 border border-zinc-200 dark:border-zinc-800'
            }`}
          >
            <Landmark className="w-4 h-4" />
            <span>Active Center / Branch (C-Channel)</span>
            <span
              className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono font-bold ${
                activeModuleTab === 'centers' ? 'bg-zinc-50 dark:bg-black/20 text-white' : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200'
              }`}
            >
              {centers.length}
            </span>
          </button>

          <button
            onClick={() => setActiveModuleTab('admins')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeModuleTab === 'admins'
                ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black shadow-md shadow-zinc-200 dark:shadow-black/40'
                : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 border border-zinc-200 dark:border-zinc-800'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Admins & Operations</span>
            <span
              className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono font-bold ${
                activeModuleTab === 'admins' ? 'bg-zinc-50 dark:bg-black/20 text-white' : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200'
              }`}
            >
              {admins.length}
            </span>
          </button>

          <button
            onClick={() => setActiveModuleTab('counsellors')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeModuleTab === 'counsellors'
                ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black shadow-md shadow-zinc-200 dark:shadow-black/40'
                : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 border border-zinc-200 dark:border-zinc-800'
            }`}
          >
            <GraduationCap className="w-4 h-4" />
            <span>Counsellors</span>
            <span
              className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono font-bold ${
                activeModuleTab === 'counsellors' ? 'bg-zinc-50 dark:bg-black/20 text-white' : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200'
              }`}
            >
              {counsellors.length}
            </span>
          </button>
        </div>
      </div>

      {/* =========================================================================
          TAB 1: B2B PARTNERS VIEW
         ========================================================================= */}
      {activeModuleTab === 'b2b' && (
        <div className="space-y-4">
          {/* Top KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3 sm:p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Total B2B Partners</span>
                <Briefcase className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />
              </div>
              <div className="text-xl sm:text-2xl font-black text-zinc-900 dark:text-zinc-50 mt-1">{totalPartners}</div>
              <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">Active Network Channels</div>
            </div>

            <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3 sm:p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Student Leads Referred</span>
                <Users className="w-4 h-4 text-zinc-600 dark:text-zinc-300" />
              </div>
              <div className="text-xl sm:text-2xl font-black text-zinc-600 dark:text-zinc-300 mt-1">{totalReferredStudents}</div>
              <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">Across all agency partners</div>
            </div>

            <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3 sm:p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Total P-Share Earned</span>
                <Coins className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />
              </div>
              <div className="text-xl sm:text-2xl font-black text-zinc-700 dark:text-zinc-200 mt-1">
                ₹{totalCommissionsEarned.toLocaleString('en-IN')}
              </div>
              <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">Partner admission share</div>
            </div>

            <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3 sm:p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Pending Payouts</span>
                <Coins className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />
              </div>
              <div className="text-xl sm:text-2xl font-black text-zinc-700 dark:text-zinc-200 mt-1">
                ₹{totalPendingPayouts.toLocaleString('en-IN')}
              </div>
              <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">Awaiting batch clearance</div>
            </div>
          </div>

          {/* Controls Bar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 p-3 rounded-xl">
            <div className="flex items-center gap-2 flex-1">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-zinc-500 dark:text-zinc-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Search partners by business name, ID (VM01P), district..."
                  value={partnerSearchQuery}
                  onChange={(e) => setPartnerSearchQuery(e.target.value)}
                  className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl pl-9 pr-3 py-1.5 text-xs text-zinc-900 dark:text-zinc-50 placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:border-blue-500/50"
                />
              </div>

              <div className="flex items-center gap-1 bg-zinc-50 dark:bg-black p-1 rounded-xl border border-zinc-200 dark:border-zinc-800">
                {(['ALL', 'Active', 'Deactive'] as const).map((st) => (
                  <button
                    key={st}
                    onClick={() => setPartnerStatusFilter(st)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                      partnerStatusFilter === st
                        ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black font-bold'
                        : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50'
                    }`}
                  >
                    {st === 'ALL' ? 'All' : st}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={() => setIsAddPartnerOpen(true)}
              className="flex items-center justify-center gap-1.5 px-3.5 py-2 bg-[var(--vm-surface)] text-white font-bold text-xs rounded-xl shadow-lg shadow-zinc-200 dark:shadow-black/40 hover:opacity-95 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add New B2B Partner</span>
            </button>
          </div>

          {/* Partners Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredPartners.map((partner) => {
              const showPassword = showPasswordMap[partner.id];
              const isCopied = copiedPartnerId === partner.id;

              return (
                <div
                  key={partner.id}
                  className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg p-4 flex flex-col justify-between hover:border-zinc-300 dark:border-zinc-700 transition-all shadow-md group relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 left-0 h-1 bg-[var(--vm-surface)]" />

                  <div>
                    {/* Header: Name and Status */}
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800">
                            {partner.id}
                          </span>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              partner.status === 'Active'
                                ? 'bg-zinc-900/15 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800'
                                : 'bg-red-500/15 text-red-600 border border-red-200'
                            }`}
                          >
                            {partner.status}
                          </span>
                        </div>
                        <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-50 mt-1 leading-snug">
                          {partner.businessName}
                        </h3>
                        <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">{partner.partnerName}</p>
                      </div>

                      <button
                        onClick={() => openEditModal(partner)}
                        className="p-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 transition-colors cursor-pointer"
                        title="Edit Partner"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Location & Contact Details */}
                    <div className="space-y-1.5 my-3 text-xs text-zinc-700 dark:text-zinc-200 bg-zinc-50 dark:bg-black/60 p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800">
                      <div className="flex items-center gap-2 text-zinc-500 dark:text-zinc-400">
                        <MapPin className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200 shrink-0" />
                        <span className="truncate">{partner.district}, {partner.state}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Phone className="w-3.5 h-3.5 text-zinc-600 dark:text-zinc-300 shrink-0" />
                        <span>{partner.phone}</span>
                      </div>
                      {partner.email && (
                        <div className="flex items-center gap-2">
                          <Mail className="w-3.5 h-3.5 text-zinc-600 dark:text-zinc-300 shrink-0" />
                          <span className="truncate">{partner.email}</span>
                        </div>
                      )}
                    </div>

                    {/* Login Credentials Box */}
                    <div className="bg-zinc-50 dark:bg-black p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 text-xs mb-3 space-y-1">
                      <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400 text-[11px] font-semibold">
                        <span>Partner Portal Credentials</span>
                        <button
                          onClick={() => copyCredentials(partner)}
                          className="flex items-center gap-1 text-zinc-700 dark:text-zinc-200 hover:text-zinc-800 dark:hover:text-zinc-100 dark:text-zinc-100 cursor-pointer text-[10px]"
                        >
                          {isCopied ? <Check className="w-3 h-3 text-zinc-700 dark:text-zinc-200" /> : <Copy className="w-3 h-3" />}
                          <span>{isCopied ? 'Copied!' : 'Copy Login'}</span>
                        </button>
                      </div>
                      <div className="flex items-center justify-between font-mono text-[11px]">
                        <span className="text-zinc-500 dark:text-zinc-400">User ID:</span>
                        <span className="text-zinc-900 dark:text-zinc-50 font-bold">{partner.username}</span>
                      </div>
                      <div className="flex items-center justify-between font-mono text-[11px]">
                        <span className="text-zinc-500 dark:text-zinc-400">Password:</span>
                        <div className="flex items-center gap-1.5">
                          <span className="text-zinc-800 dark:text-zinc-100 font-bold">
                            {'••••••••'}
                          </span>
                          <button
                            onClick={() => togglePassword(partner.id)}
                            className="text-zinc-500 dark:text-zinc-400 hover:text-zinc-700 dark:text-zinc-200 cursor-pointer"
                          >
                            {showPassword ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Performance Metrics */}
                    <div className="grid grid-cols-2 gap-2 text-center text-xs mb-3">
                      <div className="bg-zinc-50 dark:bg-black p-2 rounded-xl border border-zinc-200 dark:border-zinc-800">
                        <span className="text-[10px] text-zinc-500 dark:text-zinc-400 block">Total Students</span>
                        <span className="font-bold text-zinc-900 dark:text-zinc-50 text-sm">{partner.totalLeadsCount}</span>
                      </div>
                      <div className="bg-zinc-50 dark:bg-black p-2 rounded-xl border border-zinc-200 dark:border-zinc-800">
                        <span className="text-[10px] text-zinc-500 dark:text-zinc-400 block">Admissions</span>
                        <span className="font-bold text-zinc-700 dark:text-zinc-200 text-sm">{partner.admissionsCount}</span>
                      </div>
                    </div>

                    <div className="text-[11px] text-zinc-500 dark:text-zinc-400 flex items-center justify-between px-1 mb-2">
                      <span>Agreed P-Share Rate:</span>
                      <span className="font-semibold text-zinc-700 dark:text-zinc-200">{partner.pShareRate}</span>
                    </div>
                  </div>

                  {/* Card Bottom Actions */}
                  <div className="flex items-center gap-2 pt-2 border-t border-zinc-200 dark:border-zinc-800">
                    <button
                      onClick={() => handleSimulateLogin(partner)}
                      className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-100 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 rounded-xl text-xs font-semibold transition-all cursor-pointer"
                    >
                      <UserCheck className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" />
                      <span>Simulate Login</span>
                    </button>

                    <button
                      onClick={() => togglePartnerStatus(partner.id)}
                      className={`p-2 rounded-xl transition-all cursor-pointer ${
                        partner.status === 'Active'
                          ? 'bg-red-50 hover:bg-red-500/20 text-red-600'
                          : 'bg-zinc-900/10 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200'
                      }`}
                      title={partner.status === 'Active' ? 'Deactivate Partner' : 'Activate Partner'}
                    >
                      <Power className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* =========================================================================
          TAB 2: ACTIVE CENTER / BRANCH (C-CHANNEL) VIEW
         ========================================================================= */}
      {activeModuleTab === 'centers' && (
        <div className="space-y-4">
          {/* Top Branch Metrics */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3 sm:p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Total Centers & Branches</span>
                <Landmark className="w-4 h-4 text-zinc-600 dark:text-zinc-300" />
              </div>
              <div className="text-xl sm:text-2xl font-black text-zinc-900 dark:text-zinc-50 mt-1">{totalCenters}</div>
              <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">C-Channel Infrastructure</div>
            </div>

            <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3 sm:p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Active Operational Hubs</span>
                <Store className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />
              </div>
              <div className="text-xl sm:text-2xl font-black text-zinc-700 dark:text-zinc-200 mt-1">{activeCenters.length}</div>
              <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">Head Office + Regional Desks</div>
            </div>

            <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3 sm:p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Total Branch Leads</span>
                <Users className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />
              </div>
              <div className="text-xl sm:text-2xl font-black text-zinc-700 dark:text-zinc-200 mt-1">{totalBranchLeads}</div>
              <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">Direct student walk-in/calls</div>
            </div>

            <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3 sm:p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Branch Confirmed Admissions</span>
                <CheckCircle2 className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />
              </div>
              <div className="text-xl sm:text-2xl font-black text-zinc-700 dark:text-zinc-200 mt-1">{totalBranchAdmissions}</div>
              <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">Confirmed university enrollments</div>
            </div>
          </div>

          {/* Active Center Announcement & Controls */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 p-3 rounded-xl">
            <div className="flex items-center gap-2 flex-1">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-zinc-500 dark:text-zinc-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Search branches by code (VM01C), city, manager name..."
                  value={centerSearchQuery}
                  onChange={(e) => setCenterSearchQuery(e.target.value)}
                  className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl pl-9 pr-3 py-1.5 text-xs text-zinc-900 dark:text-zinc-50 placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:border-zinc-200 dark:border-zinc-800"
                />
              </div>

              <div className="flex items-center gap-1 bg-zinc-50 dark:bg-black p-1 rounded-xl border border-zinc-200 dark:border-zinc-800">
                {(['ALL', 'Active', 'Inactive'] as const).map((st) => (
                  <button
                    key={st}
                    onClick={() => setCenterStatusFilter(st)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                      centerStatusFilter === st
                        ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black font-bold'
                        : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50'
                    }`}
                  >
                    {st === 'ALL' ? 'All' : st}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={openAddCenterModal}
              className="flex items-center justify-center gap-1.5 px-3.5 py-2 bg-[var(--vm-surface)] text-white font-bold text-xs rounded-xl shadow-lg shadow-sky-500/20 hover:opacity-95 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Center / Branch</span>
            </button>
          </div>

          {/* Current Working Branch Indicator */}
          <div className="bg-zinc-100 dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800 p-3 rounded-xl flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300 flex items-center justify-center font-bold font-mono text-xs">
                {currentCenter.code}
              </div>
              <div>
                <div className="text-xs font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
                  <span>Current Active Working Branch:</span>
                  <span className="text-zinc-700 dark:text-zinc-200 font-extrabold">{currentCenter.name}</span>
                  {currentCenter.isHeadOffice && (
                    <span className="text-[10px] px-1.5 py-0.2 bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 border border-zinc-200 dark:border-zinc-800 rounded font-bold">
                      HEAD OFFICE
                    </span>
                  )}
                </div>
                <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  New student IDs in this workspace are generated with prefix: <span className="font-mono text-zinc-700 dark:text-zinc-200 font-bold">{currentCenter.code}26XXXX</span>
                </div>
              </div>
            </div>

            <span className="text-[11px] px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800 font-semibold hidden sm:inline">
              Active in Navbar
            </span>
          </div>

          {/* Centers Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredCenters.map((center) => {
              const isWorkingBranch = currentCenter.code === center.code;
              const branchCounsellors = users.filter((u) => u.assignedCenterCode === center.code);
              const branchAdmissions = leads.filter(
                (l) => l.centerCode === center.code && l.stage === 'ADMISSION_CONFIRMED'
              ).length;
              const target = center.admissionsTarget || 30;
              const targetProgress = Math.min(100, Math.round((branchAdmissions / target) * 100));

              return (
                <div
                  key={center.code}
                  className={`bg-white dark:bg-zinc-950 border rounded-lg p-4 flex flex-col justify-between transition-all shadow-md relative overflow-hidden ${
                    isWorkingBranch
                      ? 'border-zinc-200 dark:border-zinc-800 ring-1 ring-sky-500/30 shadow-sky-950/50'
                      : 'border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:border-zinc-700'
                  }`}
                >
                  <div
                    className={`absolute top-0 right-0 left-0 h-1 ${
                      center.isHeadOffice
                        ? 'bg-[var(--vm-surface)]'
                        : 'bg-[var(--vm-surface)]'
                    }`}
                  />

                  <div>
                    {/* Header */}
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800">
                            {center.code}
                          </span>
                          {center.isHeadOffice ? (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 border border-zinc-200 dark:border-zinc-800">
                              HEADQUARTERS
                            </span>
                          ) : (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border border-zinc-300 dark:border-zinc-700">
                              REGIONAL BRANCH
                            </span>
                          )}
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              center.status !== 'Inactive'
                                ? 'bg-zinc-900/15 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800'
                                : 'bg-red-500/15 text-red-600 border border-red-200'
                            }`}
                          >
                            {center.status || 'Active'}
                          </span>
                        </div>

                        <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-50 mt-1 leading-snug">
                          {center.name}
                        </h3>
                        <p className="text-xs text-zinc-600 dark:text-zinc-300 font-semibold">{center.city}, {center.state}</p>
                      </div>

                      <button
                        onClick={() => openEditCenterModal(center)}
                        className="p-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 transition-colors cursor-pointer"
                        title="Edit Branch Information"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Address & Manager Box */}
                    <div className="space-y-1.5 my-3 text-xs bg-zinc-50 dark:bg-black/60 p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800">
                      <div className="flex items-start gap-2 text-zinc-700 dark:text-zinc-200">
                        <MapPin className="w-3.5 h-3.5 text-zinc-600 dark:text-zinc-300 shrink-0 mt-0.5" />
                        <span className="text-[11px] leading-tight text-zinc-700 dark:text-zinc-200">{center.address || `${center.city}, ${center.state}`}</span>
                      </div>
                      <div className="flex items-center gap-2 text-zinc-700 dark:text-zinc-200">
                        <UserCheck className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200 shrink-0" />
                        <span className="text-[11px]">
                          Manager: <strong className="text-zinc-900 dark:text-zinc-50">{center.managerName || 'Center Head'}</strong>
                          {center.managerPhone ? ` (${center.managerPhone})` : ''}
                        </span>
                      </div>
                      {center.email && (
                        <div className="flex items-center gap-2 text-zinc-500 dark:text-zinc-400 text-[11px]">
                          <Mail className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400 shrink-0" />
                          <span className="truncate">{center.email}</span>
                        </div>
                      )}
                    </div>

                    {/* Branch Metrics */}
                    <div className="grid grid-cols-2 gap-2 text-center text-xs mb-3">
                      <div className="bg-zinc-50 dark:bg-black p-2 rounded-xl border border-zinc-200 dark:border-zinc-800">
                        <span className="text-[10px] text-zinc-500 dark:text-zinc-400 block">Assigned Counsellors</span>
                        <span className="font-bold text-zinc-900 dark:text-zinc-50 text-sm">
                          {branchCounsellors.length > 0 ? branchCounsellors.length : center.counsellorsCount || 1}
                        </span>
                      </div>
                      <div className="bg-zinc-50 dark:bg-black p-2 rounded-xl border border-zinc-200 dark:border-zinc-800">
                        <span className="text-[10px] text-zinc-500 dark:text-zinc-400 block">Confirmed Admissions</span>
                        <span className="font-bold text-zinc-700 dark:text-zinc-200 text-sm">{branchAdmissions}</span>
                      </div>
                    </div>

                    {/* Target Progress Bar */}
                    <div className="bg-zinc-50 dark:bg-black p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 text-xs mb-3 space-y-1">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-zinc-500 dark:text-zinc-400">Monthly Admissions Target:</span>
                        <span className="font-bold text-zinc-600 dark:text-zinc-300">
                          {branchAdmissions} / {target} ({targetProgress}%)
                        </span>
                      </div>
                      <div className="w-full bg-zinc-100 dark:bg-zinc-900 rounded-full h-1.5 overflow-hidden">
                        <div
                          className="bg-[var(--vm-surface)] h-1.5 rounded-full transition-all duration-500"
                          style={{ width: `${targetProgress}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 pt-2 border-t border-zinc-200 dark:border-zinc-800">
                    <button
                      onClick={() => setCurrentCenter(center)}
                      className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        isWorkingBranch
                          ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800 cursor-default'
                          : 'bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-100 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50'
                      }`}
                    >
                      <Store className="w-3.5 h-3.5" />
                      <span>{isWorkingBranch ? 'Current Active Branch' : 'Set as Active Branch'}</span>
                    </button>

                    <button
                      onClick={() => toggleCenterStatus(center.code)}
                      className={`p-2 rounded-xl transition-all cursor-pointer ${
                        center.status !== 'Inactive'
                          ? 'bg-red-50 hover:bg-red-500/20 text-red-600'
                          : 'bg-zinc-900/10 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200'
                      }`}
                      title={center.status !== 'Inactive' ? 'Deactivate Branch' : 'Activate Branch'}
                    >
                      <Power className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* =========================================================================
          TAB 3: ADMINS & OPERATIONS STAFF VIEW
         ========================================================================= */}
      {activeModuleTab === 'admins' && (
        <div className="space-y-4">
          {/* Top Admin Metrics */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3 sm:p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Total Admin Accounts</span>
                <ShieldCheck className="w-4 h-4 text-zinc-600 dark:text-zinc-300" />
              </div>
              <div className="text-xl sm:text-2xl font-black text-zinc-900 dark:text-zinc-50 mt-1">{admins.length}</div>
              <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">High privilege staff</div>
            </div>

            <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3 sm:p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Super Admins</span>
                <Sparkles className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />
              </div>
              <div className="text-xl sm:text-2xl font-black text-zinc-700 dark:text-zinc-200 mt-1">
                {admins.filter((a) => a.role === 'SUPER_ADMIN').length}
              </div>
              <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">Full root system access</div>
            </div>

            <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3 sm:p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Operations Admins</span>
                <Users className="w-4 h-4 text-zinc-600 dark:text-zinc-300" />
              </div>
              <div className="text-xl sm:text-2xl font-black text-zinc-600 dark:text-zinc-300 mt-1">
                {admins.filter((a) => a.role === 'ADMIN').length}
              </div>
              <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">Admissions & branch heads</div>
            </div>

            <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3 sm:p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Active Status</span>
                <CheckCircle2 className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />
              </div>
              <div className="text-xl sm:text-2xl font-black text-zinc-700 dark:text-zinc-200 mt-1">
                {admins.filter((a) => a.status !== 'Inactive').length} / {admins.length}
              </div>
              <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">Active login credentials</div>
            </div>
          </div>

          {/* Controls Bar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 p-3 rounded-xl">
            <div className="flex items-center gap-2 flex-1">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-zinc-500 dark:text-zinc-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Search admins by name, email, phone, designation..."
                  value={adminSearchQuery}
                  onChange={(e) => setAdminSearchQuery(e.target.value)}
                  className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl pl-9 pr-3 py-1.5 text-xs text-zinc-900 dark:text-zinc-50 placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:border-zinc-200 dark:border-zinc-800"
                />
              </div>

              <div className="flex items-center gap-1 bg-zinc-50 dark:bg-black p-1 rounded-xl border border-zinc-200 dark:border-zinc-800">
                {(['ALL', 'SUPER_ADMIN', 'ADMIN'] as const).map((r) => (
                  <button
                    key={r}
                    onClick={() => setAdminRoleFilter(r)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                      adminRoleFilter === r
                        ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black font-bold'
                        : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50'
                    }`}
                  >
                    {r === 'ALL' ? 'All Roles' : r === 'SUPER_ADMIN' ? 'Super Admin' : 'Admin'}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={openAddAdminModal}
              className="flex items-center justify-center gap-1.5 px-3.5 py-2 bg-[var(--vm-surface)] text-white font-bold text-xs rounded-xl shadow-lg shadow-zinc-200 dark:shadow-black/40 hover:opacity-95 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Admin</span>
            </button>
          </div>

          {/* Admins Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredAdmins.map((admin) => {
              const isCurrent = currentUser.id === admin.id;

              return (
                <div
                  key={admin.id}
                  className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg p-4 flex flex-col justify-between hover:border-zinc-300 dark:border-zinc-700 transition-all shadow-md relative overflow-hidden"
                >
                  <div
                    className={`absolute top-0 right-0 left-0 h-1 ${
                      admin.role === 'SUPER_ADMIN'
                        ? 'bg-[var(--vm-surface)]'
                        : 'bg-[var(--vm-surface)]'
                    }`}
                  />

                  <div>
                    {/* Header: Avatar, Name, Role */}
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={
                            admin.avatar ||
                            'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
                          }
                          alt={admin.name}
                          className="w-11 h-11 rounded-xl object-cover border border-zinc-200 dark:border-zinc-800 shadow-sm"
                        />
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                admin.role === 'SUPER_ADMIN'
                                  ? 'bg-red-500/20 text-red-600 border border-red-200'
                                  : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800'
                              }`}
                            >
                              {admin.role === 'SUPER_ADMIN' ? 'SUPER ADMIN' : 'OPERATIONS ADMIN'}
                            </span>
                            {isCurrent && (
                              <span className="text-[10px] font-bold px-1.5 py-0.2 bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 rounded">
                                YOU
                              </span>
                            )}
                          </div>
                          <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-50 mt-0.5 leading-snug">
                            {admin.name}
                          </h3>
                          <p className="text-xs text-zinc-500 dark:text-zinc-400">{admin.designation || 'Administrator'}</p>
                        </div>
                      </div>

                      <button
                        onClick={() => openEditAdminModal(admin)}
                        className="p-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 transition-colors cursor-pointer"
                        title="Edit Admin"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Contact & Branch Info */}
                    <div className="space-y-1.5 my-3 text-xs bg-zinc-50 dark:bg-black/60 p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800">
                      <div className="flex items-center gap-2 text-zinc-700 dark:text-zinc-200">
                        <Mail className="w-3.5 h-3.5 text-zinc-600 dark:text-zinc-300 shrink-0" />
                        <span className="truncate">{admin.email}</span>
                      </div>
                      <div className="flex items-center gap-2 text-zinc-700 dark:text-zinc-200">
                        <Phone className="w-3.5 h-3.5 text-zinc-600 dark:text-zinc-300 shrink-0" />
                        <span>{admin.phone || 'Phone not set'}</span>
                      </div>
                      <div className="flex items-center gap-2 text-zinc-700 dark:text-zinc-200">
                        <Store className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200 shrink-0" />
                        <span className="truncate">
                          Center: <strong className="text-zinc-900 dark:text-zinc-50">{admin.assignedCenterCode || 'VM01C'}</strong> ({admin.assignedCenterName || 'Head Office, Patna'})
                        </span>
                      </div>
                      {admin.department && (
                        <div className="flex items-center gap-2 text-zinc-500 dark:text-zinc-400 text-[11px]">
                          <Layers className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400 shrink-0" />
                          <span>Dept: {admin.department}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 pt-2 border-t border-zinc-200 dark:border-zinc-800">
                    <button
                      onClick={() => {
                        alert('For security, sign out and sign in with this account to use it.');
                        setActiveView('dashboard');
                      }}
                      className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-100 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 rounded-xl text-xs font-semibold transition-all cursor-pointer"
                    >
                      <UserCheck className="w-3.5 h-3.5 text-zinc-600 dark:text-zinc-300" />
                      <span>Switch to This Admin</span>
                    </button>

                    <button
                      onClick={() => handleResetPassword(admin)}
                      className="p-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 text-[10px] font-bold transition-all cursor-pointer"
                      title="Reset password"
                    >
                      Reset pwd
                    </button>

                    <button
                      onClick={() => toggleUserStatus(admin.id)}
                      className={`p-2 rounded-xl transition-all cursor-pointer ${
                        admin.status !== 'Inactive'
                          ? 'bg-red-50 hover:bg-red-500/20 text-red-600'
                          : 'bg-zinc-900/10 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200'
                      }`}
                      title={admin.status !== 'Inactive' ? 'Deactivate Account' : 'Activate Account'}
                    >
                      <Power className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* =========================================================================
          TAB 4: ACADEMIC COUNSELLORS VIEW
         ========================================================================= */}
      {activeModuleTab === 'counsellors' && (
        <div className="space-y-4">
          {/* Top Counsellor Metrics */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3 sm:p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Total Counsellors</span>
                <GraduationCap className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />
              </div>
              <div className="text-xl sm:text-2xl font-black text-zinc-900 dark:text-zinc-50 mt-1">{counsellors.length}</div>
              <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">Academic admissions team</div>
            </div>

            <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3 sm:p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Active Counsellors</span>
                <CheckCircle2 className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />
              </div>
              <div className="text-xl sm:text-2xl font-black text-zinc-700 dark:text-zinc-200 mt-1">
                {counsellors.filter((c) => c.status !== 'Inactive').length}
              </div>
              <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">Handling live enquiries</div>
            </div>

            <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3 sm:p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Assigned Pipeline Leads</span>
                <Users className="w-4 h-4 text-zinc-600 dark:text-zinc-300" />
              </div>
              <div className="text-xl sm:text-2xl font-black text-zinc-600 dark:text-zinc-300 mt-1">
                {leads.filter((l) => (l.assignedCounsellorName && l.assignedCounsellorName !== 'Unassigned') || l.assignedCounsellorId).length}
              </div>
              <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">Currently in follow-up</div>
            </div>

            <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3 sm:p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Converted Admissions</span>
                <Sparkles className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />
              </div>
              <div className="text-xl sm:text-2xl font-black text-zinc-700 dark:text-zinc-200 mt-1">
                {leads.filter((l) => l.stage === 'ADMISSION_CONFIRMED').length}
              </div>
              <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">Successfully closed</div>
            </div>
          </div>

          {/* Controls Bar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 p-3 rounded-xl">
            <div className="flex items-center gap-2 flex-1">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-zinc-500 dark:text-zinc-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Search counsellors by name, email, phone, course..."
                  value={counsellorSearchQuery}
                  onChange={(e) => setCounsellorSearchQuery(e.target.value)}
                  className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl pl-9 pr-3 py-1.5 text-xs text-zinc-900 dark:text-zinc-50 placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:border-zinc-300 dark:border-zinc-700"
                />
              </div>

              {/* Branch Filter Dropdown */}
              <div className="flex items-center gap-1">
                <select
                  value={counsellorBranchFilter}
                  onChange={(e) => setCounsellorBranchFilter(e.target.value)}
                  className="bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-2.5 py-1.5 text-xs text-zinc-700 dark:text-zinc-200 focus:outline-none focus:border-zinc-300 dark:border-zinc-700"
                >
                  <option value="ALL">All Branches</option>
                  {centers.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.code} - {c.city}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              onClick={openAddCounsellorModal}
              className="flex items-center justify-center gap-1.5 px-3.5 py-2 bg-[var(--vm-surface)] text-white font-bold text-xs rounded-xl shadow-lg shadow-zinc-200 dark:shadow-black/40 hover:opacity-95 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Counsellor</span>
            </button>
          </div>

          {/* Counsellors Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredCounsellors.map((counsellor) => {
              const isCurrent = currentUser.id === counsellor.id;
              const counsellorLeads = leads.filter(
                (l) => l.assignedCounsellorName === counsellor.name || l.assignedCounsellorId === counsellor.id
              );
              const counsellorAdmissions = counsellorLeads.filter((l) => l.stage === 'ADMISSION_CONFIRMED').length;
              const target = counsellor.admissionTarget || 20;
              const progress = Math.min(100, Math.round((counsellorAdmissions / target) * 100));

              return (
                <div
                  key={counsellor.id}
                  className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg p-4 flex flex-col justify-between hover:border-zinc-300 dark:border-zinc-700 transition-all shadow-md relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 left-0 h-1 bg-[var(--vm-surface)]" />

                  <div>
                    {/* Header */}
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={
                            counsellor.avatar ||
                            'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80'
                          }
                          alt={counsellor.name}
                          className="w-11 h-11 rounded-xl object-cover border border-zinc-200 dark:border-zinc-800 shadow-sm"
                        />
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-md bg-zinc-900/15 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800">
                              {counsellor.assignedCenterCode || 'VM01C'}
                            </span>
                            {isCurrent && (
                              <span className="text-[10px] font-bold px-1.5 py-0.2 bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 rounded">
                                YOU
                              </span>
                            )}
                          </div>
                          <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-50 mt-0.5 leading-snug">
                            {counsellor.name}
                          </h3>
                          <p className="text-xs text-zinc-500 dark:text-zinc-400">{counsellor.designation || 'Academic Counsellor'}</p>
                        </div>
                      </div>

                      <button
                        onClick={() => openEditCounsellorModal(counsellor)}
                        className="p-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 transition-colors cursor-pointer"
                        title="Edit Counsellor Profile"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Contact & Branch Info */}
                    <div className="space-y-1.5 my-3 text-xs bg-zinc-50 dark:bg-black/60 p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800">
                      <div className="flex items-center gap-2 text-zinc-700 dark:text-zinc-200">
                        <Mail className="w-3.5 h-3.5 text-zinc-600 dark:text-zinc-300 shrink-0" />
                        <span className="truncate">{counsellor.email}</span>
                      </div>
                      <div className="flex items-center gap-2 text-zinc-700 dark:text-zinc-200">
                        <Phone className="w-3.5 h-3.5 text-zinc-600 dark:text-zinc-300 shrink-0" />
                        <span>{counsellor.phone || 'Phone not set'}</span>
                      </div>
                      <div className="flex items-center gap-2 text-zinc-700 dark:text-zinc-200">
                        <Store className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200 shrink-0" />
                        <span className="truncate">
                          Branch: <strong className="text-zinc-900 dark:text-zinc-50">{counsellor.assignedCenterCode || 'VM01C'}</strong> ({counsellor.assignedCenterName || 'Head Office, Patna'})
                        </span>
                      </div>
                    </div>

                    {/* Specialization Chips */}
                    <div className="mb-3">
                      <div className="text-[10px] font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-1">
                        Course Specializations
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {counsellor.assignedCourseTypes && counsellor.assignedCourseTypes.length > 0 ? (
                          counsellor.assignedCourseTypes.map((cType) => (
                            <span
                              key={cType}
                              className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800"
                            >
                              {cType}
                            </span>
                          ))
                        ) : (
                          <span className="text-[10px] text-zinc-500 dark:text-zinc-400 italic">All university courses</span>
                        )}
                      </div>
                    </div>

                    {/* Performance Targets */}
                    <div className="bg-zinc-50 dark:bg-black p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 text-xs mb-3 space-y-1">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-zinc-500 dark:text-zinc-400">Monthly Admissions:</span>
                        <span className="font-bold text-zinc-700 dark:text-zinc-200">
                          {counsellorAdmissions} / {target} ({progress}%)
                        </span>
                      </div>
                      <div className="w-full bg-zinc-100 dark:bg-zinc-900 rounded-full h-1.5 overflow-hidden">
                        <div
                          className="bg-[var(--vm-surface)] h-1.5 rounded-full transition-all duration-500"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                      <div className="flex items-center justify-between text-[10px] text-zinc-500 dark:text-zinc-400 pt-0.5">
                        <span>Active Pipeline Leads: <strong className="text-zinc-700 dark:text-zinc-200">{counsellorLeads.length}</strong></span>
                        <span className="text-zinc-700 dark:text-zinc-200 font-semibold">{counsellorAdmissions} Confirmed</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 pt-2 border-t border-zinc-200 dark:border-zinc-800">
                    <button
                      onClick={() => {
                        alert('For security, sign out and sign in with this account to use it.');
                        setActiveView('dashboard');
                      }}
                      className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-100 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 rounded-xl text-xs font-semibold transition-all cursor-pointer"
                    >
                      <UserCheck className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" />
                      <span>Switch to Workspace</span>
                    </button>

                    <button
                      onClick={() => handleResetPassword(counsellor)}
                      className="p-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 text-[10px] font-bold transition-all cursor-pointer"
                      title="Reset password"
                    >
                      Reset pwd
                    </button>

                    <button
                      onClick={() => toggleUserStatus(counsellor.id)}
                      className={`p-2 rounded-xl transition-all cursor-pointer ${
                        counsellor.status !== 'Inactive'
                          ? 'bg-red-50 hover:bg-red-500/20 text-red-600'
                          : 'bg-zinc-900/10 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200'
                      }`}
                      title={counsellor.status !== 'Inactive' ? 'Deactivate Counsellor' : 'Activate Counsellor'}
                    >
                      <Power className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* =========================================================================
          MODALS SECTION
         ========================================================================= */}

      {/* 1. ADD B2B PARTNER MODAL */}
      {isAddPartnerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-50 dark:bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg w-full max-w-lg p-5 shadow-2xl relative my-8">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-200 dark:border-zinc-800">
              <div className="flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-zinc-700 dark:text-zinc-200" />
                <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-50">Add New B2B Partner Agency</h3>
              </div>
              <button
                onClick={() => setIsAddPartnerOpen(false)}
                className="text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreatePartner} className="space-y-3.5 mt-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-zinc-500 dark:text-zinc-400 block mb-1 font-semibold">Business / Agency Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Apex Education Hub"
                    value={newBizName}
                    onChange={(e) => setNewBizName(e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="text-zinc-500 dark:text-zinc-400 block mb-1 font-semibold">Director / Contact Person *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Rajesh Kumar"
                    value={newPartnerName}
                    onChange={(e) => setNewPartnerName(e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-zinc-500 dark:text-zinc-400 block mb-1 font-semibold">Official Phone Number *</label>
                  <input
                    type="text"
                    required
                    placeholder="+91 98000 00000"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="text-zinc-500 dark:text-zinc-400 block mb-1 font-semibold">Official WhatsApp Number</label>
                  <input
                    type="text"
                    placeholder="+91 98000 00000"
                    value={newWhatsapp}
                    onChange={(e) => setNewWhatsapp(e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-zinc-500 dark:text-zinc-400 block mb-1 font-semibold">Partner Official Email * (login)</label>
                <input
                  type="email"
                  required
                  placeholder="partner@agency.com"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-zinc-500 dark:text-zinc-400 block mb-1 font-semibold">State</label>
                  <input
                    type="text"
                    value={newState}
                    onChange={(e) => setNewState(e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="text-zinc-500 dark:text-zinc-400 block mb-1 font-semibold">District / City</label>
                  <input
                    type="text"
                    value={newDistrict}
                    onChange={(e) => setNewDistrict(e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-zinc-500 dark:text-zinc-400 block mb-1 font-semibold">Login Username *</label>
                  <input
                    type="text"
                    required
                    placeholder={`VM0${partners.length + 1}P or custom`}
                    value={newUsername}
                    onChange={(e) => setNewUsername(e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="text-zinc-500 dark:text-zinc-400 block mb-1 font-semibold">Login Password * (min 8)</label>
                  <input
                    type="text"
                    required
                    minLength={8}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-zinc-500 dark:text-zinc-400 block mb-1 font-semibold">Commission P-Share Terms</label>
                <input
                  type="text"
                  value={newRate}
                  onChange={(e) => setNewRate(e.target.value)}
                  className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-zinc-200 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => setIsAddPartnerOpen(false)}
                  className="px-4 py-2 bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 font-semibold rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[var(--vm-surface)] text-white font-bold rounded-xl shadow-lg shadow-zinc-200 dark:shadow-black/40 cursor-pointer"
                >
                  Save Partner
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. EDIT B2B PARTNER MODAL */}
      {isEditPartnerOpen && editingPartner && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-50 dark:bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg w-full max-w-lg p-5 shadow-2xl relative my-8">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-200 dark:border-zinc-800">
              <div className="flex items-center gap-2">
                <Edit3 className="w-5 h-5 text-zinc-700 dark:text-zinc-200" />
                <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-50">Edit B2B Partner ({editingPartner.id})</h3>
              </div>
              <button
                onClick={() => setIsEditPartnerOpen(false)}
                className="text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleUpdatePartner} className="space-y-3.5 mt-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-zinc-500 dark:text-zinc-400 block mb-1 font-semibold">Business Name</label>
                  <input
                    type="text"
                    required
                    value={editBizName}
                    onChange={(e) => setEditBizName(e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="text-zinc-500 dark:text-zinc-400 block mb-1 font-semibold">Director Name</label>
                  <input
                    type="text"
                    required
                    value={editPartnerName}
                    onChange={(e) => setEditPartnerName(e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-zinc-500 dark:text-zinc-400 block mb-1 font-semibold">Phone</label>
                  <input
                    type="text"
                    required
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="text-zinc-500 dark:text-zinc-400 block mb-1 font-semibold">WhatsApp</label>
                  <input
                    type="text"
                    value={editWhatsapp}
                    onChange={(e) => setEditWhatsapp(e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-zinc-500 dark:text-zinc-400 block mb-1 font-semibold">Email</label>
                  <input
                    type="email"
                    value={editEmail}
                    onChange={(e) => setEditEmail(e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="text-zinc-500 dark:text-zinc-400 block mb-1 font-semibold">Status</label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as any)}
                    className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-blue-500"
                  >
                    <option value="Active">Active</option>
                    <option value="Deactive">Deactive</option>
                    <option value="Under Review">Under Review</option>
                    <option value="Suspended">Suspended</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-zinc-500 dark:text-zinc-400 block mb-1 font-semibold">Username</label>
                  <input
                    type="text"
                    value={editUsername}
                    onChange={(e) => setEditUsername(e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="text-zinc-500 dark:text-zinc-400 block mb-1 font-semibold">Password</label>
                  <input
                    type="text"
                    value={editPassword}
                    onChange={(e) => setEditPassword(e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-zinc-500 dark:text-zinc-400 block mb-1 font-semibold">P-Share Terms</label>
                <input
                  type="text"
                  value={editRate}
                  onChange={(e) => setEditRate(e.target.value)}
                  className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-zinc-200 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => setIsEditPartnerOpen(false)}
                  className="px-4 py-2 bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 font-semibold rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black font-bold rounded-xl shadow-lg shadow-zinc-200 dark:shadow-black/40 cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 3. ADD CENTER / BRANCH MODAL */}
      {isAddCenterOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-50 dark:bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg w-full max-w-lg p-5 shadow-2xl relative my-8">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-200 dark:border-zinc-800">
              <div className="flex items-center gap-2">
                <Landmark className="w-5 h-5 text-zinc-600 dark:text-zinc-300" />
                <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-50">Add New Center / Branch (C-Channel)</h3>
              </div>
              <button
                onClick={() => setIsAddCenterOpen(false)}
                className="text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateCenter} className="space-y-3.5 mt-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-zinc-500 dark:text-zinc-400 block mb-1 font-semibold">Center Code *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. VM04C"
                    value={newCenterCode}
                    onChange={(e) => setNewCenterCode(e.target.value.toUpperCase())}
                    className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-zinc-900 dark:text-zinc-50 font-mono font-bold focus:outline-none focus:border-zinc-200 dark:border-zinc-800"
                  />
                  <span className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-0.5 block">Format: VM04C (Universal ID)</span>
                </div>
                <div>
                  <label className="text-zinc-500 dark:text-zinc-400 block mb-1 font-semibold">Branch Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Branch 4 (Varanasi Regional Center)"
                    value={newCenterName}
                    onChange={(e) => setNewCenterName(e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-zinc-200 dark:border-zinc-800"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-zinc-500 dark:text-zinc-400 block mb-1 font-semibold">City *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Varanasi"
                    value={newCenterCity}
                    onChange={(e) => setNewCenterCity(e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-zinc-200 dark:border-zinc-800"
                  />
                </div>
                <div>
                  <label className="text-zinc-500 dark:text-zinc-400 block mb-1 font-semibold">State *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Uttar Pradesh"
                    value={newCenterState}
                    onChange={(e) => setNewCenterState(e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-zinc-200 dark:border-zinc-800"
                  />
                </div>
              </div>

              <div>
                <label className="text-zinc-500 dark:text-zinc-400 block mb-1 font-semibold">Branch Full Address</label>
                <input
                  type="text"
                  placeholder="e.g. Civil Lines, Near Kashi Vidyapeeth, Varanasi - 221002"
                  value={newCenterAddress}
                  onChange={(e) => setNewCenterAddress(e.target.value)}
                  className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-zinc-200 dark:border-zinc-800"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-zinc-500 dark:text-zinc-400 block mb-1 font-semibold">Center Phone Line</label>
                  <input
                    type="text"
                    placeholder="+91 98000 11223"
                    value={newCenterPhone}
                    onChange={(e) => setNewCenterPhone(e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-zinc-200 dark:border-zinc-800"
                  />
                </div>
                <div>
                  <label className="text-zinc-500 dark:text-zinc-400 block mb-1 font-semibold">Center Email</label>
                  <input
                    type="email"
                    placeholder="varanasi.branch@vidyamarg.com"
                    value={newCenterEmail}
                    onChange={(e) => setNewCenterEmail(e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-zinc-200 dark:border-zinc-800"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-zinc-500 dark:text-zinc-400 block mb-1 font-semibold">Branch Manager Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Ramesh Tripathi"
                    value={newCenterManagerName}
                    onChange={(e) => setNewCenterManagerName(e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-zinc-200 dark:border-zinc-800"
                  />
                </div>
                <div>
                  <label className="text-zinc-500 dark:text-zinc-400 block mb-1 font-semibold">Manager Phone</label>
                  <input
                    type="text"
                    placeholder="+91 98000 11223"
                    value={newCenterManagerPhone}
                    onChange={(e) => setNewCenterManagerPhone(e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-zinc-200 dark:border-zinc-800"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-zinc-500 dark:text-zinc-400 block mb-1 font-semibold">Monthly Admissions Target</label>
                  <input
                    type="number"
                    min="1"
                    value={newCenterTarget}
                    onChange={(e) => setNewCenterTarget(Number(e.target.value))}
                    className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-zinc-200 dark:border-zinc-800"
                  />
                </div>
                <div className="flex items-center gap-2 pt-5">
                  <input
                    type="checkbox"
                    id="headOfficeCheck"
                    checked={newCenterIsHeadOffice}
                    onChange={(e) => setNewCenterIsHeadOffice(e.target.checked)}
                    className="rounded text-zinc-600 dark:text-zinc-300 dark:text-zinc-400 focus:ring-0 w-4 h-4"
                  />
                  <label htmlFor="headOfficeCheck" className="text-zinc-700 dark:text-zinc-200 font-semibold cursor-pointer">
                    Is Primary Head Office
                  </label>
                </div>
              </div>

              <div>
                <label className="text-zinc-500 dark:text-zinc-400 block mb-1 font-semibold">Operational Highlights & Notes</label>
                <textarea
                  rows={2}
                  placeholder="Key regional universities, catchment areas, student demographic focus..."
                  value={newCenterNotes}
                  onChange={(e) => setNewCenterNotes(e.target.value)}
                  className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-zinc-200 dark:border-zinc-800"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-zinc-200 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => setIsAddCenterOpen(false)}
                  className="px-4 py-2 bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 font-semibold rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[var(--vm-surface)] text-white font-bold rounded-xl shadow-lg shadow-sky-500/20 cursor-pointer"
                >
                  Save Branch
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 4. EDIT CENTER / BRANCH MODAL */}
      {isEditCenterOpen && editingCenter && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-50 dark:bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg w-full max-w-lg p-5 shadow-2xl relative my-8">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-200 dark:border-zinc-800">
              <div className="flex items-center gap-2">
                <Edit3 className="w-5 h-5 text-zinc-600 dark:text-zinc-300" />
                <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-50">Edit Center / Branch ({editingCenter.code})</h3>
              </div>
              <button
                onClick={() => setIsEditCenterOpen(false)}
                className="text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleUpdateCenter} className="space-y-3.5 mt-4 text-xs">
              <div>
                <label className="text-zinc-500 dark:text-zinc-400 block mb-1 font-semibold">Branch Name *</label>
                <input
                  type="text"
                  required
                  value={editCenterName}
                  onChange={(e) => setEditCenterName(e.target.value)}
                  className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-zinc-200 dark:border-zinc-800"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-zinc-500 dark:text-zinc-400 block mb-1 font-semibold">City</label>
                  <input
                    type="text"
                    required
                    value={editCenterCity}
                    onChange={(e) => setEditCenterCity(e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-zinc-200 dark:border-zinc-800"
                  />
                </div>
                <div>
                  <label className="text-zinc-500 dark:text-zinc-400 block mb-1 font-semibold">State</label>
                  <input
                    type="text"
                    required
                    value={editCenterState}
                    onChange={(e) => setEditCenterState(e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-zinc-200 dark:border-zinc-800"
                  />
                </div>
              </div>

              <div>
                <label className="text-zinc-500 dark:text-zinc-400 block mb-1 font-semibold">Address</label>
                <input
                  type="text"
                  value={editCenterAddress}
                  onChange={(e) => setEditCenterAddress(e.target.value)}
                  className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-zinc-200 dark:border-zinc-800"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-zinc-500 dark:text-zinc-400 block mb-1 font-semibold">Manager Name</label>
                  <input
                    type="text"
                    value={editCenterManagerName}
                    onChange={(e) => setEditCenterManagerName(e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-zinc-200 dark:border-zinc-800"
                  />
                </div>
                <div>
                  <label className="text-zinc-500 dark:text-zinc-400 block mb-1 font-semibold">Manager Phone</label>
                  <input
                    type="text"
                    value={editCenterManagerPhone}
                    onChange={(e) => setEditCenterManagerPhone(e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-zinc-200 dark:border-zinc-800"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-zinc-500 dark:text-zinc-400 block mb-1 font-semibold">Monthly Admissions Target</label>
                  <input
                    type="number"
                    min="1"
                    value={editCenterTarget}
                    onChange={(e) => setEditCenterTarget(Number(e.target.value))}
                    className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-zinc-200 dark:border-zinc-800"
                  />
                </div>
                <div>
                  <label className="text-zinc-500 dark:text-zinc-400 block mb-1 font-semibold">Status</label>
                  <select
                    value={editCenterStatus}
                    onChange={(e) => setEditCenterStatus(e.target.value as any)}
                    className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-zinc-200 dark:border-zinc-800"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                    <option value="Under Setup">Under Setup</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-zinc-500 dark:text-zinc-400 block mb-1 font-semibold">Operational Notes</label>
                <textarea
                  rows={2}
                  value={editCenterNotes}
                  onChange={(e) => setEditCenterNotes(e.target.value)}
                  className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-zinc-200 dark:border-zinc-800"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-zinc-200 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => setIsEditCenterOpen(false)}
                  className="px-4 py-2 bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 font-semibold rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black font-bold rounded-xl shadow-lg shadow-sky-500/20 cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 5. ADD ADMIN MODAL */}
      {isAdminModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-50 dark:bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg w-full max-w-lg p-5 shadow-2xl relative my-8">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-200 dark:border-zinc-800">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-zinc-600 dark:text-zinc-300" />
                <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-50">Add New Administrator Account</h3>
              </div>
              <button
                onClick={() => setIsAdminModalOpen(false)}
                className="text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateAdmin} className="space-y-3.5 mt-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-zinc-500 dark:text-zinc-400 block mb-1 font-semibold">Full Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Alok Shrivastava"
                    value={newAdminName}
                    onChange={(e) => setNewAdminName(e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-zinc-200 dark:border-zinc-800"
                  />
                </div>
                <div>
                  <label className="text-zinc-500 dark:text-zinc-400 block mb-1 font-semibold">Official Email *</label>
                  <input
                    type="email"
                    required
                    placeholder="alok@vidyamarg.com"
                    value={newAdminEmail}
                    onChange={(e) => setNewAdminEmail(e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-zinc-200 dark:border-zinc-800"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-zinc-500 dark:text-zinc-400 block mb-1 font-semibold">Phone Number *</label>
                  <input
                    type="text"
                    required
                    placeholder="+91 98000 00000"
                    value={newAdminPhone}
                    onChange={(e) => setNewAdminPhone(e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-zinc-200 dark:border-zinc-800"
                  />
                </div>
                <div>
                  <label className="text-zinc-500 dark:text-zinc-400 block mb-1 font-semibold">Admin Role</label>
                  <select
                    value={newAdminRole}
                    onChange={(e) => setNewAdminRole(e.target.value as any)}
                    className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-zinc-200 dark:border-zinc-800"
                  >
                    <option value="ADMIN">Operations Admin</option>
                    <option value="SUPER_ADMIN">Super Admin (Root Privilege)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-zinc-500 dark:text-zinc-400 block mb-1 font-semibold">Assigned Center / Branch</label>
                  <select
                    value={newAdminCenterCode}
                    onChange={(e) => setNewAdminCenterCode(e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-zinc-200 dark:border-zinc-800 font-mono"
                  >
                    {centers.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.code} - {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-zinc-500 dark:text-zinc-400 block mb-1 font-semibold">Designation</label>
                  <input
                    type="text"
                    placeholder="e.g. Operations Head"
                    value={newAdminDesignation}
                    onChange={(e) => setNewAdminDesignation(e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-zinc-200 dark:border-zinc-800"
                  />
                </div>
              </div>

              <div>
                <label className="text-zinc-500 dark:text-zinc-400 block mb-1 font-semibold">Department</label>
                <input
                  type="text"
                  placeholder="Central Admissions & University Tie-ups"
                  value={newAdminDepartment}
                  onChange={(e) => setNewAdminDepartment(e.target.value)}
                  className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-zinc-200 dark:border-zinc-800"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-zinc-200 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => setIsAdminModalOpen(false)}
                  className="px-4 py-2 bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 font-semibold rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[var(--vm-surface)] text-white font-bold rounded-xl shadow-lg shadow-zinc-200 dark:shadow-black/40 cursor-pointer"
                >
                  Save Admin
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 6. EDIT ADMIN MODAL */}
      {isEditAdminModalOpen && editingAdmin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-50 dark:bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg w-full max-w-lg p-5 shadow-2xl relative my-8">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-200 dark:border-zinc-800">
              <div className="flex items-center gap-2">
                <Edit3 className="w-5 h-5 text-zinc-600 dark:text-zinc-300" />
                <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-50">Edit Admin Account ({editingAdmin.name})</h3>
              </div>
              <button
                onClick={() => setIsEditAdminModalOpen(false)}
                className="text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleUpdateAdmin} className="space-y-3.5 mt-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-zinc-500 dark:text-zinc-400 block mb-1 font-semibold">Full Name</label>
                  <input
                    type="text"
                    required
                    value={editAdminName}
                    onChange={(e) => setEditAdminName(e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-zinc-200 dark:border-zinc-800"
                  />
                </div>
                <div>
                  <label className="text-zinc-500 dark:text-zinc-400 block mb-1 font-semibold">Email</label>
                  <input
                    type="email"
                    required
                    value={editAdminEmail}
                    onChange={(e) => setEditAdminEmail(e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-zinc-200 dark:border-zinc-800"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-zinc-500 dark:text-zinc-400 block mb-1 font-semibold">Phone</label>
                  <input
                    type="text"
                    value={editAdminPhone}
                    onChange={(e) => setEditAdminPhone(e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-zinc-200 dark:border-zinc-800"
                  />
                </div>
                <div>
                  <label className="text-zinc-500 dark:text-zinc-400 block mb-1 font-semibold">Role</label>
                  <select
                    value={editAdminRole}
                    onChange={(e) => setEditAdminRole(e.target.value as any)}
                    className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-zinc-200 dark:border-zinc-800"
                  >
                    <option value="ADMIN">Operations Admin</option>
                    <option value="SUPER_ADMIN">Super Admin</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-zinc-500 dark:text-zinc-400 block mb-1 font-semibold">Assigned Center / Branch</label>
                  <select
                    value={editAdminCenterCode}
                    onChange={(e) => setEditAdminCenterCode(e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-zinc-200 dark:border-zinc-800 font-mono"
                  >
                    {centers.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.code} - {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-zinc-500 dark:text-zinc-400 block mb-1 font-semibold">Status</label>
                  <select
                    value={editAdminStatus}
                    onChange={(e) => setEditAdminStatus(e.target.value as any)}
                    className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-zinc-200 dark:border-zinc-800"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-zinc-500 dark:text-zinc-400 block mb-1 font-semibold">Designation</label>
                  <input
                    type="text"
                    value={editAdminDesignation}
                    onChange={(e) => setEditAdminDesignation(e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-zinc-200 dark:border-zinc-800"
                  />
                </div>
                <div>
                  <label className="text-zinc-500 dark:text-zinc-400 block mb-1 font-semibold">Department</label>
                  <input
                    type="text"
                    value={editAdminDepartment}
                    onChange={(e) => setEditAdminDepartment(e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-zinc-200 dark:border-zinc-800"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-zinc-200 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => setIsEditAdminModalOpen(false)}
                  className="px-4 py-2 bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 font-semibold rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black font-bold rounded-xl shadow-lg shadow-zinc-200 dark:shadow-black/40 cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 7. ADD COUNSELLOR MODAL */}
      {isCounsellorModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-50 dark:bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg w-full max-w-lg p-5 shadow-2xl relative my-8">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-200 dark:border-zinc-800">
              <div className="flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-zinc-700 dark:text-zinc-200" />
                <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-50">Add New Academic Counsellor</h3>
              </div>
              <button
                onClick={() => setIsCounsellorModalOpen(false)}
                className="text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateCounsellor} className="space-y-3.5 mt-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-zinc-500 dark:text-zinc-400 block mb-1 font-semibold">Counsellor Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Sweta Kumari"
                    value={newCounsellorName}
                    onChange={(e) => setNewCounsellorName(e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="text-zinc-500 dark:text-zinc-400 block mb-1 font-semibold">Email *</label>
                  <input
                    type="email"
                    required
                    placeholder="sweta.k@vidyamarg.com"
                    value={newCounsellorEmail}
                    onChange={(e) => setNewCounsellorEmail(e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-zinc-500 dark:text-zinc-400 block mb-1 font-semibold">Direct Phone Line *</label>
                  <input
                    type="text"
                    required
                    placeholder="+91 99000 00000"
                    value={newCounsellorPhone}
                    onChange={(e) => setNewCounsellorPhone(e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="text-zinc-500 dark:text-zinc-400 block mb-1 font-semibold">Assigned Center / Branch *</label>
                  <select
                    value={newCounsellorCenterCode}
                    onChange={(e) => setNewCounsellorCenterCode(e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-blue-500 font-mono"
                  >
                    {centers.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.code} - {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-zinc-500 dark:text-zinc-400 block mb-1 font-semibold">Designation</label>
                  <input
                    type="text"
                    placeholder="e.g. Senior Academic Counsellor"
                    value={newCounsellorDesignation}
                    onChange={(e) => setNewCounsellorDesignation(e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="text-zinc-500 dark:text-zinc-400 block mb-1 font-semibold">Monthly Admissions Target</label>
                  <input
                    type="number"
                    min="1"
                    value={newCounsellorTarget}
                    onChange={(e) => setNewCounsellorTarget(Number(e.target.value))}
                    className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Course Specializations Toggle */}
              <div>
                <label className="text-zinc-500 dark:text-zinc-400 block mb-1 font-semibold">
                  Course Specializations (Select applicable)
                </label>
                <div className="flex flex-wrap gap-1.5 p-2 bg-zinc-50 dark:bg-black rounded-xl border border-zinc-200 dark:border-zinc-800">
                  {ALL_COURSE_SPECIALIZATIONS.map((course) => {
                    const isSelected = newCounsellorCourses.includes(course);
                    return (
                      <button
                        type="button"
                        key={course}
                        onClick={() => toggleNewCounsellorCourse(course)}
                        className={`text-xs px-2.5 py-1 rounded-lg font-medium transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black font-bold shadow-sm'
                            : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 hover:bg-zinc-200 dark:bg-zinc-800'
                        }`}
                      >
                        {course} {isSelected && '✓'}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-zinc-200 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => setIsCounsellorModalOpen(false)}
                  className="px-4 py-2 bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 font-semibold rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[var(--vm-surface)] text-white font-bold rounded-xl shadow-lg shadow-zinc-200 dark:shadow-black/40 cursor-pointer"
                >
                  Save Counsellor
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 8. EDIT COUNSELLOR MODAL */}
      {isEditCounsellorModalOpen && editingCounsellor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-50 dark:bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg w-full max-w-lg p-5 shadow-2xl relative my-8">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-200 dark:border-zinc-800">
              <div className="flex items-center gap-2">
                <Edit3 className="w-5 h-5 text-zinc-700 dark:text-zinc-200" />
                <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-50">Edit Counsellor ({editingCounsellor.name})</h3>
              </div>
              <button
                onClick={() => setIsEditCounsellorModalOpen(false)}
                className="text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleUpdateCounsellor} className="space-y-3.5 mt-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-zinc-500 dark:text-zinc-400 block mb-1 font-semibold">Counsellor Name</label>
                  <input
                    type="text"
                    required
                    value={editCounsellorName}
                    onChange={(e) => setEditCounsellorName(e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="text-zinc-500 dark:text-zinc-400 block mb-1 font-semibold">Email</label>
                  <input
                    type="email"
                    required
                    value={editCounsellorEmail}
                    onChange={(e) => setEditCounsellorEmail(e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-zinc-500 dark:text-zinc-400 block mb-1 font-semibold">Phone</label>
                  <input
                    type="text"
                    value={editCounsellorPhone}
                    onChange={(e) => setEditCounsellorPhone(e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="text-zinc-500 dark:text-zinc-400 block mb-1 font-semibold">Assigned Center</label>
                  <select
                    value={editCounsellorCenterCode}
                    onChange={(e) => setEditCounsellorCenterCode(e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-blue-500 font-mono"
                  >
                    {centers.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.code} - {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-zinc-500 dark:text-zinc-400 block mb-1 font-semibold">Monthly Admissions Target</label>
                  <input
                    type="number"
                    min="1"
                    value={editCounsellorTarget}
                    onChange={(e) => setEditCounsellorTarget(Number(e.target.value))}
                    className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="text-zinc-500 dark:text-zinc-400 block mb-1 font-semibold">Status</label>
                  <select
                    value={editCounsellorStatus}
                    onChange={(e) => setEditCounsellorStatus(e.target.value as any)}
                    className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-blue-500"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-zinc-500 dark:text-zinc-400 block mb-1 font-semibold">Course Specializations</label>
                <div className="flex flex-wrap gap-1.5 p-2 bg-zinc-50 dark:bg-black rounded-xl border border-zinc-200 dark:border-zinc-800">
                  {ALL_COURSE_SPECIALIZATIONS.map((course) => {
                    const isSelected = editCounsellorCourses.includes(course);
                    return (
                      <button
                        type="button"
                        key={course}
                        onClick={() => toggleEditCounsellorCourse(course)}
                        className={`text-xs px-2.5 py-1 rounded-lg font-medium transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black font-bold shadow-sm'
                            : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 hover:bg-zinc-200 dark:bg-zinc-800'
                        }`}
                      >
                        {course} {isSelected && '✓'}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-zinc-200 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => setIsEditCounsellorModalOpen(false)}
                  className="px-4 py-2 bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 font-semibold rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black font-bold rounded-xl shadow-lg shadow-zinc-200 dark:shadow-black/40 cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
