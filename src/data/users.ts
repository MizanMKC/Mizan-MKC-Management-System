import type { Ministry, SystemUser } from '@/types';
import { AVATAR_ASSETS } from './avatars';

export const INITIAL_USERS: SystemUser[] = [
  {
    id: 'USR-01',
    name: 'Abebe Tsegaye',
    email: 'admin@mizanmkc.org',
    role: 'Admin',
    department: 'Church Administration',
    lastActive: '2026-11-24 09:45',
    status: 'Active',
    avatarUrl: AVATAR_ASSETS.admin,
  },
  {
    id: 'USR-02',
    name: 'Yohannes Kebede',
    email: 'yohannes.kebede@mizanmkc.org',
    role: 'Church Leaders',
    department: 'Pastoral Council',
    lastActive: '2026-11-24 08:30',
    status: 'Active',
    avatarUrl: AVATAR_ASSETS.pastor,
  },
  {
    id: 'USR-03',
    name: 'Selamawit Tadesse',
    email: 'selamawit.t@mizanmkc.org',
    role: 'Ministry Members',
    department: 'Worship & Choir',
    lastActive: '2026-11-23 19:15',
    status: 'Active',
    avatarUrl: AVATAR_ASSETS.leader,
  },
  {
    id: 'USR-04',
    name: 'Dawit Bekele',
    email: 'dawit.bekele@mizanmkc.org',
    role: 'Ministry Members',
    department: 'Youth Fellowship',
    lastActive: '2026-11-23 17:40',
    status: 'Active',
    avatarUrl: AVATAR_ASSETS.youth,
  },
  {
    id: 'USR-05',
    name: 'Martha Girma',
    email: 'martha.girma@mail.com',
    role: 'Church Members',
    department: 'Congregation',
    lastActive: '2026-11-22 12:10',
    status: 'Active',
  },
];
