import React from 'react';
import { Home, ShieldCheck, Landmark, Layers } from 'lucide-react';
import { NavSection } from '@/types/index';

interface MobileBottomNavProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
}

const MOBILE_NAV_ITEMS: {
  id: NavSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'dashboard', label: 'Home', icon: Home },
  { id: 'users', label: 'Admin', icon: ShieldCheck },
  { id: 'finance', label: 'Finance', icon: Landmark },
  { id: 'ministries', label: 'Ministries', icon: Layers },
];

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeSection,
  onSelectSection,
}) => {
  return (
    <nav
      aria-label="Mobile Quick Navigation"
      className="md:hidden shrink-0 w-full z-40 h-14 bg-white border-t-2 border-[#E8EEE9] px-2 grid grid-cols-4 items-center shadow-[0_-2px_10px_rgba(23,37,31,0.06)]"
    >
      {MOBILE_NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const isActive = activeSection === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelectSection(item.id)}
            className={`flex flex-col items-center justify-center gap-0.5 h-11 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
              isActive
                ? 'text-[#087A50] bg-[#E9F7EF] font-semibold'
                : 'text-[#77827D] hover:text-[#17251F] font-medium'
            }`}
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span className="text-[11px] leading-none">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
};
