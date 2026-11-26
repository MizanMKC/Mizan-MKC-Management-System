import type { AttendanceSession, Ministry } from '@/types';

export const INITIAL_ATTENDANCE_SESSIONS: AttendanceSession[] = [
  {
    id: 'ATT-2026-11-22',
    serviceName: 'Sunday Morning Worship Service',
    date: '2026-11-22',
    visitorsCount: 24,
    entries: [
      { memberId: 'MBR-101', memberName: 'Yohannes Kebede', ministry: 'Pastoral Council', status: 'Present' },
      { memberId: 'MBR-102', memberName: 'Selamawit Tadesse', ministry: 'Worship & Choir', status: 'Present' },
      { memberId: 'MBR-103', memberName: 'Dawit Bekele', ministry: 'Youth Fellowship', status: 'Present' },
      { memberId: 'MBR-104', memberName: 'Hanna Abebe', ministry: "Children's Ministry", status: 'Present' },
      { memberId: 'MBR-105', memberName: 'Samuel Tesfaye', ministry: 'Media & Technical', status: 'Present' },
      { memberId: 'MBR-106', memberName: 'Martha Girma', ministry: 'Hospitality & Ushering', status: 'Present' },
      { memberId: 'MBR-107', memberName: 'Biniyam Haile', ministry: 'Outreach & Missions', status: 'Absent' },
      { memberId: 'MBR-108', memberName: 'Rahel Solomon', ministry: 'Unassigned', status: 'Present' },
      { memberId: 'MBR-109', memberName: 'Abel Mekonnen', ministry: 'Prayer Intercessors', status: 'Present' },
      { memberId: 'MBR-110', memberName: 'Tigist Alemu', ministry: "Women's Fellowship", status: 'Excused' },
      { memberId: 'MBR-111', memberName: 'Bereket Wolde', ministry: 'Worship & Choir', status: 'Present' },
      { memberId: 'MBR-112', memberName: 'Lidya Fekadu', ministry: 'Youth Fellowship', status: 'Present' },
    ],
  },
  {
    id: 'ATT-2026-11-18',
    serviceName: 'Wednesday Midweek Prayer & Teaching',
    date: '2026-11-18',
    visitorsCount: 9,
    entries: [
      { memberId: 'MBR-101', memberName: 'Yohannes Kebede', ministry: 'Pastoral Council', status: 'Present' },
      { memberId: 'MBR-102', memberName: 'Selamawit Tadesse', ministry: 'Worship & Choir', status: 'Present' },
      { memberId: 'MBR-103', memberName: 'Dawit Bekele', ministry: 'Youth Fellowship', status: 'Excused' },
      { memberId: 'MBR-104', memberName: 'Hanna Abebe', ministry: "Children's Ministry", status: 'Absent' },
      { memberId: 'MBR-105', memberName: 'Samuel Tesfaye', ministry: 'Media & Technical', status: 'Present' },
      { memberId: 'MBR-106', memberName: 'Martha Girma', ministry: 'Hospitality & Ushering', status: 'Present' },
      { memberId: 'MBR-107', memberName: 'Biniyam Haile', ministry: 'Outreach & Missions', status: 'Present' },
      { memberId: 'MBR-109', memberName: 'Abel Mekonnen', ministry: 'Prayer Intercessors', status: 'Present' },
      { memberId: 'MBR-111', memberName: 'Bereket Wolde', ministry: 'Worship & Choir', status: 'Absent' },
    ],
  },
];
