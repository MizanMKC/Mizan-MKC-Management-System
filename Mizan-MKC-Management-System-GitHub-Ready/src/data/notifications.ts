import type { NotificationItem } from '@/types';

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'NTF-01',
    title: 'New member profile registered',
    description: 'Rahel Solomon completed a first-time visitor profile via welcome desk.',
    timeAgo: '18 mins ago',
    category: 'Membership',
    read: false,
    targetSection: 'members',
  },
  {
    id: 'NTF-02',
    title: 'Telebirr tithe contribution recorded',
    description: 'ETB 12,500 verified under reference TLB-20261124-882.',
    timeAgo: '1 hour ago',
    category: 'Finance',
    read: false,
    targetSection: 'finance',
  },
  {
    id: 'NTF-03',
    title: 'Restricted prayer request submitted',
    description: 'A confidential Pastoral Staff Only request is awaiting pastoral review.',
    timeAgo: '3 hours ago',
    category: 'Prayer',
    read: false,
    targetSection: 'prayer',
  },
  {
    id: 'NTF-04',
    title: 'Sunday attendance log saved',
    description: 'Sunday Morning Worship Service attendance recorded with 24 visitors.',
    timeAgo: '2 days ago',
    category: 'Events',
    read: true,
    targetSection: 'attendance',
  },
];
