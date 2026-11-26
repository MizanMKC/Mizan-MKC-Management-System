export type Role =
  | 'Admin'
  | 'Church Leaders'
  | 'Church Members'
  | 'Ministry Members';

export type Language = 'EN' | 'AM' | 'OM';

export type NavSection =
  | 'dashboard'
  | 'members'
  | 'ministries'
  | 'attendance'
  | 'events'
  | 'finance'
  | 'giving'
  | 'prayer'
  | 'announcements'
  | 'notifications'
  | 'reports'
  | 'users'
  | 'settings';

export type MemberStatus = 'Active' | 'Inactive' | 'Visitor';

export interface Member {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  gender: 'Male' | 'Female';
  status: MemberStatus;
  ministry: string;
  roleInChurch: string;
  joinedDate: string;
  address: string;
  avatarUrl?: string;
}

export type MinistryStatus = 'Active' | 'On Break' | 'Recruiting';

export interface Ministry {
  id: string;
  name: string;
  coordinator: string;
  coordinatorAvatar?: string;
  memberCount: number;
  status: MinistryStatus;
  meetingSchedule: string;
  location: string;
  description: string;
}

export type AttendanceStatus = 'Present' | 'Absent' | 'Excused';

export interface AttendanceEntry {
  memberId: string;
  memberName: string;
  ministry: string;
  status: AttendanceStatus;
}

export interface AttendanceSession {
  id: string;
  serviceName: string;
  date: string;
  visitorsCount: number;
  entries: AttendanceEntry[];
}

export type EventStatus = 'Published' | 'Draft' | 'Cancelled' | 'Completed';

export interface ChurchEvent {
  id: string;
  title: string;
  category: 'Worship Service' | 'Conference' | 'Fellowship' | 'Outreach' | 'Training';
  date: string;
  time: string;
  location: string;
  organizer: string;
  expectedAttendees: number;
  status: EventStatus;
  description: string;
}

export type PaymentMethod = 'Telebirr' | 'CBE Birr' | 'Bank Transfer' | 'Mobile Money' | 'Cash';
export type GivingCategory = 'Tithe' | 'Offering' | 'Building Fund' | 'Missions' | 'Benevolence';

export interface Transaction {
  id: string;
  reference: string;
  donorName: string;
  category: GivingCategory;
  amount: number;
  currency: 'ETB';
  method: PaymentMethod;
  date: string;
  status: 'Completed' | 'Pending' | 'Verified';
  note?: string;
  receiptPhotoUrl?: string;
  receiptFileName?: string;
}

export type PrayerVisibility = 'Pastoral Staff Only' | 'Ministry Leaders' | 'Congregation';
export type PrayerStatus = 'Pending' | 'Praying' | 'Answered';

export interface PrayerRequest {
  id: string;
  requesterName: string;
  isAnonymous: boolean;
  title: string;
  details: string;
  date: string;
  visibility: PrayerVisibility;
  status: PrayerStatus;
  category: 'Healing' | 'Family' | 'Guidance' | 'Thanksgiving' | 'Provision';
}

export interface Announcement {
  id: string;
  title: string;
  message: string;
  audience: 'All Members' | 'Ministry Leaders' | 'Youth Ministry' | 'Choir & Worship';
  publishDate: string;
  author: string;
  status: 'Published' | 'Draft';
}

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  timeAgo: string;
  category: 'Membership' | 'Finance' | 'Events' | 'Prayer' | 'System';
  read: boolean;
  targetSection: NavSection;
}

export interface SystemUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  department: string;
  lastActive: string;
  status: 'Active' | 'Suspended';
  avatarUrl?: string;
}

export interface ChurchSettings {
  churchName: string;
  tagline: string;
  city: string;
  email: string;
  phone: string;
  defaultLanguage: Language;
  currency: 'ETB' | 'USD';
  sundayServiceTimes: string;
  enableGivingReceipts: boolean;
  enablePrayerPrivacyMask: boolean;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'info' | 'warning';
  title: string;
  description?: string;
}
