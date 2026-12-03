'use client'

import React from 'react';
import { useCRM } from '../../context/CRMContext';
import {
  FileCheck2,
  FileText,
  CheckCircle,
  XCircle,
  Clock,
  User,
  GraduationCap,
} from 'lucide-react';

export const DocumentVerificationDesk: React.FC = () => {
  const { filteredLeadsForUser, updateDocumentStatus, setSelectedLeadId } = useCRM();

  // Aggregate all documents across assigned leads
  const docItems: {
    docId: string;
    leadId: string;
    studentId: string;
    studentName: string;
    course: string;
    university: string;
    docType: string;
    status: string;
    fileName?: string;
    remarks?: string;
  }[] = [];

  filteredLeadsForUser.forEach((lead) => {
    lead.documents.forEach((doc) => {
      docItems.push({
        docId: doc.id,
        leadId: lead.id,
        studentId: lead.studentId,
        studentName: lead.studentName,
        course: lead.interestedCourse,
        university: lead.preferredUniversity,
        docType: doc.docType,
        status: doc.status,
        fileName: doc.fileName,
        remarks: doc.remarks,
      });
    });
  });

  return (
    <div className="space-y-6 pb-12">
      <div className="bg-[var(--vm-surface)] p-6 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-xl flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <FileCheck2 className="w-5 h-5 text-zinc-600 dark:text-zinc-300" />
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 font-bold border border-zinc-200 dark:border-zinc-800">
              Admissions Verification Desk
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-zinc-900 dark:text-zinc-50 tracking-tight mt-1.5">
            Student Academic Document Compliance
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Verify 10th, 12th, graduation marksheets, Aadhaar, and photo credentials before university seat locking.
          </p>
        </div>
      </div>

      <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 shadow-xl space-y-4">
        <h2 className="text-sm font-bold text-zinc-900 dark:text-zinc-50">Pending & Verified Documents Queue ({docItems.length})</h2>

        {docItems.length === 0 ? (
          <div className="p-12 text-center text-xs text-zinc-500 dark:text-zinc-400 bg-zinc-50 dark:bg-black rounded-lg border border-zinc-200 dark:border-zinc-800">
            No student documents in this workspace yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400 bg-zinc-50 dark:bg-black/60">
                  <th className="py-3 px-3 font-semibold">Student ID & Name</th>
                  <th className="py-3 px-3 font-semibold">Program</th>
                  <th className="py-3 px-3 font-semibold">Document Type</th>
                  <th className="py-3 px-3 font-semibold">File Reference</th>
                  <th className="py-3 px-3 font-semibold">Status</th>
                  <th className="py-3 px-3 font-semibold text-right">Verification Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800 text-zinc-700 dark:text-zinc-200">
                {docItems.map((item, idx) => (
                  <tr key={idx} className="hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900/40 transition-colors">
                    <td className="py-3 px-3">
                      <div className="font-mono text-[10px] font-bold text-zinc-800 dark:text-zinc-100 bg-zinc-100 dark:bg-zinc-900 px-1.5 py-0.2 rounded w-fit border border-zinc-200 dark:border-zinc-800 mb-0.5">
                        {item.studentId}
                      </div>
                      <div
                        onClick={() => setSelectedLeadId(item.leadId)}
                        className="font-bold text-zinc-900 dark:text-zinc-50 hover:text-zinc-700 dark:text-zinc-200 cursor-pointer"
                      >
                        {item.studentName}
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      <div className="text-zinc-800 dark:text-zinc-100">{item.course}</div>
                      <div className="text-[10px] text-zinc-500 dark:text-zinc-400">{item.university}</div>
                    </td>
                    <td className="py-3 px-3 font-semibold text-zinc-900 dark:text-zinc-50">{item.docType}</td>
                    <td className="py-3 px-3 font-mono text-zinc-500 dark:text-zinc-400 text-[11px]">
                      {item.fileName || 'Pending upload'}
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          item.status === 'Verified'
                            ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800'
                            : item.status === 'Rejected'
                            ? 'bg-red-500/20 text-red-600'
                            : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100'
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right">
                      {item.status !== 'Verified' && (
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => updateDocumentStatus(item.leadId, item.docId, 'Verified')}
                            className="px-2.5 py-1 bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 rounded-lg text-[11px] font-semibold border border-zinc-200 dark:border-zinc-800"
                          >
                            Verify ✓
                          </button>
                          <button
                            onClick={() => updateDocumentStatus(item.leadId, item.docId, 'Rejected', 'Document unclear')}
                            className="px-2.5 py-1 bg-red-500/20 hover:bg-red-500/30 text-red-600 rounded-lg text-[11px] font-semibold border border-red-200"
                          >
                            Reject ✗
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
