import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  Clock,
  ClipboardCheck,
  Users,
  Plus,
} from 'lucide-react';
import {
  AttendanceSession,
  AttendanceStatus,
  Member,
  Role,
} from '@/types/index';
import { Modal } from '@/components/ui/Modal';

interface AttendanceViewProps {
  sessions: AttendanceSession[];
  members: Member[];
  role: Role;
  onUpdateSession: (session: AttendanceSession) => void;
  onCreateSession: (session: AttendanceSession) => void;
  onNotify: (title: string, description?: string) => void;
}

export const AttendanceView: React.FC<AttendanceViewProps> = ({
  sessions,
  members,
  role,
  onUpdateSession,
  onCreateSession,
  onNotify,
}) => {
  const [selectedId, setSelectedId] = useState(sessions[0]?.id || '');
  const [dateFilter, setDateFilter] = useState('');
  const [newModalOpen, setNewModalOpen] = useState(false);
  const [newServiceName, setNewServiceName] = useState('Sunday Morning Worship Service');
  const [newServiceDate, setNewServiceDate] = useState('2026-11-24');
  const [newVisitorsCount, setNewVisitorsCount] = useState(14);

  const visibleSessions = useMemo(() => {
    if (!dateFilter) return sessions;
    return sessions.filter((s) => s.date === dateFilter);
  }, [sessions, dateFilter]);

  const activeSession =
    sessions.find((s) => s.id === selectedId) || visibleSessions[0] || sessions[0];

  const presentCount = activeSession
    ? activeSession.entries.filter((e) => e.status === 'Present').length
    : 0;
  const absentCount = activeSession
    ? activeSession.entries.filter((e) => e.status === 'Absent').length
    : 0;
  const excusedCount = activeSession
    ? activeSession.entries.filter((e) => e.status === 'Excused').length
    : 0;
  const rate =
    activeSession && activeSession.entries.length > 0
      ? Math.round((presentCount / activeSession.entries.length) * 100)
      : 0;

  const canRecord = role !== 'Church Members';

  const handleToggleStatus = (memberId: string, status: AttendanceStatus) => {
    if (!activeSession || !canRecord) return;
    const updated: AttendanceSession = {
      ...activeSession,
      entries: activeSession.entries.map((entry) =>
        entry.memberId === memberId ? { ...entry, status } : entry
      ),
    };
    onUpdateSession(updated);
  };

  const handleVisitorDelta = (delta: number) => {
    if (!activeSession || !canRecord) return;
    onUpdateSession({
      ...activeSession,
      visitorsCount: Math.max(0, activeSession.visitorsCount + delta),
    });
  };

  const handleCreateSession = (e: React.FormEvent) => {
    e.preventDefault();
    const id = `ATT-${newServiceDate}-${Date.now().toString().slice(-3)}`;
    const created: AttendanceSession = {
      id,
      serviceName: newServiceName,
      date: newServiceDate,
      visitorsCount: newVisitorsCount,
      entries: members.map((m) => ({
        memberId: m.id,
        memberName: m.fullName,
        ministry: m.ministry,
        status: m.status === 'Active' ? 'Present' : 'Absent',
      })),
    };
    onCreateSession(created);
    setSelectedId(id);
    setDateFilter('');
    setNewModalOpen(false);
    onNotify('Attendance sheet created', `${newServiceName} (${newServiceDate}) is ready.`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-[#17251F] font-display">
            Attendance Management
          </h1>
          <p className="text-xs text-[#77827D] mt-0.5">
            Track service attendance, member presence, and first-time guests
          </p>
        </div>

        {canRecord && (
          <button
            type="button"
            onClick={() => setNewModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg brand-gradient brand-gradient-hover text-white text-xs font-semibold cursor-pointer min-h-[40px]"
          >
            <Plus className="w-3.5 h-3.5" />
            Record Attendance
          </button>
        )}
      </div>

      {/* Session & Date Filter Bar */}
      <div className="bg-white border border-[#E8EEE9] rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          <select
            aria-label="Select service session"
            value={activeSession?.id || ''}
            onChange={(e) => setSelectedId(e.target.value)}
            className="px-3 py-2 text-xs font-medium bg-white border border-[#E8EEE9] rounded-lg text-[#17251F] focus:outline-none focus:border-[#087A50] min-w-[260px]"
          >
            {sessions.map((s) => (
              <option key={s.id} value={s.id}>
                {s.date} · {s.serviceName}
              </option>
            ))}
          </select>

          <input
            type="date"
            aria-label="Filter by date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="px-3 py-2 text-xs font-medium bg-white border border-[#E8EEE9] rounded-lg text-[#17251F] focus:outline-none focus:border-[#087A50]"
          />

          {dateFilter && (
            <button
              type="button"
              onClick={() => setDateFilter('')}
              className="text-xs font-medium text-[#087A50] hover:underline cursor-pointer"
            >
              Clear date
            </button>
          )}
        </div>

        {activeSession && canRecord && (
          <button
            type="button"
            onClick={() =>
              onNotify(
                'Attendance saved',
                `${presentCount} present, ${absentCount} absent, ${activeSession.visitorsCount} guests recorded.`
              )
            }
            className="px-4 py-2 rounded-lg border border-[#087A50] text-[#087A50] hover:bg-[#E9F7EF] text-xs font-semibold transition-colors cursor-pointer"
          >
            Save Attendance Log
          </button>
        )}
      </div>

      {/* Summary Cards */}
      {activeSession && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-[#E8EEE9] rounded-xl p-4">
            <span className="text-xs text-[#77827D]">Checked-In Present</span>
            <p className="text-2xl font-bold text-[#087A50] font-display tabular-nums mt-1">
              {presentCount}
            </p>
            <p className="text-xs text-[#77827D] mt-1 tabular-nums">{rate}% attendance rate</p>
          </div>
          <div className="bg-white border border-[#E8EEE9] rounded-xl p-4">
            <span className="text-xs text-[#77827D]">Absent</span>
            <p className="text-2xl font-bold text-[#17251F] font-display tabular-nums mt-1">
              {absentCount}
            </p>
            <p className="text-xs text-[#77827D] mt-1">Follow-up list ready</p>
          </div>
          <div className="bg-white border border-[#E8EEE9] rounded-xl p-4">
            <span className="text-xs text-[#77827D]">Excused</span>
            <p className="text-2xl font-bold text-amber-700 font-display tabular-nums mt-1">
              {excusedCount}
            </p>
            <p className="text-xs text-[#77827D] mt-1">Notified ahead</p>
          </div>
          <div className="bg-white border border-[#E8EEE9] rounded-xl p-4 flex items-center justify-between gap-2">
            <div>
              <span className="text-xs text-[#77827D]">First-Time Visitors</span>
              <p className="text-2xl font-bold text-[#17251F] font-display tabular-nums mt-1">
                {activeSession.visitorsCount}
              </p>
              <p className="text-xs text-[#77827D] mt-1">Welcome desk count</p>
            </div>
            {canRecord && (
              <div className="flex flex-col gap-1">
                <button
                  type="button"
                  onClick={() => handleVisitorDelta(1)}
                  className="w-7 h-7 rounded border border-[#E8EEE9] text-xs font-semibold hover:bg-[#E9F7EF] cursor-pointer"
                >
                  +
                </button>
                <button
                  type="button"
                  onClick={() => handleVisitorDelta(-1)}
                  className="w-7 h-7 rounded border border-[#E8EEE9] text-xs font-semibold hover:bg-[#F5F8F6] cursor-pointer"
                >
                  -
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Checklist Table */}
      {activeSession ? (
        <div className="bg-white border-2 border-[#BACBC0] rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b-2 border-[#BACBC0] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ClipboardCheck className="w-4 h-4 text-[#087A50]" />
              <span className="text-sm font-semibold text-[#17251F]">
                {activeSession.serviceName}
              </span>
            </div>
            <span className="text-xs text-[#77827D] font-mono tabular-nums">
              {activeSession.date}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E8EEE9] bg-[#F8FBF9] text-[11px] font-semibold text-[#77827D]">
                  <th className="py-3 px-4">Member</th>
                  <th className="py-3 px-4">Ministry</th>
                  <th className="py-3 px-4">Current Status</th>
                  <th className="py-3 px-4 text-right">Mark Attendance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8EEE9] text-sm">
                {activeSession.entries.map((entry) => (
                  <tr key={entry.memberId} className="hover:bg-[#F9FCFA]">
                    <td className="py-3 px-4">
                      <p className="font-medium text-[#17251F]">{entry.memberName}</p>
                      <p className="text-xs text-[#77827D] font-mono">{entry.memberId}</p>
                    </td>
                    <td className="py-3 px-4 text-xs text-[#77827D]">
                      {entry.ministry}
                    </td>
                    <td className="py-3 px-4">
                      {entry.status === 'Present' && (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#087A50]">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Present
                        </span>
                      )}
                      {entry.status === 'Absent' && (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-700">
                          <XCircle className="w-3.5 h-3.5" />
                          Absent
                        </span>
                      )}
                      {entry.status === 'Excused' && (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700">
                          <Clock className="w-3.5 h-3.5" />
                          Excused
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#F5F8F6] border border-[#E8EEE9]">
                        {(['Present', 'Absent', 'Excused'] as AttendanceStatus[]).map(
                          (st) => (
                            <button
                              key={st}
                              type="button"
                              disabled={!canRecord}
                              onClick={() => handleToggleStatus(entry.memberId, st)}
                              className={`px-2.5 py-1 text-xs font-medium rounded transition-colors ${
                                !canRecord ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'
                              } ${
                                entry.status === st
                                  ? st === 'Present'
                                    ? 'bg-[#087A50] text-white'
                                    : st === 'Absent'
                                      ? 'bg-rose-600 text-white'
                                      : 'bg-amber-600 text-white'
                                  : 'text-[#77827D] hover:text-[#17251F]'
                              }`}
                            >
                              {st}
                            </button>
                          )
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-white border border-[#E8EEE9] rounded-xl p-10 text-center">
          <Users className="w-6 h-6 text-[#087A50] mx-auto mb-2" />
          <p className="text-sm font-semibold text-[#17251F]">No session for selected date</p>
        </div>
      )}

      {/* Record New Service Modal */}
      <Modal
        open={newModalOpen}
        onClose={() => setNewModalOpen(false)}
        title="Record Service Attendance"
        subtitle="Start a new attendance checklist for a service or event"
      >
        <form onSubmit={handleCreateSession} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#17251F] mb-1">
              Service or Event Name
            </label>
            <input
              type="text"
              required
              value={newServiceName}
              onChange={(e) => setNewServiceName(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-[#E8EEE9] rounded-lg focus:outline-none focus:border-[#087A50]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-[#17251F] mb-1">
                Date
              </label>
              <input
                type="date"
                required
                value={newServiceDate}
                onChange={(e) => setNewServiceDate(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#E8EEE9] rounded-lg focus:outline-none focus:border-[#087A50]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#17251F] mb-1">
                Initial Visitors Count
              </label>
              <input
                type="number"
                min={0}
                value={newVisitorsCount}
                onChange={(e) => setNewVisitorsCount(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm border border-[#E8EEE9] rounded-lg focus:outline-none focus:border-[#087A50]"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-[#E8EEE9] flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setNewModalOpen(false)}
              className="px-4 py-2 rounded-lg border border-[#E8EEE9] text-xs font-semibold text-[#17251F] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg brand-gradient text-white text-xs font-semibold cursor-pointer"
            >
              Create Checklist
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
