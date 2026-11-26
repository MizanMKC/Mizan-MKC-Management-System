import { useCallback, useState } from 'react';
import {
  Announcement,
  AttendanceSession,
  ChurchEvent,
  ChurchSettings,
  Language,
  Member,
  Ministry,
  NavSection,
  NotificationItem,
  PrayerRequest,
  PrayerStatus,
  Role,
  SystemUser,
  ToastMessage,
  Transaction,
} from '@/types/index';
import {
  INITIAL_ANNOUNCEMENTS,
  INITIAL_ATTENDANCE_SESSIONS,
  INITIAL_EVENTS,
  INITIAL_MEMBERS,
  INITIAL_MINISTRIES,
  INITIAL_NOTIFICATIONS,
  INITIAL_PRAYER_REQUESTS,
  INITIAL_SETTINGS,
  INITIAL_TRANSACTIONS,
  INITIAL_USERS,
} from '@/data/index';
import { Header } from '@/components/layout/Header';
import { Sidebar } from '@/components/layout/Sidebar';
import { MobileBottomNav } from '@/components/layout/MobileBottomNav';
import { ToastContainer } from '@/components/ui/ToastContainer';
import { DashboardView } from '@/features/dashboard/DashboardView';
import { MembersView } from '@/features/members/MembersView';
import { MinistriesView } from '@/features/ministries/MinistriesView';
import { AttendanceView } from '@/features/attendance/AttendanceView';
import { EventsView } from '@/features/events/EventsView';
import { FinanceView } from '@/features/finance/FinanceView';
import { GivingView } from '@/features/giving/GivingView';
import { PrayerRequestsView } from '@/features/prayer/PrayerRequestsView';
import { AnnouncementsView } from '@/features/announcements/AnnouncementsView';
import { NotificationsView } from '@/features/notifications/NotificationsView';
import { ReportsView } from '@/features/reports/ReportsView';
import { UsersRolesView } from '@/features/users-roles/UsersRolesView';
import { SettingsView } from '@/features/settings/SettingsView';

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [language, setLanguage] = useState<Language>('EN');
  const [role, setRole] = useState<Role>('Admin');

  const [members, setMembers] = useState<Member[]>(INITIAL_MEMBERS);
  const [ministries, setMinistries] = useState<Ministry[]>(INITIAL_MINISTRIES);
  const [attendanceSessions, setAttendanceSessions] = useState<AttendanceSession[]>(
    INITIAL_ATTENDANCE_SESSIONS
  );
  const [events, setEvents] = useState<ChurchEvent[]>(INITIAL_EVENTS);
  const [transactions, setTransactions] = useState<Transaction[]>(INITIAL_TRANSACTIONS);
  const [prayerRequests, setPrayerRequests] = useState<PrayerRequest[]>(
    INITIAL_PRAYER_REQUESTS
  );
  const [announcements, setAnnouncements] = useState<Announcement[]>(
    INITIAL_ANNOUNCEMENTS
  );
  const [notifications, setNotifications] = useState<NotificationItem[]>(
    INITIAL_NOTIFICATIONS
  );
  const [users, setUsers] = useState<SystemUser[]>(INITIAL_USERS);
  const [settings, setSettings] = useState<ChurchSettings>(INITIAL_SETTINGS);

  const [quickAddMemberOpen, setQuickAddMemberOpen] = useState(false);
  const [quickCreateEventOpen, setQuickCreateEventOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const pushToast = useCallback(
    (
      title: string,
      description?: string,
      type: ToastMessage['type'] = 'success'
    ) => {
      const id = `TST-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, title, description, type }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    []
  );

  const handleDismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const handleRoleChange = (nextRole: Role) => {
    setRole(nextRole);
    pushToast('Role preview updated', `Now viewing interface as ${nextRole}.`, 'info');
  };

  const handleResetDemo = () => {
    setMembers(INITIAL_MEMBERS);
    setMinistries(INITIAL_MINISTRIES);
    setAttendanceSessions(INITIAL_ATTENDANCE_SESSIONS);
    setEvents(INITIAL_EVENTS);
    setTransactions(INITIAL_TRANSACTIONS);
    setPrayerRequests(INITIAL_PRAYER_REQUESTS);
    setAnnouncements(INITIAL_ANNOUNCEMENTS);
    setNotifications(INITIAL_NOTIFICATIONS);
    setUsers(INITIAL_USERS);
    setSettings(INITIAL_SETTINGS);
    setRole('Admin');
    setLanguage('EN');
    setActiveSection('dashboard');
    pushToast('Demo data restored', 'All sample records have been reset.', 'info');
  };

  // CRUD handlers
  const handleAddMember = (data: Omit<Member, 'id'>) => {
    const newMember: Member = {
      ...data,
      id: `MBR-${101 + members.length}`,
    };
    setMembers((prev) => [newMember, ...prev]);
    pushToast('Member added', `${newMember.fullName} added to the directory.`);
  };

  const handleUpdateMember = (updated: Member) => {
    setMembers((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
    pushToast('Member updated', `${updated.fullName} profile saved.`);
  };

  const handleAddMinistry = (data: Omit<Ministry, 'id'>) => {
    const created: Ministry = {
      ...data,
      id: `MIN-0${ministries.length + 1}`,
    };
    setMinistries((prev) => [...prev, created]);
    pushToast('Ministry created', `${created.name} is now listed.`);
  };

  const handleUpdateMinistry = (updated: Ministry) => {
    setMinistries((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
    pushToast('Ministry updated', `${updated.name} details saved.`);
  };

  const handleUpdateAttendanceSession = (updated: AttendanceSession) => {
    setAttendanceSessions((prev) =>
      prev.map((s) => (s.id === updated.id ? updated : s))
    );
  };

  const handleCreateAttendanceSession = (created: AttendanceSession) => {
    setAttendanceSessions((prev) => [created, ...prev]);
  };

  const handleAddEvent = (data: Omit<ChurchEvent, 'id'>) => {
    const created: ChurchEvent = {
      ...data,
      id: `EVT-${201 + events.length}`,
    };
    setEvents((prev) => [created, ...prev]);
    pushToast('Event created', `${created.title} scheduled for ${created.date}.`);
  };

  const handleUpdateEvent = (updated: ChurchEvent) => {
    setEvents((prev) => prev.map((e) => (e.id === updated.id ? updated : e)));
    pushToast('Event updated', `${updated.title} has been updated.`);
  };

  const handleAddTransaction = (data: Omit<Transaction, 'id' | 'reference'>) => {
    const prefix =
      data.method === 'Telebirr'
        ? 'TLB'
        : data.method === 'CBE Birr'
          ? 'CBE'
          : data.method === 'Bank Transfer'
            ? 'BNK'
            : data.method === 'Mobile Money'
              ? 'MBM'
              : 'CSH';
    const created: Transaction = {
      ...data,
      id: `TXN-${9042 + transactions.length}`,
      reference: `${prefix}-20261124-${Math.floor(100 + Math.random() * 899)}`,
    };
    setTransactions((prev) => [created, ...prev]);
    pushToast(
      'Contribution recorded (Demo)',
      `${created.category} via ${created.method} · ${created.reference}`
    );
  };

  const handleAddPrayerRequest = (data: Omit<PrayerRequest, 'id'>) => {
    const created: PrayerRequest = {
      ...data,
      id: `PRY-${301 + prayerRequests.length}`,
    };
    setPrayerRequests((prev) => [created, ...prev]);
    pushToast('Prayer request submitted', `Visibility: ${created.visibility}`);
  };

  const handleUpdatePrayerStatus = (id: string, status: PrayerStatus) => {
    setPrayerRequests((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status } : r))
    );
    pushToast('Prayer status updated', `Marked as ${status}.`);
  };

  const handleAddAnnouncement = (data: Omit<Announcement, 'id'>) => {
    const created: Announcement = {
      ...data,
      id: `ANN-${401 + announcements.length}`,
    };
    setAnnouncements((prev) => [created, ...prev]);
    pushToast('Announcement saved', `${created.title} (${created.status})`);
  };

  const handleUpdateAnnouncement = (updated: Announcement) => {
    setAnnouncements((prev) =>
      prev.map((a) => (a.id === updated.id ? updated : a))
    );
    pushToast('Announcement updated', `${updated.title} saved.`);
  };

  const handleDeleteAnnouncement = (id: string) => {
    setAnnouncements((prev) => prev.filter((a) => a.id !== id));
    pushToast('Announcement removed', undefined, 'info');
  };

  const handleMarkNotificationRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const handleMarkAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    pushToast('Notifications cleared', 'All items marked as read.');
  };

  const handleUpdateUserRole = (userId: string, newRole: Role) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, role: newRole } : u))
    );
    pushToast('User role updated', `Assigned ${newRole} permissions.`);
  };

  const handleSaveSettings = (updated: ChurchSettings) => {
    setSettings(updated);
    setLanguage(updated.defaultLanguage);
    pushToast('Settings saved', 'Church preferences updated.');
  };

  const unreadNotifications = notifications.filter((n) => !n.read).length;
  const latestSession = attendanceSessions[0];
  const todayAttendanceTotal = latestSession
    ? 860 +
      latestSession.entries.filter((e) => e.status === 'Present').length +
      latestSession.visitorsCount -
      22
    : 872;

  return (
    <div className="h-dvh overflow-hidden bg-white text-[#17251F] flex flex-col">
      <Header
        churchName={settings.churchName}
        language={language}
        onChangeLanguage={setLanguage}
        role={role}
        onChangeRole={handleRoleChange}
        notifications={notifications}
        onMarkNotificationRead={handleMarkNotificationRead}
        onNavigate={setActiveSection}
        onToggleMobileMenu={() => setMobileMenuOpen((v) => !v)}
        onResetDemo={handleResetDemo}
      />

      <div className="flex flex-1 min-h-0 overflow-hidden">
        <Sidebar
          activeSection={activeSection}
          onSelectSection={setActiveSection}
          language={language}
          role={role}
          unreadNotifications={unreadNotifications}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        <main className="flex-1 min-w-0 h-full overflow-y-auto bg-[#FCFEFD] p-4 sm:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">
            {activeSection === 'dashboard' && (
              <DashboardView
                language={language}
                role={role}
                currency={settings.currency}
                members={members}
                ministries={ministries}
                events={events}
                transactions={transactions}
                prayerRequests={prayerRequests}
                todayAttendanceTotal={todayAttendanceTotal}
                onNavigate={setActiveSection}
                onOpenAddMember={() => {
                  setActiveSection('members');
                  setQuickAddMemberOpen(true);
                }}
                onOpenCreateEvent={() => {
                  setActiveSection('events');
                  setQuickCreateEventOpen(true);
                }}
              />
            )}

            {activeSection === 'members' && (
              <MembersView
                members={members}
                ministries={ministries}
                role={role}
                onAddMember={handleAddMember}
                onUpdateMember={handleUpdateMember}
                onNotify={(title, desc) => pushToast(title, desc)}
                externalAddOpen={quickAddMemberOpen}
                onCloseExternalAdd={() => setQuickAddMemberOpen(false)}
              />
            )}

            {activeSection === 'ministries' && (
              <MinistriesView
                ministries={ministries}
                members={members}
                role={role}
                onAddMinistry={handleAddMinistry}
                onUpdateMinistry={handleUpdateMinistry}
              />
            )}

            {activeSection === 'attendance' && (
              <AttendanceView
                sessions={attendanceSessions}
                members={members}
                role={role}
                onUpdateSession={handleUpdateAttendanceSession}
                onCreateSession={handleCreateAttendanceSession}
                onNotify={(title, desc) => pushToast(title, desc)}
              />
            )}

            {activeSection === 'events' && (
              <EventsView
                events={events}
                role={role}
                onAddEvent={handleAddEvent}
                onUpdateEvent={handleUpdateEvent}
                onNotify={(title, desc) => pushToast(title, desc)}
                externalCreateOpen={quickCreateEventOpen}
                onCloseExternalCreate={() => setQuickCreateEventOpen(false)}
              />
            )}

            {activeSection === 'finance' && (
              <FinanceView
                transactions={transactions}
                role={role}
                currency={settings.currency}
                onAddTransaction={handleAddTransaction}
                onSwitchToAdmin={() => handleRoleChange('Admin')}
                onNavigate={setActiveSection}
                onNotify={(title, desc) => pushToast(title, desc)}
              />
            )}

            {activeSection === 'giving' && (
              <GivingView
                transactions={transactions}
                currency={settings.currency}
                onSubmitGiving={handleAddTransaction}
                onNotify={(title, desc) => pushToast(title, desc)}
              />
            )}

            {activeSection === 'prayer' && (
              <PrayerRequestsView
                requests={prayerRequests}
                role={role}
                onAddRequest={handleAddPrayerRequest}
                onUpdateStatus={handleUpdatePrayerStatus}
              />
            )}

            {activeSection === 'announcements' && (
              <AnnouncementsView
                announcements={announcements}
                role={role}
                onAddAnnouncement={handleAddAnnouncement}
                onUpdateAnnouncement={handleUpdateAnnouncement}
                onDeleteAnnouncement={handleDeleteAnnouncement}
              />
            )}

            {activeSection === 'notifications' && (
              <NotificationsView
                notifications={notifications}
                onMarkRead={handleMarkNotificationRead}
                onMarkAllRead={handleMarkAllNotificationsRead}
                onNavigate={setActiveSection}
              />
            )}

            {activeSection === 'reports' && (
              <ReportsView
                members={members}
                ministries={ministries}
                sessions={attendanceSessions}
                events={events}
                transactions={transactions}
                role={role}
                currency={settings.currency}
                onNotify={(title, desc) => pushToast(title, desc)}
              />
            )}

            {activeSection === 'users' && (
              <UsersRolesView
                activeRole={role}
                onSelectRole={handleRoleChange}
                users={users}
                onUpdateUserRole={handleUpdateUserRole}
              />
            )}

            {activeSection === 'settings' && (
              <SettingsView
                settings={settings}
                onSaveSettings={handleSaveSettings}
              />
            )}
          </div>
        </main>
      </div>

      <MobileBottomNav
        activeSection={activeSection}
        onSelectSection={setActiveSection}
      />

      <ToastContainer toasts={toasts} onDismiss={handleDismissToast} />
    </div>
  );
}
