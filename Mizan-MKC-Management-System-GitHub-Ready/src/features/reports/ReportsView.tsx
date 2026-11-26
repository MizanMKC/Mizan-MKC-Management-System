import React, { useState } from 'react';
import {
  FileSpreadsheet,
  FileText,
  Lock,
  Printer,
} from 'lucide-react';
import {
  AttendanceSession,
  ChurchEvent,
  Member,
  Ministry,
  Role,
  Transaction,
} from '@/types/index';
import { AttendanceBarChart, MembershipLineChart } from '@/components/ui/Charts';
import { MONTHLY_GROWTH_SERIES, WEEKLY_ATTENDANCE_SERIES } from '@/data/index';
import { canAccessFinance, downloadCsv, formatCurrency } from '@/utils/index';
import { Modal } from '@/components/ui/Modal';

interface ReportsViewProps {
  members: Member[];
  ministries: Ministry[];
  sessions: AttendanceSession[];
  events: ChurchEvent[];
  transactions: Transaction[];
  role: Role;
  currency: 'ETB' | 'USD';
  onNotify: (title: string, description?: string) => void;
}

type ReportTab = 'members' | 'attendance' | 'ministries' | 'events' | 'finance';

export const ReportsView: React.FC<ReportsViewProps> = ({
  members,
  ministries,
  sessions,
  events,
  transactions,
  role,
  currency,
  onNotify,
}) => {
  const [activeTab, setActiveTab] = useState<ReportTab>('members');
  const [pdfModalOpen, setPdfModalOpen] = useState(false);

  const financeAllowed = canAccessFinance(role);

  const handleExportCsv = () => {
    if (activeTab === 'members') {
      downloadCsv(
        'report-members.csv',
        ['ID', 'Full Name', 'Status', 'Ministry', 'Joined Date'],
        members.map((m) => [m.id, m.fullName, m.status, m.ministry, m.joinedDate])
      );
    } else if (activeTab === 'ministries') {
      downloadCsv(
        'report-ministries.csv',
        ['ID', 'Name', 'Coordinator', 'Members', 'Status'],
        ministries.map((m) => [m.id, m.name, m.coordinator, m.memberCount, m.status])
      );
    } else if (activeTab === 'events') {
      downloadCsv(
        'report-events.csv',
        ['ID', 'Title', 'Date', 'Location', 'Expected', 'Status'],
        events.map((e) => [e.id, e.title, e.date, e.location, e.expectedAttendees, e.status])
      );
    } else if (activeTab === 'attendance') {
      downloadCsv(
        'report-attendance.csv',
        ['Session', 'Date', 'Present', 'Visitors'],
        sessions.map((s) => [
          s.serviceName,
          s.date,
          s.entries.filter((e) => e.status === 'Present').length,
          s.visitorsCount,
        ])
      );
    } else if (activeTab === 'finance' && financeAllowed) {
      downloadCsv(
        'report-finance.csv',
        ['Reference', 'Donor', 'Category', 'Method', 'Amount', 'Date'],
        transactions.map((t) => [
          t.reference,
          t.donorName,
          t.category,
          t.method,
          t.amount,
          t.date,
        ])
      );
    }
    onNotify('Spreadsheet exported', `Generated CSV report for ${activeTab}.`);
  };

  const totalIncome = transactions.reduce((s, t) => s + t.amount, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-[#17251F] font-display">
            Reports & Analytics
          </h1>
          <p className="text-xs text-[#77827D] mt-0.5">
            Congregation insights across membership, attendance, ministries, events, and finance
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setPdfModalOpen(true)}
            disabled={activeTab === 'finance' && !financeAllowed}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#E8EEE9] bg-white text-xs font-semibold text-[#17251F] hover:bg-[#F5F8F6] cursor-pointer disabled:opacity-50 min-h-[40px]"
          >
            <FileText className="w-3.5 h-3.5 text-[#087A50]" />
            Export PDF
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={activeTab === 'finance' && !financeAllowed}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg brand-gradient brand-gradient-hover text-white text-xs font-semibold cursor-pointer disabled:opacity-50 min-h-[40px]"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            Export Spreadsheet
          </button>
        </div>
      </div>

      {/* Report Tabs */}
      <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#F5F8F6] border border-[#E8EEE9] w-fit">
        {(
          [
            { id: 'members', label: 'Member Reports' },
            { id: 'attendance', label: 'Attendance Reports' },
            { id: 'ministries', label: 'Ministry Reports' },
            { id: 'events', label: 'Event Reports' },
            { id: 'finance', label: 'Finance Reports' },
          ] as { id: ReportTab; label: string }[]
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
              activeTab === tab.id
                ? 'bg-white text-[#17251F] shadow-xs'
                : 'text-[#77827D] hover:text-[#17251F]'
            }`}
          >
            {tab.id === 'finance' && !financeAllowed && (
              <Lock className="w-3 h-3" />
            )}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'members' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white border border-[#E8EEE9] rounded-xl p-6">
            <h2 className="text-base font-semibold text-[#17251F] font-display mb-1">
              6-Month Congregation Growth
            </h2>
            <p className="text-xs text-[#77827D] mb-4">
              Active and visitor profiles tracked monthly
            </p>
            <MembershipLineChart data={MONTHLY_GROWTH_SERIES} />
          </div>

          <div className="lg:col-span-5 bg-white border border-[#E8EEE9] rounded-xl p-6 space-y-4">
            <h2 className="text-base font-semibold text-[#17251F] font-display">
              Membership Breakdown
            </h2>
            {[
              {
                label: 'Active Members',
                count: members.filter((m) => m.status === 'Active').length,
              },
              {
                label: 'Visitors & Guests',
                count: members.filter((m) => m.status === 'Visitor').length,
              },
              {
                label: 'Inactive Profiles',
                count: members.filter((m) => m.status === 'Inactive').length,
              },
            ].map((row) => {
              const pct = Math.round((row.count / Math.max(members.length, 1)) * 100);
              return (
                <div key={row.label} className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-[#17251F]">{row.label}</span>
                    <span className="text-[#77827D] tabular-nums font-mono">
                      {row.count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[#F2F6F3] overflow-hidden">
                    <div
                      style={{ width: `${pct}%` }}
                      className="h-full rounded-full bg-[#087A50]"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {activeTab === 'attendance' && (
        <div className="bg-white border border-[#E8EEE9] rounded-xl p-6">
          <h2 className="text-base font-semibold text-[#17251F] font-display mb-1">
            Sunday Service Attendance Trend
          </h2>
          <p className="text-xs text-[#77827D] mb-5">
            Member check-ins and first-time visitors over the past six services
          </p>
          <AttendanceBarChart data={WEEKLY_ATTENDANCE_SERIES} />
        </div>
      )}

      {activeTab === 'ministries' && (
        <div className="bg-white border border-[#E8EEE9] rounded-xl p-6 space-y-4">
          <h2 className="text-base font-semibold text-[#17251F] font-display">
            Ministry Participation Summary
          </h2>
          <div className="space-y-3">
            {ministries.map((m) => {
              const pct = Math.min(100, Math.round((m.memberCount / 150) * 100));
              return (
                <div key={m.id} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-[#17251F]">
                      {m.name} · <span className="text-[#77827D]">{m.coordinator}</span>
                    </span>
                    <span className="font-mono tabular-nums text-[#087A50] font-semibold">
                      {m.memberCount} members
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[#F2F6F3] overflow-hidden">
                    <div
                      style={{ width: `${pct}%` }}
                      className="h-full rounded-full bg-[#16A36A]"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {activeTab === 'events' && (
        <div className="bg-white border-2 border-[#BACBC0] rounded-xl overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E8EEE9] bg-[#F8FBF9] text-[11px] font-semibold text-[#77827D]">
                <th className="py-3 px-4">Event</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Expected Attendance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8EEE9] text-xs">
              {events.map((e) => (
                <tr key={e.id}>
                  <td className="py-3 px-4 font-medium text-[#17251F]">{e.title}</td>
                  <td className="py-3 px-4 text-[#77827D]">{e.category}</td>
                  <td className="py-3 px-4 font-mono tabular-nums text-[#77827D]">{e.date}</td>
                  <td className="py-3 px-4 font-semibold text-[#087A50]">{e.status}</td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-[#17251F]">
                    {e.expectedAttendees}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'finance' &&
        (financeAllowed ? (
          <div className="bg-white border border-[#E8EEE9] rounded-xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#E8EEE9]">
              <div>
                <h2 className="text-base font-semibold text-[#17251F] font-display">
                  Finance Summary Report
                </h2>
                <p className="text-xs text-[#77827D]">
                  Aggregated simulated contributions across all digital and cash channels
                </p>
              </div>
              <span className="text-lg font-bold text-[#087A50] font-display tabular-nums">
                {formatCurrency(totalIncome, currency)}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              {(['Telebirr', 'CBE Birr', 'Bank Transfer'] as const).map((method) => {
                const amt = transactions
                  .filter((t) => t.method === method)
                  .reduce((s, t) => s + t.amount, 0);
                return (
                  <div key={method} className="p-4 rounded-lg bg-[#F8FBF9] border border-[#E8EEE9]">
                    <span className="text-[#77827D]">{method}</span>
                    <p className="text-base font-bold text-[#17251F] font-mono tabular-nums mt-1">
                      {formatCurrency(amt, currency)}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="bg-white border border-[#E8EEE9] rounded-xl p-10 text-center">
            <Lock className="w-6 h-6 text-[#087A50] mx-auto mb-2" />
            <p className="text-sm font-semibold text-[#17251F]">
              Finance Reports Restricted
            </p>
            <p className="text-xs text-[#77827D] mt-1">
              Switch to Admin or Church Leaders in Users & Roles to preview financial reports.
            </p>
          </div>
        ))}

      {/* Simulated PDF Export Preview Modal */}
      <Modal
        open={pdfModalOpen}
        onClose={() => setPdfModalOpen(false)}
        title="PDF Report Preview (Simulation)"
        subtitle={`Formatted executive summary · ${activeTab.toUpperCase()} module`}
      >
        <div className="space-y-4">
          <div className="border border-[#E8EEE9] rounded-lg p-5 bg-[#F8FBF9] space-y-2 text-xs">
            <p className="font-bold text-[#087A50] font-display text-sm">
              Mizan Meserete Kristos Church · Management Report
            </p>
            <p className="text-[#77827D] tabular-nums">
              Generated on {new Date().toISOString().slice(0, 10)} · Active Role: {role}
            </p>
            <div className="pt-3 border-t border-[#E8EEE9] space-y-1 text-[#17251F] tabular-nums">
              <p>Total Sample Directory Profiles: {members.length}</p>
              <p>Active Ministries: {ministries.length}</p>
              <p>Published Events: {events.filter((e) => e.status === 'Published').length}</p>
              {financeAllowed && (
                <p>Total Recorded Giving: {formatCurrency(totalIncome, currency)}</p>
              )}
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setPdfModalOpen(false)}
              className="px-4 py-2 rounded-lg border border-[#E8EEE9] text-xs font-semibold text-[#17251F] cursor-pointer"
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => {
                setPdfModalOpen(false);
                onNotify('PDF report simulated', `Saved ${activeTab}-summary-2026-11.pdf (Demo).`);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg brand-gradient text-white text-xs font-semibold cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              Save PDF
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
