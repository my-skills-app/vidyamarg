'use client'

import React, { useState } from 'react';
import { useCRM } from '../../context/CRMContext';
import { VMLogo } from '../common/VMLogo';
import {
  Menu,
  Search,
  Bell,
  ChevronDown,
  UserCheck,
  UserPlus,
  LogOut,
  ArrowRight,
} from 'lucide-react';
import { ThemeToggle } from '../theme/ThemeToggle';

export const Navbar: React.FC = () => {
  const {
    currentUser,
    users,
    notifications,
    setActiveView,
    markNotificationRead,
    markAllNotificationsRead,
    setSelectedLeadId,
    setIsSearchModalOpen,
    setIsSubmitLeadModalOpen,
    setIsMobileMenuOpen,
    logout,
    centers,
    currentCenter,
    setCurrentCenter,
    setIsUserAccountModalOpen,
  } = useCRM();

  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <header className="sticky top-0 z-40 bg-[var(--vm-surface)]/95 backdrop-blur border-b border-[var(--vm-border)] px-3 sm:px-4 lg:px-6 py-2 flex items-center justify-between gap-2 sm:gap-3">
      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
        <button
          onClick={() => setIsMobileMenuOpen(true)}
          className="p-2 rounded-md bg-[var(--vm-surface)] hover:bg-[var(--vm-gray-100)] text-[var(--vm-text-secondary)] border border-[var(--vm-border)]"
          aria-label="Open Navigation Menu"
        >
          <Menu className="w-4 h-4" />
          {unreadCount > 0 && (
            <span className="absolute ml-3 -mt-4 w-2 h-2 rounded-full bg-red-500" />
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveView('dashboard')}
          className="flex items-center gap-2 sm:gap-3 text-left hover:opacity-90 transition-opacity shrink-0"
        >
          <VMLogo className="w-8 h-8 shrink-0" />
          <div className="hidden sm:block">
            <div className="flex items-center gap-1.5">
              <span className="font-semibold text-sm tracking-tight text-[var(--vm-text)]">
                Vidya Marg CRM
              </span>
              <span className="text-[11px] px-1.5 py-0.5 rounded-full bg-[var(--vm-gray-100)] text-[var(--vm-text-secondary)] border border-[var(--vm-border)] font-medium">
                {currentUser.role === 'B2B_PARTNER'
                  ? `Partner ${currentUser.partnerId || 'VM01P'}`
                  : `Branch ${currentCenter.code || 'VM01C'}`}
              </span>
            </div>
            <div className="text-[12px] text-[var(--vm-text-secondary)] font-mono truncate max-w-[220px]">
              {currentUser.role !== 'B2B_PARTNER'
                ? `${currentCenter.code || 'VM01C'} · ${currentCenter.name}`
                : `${currentUser.partnerId || 'VM01P'} · ${currentUser.partnerBusinessName || 'Partner Portal'}`}
            </div>
          </div>
        </button>
      </div>

      <div className="flex-1 max-w-md mx-1 sm:mx-2">
        <button
          onClick={() => setIsSearchModalOpen(true)}
          className="w-full flex items-center justify-between px-3 py-1.5 rounded-md bg-[var(--vm-surface-2)] border border-[var(--vm-border-strong)] text-[var(--vm-text-secondary)] text-sm hover:border-[var(--vm-gray-500)] hover:text-[var(--vm-text)] transition-colors"
        >
          <div className="flex items-center gap-2 truncate">
            <Search className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate hidden sm:inline">Search student, phone, ID…</span>
            <span className="truncate sm:hidden">Search…</span>
          </div>
          <kbd className="hidden sm:inline-flex px-1.5 py-0.5 text-[11px] font-mono text-[var(--vm-text-secondary)] bg-[var(--vm-surface)] border border-[var(--vm-border)] rounded-md">
            ⌘K
          </kbd>
        </button>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2">
        <ThemeToggle />
        <button
          onClick={() => setIsSubmitLeadModalOpen(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-zinc-900 hover:bg-black text-white dark:bg-zinc-100 dark:text-black dark:hover:bg-white font-medium text-sm transition-colors"
        >
          <UserPlus className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">
            {currentUser.role === 'B2B_PARTNER' ? 'Submit' : 'Lead'}
          </span>
        </button>

        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-2 rounded-md bg-white dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700 relative"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-red-500 text-[11px] font-semibold text-white flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-lg py-3 z-50">
              <div className="flex items-center justify-between px-4 pb-2 border-b border-zinc-200 dark:border-zinc-800">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-sm text-zinc-900 dark:text-zinc-50">Notifications</span>
                  <span className="text-[11px] px-1.5 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-800">
                    {unreadCount} new
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {unreadCount > 0 && (
                    <button onClick={markAllNotificationsRead} className="text-[12px] text-blue-600 hover:underline">
                      Mark all read
                    </button>
                  )}
                  <button
                    onClick={() => {
                      setActiveView('notifications-history');
                      setShowNotifications(false);
                    }}
                    className="text-[12px] text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50 font-medium"
                  >
                    All logs →
                  </button>
                </div>
              </div>
              <div className="max-h-80 overflow-y-auto divide-y divide-zinc-100 dark:divide-zinc-800">
                {notifications.length === 0 ? (
                  <div className="p-4 text-center text-sm text-zinc-500 dark:text-zinc-400">No notifications yet.</div>
                ) : (
                  notifications.map((notif) => (
                    <div
                      key={notif.id}
                      onClick={() => {
                        markNotificationRead(notif.id);
                        if (notif.linkToLeadId) {
                          setSelectedLeadId(notif.linkToLeadId);
                          setShowNotifications(false);
                        }
                      }}
                      className={`p-3 hover:bg-zinc-50 dark:hover:bg-zinc-900 dark:bg-black cursor-pointer ${notif.read ? 'opacity-70' : 'bg-zinc-50 dark:bg-black/80'}`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-sm font-medium text-zinc-900 dark:text-zinc-50">{notif.title}</span>
                        <span className="text-[11px] text-zinc-500 dark:text-zinc-400 shrink-0 font-mono">{notif.time}</span>
                      </div>
                      <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1 line-clamp-2">{notif.description}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <div className="relative">
          <button
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="flex items-center gap-2 p-1.5 sm:px-2.5 sm:py-1.5 rounded-md bg-white dark:bg-zinc-950 hover:bg-zinc-50 dark:hover:bg-zinc-900 dark:bg-black border border-zinc-200 dark:border-zinc-800"
          >
            <div className="w-7 h-7 rounded-md bg-zinc-900 flex items-center justify-center font-semibold text-xs text-white uppercase">
              {currentUser.name.charAt(0)}
            </div>
            <div className="text-left hidden lg:block">
              <div className="text-sm font-medium text-zinc-900 dark:text-zinc-50 leading-tight">{currentUser.name}</div>
              <div className="text-[12px] text-zinc-500 dark:text-zinc-400 leading-tight">
                {currentUser.role === 'SUPER_ADMIN'
                  ? 'Super Admin'
                  : currentUser.role === 'COUNSELLOR'
                    ? 'Counsellor'
                    : 'B2B Partner'}
              </div>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-zinc-400 dark:text-zinc-500" />
          </button>

          {showUserMenu && (
            <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-lg p-2.5 z-50">
              <div className="px-3 py-2.5 bg-zinc-50 dark:bg-black rounded-lg border border-zinc-200 dark:border-zinc-800 mb-2">
                <div className="flex items-center justify-between">
                  <div className="text-sm font-medium text-zinc-900 dark:text-zinc-50">{currentUser.name}</div>
                  <span className="text-[11px] px-1.5 py-0.5 rounded-full bg-white dark:bg-zinc-950 text-zinc-600 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-800">
                    Active
                  </span>
                </div>
                <div className="text-[12px] text-zinc-500 dark:text-zinc-400 mt-0.5 font-mono">
                  {currentUser.email}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setIsUserAccountModalOpen(true);
                    setShowUserMenu(false);
                  }}
                  className="w-full mt-2 py-1.5 px-2.5 rounded-md bg-zinc-900 hover:bg-black text-white dark:bg-zinc-100 dark:text-black dark:hover:bg-white font-medium text-xs flex items-center justify-between"
                >
                  <span className="flex items-center gap-1.5">
                    <UserCheck className="w-3.5 h-3.5" />
                    Account desk
                  </span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>

              {currentUser.role !== 'B2B_PARTNER' && (
                <div className="mt-2 pt-2 border-t border-zinc-200 dark:border-zinc-800">
                  <div className="flex items-center justify-between px-2 mb-1">
                    <span className="text-[12px] font-medium text-zinc-500 dark:text-zinc-400">Active center</span>
                    <button
                      onClick={() => {
                        setActiveView('b2b');
                        setShowUserMenu(false);
                      }}
                      className="text-[12px] font-medium text-blue-600 hover:underline"
                    >
                      Manage
                    </button>
                  </div>
                  <div className="space-y-1">
                    {centers.map((c) => (
                      <button
                        key={c.code}
                        onClick={() => setCurrentCenter(c)}
                        className={`w-full flex items-center justify-between p-1.5 rounded-md text-left text-sm ${
                          currentCenter.code === c.code
                            ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 border border-zinc-200 dark:border-zinc-800 font-medium'
                            : 'hover:bg-zinc-50 dark:hover:bg-zinc-900 dark:bg-black text-zinc-600 dark:text-zinc-300'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-zinc-50 dark:bg-black text-zinc-600 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-800">
                            {c.code}
                          </span>
                          <span className="truncate">{c.name}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-2 pt-2 border-t border-zinc-200 dark:border-zinc-800">
                <button
                  onClick={() => {
                    logout();
                    setShowUserMenu(false);
                  }}
                  className="w-full flex items-center gap-2 px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 rounded-md font-medium"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sign out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
