import React, { useState, useRef, useEffect } from 'react';
import {
  Bell,
  ChevronDown,
  Globe,
  Menu,
  Check,
  Shield,
  Settings,
  RotateCcw,
} from 'lucide-react';
import { Language, NavSection, NotificationItem, Role } from '@/types/index';
import { TRANSLATIONS } from '@/i18n/index';
import { Avatar } from '@/components/ui/Avatar';
import { AVATAR_ASSETS } from '@/data/index';

interface HeaderProps {
  churchName: string;
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  role: Role;
  onChangeRole: (role: Role) => void;
  notifications: NotificationItem[];
  onMarkNotificationRead: (id: string) => void;
  onNavigate: (section: NavSection) => void;
  onToggleMobileMenu: () => void;
  onResetDemo: () => void;
}

const ROLE_PROFILES: Record<Role, { name: string; avatar?: string }> = {
  Admin: { name: 'Abebe Tsegaye', avatar: AVATAR_ASSETS.admin },
  'Church Leaders': { name: 'Yohannes Kebede', avatar: AVATAR_ASSETS.pastor },
  'Ministry Members': { name: 'Selamawit Tadesse', avatar: AVATAR_ASSETS.leader },
  'Church Members': { name: 'Martha Girma' },
};

export const Header: React.FC<HeaderProps> = ({
  churchName,
  language,
  onChangeLanguage,
  role,
  onChangeRole,
  notifications,
  onMarkNotificationRead,
  onNavigate,
  onToggleMobileMenu,
  onResetDemo,
}) => {
  const t = TRANSLATIONS[language];
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);

  const headerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
        setProfileOpen(false);
        setLangOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const activeProfile = ROLE_PROFILES[role];

  return (
    <header
      ref={headerRef}
      className="shrink-0 z-40 h-14 sm:h-16 bg-white border-b border-[#E8EEE9] px-3 sm:px-4 lg:px-6 flex items-center justify-between gap-2 sm:gap-4"
    >
      {/* Left: Church symbol + System Name */}
      <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0 overflow-hidden">
        <button
          type="button"
          onClick={onToggleMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden p-2 -ml-1 rounded-lg text-[#17251F] hover:bg-[#F5F8F6] cursor-pointer shrink-0"
        >
          <Menu className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={() => onNavigate('dashboard')}
          className="flex items-center gap-2 sm:gap-2.5 text-left cursor-pointer focus-visible:outline-none flex-1 min-w-0 overflow-hidden"
        >
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg brand-gradient flex items-center justify-center shrink-0 shadow-xs">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className="text-white"
            >
              <path
                d="M12 3v18M7 8h10"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <div className="min-w-0 flex-1 overflow-hidden">
            <span className="sm:hidden block text-sm font-bold text-[#17251F] font-display truncate">
              Mizan MKC
            </span>
            <span className="hidden sm:block text-sm font-bold text-[#17251F] font-display truncate">
              {churchName}
            </span>
            <span className="hidden sm:block text-[11px] text-[#77827D] truncate">
              {t.systemName}
            </span>
          </div>
        </button>
      </div>

      {/* Right: Language selector, Notification bell, User profile */}
      <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
        {/* Language Selector */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setLangOpen((v) => !v);
              setNotifOpen(false);
              setProfileOpen(false);
            }}
            aria-label="Select language"
            className="flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1.5 sm:py-2 rounded-lg border border-[#E8EEE9] text-xs font-semibold text-[#17251F] hover:bg-[#F5F8F6] transition-colors cursor-pointer min-h-[38px] sm:min-h-[40px]"
          >
            <Globe className="w-3.5 h-3.5 text-[#087A50]" />
            <span>{language}</span>
            <ChevronDown className="w-3.5 h-3.5 text-[#77827D]" />
          </button>

          {langOpen && (
            <div className="absolute right-0 mt-2 w-40 bg-white border border-[#E8EEE9] rounded-xl shadow-lg py-1.5 z-50">
              {(
                [
                  { code: 'EN', label: 'English' },
                  { code: 'AM', label: 'አማርኛ (AM)' },
                  { code: 'OM', label: 'Afaan Oromo (OM)' },
                ] as { code: Language; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => {
                    onChangeLanguage(opt.code);
                    setLangOpen(false);
                  }}
                  className="w-full px-3.5 py-2 text-left text-xs flex items-center justify-between hover:bg-[#F5F8F6] text-[#17251F] cursor-pointer"
                >
                  <span>{opt.label}</span>
                  {language === opt.code && (
                    <Check className="w-3.5 h-3.5 text-[#087A50]" />
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Notification Bell */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setNotifOpen((v) => !v);
              setLangOpen(false);
              setProfileOpen(false);
            }}
            aria-label="Notifications"
            className="relative p-2.5 rounded-lg border border-[#E8EEE9] text-[#17251F] hover:bg-[#F5F8F6] transition-colors cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center"
          >
            <Bell className="w-4 h-4 text-[#17251F]" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#087A50] text-white text-[10px] font-semibold tabular-nums flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white border border-[#E8EEE9] rounded-xl shadow-lg overflow-hidden z-50">
              <div className="px-4 py-3 border-b border-[#E8EEE9] flex items-center justify-between">
                <span className="text-xs font-semibold text-[#17251F]">
                  Notifications ({unreadCount} unread)
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen(false);
                    onNavigate('notifications');
                  }}
                  className="text-xs font-medium text-[#087A50] hover:underline cursor-pointer"
                >
                  View All
                </button>
              </div>
              <div className="divide-y divide-[#E8EEE9] max-h-72 overflow-y-auto">
                {notifications.slice(0, 4).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onMarkNotificationRead(item.id);
                      setNotifOpen(false);
                      onNavigate(item.targetSection);
                    }}
                    className={`w-full px-4 py-3 text-left hover:bg-[#F8FBF9] transition-colors cursor-pointer ${
                      !item.read ? 'bg-[#E9F7EF]/45' : 'bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#17251F] truncate">
                        {item.title}
                      </span>
                      <span className="text-[11px] text-[#77827D] shrink-0">
                        {item.timeAgo}
                      </span>
                    </div>
                    <p className="text-xs text-[#77827D] mt-0.5 line-clamp-2">
                      {item.description}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* User Profile Dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setProfileOpen((v) => !v);
              setNotifOpen(false);
              setLangOpen(false);
            }}
            className="flex items-center gap-2.5 pl-1.5 pr-2.5 py-1 rounded-lg border border-[#E8EEE9] hover:bg-[#F5F8F6] transition-colors cursor-pointer min-h-[40px]"
          >
            <Avatar
              src={activeProfile.avatar}
              name={activeProfile.name}
              size="sm"
            />
            <div className="hidden md:block text-left leading-tight">
              <span className="block text-xs font-semibold text-[#17251F]">
                {activeProfile.name}
              </span>
              <span className="block text-[11px] text-[#77827D]">{role}</span>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-[#77827D]" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-60 bg-white border border-[#E8EEE9] rounded-xl shadow-lg py-1.5 z-50">
              <div className="px-3.5 py-2 border-b border-[#E8EEE9]">
                <p className="text-xs font-semibold text-[#17251F]">
                  {activeProfile.name}
                </p>
                <p className="text-[11px] text-[#77827D]">
                  Active Role · {role}
                </p>
              </div>

              <div className="px-3.5 pt-2 pb-1">
                <p className="text-[11px] font-medium text-[#77827D] mb-1">
                  Quick Role Preview
                </p>
                {(
                  [
                    'Admin',
                    'Church Leaders',
                    'Ministry Members',
                    'Church Members',
                  ] as Role[]
                ).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => {
                      onChangeRole(r);
                      setProfileOpen(false);
                    }}
                    className="w-full py-1.5 px-2 rounded-md text-left text-xs flex items-center justify-between hover:bg-[#F5F8F6] text-[#17251F] cursor-pointer"
                  >
                    <span>{r}</span>
                    {role === r && (
                      <Check className="w-3.5 h-3.5 text-[#087A50]" />
                    )}
                  </button>
                ))}
              </div>

              <div className="border-t border-[#E8EEE9] mt-1 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    onNavigate('users');
                  }}
                  className="w-full px-3.5 py-2 text-left text-xs text-[#17251F] hover:bg-[#F5F8F6] flex items-center gap-2 cursor-pointer"
                >
                  <Shield className="w-3.5 h-3.5 text-[#77827D]" />
                  Users & Roles Matrix
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    onNavigate('settings');
                  }}
                  className="w-full px-3.5 py-2 text-left text-xs text-[#17251F] hover:bg-[#F5F8F6] flex items-center gap-2 cursor-pointer"
                >
                  <Settings className="w-3.5 h-3.5 text-[#77827D]" />
                  System Settings
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    onResetDemo();
                  }}
                  className="w-full px-3.5 py-2 text-left text-xs text-[#087A50] hover:bg-[#E9F7EF]/60 flex items-center gap-2 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset Demo Data
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
