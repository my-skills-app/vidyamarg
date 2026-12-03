'use client'

import React from 'react';
import { WhatsAppCampaign } from '../../../types/whatsappScheduler';
import {
  X,
  Download,
  CheckCircle,
  AlertTriangle,
  Clock,
  Phone,
  BarChart2,
  Calendar,
  User,
  ShieldCheck,
  CheckCheck,
} from 'lucide-react';

interface CampaignReportModalProps {
  campaign: WhatsAppCampaign;
  onClose: () => void;
}

export const CampaignReportModal: React.FC<CampaignReportModalProps> = ({ campaign, onClose }) => {
  const sentCount = campaign.recipients.filter((r) =>
    ['CONFIRMED_SENT', 'DELIVERY_CONFIRMED'].includes(r.status)
  ).length;
  const attemptedCount = campaign.recipients.filter((r) => r.status === 'SEND_ATTEMPTED').length;
  const skippedCount = campaign.recipients.filter((r) => r.status === 'SKIPPED').length;
  const failedCount = campaign.recipients.filter((r) => r.status === 'FAILED').length;
  const optedOutCount = campaign.recipients.filter((r) => r.status === 'OPTED_OUT').length;
  const pendingCount = campaign.recipients.filter((r) =>
    ['PENDING', 'SCHEDULED', 'READY_FOR_REVIEW'].includes(r.status)
  ).length;
  const total = campaign.recipients.length;

  const successRate = total > 0 ? Math.round((sentCount / total) * 100) : 0;

  const handleExportCSV = () => {
    const headers = [
      'Student ID',
      'Student Name',
      'Phone Number',
      'Course',
      'University',
      'Assigned Counselor',
      'Lead Source',
      'Status',
      'Last Attempt Timestamp',
      'Confirmed Sent Timestamp',
      'Failure Reason',
    ];

    const rows = campaign.recipients.map((r) => [
      `"${r.studentId}"`,
      `"${r.studentName}"`,
      `"${r.phone}"`,
      `"${r.courseName}"`,
      `"${r.universityName}"`,
      `"${r.counsellorName}"`,
      `"${r.source}"`,
      `"${r.status}"`,
      `"${r.lastAttemptAt || ''}"`,
      `"${r.confirmedSentAt || ''}"`,
      `"${r.errorReason || ''}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
    const encoded = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encoded);
    link.setAttribute(
      'download',
      `WhatsApp_Report_${campaign.name.replace(/[^a-zA-Z0-9]/g, '_')}_${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 z-50 bg-zinc-50 dark:bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 animate-fadeIn">
      <div className="bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-xl max-w-4xl w-full p-5 sm:p-7 space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-start justify-between pb-4 border-b border-zinc-200 dark:border-zinc-800">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-zinc-700 dark:text-zinc-200 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center font-bold">
              <BarChart2 className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-black text-base sm:text-lg text-zinc-900 dark:text-zinc-50">Campaign Execution Report</h3>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 font-bold border border-zinc-200 dark:border-zinc-800">
                  {successRate}% Confirmed Sent
                </span>
                <span
                  className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-bold border ${
                    campaign.status === 'SENT'
                      ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border-zinc-200 dark:border-zinc-800'
                      : campaign.status === 'IN_PROGRESS'
                      ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border-zinc-200 dark:border-zinc-800'
                      : 'bg-zinc-50 dark:bg-black text-zinc-800 dark:text-zinc-100 border-zinc-200 dark:border-zinc-800'
                  }`}
                >
                  Status: {campaign.status}
                </span>
              </div>
              <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                {campaign.name} • Scheduled: {campaign.scheduledDate} at {campaign.scheduledTime} ({campaign.timezone})
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* KPI Cards Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2.5">
          <div className="p-3 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800">
            <div className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase">Total Cohort</div>
            <div className="text-xl font-black text-zinc-900 dark:text-zinc-50 mt-0.5">{total}</div>
            <div className="text-[10px] text-zinc-500 dark:text-zinc-400">Recipients</div>
          </div>

          <div className="p-3 rounded-lg bg-zinc-100 dark:bg-zinc-900/30 border border-zinc-200 dark:border-zinc-800">
            <div className="text-[10px] font-bold text-zinc-700 dark:text-zinc-200 uppercase">Confirmed Sent</div>
            <div className="text-xl font-black text-zinc-700 dark:text-zinc-200 mt-0.5">{sentCount}</div>
            <div className="text-[10px] text-zinc-600 dark:text-zinc-300/80">Operator Verified ✓</div>
          </div>

          <div className="p-3 rounded-lg bg-zinc-100 dark:bg-zinc-900/30 border border-zinc-200 dark:border-zinc-800">
            <div className="text-[10px] font-bold text-zinc-600 dark:text-zinc-300 uppercase">Attempted</div>
            <div className="text-xl font-black text-zinc-700 dark:text-zinc-200 mt-0.5">{attemptedCount}</div>
            <div className="text-[10px] text-zinc-600 dark:text-zinc-300/80">Pending Confirm</div>
          </div>

          <div className="p-3 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800">
            <div className="text-[10px] font-bold text-zinc-700 dark:text-zinc-200 uppercase">Skipped</div>
            <div className="text-xl font-black text-zinc-800 dark:text-zinc-100 mt-0.5">{skippedCount}</div>
            <div className="text-[10px] text-zinc-500 dark:text-zinc-400">Manual Skip</div>
          </div>

          <div className="p-3 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-red-200">
            <div className="text-[10px] font-bold text-red-600 uppercase">Failed</div>
            <div className="text-xl font-black text-red-600 mt-0.5">{failedCount}</div>
            <div className="text-[10px] text-red-600/80">Delivery Issue</div>
          </div>

          <div className="p-3 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800">
            <div className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase">Opted Out</div>
            <div className="text-xl font-black text-zinc-500 dark:text-zinc-400 mt-0.5">{optedOutCount}</div>
            <div className="text-[10px] text-zinc-500 dark:text-zinc-400">Suppressed</div>
          </div>
        </div>

        {/* Delivery Distribution Bar */}
        <div className="space-y-1.5 p-3.5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800">
          <div className="flex justify-between text-xs font-semibold">
            <span className="text-zinc-500 dark:text-zinc-400">Campaign Execution Distribution:</span>
            <span className="text-zinc-700 dark:text-zinc-200 font-mono">
              {sentCount} / {total} Dispatched ({successRate}%)
            </span>
          </div>
          <div className="w-full bg-white dark:bg-zinc-950 h-3 rounded-full overflow-hidden flex border border-zinc-200 dark:border-zinc-800">
            <div
              className="bg-zinc-900 h-full"
              style={{ width: `${(sentCount / (total || 1)) * 100}%` }}
              title="Confirmed Sent"
            />
            <div
              className="bg-zinc-100 dark:bg-zinc-900 h-full"
              style={{ width: `${(attemptedCount / (total || 1)) * 100}%` }}
              title="Attempted"
            />
            <div
              className="bg-zinc-900 h-full"
              style={{ width: `${(skippedCount / (total || 1)) * 100}%` }}
              title="Skipped"
            />
            <div
              className="bg-red-500 h-full"
              style={{ width: `${(failedCount / (total || 1)) * 100}%` }}
              title="Failed"
            />
          </div>
          <div className="flex items-center gap-3 text-[10px] text-zinc-500 dark:text-zinc-400 pt-0.5">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-zinc-900" /> Confirmed
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-zinc-100 dark:bg-zinc-900" /> Attempted
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-zinc-900" /> Skipped
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-red-500" /> Failed
            </span>
          </div>
        </div>

        {/* Student-by-Student Audit Table */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-zinc-700 dark:text-zinc-200 px-1">
            <span>Per-Recipient Execution Log ({campaign.recipients.length})</span>
            <span className="text-[10px] text-zinc-500 dark:text-zinc-400 font-normal">Audit trail recorded in CRM</span>
          </div>

          <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
            {campaign.recipients.map((rec) => (
              <div
                key={rec.id}
                className="p-3 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-3 text-xs"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className={`w-7 h-7 rounded-lg font-bold flex items-center justify-center shrink-0 text-xs ${
                      ['CONFIRMED_SENT', 'DELIVERY_CONFIRMED'].includes(rec.status)
                        ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800'
                        : rec.status === 'FAILED'
                        ? 'bg-red-500/20 text-red-600 border border-red-200'
                        : rec.status === 'SKIPPED'
                        ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400'
                        : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100'
                    }`}
                  >
                    {['CONFIRMED_SENT', 'DELIVERY_CONFIRMED'].includes(rec.status)
                      ? '✓'
                      : rec.status === 'FAILED'
                      ? '✕'
                      : '—'}
                  </div>
                  <div className="min-w-0">
                    <div className="font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-1.5 truncate">
                      <span>{rec.studentName}</span>
                      <span className="text-[10px] text-zinc-500 dark:text-zinc-400 font-mono">({rec.studentId})</span>
                    </div>
                    <div className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                      {rec.courseName} • {rec.universityName} • Counselor: {rec.counsellorName}
                    </div>
                    {rec.errorReason && (
                      <div className="text-[10px] text-red-600 mt-0.5">
                        Error Reason: {rec.errorReason}
                      </div>
                    )}
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <div className="font-mono text-zinc-700 dark:text-zinc-200 font-bold">{rec.phone}</div>
                  <span
                    className={`text-[9px] font-mono px-2 py-0.5 rounded font-bold border inline-block mt-0.5 ${
                      rec.status === 'CONFIRMED_SENT'
                        ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border-zinc-200 dark:border-zinc-800'
                        : rec.status === 'FAILED'
                        ? 'bg-zinc-100 dark:bg-zinc-900 text-red-600 border-red-200'
                        : rec.status === 'SKIPPED'
                        ? 'bg-white dark:bg-zinc-950 text-zinc-500 dark:text-zinc-400 border-zinc-200 dark:border-zinc-800'
                        : 'bg-white dark:bg-zinc-950 text-zinc-800 dark:text-zinc-100 border-zinc-200 dark:border-zinc-800'
                    }`}
                  >
                    {rec.status.replace(/_/g, ' ')}
                  </span>
                  {rec.confirmedSentAt && (
                    <div className="text-[9px] text-zinc-500 dark:text-zinc-400 mt-0.5 font-mono">
                      at {new Date(rec.confirmedSentAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-3 pt-3 border-t border-zinc-200 dark:border-zinc-800 flex-wrap">
          <div className="text-xs text-zinc-500 dark:text-zinc-400">
            Audit logs and timestamps permanently archived in Vidya Marg CRM.
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExportCSV}
              className="px-4 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-100 text-xs font-semibold flex items-center gap-1.5 transition-colors border border-zinc-300 dark:border-zinc-700"
            >
              <Download className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200 dark:text-zinc-300" />
              <span>Export CSV Report</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black text-xs font-bold transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
