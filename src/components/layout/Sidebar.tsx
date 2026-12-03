'use client'

import React from 'react';
import { useCRM } from '../../context/CRMContext';
import {
  LayoutDashboard,
  KanbanSquare,
  Users,
  GraduationCap,
  BookOpen,
  Coins,
  Globe,
  Bot,
  BarChart3,
  FileCheck2,
  FileText,
  PlusCircle,
  HelpCircle,
  Sparkles,
  MessageSquare,
  FileSpreadsheet,
  Inbox,
  ListOrdered,
  LogOut,
  LogIn,
  UserCheck,
  CalendarClock,
  Bell,
  Laptop,
  Megaphone,
  Activity,
} from 'lucide-react';
import { VMLogo } from '../common/VMLogo';

interface NavItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number | string;
  isAction?: boolean;
}

export const Sidebar: React.FC = () => {
  const {
    currentUser,
    activeView,
    setActiveView,
    filteredLeadsForUser,
    notifications,
    setIsSubmitLeadModalOpen,
    logout,
    setIsUserAccountModalOpen,
  } = useCRM();

  const isAdmin = currentUser.role === 'SUPER_ADMIN' || currentUser.role === 'ADMIN';
  const isCounsellor = currentUser.role === 'COUNSELLOR';
  const isPartner = currentUser.role === 'B2B_PARTNER';

  const conversationsCount = filteredLeadsForUser.filter(
    (l) => l.whatsappHistory && l.whatsappHistory.length > 0
  ).length;

  const unreadNotificationsCount = notifications.filter((n) => !n.read).length;

  const adminNav: NavItem[] = [
    { id: 'dashboard', label: 'Admin Dashboard', icon: LayoutDashboard },
    { id: 'business-analytics', label: 'Business Analytics', icon: BarChart3 },
    { id: 'marketing-leads', label: 'Marketing Lead', icon: Megaphone },
    { id: 'whatsapp-desk', label: 'WhatsApp Web Desk', icon: Laptop, badge: conversationsCount },
    { id: 'inbox', label: 'Unified Inbox', icon: Inbox, badge: conversationsCount },
    { id: 'kanban', label: 'Kanban Sales Pipeline', icon: KanbanSquare, badge: filteredLeadsForUser.length },
    { id: 'leads', label: 'All Student Leads', icon: Users },
    { id: 'notifications-history', label: 'Notification Logs', icon: Bell, badge: unreadNotificationsCount },
    { id: 'whatsapp-logs', label: 'WhatsApp Logs', icon: ListOrdered },
    { id: 'whatsapp', label: 'WhatsApp Templates', icon: MessageSquare },
    { id: 'automation', label: 'Workflow Automation', icon: Bot },
    { id: 'scheduler', label: 'Bulk Scheduler', icon: CalendarClock },
    { id: 'ai-reports', label: 'AI Intelligence & Reports', icon: Sparkles },
    { id: 'universities', label: 'Universities & Colleges', icon: GraduationCap },
    { id: 'courses', label: 'Course Master', icon: BookOpen },
    { id: 'import-export', label: 'Import / Export Center', icon: FileSpreadsheet },
    { id: 'b2b', label: 'User', icon: Users },
    { id: 'commission', label: 'Commission & P-Share', icon: Coins },
    { id: 'website', label: 'vidyamarg.com API', icon: Globe },
    { id: 'analytics', label: 'Source ROI Analytics', icon: BarChart3 },
    { id: 'system-status', label: 'System Status', icon: Activity },
    { id: 'help', label: 'Help Centre', icon: HelpCircle },
  ];

  const counsellorNav: NavItem[] = [
    { id: 'dashboard', label: 'My Workspace', icon: LayoutDashboard },
    { id: 'whatsapp-desk', label: 'WhatsApp Web Desk', icon: Laptop, badge: conversationsCount },
    { id: 'inbox', label: 'Unified Inbox', icon: Inbox, badge: conversationsCount },
    { id: 'kanban', label: 'My Pipeline', icon: KanbanSquare, badge: filteredLeadsForUser.length },
    { id: 'leads', label: 'Assigned Leads', icon: Users },
    { id: 'notifications-history', label: 'Notification Logs', icon: Bell, badge: unreadNotificationsCount },
    { id: 'whatsapp-logs', label: 'WhatsApp Logs', icon: ListOrdered },
    { id: 'whatsapp', label: 'WhatsApp Templates', icon: MessageSquare },
    { id: 'automation', label: 'Workflow Automation', icon: Bot },
    { id: 'scheduler', label: 'Bulk Scheduler', icon: CalendarClock },
    { id: 'ai-reports', label: 'AI Admission Advisor', icon: Sparkles },
    { id: 'documents', label: 'Doc Verifications', icon: FileCheck2 },
    { id: 'universities', label: 'University Directory', icon: GraduationCap },
    { id: 'courses', label: 'Courses & Fees', icon: BookOpen },
    { id: 'help', label: 'Help Centre', icon: HelpCircle },
  ];

  const partnerNav: NavItem[] = [
    { id: 'dashboard', label: 'Partner Dashboard', icon: LayoutDashboard },
    { id: 'whatsapp-desk', label: 'WhatsApp Web Desk', icon: Laptop, badge: conversationsCount },
    { id: 'inbox', label: 'Student Chats', icon: Inbox, badge: conversationsCount },
    { id: 'kanban', label: 'My Admissions Pipeline', icon: KanbanSquare, badge: filteredLeadsForUser.length },
    { id: 'submit-lead', label: 'Submit Student Lead', icon: PlusCircle, isAction: true },
    { id: 'leads', label: 'My Students', icon: Users, badge: filteredLeadsForUser.length },
    { id: 'notifications-history', label: 'Notification Logs', icon: Bell, badge: unreadNotificationsCount },
    { id: 'whatsapp-logs', label: 'WhatsApp Logs', icon: ListOrdered },
    { id: 'whatsapp', label: 'WhatsApp Templates', icon: MessageSquare },
    { id: 'ai-reports', label: 'Partner AI Advisor', icon: Sparkles },
    { id: 'universities', label: 'Universities & Reseller Links', icon: GraduationCap },
    { id: 'courses', label: 'Courses & P-Share', icon: BookOpen },
    { id: 'commission', label: 'My P-Share & Payouts', icon: Coins },
    { id: 'import-export', label: 'Import & Export', icon: FileSpreadsheet },
    { id: 'brochures', label: 'Course Brochures', icon: FileText },
    { id: 'help', label: 'Help Centre', icon: HelpCircle },
  ];

  const activeNav = isAdmin ? adminNav : isCounsellor ? counsellorNav : partnerNav;

  return (
    <aside className="w-64 shrink-0 bg-[var(--vm-surface)] border-r border-[var(--vm-border)] flex flex-col justify-between hidden lg:flex select-none">
      <div className="p-3 space-y-3 overflow-y-auto max-h-[calc(100vh-175px)]">
        <button
          type="button"
          onClick={() => setActiveView('dashboard')}
          className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md hover:bg-[var(--vm-gray-100)] text-left transition-colors group"
          title="Go to Home Dashboard"
        >
          <VMLogo className="w-7 h-7 shrink-0" />
          <div className="min-w-0">
            <div className="text-sm font-semibold tracking-tight text-[var(--vm-text)] truncate">
              Vidya Marg CRM
            </div>
            <div className="text-[12px] text-[var(--vm-text-secondary)] truncate">Admissions & Lead Engine</div>
          </div>
        </button>

        <div className="space-y-0.5">
          <div className="px-2.5 text-[12px] font-medium text-[var(--vm-text-secondary)] mb-1.5 flex items-center justify-between">
            <span>{isAdmin ? 'System' : isCounsellor ? 'Counsellor' : 'Partner'}</span>
            <span className="font-mono text-[11px] text-[var(--vm-text-tertiary)]">Live</span>
          </div>

          {activeNav.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;

            return (
              <button
                key={item.id}
                onClick={() => {
                  if (item.isAction) setIsSubmitLeadModalOpen(true);
                  else setActiveView(item.id);
                }}
                className={`w-full flex items-center justify-between px-2.5 h-9 rounded-md text-sm transition-colors ${
                  isActive
                    ? 'bg-[var(--vm-gray-100)] text-[var(--vm-text)] font-medium'
                    : 'text-[var(--vm-text-secondary)] hover:text-[var(--vm-text)] hover:bg-[var(--vm-gray-100)]'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[var(--vm-text)]' : 'text-[var(--vm-text-tertiary)]'}`} />
                  <span className="truncate">{item.label}</span>
                </div>
                {item.badge !== undefined && (
                  <span className="text-[11px] px-1.5 py-0.5 rounded-full font-medium bg-[var(--vm-gray-100)] text-[var(--vm-text-secondary)] border border-[var(--vm-border)] shrink-0">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="p-3 border-t border-[var(--vm-border)] space-y-2 bg-[var(--vm-surface-2)]">
        <button
          onClick={() => setActiveView('whatsapp-desk')}
          className="w-full p-2.5 rounded-md bg-[var(--vm-surface)] border border-[var(--vm-border)] text-left hover:bg-[var(--vm-gray-100)] transition-colors flex items-center justify-between"
          title="Open WhatsApp Web Desk"
        >
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-md bg-[var(--vm-gray-100)] text-[var(--vm-text)] flex items-center justify-center">
              <MessageSquare className="w-3.5 h-3.5" />
            </div>
            <div>
              <div className="text-sm font-medium text-[var(--vm-text)]">WhatsApp Desk</div>
              <div className="text-[12px] text-[var(--vm-text-secondary)]">Student chat</div>
            </div>
          </div>
          <span className="text-[11px] px-1.5 py-0.5 rounded-full bg-[var(--vm-gray-100)] text-[var(--vm-text-secondary)] border border-[var(--vm-border)] font-mono">
            Live
          </span>
        </button>

        <div
          onClick={() => setIsUserAccountModalOpen(true)}
          className="p-2.5 rounded-md bg-[var(--vm-surface)] hover:bg-[var(--vm-gray-100)] border border-[var(--vm-border)] flex items-center justify-between gap-2 cursor-pointer transition-colors"
          title="My Profile & Switch Account"
        >
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="w-8 h-8 rounded-md flex items-center justify-center font-semibold text-xs shrink-0 bg-[var(--vm-text)] text-[var(--vm-btn-fg)]">
              {currentUser.name.charAt(0)}
            </div>
            <div className="overflow-hidden">
              <div className="font-medium text-sm text-[var(--vm-text)] truncate">{currentUser.name}</div>
              <div className="text-[12px] text-[var(--vm-text-secondary)] truncate">
                {isAdmin ? 'Super Admin' : isCounsellor ? 'Counsellor' : 'B2B Partner'}
              </div>
            </div>
          </div>
          <UserCheck className="w-4 h-4 text-[var(--vm-text-tertiary)] shrink-0" />
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          <button
            onClick={() => setIsUserAccountModalOpen(true)}
            className="w-full py-2 px-2 rounded-md bg-[var(--vm-surface)] hover:bg-[var(--vm-gray-100)] text-[var(--vm-text)] text-xs font-medium flex items-center justify-center gap-1.5 border border-[var(--vm-border)]"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Switch</span>
          </button>
          <button
            onClick={() => logout()}
            className="w-full py-2 px-2 rounded-md bg-[var(--vm-surface)] hover:bg-red-50 dark:hover:bg-red-950/40 text-red-600 dark:text-red-400 text-xs font-medium flex items-center justify-center gap-1.5 border border-[var(--vm-border)]"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </aside>
  );
};
