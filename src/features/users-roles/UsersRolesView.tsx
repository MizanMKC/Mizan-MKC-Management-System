import React, { useState } from 'react';
import { ShieldCheck, Check, Lock, Edit2 } from 'lucide-react';
import { Role, SystemUser } from '@/types/index';
import { Avatar } from '@/components/ui/Avatar';
import { Modal } from '@/components/ui/Modal';

interface UsersRolesViewProps {
  activeRole: Role;
  onSelectRole: (role: Role) => void;
  users: SystemUser[];
  onUpdateUserRole: (userId: string, newRole: Role) => void;
}

const ROLE_CARDS: {
  role: Role;
  summary: string;
  financeAccess: string;
}[] = [
  {
    role: 'Admin',
    summary:
      'Full system administration, member directory CRUD, finance branch ledger, user roles, and settings.',
    financeAccess: 'Full Access',
  },
  {
    role: 'Church Leaders',
    summary:
      'Pastoral oversight, confidential prayer requests, attendance, events, ministries, and read-only finance reports.',
    financeAccess: 'Read-Only Reports',
  },
  {
    role: 'Ministry Members',
    summary:
      'Ministry coordination, attendance recording, leader prayer requests, and personal giving history.',
    financeAccess: 'Restricted',
  },
  {
    role: 'Church Members',
    summary:
      'Personal giving simulation, congregation prayer requests, upcoming events, and announcements.',
    financeAccess: 'Restricted',
  },
];

const PERMISSION_ROWS = [
  {
    capability: 'Member Directory (Add / Edit)',
    admin: true,
    leaders: true,
    ministry: false,
    members: false,
  },
  {
    capability: 'Ministries & Attendance Recording',
    admin: true,
    leaders: true,
    ministry: true,
    members: false,
  },
  {
    capability: 'Finance Branch (Full Ledger & Reports)',
    admin: true,
    leaders: 'Read-Only',
    ministry: false,
    members: false,
  },
  {
    capability: 'Personal Member Giving & Receipts',
    admin: true,
    leaders: true,
    ministry: true,
    members: true,
  },
  {
    capability: 'Pastoral Staff Only Prayer Requests',
    admin: true,
    leaders: true,
    ministry: false,
    members: false,
  },
  {
    capability: 'Users, Roles & System Settings',
    admin: true,
    leaders: false,
    ministry: false,
    members: false,
  },
];

export const UsersRolesView: React.FC<UsersRolesViewProps> = ({
  activeRole,
  onSelectRole,
  users,
  onUpdateUserRole,
}) => {
  const [editingUser, setEditingUser] = useState<SystemUser | null>(null);
  const [selectedUserRole, setSelectedUserRole] = useState<Role>('Admin');

  const renderCell = (val: boolean | string) => {
    if (val === true) {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#087A50]">
          <Check className="w-3.5 h-3.5" />
          Allowed
        </span>
      );
    }
    if (val === 'Read-Only') {
      return (
        <span className="text-xs font-medium text-amber-700">Read-Only</span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 text-xs text-[#77827D]">
        <Lock className="w-3 h-3" />
        Restricted
      </span>
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-[#17251F] font-display">
          Users & Roles
        </h1>
        <p className="text-xs text-[#77827D] mt-0.5">
          Preview how the interface and finance permissions adapt across the four BRD dashboard roles
        </p>
      </div>

      {/* Role Preview Selector */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-[#17251F] font-display">
            Interactive Role Preview Selector
          </h2>
          <span className="text-xs text-[#087A50] font-semibold">
            Active Preview: {activeRole}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {ROLE_CARDS.map((card) => {
            const isSelected = activeRole === card.role;
            return (
              <button
                key={card.role}
                type="button"
                onClick={() => onSelectRole(card.role)}
                className={`text-left rounded-xl p-5 border transition-colors cursor-pointer flex flex-col justify-between gap-3 ${
                  isSelected
                    ? 'border-[#087A50] bg-[#E9F7EF]/60'
                    : 'border-[#E8EEE9] bg-white hover:border-[#16A36A]/50'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-[#17251F] font-display">
                      {card.role}
                    </span>
                    {isSelected && (
                      <ShieldCheck className="w-4 h-4 text-[#087A50] shrink-0" />
                    )}
                  </div>
                  <p className="text-xs text-[#77827D] mt-2 leading-relaxed">
                    {card.summary}
                  </p>
                </div>
                <div className="pt-3 border-t border-[#E8EEE9] flex items-center justify-between text-xs">
                  <span className="text-[#77827D]">Finance:</span>
                  <span
                    className={`font-semibold ${
                      card.financeAccess === 'Restricted'
                        ? 'text-[#77827D]'
                        : 'text-[#087A50]'
                    }`}
                  >
                    {card.financeAccess}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Permission Matrix */}
      <section className="bg-white border-2 border-[#BACBC0] rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b-2 border-[#BACBC0]">
          <h2 className="text-sm font-semibold text-[#17251F] font-display">
            Role Access Matrix
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E8EEE9] bg-[#F8FBF9] text-[11px] font-semibold text-[#77827D]">
                <th className="py-3 px-4">Module / Capability</th>
                <th className="py-3 px-4">Admin</th>
                <th className="py-3 px-4">Church Leaders</th>
                <th className="py-3 px-4">Ministry Members</th>
                <th className="py-3 px-4">Church Members</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8EEE9] text-xs">
              {PERMISSION_ROWS.map((row) => (
                <tr key={row.capability}>
                  <td className="py-3 px-4 font-medium text-[#17251F]">
                    {row.capability}
                  </td>
                  <td className="py-3 px-4">{renderCell(row.admin)}</td>
                  <td className="py-3 px-4">{renderCell(row.leaders)}</td>
                  <td className="py-3 px-4">{renderCell(row.ministry)}</td>
                  <td className="py-3 px-4">{renderCell(row.members)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* System Users Directory */}
      <section className="bg-white border-2 border-[#BACBC0] rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b-2 border-[#BACBC0]">
          <h2 className="text-sm font-semibold text-[#17251F] font-display">
            Assigned Accounts
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E8EEE9] bg-[#F8FBF9] text-[11px] font-semibold text-[#77827D]">
                <th className="py-3 px-4">User</th>
                <th className="py-3 px-4">Assigned Role</th>
                <th className="py-3 px-4">Department</th>
                <th className="py-3 px-4">Last Active</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8EEE9] text-xs">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-[#F9FCFA]">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <Avatar src={u.avatarUrl} name={u.name} size="sm" />
                      <div>
                        <p className="font-medium text-[#17251F]">{u.name}</p>
                        <p className="text-[11px] text-[#77827D]">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 font-semibold text-[#087A50]">
                    {u.role}
                  </td>
                  <td className="py-3 px-4 text-[#77827D]">{u.department}</td>
                  <td className="py-3 px-4 font-mono tabular-nums text-[#77827D]">
                    {u.lastActive}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      disabled={activeRole !== 'Admin'}
                      onClick={() => {
                        setEditingUser(u);
                        setSelectedUserRole(u.role);
                      }}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#087A50] hover:underline disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                      Change Role
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <Modal
        open={Boolean(editingUser)}
        onClose={() => setEditingUser(null)}
        title="Assign User Role"
        subtitle={editingUser ? `Update access level for ${editingUser.name}` : undefined}
      >
        {editingUser && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#17251F] mb-1.5">
                Select Role
              </label>
              <select
                value={selectedUserRole}
                onChange={(e) => setSelectedUserRole(e.target.value as Role)}
                className="w-full px-3 py-2 text-sm border border-[#E8EEE9] rounded-lg focus:outline-none focus:border-[#087A50]"
              >
                <option value="Admin">Admin</option>
                <option value="Church Leaders">Church Leaders</option>
                <option value="Ministry Members">Ministry Members</option>
                <option value="Church Members">Church Members</option>
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="px-4 py-2 rounded-lg border border-[#E8EEE9] text-xs font-semibold text-[#17251F] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onUpdateUserRole(editingUser.id, selectedUserRole);
                  setEditingUser(null);
                }}
                className="px-4 py-2 rounded-lg brand-gradient text-white text-xs font-semibold cursor-pointer"
              >
                Save Role
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
