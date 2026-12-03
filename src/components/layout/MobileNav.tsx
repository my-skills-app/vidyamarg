'use client'

import React, { useState } from 'react';
import { useCRM } from '../../context/CRMContext';
import { VMLogo } from '../common/VMLogo';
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
  Menu,
  X,
  Search,
  Sparkles,
  MessageSquare,
  FileSpreadsheet,
  Inbox,
  ListOrdered,
  CalendarClock,
  HelpCircle,
  LogOut,
  Bell,
  ChevronDown,
  Megaphone,
} from 'lucide-react';

interface MobileNavItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number | string;
  isAction?: boolean;
}

export const MobileNav: React.FC = () => {
  const {
    currentUser,
    users,
    activeView,
    setActiveView,
    filteredLeadsForUser,
    setIsSubmitLeadModalOpen,
    setIsSearchModalOpen,
    isMobileMenuOpen,
    setIsMobileMenuOpen,
    logout,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    setSelectedLeadId,
  } = useCRM();

  const [showDrawerNotifications, setShowDrawerNotifications] = useState(false);

  const isAdmin = currentUser.role === 'SUPER_ADMIN' || currentUser.role === 'ADMIN';
  const isCounsellor = currentUser.role === 'COUNSELLOR';

  const conversationsCount = filteredLeadsForUser.filter(
    (l) => l.whatsappHistory && l.whatsappHistory.length > 0
  ).length;

  const unreadCount = notifications.filter((n) => !n.read).length;

  const adminNav: MobileNavItem[] = [
    { id: 'dashboard', label: 'Admin Dashboard', icon: LayoutDashboard },
    { id: 'business-analytics', label: 'Business Analytics', icon: BarChart3 },
    { id: 'marketing-leads', label: 'Marketing Lead', icon: Megaphone },
    { id: 'inbox', label: 'Unified Inbox', icon: Inbox, badge: conversationsCount },
    { id: 'kanban', label: 'Sales Pipeline (Kanban)', icon: KanbanSquare, badge: filteredLeadsForUser.length },
    { id: 'leads', label: 'All Student Leads', icon: Users },
    { id: 'notifications-history', label: 'Notification Logs', icon: Bell, badge: unreadCount },
    { id: 'whatsapp-logs', label: 'WhatsApp Logs', icon: ListOrdered },
    { id: 'whatsapp', label: 'WhatsApp Templates', icon: MessageSquare },
    { id: 'automation', label: 'Workflow Automation', icon: Bot },
    { id: 'scheduler', label: 'Bulk Message Scheduler', icon: CalendarClock },
    { id: 'ai-reports', label: 'AI Intelligence & Reports', icon: Sparkles },
    { id: 'universities', label: 'Universities & Colleges', icon: GraduationCap },
    { id: 'courses', label: 'Course Master', icon: BookOpen },
    { id: 'import-export', label: 'Import / Export Center', icon: FileSpreadsheet },
    { id: 'b2b', label: 'User', icon: Users },
    { id: 'commission', label: 'Commission & P-Share', icon: Coins },
    { id: 'website', label: 'vidyamarg.com API', icon: Globe },
    { id: 'analytics', label: 'Source ROI Analytics', icon: BarChart3 },
    { id: 'help', label: 'Help Centre', icon: HelpCircle },
  ];

  const counsellorNav: MobileNavItem[] = [
    { id: 'dashboard', label: 'My Workspace', icon: LayoutDashboard },
    { id: 'inbox', label: 'Unified Inbox', icon: Inbox, badge: conversationsCount },
    { id: 'kanban', label: 'My Pipeline', icon: KanbanSquare, badge: filteredLeadsForUser.length },
    { id: 'leads', label: 'Assigned Leads', icon: Users },
    { id: 'notifications-history', label: 'Notification Logs', icon: Bell, badge: unreadCount },
    { id: 'whatsapp-logs', label: 'WhatsApp Logs', icon: ListOrdered },
    { id: 'whatsapp', label: 'WhatsApp Templates', icon: MessageSquare },
    { id: 'automation', label: 'Workflow Automation', icon: Bot },
    { id: 'scheduler', label: 'Bulk Message Scheduler', icon: CalendarClock },
    { id: 'ai-reports', label: 'AI Admission Advisor', icon: Sparkles },
    { id: 'documents', label: 'Doc Verifications', icon: FileCheck2 },
    { id: 'universities', label: 'University Directory', icon: GraduationCap },
    { id: 'courses', label: 'Courses & Fees', icon: BookOpen },
    { id: 'help', label: 'Help Centre', icon: HelpCircle },
  ];

  const partnerNav: MobileNavItem[] = [
    { id: 'dashboard', label: 'Partner Dashboard', icon: LayoutDashboard },
    { id: 'inbox', label: 'Student Chats', icon: Inbox, badge: conversationsCount },
    { id: 'kanban', label: 'My Admissions Pipeline', icon: KanbanSquare, badge: filteredLeadsForUser.length },
    { id: 'submit-lead', label: 'Submit Student Lead', icon: PlusCircle, isAction: true },
    { id: 'leads', label: 'My Students', icon: Users, badge: filteredLeadsForUser.length },
    { id: 'notifications-history', label: 'Notification Logs', icon: Bell, badge: unreadCount },
    { id: 'whatsapp-logs', label: 'WhatsApp Logs', icon: ListOrdered },
    { id: 'whatsapp', label: 'WhatsApp Templates', icon: MessageSquare },
    { id: 'ai-reports', label: 'Partner AI Advisor', icon: Sparkles },
    { id: 'universities', label: 'Universities & Fees', icon: GraduationCap },
    { id: 'courses', label: 'Courses & Fees', icon: BookOpen },
    { id: 'commission', label: 'My P-Share & Payouts', icon: Coins },
    { id: 'import-export', label: 'Import & Export', icon: FileSpreadsheet },
    { id: 'brochures', label: 'Course Brochures', icon: FileText },
    { id: 'help', label: 'Help Centre', icon: HelpCircle },
  ];

  const fullNav = isAdmin ? adminNav : isCounsellor ? counsellorNav : partnerNav;

  const tabCls = (id: string) =>
    `flex flex-col items-center gap-0.5 px-3 py-1 rounded-md transition-colors ${
      activeView === id ? 'text-zinc-900 dark:text-zinc-50 font-medium' : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-100 dark:text-zinc-100'
    }`;

  return (
    <>
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white dark:bg-zinc-950/95 backdrop-blur border-t border-zinc-200 dark:border-zinc-800 px-2 py-1.5 flex items-center justify-around safe-area-pb">
        <button onClick={() => setActiveView('dashboard')} className={tabCls('dashboard')}>
          <LayoutDashboard className="w-5 h-5" />
          <span className="text-[10px]">Dashboard</span>
        </button>
        <button onClick={() => setActiveView('inbox')} className={`${tabCls('inbox')} relative`}>
          <Inbox className="w-5 h-5" />
          <span className="text-[10px]">Inbox</span>
          {conversationsCount > 0 && (
            <span className="absolute top-0 right-2 min-w-4 h-4 px-1 rounded-full bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black text-[9px] font-semibold flex items-center justify-center">
              {conversationsCount}
            </span>
          )}
        </button>
        <button onClick={() => setActiveView('kanban')} className={tabCls('kanban')}>
          <KanbanSquare className="w-5 h-5" />
          <span className="text-[10px]">Pipeline</span>
        </button>
        <button onClick={() => setActiveView('whatsapp-logs')} className={tabCls('whatsapp-logs')}>
          <ListOrdered className="w-5 h-5" />
          <span className="text-[10px]">WA Logs</span>
        </button>
        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-md relative ${
            isMobileMenuOpen ? 'text-zinc-900 dark:text-zinc-50 font-medium' : 'text-zinc-500 dark:text-zinc-400'
          }`}
        >
          <Menu className="w-5 h-5" />
          <span className="text-[10px]">Menu</span>
          {unreadCount > 0 && <span className="absolute top-1 right-3 w-2 h-2 rounded-full bg-red-500" />}
        </button>
      </nav>

      {isMobileMenuOpen && (
        <div
          onClick={() => setIsMobileMenuOpen(false)}
          className="fixed inset-0 z-50 bg-zinc-900/40 backdrop-blur-sm flex flex-col justify-end md:justify-center md:items-center p-0 md:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-zinc-950 border-t md:border border-zinc-200 dark:border-zinc-800 rounded-t-2xl md:rounded-xl max-h-[92vh] md:max-h-[85vh] w-full md:max-w-xl overflow-y-auto p-4 sm:p-5 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between pb-3 border-b border-zinc-200 dark:border-zinc-800">
              <button
                type="button"
                onClick={() => {
                  setActiveView('dashboard');
                  setIsMobileMenuOpen(false);
                }}
                className="flex items-center gap-2 text-left"
              >
                <VMLogo className="w-8 h-8 shrink-0" />
                <div>
                  <div className="font-semibold text-sm text-zinc-900 dark:text-zinc-50">Vidya Marg CRM</div>
                  <div className="text-[12px] text-zinc-500 dark:text-zinc-400">Navigation</div>
                </div>
              </button>
              <button
                onClick={() => setIsMobileMenuOpen(false)}
                className="p-1.5 rounded-md bg-zinc-100 dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'whatsapp-desk', label: 'WhatsApp Desk', sub: 'Student chat', icon: MessageSquare },
                { id: 'inbox', label: 'Unified Inbox', sub: 'Chats & leads', icon: Inbox },
              ].map((x) => (
                <button
                  key={x.id}
                  onClick={() => {
                    setActiveView(x.id);
                    setIsMobileMenuOpen(false);
                  }}
                  className="p-3 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-left hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900"
                >
                  <x.icon className="w-4 h-4 text-zinc-700 dark:text-zinc-200 mb-1.5" />
                  <div className="font-medium text-sm text-zinc-900 dark:text-zinc-50">{x.label}</div>
                  <div className="text-[12px] text-zinc-500 dark:text-zinc-400">{x.sub}</div>
                </button>
              ))}
              <button
                onClick={() => {
                  setIsSearchModalOpen(true);
                  setIsMobileMenuOpen(false);
                }}
                className="p-3 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-left hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900"
              >
                <Search className="w-4 h-4 text-zinc-700 dark:text-zinc-200 mb-1.5" />
                <div className="font-medium text-sm text-zinc-900 dark:text-zinc-50">Search CRM</div>
                <div className="text-[12px] text-zinc-500 dark:text-zinc-400">Students & leads</div>
              </button>
              <button
                onClick={() => setShowDrawerNotifications(!showDrawerNotifications)}
                className="p-3 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 text-left hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:bg-zinc-900"
              >
                <div className="flex items-center justify-between mb-1.5">
                  <Bell className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />
                  <ChevronDown className={`w-3.5 h-3.5 text-zinc-400 dark:text-zinc-500 ${showDrawerNotifications ? 'rotate-180' : ''}`} />
                </div>
                <div className="font-medium text-sm text-zinc-900 dark:text-zinc-50">Notifications</div>
                <div className="text-[12px] text-zinc-500 dark:text-zinc-400">{unreadCount} unread</div>
              </button>
            </div>

            {showDrawerNotifications && (
              <div className="p-3 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 space-y-2 max-h-64 overflow-y-auto">
                <div className="flex items-center justify-between pb-1.5 border-b border-zinc-200 dark:border-zinc-800">
                  <span className="text-[12px] font-medium text-zinc-700 dark:text-zinc-200">Recent alerts</span>
                  {unreadCount > 0 && (
                    <button onClick={() => markAllNotificationsRead()} className="text-[12px] text-blue-600">
                      Mark all read
                    </button>
                  )}
                </div>
                {notifications.length === 0 ? (
                  <div className="text-center text-sm text-zinc-500 dark:text-zinc-400 py-4">No notifications.</div>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      onClick={() => {
                        markNotificationRead(n.id);
                        if (n.linkToLeadId) {
                          setSelectedLeadId(n.linkToLeadId);
                          setIsMobileMenuOpen(false);
                        }
                      }}
                      className={`p-2.5 rounded-md border text-sm cursor-pointer ${
                        n.read ? 'bg-white dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400' : 'bg-white dark:bg-zinc-950 border-zinc-300 dark:border-zinc-700 text-zinc-800 dark:text-zinc-100'
                      }`}
                    >
                      <div className="font-medium text-zinc-900 dark:text-zinc-50 text-[13px]">{n.title}</div>
                      <p className="text-[12px] line-clamp-2 mt-0.5">{n.description}</p>
                    </div>
                  ))
                )}
              </div>
            )}

            <div className="p-3 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-md bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black font-semibold text-xs flex items-center justify-center">
                    {currentUser.name.charAt(0)}
                  </div>
                  <div>
                    <div className="text-sm font-medium text-zinc-900 dark:text-zinc-50">{currentUser.name}</div>
                    <div className="text-[12px] text-zinc-500 dark:text-zinc-400">{currentUser.role}</div>
                  </div>
                </div>
                <button
                  onClick={() => {
                    logout();
                    setIsMobileMenuOpen(false);
                  }}
                  className="px-2.5 py-1 rounded-md bg-white dark:bg-zinc-950 hover:bg-red-50 text-red-600 text-xs font-medium border border-zinc-200 dark:border-zinc-800"
                >
                  <LogOut className="w-3 h-3 inline mr-1" />
                  Logout
                </button>
              </div>
            </div>

            <div className="space-y-1">
              <div className="text-[12px] font-medium text-zinc-500 dark:text-zinc-400 mb-2 px-1">All modules</div>
              {fullNav.map((item) => {
                const Icon = item.icon;
                const isActive = activeView === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      if (item.isAction) setIsSubmitLeadModalOpen(true);
                      else setActiveView(item.id);
                      setIsMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 h-9 rounded-lg text-sm ${
                      isActive
                        ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 font-medium'
                        : 'text-zinc-600 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-900 dark:bg-black'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className="w-4 h-4 text-zinc-400 dark:text-zinc-500" />
                      <span>{item.label}</span>
                    </div>
                    {item.badge !== undefined && (
                      <span className="text-[11px] px-1.5 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-800">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
