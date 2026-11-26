import type { Announcement, Ministry } from '@/types';

export const INITIAL_ANNOUNCEMENTS: Announcement[] = [
  {
    id: 'ANN-401',
    title: 'First Sunday Communion & Membership Welcome',
    message: 'All congregations will gather for our combined service on November 29 at 08:30 AM in the Main Sanctuary.',
    audience: 'All Members',
    publishDate: '2026-11-23',
    author: 'Church Office',
    status: 'Published',
  },
  {
    id: 'ANN-402',
    title: 'Youth Summit Volunteer Check-In',
    message: 'Ministry coordinators and small-group mentors are requested to confirm team rosters by December 1.',
    audience: 'Ministry Leaders',
    publishDate: '2026-11-22',
    author: 'Dawit Bekele',
    status: 'Published',
  },
  {
    id: 'ANN-403',
    title: 'Choir Cantata Extra Rehearsal Schedule',
    message: 'Vocal sections and instrumentalists will hold a technical run-through on Thursday evening.',
    audience: 'Choir & Worship',
    publishDate: '2026-11-24',
    author: 'Selamawit Tadesse',
    status: 'Draft',
  },
];
