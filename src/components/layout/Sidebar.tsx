import React from 'react';
import {
  LayoutDashboard,
  Users,
  Layers,
  ClipboardCheck,
  Calendar,
  Landmark,
  HeartHandshake,
  HandHeart,
  Megaphone,
  Bell,
  BarChart3,
  ShieldCheck,
  Settings,
  Lock,
  X,
} from 'lucide-react';
import { Language, NavSection, Role } from '@/types/index';
import { TRANSLATIONS } from '@/i18n/index';
import { canAccessFinance } from '@/utils/index';

interface SidebarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  language: Language;
  role: Role;
  unreadNotifications: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: { id: NavSection; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard', icon: LayoutDashboard },
  { id: 'members', icon: Users },
  { id: 'ministries', icon: Layers },
  { id: 'attendance', icon: ClipboardCheck },
  { id: 'events', icon: Calendar },
  { id: 'finance', icon: Landmark },
  { id: 'giving', icon: HeartHandshake },
  { id: 'prayer', icon: HandHeart },
  { id: 'announcements', icon: Megaphone },
  { id: 'notifications', icon: Bell },
  { id: 'reports', icon: BarChart3 },
  { id: 'users', icon: ShieldCheck },
  { id: 'settings', icon: Settings },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeSection,
  onSelectSection,
  language,
  role,
  unreadNotifications,
  mobileOpen,
  onCloseMobile,
}) => {
  const t = TRANSLATIONS[language];
  const financeAllowed = canAccessFinance(role);

  const navContent = (
    <div className="flex flex-col h-full bg-white border-r border-[#E8EEE9]">
      <div className="flex items-center justify-between px-5 h-16 border-b border-[#E8EEE9] lg:hidden">
        <span className="text-sm font-semibold text-[#17251F] font-display">
          Navigation
        </span>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="p-2 rounded-lg text-[#77827D] hover:text-[#17251F] hover:bg-[#F5F8F6] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <nav
        aria-label="Primary Sidebar"
        className="flex-1 overflow-y-auto px-3 py-4 space-y-1"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          const isRestrictedFinance = item.id === 'finance' && !financeAllowed;
          const isRestrictedUsers =
            item.id === 'users' && role !== 'Admin';

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectSection(item.id);
                onCloseMobile();
              }}
              className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap min-h-[40px] ${
                isActive
                  ? 'brand-gradient text-white shadow-sm'
                  : 'text-[#17251F] hover:bg-[#F4F8F5] hover:text-[#087A50]'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? 'text-white' : 'text-[#77827D]'
                  }`}
                />
                <span className="truncate">{t.nav[item.id]}</span>
              </span>

              {item.id === 'notifications' && unreadNotifications > 0 && (
                <span
                  className={`text-[11px] font-mono tabular-nums px-1.5 py-0.5 rounded-md ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : 'bg-[#E9F7EF] text-[#087A50]'
                  }`}
                >
                  {unreadNotifications}
                </span>
              )}

              {(isRestrictedFinance || isRestrictedUsers) && (
                <Lock
                  aria-label="Restricted role access"
                  className={`w-3.5 h-3.5 shrink-0 ${
                    isActive ? 'text-white/80' : 'text-[#77827D]'
                  }`}
                />
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-[#E8EEE9]">
        <div className="rounded-lg bg-[#F8FBF9] border border-[#E8EEE9] px-3.5 py-3">
          <p className="text-xs font-medium text-[#17251F]">Role Preview</p>
          <p className="text-xs text-[#087A50] font-semibold mt-0.5">{role}</p>
          <button
            type="button"
            onClick={() => {
              onSelectSection('users');
              onCloseMobile();
            }}
            className="mt-2 text-xs font-medium text-[#77827D] hover:text-[#087A50] transition-colors cursor-pointer"
          >
            Switch role view →
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-64 shrink-0 h-full">
        {navContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#17251F]/35"
            onClick={onCloseMobile}
          />
          <aside className="relative w-72 max-w-[82vw] h-full bg-white shadow-xl z-10">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
};
