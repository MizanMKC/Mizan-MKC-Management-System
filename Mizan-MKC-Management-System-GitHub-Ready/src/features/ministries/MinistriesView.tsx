import React, { useState } from 'react';
import { Plus, Users, MapPin, Clock, Eye, Edit2 } from 'lucide-react';
import { Member, Ministry, MinistryStatus, Role } from '@/types/index';
import { Avatar } from '@/components/ui/Avatar';
import { Modal } from '@/components/ui/Modal';
import { canManageAdminModules } from '@/utils/index';

interface MinistriesViewProps {
  ministries: Ministry[];
  members: Member[];
  role: Role;
  onAddMinistry: (ministry: Omit<Ministry, 'id'>) => void;
  onUpdateMinistry: (ministry: Ministry) => void;
}

export const MinistriesView: React.FC<MinistriesViewProps> = ({
  ministries,
  members,
  role,
  onAddMinistry,
  onUpdateMinistry,
}) => {
  const [statusFilter, setStatusFilter] = useState<'All' | MinistryStatus>('All');
  const [viewingMinistry, setViewingMinistry] = useState<Ministry | null>(null);
  const [editingMinistry, setEditingMinistry] = useState<Ministry | null>(null);
  const [addOpen, setAddOpen] = useState(false);

  const canManage = canManageAdminModules(role);

  const [formState, setFormState] = useState({
    name: '',
    coordinator: '',
    memberCount: 15,
    status: 'Active' as MinistryStatus,
    meetingSchedule: '',
    location: '',
    description: '',
  });

  const filtered = ministries.filter(
    (m) => statusFilter === 'All' || m.status === statusFilter
  );

  const totalVolunteers = ministries.reduce((sum, m) => sum + m.memberCount, 0);
  const recruitingCount = ministries.filter((m) => m.status === 'Recruiting').length;

  const openEdit = (ministry: Ministry) => {
    setEditingMinistry(ministry);
    setFormState({
      name: ministry.name,
      coordinator: ministry.coordinator,
      memberCount: ministry.memberCount,
      status: ministry.status,
      meetingSchedule: ministry.meetingSchedule,
      location: ministry.location,
      description: ministry.description,
    });
  };

  const handleSaveNew = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.name.trim()) return;
    onAddMinistry(formState);
    setFormState({
      name: '',
      coordinator: '',
      memberCount: 15,
      status: 'Active',
      meetingSchedule: '',
      location: '',
      description: '',
    });
    setAddOpen(false);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMinistry || !formState.name.trim()) return;
    onUpdateMinistry({ ...editingMinistry, ...formState });
    setEditingMinistry(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-[#17251F] font-display">
            Ministries & Departments
          </h1>
          <p className="text-xs text-[#77827D] mt-0.5 tabular-nums">
            {ministries.length} ministries · {totalVolunteers} active volunteers · {recruitingCount} recruiting teams
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-[#F5F8F6] border border-[#E8EEE9]">
            {(['All', 'Active', 'Recruiting', 'On Break'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  statusFilter === st
                    ? 'bg-white text-[#17251F] shadow-xs'
                    : 'text-[#77827D] hover:text-[#17251F]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          {canManage && (
            <button
              type="button"
              onClick={() => setAddOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg brand-gradient brand-gradient-hover text-white text-xs font-semibold cursor-pointer min-h-[40px]"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Ministry
            </button>
          )}
        </div>
      </div>

      {/* Ministry Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((ministry) => (
          <div
            key={ministry.id}
            className="bg-white border border-[#E8EEE9] rounded-xl p-5 flex flex-col justify-between gap-4 hover:border-[#16A36A]/50 transition-colors"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-base font-semibold text-[#17251F] font-display">
                    {ministry.name}
                  </h2>
                  <p className="text-xs text-[#77827D] mt-0.5">
                    {ministry.id} · {ministry.memberCount} members
                  </p>
                </div>
                <span
                  className={`text-xs font-semibold shrink-0 ${
                    ministry.status === 'Active'
                      ? 'text-[#087A50]'
                      : ministry.status === 'Recruiting'
                        ? 'text-[#16A36A]'
                        : 'text-[#77827D]'
                  }`}
                >
                  {ministry.status}
                </span>
              </div>

              <p className="text-xs text-[#77827D] mt-3 leading-relaxed">
                {ministry.description}
              </p>

              <div className="mt-4 pt-3 border-t border-[#E8EEE9] space-y-2 text-xs text-[#17251F]">
                <div className="flex items-center gap-2">
                  <Avatar
                    src={ministry.coordinatorAvatar}
                    name={ministry.coordinator}
                    size="sm"
                  />
                  <div>
                    <span className="text-[#77827D]">Coordinator: </span>
                    <span className="font-medium">{ministry.coordinator}</span>
                  </div>
                </div>
                <p className="flex items-center gap-2 text-[#77827D]">
                  <Clock className="w-3.5 h-3.5 text-[#087A50] shrink-0" />
                  <span>{ministry.meetingSchedule}</span>
                </p>
                <p className="flex items-center gap-2 text-[#77827D]">
                  <MapPin className="w-3.5 h-3.5 text-[#087A50] shrink-0" />
                  <span>{ministry.location}</span>
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-[#E8EEE9] flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setViewingMinistry(ministry)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#087A50] hover:underline cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" />
                View Ministry
              </button>
              {canManage && (
                <button
                  type="button"
                  onClick={() => openEdit(ministry)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#77827D] hover:text-[#17251F] cursor-pointer"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  Manage
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* View Ministry Modal */}
      <Modal
        open={Boolean(viewingMinistry)}
        onClose={() => setViewingMinistry(null)}
        title={viewingMinistry?.name || 'Ministry Details'}
        subtitle={
          viewingMinistry
            ? `${viewingMinistry.coordinator} · ${viewingMinistry.memberCount} enrolled members`
            : undefined
        }
      >
        {viewingMinistry && (
          <div className="space-y-4">
            <p className="text-sm text-[#17251F]">{viewingMinistry.description}</p>
            <div className="grid grid-cols-2 gap-3 text-xs bg-[#F8FBF9] border border-[#E8EEE9] rounded-lg p-3.5">
              <div>
                <span className="text-[#77827D] block">Schedule</span>
                <span className="font-medium text-[#17251F]">
                  {viewingMinistry.meetingSchedule}
                </span>
              </div>
              <div>
                <span className="text-[#77827D] block">Meeting Venue</span>
                <span className="font-medium text-[#17251F]">
                  {viewingMinistry.location}
                </span>
              </div>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-[#17251F] mb-2 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-[#087A50]" />
                Directory Members Assigned
              </h3>
              <div className="divide-y divide-[#E8EEE9] border border-[#E8EEE9] rounded-lg">
                {members
                  .filter((m) => m.ministry === viewingMinistry.name)
                  .map((m) => (
                    <div
                      key={m.id}
                      className="px-3.5 py-2.5 flex items-center justify-between text-xs"
                    >
                      <div className="flex items-center gap-2.5">
                        <Avatar src={m.avatarUrl} name={m.fullName} size="sm" />
                        <div>
                          <p className="font-medium text-[#17251F]">{m.fullName}</p>
                          <p className="text-[#77827D]">{m.roleInChurch}</p>
                        </div>
                      </div>
                      <span className="text-[#087A50] font-medium">{m.status}</span>
                    </div>
                  ))}
                {members.filter((m) => m.ministry === viewingMinistry.name).length === 0 && (
                  <p className="px-3.5 py-3 text-xs text-[#77827D]">
                    Sample roster members are represented in the aggregate count ({viewingMinistry.memberCount}).
                  </p>
                )}
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setViewingMinistry(null)}
                className="px-4 py-2 rounded-lg brand-gradient text-white text-xs font-semibold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Add / Edit Ministry Modal */}
      <Modal
        open={addOpen || Boolean(editingMinistry)}
        onClose={() => {
          setAddOpen(false);
          setEditingMinistry(null);
        }}
        title={editingMinistry ? 'Manage Ministry' : 'Add Ministry'}
        subtitle="Configure ministry leadership, schedule, and status"
      >
        <form
          onSubmit={editingMinistry ? handleSaveEdit : handleSaveNew}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#17251F] mb-1">
                Ministry Name
              </label>
              <input
                type="text"
                required
                value={formState.name}
                onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                placeholder="e.g. Young Couples Fellowship"
                className="w-full px-3 py-2 text-sm border border-[#E8EEE9] rounded-lg focus:outline-none focus:border-[#087A50]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#17251F] mb-1">
                Coordinator
              </label>
              <input
                type="text"
                required
                value={formState.coordinator}
                onChange={(e) => setFormState({ ...formState, coordinator: e.target.value })}
                placeholder="Coordinator full name"
                className="w-full px-3 py-2 text-sm border border-[#E8EEE9] rounded-lg focus:outline-none focus:border-[#087A50]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#17251F] mb-1">
                Status
              </label>
              <select
                value={formState.status}
                onChange={(e) =>
                  setFormState({ ...formState, status: e.target.value as MinistryStatus })
                }
                className="w-full px-3 py-2 text-sm border border-[#E8EEE9] rounded-lg focus:outline-none focus:border-[#087A50]"
              >
                <option value="Active">Active</option>
                <option value="Recruiting">Recruiting</option>
                <option value="On Break">On Break</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#17251F] mb-1">
                Meeting Schedule
              </label>
              <input
                type="text"
                required
                value={formState.meetingSchedule}
                onChange={(e) =>
                  setFormState({ ...formState, meetingSchedule: e.target.value })
                }
                placeholder="Saturdays · 16:00"
                className="w-full px-3 py-2 text-sm border border-[#E8EEE9] rounded-lg focus:outline-none focus:border-[#087A50]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#17251F] mb-1">
                Location
              </label>
              <input
                type="text"
                required
                value={formState.location}
                onChange={(e) => setFormState({ ...formState, location: e.target.value })}
                placeholder="Fellowship Hall"
                className="w-full px-3 py-2 text-sm border border-[#E8EEE9] rounded-lg focus:outline-none focus:border-[#087A50]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#17251F] mb-1">
                Description
              </label>
              <textarea
                rows={3}
                value={formState.description}
                onChange={(e) => setFormState({ ...formState, description: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#E8EEE9] rounded-lg focus:outline-none focus:border-[#087A50]"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-[#E8EEE9] flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => {
                setAddOpen(false);
                setEditingMinistry(null);
              }}
              className="px-4 py-2 rounded-lg border border-[#E8EEE9] text-xs font-semibold text-[#17251F] hover:bg-[#F5F8F6] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg brand-gradient text-white text-xs font-semibold cursor-pointer"
            >
              Save Ministry
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
