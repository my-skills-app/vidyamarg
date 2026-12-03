'use client'

import React, { useState, useEffect } from 'react';
import {
  WhatsAppCampaign,
  CampaignRecipient,
  RecipientStatus,
} from '../../../types/whatsappScheduler';
import {
  whatsappSchedulerService,
  generateWhatsAppWebUrl,
  generateWhatsAppAppUrl,
} from '../../../services/whatsappSchedulerService';
import { User } from '../../../types/crm';
import { useWhatsAppGateway } from '../../../services/whatsappGateway';
import {
  X,
  Play,
  Pause,
  RotateCcw,
  SkipForward,
  CheckCheck,
  AlertTriangle,
  ExternalLink,
  Laptop,
  Smartphone,
  CheckCircle,
  Clock,
  Send,
  Eye,
  Paperclip,
  Image,
  Video,
  FileText,
  Link,
  ShieldAlert,
  Info,
} from 'lucide-react';

interface QueueExecutionModalProps {
  campaign: WhatsAppCampaign;
  currentUser: User;
  onClose: () => void;
  onCampaignUpdated: (updated: WhatsAppCampaign) => void;
  onShowReport: (campaign: WhatsAppCampaign) => void;
}

export const QueueExecutionModal: React.FC<QueueExecutionModalProps> = ({
  campaign,
  currentUser,
  onClose,
  onCampaignUpdated,
  onShowReport,
}) => {
  const gw = useWhatsAppGateway();
  const [currentRecipients, setCurrentRecipients] = useState<CampaignRecipient[]>(campaign.recipients);
  const [currentIndex, setCurrentIndex] = useState<number>(() => {
    const firstPending = campaign.recipients.findIndex((r) =>
      ['PENDING', 'SCHEDULED', 'READY_FOR_REVIEW'].includes(r.status)
    );
    return firstPending !== -1 ? firstPending : 0;
  });

  const [isAutoPacingActive, setIsAutoPacingActive] = useState<boolean>(false);
  const [countdownRemaining, setCountdownRemaining] = useState<number>(campaign.cadenceSeconds || 4);
  const [dispatchMode, setDispatchMode] = useState<'web' | 'app'>('web');
  const [connectionState, setConnectionState] = useState<
    'NOT_CONNECTED' | 'WEB_OPENED' | 'AWAITING_LOGIN' | 'READY' | 'DISCONNECTED'
  >('READY');

  const [showFailureReasonModal, setShowFailureReasonModal] = useState<boolean>(false);
  const [failureReasonText, setFailureReasonText] = useState<string>('Number not registered on WhatsApp');

  const currentRecipient: CampaignRecipient | undefined = currentRecipients[currentIndex];

  const sentCount = currentRecipients.filter((r) =>
    ['CONFIRMED_SENT', 'DELIVERY_CONFIRMED'].includes(r.status)
  ).length;
  const attemptedCount = currentRecipients.filter((r) => r.status === 'SEND_ATTEMPTED').length;
  const skippedCount = currentRecipients.filter((r) => r.status === 'SKIPPED').length;
  const failedCount = currentRecipients.filter((r) => r.status === 'FAILED').length;
  const remainingCount = currentRecipients.filter((r) =>
    ['PENDING', 'SCHEDULED', 'READY_FOR_REVIEW'].includes(r.status)
  ).length;
  const totalCount = currentRecipients.length;

  const progressPercent = totalCount > 0 ? Math.round((sentCount / totalCount) * 100) : 0;

  // Auto-pacing interval loop
  useEffect(() => {
    if (!isAutoPacingActive) return;

    if (!currentRecipient || !['PENDING', 'SCHEDULED', 'READY_FOR_REVIEW'].includes(currentRecipient.status)) {
      const nextPending = currentRecipients.findIndex(
        (r, i) => i >= currentIndex && ['PENDING', 'SCHEDULED', 'READY_FOR_REVIEW'].includes(r.status)
      );
      if (nextPending !== -1) {
        setCurrentIndex(nextPending);
        setCountdownRemaining(campaign.cadenceSeconds || 4);
      } else {
        setIsAutoPacingActive(false);
        return;
      }
    }

    const timer = setInterval(() => {
      setCountdownRemaining((prev) => {
        if (prev <= 1) {
          handleOpenChatForRecipient(currentIndex);
          return campaign.cadenceSeconds || 4;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isAutoPacingActive, currentIndex, currentRecipients, campaign.cadenceSeconds]);

  // Open WhatsApp Web for specific recipient
  const handleOpenChatForRecipient = (index: number) => {
    const target = currentRecipients[index];
    if (!target) return;

    // Linked WhatsApp is connected: send directly from the server (paced, daily-capped), no browser tab needed
    if (gw.connected) {
      void gw.client
        .sendText(target.cleanDigits, target.personalizedMessage)
        .then(() => {
          const ok = whatsappSchedulerService.updateRecipientStatus(campaign.id, target.id, 'CONFIRMED_SENT', currentUser.name, currentUser.role, {
            note: 'Sent through the linked WhatsApp number (accepted by WhatsApp servers)',
          });
          if (ok) {
            setCurrentRecipients(ok.recipients);
            onCampaignUpdated(ok);
          }
        })
        .catch((err: any) => {
          const failed = whatsappSchedulerService.updateRecipientStatus(campaign.id, target.id, 'SEND_ATTEMPTED', currentUser.name, currentUser.role, {
            note: `Send failed: ${err?.message || 'unknown error'}`,
          });
          if (failed) {
            setCurrentRecipients(failed.recipients);
            onCampaignUpdated(failed);
          }
        });
      return;
    }

    const url =
      dispatchMode === 'web'
        ? generateWhatsAppWebUrl(target.cleanDigits, target.personalizedMessage)
        : generateWhatsAppAppUrl(target.cleanDigits, target.personalizedMessage);

    try {
      window.open(url, '_blank');
      setConnectionState('WEB_OPENED');
    } catch (e) {
      console.error(e);
    }

    // Mark as OPENED_IN_WHATSAPP (Strict: NOT confirmed sent!)
    const updated = whatsappSchedulerService.updateRecipientStatus(
      campaign.id,
      target.id,
      'OPENED_IN_WHATSAPP',
      currentUser.name,
      currentUser.role,
      { note: `Opened in ${dispatchMode === 'web' ? 'WhatsApp Web' : 'WhatsApp App'} for operator review` }
    );

    if (updated) {
      setCurrentRecipients(updated.recipients);
      onCampaignUpdated(updated);
    }
  };

  // Mark Attempted
  const handleMarkAttempted = () => {
    if (!currentRecipient) return;
    const updated = whatsappSchedulerService.updateRecipientStatus(
      campaign.id,
      currentRecipient.id,
      'SEND_ATTEMPTED',
      currentUser.name,
      currentUser.role,
      { note: 'Operator pressed send button in WhatsApp Web; confirmation pending' }
    );
    if (updated) {
      setCurrentRecipients(updated.recipients);
      onCampaignUpdated(updated);
      moveToNextRecipient();
    }
  };

  // Mark Confirmed Sent (Verified by Operator)
  const handleMarkConfirmedSent = () => {
    if (!currentRecipient) return;
    const updated = whatsappSchedulerService.updateRecipientStatus(
      campaign.id,
      currentRecipient.id,
      'CONFIRMED_SENT',
      currentUser.name,
      currentUser.role,
      { note: 'Operator confirmed message sent with blue single/double tick or delivery in chat' }
    );
    if (updated) {
      setCurrentRecipients(updated.recipients);
      onCampaignUpdated(updated);
      moveToNextRecipient();
    }
  };

  // Skip Contact
  const handleSkipRecipient = () => {
    if (!currentRecipient) return;
    const updated = whatsappSchedulerService.updateRecipientStatus(
      campaign.id,
      currentRecipient.id,
      'SKIPPED',
      currentUser.name,
      currentUser.role,
      { note: 'Operator chose to skip student' }
    );
    if (updated) {
      setCurrentRecipients(updated.recipients);
      onCampaignUpdated(updated);
      moveToNextRecipient();
    }
  };

  // Mark Failed
  const handleConfirmFailed = () => {
    if (!currentRecipient) return;
    const updated = whatsappSchedulerService.updateRecipientStatus(
      campaign.id,
      currentRecipient.id,
      'FAILED',
      currentUser.name,
      currentUser.role,
      { errorReason: failureReasonText, note: failureReasonText }
    );
    setShowFailureReasonModal(false);
    if (updated) {
      setCurrentRecipients(updated.recipients);
      onCampaignUpdated(updated);
      moveToNextRecipient();
    }
  };

  const moveToNextRecipient = () => {
    if (currentIndex + 1 < currentRecipients.length) {
      setCurrentIndex(currentIndex + 1);
      setCountdownRemaining(campaign.cadenceSeconds || 4);
    } else {
      setIsAutoPacingActive(false);
      // Campaign execution finished
      const updatedCamp = whatsappSchedulerService.getCampaignById(campaign.id);
      if (updatedCamp) {
        onCampaignUpdated(updatedCamp);
        onShowReport(updatedCamp);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-zinc-50 dark:bg-black/85 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 animate-fadeIn">
      <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl max-w-5xl w-full flex flex-col max-h-[92vh] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="shrink-0 p-4 sm:p-5 border-b border-zinc-200 dark:border-zinc-800 bg-[var(--vm-surface)] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center font-bold">
              <Laptop className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-extrabold text-base text-zinc-900 dark:text-zinc-50">{campaign.name}</h3>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 font-mono font-bold border border-zinc-200 dark:border-zinc-800">
                  Non-API WhatsApp Web Desk
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-100 font-mono">
                  {sentCount} / {totalCount} Sent ({progressPercent}%)
                </span>
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                Operator-Assisted 1-by-1 Queue. Browser opens WhatsApp Web; operator reviews and confirms dispatch.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Dispatch Mode Switcher */}
            <div className="hidden sm:flex items-center bg-zinc-50 dark:bg-black p-1 rounded-xl border border-zinc-200 dark:border-zinc-800 text-xs">
              <button
                type="button"
                onClick={() => setDispatchMode('web')}
                className={`px-2.5 py-1 rounded-lg font-bold flex items-center gap-1 transition-colors ${
                  dispatchMode === 'web' ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black' : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50'
                }`}
              >
                <Laptop className="w-3 h-3" />
                <span>Web</span>
              </button>
              <button
                type="button"
                onClick={() => setDispatchMode('app')}
                className={`px-2.5 py-1 rounded-lg font-bold flex items-center gap-1 transition-colors ${
                  dispatchMode === 'app' ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black' : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50'
                }`}
              >
                <Smartphone className="w-3 h-3" />
                <span>App</span>
              </button>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-xl text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900 transition-colors"
              title="Close Queue"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Safety Disclaimer Banner */}
        <div className="shrink-0 px-4 py-2 bg-zinc-100 dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-3 text-xs text-zinc-800 dark:text-zinc-100">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 shrink-0 text-zinc-700 dark:text-zinc-200" />
            <span>
              <strong>Compliance Protocol:</strong> Only operator-confirmed messages are counted as sent. Opening chat does NOT equal delivery.
            </span>
          </div>
          <span className="text-[10px] font-mono text-zinc-500 dark:text-zinc-400 hidden sm:inline">
            Non-API Safe Pacing: {campaign.cadenceSeconds}s
          </span>
        </div>

        {/* Progress Bar */}
        <div className="shrink-0 px-4 py-2 bg-zinc-50 dark:bg-black/70 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-3 text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">
            <span className="text-zinc-700 dark:text-zinc-200 font-bold font-mono">✓ {sentCount} Confirmed</span>
            <span>•</span>
            <span className="text-zinc-600 dark:text-zinc-300 font-mono">⌛ {attemptedCount} Attempted</span>
            <span>•</span>
            <span className="text-zinc-500 dark:text-zinc-400 font-mono">⏭ {skippedCount} Skipped</span>
            <span>•</span>
            <span className="text-red-600 font-mono">✕ {failedCount} Failed</span>
            <span>•</span>
            <span className="text-zinc-700 dark:text-zinc-200 font-mono">⏳ {remainingCount} Remaining</span>
          </div>
          <div className="w-32 bg-white dark:bg-zinc-950 h-2 rounded-full overflow-hidden border border-zinc-200 dark:border-zinc-800">
            <div
              className="bg-[var(--vm-surface)] h-full transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Main Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left Column (7 cols): Active Recipient & Dispatch Console */}
          <div className="lg:col-span-7 space-y-4">
            {currentRecipient ? (
              <div className="p-4 sm:p-5 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 space-y-4 shadow-xl">
                {/* Student Header */}
                <div className="flex items-start justify-between gap-3 pb-3 border-b border-zinc-200 dark:border-zinc-800">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-lg bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center font-black text-lg">
                      {currentRecipient.studentName.charAt(0)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-extrabold text-base text-zinc-900 dark:text-zinc-50">{currentRecipient.studentName}</h4>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white dark:bg-zinc-950 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800 font-bold">
                          {currentRecipient.studentId}
                        </span>
                      </div>
                      <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 font-mono">
                        <strong className="text-zinc-700 dark:text-zinc-200">{currentRecipient.phone}</strong> • {currentRecipient.courseName}
                      </div>
                      <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                        Uni: {currentRecipient.universityName} • Counselor: {currentRecipient.counsellorName}
                      </div>
                    </div>
                  </div>

                  <span
                    className={`text-[10px] font-mono px-2 py-1 rounded-full font-bold border ${
                      currentRecipient.status === 'CONFIRMED_SENT'
                        ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border-zinc-200 dark:border-zinc-800'
                        : currentRecipient.status === 'OPENED_IN_WHATSAPP'
                        ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border-zinc-200 dark:border-zinc-800'
                        : currentRecipient.status === 'SEND_ATTEMPTED'
                        ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 border-zinc-200 dark:border-zinc-800'
                        : currentRecipient.status === 'FAILED'
                        ? 'bg-red-500/20 text-red-600 border-red-200'
                        : 'bg-white dark:bg-zinc-950 text-zinc-500 dark:text-zinc-400 border-zinc-200 dark:border-zinc-800'
                    }`}
                  >
                    {currentRecipient.status.replace(/_/g, ' ')}
                  </span>
                </div>

                {/* Personalized Message Preview */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-zinc-700 dark:text-zinc-200 flex items-center gap-1.5">
                      <Send className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200" />
                      <span>Rendered Message (With Variables):</span>
                    </span>
                    <span className="text-[10px] text-zinc-500 dark:text-zinc-400 font-mono">
                      {currentRecipient.personalizedMessage.length} Chars
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs font-sans text-zinc-800 dark:text-zinc-100 whitespace-pre-wrap leading-relaxed max-h-48 overflow-y-auto select-text shadow-inner">
                    {currentRecipient.personalizedMessage}
                  </div>
                </div>

                {/* Attached Media List */}
                {campaign.attachments.length > 0 && (
                  <div className="space-y-1.5 pt-1">
                    <span className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400 flex items-center gap-1">
                      <Paperclip className="w-3 h-3 text-zinc-700 dark:text-zinc-200" />
                      <span>Attached Files ({campaign.attachments.length}):</span>
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {campaign.attachments.map((att) => (
                        <div
                          key={att.id}
                          className="p-2 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-2 text-xs"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            {att.type === 'photo' && <Image className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200 shrink-0" />}
                            {att.type === 'video' && <Video className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200 shrink-0" />}
                            {att.type === 'pdf' && <FileText className="w-3.5 h-3.5 text-red-600 shrink-0" />}
                            {att.type === 'doc' && <FileText className="w-3.5 h-3.5 text-zinc-600 dark:text-zinc-300 shrink-0" />}
                            {att.type === 'link' && <Link className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-200 dark:text-zinc-300 shrink-0" />}
                            <span className="truncate text-[11px] text-zinc-900 dark:text-zinc-50 font-medium">{att.name}</span>
                          </div>
                          {att.url && (
                            <a
                              href={att.url}
                              target="_blank"
                              rel="noreferrer"
                              className="text-[10px] text-zinc-700 dark:text-zinc-200 hover:underline shrink-0"
                            >
                              Open ↗
                            </a>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Primary Action Button Bar */}
                <div className="pt-2 border-t border-zinc-200 dark:border-zinc-800 space-y-2.5">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    {/* Launch WhatsApp button */}
                    <button
                      type="button"
                      onClick={() => handleOpenChatForRecipient(currentIndex)}
                      className="flex-1 min-w-[200px] py-2.5 px-4 rounded-xl bg-[var(--vm-surface)] hover:from-zinc-800 hover:to-zinc-700 text-zinc-900 dark:text-zinc-50 font-black text-xs flex items-center justify-center gap-2 shadow-lg shadow-zinc-200 dark:shadow-black/40 active:scale-95 transition-all"
                    >
                      <Laptop className="w-4 h-4" />
                      <span>1. Open WhatsApp Chat ↗</span>
                    </button>

                    {/* Auto-Pacing Toggle */}
                    {isAutoPacingActive ? (
                      <button
                        type="button"
                        onClick={() => setIsAutoPacingActive(false)}
                        className="py-2.5 px-3 rounded-xl bg-zinc-900 hover:bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black font-bold text-xs flex items-center gap-1.5 transition-colors"
                      >
                        <Pause className="w-3.5 h-3.5 fill-current" />
                        <span>Pause ({countdownRemaining}s)</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setIsAutoPacingActive(true);
                          setCountdownRemaining(campaign.cadenceSeconds || 4);
                        }}
                        className="py-2.5 px-3 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-100 font-bold text-xs flex items-center gap-1.5 border border-zinc-300 dark:border-zinc-700 transition-colors"
                        title="Automatically open next chat after safe interval"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>Auto-Advance</span>
                      </button>
                    )}
                  </div>

                  {/* Manual Operator Confirmation Controls */}
                  <div className="flex items-center justify-between gap-2 flex-wrap pt-1">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={handleSkipRecipient}
                        className="px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 text-xs font-semibold transition-colors"
                      >
                        Skip
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowFailureReasonModal(true)}
                        className="px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-red-50 text-red-600 text-xs font-semibold border border-zinc-200 dark:border-zinc-800 transition-colors"
                      >
                        Mark Failed
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleMarkAttempted}
                        className="px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-100 text-xs font-bold border border-zinc-200 dark:border-zinc-800 transition-colors"
                        title="Mark attempted if you opened chat but waiting for reply"
                      >
                        Attempted
                      </button>

                      <button
                        type="button"
                        onClick={handleMarkConfirmedSent}
                        className="px-4 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-700 text-white text-xs font-black flex items-center gap-1.5 shadow-md shadow-zinc-200 dark:shadow-black/40 transition-all active:scale-95"
                        title="Confirm that message was actually dispatched in WhatsApp"
                      >
                        <CheckCheck className="w-4 h-4" />
                        <span>2. Confirm Sent ✓</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-8 text-center rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 space-y-3">
                <CheckCircle className="w-12 h-12 text-zinc-700 dark:text-zinc-200 mx-auto" />
                <h4 className="font-extrabold text-zinc-900 dark:text-zinc-50 text-base">Campaign Execution Complete!</h4>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-md mx-auto">
                  All recipients in this batch have been processed. You can review the complete execution report.
                </p>
                <button
                  type="button"
                  onClick={() => onShowReport(campaign)}
                  className="px-4 py-2 rounded-xl bg-zinc-900 dark:bg-zinc-100 hover:bg-zinc-900 dark:bg-zinc-100 text-zinc-900 dark:text-zinc-50 font-bold text-xs"
                >
                  View Campaign Report 📊
                </button>
              </div>
            )}
          </div>

          {/* Right Column (5 cols): Recipient Queue Table & Quick Navigator */}
          <div className="lg:col-span-5 space-y-3 flex flex-col">
            <div className="flex items-center justify-between text-xs font-bold text-zinc-700 dark:text-zinc-200 px-1">
              <span>Recipients Queue ({currentRecipients.length})</span>
              <span className="text-[10px] text-zinc-500 dark:text-zinc-400 font-normal">Click student to jump</span>
            </div>

            <div className="space-y-2 flex-1 max-h-[460px] overflow-y-auto pr-1">
              {currentRecipients.map((rec, index) => {
                const isSelected = index === currentIndex;
                const isDone = ['CONFIRMED_SENT', 'DELIVERY_CONFIRMED'].includes(rec.status);
                const isFailed = rec.status === 'FAILED';
                const isSkipped = rec.status === 'SKIPPED';

                return (
                  <div
                    key={rec.id}
                    onClick={() => {
                      setCurrentIndex(index);
                      setCountdownRemaining(campaign.cadenceSeconds || 4);
                    }}
                    className={`p-3 rounded-lg border transition-all cursor-pointer flex items-center justify-between gap-3 text-xs ${
                      isSelected
                        ? 'bg-zinc-50 dark:bg-black border-zinc-300 dark:border-zinc-700 ring-2 ring-zinc-200 dark:ring-zinc-800 shadow-md'
                        : isDone
                        ? 'bg-zinc-50 dark:bg-black/60 border-zinc-200 dark:border-zinc-800 opacity-70'
                        : 'bg-zinc-50 dark:bg-black/90 border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:border-zinc-700'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 ${
                          isDone
                            ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800'
                            : isFailed
                            ? 'bg-red-500/20 text-red-600 border border-red-200'
                            : isSkipped
                            ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400'
                            : isSelected
                            ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 border border-zinc-200 dark:border-zinc-800'
                            : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200'
                        }`}
                      >
                        {isDone ? '✓' : index + 1}
                      </div>

                      <div className="min-w-0">
                        <div className="font-bold text-zinc-900 dark:text-zinc-50 truncate flex items-center gap-1.5">
                          <span className="truncate">{rec.studentName}</span>
                          <span className="text-[9px] font-mono text-zinc-500 dark:text-zinc-400 shrink-0">({rec.studentId})</span>
                        </div>
                        <div className="text-[10px] text-zinc-500 dark:text-zinc-400 truncate font-mono">
                          {rec.phone} • {rec.courseName}
                        </div>
                      </div>
                    </div>

                    <div className="shrink-0 text-right">
                      <span
                        className={`text-[9px] font-mono px-1.5 py-0.5 rounded font-bold border ${
                          isDone
                            ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border-zinc-200 dark:border-zinc-800'
                            : isFailed
                            ? 'bg-zinc-100 dark:bg-zinc-900 text-red-600 border-red-200'
                            : isSkipped
                            ? 'bg-white dark:bg-zinc-950 text-zinc-500 dark:text-zinc-400 border-zinc-200 dark:border-zinc-800'
                            : rec.status === 'OPENED_IN_WHATSAPP'
                            ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border-zinc-200 dark:border-zinc-800'
                            : 'bg-white dark:bg-zinc-950 text-zinc-800 dark:text-zinc-100 border-zinc-200 dark:border-zinc-800'
                        }`}
                      >
                        {rec.status === 'CONFIRMED_SENT' ? 'Sent' : rec.status === 'OPENED_IN_WHATSAPP' ? 'Chat Open' : rec.status}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="shrink-0 p-4 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-black flex items-center justify-between gap-3 flex-wrap">
          <div className="text-xs text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400" />
            <span>Progress auto-saves to CRM backend & localStorage.</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onShowReport(campaign)}
              className="px-3.5 py-2 rounded-xl bg-zinc-900 dark:bg-zinc-100 hover:bg-zinc-900 dark:bg-zinc-100 text-zinc-700 dark:text-zinc-200 dark:text-zinc-300 font-bold text-xs border border-zinc-200 dark:border-zinc-800 transition-colors"
            >
              View Full Report 📊
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 font-bold text-xs transition-colors"
            >
              Close Drawer
            </button>
          </div>
        </div>
      </div>

      {/* Failure Reason Modal */}
      {showFailureReasonModal && (
        <div className="fixed inset-0 z-60 bg-zinc-50 dark:bg-black/90 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-lg max-w-sm w-full p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-2 border-b border-zinc-200 dark:border-zinc-800">
              <h4 className="font-bold text-sm text-zinc-900 dark:text-zinc-50 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-red-600" />
                <span>Mark Delivery Failure</span>
              </h4>
              <button
                type="button"
                onClick={() => setShowFailureReasonModal(false)}
                className="text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <label className="text-zinc-700 dark:text-zinc-200 font-semibold block">Select Failure Reason:</label>
              <select
                value={failureReasonText}
                onChange={(e) => setFailureReasonText(e.target.value)}
                className="w-full p-2 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-300 dark:border-zinc-700 text-xs text-zinc-900 dark:text-zinc-50"
              >
                <option value="Number not registered on WhatsApp">Number not registered on WhatsApp</option>
                <option value="Phone switched off / unreachable">Phone switched off / unreachable</option>
                <option value="Privacy settings block unknown chats">Privacy settings block unknown chats</option>
                <option value="Invalid phone number format">Invalid phone number format</option>
                <option value="Student requested do not contact">Student requested do not contact</option>
                <option value="Other technical browser error">Other technical browser error</option>
              </select>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowFailureReasonModal(false)}
                className="px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmFailed}
                className="px-3.5 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-red-500 text-zinc-900 dark:text-zinc-50 font-bold text-xs"
              >
                Record Failed
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
