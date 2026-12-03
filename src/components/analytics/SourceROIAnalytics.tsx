'use client'

import React, { useState } from 'react';
import { useCRM } from '../../context/CRMContext';
import {
  BarChart3,
  TrendingUp,
  DollarSign,
  PieChart,
  Users,
  GraduationCap,
  Download,
  Award,
} from 'lucide-react';

export const SourceROIAnalytics: React.FC = () => {
  const { sourceROI, leads, partners, commissions } = useCRM();
  const [activeReportTab, setActiveReportTab] = useState<'source' | 'counsellor' | 'b2b' | 'university'>('source');

  const totalSpend = sourceROI.reduce((acc, curr) => acc + curr.cost, 0);
  const totalRev = sourceROI.reduce((acc, curr) => acc + curr.revenue, 0);
  const netROI = Math.round(((totalRev - totalSpend) / (totalSpend || 1)) * 100);

  // Counsellor stats
  const counsellorStats = [
    { name: 'Rahul Sharma', specialty: 'Online MBA & Exec', assigned: 142, calls: 380, admissions: 19, conversion: '13.4%' },
    { name: 'Priya Singh', specialty: 'Online MCA & IT', assigned: 118, calls: 310, admissions: 15, conversion: '12.7%' },
    { name: 'Amit Kumar', specialty: 'Undergrad & Regular', assigned: 94, calls: 240, admissions: 11, conversion: '11.7%' },
  ];

  return (
    <div className="space-y-6 pb-12">
      {/* Banner */}
      <div className="bg-[var(--vm-surface)] p-6 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-zinc-700 dark:text-zinc-200" />
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 font-bold border border-zinc-200 dark:border-zinc-800">
              Source ROI & Conversion Analytics
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-zinc-900 dark:text-zinc-50 tracking-tight mt-1.5">
            Campaign Attribution & Acquisition ROI
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Identify the highest yielding marketing channels across Google, Meta, B2B consultants, and vidyamarg.com.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right">
            <div className="text-xs text-zinc-500 dark:text-zinc-400">Blended Net ROI</div>
            <div className="text-xl font-black text-zinc-700 dark:text-zinc-200">{netROI}% Return</div>
          </div>
        </div>
      </div>

      {/* Top 3 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 shadow-md">
          <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Total Marketing Ad Spend</div>
          <div className="text-2xl font-black text-zinc-900 dark:text-zinc-50 mt-2">
            ₹{totalSpend.toLocaleString('en-IN')}
          </div>
          <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">Google Ads + Meta Ads (FB & Insta)</div>
        </div>

        <div className="p-5 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 shadow-md">
          <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Gross Attributed Revenue</div>
          <div className="text-2xl font-black text-zinc-700 dark:text-zinc-200 mt-2">
            ₹{(totalRev / 100000).toFixed(2)} Lakhs
          </div>
          <div className="text-xs text-zinc-700 dark:text-zinc-200/80 mt-1">Direct tuition collected & commission pool</div>
        </div>

        <div className="p-5 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 shadow-md">
          <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Highest ROI Channel</div>
          <div className="text-2xl font-black text-zinc-700 dark:text-zinc-200 mt-2">
            B2B Partner & Organic
          </div>
          <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">₹0 acquisition ad cost, 14.8% conversion</div>
        </div>
      </div>

      {/* Reports Tab Navigation */}
      <div className="flex gap-2 border-b border-zinc-200 dark:border-zinc-800 pb-2 text-xs">
        <button
          onClick={() => setActiveReportTab('source')}
          className={`px-4 py-2 rounded-xl font-bold transition-all ${
            activeReportTab === 'source'
              ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black shadow-md shadow-zinc-200 dark:shadow-black/40'
              : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 bg-white dark:bg-zinc-950'
          }`}
        >
          Source ROI Matrix
        </button>
        <button
          onClick={() => setActiveReportTab('counsellor')}
          className={`px-4 py-2 rounded-xl font-bold transition-all ${
            activeReportTab === 'counsellor'
              ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black shadow-md shadow-zinc-200 dark:shadow-black/40'
              : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 bg-white dark:bg-zinc-950'
          }`}
        >
          Counsellor Performance Leaderboard
        </button>
        <button
          onClick={() => setActiveReportTab('b2b')}
          className={`px-4 py-2 rounded-xl font-bold transition-all ${
            activeReportTab === 'b2b'
              ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black shadow-md shadow-zinc-200 dark:shadow-black/40'
              : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 bg-white dark:bg-zinc-950'
          }`}
        >
          B2B Partner Performance
        </button>
      </div>

      {/* TAB 1: SOURCE ROI TABLE */}
      {activeReportTab === 'source' && (
        <div className="p-6 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-50">Campaign & Channel Source ROI Tracking</h2>
            <span className="text-xs text-zinc-500 dark:text-zinc-400">Updated in real-time</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400 bg-zinc-50 dark:bg-black/60">
                  <th className="py-3 px-3 font-semibold">Source Channel</th>
                  <th className="py-3 px-3 font-semibold text-center">Leads</th>
                  <th className="py-3 px-3 font-semibold text-center">Applications</th>
                  <th className="py-3 px-3 font-semibold text-center">Admissions</th>
                  <th className="py-3 px-3 font-semibold text-center">Conversion</th>
                  <th className="py-3 px-3 font-semibold text-right">Ad Spend Cost</th>
                  <th className="py-3 px-3 font-semibold text-right">Attributed Revenue</th>
                  <th className="py-3 px-3 font-semibold text-center">ROI Rating</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800 text-zinc-700 dark:text-zinc-200">
                {sourceROI.map((item, idx) => (
                  <tr key={idx} className="hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900/40 transition-colors">
                    <td className="py-3 px-3 font-bold text-zinc-900 dark:text-zinc-50">{item.source}</td>
                    <td className="py-3 px-3 text-center">{item.leadsCount}</td>
                    <td className="py-3 px-3 text-center">{item.applicationsCount}</td>
                    <td className="py-3 px-3 text-center font-bold text-zinc-700 dark:text-zinc-200">{item.admissionsCount}</td>
                    <td className="py-3 px-3 text-center font-semibold text-zinc-600 dark:text-zinc-300">{item.conversionRate}%</td>
                    <td className="py-3 px-3 text-right text-zinc-500 dark:text-zinc-400">
                      {item.cost > 0 ? `₹${item.cost.toLocaleString('en-IN')}` : '₹0'}
                    </td>
                    <td className="py-3 px-3 text-right font-bold text-zinc-900 dark:text-zinc-50">
                      ₹{item.revenue.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-3 text-center">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          item.roiLevel === 'Excellent'
                            ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800'
                            : item.roiLevel === 'High'
                            ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200'
                            : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 dark:text-zinc-400'
                        }`}
                      >
                        {item.roiLevel}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: COUNSELLOR LEADERBOARD */}
      {activeReportTab === 'counsellor' && (
        <div className="p-6 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 shadow-xl space-y-4">
          <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-50">Counsellor Sales & Calling Efficiency</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400 bg-zinc-50 dark:bg-black/60">
                  <th className="py-3 px-3 font-semibold">Counsellor</th>
                  <th className="py-3 px-3 font-semibold">Course Specialty</th>
                  <th className="py-3 px-3 font-semibold text-center">Leads Assigned</th>
                  <th className="py-3 px-3 font-semibold text-center">Calls Logged</th>
                  <th className="py-3 px-3 font-semibold text-center">Admissions Confirmed</th>
                  <th className="py-3 px-3 font-semibold text-right">Conversion Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800 text-zinc-700 dark:text-zinc-200">
                {counsellorStats.map((c, idx) => (
                  <tr key={idx} className="hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900/40">
                    <td className="py-3 px-3 font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
                      <Award className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" />
                      <span>{c.name}</span>
                    </td>
                    <td className="py-3 px-3 text-zinc-500 dark:text-zinc-400">{c.specialty}</td>
                    <td className="py-3 px-3 text-center">{c.assigned}</td>
                    <td className="py-3 px-3 text-center text-zinc-600 dark:text-zinc-300">{c.calls}</td>
                    <td className="py-3 px-3 text-center font-bold text-zinc-700 dark:text-zinc-200">{c.admissions}</td>
                    <td className="py-3 px-3 text-right font-bold text-zinc-700 dark:text-zinc-200">{c.conversion}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: B2B PARTNER PERFORMANCE */}
      {activeReportTab === 'b2b' && (
        <div className="p-6 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 shadow-xl space-y-4">
          <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-50">B2B Education Partner Rankings</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400 bg-zinc-50 dark:bg-black/60">
                  <th className="py-3 px-3 font-semibold">Partner Code & Agency</th>
                  <th className="py-3 px-3 font-semibold">Location</th>
                  <th className="py-3 px-3 font-semibold text-center">Total Leads</th>
                  <th className="py-3 px-3 font-semibold text-center">Admissions</th>
                  <th className="py-3 px-3 font-semibold text-right">Commission Earned</th>
                  <th className="py-3 px-3 font-semibold text-right">Pending Payout</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800 text-zinc-700 dark:text-zinc-200">
                {partners.map((p) => (
                  <tr key={p.id} className="hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900/40">
                    <td className="py-3 px-3">
                      <div className="font-bold text-zinc-900 dark:text-zinc-50">{p.businessName}</div>
                      <div className="text-[10px] font-mono text-zinc-700 dark:text-zinc-200">{p.id}</div>
                    </td>
                    <td className="py-3 px-3 text-zinc-500 dark:text-zinc-400">{p.district}, {p.state}</td>
                    <td className="py-3 px-3 text-center">{p.totalLeadsCount}</td>
                    <td className="py-3 px-3 text-center font-bold text-zinc-700 dark:text-zinc-200">{p.admissionsCount}</td>
                    <td className="py-3 px-3 text-right font-bold text-zinc-900 dark:text-zinc-50">
                      ₹{p.totalCommissionEarned.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-3 text-right font-bold text-zinc-700 dark:text-zinc-200">
                      ₹{p.commissionPending.toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
