import React, { useMemo, useState } from 'react';
import {
  Calendar as CalendarIcon,
  List,
  Plus,
  MapPin,
  Clock,
  Users,
  Edit2,
  Eye,
  Send,
  Ban,
} from 'lucide-react';
import { ChurchEvent, EventStatus, Role } from '@/types/index';
import { Modal } from '@/components/ui/Modal';
import { canManageAdminModules } from '@/utils/index';

interface EventsViewProps {
  events: ChurchEvent[];
  role: Role;
  onAddEvent: (event: Omit<ChurchEvent, 'id'>) => void;
  onUpdateEvent: (event: ChurchEvent) => void;
  onNotify: (title: string, description?: string) => void;
  externalCreateOpen?: boolean;
  onCloseExternalCreate?: () => void;
}

export const EventsView: React.FC<EventsViewProps> = ({
  events,
  role,
  onAddEvent,
  onUpdateEvent,
  onNotify,
  externalCreateOpen = false,
  onCloseExternalCreate,
}) => {
  const [viewMode, setViewMode] = useState<'cards' | 'calendar'>('cards');
  const [statusFilter, setStatusFilter] = useState<'All' | EventStatus>('All');
  const [viewingEvent, setViewingEvent] = useState<ChurchEvent | null>(null);
  const [editingEvent, setEditingEvent] = useState<ChurchEvent | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const canManage = canManageAdminModules(role);
  const isCreateOpen = createOpen || externalCreateOpen;
  const closeCreate = () => {
    setCreateOpen(false);
    onCloseExternalCreate?.();
  };

  const [formState, setFormState] = useState({
    title: '',
    category: 'Worship Service' as ChurchEvent['category'],
    date: '2026-12-06',
    time: '09:00 – 11:30',
    location: 'Main Sanctuary',
    organizer: 'Church Office',
    expectedAttendees: 150,
    status: 'Published' as EventStatus,
    description: '',
  });

  const filteredEvents = useMemo(
    () =>
      events.filter((e) => statusFilter === 'All' || e.status === statusFilter),
    [events, statusFilter]
  );

  // Calendar grid for December 2026 (plus late Nov)
  const calendarDays = useMemo(() => {
    // Dec 2026 starts on Tuesday (index 2 in Sun-Sat)
    const cells: { dateStr: string; dayNum: number; isCurrentMonth: boolean }[] = [];
    // Nov 29, 30
    cells.push({ dateStr: '2026-11-29', dayNum: 29, isCurrentMonth: false });
    cells.push({ dateStr: '2026-11-30', dayNum: 30, isCurrentMonth: false });
    for (let d = 1; d <= 31; d++) {
      const dd = d < 10 ? `0${d}` : `${d}`;
      cells.push({ dateStr: `2026-12-${dd}`, dayNum: d, isCurrentMonth: true });
    }
    while (cells.length % 7 !== 0) {
      const nextDay = cells.length - 32;
      cells.push({
        dateStr: `2027-01-0${nextDay}`,
        dayNum: nextDay,
        isCurrentMonth: false,
      });
    }
    return cells;
  }, []);

  const openEdit = (evt: ChurchEvent) => {
    setEditingEvent(evt);
    setFormState({
      title: evt.title,
      category: evt.category,
      date: evt.date,
      time: evt.time,
      location: evt.location,
      organizer: evt.organizer,
      expectedAttendees: evt.expectedAttendees,
      status: evt.status,
      description: evt.description,
    });
  };

  const handleSaveNew = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.title.trim()) return;
    onAddEvent(formState);
    setFormState({
      title: '',
      category: 'Worship Service',
      date: '2026-12-06',
      time: '09:00 – 11:30',
      location: 'Main Sanctuary',
      organizer: 'Church Office',
      expectedAttendees: 150,
      status: 'Published',
      description: '',
    });
    closeCreate();
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEvent || !formState.title.trim()) return;
    onUpdateEvent({ ...editingEvent, ...formState });
    setEditingEvent(null);
  };

  const handlePublish = (evt: ChurchEvent) => {
    onUpdateEvent({ ...evt, status: 'Published' });
    onNotify('Event published', `${evt.title} is now visible to the congregation.`);
  };

  const handleCancelEvent = (evt: ChurchEvent) => {
    onUpdateEvent({ ...evt, status: 'Cancelled' });
    onNotify('Event cancelled', `${evt.title} has been marked as cancelled.`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-[#17251F] font-display">
            Events & Services
          </h1>
          <p className="text-xs text-[#77827D] mt-0.5 tabular-nums">
            {events.filter((e) => e.status === 'Published').length} published upcoming events · Schedule, publish, and manage venues
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-[#F5F8F6] border border-[#E8EEE9]">
            <button
              type="button"
              onClick={() => setViewMode('cards')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                viewMode === 'cards'
                  ? 'bg-white text-[#17251F] shadow-xs'
                  : 'text-[#77827D]'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              Events
            </button>
            <button
              type="button"
              onClick={() => setViewMode('calendar')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                viewMode === 'calendar'
                  ? 'bg-white text-[#17251F] shadow-xs'
                  : 'text-[#77827D]'
              }`}
            >
              <CalendarIcon className="w-3.5 h-3.5" />
              Calendar
            </button>
          </div>

          {canManage && (
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg brand-gradient brand-gradient-hover text-white text-xs font-semibold cursor-pointer min-h-[40px]"
            >
              <Plus className="w-3.5 h-3.5" />
              Create Event
            </button>
          )}
        </div>
      </div>

      {/* Status Filter Row */}
      <div className="flex items-center gap-1 p-1 rounded-lg bg-[#F5F8F6] border border-[#E8EEE9] w-fit">
        {(['All', 'Published', 'Draft', 'Cancelled'] as const).map((st) => (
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

      {viewMode === 'cards' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredEvents.map((evt) => (
            <div
              key={evt.id}
              className="bg-white border border-[#E8EEE9] rounded-xl p-5 flex flex-col justify-between gap-4 hover:border-[#16A36A]/50 transition-colors"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-[#77827D]">
                      {evt.category} · {evt.organizer}
                    </p>
                    <h2 className="text-base font-semibold text-[#17251F] font-display mt-1">
                      {evt.title}
                    </h2>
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

                <p className="text-xs text-[#77827D] mt-2 leading-relaxed">
                  {evt.description}
                </p>

                <div className="mt-4 pt-3 border-t border-[#E8EEE9] grid grid-cols-2 gap-2 text-xs text-[#17251F] tabular-nums">
                  <span className="flex items-center gap-1.5">
                    <CalendarIcon className="w-3.5 h-3.5 text-[#087A50]" />
                    {evt.date}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#087A50]" />
                    {evt.time}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#77827D]" />
                    {evt.location}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-[#77827D]" />
                    {evt.expectedAttendees} expected
                  </span>
                </div>
              </div>

              <div className="pt-3 border-t border-[#E8EEE9] flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setViewingEvent(evt)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#087A50] hover:underline cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  View Details
                </button>

                {canManage && (
                  <div className="flex items-center gap-3">
                    {evt.status === 'Draft' && (
                      <button
                        type="button"
                        onClick={() => handlePublish(evt)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#087A50] hover:underline cursor-pointer"
                      >
                        <Send className="w-3 h-3" />
                        Publish
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => openEdit(evt)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#17251F] hover:text-[#087A50] cursor-pointer"
                    >
                      <Edit2 className="w-3 h-3" />
                      Edit
                    </button>
                    {evt.status !== 'Cancelled' && (
                      <button
                        type="button"
                        onClick={() => handleCancelEvent(evt)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-rose-700 hover:underline cursor-pointer"
                      >
                        <Ban className="w-3 h-3" />
                        Cancel
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white border border-[#E8EEE9] rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#E8EEE9] flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#17251F] font-display">
              December 2026 Church Calendar
            </h2>
            <span className="text-xs text-[#77827D]">Click any event to view details</span>
          </div>
          <div className="grid grid-cols-7 border-b border-[#E8EEE9] bg-[#F8FBF9] text-[11px] font-semibold text-[#77827D]">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <div key={d} className="py-2.5 px-2 text-center">
                {d}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 divide-x divide-y divide-[#E8EEE9]">
            {calendarDays.map((cell) => {
              const dayEvents = filteredEvents.filter((e) => e.date === cell.dateStr);
              return (
                <div
                  key={cell.dateStr}
                  className={`min-h-[92px] p-2 ${
                    cell.isCurrentMonth ? 'bg-white' : 'bg-[#FAFCFB]'
                  }`}
                >
                  <span
                    className={`text-xs tabular-nums font-mono ${
                      cell.isCurrentMonth ? 'text-[#17251F] font-medium' : 'text-[#77827D]'
                    }`}
                  >
                    {cell.dayNum}
                  </span>
                  <div className="mt-1.5 space-y-1">
                    {dayEvents.map((ev) => (
                      <button
                        key={ev.id}
                        type="button"
                        onClick={() => setViewingEvent(ev)}
                        className={`w-full text-left px-1.5 py-1 rounded text-[11px] font-medium truncate cursor-pointer ${
                          ev.status === 'Cancelled'
                            ? 'bg-rose-50 text-rose-700'
                            : 'bg-[#E9F7EF] text-[#087A50] hover:bg-[#D5EFE0]'
                        }`}
                      >
                        {ev.title}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* View Event Details Modal */}
      <Modal
        open={Boolean(viewingEvent)}
        onClose={() => setViewingEvent(null)}
        title={viewingEvent?.title || 'Event Details'}
        subtitle={
          viewingEvent
            ? `${viewingEvent.category} · ${viewingEvent.status}`
            : undefined
        }
      >
        {viewingEvent && (
          <div className="space-y-4">
            <p className="text-sm text-[#17251F]">{viewingEvent.description}</p>
            <dl className="grid grid-cols-2 gap-3 text-xs bg-[#F8FBF9] border border-[#E8EEE9] rounded-lg p-4">
              <div>
                <dt className="text-[#77827D]">Date</dt>
                <dd className="font-medium text-[#17251F] mt-0.5 tabular-nums">{viewingEvent.date}</dd>
              </div>
              <div>
                <dt className="text-[#77827D]">Time</dt>
                <dd className="font-medium text-[#17251F] mt-0.5 tabular-nums">{viewingEvent.time}</dd>
              </div>
              <div>
                <dt className="text-[#77827D]">Venue</dt>
                <dd className="font-medium text-[#17251F] mt-0.5">{viewingEvent.location}</dd>
              </div>
              <div>
                <dt className="text-[#77827D]">Organizer</dt>
                <dd className="font-medium text-[#17251F] mt-0.5">{viewingEvent.organizer}</dd>
              </div>
            </dl>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setViewingEvent(null)}
                className="px-4 py-2 rounded-lg border border-[#E8EEE9] text-xs font-semibold text-[#17251F] cursor-pointer"
              >
                Close
              </button>
              {canManage && (
                <button
                  type="button"
                  onClick={() => {
                    const target = viewingEvent;
                    setViewingEvent(null);
                    openEdit(target);
                  }}
                  className="px-4 py-2 rounded-lg brand-gradient text-white text-xs font-semibold cursor-pointer"
                >
                  Edit Event
                </button>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Create / Edit Event Modal */}
      <Modal
        open={isCreateOpen || Boolean(editingEvent)}
        onClose={() => {
          closeCreate();
          setEditingEvent(null);
        }}
        title={editingEvent ? 'Edit Event' : 'Create Church Event'}
        subtitle="Schedule worship services, fellowships, and outreach events"
      >
        <form
          onSubmit={editingEvent ? handleSaveEdit : handleSaveNew}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#17251F] mb-1">
                Event Title
              </label>
              <input
                type="text"
                required
                value={formState.title}
                onChange={(e) => setFormState({ ...formState, title: e.target.value })}
                placeholder="e.g. New Year Watchnight Service"
                className="w-full px-3 py-2 text-sm border border-[#E8EEE9] rounded-lg focus:outline-none focus:border-[#087A50]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#17251F] mb-1">
                Category
              </label>
              <select
                value={formState.category}
                onChange={(e) =>
                  setFormState({
                    ...formState,
                    category: e.target.value as ChurchEvent['category'],
                  })
                }
                className="w-full px-3 py-2 text-sm border border-[#E8EEE9] rounded-lg focus:outline-none focus:border-[#087A50]"
              >
                <option value="Worship Service">Worship Service</option>
                <option value="Conference">Conference</option>
                <option value="Fellowship">Fellowship</option>
                <option value="Outreach">Outreach</option>
                <option value="Training">Training</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#17251F] mb-1">
                Status
              </label>
              <select
                value={formState.status}
                onChange={(e) =>
                  setFormState({ ...formState, status: e.target.value as EventStatus })
                }
                className="w-full px-3 py-2 text-sm border border-[#E8EEE9] rounded-lg focus:outline-none focus:border-[#087A50]"
              >
                <option value="Published">Published</option>
                <option value="Draft">Draft</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#17251F] mb-1">
                Date
              </label>
              <input
                type="date"
                required
                value={formState.date}
                onChange={(e) => setFormState({ ...formState, date: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#E8EEE9] rounded-lg focus:outline-none focus:border-[#087A50]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#17251F] mb-1">
                Time
              </label>
              <input
                type="text"
                required
                value={formState.time}
                onChange={(e) => setFormState({ ...formState, time: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#E8EEE9] rounded-lg focus:outline-none focus:border-[#087A50]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#17251F] mb-1">
                Venue / Location
              </label>
              <input
                type="text"
                required
                value={formState.location}
                onChange={(e) => setFormState({ ...formState, location: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#E8EEE9] rounded-lg focus:outline-none focus:border-[#087A50]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#17251F] mb-1">
                Organizer
              </label>
              <input
                type="text"
                required
                value={formState.organizer}
                onChange={(e) => setFormState({ ...formState, organizer: e.target.value })}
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
                closeCreate();
                setEditingEvent(null);
              }}
              className="px-4 py-2 rounded-lg border border-[#E8EEE9] text-xs font-semibold text-[#17251F] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg brand-gradient text-white text-xs font-semibold cursor-pointer"
            >
              {editingEvent ? 'Save Event' : 'Create Event'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
