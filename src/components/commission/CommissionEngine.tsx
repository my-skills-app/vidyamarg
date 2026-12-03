'use client'

import React, { useState } from 'react';
import { useCRM } from '../../context/CRMContext';
import { CommissionStatus, CommissionRule } from '../../types/crm';
import {
  Coins,
  CheckCircle2,
  Clock,
  ShieldCheck,
  TrendingUp,
  Plus,
  Briefcase,
  AlertCircle,
  Building,
  GraduationCap,
  Percent,
  Sliders,
  Check,
  Layers,
  Lock,
  Download,
  Share2,
} from 'lucide-react';

export const CommissionEngine: React.FC = () => {
  const {
    leads,
    commissions,
    filteredCommissionsForUser,
    updateCommissionStatus,
    commissionRules,
    addCommissionRule,
    updateCommissionRule,
    deleteCommissionRule,
    universities,
    courses,
    partners,
    currentUser,
    openImportExportModal,
  } = useCRM();

  const isAdmin = currentUser.role === 'SUPER_ADMIN' || currentUser.role === 'ADMIN';
  const isPartner = currentUser.role === 'B2B_PARTNER';

  const [activeTab, setActiveTab] = useState<'transactions' | 'rules'>('transactions');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [isAddRuleOpen, setIsAddRuleOpen] = useState(false);

  // New Rule Form state
  const [selectedUniId, setSelectedUniId] = useState(universities[0]?.id || '');
  const [selectedCourseId, setSelectedCourseId] = useState(courses[0]?.id || '');
  const [selectedPartnerId, setSelectedPartnerId] = useState('ALL');
  const [commissionBasis, setCommissionBasis] = useState<'PERCENTAGE' | 'FIXED' | 'SLAB'>('PERCENTAGE');
  const [calculationBasis, setCalculationBasis] = useState<'Tuition Fee' | 'Net Eligible Fee' | 'Total Course Fee' | 'Fixed Amount'>('Total Course Fee');
  const [uniSharePercent, setUniSharePercent] = useState('25');
  const [partnerPSharePercent, setPartnerPSharePercent] = useState('15');
  const [effectiveStartDate, setEffectiveStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [eligibilityConditions, setEligibilityConditions] = useState('1st Semester Fee Paid & Verified');
  const [ruleNotes, setRuleNotes] = useState('');

  const displayedCommissions = filteredCommissionsForUser.filter(
    (c) => statusFilter === 'ALL' || c.status === statusFilter
  );

  const totalUniversityPool = commissions.reduce((acc, curr) => acc + curr.universityShareAmount, 0);
  const totalPartnerPayoutPool = commissions.reduce((acc, curr) => acc + curr.partnerPShareAmount, 0);
  const totalVidyaMargNetMargin = totalUniversityPool - totalPartnerPayoutPool;

  // Partner summary numbers
  const partnerTotalEarned = displayedCommissions.reduce((acc, curr) => acc + curr.partnerPShareAmount, 0);
  const partnerTotalPaid = displayedCommissions
    .filter((c) => c.status === 'PAID')
    .reduce((acc, curr) => acc + curr.partnerPShareAmount, 0);
  const partnerTotalPending = partnerTotalEarned - partnerTotalPaid;

  const handleUpdateStatus = (id: string, currentStatus: CommissionStatus) => {
    let nextStatus: CommissionStatus = 'ELIGIBLE';
    if (currentStatus === 'PENDING') nextStatus = 'ELIGIBLE';
    else if (currentStatus === 'ELIGIBLE') nextStatus = 'APPROVED';
    else if (currentStatus === 'APPROVED') nextStatus = 'PROCESSING';
    else if (currentStatus === 'PROCESSING') {
      const ref = prompt('Enter Bank NEFT / IMPS UTR Reference Number:');
      if (ref) {
        updateCommissionStatus(id, 'PAID', ref);
        return;
      }
    }
    updateCommissionStatus(id, nextStatus);
  };

  const handleCreateRule = (e: React.FormEvent) => {
    e.preventDefault();
    const uni = universities.find((u) => u.id === selectedUniId) || universities[0];
    const crs = courses.find((c) => c.id === selectedCourseId) || courses[0];
    const partner = partners.find((p) => p.id === selectedPartnerId);

    const uShare = parseFloat(uniSharePercent) || 25;
    const pShare = parseFloat(partnerPSharePercent) || 15;
    const vmMargin = uShare - pShare;

    addCommissionRule({
      universityId: uni.id,
      universityName: uni.name,
      courseId: crs.id,
      courseTitle: crs.title,
      partnerId: selectedPartnerId === 'ALL' ? 'ALL' : selectedPartnerId,
      partnerName: selectedPartnerId === 'ALL' ? 'All Partners (Default)' : partner?.businessName,
      commissionBasis,
      calculationBasis,
      universityShareType: 'PERCENTAGE',
      universityShareValue: uShare,
      partnerPShareType: 'PERCENTAGE',
      partnerPShareValue: pShare,
      vidyaMargMarginValue: vmMargin,
      effectiveDate: effectiveStartDate || new Date().toISOString().split('T')[0],
      effectiveStartDate,
      eligibilityConditions,
      status: 'Active',
      notes: ruleNotes || `Rule: ${uShare}% University Share, ${pShare}% Partner P-Share, ${vmMargin}% Vidya Marg`,
    });

    setIsAddRuleOpen(false);
    setRuleNotes('');
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="bg-[var(--vm-surface)] p-6 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 font-bold border border-zinc-200 dark:border-zinc-800">
              {isPartner ? 'Partner P-Share Payout Ledger' : 'Multi-Tier Commission & P-Share Rules Engine'}
            </span>
            {isPartner && (
              <span className="text-xs font-mono text-zinc-700 dark:text-zinc-200">
                Tenant: {currentUser.partnerBusinessName}
              </span>
            )}
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-zinc-900 dark:text-zinc-50 tracking-tight mt-1.5">
            {isPartner ? 'My Commission & P-Share Payouts' : 'University & B2B Partner Commission Engine'}
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            {isPartner
              ? 'Transparent record of all eligible and settled student admission payouts for your agency.'
              : 'Configure distinct university commissions, partner P-Shares per course/partner, and settle disbursements.'}
          </p>
        </div>

        <div className="flex items-center gap-2 self-start md:self-auto flex-wrap">
          {isAdmin && (
            <button
              onClick={() => setIsAddRuleOpen(true)}
              className="px-3.5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black font-bold text-xs flex items-center gap-1.5 shadow-md shadow-zinc-200 dark:shadow-black/40 transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>+ Add Rule</span>
            </button>
          )}

          {isAdmin && (
            <button
              onClick={() => openImportExportModal('commission_rules', 'import')}
              className="px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-100 font-semibold text-xs border border-zinc-300 dark:border-zinc-700 flex items-center gap-1.5 transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" />
              <span>Import Rules</span>
            </button>
          )}

          <button
            onClick={() => openImportExportModal('commission_rules', 'export')}
            className="px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-100 font-semibold text-xs border border-zinc-300 dark:border-zinc-700 flex items-center gap-1.5 transition-colors"
          >
            <Share2 className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" />
            <span>{isPartner ? 'Export My P-Share Payouts' : 'Export Rules'}</span>
          </button>
        </div>
      </div>

      {/* Financial Summary Cards */}
      {isAdmin ? (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-5 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 shadow-md">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Total University Receivable</span>
              <Coins className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />
            </div>
            <div className="text-2xl font-black text-zinc-900 dark:text-zinc-50 mt-2">
              ₹{totalUniversityPool.toLocaleString('en-IN')}
            </div>
            <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">Disbursed by Partner Universities</div>
          </div>

          <div className="p-5 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 shadow-md">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">B2B Partner P-Share Pool</span>
              <Briefcase className="w-4 h-4 text-zinc-600 dark:text-zinc-300" />
            </div>
            <div className="text-2xl font-black text-zinc-600 dark:text-zinc-300 mt-2">
              ₹{totalPartnerPayoutPool.toLocaleString('en-IN')}
            </div>
            <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">Authorized for consultant payouts</div>
          </div>

          <div className="p-5 rounded-lg bg-[var(--vm-surface)] border border-zinc-200 dark:border-zinc-800 shadow-md">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-200">Vidya Marg Retained Margin</span>
              <TrendingUp className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />
            </div>
            <div className="text-2xl font-black text-zinc-700 dark:text-zinc-200 mt-2">
              ₹{totalVidyaMargNetMargin.toLocaleString('en-IN')}
            </div>
            <div className="text-xs text-zinc-700 dark:text-zinc-200/80 mt-1">Net profit after all consultant payouts</div>
          </div>
        </div>
      ) : (
        /* PARTNER SUMMARY CARDS (Strict isolation: only their own P-Share) */
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-5 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 shadow-md">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Total P-Share Earned</span>
              <Coins className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />
            </div>
            <div className="text-2xl font-black text-zinc-700 dark:text-zinc-200 mt-2">
              ₹{partnerTotalEarned.toLocaleString('en-IN')}
            </div>
            <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">From confirmed student admissions</div>
          </div>

          <div className="p-5 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 shadow-md">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">P-Share Paid (Settled)</span>
              <CheckCircle2 className="w-4 h-4 text-zinc-600 dark:text-zinc-300" />
            </div>
            <div className="text-2xl font-black text-zinc-600 dark:text-zinc-300 mt-2">
              ₹{partnerTotalPaid.toLocaleString('en-IN')}
            </div>
            <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">Disbursed to agency bank account</div>
          </div>

          <div className="p-5 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 shadow-md">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">P-Share Pending</span>
              <Clock className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />
            </div>
            <div className="text-2xl font-black text-zinc-700 dark:text-zinc-200 mt-2">
              ₹{partnerTotalPending.toLocaleString('en-IN')}
            </div>
            <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">In verification or approval cycle</div>
          </div>
        </div>
      )}

      {/* Admin Tabs: Rules Master vs Transactions Ledger */}
      {isAdmin && (
        <div className="flex gap-2 border-b border-zinc-200 dark:border-zinc-800 pb-2 text-xs">
          <button
            onClick={() => setActiveTab('transactions')}
            className={`px-4 py-2 rounded-xl font-bold transition-all ${
              activeTab === 'transactions'
                ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black shadow-md shadow-zinc-200 dark:shadow-black/40'
                : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 bg-white dark:bg-zinc-950'
            }`}
          >
            Admission Transactions Ledger ({commissions.length})
          </button>
          <button
            onClick={() => setActiveTab('rules')}
            className={`px-4 py-2 rounded-xl font-bold transition-all ${
              activeTab === 'rules'
                ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black shadow-md shadow-zinc-200 dark:shadow-black/40'
                : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 bg-white dark:bg-zinc-950'
            }`}
          >
            University & Course Commission Rules ({commissionRules.length})
          </button>
        </div>
      )}

      {/* VIEW 1: TRANSACTIONS LEDGER */}
      {activeTab === 'transactions' && (
        <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 shadow-xl space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-50">
                {isPartner ? 'My Admission Payouts' : 'Admission Commission Ledger'}
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                {isPartner
                  ? 'Showing only admissions referred by your consultancy agency.'
                  : 'Master settlement ledger showing university receipt, partner payout, and company margin.'}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-1.5 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-700 dark:text-zinc-200 focus:outline-none"
              >
                <option value="ALL">All Statuses</option>
                <option value="ELIGIBLE">Eligible</option>
                <option value="APPROVED">Approved</option>
                <option value="PROCESSING">Processing</option>
                <option value="PAID">Paid</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400 bg-zinc-50 dark:bg-black/60">
                  <th className="py-3 px-3 font-semibold">Student ID & Name</th>
                  <th className="py-3 px-3 font-semibold">University & Course</th>
                  <th className="py-3 px-3 font-semibold">Admission Date</th>
                  {isAdmin && <th className="py-3 px-3 font-semibold">University Share</th>}
                  <th className="py-3 px-3 font-semibold">
                    {isPartner ? 'Your P-Share' : 'Partner P-Share'}
                  </th>
                  {isAdmin && <th className="py-3 px-3 font-semibold">Vidya Marg Margin</th>}
                  <th className="py-3 px-3 font-semibold">Status</th>
                  {isAdmin && <th className="py-3 px-3 font-semibold text-right">Action</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800 text-zinc-700 dark:text-zinc-200">
                {displayedCommissions.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-10 text-center text-zinc-500 dark:text-zinc-400">
                      No commission records found.
                    </td>
                  </tr>
                ) : (
                  displayedCommissions.map((comm) => {
                    const isPaid = comm.status === 'PAID';
                    return (
                      <tr key={comm.id} className="hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900/40 transition-colors">
                        <td className="py-3 px-3">
                          {(() => {
                            const matchedLead = leads.find((l) => l.id === comm.studentLeadId);
                            return (
                              <div>
                                <div className="font-mono text-[10px] font-bold text-zinc-800 dark:text-zinc-100 bg-zinc-100 dark:bg-zinc-900 px-1.5 py-0.2 rounded w-fit border border-zinc-200 dark:border-zinc-800 mb-0.5">
                                  {matchedLead?.studentId || comm.studentLeadId}
                                </div>
                                <div className="font-bold text-zinc-900 dark:text-zinc-50">{comm.studentName}</div>
                              </div>
                            );
                          })()}
                        </td>
                        <td className="py-3 px-3">
                          <div className="text-zinc-800 dark:text-zinc-100">{comm.universityName}</div>
                          <div className="text-[10px] text-zinc-500 dark:text-zinc-400">{comm.courseTitle}</div>
                        </td>
                        <td className="py-3 px-3 text-zinc-500 dark:text-zinc-400">{comm.admissionDate}</td>
                        {isAdmin && (
                          <td className="py-3 px-3 font-bold text-zinc-700 dark:text-zinc-200">
                            ₹{comm.universityShareAmount.toLocaleString('en-IN')}
                          </td>
                        )}
                        <td className="py-3 px-3">
                          <div className="font-bold text-zinc-700 dark:text-zinc-200">
                            ₹{comm.partnerPShareAmount.toLocaleString('en-IN')}
                          </div>
                          {isAdmin && comm.partnerName && (
                            <div className="text-[10px] text-zinc-500 dark:text-zinc-400">{comm.partnerName}</div>
                          )}
                        </td>
                        {isAdmin && (
                          <td className="py-3 px-3 font-bold text-zinc-900 dark:text-zinc-50">
                            ₹{comm.vidyaMargMarginAmount.toLocaleString('en-IN')}
                          </td>
                        )}
                        <td className="py-3 px-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              isPaid
                                ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800'
                                : comm.status === 'APPROVED'
                                ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200'
                                : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100'
                            }`}
                          >
                            {comm.status}
                          </span>
                          {comm.payoutTransactionRef && (
                            <div className="text-[9px] font-mono text-zinc-500 dark:text-zinc-400 mt-0.5">
                              {comm.payoutTransactionRef}
                            </div>
                          )}
                        </td>
                        {isAdmin && (
                          <td className="py-3 px-3 text-right">
                            {!isPaid ? (
                              <button
                                onClick={() => handleUpdateStatus(comm.id, comm.status)}
                                className="px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-100 text-[11px] font-semibold border border-zinc-300 dark:border-zinc-700"
                              >
                                Advance →
                              </button>
                            ) : (
                              <span className="text-[10px] text-zinc-700 dark:text-zinc-200 font-semibold">Settled</span>
                            )}
                          </td>
                        )}
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* VIEW 2: COMMISSION RULES MASTER (ADMIN ONLY) */}
      {activeTab === 'rules' && isAdmin && (
        <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 shadow-xl space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
                <Sliders className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />
                <span>Configured University & Partner Commission Rules</span>
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Set custom percentages for every University + Course combination, or override rates per B2B partner (e.g. ABC 15%, XYZ 18%).
              </p>
            </div>

            <button
              onClick={() => setIsAddRuleOpen(true)}
              className="px-3.5 py-2 bg-zinc-900 hover:bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black font-bold text-xs rounded-xl flex items-center gap-1.5 self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              <span>+ Add Rule</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400 bg-zinc-50 dark:bg-black/60">
                  <th className="py-3 px-3 font-semibold">University & Course</th>
                  <th className="py-3 px-3 font-semibold">Applicable Partner</th>
                  <th className="py-3 px-3 font-semibold text-center">Univ Share %</th>
                  <th className="py-3 px-3 font-semibold text-center">Partner P-Share %</th>
                  <th className="py-3 px-3 font-semibold text-center">VM Margin %</th>
                  <th className="py-3 px-3 font-semibold">Effective Date</th>
                  <th className="py-3 px-3 font-semibold">Status</th>
                  <th className="py-3 px-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800 text-zinc-700 dark:text-zinc-200">
                {commissionRules.map((r) => (
                  <tr key={r.id} className="hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900/40">
                    <td className="py-3 px-3">
                      <div className="font-bold text-zinc-900 dark:text-zinc-50">{r.universityName}</div>
                      <div className="text-[11px] text-zinc-500 dark:text-zinc-400">{r.courseTitle}</div>
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`px-2 py-0.5 rounded-md font-semibold text-[10px] ${
                          r.partnerId === 'ALL' || !r.partnerId
                            ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200'
                            : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800'
                        }`}
                      >
                        {r.partnerName || 'All Partners (Default)'}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-center font-bold text-zinc-700 dark:text-zinc-200">
                      {r.universityShareValue}%
                    </td>
                    <td className="py-3 px-3 text-center font-bold text-zinc-700 dark:text-zinc-200">
                      {r.partnerPShareValue}%
                    </td>
                    <td className="py-3 px-3 text-center font-bold text-zinc-900 dark:text-zinc-50">
                      {r.vidyaMargMarginValue}%
                    </td>
                    <td className="py-3 px-3 text-zinc-500 dark:text-zinc-400">{r.effectiveDate}</td>
                    <td className="py-3 px-3">
                      <span className="px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 text-[10px] font-bold">
                        {r.status}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right">
                      <button
                        onClick={() => deleteCommissionRule(r.id)}
                        className="text-[11px] text-red-600 hover:text-red-600 underline"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal: Add Commission Rule */}
      {isAddRuleOpen && isAdmin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-50 dark:bg-black/80 backdrop-blur-sm animate-fadeIn">
          <form
            onSubmit={handleCreateRule}
            className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 w-full max-w-lg rounded-xl p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between pb-2 border-b border-zinc-200 dark:border-zinc-800">
              <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
                <Sliders className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />
                <span>Create Commission / P-Share Rule</span>
              </h3>
              <button
                type="button"
                onClick={() => setIsAddRuleOpen(false)}
                className="text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50"
              >
                ✕
              </button>
            </div>

            <div>
              <label className="text-xs text-zinc-700 dark:text-zinc-200 font-semibold">University</label>
              <select
                value={selectedUniId}
                onChange={(e) => setSelectedUniId(e.target.value)}
                className="w-full mt-1 bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-900 dark:text-zinc-50"
              >
                {universities.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs text-zinc-700 dark:text-zinc-200 font-semibold">Program / Course</label>
              <select
                value={selectedCourseId}
                onChange={(e) => setSelectedCourseId(e.target.value)}
                className="w-full mt-1 bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-900 dark:text-zinc-50"
              >
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title} ({c.universityName})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs text-zinc-700 dark:text-zinc-200 font-semibold">Partner Scope (Partner-Specific Override)</label>
              <select
                value={selectedPartnerId}
                onChange={(e) => setSelectedPartnerId(e.target.value)}
                className="w-full mt-1 bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-900 dark:text-zinc-50"
              >
                <option value="ALL">All B2B Partners (General Default)</option>
                {partners.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.businessName} ({p.id}) — Override Only
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-zinc-700 dark:text-zinc-200 font-semibold">Commission Basis</label>
                <select
                  value={commissionBasis}
                  onChange={(e) => setCommissionBasis(e.target.value as any)}
                  className="w-full mt-1 bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-900 dark:text-zinc-50"
                >
                  <option value="PERCENTAGE">Percentage (%)</option>
                  <option value="FIXED">Fixed Amount (₹)</option>
                  <option value="SLAB">Slab-Based Tier</option>
                </select>
              </div>

              <div>
                <label className="text-xs text-zinc-700 dark:text-zinc-200 font-semibold">Calculation Basis</label>
                <select
                  value={calculationBasis}
                  onChange={(e) => setCalculationBasis(e.target.value as any)}
                  className="w-full mt-1 bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-900 dark:text-zinc-50"
                >
                  <option value="Total Course Fee">Total Course Fee</option>
                  <option value="Tuition Fee">Tuition Fee Received</option>
                  <option value="Net Eligible Fee">Net Eligible Fee</option>
                  <option value="Fixed Amount">Fixed Amount</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-zinc-700 dark:text-zinc-200 font-semibold">Effective Start Date</label>
                <input
                  type="date"
                  value={effectiveStartDate}
                  onChange={(e) => setEffectiveStartDate(e.target.value)}
                  className="w-full mt-1 bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-900 dark:text-zinc-50"
                />
              </div>
              <div>
                <label className="text-xs text-zinc-700 dark:text-zinc-200 font-semibold">Eligibility Conditions</label>
                <input
                  type="text"
                  value={eligibilityConditions}
                  onChange={(e) => setEligibilityConditions(e.target.value)}
                  placeholder="e.g. 1st Sem Fee Paid"
                  className="w-full mt-1 bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-900 dark:text-zinc-50"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-zinc-700 dark:text-zinc-200 font-semibold">University Share (%)</label>
                <input
                  type="number"
                  required
                  min="0"
                  max="100"
                  value={uniSharePercent}
                  onChange={(e) => setUniSharePercent(e.target.value)}
                  className="w-full mt-1 bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-900 dark:text-zinc-50 font-mono"
                />
              </div>

              <div>
                <label className="text-xs text-zinc-700 dark:text-zinc-200 font-semibold">Partner P-Share (%)</label>
                <input
                  type="number"
                  required
                  min="0"
                  max="100"
                  value={partnerPSharePercent}
                  onChange={(e) => setPartnerPSharePercent(e.target.value)}
                  className="w-full mt-1 bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-900 dark:text-zinc-50 font-mono"
                />
              </div>
            </div>

            {/* Calculated Margin Preview */}
            <div className="p-3 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 flex items-center justify-between text-xs">
              <span className="text-zinc-500 dark:text-zinc-400">Vidya Marg Margin (Auto-Calculated):</span>
              <span className="font-bold text-zinc-700 dark:text-zinc-200 font-mono">
                {Math.max(0, (parseFloat(uniSharePercent) || 0) - (parseFloat(partnerPSharePercent) || 0))}%
              </span>
            </div>

            <div>
              <label className="text-xs text-zinc-700 dark:text-zinc-200 font-semibold">Notes / Agreement Details</label>
              <input
                type="text"
                placeholder="e.g. Autumn 2026 Volume agreement tier"
                value={ruleNotes}
                onChange={(e) => setRuleNotes(e.target.value)}
                className="w-full mt-1 bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-900 dark:text-zinc-50"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-zinc-200 dark:border-zinc-800">
              <button
                type="button"
                onClick={() => setIsAddRuleOpen(false)}
                className="px-4 py-2 text-xs text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-zinc-900 hover:bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black font-bold text-xs rounded-xl"
              >
                Save Commission Rule
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
