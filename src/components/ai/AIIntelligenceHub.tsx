'use client'

import React, { useState, useEffect } from 'react';
import { useCRM } from '../../context/CRMContext';
import {
  getAdminApiKeys,
  saveAdminApiKeys,
  getPartnerApiKey,
  savePartnerApiKey,
  testGeminiApiKey,
  generateCRMIntelligence,
  AIResponseResult,
} from '../../services/geminiService';
import {
  Sparkles,
  Key,
  ShieldCheck,
  Send,
  Loader2,
  Copy,
  Check,
  RefreshCw,
  BarChart3,
  Flame,
  Coins,
  FileCheck2,
  GraduationCap,
  HelpCircle,
  AlertCircle,
  CheckCircle2,
  Plus,
  Trash2,
  Lock,
} from 'lucide-react';

export const AIIntelligenceHub: React.FC = () => {
  const {
    currentUser,
    leads,
    universities,
    courses,
    partners,
    commissions,
    filteredLeadsForUser,
  } = useCRM();

  const isAdmin = currentUser.role === 'SUPER_ADMIN' || currentUser.role === 'ADMIN';
  const isPartner = currentUser.role === 'B2B_PARTNER';

  // Key management state
  const [adminKeys, setAdminKeys] = useState<string[]>([]);
  const [newKeyInput, setNewKeyInput] = useState<string>('');
  const [partnerKey, setPartnerKey] = useState<string>('');
  const [isKeyTesting, setIsKeyTesting] = useState(false);
  const [keyTestFeedback, setKeyTestFeedback] = useState<{ success: boolean; message: string } | null>(null);
  const [showKeyManager, setShowKeyManager] = useState(false);

  // AI Prompt & Response State
  const [customPrompt, setCustomPrompt] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [activeReportTitle, setActiveReportTitle] = useState<string>('CRM Strategy & Admissions Audit');
  const [aiResult, setAiResult] = useState<AIResponseResult | null>(null);
  const [copiedResponse, setCopiedResponse] = useState(false);

  // Initialize keys on mount
  useEffect(() => {
    if (isAdmin) {
      setAdminKeys(getAdminApiKeys());
    } else if (isPartner) {
      setPartnerKey(getPartnerApiKey(currentUser.partnerId || currentUser.id));
    }
  }, [currentUser, isAdmin, isPartner]);

  // Initial report generation if empty
  useEffect(() => {
    if (!aiResult && leads.length > 0) {
      runQuickReport(
        isPartner
          ? 'Provide a comprehensive progress report for my submitted students, highlight who needs urgent follow-up, and recommend exact steps to clear their document or fee requirements.'
          : 'Provide a strategic executive audit of the Vidya Marg CRM admissions funnel, calculate total projected revenue, identify bottlenecks in documents and fees, and provide top 3 tactical actions.',
        isPartner ? 'My Students Admission Progress & P-Share Report' : 'Executive Pipeline & Revenue Forecast'
      );
    }
  }, []);

  const handleSaveAdminKey = () => {
    if (!newKeyInput.trim()) return;
    if (adminKeys.length >= 5) {
      alert('You can store up to 5 Gemini API keys in the failover pool.');
      return;
    }
    const updated = [...adminKeys, newKeyInput.trim()];
    setAdminKeys(updated);
    saveAdminApiKeys(updated);
    setNewKeyInput('');
    setKeyTestFeedback({ success: true, message: `Key #${updated.length} added to failover pool.` });
  };

  const handleRemoveAdminKey = (index: number) => {
    const updated = adminKeys.filter((_, idx) => idx !== index);
    setAdminKeys(updated);
    saveAdminApiKeys(updated);
  };

  const handleSavePartnerKey = () => {
    savePartnerApiKey(currentUser.partnerId || currentUser.id, partnerKey);
    setKeyTestFeedback({ success: true, message: 'Private Partner Gemini API key saved securely.' });
  };

  const handleTestKey = async (key: string) => {
    setIsKeyTesting(true);
    setKeyTestFeedback(null);
    const result = await testGeminiApiKey(key);
    setIsKeyTesting(false);
    setKeyTestFeedback(result);
  };

  const runQuickReport = async (promptText: string, reportName: string) => {
    setIsGenerating(true);
    setActiveReportTitle(reportName);
    try {
      const response = await generateCRMIntelligence({
        prompt: promptText,
        reportType: reportName,
        user: currentUser,
        leads,
        universities,
        courses,
        partners,
        commissions,
      });
      setAiResult(response);
    } catch (e: any) {
      console.error(e);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customPrompt.trim()) return;
    runQuickReport(customPrompt.trim(), 'Custom Intelligence Query');
    setCustomPrompt('');
  };

  const copyToClipboard = () => {
    if (!aiResult) return;
    navigator.clipboard.writeText(aiResult.text);
    setCopiedResponse(true);
    setTimeout(() => setCopiedResponse(false), 2000);
  };

  return (
    <div className="space-y-4 pb-8">
      {/* Top Banner - Compact */}
      <div className="bg-[var(--vm-surface)] p-3 sm:p-3.5 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-2.5">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 flex items-center justify-center">
              <Sparkles className="w-3.5 h-3.5" />
            </div>
            <h1 className="text-sm sm:text-base font-extrabold text-zinc-900 dark:text-zinc-50 tracking-tight">
              {isPartner ? 'Partner AI Intelligence Assistant' : 'Vidya Marg Strategic AI Engine'}
            </h1>
            <span className="text-[10px] px-2 py-0.2 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 font-bold border border-zinc-200 dark:border-zinc-800">
              Gemini 3.8 Flash
            </span>
          </div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            {isPartner
              ? 'AI-powered admissions insights, strictly isolated to your own students using your private API key.'
              : 'Admissions forecasting, bottleneck recovery, tactical objection handling & live 5-key API failover pool.'}
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 self-start md:self-auto flex-wrap">
          <button
            onClick={() => setShowKeyManager(!showKeyManager)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-100 border border-zinc-300 dark:border-zinc-700 text-xs font-semibold transition-all active:scale-95"
          >
            <Key className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" />
            <span>{isPartner ? 'My API Key' : `API Keys (${adminKeys.length}/5)`}</span>
          </button>

          <div className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-200 text-[11px] font-mono">
            <Lock className="w-3 h-3" />
            <span>Strict Isolation Active</span>
          </div>
        </div>
      </div>

      {/* Security & Data Privacy Verification Banner */}
      <div className="p-2.5 sm:p-3 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-700 dark:text-zinc-200 space-y-1.5">
        <div className="flex items-center gap-2 text-zinc-700 dark:text-zinc-200 font-bold text-[11px]">
          <ShieldCheck className="w-4 h-4" />
          <span>Privacy & Sensitive Data Isolation Guarantee</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-[11px] text-zinc-500 dark:text-zinc-400">
          <div className="p-2 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800">
            <strong className="text-zinc-900 dark:text-zinc-50 block text-[10px] uppercase font-mono text-zinc-700 dark:text-zinc-200 mb-0.5">
              1. Key Separation
            </strong>
            B2B Partners configure their own API key. Vidya Marg central admin keys are never exposed or shared with partners.
          </div>
          <div className="p-2 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800">
            <strong className="text-zinc-900 dark:text-zinc-50 block text-[10px] uppercase font-mono text-zinc-700 dark:text-zinc-200 mb-0.5">
              2. Zero Data Leakage
            </strong>
            Partners can query ONLY their own submitted students. Records of other agencies, direct leads, and internal margins are completely blocked.
          </div>
          <div className="p-2 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800">
            <strong className="text-zinc-900 dark:text-zinc-50 block text-[10px] uppercase font-mono text-zinc-600 dark:text-zinc-300 mb-0.5">
              3. Admin 5-Key Failover
            </strong>
            Central CRM supports up to 5 Gemini keys in a pool with automatic failover rotation if quota is reached.
          </div>
        </div>
      </div>

      {/* API Key Management Box (Collapsible / Toggleable) */}
      {showKeyManager && (
        <div className="p-4 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-3.5 animate-fadeIn shadow-lg">
          <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-2">
            <div className="flex items-center gap-2">
              <Key className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />
              <h2 className="text-xs font-bold text-zinc-900 dark:text-zinc-50">
                {isPartner ? 'Partner Private Gemini API Key' : 'Central Admin Multi-Key Pool (Up to 5 Keys)'}
              </h2>
            </div>
            <button
              onClick={() => setShowKeyManager(false)}
              className="text-xs text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50"
            >
              Close
            </button>
          </div>

          {isPartner ? (
            /* B2B Partner Key Configuration (Must use their own key) */
            <div className="space-y-3">
              <div className="p-3 rounded-xl bg-zinc-50 dark:bg-black/80 border border-zinc-200 dark:border-zinc-800 space-y-1.5">
                <div className="flex items-center gap-1.5 text-xs font-bold text-zinc-700 dark:text-zinc-200">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Strict Data & API Key Privacy Guaranteed</span>
                </div>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  As a B2B Partner, you configure your own Google Gemini API key. Vidya Marg&apos;s internal keys are never used for partner queries, and you will never receive sensitive details regarding any other consultancy or university commission.
                </p>
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold text-zinc-700 dark:text-zinc-200">
                  Enter Your Google Gemini API Key:
                </label>
                <div className="flex gap-2">
                  <input
                    type="password"
                    placeholder="AIzaSy..."
                    value={partnerKey}
                    onChange={(e) => setPartnerKey(e.target.value)}
                    className="flex-1 bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-1.5 text-xs text-zinc-900 dark:text-zinc-50 font-mono focus:outline-none focus:border-blue-500/50"
                  />
                  <button
                    onClick={handleSavePartnerKey}
                    className="px-3.5 py-1.5 rounded-xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black font-bold text-xs hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900"
                  >
                    Save Key
                  </button>
                  <button
                    onClick={() => handleTestKey(partnerKey)}
                    disabled={isKeyTesting || !partnerKey}
                    className="px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 text-xs font-semibold hover:bg-zinc-200 dark:bg-zinc-800 disabled:opacity-50"
                  >
                    {isKeyTesting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : 'Test Key'}
                  </button>
                </div>
                <p className="text-[10px] text-zinc-500 dark:text-zinc-400">
                  Get a free key from Google AI Studio: <a href="https://aistudio.google.com/" target="_blank" rel="noreferrer" className="text-zinc-700 dark:text-zinc-200 underline">aistudio.google.com</a>
                </p>
              </div>
            </div>
          ) : (
            /* Admin Multi-Key Pool (Up to 5 keys with failover) */
            <div className="space-y-3">
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Configure up to <strong>5 Gemini API Keys</strong> for the central CRM. If a key hits rate limits or quota, the AI engine automatically rotates to the next available key.
              </p>

              {/* Existing Keys List */}
              <div className="space-y-2">
                {adminKeys.length === 0 ? (
                  <div className="text-xs text-zinc-500 dark:text-zinc-400 p-3 bg-zinc-50 dark:bg-black rounded-xl border border-zinc-200 dark:border-zinc-800 text-center">
                    No custom keys added yet. System is operating on default fallback environment key.
                  </div>
                ) : (
                  adminKeys.map((k, idx) => (
                    <div
                      key={idx}
                      className="p-2.5 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="flex items-center gap-2">
                        <span className="w-5 h-5 rounded-md bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 font-bold flex items-center justify-center text-[10px]">
                          #{idx + 1}
                        </span>
                        <span className="font-mono text-zinc-700 dark:text-zinc-200">
                          {k.slice(0, 8)}••••••••{k.slice(-4)}
                        </span>
                        <span className="text-[10px] px-1.5 py-0.2 rounded bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800">
                          Active Pool
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleTestKey(k)}
                          className="px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 text-[11px]"
                        >
                          Test
                        </button>
                        <button
                          onClick={() => handleRemoveAdminKey(idx)}
                          className="p-1 text-zinc-500 dark:text-zinc-400 hover:text-red-600"
                          title="Remove key"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Add New Key (Up to 5) */}
              {adminKeys.length < 5 && (
                <div className="flex gap-2 pt-1">
                  <input
                    type="password"
                    placeholder="Add Gemini API Key (e.g. AIzaSy...)"
                    value={newKeyInput}
                    onChange={(e) => setNewKeyInput(e.target.value)}
                    className="flex-1 bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-1.5 text-xs text-zinc-900 dark:text-zinc-50 font-mono focus:outline-none focus:border-blue-500/50"
                  />
                  <button
                    onClick={handleSaveAdminKey}
                    className="flex items-center gap-1 px-3.5 py-1.5 rounded-xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black font-bold text-xs hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Key</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Key Validation Feedback */}
          {keyTestFeedback && (
            <div
              className={`p-2.5 rounded-xl text-xs flex items-center gap-2 ${
                keyTestFeedback.success
                  ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800'
                  : 'bg-red-50 text-red-600 border border-red-200'
              }`}
            >
              {keyTestFeedback.success ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 text-zinc-700 dark:text-zinc-200" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
              )}
              <span>{keyTestFeedback.message}</span>
            </div>
          )}
        </div>
      )}

      {/* 1-Click Quick Intelligence Reports Bar */}
      <div className="space-y-1.5">
        <div className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider px-1">
          1-Click Instant CRM Reports:
        </div>
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs scrollbar-none">
          {isAdmin ? (
            <>
              <button
                onClick={() =>
                  runQuickReport(
                    'Generate an Executive Business Analytics & Revenue Leakage Audit with funnel throughput metrics, conversion velocity, drop-off diagnosis, B2B partner vs direct attribution, and 48-hour tactical calling scripts.',
                    'Executive Business Analytics & Revenue Audit'
                  )
                }
                disabled={isGenerating}
                className="px-3 py-1.5 rounded-xl bg-[var(--vm-surface)] hover:from-zinc-800 hover:to-zinc-700 text-zinc-800 dark:text-zinc-100 border border-zinc-200 dark:border-zinc-800 font-bold flex items-center gap-1.5 shrink-0 transition-colors shadow-sm"
              >
                <BarChart3 className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" />
                <span>Executive Business Analytics Audit</span>
              </button>

              <button
                onClick={() =>
                  runQuickReport(
                    'Provide a complete admissions funnel health audit, analyze conversion rates across universities, highlight document and fee pending counts, and recommend 3 tactical interventions.',
                    'Admissions Funnel Health Audit'
                  )
                }
                disabled={isGenerating}
                className="px-3 py-1.5 rounded-xl bg-white dark:bg-zinc-950 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 border border-zinc-200 dark:border-zinc-800 font-semibold flex items-center gap-1.5 shrink-0 transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5 text-zinc-600 dark:text-zinc-300" />
                <span>Admissions Funnel Health</span>
              </button>

              <button
                onClick={() =>
                  runQuickReport(
                    'Analyze all leads with HOT and WARM scores, predict which students have highest closing probability today, and draft specific objection-handling talking points.',
                    'Hot Leads Closing Predictor'
                  )
                }
                disabled={isGenerating}
                className="px-3 py-1.5 rounded-xl bg-white dark:bg-zinc-950 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 border border-zinc-200 dark:border-zinc-800 font-semibold flex items-center gap-1.5 shrink-0 transition-colors"
              >
                <Flame className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" />
                <span>Hot Leads Closing Predictor</span>
              </button>

              <button
                onClick={() =>
                  runQuickReport(
                    'Review all students in FEE_PENDING stage. Calculate expected tuition recovery and generate a zero-interest EMI financing conversion strategy via GrayQuest & Avanse.',
                    'Fee Recovery & EMI Financing Plan'
                  )
                }
                disabled={isGenerating}
                className="px-3 py-1.5 rounded-xl bg-white dark:bg-zinc-950 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 border border-zinc-200 dark:border-zinc-800 font-semibold flex items-center gap-1.5 shrink-0 transition-colors"
              >
                <Coins className="w-3.5 h-3.5 text-zinc-600 dark:text-zinc-300 dark:text-zinc-400" />
                <span>Fee Recovery & EMI Strategy</span>
              </button>

              <button
                onClick={() =>
                  runQuickReport(
                    'Compare Amity University Online MBA vs Chandigarh University MBA in terms of eligibility, tuition fee, semester structure, and placement assistance.',
                    'University MBA Comparison Matrix'
                  )
                }
                disabled={isGenerating}
                className="px-3 py-1.5 rounded-xl bg-white dark:bg-zinc-950 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 border border-zinc-200 dark:border-zinc-800 font-semibold flex items-center gap-1.5 shrink-0 transition-colors"
              >
                <GraduationCap className="w-3.5 h-3.5 text-zinc-600 dark:text-zinc-300" />
                <span>Amity vs CU MBA Matrix</span>
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() =>
                  runQuickReport(
                    'Analyze all my submitted students, calculate total earned and pipeline P-Share, and provide priority advice on which students to call today.',
                    'My Student Portfolio & P-Share Audit'
                  )
                }
                disabled={isGenerating}
                className="px-3 py-1.5 rounded-xl bg-white dark:bg-zinc-950 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 border border-zinc-200 dark:border-zinc-800 font-semibold flex items-center gap-1.5 shrink-0 transition-colors"
              >
                <Coins className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" />
                <span>My Payout & Portfolio Audit</span>
              </button>

              <button
                onClick={() =>
                  runQuickReport(
                    'Check my students in document verification and fee pending stages. Give me step-by-step WhatsApp messages to help them complete university registration.',
                    'Student Conversion Action Plan'
                  )
                }
                disabled={isGenerating}
                className="px-3 py-1.5 rounded-xl bg-white dark:bg-zinc-950 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 border border-zinc-200 dark:border-zinc-800 font-semibold flex items-center gap-1.5 shrink-0 transition-colors"
              >
                <FileCheck2 className="w-3.5 h-3.5 text-zinc-600 dark:text-zinc-300" />
                <span>Document & Fee Clearing Plan</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Free-form AI Query Console */}
      <form onSubmit={handleCustomSubmit} className="relative">
        <input
          type="text"
          placeholder={
            isPartner
              ? 'Ask anything about your students (e.g. "Which student needs fees paid?", "How to pitch Manipal MBA?")...'
              : 'Ask anything about CRM data (e.g. "Summarize today\'s revenue", "Who has pending documents in Bihar?")...'
          }
          value={customPrompt}
          onChange={(e) => setCustomPrompt(e.target.value)}
          disabled={isGenerating}
          className="w-full bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg pl-4 pr-24 py-3 text-xs text-zinc-900 dark:text-zinc-50 placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:border-blue-500/50 shadow-inner"
        />
        <button
          type="submit"
          disabled={isGenerating || !customPrompt.trim()}
          className="absolute right-2 top-2 px-3.5 py-1.5 rounded-xl bg-[var(--vm-surface)] hover:from-zinc-800 hover:to-zinc-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-md disabled:opacity-40 transition-all active:scale-95"
        >
          {isGenerating ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <>
              <Send className="w-3.5 h-3.5" />
              <span>Ask AI</span>
            </>
          )}
        </button>
      </form>

      {/* Report Output Display Card - Compact & Clean */}
      <div className="p-4 sm:p-5 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 shadow-xl space-y-3">
        {/* Output Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-200 dark:border-zinc-800 pb-3">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-zinc-100 dark:bg-zinc-900 animate-pulse"></div>
            <h2 className="text-sm font-bold text-zinc-900 dark:text-zinc-50 tracking-tight">{activeReportTitle}</h2>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {aiResult?.isolationNotice && (
              <span className="text-[10px] text-zinc-700 dark:text-zinc-200 bg-zinc-100 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 px-2 py-0.5 rounded-md font-mono">
                {aiResult.isolationNotice}
              </span>
            )}

            <button
              onClick={copyToClipboard}
              disabled={!aiResult || isGenerating}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 text-xs font-semibold transition-colors disabled:opacity-50"
            >
              {copiedResponse ? (
                <>
                  <Check className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" />
                  <span className="text-zinc-700 dark:text-zinc-200">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Report</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Output Body */}
        {isGenerating ? (
          <div className="py-16 flex flex-col items-center justify-center gap-3 text-center">
            <Loader2 className="w-8 h-8 text-zinc-700 dark:text-zinc-200 animate-spin" />
            <div className="text-xs font-semibold text-zinc-700 dark:text-zinc-200">
              Analyzing CRM database with Gemini 3.8 Flash...
            </div>
            <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
              Applying role isolation constraints & aggregating real-time metrics
            </div>
          </div>
        ) : aiResult ? (
          <div className="prose prose-invert max-w-none text-xs text-zinc-800 dark:text-zinc-100 leading-relaxed space-y-2 whitespace-pre-wrap select-text font-sans">
            {aiResult.text}
          </div>
        ) : (
          <div className="py-12 text-center text-xs text-zinc-500 dark:text-zinc-400">
            Click any quick report button above or type a custom query to generate AI intelligence.
          </div>
        )}
      </div>
    </div>
  );
};
