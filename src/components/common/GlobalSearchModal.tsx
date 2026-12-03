'use client'

import React, { useState, useEffect, useRef } from 'react';
import { useCRM } from '../../context/CRMContext';
import {
  Search,
  X,
  User,
  GraduationCap,
  Briefcase,
  ChevronRight,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';
import { StudentIdBadge } from './StudentIdBadge';

export const GlobalSearchModal: React.FC = () => {
  const {
    isSearchModalOpen,
    setIsSearchModalOpen,
    leads,
    universities,
    partners,
    setSelectedLeadId,
    setActiveView,
    currentUser,
  } = useCRM();

  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const isAdmin = currentUser.role === 'SUPER_ADMIN' || currentUser.role === 'ADMIN';
  const isCounsellor = currentUser.role === 'COUNSELLOR';
  const isPartner = currentUser.role === 'B2B_PARTNER';

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchModalOpen(true);
      }
      if (e.key === 'Escape' && isSearchModalOpen) {
        setIsSearchModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSearchModalOpen, setIsSearchModalOpen]);

  useEffect(() => {
    if (isSearchModalOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setQuery('');
    }
  }, [isSearchModalOpen]);

  if (!isSearchModalOpen) return null;

  const trimmed = query.trim().toLowerCase();

  // =========================================================================
  // STRICT DATA ISOLATION SEARCH:
  // If currentUser is a B2B Partner:
  // 1. Can ONLY search their own students (`partnerId === currentUser.partnerId`).
  // 2. Cannot search or discover other partners' students.
  // 3. Cannot see other partner companies or internal university commissions.
  // =========================================================================
  const searchableLeads = leads.filter((lead) => {
    if (isAdmin) return true;
    if (isCounsellor) return lead.assignedCounsellorId === currentUser.id;
    if (isPartner) return lead.partnerId === currentUser.partnerId;
    return false;
  });

  const matchedLeads = trimmed
    ? searchableLeads.filter(
        (l) =>
          l.studentName.toLowerCase().includes(trimmed) ||
          l.phone.includes(trimmed) ||
          l.email.toLowerCase().includes(trimmed) ||
          l.id.toLowerCase().includes(trimmed) ||
          l.studentId.toLowerCase().includes(trimmed) ||
          (l.applicationId && l.applicationId.toLowerCase().includes(trimmed)) ||
          l.interestedCourse.toLowerCase().includes(trimmed) ||
          l.preferredUniversity.toLowerCase().includes(trimmed)
      )
    : [];

  const matchedUniversities = trimmed && !isPartner
    ? universities.filter(
        (u) =>
          u.name.toLowerCase().includes(trimmed) ||
          u.shortName.toLowerCase().includes(trimmed) ||
          u.code.toLowerCase().includes(trimmed) ||
          u.location.toLowerCase().includes(trimmed)
      )
    : [];

  const matchedPartners = trimmed && isAdmin
    ? partners.filter(
        (p) =>
          p.businessName.toLowerCase().includes(trimmed) ||
          p.partnerName.toLowerCase().includes(trimmed) ||
          p.id.toLowerCase().includes(trimmed) ||
          p.phone.includes(trimmed) ||
          p.district.toLowerCase().includes(trimmed)
      )
    : [];

  return (
    <div
      onClick={() => setIsSearchModalOpen(false)}
      className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-zinc-50 dark:bg-black/80 backdrop-blur-sm animate-fadeIn"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 w-full max-w-2xl rounded-xl shadow-2xl overflow-hidden text-zinc-900 dark:text-zinc-50 flex flex-col"
      >
        {/* Search Bar Input */}
        <div className="p-4 bg-zinc-50 dark:bg-black border-b border-zinc-200 dark:border-zinc-800 flex items-center gap-3">
          <Search className="w-5 h-5 text-zinc-700 dark:text-zinc-200 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            placeholder={
              isPartner
                ? `Search your students (e.g. Rahul, phone, VM01P260001)...`
                : 'Search student, phone (9905086662), Student ID (VM01P260001 / VM01C260001)...'
            }
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex-1 bg-transparent text-sm text-zinc-900 dark:text-zinc-50 placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="p-1 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 text-xs"
            >
              Clear
            </button>
          )}
          <button
            onClick={() => setIsSearchModalOpen(false)}
            className="p-1 rounded-lg bg-zinc-100 dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Security / Scope Badge */}
        <div className="px-4 py-2 bg-zinc-50 dark:bg-black/40 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between text-[11px] text-zinc-500 dark:text-zinc-400">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" />
            <span>
              {isAdmin
                ? 'Master Global Search (All Students & Partners)'
                : isCounsellor
                ? 'Counsellor Workspace Search (Assigned Leads)'
                : `Strict Isolated Search (${currentUser.partnerBusinessName} only)`}
            </span>
          </div>
          <span className="font-mono text-[10px] text-zinc-500 dark:text-zinc-400">
            {searchableLeads.length} records in scope
          </span>
        </div>

        {/* Results Area */}
        <div className="max-h-[60vh] overflow-y-auto p-4 space-y-4">
          {!trimmed ? (
            <div className="py-8 text-center text-xs text-zinc-500 dark:text-zinc-400 space-y-2">
              <p>
                {isPartner
                  ? 'Search within your submitted students by name, mobile, course or lead ID.'
                  : 'Type to search across students, applications, courses & partners.'}
              </p>
              <div className="flex justify-center gap-2 flex-wrap text-[11px] text-zinc-500 dark:text-zinc-400 pt-1">
                {isPartner ? (
                  searchableLeads.slice(0, 3).map((l) => (
                    <span key={l.id} className="px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-900 font-mono text-[10px]">
                      {l.studentName} ({l.studentId})
                    </span>
                  ))
                ) : (
                  <>
                    <span className="px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-900">Rahul</span>
                    <span className="px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-900">9905086662</span>
                    <span className="px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 font-mono text-[10px]">VM01P260001</span>
                    <span className="px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 font-mono text-[10px]">VM01C260001</span>
                  </>
                )}
              </div>
            </div>
          ) : (
            <>
              {/* Matched Students & Leads */}
              {matchedLeads.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider px-2">
                    {isPartner ? 'My Students' : 'Student Leads'} ({matchedLeads.length})
                  </div>
                  {matchedLeads.map((lead) => (
                    <div
                      key={lead.id}
                      onClick={() => {
                        setSelectedLeadId(lead.id);
                        setIsSearchModalOpen(false);
                      }}
                      className="p-3 rounded-lg bg-zinc-50 dark:bg-black/70 border border-zinc-200 dark:border-zinc-800 hover:border-zinc-200 dark:border-zinc-800 hover:bg-slate-850 cursor-pointer transition-all flex items-center justify-between gap-3 group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-xl bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 flex items-center justify-center font-bold text-xs shrink-0">
                          <User className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <StudentIdBadge studentId={lead.studentId} size="xs" showBreakdown={false} copyable={true} />
                          </div>
                          <div className="font-bold text-xs text-zinc-900 dark:text-zinc-50 group-hover:text-zinc-800 dark:hover:text-zinc-100 dark:text-zinc-100 mt-0.5">
                            {lead.studentName}
                          </div>
                          <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                            +91 {lead.phone} • {lead.interestedCourse} ({lead.preferredUniversity})
                          </div>
                          {isAdmin && lead.partnerName && (
                            <div className="text-[10px] text-zinc-700 dark:text-zinc-200 mt-0.5 font-medium">
                              Partner: {lead.partnerName} ({lead.partnerId})
                            </div>
                          )}
                          {isPartner && (
                            <div className="text-[10px] text-zinc-700 dark:text-zinc-200 mt-0.5 font-medium">
                              Status: {lead.stage.replace(/_/g, ' ')} • Your P-Share: ₹{(lead.expectedCommission || 12000).toLocaleString('en-IN')}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold text-zinc-700 dark:text-zinc-200 bg-zinc-100 dark:bg-zinc-900 px-2 py-0.5 rounded">
                          {lead.stage.replace(/_/g, ' ')}
                        </span>
                        <ChevronRight className="w-4 h-4 text-zinc-400 dark:text-zinc-500 group-hover:text-zinc-700 dark:text-zinc-200" />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Matched Universities (Admin / Counsellor only) */}
              {matchedUniversities.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider px-2">
                    Universities ({matchedUniversities.length})
                  </div>
                  {matchedUniversities.map((uni) => (
                    <div
                      key={uni.id}
                      onClick={() => {
                        setActiveView('universities');
                        setIsSearchModalOpen(false);
                      }}
                      className="p-3 rounded-lg bg-zinc-50 dark:bg-black/70 border border-zinc-200 dark:border-zinc-800 hover:border-zinc-200 dark:border-zinc-800 cursor-pointer flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <GraduationCap className="w-4 h-4 text-zinc-600 dark:text-zinc-300" />
                        <div>
                          <div className="font-bold text-xs text-zinc-900 dark:text-zinc-50">{uni.name}</div>
                          <div className="text-[11px] text-zinc-500 dark:text-zinc-400">{uni.location} • NAAC {uni.naacGrade}</div>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-zinc-400 dark:text-zinc-500" />
                    </div>
                  ))}
                </div>
              )}

              {/* Matched B2B Partners (Admin only) */}
              {matchedPartners.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider px-2">
                    B2B Partners ({matchedPartners.length})
                  </div>
                  {matchedPartners.map((partner) => (
                    <div
                      key={partner.id}
                      onClick={() => {
                        setActiveView('b2b');
                        setIsSearchModalOpen(false);
                      }}
                      className="p-3 rounded-lg bg-zinc-50 dark:bg-black/70 border border-zinc-200 dark:border-zinc-800 hover:border-zinc-200 dark:border-zinc-800 cursor-pointer flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <Briefcase className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />
                        <div>
                          <div className="font-bold text-xs text-zinc-900 dark:text-zinc-50">{partner.businessName}</div>
                          <div className="text-[11px] text-zinc-500 dark:text-zinc-400">{partner.partnerName} ({partner.id}) • Login: {partner.username}</div>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-zinc-400 dark:text-zinc-500" />
                    </div>
                  ))}
                </div>
              )}

              {matchedLeads.length === 0 && matchedUniversities.length === 0 && matchedPartners.length === 0 && (
                <div className="py-10 text-center space-y-2">
                  <AlertCircle className="w-6 h-6 text-zinc-400 dark:text-zinc-500 mx-auto" />
                  <div className="text-sm font-semibold text-zinc-700 dark:text-zinc-200">No matching student found.</div>
                  <div className="text-xs text-zinc-500 dark:text-zinc-400 max-w-sm mx-auto">
                    {isPartner
                      ? 'No student matching this search was found within your registered agency records.'
                      : 'No student, university, or partner found matching this query.'}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
