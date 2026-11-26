import React, { useState } from 'react';
import { Bell, CheckCheck, ArrowRight, Check } from 'lucide-react';
import { NavSection, NotificationItem } from '@/types/index';

interface NotificationsViewProps {
  notifications: NotificationItem[];
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onNavigate: (section: NavSection) => void;
}

export const NotificationsView: React.FC<NotificationsViewProps> = ({
  notifications,
  onMarkRead,
  onMarkAllRead,
  onNavigate,
}) => {
  const [filter, setFilter] = useState<'All' | 'Unread'>('All');
  const unreadCount = notifications.filter((n) => !n.read).length;

  const list = notifications.filter((n) =>
    filter === 'All' ? true : !n.read
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-[#17251F] font-display">
            Notification Center
          </h1>
          <p className="text-xs text-[#77827D] mt-0.5 tabular-nums">
            {unreadCount} unread updates across membership, giving, attendance, and pastoral care
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-[#F5F8F6] border border-[#E8EEE9]">
            {(['All', 'Unread'] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                  filter === f
                    ? 'bg-white text-[#17251F] shadow-xs'
                    : 'text-[#77827D]'
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          {unreadCount > 0 && (
            <button
              type="button"
              onClick={onMarkAllRead}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E8EEE9] bg-white text-xs font-semibold text-[#087A50] hover:bg-[#E9F7EF] cursor-pointer min-h-[40px]"
            >
              <CheckCheck className="w-3.5 h-3.5" />
              Mark All Read
            </button>
          )}
        </div>
      </div>

      <div className="bg-white border border-[#E8EEE9] rounded-xl divide-y divide-[#E8EEE9]">
        {list.length === 0 ? (
          <div className="p-10 text-center">
            <Bell className="w-6 h-6 text-[#087A50] mx-auto mb-2" />
            <p className="text-sm font-semibold text-[#17251F]">All caught up</p>
            <p className="text-xs text-[#77827D] mt-1">
              There are no unread notifications remaining.
            </p>
          </div>
        ) : (
          list.map((item) => (
            <div
              key={item.id}
              className={`p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                !item.read ? 'bg-[#E9F7EF]/40' : 'bg-white'
              }`}
            >
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2 text-xs text-[#77827D]">
                  <span className="font-semibold text-[#087A50]">
                    {item.category}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{item.timeAgo}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-medium text-[#17251F]">
                    {item.read ? 'Read' : 'Unread'}
                  </span>
                </div>
                <h2 className="text-sm font-semibold text-[#17251F]">
                  {item.title}
                </h2>
                <p className="text-xs text-[#77827D]">{item.description}</p>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                {!item.read && (
                  <button
                    type="button"
                    onClick={() => onMarkRead(item.id)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#E8EEE9] bg-white text-xs font-medium text-[#17251F] hover:bg-[#F5F8F6] cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5 text-[#087A50]" />
                    Mark Read
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    onMarkRead(item.id);
                    onNavigate(item.targetSection);
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#087A50] hover:bg-[#E9F7EF] cursor-pointer"
                >
                  Open
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
