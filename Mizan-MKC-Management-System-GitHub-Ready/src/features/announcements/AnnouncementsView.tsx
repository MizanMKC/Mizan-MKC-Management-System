import React, { useState } from 'react';
import { Megaphone, Plus, Send, Edit2, Trash2 } from 'lucide-react';
import { Announcement, Role } from '@/types/index';
import { Modal } from '@/components/ui/Modal';
import { canManageAdminModules } from '@/utils/index';

interface AnnouncementsViewProps {
  announcements: Announcement[];
  role: Role;
  onAddAnnouncement: (item: Omit<Announcement, 'id'>) => void;
  onUpdateAnnouncement: (item: Announcement) => void;
  onDeleteAnnouncement: (id: string) => void;
}

export const AnnouncementsView: React.FC<AnnouncementsViewProps> = ({
  announcements,
  role,
  onAddAnnouncement,
  onUpdateAnnouncement,
  onDeleteAnnouncement,
}) => {
  const [statusFilter, setStatusFilter] = useState<'All' | 'Published' | 'Draft'>('All');
  const [createOpen, setCreateOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Announcement | null>(null);

  const canManage = canManageAdminModules(role);

  const [formState, setFormState] = useState({
    title: '',
    message: '',
    audience: 'All Members' as Announcement['audience'],
    status: 'Published' as 'Published' | 'Draft',
  });

  const visible = announcements.filter((a) => {
    if (!canManage && a.status === 'Draft') return false;
    return statusFilter === 'All' || a.status === statusFilter;
  });

  const openEdit = (item: Announcement) => {
    setEditingItem(item);
    setFormState({
      title: item.title,
      message: item.message,
      audience: item.audience,
      status: item.status,
    });
  };

  const handleSaveNew = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.title.trim()) return;
    onAddAnnouncement({
      ...formState,
      publishDate: new Date().toISOString().slice(0, 10),
      author: 'Church Office',
    });
    setFormState({
      title: '',
      message: '',
      audience: 'All Members',
      status: 'Published',
    });
    setCreateOpen(false);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem || !formState.title.trim()) return;
    onUpdateAnnouncement({ ...editingItem, ...formState });
    setEditingItem(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-[#17251F] font-display">
            Announcements
          </h1>
          <p className="text-xs text-[#77827D] mt-0.5">
            Broadcast church updates, schedules, and department notices
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {canManage && (
            <div className="flex items-center gap-1 p-1 rounded-lg bg-[#F5F8F6] border border-[#E8EEE9]">
              {(['All', 'Published', 'Draft'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                    statusFilter === st
                      ? 'bg-white text-[#17251F] shadow-xs'
                      : 'text-[#77827D]'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          )}

          {canManage && (
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg brand-gradient brand-gradient-hover text-white text-xs font-semibold cursor-pointer min-h-[40px]"
            >
              <Plus className="w-3.5 h-3.5" />
              New Announcement
            </button>
          )}
        </div>
      </div>

      <div className="space-y-3">
        {visible.map((item) => (
          <div
            key={item.id}
            className="bg-white border border-[#E8EEE9] rounded-xl p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
          >
            <div className="flex items-start gap-3.5 min-w-0">
              <div className="w-9 h-9 rounded-lg bg-[#E9F7EF] text-[#087A50] flex items-center justify-center shrink-0 mt-0.5">
                <Megaphone className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#77827D] tabular-nums">
                  <span>{item.audience}</span>
                  <span aria-hidden="true">·</span>
                  <span>{item.publishDate}</span>
                  <span aria-hidden="true">·</span>
                  <span>By {item.author}</span>
                </div>
                <h2 className="text-base font-semibold text-[#17251F] font-display mt-1">
                  {item.title}
                </h2>
                <p className="text-sm text-[#77827D] mt-1 leading-relaxed">
                  {item.message}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <span
                className={`text-xs font-semibold ${
                  item.status === 'Published' ? 'text-[#087A50]' : 'text-amber-700'
                }`}
              >
                {item.status}
              </span>

              {canManage && (
                <div className="flex items-center gap-2">
                  {item.status === 'Draft' && (
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateAnnouncement({ ...item, status: 'Published' })
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-[#E9F7EF] text-[#087A50] text-xs font-semibold cursor-pointer"
                    >
                      <Send className="w-3 h-3" />
                      Publish
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    aria-label="Edit announcement"
                    className="p-2 rounded-lg text-[#77827D] hover:text-[#17251F] hover:bg-[#F5F8F6] cursor-pointer"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteAnnouncement(item.id)}
                    aria-label="Delete announcement"
                    className="p-2 rounded-lg text-[#77827D] hover:text-rose-700 hover:bg-rose-50 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Create / Edit Modal */}
      <Modal
        open={createOpen || Boolean(editingItem)}
        onClose={() => {
          setCreateOpen(false);
          setEditingItem(null);
        }}
        title={editingItem ? 'Edit Announcement' : 'Create Announcement'}
        subtitle="Select target audience and publish status"
      >
        <form
          onSubmit={editingItem ? handleSaveEdit : handleSaveNew}
          className="space-y-4"
        >
          <div>
            <label className="block text-xs font-medium text-[#17251F] mb-1">
              Headline
            </label>
            <input
              type="text"
              required
              value={formState.title}
              onChange={(e) => setFormState({ ...formState, title: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[#E8EEE9] rounded-lg focus:outline-none focus:border-[#087A50]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-[#17251F] mb-1">
                Audience
              </label>
              <select
                value={formState.audience}
                onChange={(e) =>
                  setFormState({
                    ...formState,
                    audience: e.target.value as Announcement['audience'],
                  })
                }
                className="w-full px-3 py-2 text-sm border border-[#E8EEE9] rounded-lg focus:outline-none focus:border-[#087A50]"
              >
                <option value="All Members">All Members</option>
                <option value="Ministry Leaders">Ministry Leaders</option>
                <option value="Youth Ministry">Youth Ministry</option>
                <option value="Choir & Worship">Choir & Worship</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#17251F] mb-1">
                Status
              </label>
              <select
                value={formState.status}
                onChange={(e) =>
                  setFormState({
                    ...formState,
                    status: e.target.value as 'Published' | 'Draft',
                  })
                }
                className="w-full px-3 py-2 text-sm border border-[#E8EEE9] rounded-lg focus:outline-none focus:border-[#087A50]"
              >
                <option value="Published">Published</option>
                <option value="Draft">Draft</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#17251F] mb-1">
              Message
            </label>
            <textarea
              rows={4}
              required
              value={formState.message}
              onChange={(e) => setFormState({ ...formState, message: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[#E8EEE9] rounded-lg focus:outline-none focus:border-[#087A50]"
            />
          </div>

          <div className="pt-4 border-t border-[#E8EEE9] flex justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setCreateOpen(false);
                setEditingItem(null);
              }}
              className="px-4 py-2 rounded-lg border border-[#E8EEE9] text-xs font-semibold text-[#17251F] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg brand-gradient text-white text-xs font-semibold cursor-pointer"
            >
              Save Announcement
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
