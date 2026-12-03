'use client'

import React from 'react';
import { useCRM } from '../../context/CRMContext';
import {
  Users,
  FileCheck,
  GraduationCap,
  Coins,
  PlusCircle,
  Clock,
  ShieldCheck,
  CheckCircle,
  FileText,
  AlertCircle,
  ExternalLink,
  MessageCircle,
} from 'lucide-react';

export const PartnerDashboard: React.FC = () => {
  const {
    currentUser,
    filteredLeadsForUser,
    filteredCommissionsForUser,
    setIsSubmitLeadModalOpen,
    setSelectedLeadId,
    setActiveView,
  } = useCRM();

  const partnerLeads = filteredLeadsForUser;
  const partnerCommissions = filteredCommissionsForUser;

  const totalStudents = partnerLeads.length;
  const applications = partnerLeads.filter(
    (l) => l.applicationId || l.stage.includes('APPLICATION') || l.stage.includes('DOCUMENT') || l.stage.includes('FEE') || l.stage === 'ADMISSION_CONFIRMED'
  ).length;
  const admissions = partnerLeads.filter((l) => l.stage === 'ADMISSION_CONFIRMED').length;
  const pending = totalStudents - admissions;

  // Calculate commissions
  const totalEarned = partnerCommissions.reduce((acc, curr) => acc + curr.partnerPShareAmount, 0);
  const paidCommission = partnerCommissions
    .filter((c) => c.status === 'PAID')
    .reduce((acc, curr) => acc + curr.partnerPShareAmount, 0);
  const pendingCommission = totalEarned - paidCommission;

  return (
    <div className="space-y-3.5 pb-8">
      {/* Partner Header Banner - Compact */}
      <div className="bg-white dark:bg-zinc-950 p-3.5 sm:p-4 rounded-lg border border-zinc-200 dark:border-zinc-800 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] px-2 py-0.2 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 font-bold border border-zinc-200 dark:border-zinc-800">
              Authorized B2B Partner Portal
            </span>
            <span className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
              Partner Code: <strong className="text-zinc-700 dark:text-zinc-200">{currentUser.partnerId || 'VM01P'}</strong>
            </span>
          </div>
          <h1 className="text-lg sm:text-xl font-extrabold text-zinc-900 dark:text-zinc-50 tracking-tight mt-1 uppercase">
            WELCOME, {currentUser.partnerBusinessName || 'ABC EDUCATION CONSULTANCY'}
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Submit student admissions directly into Vidya Marg central CRM and track transparent P-Share payouts.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsSubmitLeadModalOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-[var(--vm-surface)] hover:from-zinc-800 hover:to-zinc-700 text-white font-extrabold text-xs shadow-md shadow-zinc-200 dark:shadow-black/40 transition-all flex items-center gap-1.5 active:scale-95"
          >
            <PlusCircle className="w-4 h-4" />
            <span>+ Submit New Lead</span>
          </button>
        </div>
      </div>

      {/* Top 4 KPI Metrics - Compact */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 shadow-sm">
          <div className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">Total Students</div>
          <div className="text-2xl font-extrabold text-zinc-900 dark:text-zinc-50 mt-1">{totalStudents}</div>
          <div className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-0.5">Referred candidates</div>
        </div>

        <div className="p-3.5 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 shadow-sm">
          <div className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">Applications</div>
          <div className="text-2xl font-extrabold text-zinc-600 dark:text-zinc-300 mt-1">{applications}</div>
          <div className="text-[10px] text-zinc-600 dark:text-zinc-300/80 mt-0.5">In progress</div>
        </div>

        <div className="p-3.5 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 shadow-sm">
          <div className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">Admissions Confirmed</div>
          <div className="text-2xl font-extrabold text-zinc-700 dark:text-zinc-200 mt-1">{admissions}</div>
          <div className="text-[10px] text-zinc-700 dark:text-zinc-200/80 mt-0.5">Seats verified 🎉</div>
        </div>

        <div className="p-3.5 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 shadow-sm">
          <div className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">Pending Leads</div>
          <div className="text-2xl font-extrabold text-zinc-700 dark:text-zinc-200 mt-1">{pending}</div>
          <div className="text-[10px] text-zinc-700 dark:text-zinc-200/80 mt-0.5">In counselling/docs</div>
        </div>
      </div>

      {/* Commission & P-Share Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-5 rounded-lg bg-[var(--vm-surface)] border border-zinc-200 dark:border-zinc-800 shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-200">Commission Earned</span>
            <Coins className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />
          </div>
          <div className="text-2xl font-black text-zinc-700 dark:text-zinc-200 mt-2">
            ₹{totalEarned.toLocaleString('en-IN')}
          </div>
          <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">Based on contracted P-Share agreement</div>
        </div>

        <div className="p-5 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-200">Commission Paid</span>
            <CheckCircle className="w-4 h-4 text-zinc-600 dark:text-zinc-300" />
          </div>
          <div className="text-2xl font-black text-zinc-600 dark:text-zinc-300 mt-2">
            ₹{paidCommission.toLocaleString('en-IN')}
          </div>
          <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">Settled to bank account</div>
        </div>

        <div className="p-5 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-200">Commission Pending</span>
            <Clock className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />
          </div>
          <div className="text-2xl font-black text-zinc-700 dark:text-zinc-200 mt-2">
            ₹{pendingCommission.toLocaleString('en-IN')}
          </div>
          <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">Scheduled for next disbursement cycle</div>
        </div>
      </div>

      {/* Partner's Referred Students Table */}
      <div className="p-6 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-50 tracking-tight">
              My Referred Students
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Only your students are displayed here. Full privacy and tenant isolation preserved.
            </p>
          </div>

          <button
            onClick={() => setIsSubmitLeadModalOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-700 text-white font-bold text-xs flex items-center gap-1.5 self-start sm:self-auto"
          >
            <PlusCircle className="w-4 h-4" />
            <span>+ Submit Student Lead</span>
          </button>
        </div>

        {partnerLeads.length === 0 ? (
          <div className="p-12 text-center text-zinc-500 dark:text-zinc-400 space-y-3 bg-zinc-50 dark:bg-black/60 rounded-lg border border-zinc-200 dark:border-zinc-800">
            <div className="text-sm">No students submitted yet.</div>
            <button
              onClick={() => setIsSubmitLeadModalOpen(true)}
              className="px-4 py-2 rounded-xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black font-bold text-xs"
            >
              Submit Your First Student Lead
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400">
                  <th className="pb-3 font-semibold">Student ID</th>
                  <th className="pb-3 font-semibold">Student Name</th>
                  <th className="pb-3 font-semibold">Partner Code</th>
                  <th className="pb-3 font-semibold">Course & University</th>
                  <th className="pb-3 font-semibold">Stage</th>
                  <th className="pb-3 font-semibold">Assigned Counsellor</th>
                  <th className="pb-3 font-semibold text-right">Your P-Share</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800 text-zinc-700 dark:text-zinc-200">
                {partnerLeads.map((student) => {
                  const isConfirmed = student.stage === 'ADMISSION_CONFIRMED';
                  return (
                    <tr
                      key={student.id}
                      onClick={() => setSelectedLeadId(student.id)}
                      className="hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 cursor-pointer transition-colors"
                    >
                      <td className="py-3">
                        <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 border border-zinc-200 dark:border-zinc-800">
                          {student.studentId}
                        </span>
                      </td>
                      <td className="py-3 font-bold text-zinc-900 dark:text-zinc-50">
                        <div>{student.studentName}</div>
                        <div className="text-[11px] text-zinc-500 dark:text-zinc-400 flex items-center gap-2 mt-0.5">
                          <span>+91 {student.phone}</span>
                          <a
                            href={`https://wa.me/91${student.whatsapp || student.phone}?text=${encodeURIComponent(`Hello ${student.studentName}, I am connecting with you regarding your application.`)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="px-2 py-0.5 rounded bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:text-black dark:hover:bg-white font-bold text-[10px] inline-flex items-center gap-1 shrink-0"
                            title="Chat on WhatsApp"
                          >
                            <MessageCircle className="w-3 h-3 fill-current" />
                            <span>WhatsApp</span>
                          </a>
                        </div>
                      </td>
                      <td className="py-3">
                        <span className="font-mono text-xs font-bold text-zinc-700 dark:text-zinc-200 bg-zinc-100 dark:bg-zinc-900 px-2 py-0.5 rounded border border-zinc-200 dark:border-zinc-800">
                          {student.partnerId || currentUser.partnerId}
                        </span>
                      </td>
                      <td className="py-3">
                        <div className="text-zinc-800 dark:text-zinc-100">{student.interestedCourse}</div>
                        <div className="text-[10px] text-zinc-500 dark:text-zinc-400">{student.preferredUniversity}</div>
                      </td>
                      <td className="py-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            isConfirmed
                              ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800'
                              : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200'
                          }`}
                        >
                          {student.stage.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td className="py-3 text-zinc-700 dark:text-zinc-200">
                        <span className="text-[11px] bg-zinc-100 dark:bg-zinc-900 px-2 py-0.5 rounded-md text-zinc-700 dark:text-zinc-200">
                          {student.assignedCounsellorName} (Vidya Marg)
                        </span>
                      </td>
                      <td className="py-3 text-right font-bold text-zinc-700 dark:text-zinc-200">
                        {isConfirmed ? (
                          '₹12,000 (Eligible)'
                        ) : (
                          <span className="text-zinc-500 dark:text-zinc-400 font-normal">₹12,000 (On Adm)</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
