'use client';

import React from 'react';
import { CRMProvider, useCRM } from './context/CRMContext';
import { Navbar } from './components/layout/Navbar';
import { Sidebar } from './components/layout/Sidebar';
import { AdminDashboard } from './components/dashboard/AdminDashboard';
import { CounsellorDashboard } from './components/dashboard/CounsellorDashboard';
import { PartnerDashboard } from './components/dashboard/PartnerDashboard';
import { KanbanBoard } from './components/kanban/KanbanBoard';
import { LeadsList } from './components/leads/LeadsList';
import { UniversityMaster } from './components/universities/UniversityMaster';
import { CourseFeeMaster } from './components/courses/CourseFeeMaster';
import { B2BPartnerMaster } from './components/b2b/B2BPartnerMaster';
import { CommissionEngine } from './components/commission/CommissionEngine';
import { WebsiteIntegration } from './components/website/WebsiteIntegration';
import { AutomationCenter } from './components/automation/AutomationCenter';
import { SourceROIAnalytics } from './components/analytics/SourceROIAnalytics';
import { BusinessAnalyticsView } from './components/analytics/BusinessAnalyticsView';
import { MarketingLeadCenter } from './components/marketing/MarketingLeadCenter';
import { DocumentVerificationDesk } from './components/documents/DocumentVerificationDesk';
import { WhatsAppTemplateCenter } from './components/whatsapp/WhatsAppTemplateCenter';
import { WhatsAppLogsView } from './components/whatsapp/WhatsAppLogsView';
import { UnifiedInbox } from './components/inbox/UnifiedInbox';
import { HelpCenter } from './components/help/HelpCenter';
import { AIIntelligenceHub } from './components/ai/AIIntelligenceHub';
import { LoginView } from './components/auth/LoginView';
import { StudentProfileModal } from './components/students/StudentProfileModal';
import { PartnerLeadSubmissionModal } from './components/b2b/PartnerLeadSubmissionModal';
import { MilesWebGuideModal } from './components/hosting/MilesWebGuideModal';
import { GlobalSearchModal } from './components/common/GlobalSearchModal';
import { ImportExportCenter } from './components/common/ImportExportCenter';
import { WhatsAppWebConnectModal } from './components/whatsapp/WhatsAppWebConnectModal';
import { NotificationHistoryView } from './components/notifications/NotificationHistoryView';
import { MobileNav } from './components/layout/MobileNav';
import { WhatsAppWebDesk } from './components/whatsapp/WhatsAppWebDesk';
import { UserAccountModal } from './components/common/UserAccountModal';
import { SystemStatusDashboard } from './components/common/SystemStatusDashboard';
import { ThemeProvider } from './components/theme/ThemeProvider';
import { AppBootScreen, dismissInlineSplash } from './components/common/AppBootScreen';

const MainLayout: React.FC = () => {
  const { currentUser, activeView, setIsMilesWebModalOpen, isImportExportModalOpen, isLoggedOut, authStatus, isHydrated, syncError, changePassword, logout } = useCRM();
  const [newPw, setNewPw] = React.useState('');
  const [newPw2, setNewPw2] = React.useState('');
  const [tmpPw, setTmpPw] = React.useState('');
  const [pwMsg, setPwMsg] = React.useState('');

  React.useEffect(() => {
    if (authStatus === 'loading') return;
    if (isLoggedOut || isHydrated || currentUser.mustChangePassword) {
      dismissInlineSplash();
    }
  }, [authStatus, isLoggedOut, isHydrated, currentUser.mustChangePassword]);

  if (authStatus === 'loading') {
    return <AppBootScreen phase="session" detail="Checking your session…" />;
  }

  // Not signed in: show the real login form
  if (isLoggedOut) {
    return <LoginView />;
  }

  // Admin created / reset this account: force a personal password first
  if (currentUser.mustChangePassword) {
    return (
      <div className="min-h-screen bg-[var(--vm-bg)] flex items-center justify-center p-4">
        <form
          className="w-full max-w-md bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 space-y-4 shadow-sm"
          onSubmit={async (e) => {
            e.preventDefault();
            if (newPw.length < 8) return setPwMsg('Use at least 8 characters.');
            if (newPw !== newPw2) return setPwMsg('Passwords do not match.');
            // Session already validated login — no need to re-enter temp password
            const err = await changePassword(tmpPw || '', newPw);
            if (err) setPwMsg(err);
          }}
        >
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">Set your new password</h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            You signed in successfully. Choose a personal password (min 8 characters) to continue into the panel.
          </p>
          <input type="password" autoComplete="new-password" value={newPw} onChange={(e) => setNewPw(e.target.value)} placeholder="New password (min 8 characters)" className="w-full px-3 py-2.5 rounded-md bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-sm text-zinc-900 dark:text-zinc-50" />
          <input type="password" autoComplete="new-password" value={newPw2} onChange={(e) => setNewPw2(e.target.value)} placeholder="Confirm new password" className="w-full px-3 py-2.5 rounded-md bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-sm text-zinc-900 dark:text-zinc-50" />
          {pwMsg && <div className="text-sm text-red-600">{pwMsg}</div>}
          <div className="flex gap-2">
            <button type="submit" className="flex-1 py-2.5 rounded-md bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black font-medium text-sm">Save password & continue</button>
            <button type="button" onClick={() => void logout()} className="px-4 py-2.5 rounded-md bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-200 text-sm">Sign out</button>
          </div>
        </form>
      </div>
    );
  }

  if (!isHydrated) {
    return (
      <AppBootScreen
        phase={syncError ? 'error' : 'data'}
        detail={syncError ? undefined : 'Syncing leads, pipeline & workspace…'}
        error={syncError}
        onRetry={syncError ? () => window.location.reload() : undefined}
      />
    );
  }

  const isAdmin = currentUser.role === 'SUPER_ADMIN' || currentUser.role === 'ADMIN';
  const isCounsellor = currentUser.role === 'COUNSELLOR';
  const isPartner = currentUser.role === 'B2B_PARTNER';

  const renderActiveView = () => {
    switch (activeView) {
      case 'dashboard':
        if (isAdmin) return <AdminDashboard />;
        if (isCounsellor) return <CounsellorDashboard />;
        return <PartnerDashboard />;

      case 'kanban':
        return <KanbanBoard />;

      case 'leads':
        return <LeadsList />;

      case 'documents':
        return <DocumentVerificationDesk />;

      case 'universities':
        return <UniversityMaster />;

      case 'courses':
      case 'brochures':
        return <CourseFeeMaster />;

      case 'import-export':
      case 'import-center':
        return <ImportExportCenter />;

      case 'b2b':
      case 'user':
      case 'users':
      case 'user-management':
      case 'users-management':
      case 'b2b-partners':
        return <B2BPartnerMaster />;

      case 'commission':
        return <CommissionEngine />;

      case 'website':
        return <WebsiteIntegration />;

      case 'inbox':
      case 'unified-inbox':
        return <UnifiedInbox />;

      case 'whatsapp-logs':
      case 'whatsapp-log':
        return <WhatsAppLogsView />;

      case 'notifications-history':
      case 'notifications':
      case 'notification-logs':
      case 'notification-history':
      case 'all-logs':
      case 'logs':
        return <NotificationHistoryView />;

      case 'whatsapp-desk':
      case 'whatsapp-web-desk':
      case 'whatsapp-web':
        return <WhatsAppWebDesk />;

      case 'whatsapp':
        return <WhatsAppTemplateCenter />;

      case 'ai-reports':
      case 'intelligence':
        return <AIIntelligenceHub />;

      case 'automation':
      case 'scheduler':
      case 'bulk-scheduler':
      case 'bulk-message-scheduler':
        return (
          <AutomationCenter
            initialTab={
              activeView === 'scheduler' ||
              activeView === 'bulk-scheduler' ||
              activeView === 'bulk-message-scheduler'
                ? 'scheduler'
                : 'builder'
            }
          />
        );

      case 'business-analytics':
      case 'business_analytics':
        return <BusinessAnalyticsView />;

      case 'marketing-leads':
      case 'marketing-lead':
      case 'marketing_leads':
      case 'marketing':
      case 'marketing-integrations':
        if (isPartner) {
          return <PartnerDashboard />;
        }
        return <MarketingLeadCenter />;

      case 'analytics':
        return <SourceROIAnalytics />;

      case 'system-status':
      case 'status':
        return <SystemStatusDashboard />;

      case 'help':
      case 'help-centre':
      case 'help-center':
      case 'hosting':
        return <HelpCenter />;

      default:
        return isAdmin ? <AdminDashboard /> : isCounsellor ? <CounsellorDashboard /> : <PartnerDashboard />;
    }
  };

  const isFullDeskView =
    activeView === 'inbox' ||
    activeView === 'unified-inbox' ||
    activeView === 'whatsapp-desk' ||
    activeView === 'whatsapp-web-desk' ||
    activeView === 'whatsapp-web';

  const isWideView =
    isFullDeskView ||
    activeView === 'leads' ||
    activeView === 'kanban' ||
    activeView === 'dashboard' ||
    activeView === 'business-analytics' ||
    activeView === 'marketing-leads' ||
    activeView === 'analytics';

  return (
    <div className="h-screen max-h-screen bg-[var(--vm-bg)] text-[var(--vm-text)] flex flex-col font-sans selection:bg-blue-100 selection:text-zinc-900 dark:text-zinc-50 dark:selection:bg-blue-950 dark:selection:text-zinc-50 overflow-hidden">
      <Navbar />

      <div className="flex-1 min-h-0 flex overflow-hidden">
        <Sidebar />

        <main
          className={`flex-1 min-h-0 flex flex-col ${
            isFullDeskView
              ? 'p-0 overflow-hidden'
              : 'overflow-y-auto px-3 sm:px-4 lg:px-6 pt-3 sm:pt-4 pb-16 md:pb-6'
          }`}
        >
          <div className={isFullDeskView ? 'h-full w-full flex flex-col min-h-0 overflow-hidden' : isWideView ? 'w-full max-w-full' : 'max-w-7xl mx-auto w-full'}>
            {renderActiveView()}
          </div>
        </main>
      </div>

      {/* Flagship Modals & Mobile Touch Navigation */}
      <StudentProfileModal />
      <PartnerLeadSubmissionModal />
      <MilesWebGuideModal />
      <GlobalSearchModal />
      {isImportExportModalOpen && <ImportExportCenter isModal={true} />}
      <WhatsAppWebConnectModal />
      <UserAccountModal />
      <MobileNav />
    </div>
  );
};

export default function App() {
  return (
    <ThemeProvider>
      <CRMProvider>
        <MainLayout />
      </CRMProvider>
    </ThemeProvider>
  );
}
