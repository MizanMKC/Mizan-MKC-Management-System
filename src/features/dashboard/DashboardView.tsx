import React, { useState } from 'react';
import {
  Users,
  Layers,
  ClipboardCheck,
  Calendar,
  Landmark,
  HandHeart,
  Plus,
  CalendarPlus,
  ArrowUpRight,
  MapPin,
  Clock,
  Lock,
} from 'lucide-react';
import {
  ChurchEvent,
  Language,
  Member,
  Ministry,
  NavSection,
  PrayerRequest,
  Role,
  Transaction,
} from '@/types/index';
import { TRANSLATIONS } from '@/i18n/index';
import { canAccessFinance, canManageAdminModules, formatCurrency } from '@/utils/index';
import { AttendanceBarChart } from '@/components/ui/Charts';
import { RECENT_ACTIVITY_FEED, WEEKLY_ATTENDANCE_SERIES } from '@/data/index';

interface DashboardViewProps {
  language: Language;
  role: Role;
  currency: 'ETB' | 'USD';
  members: Member[];
  ministries: Ministry[];
  events: ChurchEvent[];
  transactions: Transaction[];
  prayerRequests: PrayerRequest[];
  todayAttendanceTotal: number;
  onNavigate: (section: NavSection) => void;
  onOpenAddMember: () => void;
  onOpenCreateEvent: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  language,
  role,
  currency,
  members,
  ministries,
  events,
  transactions,
  prayerRequests,
  todayAttendanceTotal,
  onNavigate,
  onOpenAddMember,
  onOpenCreateEvent,
}) => {
  const t = TRANSLATIONS[language];
  const [chartRange, setChartRange] = useState<'6w' | '4w'>('6w');

  const activeMinistriesCount = ministries.filter((m) => m.status !== 'On Break').length;
  const upcomingEventsList = events.filter((e) => e.status === 'Published');
  const totalGiving = transactions.reduce((sum, tx) => sum + tx.amount, 0);
  const tithesTotal = transactions
    .filter((tx) => tx.category === 'Tithe')
    .reduce((sum, tx) => sum + tx.amount, 0);
  const offeringsTotal = transactions
    .filter((tx) => tx.category === 'Offering')
    .reduce((sum, tx) => sum + tx.amount, 0);
  const otherGivingTotal = totalGiving - tithesTotal - offeringsTotal;
  const pendingRequestsCount = prayerRequests.filter((p) => p.status === 'Pending').length;

  const financeAllowed = canAccessFinance(role);
  const adminActionsAllowed = canManageAdminModules(role);

  const chartData =
    chartRange === '4w'
      ? WEEKLY_ATTENDANCE_SERIES.slice(-4)
      : WEEKLY_ATTENDANCE_SERIES;

  const summaryCards = [
    {
      label: t.cards.totalMembers,
      value: (1256 + members.length).toLocaleString(),
      subtext: '+18 this month',
      icon: Users,
      section: 'members' as NavSection,
    },
    {
      label: t.cards.activeMinistries,
      value: String(activeMinistriesCount),
      subtext: `${ministries.length} total departments`,
      icon: Layers,
      section: 'ministries' as NavSection,
    },
    {
      label: t.cards.todaysAttendance,
      value: todayAttendanceTotal.toLocaleString(),
      subtext: '+5.2% vs last Sunday',
      icon: ClipboardCheck,
      section: 'attendance' as NavSection,
    },
    {
      label: t.cards.upcomingEvents,
      value: String(upcomingEventsList.length),
      subtext: 'Next: Nov 29 Communion',
      icon: Calendar,
      section: 'events' as NavSection,
    },
    {
      label: t.cards.totalGiving,
      value: financeAllowed ? formatCurrency(totalGiving, currency) : 'Restricted',
      subtext: financeAllowed ? 'November contributions' : 'Authorized roles only',
      icon: Landmark,
      section: (financeAllowed ? 'finance' : 'giving') as NavSection,
    },
    {
      label: t.cards.pendingRequests,
      value: String(pendingRequestsCount),
      subtext: `${prayerRequests.length} active prayer items`,
      icon: HandHeart,
      section: 'prayer' as NavSection,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Main Dashboard Hero */}
      <section className="brand-gradient rounded-2xl p-6 sm:p-8 text-white flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div className="max-w-xl">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight font-display text-balance">
            {t.heroTitle}
          </h1>
          <p className="text-sm sm:text-base text-white/85 mt-1.5">
            {t.heroSubtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              if (adminActionsAllowed) {
                onOpenAddMember();
              } else {
                onNavigate('members');
              }
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white text-[#087A50] text-sm font-semibold hover:bg-[#E9F7EF] transition-colors cursor-pointer whitespace-nowrap min-h-[42px]"
          >
            <Plus className="w-4 h-4" />
            <span>{t.addMember}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              if (adminActionsAllowed) {
                onOpenCreateEvent();
              } else {
                onNavigate('events');
              }
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white/15 border border-white/25 text-white text-sm font-semibold hover:bg-white/25 transition-colors cursor-pointer whitespace-nowrap min-h-[42px]"
          >
            <CalendarPlus className="w-4 h-4" />
            <span>{t.createEvent}</span>
          </button>
        </div>
      </section>

      {/* Summary Cards Grid */}
      <section aria-label="Key metrics">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {summaryCards.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.label}
                type="button"
                onClick={() => onNavigate(card.section)}
                className="text-left bg-white border border-[#E8EEE9] rounded-xl p-5 hover:border-[#16A36A]/50 transition-colors cursor-pointer group"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-medium text-[#77827D]">
                    {card.label}
                  </span>
                  <div className="w-9 h-9 rounded-lg bg-[#E9F7EF] text-[#087A50] flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                </div>
                <div className="mt-3 flex items-baseline justify-between gap-2">
                  <span className="text-2xl font-bold text-[#17251F] font-display tabular-nums">
                    {card.value}
                  </span>
                  <span className="text-xs font-medium text-[#087A50] inline-flex items-center gap-0.5 opacity-80 group-hover:opacity-100">
                    Open
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </div>
                <p className="text-xs text-[#77827D] mt-1.5 tabular-nums">
                  {card.subtext}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Charts Row: Attendance Overview + Financial Overview */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-[#E8EEE9] rounded-xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div>
              <h2 className="text-base font-semibold text-[#17251F] font-display">
                {t.sections.attendanceOverview}
              </h2>
              <p className="text-xs text-[#77827D] mt-0.5">
                Weekly Sunday worship participation across members and guests
              </p>
            </div>
            <div className="flex items-center gap-1 p-1 rounded-lg bg-[#F5F8F6] border border-[#E8EEE9]">
              <button
                type="button"
                onClick={() => setChartRange('4w')}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  chartRange === '4w'
                    ? 'bg-white text-[#17251F] shadow-xs'
                    : 'text-[#77827D] hover:text-[#17251F]'
                }`}
              >
                4 Weeks
              </button>
              <button
                type="button"
                onClick={() => setChartRange('6w')}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  chartRange === '6w'
                    ? 'bg-white text-[#17251F] shadow-xs'
                    : 'text-[#77827D] hover:text-[#17251F]'
                }`}
              >
                6 Weeks
              </button>
            </div>
          </div>

          <AttendanceBarChart data={chartData} />
        </div>

        <div className="lg:col-span-5 bg-white border border-[#E8EEE9] rounded-xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-4">
              <div>
                <h2 className="text-base font-semibold text-[#17251F] font-display">
                  {t.sections.financialOverview}
                </h2>
                <p className="text-xs text-[#77827D] mt-0.5">
                  November giving summary by fund category
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate(financeAllowed ? 'finance' : 'giving')}
                className="text-xs font-medium text-[#087A50] hover:underline cursor-pointer shrink-0"
              >
                {t.sections.viewAll}
              </button>
            </div>

            {financeAllowed ? (
              <div className="space-y-4 mt-4">
                <div className="pb-4 border-b border-[#E8EEE9]">
                  <span className="text-xs text-[#77827D]">Total Giving (Month to Date)</span>
                  <p className="text-2xl font-bold text-[#17251F] font-display tabular-nums mt-1">
                    {formatCurrency(totalGiving, currency)}
                  </p>
                </div>

                {[
                  { label: 'Tithes', value: tithesTotal, color: 'bg-[#087A50]' },
                  { label: 'Offerings', value: offeringsTotal, color: 'bg-[#16A36A]' },
                  { label: 'Other Contributions', value: otherGivingTotal, color: 'bg-[#73C99A]' },
                ].map((row) => {
                  const pct =
                    totalGiving > 0 ? Math.round((row.value / totalGiving) * 100) : 0;
                  return (
                    <div key={row.label} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-[#17251F]">{row.label}</span>
                        <span className="text-[#77827D] tabular-nums font-mono">
                          {formatCurrency(row.value, currency)} · {pct}%
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-[#F2F6F3] overflow-hidden">
                        <div
                          style={{ width: `${pct}%` }}
                          className={`h-full rounded-full ${row.color}`}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="py-8 px-4 rounded-xl bg-[#F8FBF9] border border-[#E8EEE9] text-center mt-2">
                <Lock className="w-6 h-6 text-[#087A50] mx-auto mb-2.5" />
                <p className="text-sm font-semibold text-[#17251F]">
                  Church Finance Overview Restricted
                </p>
                <p className="text-xs text-[#77827D] mt-1 max-w-xs mx-auto">
                  Congregation-wide ledger totals are restricted to Admin and authorized Church Leaders.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('giving')}
                  className="mt-4 px-4 py-2 rounded-lg brand-gradient text-white text-xs font-semibold cursor-pointer"
                >
                  Open My Giving History
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Bottom Row: Recent Activity + Upcoming Events */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-white border border-[#E8EEE9] rounded-xl p-6">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2 className="text-base font-semibold text-[#17251F] font-display">
              {t.sections.recentActivity}
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('notifications')}
              className="text-xs font-medium text-[#087A50] hover:underline cursor-pointer"
            >
              {t.sections.viewAll}
            </button>
          </div>
          <div className="divide-y divide-[#E8EEE9]">
            {RECENT_ACTIVITY_FEED.map((item) => (
              <div key={item.id} className="py-3.5 first:pt-1 last:pb-1 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#17251F]">
                    {item.title}
                  </p>
                  <p className="text-xs text-[#77827D] mt-0.5 tabular-nums">
                    {item.type} · {item.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6 bg-white border border-[#E8EEE9] rounded-xl p-6">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2 className="text-base font-semibold text-[#17251F] font-display">
              {t.sections.upcomingEvents}
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('events')}
              className="text-xs font-medium text-[#087A50] hover:underline cursor-pointer"
            >
              {t.sections.viewAll}
            </button>
          </div>

          <div className="divide-y divide-[#E8EEE9]">
            {events.slice(0, 4).map((evt) => (
              <div
                key={evt.id}
                className="py-3.5 first:pt-1 last:pb-1 flex items-start justify-between gap-4"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#17251F] truncate">
                    {evt.title}
                  </p>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#77827D] mt-1 tabular-nums">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-[#087A50]" />
                      {evt.date}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-[#77827D]" />
                      {evt.time}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#77827D]" />
                      {evt.location}
                    </span>
                  </div>
                </div>
                <span
                  className={`text-xs font-semibold shrink-0 ${
                    evt.status === 'Published'
                      ? 'text-[#087A50]'
                      : evt.status === 'Cancelled'
                        ? 'text-rose-700'
                        : 'text-amber-700'
                  }`}
                >
                  {evt.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
