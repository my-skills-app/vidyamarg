'use client'

import React, { useState, useMemo } from 'react';
import { useCRM } from '../../context/CRMContext';
import {
  MapPin,
  GraduationCap,
  TrendingUp,
  Users,
  Building2,
  Award,
  ChevronRight,
  Filter,
  Search,
  Sparkles,
  Info,
  CheckCircle2,
  BookOpen,
  ArrowUpRight,
  Globe,
} from 'lucide-react';
import { PieChartCard } from './charts/PieChartCard';
import { BarGraphCard } from './charts/BarGraphCard';
import { chartColorAt, CHART_SECONDARY } from '@/lib/chartPalette';

// India State Definitions with SVG Map Coordinates and Regional Zones
export interface IndiaStateMeta {
  id: string; // Key matching Lead.state
  name: string;
  code: string;
  zone: 'North' | 'East' | 'West' | 'South' | 'Central' | 'Northeast';
  capital: string;
  // Approximate center coordinates in SVG 0 0 800 850 viewBox
  cx: number;
  cy: number;
  // SVG path or simplified polygon outline for the state
  svgPath: string;
}

export const INDIA_STATES: IndiaStateMeta[] = [
  {
    id: 'Bihar',
    name: 'Bihar',
    code: 'BR',
    zone: 'East',
    capital: 'Patna',
    cx: 520,
    cy: 370,
    svgPath:
      'M 470 340 L 560 335 L 575 385 L 545 410 L 490 410 L 465 375 Z',
  },
  {
    id: 'Uttar Pradesh',
    name: 'Uttar Pradesh',
    code: 'UP',
    zone: 'North',
    capital: 'Lucknow',
    cx: 410,
    cy: 330,
    svgPath:
      'M 350 280 L 440 270 L 480 330 L 470 375 L 410 400 L 340 370 L 320 330 Z',
  },
  {
    id: 'Delhi',
    name: 'Delhi NCR',
    code: 'DL',
    zone: 'North',
    capital: 'New Delhi',
    cx: 320,
    cy: 295,
    svgPath:
      'M 310 285 L 330 285 L 335 305 L 315 305 Z',
  },
  {
    id: 'Maharashtra',
    name: 'Maharashtra',
    code: 'MH',
    zone: 'West',
    capital: 'Mumbai',
    cx: 330,
    cy: 530,
    svgPath:
      'M 240 480 L 360 470 L 420 510 L 400 580 L 330 610 L 260 560 L 230 520 Z',
  },
  {
    id: 'Punjab',
    name: 'Punjab',
    code: 'PB',
    zone: 'North',
    capital: 'Chandigarh',
    cx: 280,
    cy: 220,
    svgPath:
      'M 250 190 L 300 195 L 310 245 L 260 255 L 240 220 Z',
  },
  {
    id: 'Rajasthan',
    name: 'Rajasthan',
    code: 'RJ',
    zone: 'West',
    capital: 'Jaipur',
    cx: 240,
    cy: 340,
    svgPath:
      'M 180 280 L 290 270 L 320 330 L 300 420 L 230 430 L 170 360 Z',
  },
  {
    id: 'Jharkhand',
    name: 'Jharkhand',
    code: 'JH',
    zone: 'East',
    capital: 'Ranchi',
    cx: 520,
    cy: 440,
    svgPath:
      'M 480 410 L 550 405 L 560 465 L 500 480 L 465 440 Z',
  },
  {
    id: 'Haryana',
    name: 'Haryana',
    code: 'HR',
    zone: 'North',
    capital: 'Chandigarh',
    cx: 300,
    cy: 265,
    svgPath:
      'M 280 245 L 330 240 L 340 290 L 290 300 Z',
  },
  {
    id: 'Madhya Pradesh',
    name: 'Madhya Pradesh',
    code: 'MP',
    zone: 'Central',
    capital: 'Bhopal',
    cx: 360,
    cy: 430,
    svgPath:
      'M 300 390 L 440 380 L 460 450 L 390 480 L 300 460 Z',
  },
  {
    id: 'West Bengal',
    name: 'West Bengal',
    code: 'WB',
    zone: 'East',
    capital: 'Kolkata',
    cx: 585,
    cy: 440,
    svgPath:
      'M 565 390 L 610 400 L 600 490 L 565 500 L 555 450 Z',
  },
  {
    id: 'Gujarat',
    name: 'Gujarat',
    code: 'GJ',
    zone: 'West',
    capital: 'Gandhinagar',
    cx: 180,
    cy: 450,
    svgPath:
      'M 120 400 L 220 410 L 230 480 L 170 510 L 110 470 Z',
  },
  {
    id: 'Karnataka',
    name: 'Karnataka',
    code: 'KA',
    zone: 'South',
    capital: 'Bengaluru',
    cx: 320,
    cy: 670,
    svgPath:
      'M 280 610 L 360 615 L 350 710 L 300 730 L 270 660 Z',
  },
  {
    id: 'Tamil Nadu',
    name: 'Tamil Nadu',
    code: 'TN',
    zone: 'South',
    capital: 'Chennai',
    cx: 370,
    cy: 760,
    svgPath:
      'M 330 710 L 410 715 L 390 810 L 340 810 Z',
  },
  {
    id: 'Kerala',
    name: 'Kerala',
    code: 'KL',
    zone: 'South',
    capital: 'Thiruvananthapuram',
    cx: 295,
    cy: 775,
    svgPath:
      'M 280 725 L 315 725 L 320 815 L 290 810 Z',
  },
  {
    id: 'Telangana',
    name: 'Telangana',
    code: 'TS',
    zone: 'South',
    capital: 'Hyderabad',
    cx: 380,
    cy: 580,
    svgPath:
      'M 345 540 L 420 540 L 430 615 L 360 620 Z',
  },
  {
    id: 'Andhra Pradesh',
    name: 'Andhra Pradesh',
    code: 'AP',
    zone: 'South',
    capital: 'Amaravati',
    cx: 420,
    cy: 660,
    svgPath:
      'M 380 615 L 470 580 L 450 710 L 380 710 Z',
  },
  {
    id: 'Odisha',
    name: 'Odisha',
    code: 'OD',
    zone: 'East',
    capital: 'Bhubaneswar',
    cx: 500,
    cy: 510,
    svgPath:
      'M 460 480 L 540 470 L 535 550 L 450 540 Z',
  },
  {
    id: 'Chhattisgarh',
    name: 'Chhattisgarh',
    code: 'CG',
    zone: 'Central',
    capital: 'Raipur',
    cx: 440,
    cy: 480,
    svgPath:
      'M 420 440 L 465 440 L 470 535 L 420 535 Z',
  },
  {
    id: 'Uttarakhand',
    name: 'Uttarakhand',
    code: 'UK',
    zone: 'North',
    capital: 'Dehradun',
    cx: 360,
    cy: 225,
    svgPath:
      'M 330 200 L 390 200 L 400 245 L 340 250 Z',
  },
  {
    id: 'Himachal Pradesh',
    name: 'Himachal Pradesh',
    code: 'HP',
    zone: 'North',
    capital: 'Shimla',
    cx: 320,
    cy: 175,
    svgPath:
      'M 290 150 L 350 150 L 350 200 L 295 200 Z',
  },
  {
    id: 'Jammu & Kashmir',
    name: 'Jammu & Kashmir',
    code: 'JK',
    zone: 'North',
    capital: 'Srinagar',
    cx: 270,
    cy: 110,
    svgPath:
      'M 230 60 L 340 50 L 340 140 L 240 140 Z',
  },
  {
    id: 'Assam',
    name: 'Assam & Northeast',
    code: 'AS',
    zone: 'Northeast',
    capital: 'Guwahati',
    cx: 670,
    cy: 350,
    svgPath:
      'M 620 310 L 730 310 L 730 400 L 640 400 Z',
  },
];

export const IndiaStateMapAnalytics: React.FC = () => {
  const { leads, universities, courses, setSelectedLeadId, setActiveView } = useCRM();

  // State filtering & interactive selection
  const [selectedStateId, setSelectedStateId] = useState<string | null>(null);
  const [hoveredStateId, setHoveredStateId] = useState<string | null>(null);
  const [selectedZone, setSelectedZone] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [metricMode, setMetricMode] = useState<'leads' | 'admissions' | 'revenue'>('leads');

  // Compute state-wise metrics from actual leads data
  const stateStats = useMemo(() => {
    const map = new Map<
      string,
      {
        stateName: string;
        leadsCount: number;
        admissionsCount: number;
        revenue: number;
        univDemand: Map<string, number>;
        courseDemand: Map<string, number>;
      }
    >();

    // Initialize all defined states
    INDIA_STATES.forEach((st) => {
      map.set(st.id.toLowerCase(), {
        stateName: st.name,
        leadsCount: 0,
        admissionsCount: 0,
        revenue: 0,
        univDemand: new Map<string, number>(),
        courseDemand: new Map<string, number>(),
      });
    });

    // Aggregate from CRM leads
    leads.forEach((l) => {
      const stateKey = (l.state || 'Bihar').trim().toLowerCase();
      let record = map.get(stateKey);
      if (!record) {
        // Fallback or fuzzy match
        record = {
          stateName: l.state || 'Unknown',
          leadsCount: 0,
          admissionsCount: 0,
          revenue: 0,
          univDemand: new Map<string, number>(),
          courseDemand: new Map<string, number>(),
        };
        map.set(stateKey, record);
      }

      record.leadsCount += 1;
      if (l.stage === 'ADMISSION_CONFIRMED') {
        record.admissionsCount += 1;
        record.revenue += l.totalFee || 175000;
      }

      // University demand
      if (l.preferredUniversity) {
        const uCount = record.univDemand.get(l.preferredUniversity) || 0;
        record.univDemand.set(l.preferredUniversity, uCount + 1);
      }

      // Course demand
      if (l.interestedCourse) {
        const cCount = record.courseDemand.get(l.interestedCourse) || 0;
        record.courseDemand.set(l.interestedCourse, cCount + 1);
      }
    });

    return map;
  }, [leads]);

  // Overall university demand nationwide
  const nationwideUnivDemand = useMemo(() => {
    const map = new Map<
      string,
      {
        universityName: string;
        leadCount: number;
        confirmedCount: number;
        topStates: Map<string, number>;
        topCourses: Map<string, number>;
      }
    >();

    // Seed all universities in system
    universities.forEach((u) => {
      map.set(u.name, {
        universityName: u.name,
        leadCount: 0,
        confirmedCount: 0,
        topStates: new Map(),
        topCourses: new Map(),
      });
    });

    leads.forEach((l) => {
      const uName = l.preferredUniversity || 'Amity University Online';
      let entry = map.get(uName);
      if (!entry) {
        entry = {
          universityName: uName,
          leadCount: 0,
          confirmedCount: 0,
          topStates: new Map(),
          topCourses: new Map(),
        };
        map.set(uName, entry);
      }

      entry.leadCount += 1;
      if (l.stage === 'ADMISSION_CONFIRMED') {
        entry.confirmedCount += 1;
      }

      const st = l.state || 'Bihar';
      entry.topStates.set(st, (entry.topStates.get(st) || 0) + 1);

      const crs = l.interestedCourse || 'Online MBA';
      entry.topCourses.set(crs, (entry.topCourses.get(crs) || 0) + 1);
    });

    return Array.from(map.values()).sort((a, b) => b.leadCount - a.leadCount);
  }, [leads, universities]);

  // Max leads in any state for heatmap normalization
  const maxStateLeads = useMemo(() => {
    let max = 1;
    stateStats.forEach((v) => {
      if (v.leadsCount > max) max = v.leadsCount;
    });
    return max;
  }, [stateStats]);

  // Helper for heatmap coloring (neutral zinc ladder — theme-aware)
  const getStateColor = (stateId: string, isHovered: boolean, isSelected: boolean) => {
    if (isSelected) return 'var(--vm-chart-1)';
    if (isHovered) return 'var(--vm-chart-4)';

    const data = stateStats.get(stateId.toLowerCase());
    const count = data ? data.leadsCount : 0;

    if (count === 0) return 'var(--vm-gray-200)';
    if (count === 1) return 'var(--vm-chart-7)';
    if (count <= 3) return 'var(--vm-chart-3)';
    if (count <= 6) return 'var(--vm-chart-5)';
    return 'var(--vm-chart-2)';
  };

  // Selected State Details
  const activeStateData = useMemo(() => {
    const targetId = selectedStateId || (hoveredStateId || 'Bihar');
    const meta = INDIA_STATES.find((s) => s.id.toLowerCase() === targetId.toLowerCase()) || INDIA_STATES[0];
    const stats = stateStats.get(targetId.toLowerCase()) || {
      stateName: meta.name,
      leadsCount: 0,
      admissionsCount: 0,
      revenue: 0,
      univDemand: new Map(),
      courseDemand: new Map(),
    };

    // Sort universities demanded in this state
    const sortedUnivs = Array.from(stats.univDemand.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);

    // Sort courses demanded in this state
    const sortedCourses = Array.from(stats.courseDemand.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);

    return {
      meta,
      stats,
      sortedUnivs,
      sortedCourses,
      leadsInState: leads.filter(
        (l) => (l.state || '').toLowerCase() === targetId.toLowerCase()
      ),
    };
  }, [selectedStateId, hoveredStateId, stateStats, leads]);

  // Regional Zone Breakdown for Pie Chart
  const zonePieData = useMemo(() => {
    const zoneCounts = {
      North: 0,
      East: 0,
      West: 0,
      South: 0,
      Central: 0,
      Northeast: 0,
    };

    leads.forEach((l) => {
      const st = INDIA_STATES.find(
        (s) => s.id.toLowerCase() === (l.state || '').toLowerCase()
      );
      if (st) {
        zoneCounts[st.zone] = (zoneCounts[st.zone] || 0) + 1;
      } else {
        zoneCounts.East += 1; // Default
      }
    });

    const zoneOrder = ['North', 'East', 'West', 'South', 'Central', 'Northeast'] as const;

    return zoneOrder
      .filter((zone) => zoneCounts[zone] > 0)
      .map((zone, idx) => ({
        label: `${zone} Zone`,
        value: zoneCounts[zone],
        color: chartColorAt(idx),
        subtext: `${zoneCounts[zone]} total student inquiries from ${zone} region`,
      }));
  }, [leads]);

  // Top 8 States by Lead Volume for Bar Graph
  const topStatesBarData = useMemo(() => {
    const list = Array.from(stateStats.entries())
      .map(([id, s]) => ({
        id,
        name: s.stateName,
        leads: s.leadsCount,
        admissions: s.admissionsCount,
      }))
      .filter((s) => s.leads > 0)
      .sort((a, b) => b.leads - a.leads)
      .slice(0, 8);

    return list.map((s) => ({
      label: s.name,
      value: s.leads,
      secondaryValue: s.admissions,
      subtext: `${s.name}: ${s.leads} Leads → ${s.admissions} Confirmed (${s.leads > 0 ? ((s.admissions / s.leads) * 100).toFixed(0) : 0}% conversion)`,
    }));
  }, [stateStats]);

  // University Demand Chart Items
  const universityDemandBarData = useMemo(() => {
    return nationwideUnivDemand.slice(0, 6).map((u, idx) => ({
      label: u.universityName.split(' ')[0] + ' ' + (u.universityName.split(' ')[1] || ''),
      value: u.leadCount,
      secondaryValue: u.confirmedCount,
      color: chartColorAt(idx),
      secondaryColor: CHART_SECONDARY,
      subtext: `${u.universityName}: ${u.leadCount} total applicants interested`,
    }));
  }, [nationwideUnivDemand]);

  return (
    <div className="space-y-4">
      {/* Top Banner & Filter Controls */}
      <div className="p-4 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800">
              <MapPin className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
                <span>Interactive India Map: State-Wise Leads & University Demand</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 font-mono">
                  Live Heatmap
                </span>
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Visual geographic telemetry showing where student leads originate and which university programs dominate state-by-state.
              </p>
            </div>
          </div>
        </div>

        {/* Filter controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Zone Selector */}
          <select
            value={selectedZone}
            onChange={(e) => setSelectedZone(e.target.value)}
            className="px-2.5 py-1.5 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-800 dark:text-zinc-100 focus:outline-none focus:border-zinc-300 dark:border-zinc-700"
          >
            <option value="all">All India (All Zones)</option>
            <option value="North">North Zone</option>
            <option value="East">East Zone</option>
            <option value="West">West Zone</option>
            <option value="South">South Zone</option>
            <option value="Central">Central Zone</option>
            <option value="Northeast">Northeast Zone</option>
          </select>

          {/* Metric mode */}
          <div className="flex items-center rounded-xl bg-zinc-50 dark:bg-black p-1 border border-zinc-200 dark:border-zinc-800 text-xs">
            <button
              onClick={() => setMetricMode('leads')}
              className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
                metricMode === 'leads' ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black font-bold' : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50'
              }`}
            >
              Leads
            </button>
            <button
              onClick={() => setMetricMode('admissions')}
              className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
                metricMode === 'admissions' ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black font-bold' : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50'
              }`}
            >
              Seats
            </button>
            <button
              onClick={() => setMetricMode('revenue')}
              className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
                metricMode === 'revenue' ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black font-bold' : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50'
              }`}
            >
              Tuition
            </button>
          </div>
        </div>
      </div>

      {/* Main Map + State Drilldown 2-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* LEFT COLUMN (7 Cols): Interactive India Map SVG */}
        <div className="lg:col-span-7 p-4 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 shadow-md flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-zinc-600 dark:text-zinc-300 dark:text-zinc-400" />
              <span className="text-xs font-bold text-zinc-900 dark:text-zinc-50 uppercase tracking-wider">
                Geographic Heatmap (Click Any State to Inspect)
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-[10px] text-zinc-500 dark:text-zinc-400">
              <span className="w-2 h-2 rounded bg-zinc-100 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700" /> 0 Leads
              <span className="w-2 h-2 rounded bg-zinc-100 dark:bg-zinc-900" /> Low
              <span className="w-2 h-2 rounded bg-zinc-900" /> Mid
              <span className="w-2 h-2 rounded bg-zinc-900" /> High Volume
            </div>
          </div>

          {/* SVG Map Container */}
          <div className="relative w-full aspect-[4/4.2] sm:aspect-[4/3.8] bg-zinc-50 dark:bg-black/70 rounded-xl border border-zinc-200 dark:border-zinc-800 p-2 overflow-hidden flex items-center justify-center">
            <svg
              viewBox="0 0 800 850"
              className="w-full h-full max-h-[520px] select-none"
            >
              <defs>
                <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="3" result="blur" />
                  <feComposite in="SourceGraphic" in2="blur" operator="over" />
                </filter>
              </defs>

              {/* State Shapes */}
              {INDIA_STATES.filter(
                (s) => selectedZone === 'all' || s.zone === selectedZone
              ).map((state) => {
                const isHovered = hoveredStateId === state.id;
                const isSelected = selectedStateId === state.id;
                const fillColor = getStateColor(state.id, isHovered, isSelected);
                const data = stateStats.get(state.id.toLowerCase());
                const count = data ? data.leadsCount : 0;

                return (
                  <g
                    key={state.id}
                    className="cursor-pointer transition-all duration-200"
                    onMouseEnter={() => setHoveredStateId(state.id)}
                    onMouseLeave={() => setHoveredStateId(null)}
                    onClick={() =>
                      setSelectedStateId(selectedStateId === state.id ? null : state.id)
                    }
                  >
                    {/* State Polygon/Path */}
                    <path
                      d={state.svgPath}
                      fill={fillColor}
                      stroke={isSelected ? 'var(--vm-text)' : isHovered ? 'var(--vm-chart-2)' : 'var(--vm-border-strong)'}
                      strokeWidth={isSelected ? '3' : isHovered ? '2' : '1.2'}
                      className="transition-colors duration-150 hover:brightness-110"
                    />

                    {/* State Center Pin / Badge */}
                    {count > 0 && (
                      <g transform={`translate(${state.cx}, ${state.cy})`}>
                        <circle
                          r="11"
                          fill="var(--vm-surface)"
                          stroke={isSelected ? 'var(--vm-chart-1)' : 'var(--vm-chart-2)'}
                          strokeWidth="2"
                          className="drop-shadow-md"
                        />
                        <text
                          textAnchor="middle"
                          dy="3.5"
                          fontSize="9"
                          fontWeight="bold"
                          fill="var(--vm-text)"
                          fontFamily="monospace"
                        >
                          {count}
                        </text>
                      </g>
                    )}

                    {/* State Label */}
                    <text
                      x={state.cx}
                      y={count > 0 ? state.cy + 18 : state.cy}
                      textAnchor="middle"
                      fontSize="9"
                      fontWeight={isSelected ? 'bold' : 'normal'}
                      fill={isSelected ? 'var(--vm-text)' : isHovered ? 'var(--vm-text)' : 'var(--vm-text-tertiary)'}
                      className="pointer-events-none drop-shadow"
                    >
                      {state.code}
                    </text>
                  </g>
                );
              })}
            </svg>

            {/* Hover Floating Tooltip */}
            {hoveredStateId && (
              <div className="absolute top-3 left-3 bg-white dark:bg-zinc-950/95 backdrop-blur-md border border-zinc-200 dark:border-zinc-800 p-2.5 rounded-xl shadow-xl text-xs pointer-events-none z-10 space-y-1 min-w-[170px] animate-in fade-in duration-100">
                <div className="flex items-center justify-between gap-2 border-b border-zinc-200 dark:border-zinc-800 pb-1">
                  <span className="font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-zinc-700 dark:text-zinc-200" />
                    {hoveredStateId}
                  </span>
                  <span className="text-[10px] text-zinc-500 dark:text-zinc-400 font-mono">
                    {INDIA_STATES.find((s) => s.id === hoveredStateId)?.zone}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 pt-0.5 text-[11px]">
                  <div>
                    <span className="text-zinc-500 dark:text-zinc-400 text-[10px]">Total Leads:</span>
                    <div className="font-black text-zinc-700 dark:text-zinc-200 font-mono">
                      {stateStats.get(hoveredStateId.toLowerCase())?.leadsCount || 0}
                    </div>
                  </div>
                  <div>
                    <span className="text-zinc-500 dark:text-zinc-400 text-[10px]">Confirmed:</span>
                    <div className="font-black text-zinc-700 dark:text-zinc-200 font-mono">
                      {stateStats.get(hoveredStateId.toLowerCase())?.admissionsCount || 0}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Quick-Jump State Selector Chips */}
          <div className="mt-3 pt-2 border-t border-zinc-200 dark:border-zinc-800">
            <span className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 block mb-1.5">
              Quick State Jump:
            </span>
            <div className="flex flex-wrap gap-1.5 max-h-20 overflow-y-auto pr-1 scrollbar-thin">
              {INDIA_STATES.map((state) => {
                const count = stateStats.get(state.id.toLowerCase())?.leadsCount || 0;
                const isSelected = selectedStateId === state.id;
                return (
                  <button
                    key={state.id}
                    onClick={() =>
                      setSelectedStateId(selectedStateId === state.id ? null : state.id)
                    }
                    className={`px-2 py-1 rounded-lg text-[10px] font-medium flex items-center gap-1 border transition-all ${
                      isSelected
                        ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black font-bold border-zinc-300 dark:border-zinc-700 shadow-sm'
                        : count > 0
                        ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900'
                        : 'bg-zinc-50 dark:bg-black text-zinc-500 dark:text-zinc-400 border-zinc-200 dark:border-zinc-800 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50'
                    }`}
                  >
                    <span>{state.name}</span>
                    {count > 0 && (
                      <span className="px-1 py-0.2 rounded-full bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 font-mono font-bold">
                        {count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN (5 Cols): Selected State & "Which University Most Demand" Deep Dive */}
        <div className="lg:col-span-5 space-y-4">
          {/* Active State Details Box */}
          <div className="p-4 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 shadow-md space-y-3">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] uppercase font-bold text-zinc-700 dark:text-zinc-200 tracking-wider">
                  {selectedStateId ? 'Selected State Spotlight' : 'State Spotlight (Default: Bihar)'}
                </span>
                <h3 className="text-lg font-black text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />
                  <span>{activeStateData.meta.name}</span>
                  <span className="text-xs px-2 py-0.5 rounded-lg bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 font-mono">
                    {activeStateData.meta.zone} Zone
                  </span>
                </h3>
              </div>
              {selectedStateId && (
                <button
                  onClick={() => setSelectedStateId(null)}
                  className="text-[10px] px-2 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 hover:bg-zinc-200 dark:bg-zinc-800"
                >
                  Clear Pin ✕
                </button>
              )}
            </div>

            {/* Quick KPI stats for this state */}
            <div className="grid grid-cols-3 gap-2">
              <div className="p-2.5 rounded-xl bg-zinc-50 dark:bg-black/80 border border-zinc-200 dark:border-zinc-800">
                <span className="text-[10px] text-zinc-500 dark:text-zinc-400 block">Total Inquiries</span>
                <span className="text-base font-black text-zinc-900 dark:text-zinc-50 font-mono">
                  {activeStateData.stats.leadsCount}
                </span>
                <span className="text-[9px] text-zinc-500 dark:text-zinc-400 block truncate">
                  {leads.length > 0
                    ? ((activeStateData.stats.leadsCount / leads.length) * 100).toFixed(1)
                    : 0}
                  % of total
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-zinc-50 dark:bg-black/80 border border-zinc-200 dark:border-zinc-800">
                <span className="text-[10px] text-zinc-500 dark:text-zinc-400 block">Confirmed Seats</span>
                <span className="text-base font-black text-zinc-700 dark:text-zinc-200 font-mono">
                  {activeStateData.stats.admissionsCount}
                </span>
                <span className="text-[9px] text-zinc-600 dark:text-zinc-300 block">
                  {activeStateData.stats.leadsCount > 0
                    ? ((activeStateData.stats.admissionsCount / activeStateData.stats.leadsCount) * 100).toFixed(0)
                    : 0}
                  % conversion
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-zinc-50 dark:bg-black/80 border border-zinc-200 dark:border-zinc-800">
                <span className="text-[10px] text-zinc-500 dark:text-zinc-400 block">Realized Tuition</span>
                <span className="text-base font-black text-zinc-600 dark:text-zinc-300 dark:text-zinc-400 font-mono">
                  ₹{(activeStateData.stats.revenue / 100000).toFixed(1)}L
                </span>
                <span className="text-[9px] text-zinc-500 dark:text-zinc-400 block">Fee received</span>
              </div>
            </div>

            {/* "WHICH UNIVERSITY MOST DEMAND" IN THIS STATE */}
            <div className="pt-2 border-t border-zinc-200 dark:border-zinc-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-1.5">
                  <GraduationCap className="w-3.5 h-3.5 text-zinc-600 dark:text-zinc-300 dark:text-zinc-400" />
                  <span>University Demand in {activeStateData.meta.name}:</span>
                </span>
                <span className="text-[10px] text-zinc-500 dark:text-zinc-400">By Applicant Count</span>
              </div>

              {activeStateData.sortedUnivs.length === 0 ? (
                <div className="p-3 rounded-xl bg-zinc-50 dark:bg-black/40 text-center text-xs text-zinc-500 dark:text-zinc-400">
                  No university preference recorded yet for this state.
                </div>
              ) : (
                <div className="space-y-1.5">
                  {activeStateData.sortedUnivs.map((u, idx) => {
                    const share =
                      activeStateData.stats.leadsCount > 0
                        ? Math.round((u.count / activeStateData.stats.leadsCount) * 100)
                        : 0;

                    return (
                      <div
                        key={idx}
                        className="p-2 rounded-xl bg-zinc-50 dark:bg-black/60 border border-zinc-200 dark:border-zinc-800 flex items-center justify-between text-xs"
                      >
                        <div className="flex items-center gap-2 min-w-0 pr-2">
                          <span
                            className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black shrink-0 ${
                              idx === 0
                                ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black'
                                : idx === 1
                                ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black'
                                : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200'
                            }`}
                          >
                            #{idx + 1}
                          </span>
                          <span className="text-zinc-800 dark:text-zinc-100 font-semibold truncate" title={u.name}>
                            {u.name}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0 font-mono">
                          <span className="text-zinc-700 dark:text-zinc-200 font-bold">{u.count} leads</span>
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200">
                            {share}%
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Top Courses Demanded in this State */}
            <div className="pt-2 border-t border-zinc-200 dark:border-zinc-800 space-y-1.5">
              <span className="text-xs font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-zinc-600 dark:text-zinc-300" />
                <span>Top Degrees Demanded in {activeStateData.meta.name}:</span>
              </span>
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {activeStateData.sortedCourses.slice(0, 4).map((c, idx) => (
                  <span
                    key={idx}
                    className="text-[11px] px-2 py-0.5 rounded-lg bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800 flex items-center gap-1 font-mono"
                  >
                    <span>{c.name}</span>
                    <strong className="text-zinc-900 dark:text-zinc-50">({c.count})</strong>
                  </span>
                ))}
              </div>
            </div>

            {/* Action button to view leads */}
            {activeStateData.leadsInState.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setSelectedLeadId(activeStateData.leadsInState[0].id);
                  setActiveView('leads');
                }}
                className="w-full mt-2 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-100 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 font-semibold text-xs flex items-center justify-center gap-1.5 transition-all border border-zinc-300 dark:border-zinc-700"
              >
                <span>Inspect All {activeStateData.leadsInState.length} Leads from {activeStateData.meta.name}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* ALL-INDIA: TOP DEMANDED UNIVERSITIES NATIONWIDE */}
          <div className="p-4 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 shadow-md space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />
                <h3 className="text-xs font-bold text-zinc-900 dark:text-zinc-50 uppercase tracking-wider">
                  National University Demand Leaderboard
                </h3>
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 font-mono">
                {nationwideUnivDemand.length} Partner Universities
              </span>
            </div>

            <div className="space-y-2">
              {nationwideUnivDemand.slice(0, 5).map((u, idx) => {
                const topStateEntries = Array.from(u.topStates.entries())
                  .sort((a, b) => b[1] - a[1])
                  .slice(0, 2);

                const conversionRate =
                  u.leadCount > 0 ? ((u.confirmedCount / u.leadCount) * 100).toFixed(0) : '0';

                return (
                  <div
                    key={idx}
                    className="p-2.5 rounded-xl bg-zinc-50 dark:bg-black/80 border border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:border-zinc-700 transition-colors space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2 min-w-0 pr-2">
                        <span className="w-5 h-5 rounded-lg bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 font-bold text-[10px] flex items-center justify-center shrink-0">
                          #{idx + 1}
                        </span>
                        <span className="text-zinc-900 dark:text-zinc-50 font-bold truncate">{u.universityName}</span>
                      </div>
                      <div className="text-right font-mono shrink-0">
                        <span className="text-zinc-700 dark:text-zinc-200 font-bold">{u.leadCount} leads</span>
                        <span className="text-[10px] text-zinc-500 dark:text-zinc-400 ml-1.5">
                          ({conversionRate}% conv.)
                        </span>
                      </div>
                    </div>

                    {/* Sourcing States Badge */}
                    <div className="flex items-center justify-between text-[10px] text-zinc-500 dark:text-zinc-400 pt-0.5 border-t border-zinc-200 dark:border-zinc-800">
                      <span>Top Demand Source States:</span>
                      <div className="flex items-center gap-1 font-mono text-zinc-700 dark:text-zinc-200 font-medium">
                        {topStateEntries.map(([st, cnt], i) => (
                          <span key={i} className="px-1.5 py-0.2 rounded bg-white dark:bg-zinc-950 text-zinc-700 dark:text-zinc-200">
                            {st} ({cnt})
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* BOTTOM SECTION: Integrated Visual Charts (Pie Chart + Bar Graphs) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-1">
        {/* Chart 1: Regional Zones (Pie Chart) */}
        <PieChartCard
          title="Regional Sourcing Distribution (Pie Chart)"
          subtitle="Breakdown of leads by Indian geographic zone"
          data={zonePieData}
          donut={true}
          centerLabel="Total Leads"
          centerValue={leads.length}
        />

        {/* Chart 2: Top States by Lead Volume (Bar Graph) */}
        <BarGraphCard
          title="Top 8 States by Lead Volume & Seats"
          subtitle="Comparing pipeline inquiries vs confirmed admissions"
          items={topStatesBarData}
          primaryLabel="Leads"
          secondaryLabel="Admissions"
        />

        {/* Chart 3: Top Demanded Universities (Bar Graph) */}
        <BarGraphCard
          title="University Demand Volume (Bar Graph)"
          subtitle="Most demanded universities by incoming students"
          items={universityDemandBarData}
          primaryLabel="Total Leads"
          secondaryLabel="Admissions"
        />
      </div>

      {/* FULL STATE-BY-STATE DETAILED AUDIT TABLE */}
      <div className="p-4 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 shadow-md space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
              <Building2 className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />
              <span>Complete State-wise Lead, Seat & University Demand Registry</span>
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Granular performance matrix across all states with leads registered in the CRM.
            </p>
          </div>
          <span className="text-xs text-zinc-500 dark:text-zinc-400 font-mono">
            {Array.from(stateStats.values()).filter((s) => s.leadsCount > 0).length} States Active
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-50 dark:bg-black/80 text-zinc-500 dark:text-zinc-400 text-[11px] uppercase font-bold border-b border-zinc-200 dark:border-zinc-800">
              <tr>
                <th className="py-2.5 px-3">State</th>
                <th className="py-2.5 px-3">Zone</th>
                <th className="py-2.5 px-3">Leads</th>
                <th className="py-2.5 px-3">Admissions</th>
                <th className="py-2.5 px-3">Conversion</th>
                <th className="py-2.5 px-3">Top Demanded University</th>
                <th className="py-2.5 px-3">Tuition Revenue</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {Array.from(stateStats.entries())
                .filter(([_, s]) => s.leadsCount > 0)
                .sort((a, b) => b[1].leadsCount - a[1].leadsCount)
                .map(([id, s]) => {
                  const meta = INDIA_STATES.find(
                    (st) => st.id.toLowerCase() === id.toLowerCase()
                  );
                  const topUniv = Array.from(s.univDemand.entries()).sort(
                    (a, b) => b[1] - a[1]
                  )[0];
                  const conversion =
                    s.leadsCount > 0 ? ((s.admissionsCount / s.leadsCount) * 100).toFixed(0) : '0';

                  return (
                    <tr
                      key={id}
                      className="hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900/40 transition-colors cursor-pointer"
                      onClick={() => setSelectedStateId(meta?.id || null)}
                    >
                      <td className="py-2.5 px-3 font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" />
                        <span>{s.stateName}</span>
                      </td>
                      <td className="py-2.5 px-3 text-zinc-500 dark:text-zinc-400 font-mono">
                        {meta?.zone || 'East'}
                      </td>
                      <td className="py-2.5 px-3 font-bold text-zinc-700 dark:text-zinc-200 font-mono">
                        {s.leadsCount}
                      </td>
                      <td className="py-2.5 px-3 font-bold text-zinc-700 dark:text-zinc-200 font-mono">
                        {s.admissionsCount}
                      </td>
                      <td className="py-2.5 px-3 font-mono text-zinc-700 dark:text-zinc-200">
                        {conversion}%
                      </td>
                      <td className="py-2.5 px-3 text-zinc-800 dark:text-zinc-100 font-medium">
                        {topUniv ? `${topUniv[0]} (${topUniv[1]})` : 'N/A'}
                      </td>
                      <td className="py-2.5 px-3 font-mono text-zinc-600 dark:text-zinc-300 dark:text-zinc-400 font-bold">
                        ₹{(s.revenue / 100000).toFixed(2)}L
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedStateId(meta?.id || null);
                          }}
                          className="px-2 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-[11px] text-zinc-800 dark:text-zinc-100 font-medium"
                        >
                          Drill Down →
                        </button>
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
