import type { Announcement, Member } from '@/types';

export const WEEKLY_ATTENDANCE_SERIES = [
  { label: 'Oct 18', members: 742, visitors: 19 },
  { label: 'Oct 25', members: 768, visitors: 22 },
  { label: 'Nov 01', members: 810, visitors: 31 },
  { label: 'Nov 08', members: 794, visitors: 18 },
  { label: 'Nov 15', members: 826, visitors: 27 },
  { label: 'Nov 22', members: 848, visitors: 24 },
];

export const MONTHLY_GROWTH_SERIES = [
  { label: 'Jun', total: 1120 },
  { label: 'Jul', total: 1148 },
  { label: 'Aug', total: 1175 },
  { label: 'Sep', total: 1204 },
  { label: 'Oct', total: 1236 },
  { label: 'Nov', total: 1268 },
];

export const RECENT_ACTIVITY_FEED = [
  {
    id: 'ACT-1',
    type: 'Member',
    title: 'Rahel Solomon registered as a first-time visitor',
    detail: 'Welcome Desk · Today, 09:42',
  },
  {
    id: 'ACT-2',
    type: 'Finance',
    title: 'Telebirr tithe of ETB 12,500 verified',
    detail: 'Dawit Bekele · Today, 08:15',
  },
  {
    id: 'ACT-3',
    type: 'Announcement',
    title: 'First Sunday Communion schedule published',
    detail: 'All Members · Yesterday, 16:30',
  },
  {
    id: 'ACT-4',
    type: 'Attendance',
    title: 'Sunday Morning Service log completed (872 total)',
    detail: 'Main Sanctuary · Nov 22, 11:50',
  },
];
