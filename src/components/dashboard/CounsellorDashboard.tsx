'use client'

import React, { useState } from 'react';
import { useCRM } from '../../context/CRMContext';
import {
  PhoneCall,
  MessageSquare,
  Clock,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Flame,
  Award,
  Filter,
  FileCheck2,
} from 'lucide-react';
import { Lead } from '../../types/crm';
import { StudentIdBadge } from '../common/StudentIdBadge';

export const CounsellorDashboard: React.FC = () => {
  const {
    currentUser,
    filteredLeadsForUser,
    setSelectedLeadId,
    setActiveView,
    sendWhatsAppMessage,
    addCallLog,
    openWhatsAppWebModal,
  } = useCRM();

  const [activeFilter, setActiveFilter] = useState<'TODAY' | 'OVERDUE' | 'ALL'>('TODAY');

  const myLeads = filteredLeadsForUser;
  const confirmedAdmissions = myLeads.filter((l) => l.stage === 'ADMISSION_CONFIRMED');

  // Follow-up categorization
  const todayDateStr = new Date().toISOString().split('T')[0];
  const todayTasks = myLeads.filter((l) => l.nextFollowUpDate === todayDateStr);
  const overdueTasks = myLeads.filter(
    (l) => l.nextFollowUpDate && l.nextFollowUpDate < todayDateStr && l.stage !== 'ADMISSION_CONFIRMED'
  );

  const displayedLeads =
    activeFilter === 'TODAY'
      ? todayTasks
      : activeFilter === 'OVERDUE'
      ? overdueTasks
      : myLeads;

  return (
    <div className="space-y-6 pb-12">
      {/* Counsellor Welcome Banner */}
      <div className="bg-[var(--vm-surface)] p-6 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 font-semibold">
              Counsellor Workstation
            </span>
            <span className="text-xs text-zinc-500 dark:text-zinc-400">
              Assigned Courses:{' '}
              {currentUser.assignedCourseTypes?.join(', ') || 'Online MBA & Executive Programs'}
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-zinc-900 dark:text-zinc-50 tracking-tight mt-1">
            Welcome back, {currentUser.name}! 👋
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
            You have <strong className="text-zinc-700 dark:text-zinc-200">{todayTasks.length} callbacks</strong> scheduled today and{' '}
            <strong className="text-red-600">{overdueTasks.length} pending follow-ups</strong>.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            onClick={() => setActiveView('inbox')}
            className="px-4 py-2.5 rounded-xl bg-[var(--vm-surface)] hover:from-zinc-800 hover:to-zinc-700 text-zinc-900 dark:text-zinc-50 font-bold text-xs shadow-lg shadow-zinc-200 dark:shadow-black/40 transition-all flex items-center gap-2 active:scale-95"
          >
            <MessageSquare className="w-4 h-4 fill-current" />
            <span>Unified WhatsApp Inbox</span>
          </button>

          <button
            onClick={() => setActiveView('kanban')}
            className="px-4 py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-100 border border-zinc-300 dark:border-zinc-700 font-bold text-xs transition-all flex items-center gap-1.5"
          >
            <span>My Sales Pipeline</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Target & KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 shadow-md">
          <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">My Assigned Active Leads</div>
          <div className="text-3xl font-extrabold text-zinc-900 dark:text-zinc-50 mt-1">{myLeads.length}</div>
          <div className="text-xs text-zinc-600 dark:text-zinc-300 mt-2 font-medium">100% data isolation</div>
        </div>

        <div className="p-5 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 shadow-md">
          <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Today&apos;s Follow-ups Due</div>
          <div className="text-3xl font-extrabold text-zinc-700 dark:text-zinc-200 mt-1">{todayTasks.length}</div>
          <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-2">Next slot at 01:30 PM</div>
        </div>

        <div className="p-5 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 shadow-md">
          <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Monthly Admissions Done</div>
          <div className="text-3xl font-extrabold text-zinc-700 dark:text-zinc-200 mt-1">
            {confirmedAdmissions.length} <span className="text-sm text-zinc-500 dark:text-zinc-400">/ 5 Target</span>
          </div>
          <div className="w-full bg-zinc-100 dark:bg-zinc-900 h-1.5 rounded-full mt-2 overflow-hidden">
            <div
              className="bg-zinc-900 h-full rounded-full"
              style={{ width: `${Math.min(100, (confirmedAdmissions.length / 5) * 100)}%` }}
            ></div>
          </div>
        </div>

        <div className="p-5 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 shadow-md">
          <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Commission Generated</div>
          <div className="text-3xl font-extrabold text-zinc-600 dark:text-zinc-300 mt-1">
            ₹
            {confirmedAdmissions
              .reduce((acc, curr) => acc + (curr.expectedCommission || 20000), 0)
              .toLocaleString('en-IN')}
          </div>
          <div className="text-xs text-zinc-600 dark:text-zinc-300 mt-2 font-medium">Incentive Tier 1</div>
        </div>
      </div>

      {/* Calling Queue & Action Center */}
      <div className="p-6 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-50 tracking-tight flex items-center gap-2">
              <PhoneCall className="w-5 h-5 text-zinc-600 dark:text-zinc-300" />
              <span>Today&apos;s Calling & Follow-up Queue</span>
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Prioritized by scheduled follow-up time and hot lead score
            </p>
          </div>

          <div className="flex items-center gap-2 bg-zinc-50 dark:bg-black p-1 rounded-xl border border-zinc-200 dark:border-zinc-800">
            <button
              onClick={() => setActiveFilter('TODAY')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeFilter === 'TODAY'
                  ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50'
                  : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50'
              }`}
            >
              Today ({todayTasks.length})
            </button>
            <button
              onClick={() => setActiveFilter('OVERDUE')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeFilter === 'OVERDUE'
                  ? 'bg-red-500 text-zinc-900 dark:text-zinc-50'
                  : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50'
              }`}
            >
              Overdue ({overdueTasks.length})
            </button>
            <button
              onClick={() => setActiveFilter('ALL')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeFilter === 'ALL'
                  ? 'bg-zinc-200 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50'
                  : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50'
              }`}
            >
              All My Leads ({myLeads.length})
            </button>
          </div>
        </div>

        {displayedLeads.length === 0 ? (
          <div className="p-8 text-center text-zinc-500 dark:text-zinc-400 text-sm bg-zinc-50 dark:bg-black/50 rounded-lg border border-zinc-200 dark:border-zinc-800">
            No leads currently in this queue filter. Excellent job!
          </div>
        ) : (
          <div className="space-y-3">
            {displayedLeads.map((lead) => (
              <div
                key={lead.id}
                className="p-4 rounded-lg bg-zinc-50 dark:bg-black/70 border border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:border-zinc-700 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div
                  onClick={() => setSelectedLeadId(lead.id)}
                  className="cursor-pointer flex-1 space-y-1"
                >
                  <div className="flex items-center gap-2 flex-wrap">
                    <StudentIdBadge studentId={lead.studentId} size="xs" showBreakdown={false} copyable={true} />
                    <span className="font-bold text-zinc-900 dark:text-zinc-50 text-sm hover:text-zinc-700 dark:text-zinc-200">
                      {lead.studentName}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100">
                      {lead.scoreCategory} ({lead.leadScore})
                    </span>
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200">
                      {lead.stage.replace(/_/g, ' ')}
                    </span>
                  </div>

                  <div className="text-xs text-zinc-500 dark:text-zinc-400 flex items-center gap-3 flex-wrap">
                    <span>
                      🏛️ <strong>{lead.preferredUniversity}</strong>
                    </span>
                    <span>•</span>
                    <span>🎓 {lead.interestedCourse}</span>
                    <span>•</span>
                    <span>📍 {lead.city}, {lead.state}</span>
                  </div>

                  {lead.notes.length > 0 && (
                    <div className="text-xs text-zinc-500 dark:text-zinc-400 bg-white dark:bg-zinc-950 p-2 rounded-lg border border-zinc-200 dark:border-zinc-800 line-clamp-1">
                      💡 {lead.notes[0]}
                    </div>
                  )}
                </div>

                {/* Quick Action Buttons */}
                <div className="flex items-center gap-2 shrink-0">
                  <a
                    href={`tel:${lead.phone}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      addCallLog(lead.id, {
                        durationSeconds: 180,
                        outcome: 'Answered - Interested',
                        notes: 'Quick call made directly from Counsellor Queue.',
                      });
                    }}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800 text-xs font-semibold transition-colors"
                  >
                    <PhoneCall className="w-3.5 h-3.5" />
                    <span>Call {lead.phone}</span>
                  </a>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      openWhatsAppWebModal(lead.id);
                    }}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-900/15 hover:bg-zinc-800/25 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800 text-xs font-semibold transition-colors active:scale-95"
                    title="Open WhatsApp Web & Business Fast Chat Desk"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>WhatsApp Web</span>
                  </button>

                  <button
                    onClick={() => setSelectedLeadId(lead.id)}
                    className="px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-100 text-xs font-medium transition-colors"
                  >
                    Open 360° Profile
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
