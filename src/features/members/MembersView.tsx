import React, { useMemo, useState } from 'react';
import {
  Search,
  Plus,
  Download,
  Edit2,
  Eye,
  LayoutGrid,
  List,
  Phone,
  Mail,
  MapPin,
} from 'lucide-react';
import { Member, MemberStatus, Ministry, Role } from '@/types/index';
import { Avatar } from '@/components/ui/Avatar';
import { Modal } from '@/components/ui/Modal';
import { canManageAdminModules, downloadCsv } from '@/utils/index';

interface MembersViewProps {
  members: Member[];
  ministries: Ministry[];
  role: Role;
  onAddMember: (member: Omit<Member, 'id'>) => void;
  onUpdateMember: (member: Member) => void;
  onNotify: (title: string, description?: string) => void;
  externalAddOpen?: boolean;
  onCloseExternalAdd?: () => void;
}

export const MembersView: React.FC<MembersViewProps> = ({
  members,
  ministries,
  role,
  onAddMember,
  onUpdateMember,
  onNotify,
  externalAddOpen = false,
  onCloseExternalAdd,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | MemberStatus>('All');
  const [ministryFilter, setMinistryFilter] = useState<string>('All');
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');

  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [editingMember, setEditingMember] = useState<Member | null>(null);
  const [addModalOpen, setAddModalOpen] = useState(false);

  const isAddOpen = addModalOpen || externalAddOpen;
  const closeAddModal = () => {
    setAddModalOpen(false);
    onCloseExternalAdd?.();
  };

  const canEdit = canManageAdminModules(role);

  const [formState, setFormState] = useState({
    fullName: '',
    email: '',
    phone: '+251 911 ',
    gender: 'Male' as 'Male' | 'Female',
    status: 'Active' as MemberStatus,
    ministry: ministries[0]?.name || 'Worship & Choir',
    roleInChurch: 'Member',
    address: '',
  });

  const filteredMembers = useMemo(() => {
    return members.filter((m) => {
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        m.fullName.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.phone.toLowerCase().includes(q) ||
        m.ministry.toLowerCase().includes(q);
      const matchesStatus =
        statusFilter === 'All' || m.status === statusFilter;
      const matchesMinistry =
        ministryFilter === 'All' || m.ministry === ministryFilter;
      return matchesSearch && matchesStatus && matchesMinistry;
    });
  }, [members, search, statusFilter, ministryFilter]);

  const handleOpenEdit = (member: Member) => {
    setEditingMember(member);
    setFormState({
      fullName: member.fullName,
      email: member.email,
      phone: member.phone,
      gender: member.gender,
      status: member.status,
      ministry: member.ministry,
      roleInChurch: member.roleInChurch,
      address: member.address,
    });
  };

  const handleSaveNew = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.fullName.trim()) return;
    onAddMember({
      ...formState,
      joinedDate: new Date().toISOString().slice(0, 10),
    });
    setFormState({
      fullName: '',
      email: '',
      phone: '+251 911 ',
      gender: 'Male',
      status: 'Active',
      ministry: ministries[0]?.name || 'Worship & Choir',
      roleInChurch: 'Member',
      address: '',
    });
    closeAddModal();
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMember || !formState.fullName.trim()) return;
    onUpdateMember({
      ...editingMember,
      ...formState,
    });
    setEditingMember(null);
  };

  const handleExport = () => {
    downloadCsv(
      'church-members-directory.csv',
      ['ID', 'Full Name', 'Email', 'Phone', 'Status', 'Ministry', 'Joined Date'],
      filteredMembers.map((m) => [
        m.id,
        m.fullName,
        m.email,
        m.phone,
        m.status,
        m.ministry,
        m.joinedDate,
      ])
    );
    onNotify('Member directory exported', `${filteredMembers.length} member records downloaded as CSV.`);
  };

  const renderStatusText = (status: MemberStatus) => {
    if (status === 'Active') {
      return <span className="text-xs font-semibold text-[#087A50]">Active</span>;
    }
    if (status === 'Visitor') {
      return <span className="text-xs font-semibold text-amber-700">Visitor</span>;
    }
    return <span className="text-xs font-semibold text-[#77827D]">Inactive</span>;
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-[#17251F] font-display">
            Member Directory
          </h1>
          <p className="text-xs text-[#77827D] mt-0.5 tabular-nums">
            {filteredMembers.length} of {members.length} profiles shown · Search, manage status, and ministry placement
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#E8EEE9] bg-white text-xs font-semibold text-[#17251F] hover:bg-[#F5F8F6] transition-colors cursor-pointer min-h-[40px]"
          >
            <Download className="w-3.5 h-3.5 text-[#77827D]" />
            Export
          </button>
          {canEdit && (
            <button
              type="button"
              onClick={() => setAddModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg brand-gradient brand-gradient-hover text-white text-xs font-semibold transition-colors cursor-pointer min-h-[40px]"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Member
            </button>
          )}
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="bg-white border border-[#E8EEE9] rounded-xl p-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#77827D] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, phone, email, or ministry..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-[#E8EEE9] rounded-lg text-[#17251F] placeholder:text-[#77827D] focus:outline-none focus:border-[#087A50]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-[#F5F8F6] border border-[#E8EEE9]">
            {(['All', 'Active', 'Visitor', 'Inactive'] as const).map((st) => (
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

          <select
            aria-label="Filter by ministry"
            value={ministryFilter}
            onChange={(e) => setMinistryFilter(e.target.value)}
            className="px-3 py-2 text-xs font-medium bg-white border border-[#E8EEE9] rounded-lg text-[#17251F] focus:outline-none focus:border-[#087A50] min-h-[38px]"
          >
            <option value="All">All Ministries</option>
            {ministries.map((m) => (
              <option key={m.id} value={m.name}>
                {m.name}
              </option>
            ))}
            <option value="Unassigned">Unassigned</option>
          </select>

          <div className="flex items-center gap-1 p-1 rounded-lg bg-[#F5F8F6] border border-[#E8EEE9]">
            <button
              type="button"
              onClick={() => setViewMode('table')}
              aria-label="Table view"
              className={`p-1.5 rounded-md cursor-pointer ${
                viewMode === 'table' ? 'bg-white text-[#087A50] shadow-xs' : 'text-[#77827D]'
              }`}
            >
              <List className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('cards')}
              aria-label="Card view"
              className={`p-1.5 rounded-md cursor-pointer ${
                viewMode === 'cards' ? 'bg-white text-[#087A50] shadow-xs' : 'text-[#77827D]'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Empty State */}
      {filteredMembers.length === 0 ? (
        <div className="bg-white border border-[#E8EEE9] rounded-xl p-10 text-center">
          <p className="text-sm font-semibold text-[#17251F]">No matching members found</p>
          <p className="text-xs text-[#77827D] mt-1">
            Try clearing your search query or adjusting the status filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setStatusFilter('All');
              setMinistryFilter('All');
            }}
            className="mt-4 px-4 py-2 rounded-lg border border-[#E8EEE9] text-xs font-semibold text-[#087A50] hover:bg-[#E9F7EF] cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : viewMode === 'table' ? (
        <div className="bg-white border-2 border-[#BACBC0] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E8EEE9] bg-[#F8FBF9] text-[11px] font-semibold text-[#77827D]">
                  <th className="py-3 px-4">Member</th>
                  <th className="py-3 px-4">Contact</th>
                  <th className="py-3 px-4">Ministry</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Joined</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8EEE9] text-sm">
                {filteredMembers.map((member) => (
                  <tr
                    key={member.id}
                    className="hover:bg-[#F9FCFA] transition-colors"
                  >
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <Avatar src={member.avatarUrl} name={member.fullName} size="sm" />
                        <div>
                          <p className="font-medium text-[#17251F] text-sm">
                            {member.fullName}
                          </p>
                          <p className="text-xs text-[#77827D]">
                            {member.id} · {member.roleInChurch}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-xs text-[#77827D] tabular-nums">
                      <p className="text-[#17251F]">{member.phone}</p>
                      <p>{member.email}</p>
                    </td>
                    <td className="py-3 px-4 text-xs font-medium text-[#17251F]">
                      {member.ministry}
                    </td>
                    <td className="py-3 px-4">{renderStatusText(member.status)}</td>
                    <td className="py-3 px-4 text-xs text-[#77827D] tabular-nums font-mono">
                      {member.joinedDate}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedMember(member)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium text-[#17251F] hover:bg-[#F2F6F3] cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5 text-[#77827D]" />
                          View
                        </button>
                        {canEdit && (
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(member)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium text-[#087A50] hover:bg-[#E9F7EF] cursor-pointer"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                            Edit
                          </button>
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
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredMembers.map((member) => (
            <div
              key={member.id}
              className="bg-white border border-[#E8EEE9] rounded-xl p-5 flex flex-col justify-between gap-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar src={member.avatarUrl} name={member.fullName} size="md" />
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-[#17251F] truncate">
                      {member.fullName}
                    </h3>
                    <p className="text-xs text-[#77827D] truncate">
                      {member.roleInChurch} · {member.ministry}
                    </p>
                  </div>
                </div>
                {renderStatusText(member.status)}
              </div>

              <div className="space-y-1.5 text-xs text-[#77827D] tabular-nums">
                <p className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-[#087A50]" />
                  {member.phone}
                </p>
                <p className="flex items-center gap-2 truncate">
                  <Mail className="w-3.5 h-3.5 text-[#087A50]" />
                  {member.email}
                </p>
                <p className="flex items-center gap-2 truncate">
                  <MapPin className="w-3.5 h-3.5 text-[#087A50]" />
                  {member.address}
                </p>
              </div>

              <div className="pt-3 border-t border-[#E8EEE9] flex items-center justify-between">
                <span className="text-[11px] text-[#77827D] font-mono tabular-nums">
                  Joined {member.joinedDate}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedMember(member)}
                    className="text-xs font-medium text-[#17251F] hover:text-[#087A50] cursor-pointer"
                  >
                    View Details
                  </button>
                  {canEdit && (
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(member)}
                      className="text-xs font-semibold text-[#087A50] hover:underline cursor-pointer"
                    >
                      Edit
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Member Details Modal */}
      <Modal
        open={Boolean(selectedMember)}
        onClose={() => setSelectedMember(null)}
        title="Member Profile"
        subtitle={selectedMember ? `${selectedMember.id} · Joined ${selectedMember.joinedDate}` : undefined}
      >
        {selectedMember && (
          <div className="space-y-5">
            <div className="flex items-center gap-4 pb-4 border-b border-[#E8EEE9]">
              <Avatar src={selectedMember.avatarUrl} name={selectedMember.fullName} size="lg" />
              <div>
                <h3 className="text-base font-bold text-[#17251F] font-display">
                  {selectedMember.fullName}
                </h3>
                <p className="text-xs text-[#77827D] mt-0.5">
                  {selectedMember.roleInChurch} · {selectedMember.ministry}
                </p>
                <div className="mt-1">{renderStatusText(selectedMember.status)}</div>
              </div>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <dt className="text-[#77827D]">Phone Number</dt>
                <dd className="text-[#17251F] font-medium mt-0.5 tabular-nums">{selectedMember.phone}</dd>
              </div>
              <div>
                <dt className="text-[#77827D]">Email Address</dt>
                <dd className="text-[#17251F] font-medium mt-0.5">{selectedMember.email}</dd>
              </div>
              <div>
                <dt className="text-[#77827D]">Gender</dt>
                <dd className="text-[#17251F] font-medium mt-0.5">{selectedMember.gender}</dd>
              </div>
              <div>
                <dt className="text-[#77827D]">Address</dt>
                <dd className="text-[#17251F] font-medium mt-0.5">{selectedMember.address}</dd>
              </div>
            </dl>

            <div className="pt-4 border-t border-[#E8EEE9] flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setSelectedMember(null)}
                className="px-4 py-2 rounded-lg border border-[#E8EEE9] text-xs font-semibold text-[#17251F] hover:bg-[#F5F8F6] cursor-pointer"
              >
                Close
              </button>
              {canEdit && (
                <button
                  type="button"
                  onClick={() => {
                    const target = selectedMember;
                    setSelectedMember(null);
                    handleOpenEdit(target);
                  }}
                  className="px-4 py-2 rounded-lg brand-gradient text-white text-xs font-semibold cursor-pointer"
                >
                  Edit Profile
                </button>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Add / Edit Member Modal */}
      <Modal
        open={isAddOpen || Boolean(editingMember)}
        onClose={() => {
          closeAddModal();
          setEditingMember(null);
        }}
        title={editingMember ? 'Edit Member Profile' : 'Add New Member'}
        subtitle="Update congregation directory record"
      >
        <form
          onSubmit={editingMember ? handleSaveEdit : handleSaveNew}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#17251F] mb-1">
                Full Name
              </label>
              <input
                type="text"
                required
                value={formState.fullName}
                onChange={(e) => setFormState({ ...formState, fullName: e.target.value })}
                placeholder="e.g. Meron Tadesse"
                className="w-full px-3 py-2 text-sm border border-[#E8EEE9] rounded-lg focus:outline-none focus:border-[#087A50]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#17251F] mb-1">
                Email
              </label>
              <input
                type="email"
                required
                value={formState.email}
                onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                placeholder="name@mail.com"
                className="w-full px-3 py-2 text-sm border border-[#E8EEE9] rounded-lg focus:outline-none focus:border-[#087A50]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#17251F] mb-1">
                Phone
              </label>
              <input
                type="text"
                required
                value={formState.phone}
                onChange={(e) => setFormState({ ...formState, phone: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#E8EEE9] rounded-lg focus:outline-none focus:border-[#087A50]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#17251F] mb-1">
                Ministry Association
              </label>
              <select
                value={formState.ministry}
                onChange={(e) => setFormState({ ...formState, ministry: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#E8EEE9] rounded-lg focus:outline-none focus:border-[#087A50]"
              >
                {ministries.map((m) => (
                  <option key={m.id} value={m.name}>
                    {m.name}
                  </option>
                ))}
                <option value="Unassigned">Unassigned</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#17251F] mb-1">
                Membership Status
              </label>
              <select
                value={formState.status}
                onChange={(e) =>
                  setFormState({ ...formState, status: e.target.value as MemberStatus })
                }
                className="w-full px-3 py-2 text-sm border border-[#E8EEE9] rounded-lg focus:outline-none focus:border-[#087A50]"
              >
                <option value="Active">Active</option>
                <option value="Visitor">Visitor</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#17251F] mb-1">
                Role / Position
              </label>
              <input
                type="text"
                value={formState.roleInChurch}
                onChange={(e) => setFormState({ ...formState, roleInChurch: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#E8EEE9] rounded-lg focus:outline-none focus:border-[#087A50]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#17251F] mb-1">
                Gender
              </label>
              <select
                value={formState.gender}
                onChange={(e) =>
                  setFormState({ ...formState, gender: e.target.value as 'Male' | 'Female' })
                }
                className="w-full px-3 py-2 text-sm border border-[#E8EEE9] rounded-lg focus:outline-none focus:border-[#087A50]"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#17251F] mb-1">
                Residential Address
              </label>
              <input
                type="text"
                value={formState.address}
                onChange={(e) => setFormState({ ...formState, address: e.target.value })}
                placeholder="Sub-City, Area"
                className="w-full px-3 py-2 text-sm border border-[#E8EEE9] rounded-lg focus:outline-none focus:border-[#087A50]"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-[#E8EEE9] flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => {
                closeAddModal();
                setEditingMember(null);
              }}
              className="px-4 py-2 rounded-lg border border-[#E8EEE9] text-xs font-semibold text-[#17251F] hover:bg-[#F5F8F6] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg brand-gradient text-white text-xs font-semibold cursor-pointer"
            >
              {editingMember ? 'Save Changes' : 'Save Member'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
