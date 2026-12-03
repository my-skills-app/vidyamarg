'use client'

import React, { useState, useRef, useCallback } from 'react';
import { useCRM } from '../../context/CRMContext';
import { LeadStage, Lead } from '../../types/crm';
import { DateRangeFilter } from '../common/DateRangeFilter';
import {
  Flame,
  Clock,
  Phone,
  MessageCircle,
  Filter,
  Search,
  Sparkles,
  GraduationCap,
  ChevronRight,
  ChevronLeft,
  ExternalLink,
} from 'lucide-react';
import { StudentIdBadge } from '../common/StudentIdBadge';

const KANBAN_STAGES: { id: LeadStage; title: string; color: string; dotColor: string }[] = [
  { id: 'NEW', title: 'New Leads', color: 'border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-black', dotColor: 'bg-blue-400' },
  { id: 'CONTACTED', title: 'Contacted', color: 'border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-black', dotColor: 'bg-zinc-100 dark:bg-zinc-900' },
  { id: 'QUALIFIED', title: 'Qualified', color: 'border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-black', dotColor: 'bg-zinc-100 dark:bg-zinc-900' },
  { id: 'INTERESTED', title: 'Interested', color: 'border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900', dotColor: 'bg-zinc-100 dark:bg-zinc-900' },
  { id: 'COUNSELLING', title: 'Counselling', color: 'border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-black', dotColor: 'bg-zinc-900 dark:bg-zinc-100' },
  { id: 'APPLICATION_STARTED', title: 'Application', color: 'border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900', dotColor: 'bg-zinc-100 dark:bg-zinc-900' },
  { id: 'DOCUMENTS_PENDING', title: 'Docs Pending', color: 'border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-black', dotColor: 'bg-zinc-100 dark:bg-zinc-900' },
  { id: 'DOCUMENT_VERIFICATION', title: 'Doc Verification', color: 'border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-black', dotColor: 'bg-zinc-100 dark:bg-zinc-900' },
  { id: 'FEE_PENDING', title: 'Fee Pending', color: 'border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900', dotColor: 'bg-zinc-100 dark:bg-zinc-900' },
  { id: 'FEE_PAID', title: 'Fee Paid', color: 'border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900/10', dotColor: 'bg-zinc-700' },
  { id: 'ADMISSION_CONFIRMED', title: 'Admission Confirmed', color: 'border-zinc-300 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-900/20', dotColor: 'bg-zinc-100 dark:bg-zinc-900' },
];

export const KanbanBoard: React.FC = () => {
  const { filteredLeadsForUser, moveLeadStage, setSelectedLeadId, currentUser, openWhatsAppWebModal } = useCRM();
  const [draggedLeadId, setDraggedLeadId] = useState<string | null>(null);
  const [filterQuery, setFilterQuery] = useState('');
  const [selectedUniversityFilter, setSelectedUniversityFilter] = useState('ALL');
  const [activeMobileStage, setActiveMobileStage] = useState<string>('ALL');
  const [dateFilteredLeads, setDateFilteredLeads] = useState(filteredLeadsForUser);
  const handleDateFilter = useCallback((leads: typeof filteredLeadsForUser) => setDateFilteredLeads(leads), []);

  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const scrollLeft = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({ left: -320, behavior: 'smooth' });
    }
  };

  const scrollRight = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({ left: 320, behavior: 'smooth' });
    }
  };

  const handleDragStart = (e: React.DragEvent, leadId: string) => {
    e.dataTransfer.setData('text/plain', leadId);
    setDraggedLeadId(leadId);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, targetStage: LeadStage) => {
    e.preventDefault();
    const leadId = e.dataTransfer.getData('text/plain') || draggedLeadId;
    if (leadId) {
      moveLeadStage(leadId, targetStage);
    }
    setDraggedLeadId(null);
  };

  const filteredLeads = dateFilteredLeads.filter((lead) => {
    const q = filterQuery.toLowerCase();
    const matchesQuery =
      lead.studentName.toLowerCase().includes(q) ||
      lead.phone.includes(q) ||
      lead.studentId.toLowerCase().includes(q) ||
      lead.interestedCourse.toLowerCase().includes(q);
    const matchesUniv =
      selectedUniversityFilter === 'ALL' || lead.preferredUniversity.includes(selectedUniversityFilter);
    return matchesQuery && matchesUniv;
  });

  const displayedStages =
    activeMobileStage === 'ALL'
      ? KANBAN_STAGES
      : KANBAN_STAGES.filter((s) => s.id === activeMobileStage);

  return (
    <div className="space-y-4 pb-12 flex flex-col min-h-[840px] lg:min-h-[900px] h-[calc(100vh-4.5rem)]">
      {/* Date Range Filter */}
      <DateRangeFilter leads={filteredLeadsForUser} onFilterChange={handleDateFilter} label="Date Range" />

      {/* Top Header & Filter Controls */}
      <div className="shrink-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-zinc-950 p-3.5 sm:p-4 rounded-lg border border-zinc-200 dark:border-zinc-800">
        <div>
          <h1 className="text-base sm:text-lg font-extrabold text-zinc-900 dark:text-zinc-50 tracking-tight flex items-center gap-2">
            <span>Sales Admission Pipeline</span>
            <span className="text-[10px] sm:text-[11px] px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 font-semibold border border-zinc-200 dark:border-zinc-800">
              Live Funnel
            </span>
          </h1>
          <p className="text-[11px] sm:text-xs text-zinc-500 dark:text-zinc-400">
            Drag cards or use instant stage selector to advance students through the admissions funnel.
          </p>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="relative flex-1 sm:flex-none">
            <Search className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search student, phone, ID..."
              value={filterQuery}
              onChange={(e) => setFilterQuery(e.target.value)}
              className="w-full sm:w-48 md:w-56 pl-8 pr-3 py-1.5 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-zinc-50 placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:border-blue-500/50"
            />
          </div>

          <select
            value={selectedUniversityFilter}
            onChange={(e) => setSelectedUniversityFilter(e.target.value)}
            className="px-2.5 py-1.5 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-700 dark:text-zinc-200 focus:outline-none focus:border-blue-500/50"
          >
            <option value="ALL">All Universities</option>
            <option value="Amity">Amity Online</option>
            <option value="Chandigarh">Chandigarh Univ (CU)</option>
            <option value="Manipal">Manipal Online</option>
            <option value="LPU">LPU Online</option>
            <option value="Patil">DY Patil</option>
          </select>

          {/* Quick Scroll Nav Buttons for tablet and desktop */}
          <div className="hidden sm:flex items-center gap-1 bg-zinc-50 dark:bg-black p-1 rounded-xl border border-zinc-200 dark:border-zinc-800">
            <button
              onClick={scrollLeft}
              className="p-1 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 transition-colors"
              title="Scroll Columns Left"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={scrollRight}
              className="p-1 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 transition-colors"
              title="Scroll Columns Right"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile & Tablet Stage Selector Tabs (Makes Funnel easily navigable on phones and tabs) */}
      <div className="shrink-0 flex items-center gap-1.5 overflow-x-auto pb-1.5 scrollbar-none text-xs">
        <button
          onClick={() => setActiveMobileStage('ALL')}
          className={`px-3 py-1.5 rounded-xl whitespace-nowrap font-bold text-xs transition-all ${
            activeMobileStage === 'ALL'
              ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black shadow-md shadow-zinc-200 dark:shadow-black/40'
              : 'bg-white dark:bg-zinc-950 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 border border-zinc-200 dark:border-zinc-800'
          }`}
        >
          All Stages ({filteredLeads.length})
        </button>
        {KANBAN_STAGES.map((s) => {
          const count = filteredLeads.filter((l) => l.stage === s.id).length;
          const isSelected = activeMobileStage === s.id;
          return (
            <button
              key={s.id}
              onClick={() => setActiveMobileStage(s.id)}
              className={`px-2.5 py-1.5 rounded-xl whitespace-nowrap text-xs font-semibold flex items-center gap-1.5 transition-all ${
                isSelected
                  ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 border border-zinc-200 dark:border-zinc-800 shadow-sm'
                  : 'bg-white dark:bg-zinc-950 text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-100 dark:text-zinc-100 border border-zinc-200 dark:border-zinc-800'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${s.dotColor}`}></span>
              <span>{s.title}</span>
              <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-zinc-50 dark:bg-black text-zinc-700 dark:text-zinc-200 font-mono">
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Horizontally Scrollable Kanban Columns */}
      <div
        ref={scrollContainerRef}
        className="flex-1 overflow-x-auto overflow-y-hidden flex gap-3 pb-3 touch-pan-x"
      >
        {displayedStages.map((col) => {
          const stageLeads = filteredLeads.filter((l) => l.stage === col.id);
          const totalVal = stageLeads.reduce((acc, curr) => acc + (curr.totalFee || 175000), 0);

          return (
            <div
              key={col.id}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, col.id)}
              className="w-[85vw] xs:w-76 sm:w-80 md:w-84 shrink-0 flex flex-col rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 transition-colors min-h-[680px] sm:min-h-[750px] shadow-lg"
            >
              {/* Column Header */}
              <div className="p-2.5 sm:p-3 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className={`w-2.5 h-2.5 rounded-full ${col.dotColor}`}></span>
                  <span className="font-bold text-xs sm:text-sm text-zinc-800 dark:text-zinc-100 tracking-tight">
                    {col.title}
                  </span>
                  <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 font-bold border border-zinc-300 dark:border-zinc-700">
                    {stageLeads.length}
                  </span>
                </div>
                {totalVal > 0 && (
                  <span className="text-[10px] text-zinc-500 dark:text-zinc-400 font-mono">
                    ₹{(totalVal / 100000).toFixed(1)}L
                  </span>
                )}
              </div>

              {/* Cards List in Stage - Vertically Expanded */}
              <div className="flex-1 p-2 sm:p-2.5 space-y-2.5 overflow-y-auto min-h-[580px] sm:min-h-[660px] max-h-[calc(100vh-10rem)]">
                {stageLeads.length === 0 ? (
                  <div className="h-48 sm:h-64 flex items-center justify-center border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-lg p-4 text-center">
                    <span className="text-[11px] text-zinc-500 dark:text-zinc-400 font-medium">
                      Drop students into {col.title}
                    </span>
                  </div>
                ) : (
                  stageLeads.map((lead) => {
                    const waLink = `https://wa.me/91${lead.whatsapp || lead.phone}?text=${encodeURIComponent(
                      `Hello ${lead.studentName}, I am connecting with you from Vidya Marg regarding your application for ${lead.interestedCourse}.`
                    )}`;

                    return (
                      <div
                        key={lead.id}
                        draggable
                        onDragStart={(e) => handleDragStart(e, lead.id)}
                        onClick={() => setSelectedLeadId(lead.id)}
                        className="p-2.5 sm:p-3 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 hover:border-zinc-200 dark:border-zinc-800 shadow-sm hover:shadow-md cursor-grab active:cursor-grabbing transition-all space-y-1.5 group"
                      >
                        {/* Top Row: Student Name + Single Clean ID + Score Tag */}
                        <div className="flex items-start justify-between gap-1.5">
                          <div className="space-y-0.5">
                            <div className="font-bold text-xs sm:text-sm text-zinc-900 dark:text-zinc-50 group-hover:text-zinc-800 dark:hover:text-zinc-100 dark:text-zinc-100 transition-colors">
                              {lead.studentName}
                            </div>
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <StudentIdBadge studentId={lead.studentId} size="xs" showBreakdown={true} copyable={true} />
                            </div>
                          </div>

                          <span
                            className={`text-[9px] font-bold px-1.5 py-0.5 rounded shrink-0 ${
                              lead.scoreCategory === '🔥 HOT'
                                ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 border border-zinc-200 dark:border-zinc-800'
                                : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400'
                            }`}
                          >
                            {lead.scoreCategory} ({lead.leadScore})
                          </span>
                        </div>

                        {/* Student Number & 1-Click WhatsApp Chat Button */}
                        <div className="flex items-center justify-between gap-2 pt-1 border-t border-zinc-200 dark:border-zinc-800">
                          <div className="flex items-center gap-1 text-xs text-zinc-700 dark:text-zinc-200 font-medium">
                            <Phone className="w-3.5 h-3.5 text-zinc-600 dark:text-zinc-300 shrink-0" />
                            <a
                              href={`tel:${lead.phone}`}
                              onClick={(e) => e.stopPropagation()}
                              className="hover:underline hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50"
                            >
                              +91 {lead.phone}
                            </a>
                          </div>

                          {/* 1-Click WhatsApp Web / Business Chat Button */}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              openWhatsAppWebModal(lead.id);
                            }}
                            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:text-black dark:hover:bg-white font-bold text-[11px] shadow-sm transition-all active:scale-95 shrink-0"
                            title="Chat on WhatsApp Web / Business (Non-API)"
                          >
                            <MessageCircle className="w-3.5 h-3.5 fill-current" />
                            <span>WhatsApp</span>
                          </button>
                        </div>

                        {/* Course & University */}
                        <div className="space-y-0.5 text-xs">
                          <div className="font-semibold text-zinc-800 dark:text-zinc-100 truncate">
                            {lead.interestedCourse}
                          </div>
                          <div className="text-zinc-500 dark:text-zinc-400 text-[11px] truncate flex items-center gap-1">
                            <GraduationCap className="w-3 h-3 text-zinc-500 dark:text-zinc-400 shrink-0" />
                            <span className="truncate">{lead.preferredUniversity}</span>
                          </div>
                        </div>

                        {/* Fee & Source */}
                        <div className="flex items-center justify-between text-[11px] pt-1 border-t border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400">
                          <span className="font-bold text-zinc-900 dark:text-zinc-50 font-mono">
                            ₹{(lead.totalFee || 0).toLocaleString('en-IN')}
                          </span>
                          <span className="text-[10px] px-1.5 py-0.2 rounded bg-zinc-100 dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400">
                            {lead.source}
                          </span>
                        </div>

                        {/* Follow-up info & Stage Dropdown */}
                        <div className="flex items-center justify-between text-[10px] text-zinc-500 dark:text-zinc-400 pt-0.5">
                          <div className="flex items-center gap-1 truncate text-zinc-600 dark:text-zinc-300">
                            <Clock className="w-3 h-3 shrink-0" />
                            <span className="truncate">
                              {lead.nextFollowUpDate
                                ? `${lead.nextFollowUpDate}`
                                : 'No follow-up'}
                            </span>
                          </div>

                          {/* Quick mover dropdown */}
                          <select
                            value={lead.stage}
                            onClick={(e) => e.stopPropagation()}
                            onChange={(e) => {
                              e.stopPropagation();
                              moveLeadStage(lead.id, e.target.value as LeadStage);
                            }}
                            className="bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-[9px] text-zinc-700 dark:text-zinc-200 rounded px-1.5 py-0.5 focus:outline-none"
                          >
                            {KANBAN_STAGES.map((s) => (
                              <option key={s.id} value={s.id}>
                                → {s.title}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
