import { Language, NavSection } from '@/types/index';

interface TranslationBundle {
  systemName: string;
  heroTitle: string;
  heroSubtitle: string;
  addMember: string;
  createEvent: string;
  nav: Record<NavSection, string>;
  cards: {
    totalMembers: string;
    activeMinistries: string;
    todaysAttendance: string;
    upcomingEvents: string;
    totalGiving: string;
    pendingRequests: string;
  };
  sections: {
    recentActivity: string;
    upcomingEvents: string;
    attendanceOverview: string;
    financialOverview: string;
    viewAll: string;
  };
}

export const TRANSLATIONS: Record<Language, TranslationBundle> = {
  EN: {
    systemName: 'Church Management System',
    heroTitle: 'Welcome Back, Administrator',
    heroSubtitle: 'Your church, connected and organized.',
    addMember: 'Add Member',
    createEvent: 'Create Event',
    nav: {
      dashboard: 'Dashboard',
      members: 'Members',
      ministries: 'Ministries',
      attendance: 'Attendance',
      events: 'Events',
      finance: 'Finance',
      giving: 'Giving',
      prayer: 'Prayer Requests',
      announcements: 'Announcements',
      notifications: 'Notifications',
      reports: 'Reports',
      users: 'Users & Roles',
      settings: 'Settings',
    },
    cards: {
      totalMembers: 'Total Members',
      activeMinistries: 'Active Ministries',
      todaysAttendance: "Today's Attendance",
      upcomingEvents: 'Upcoming Events',
      totalGiving: 'Total Giving',
      pendingRequests: 'Pending Requests',
    },
    sections: {
      recentActivity: 'Recent Activity',
      upcomingEvents: 'Upcoming Events',
      attendanceOverview: 'Attendance Overview',
      financialOverview: 'Financial Overview',
      viewAll: 'View All',
    },
  },
  AM: {
    systemName: 'የቤተክርስቲያን አስተዳደር ሥርዓት',
    heroTitle: 'እንኳን ደህና መጡ፣ አስተዳዳሪ',
    heroSubtitle: 'ቤተክርስቲያንዎ የተገናኘች እና የተደራጀች ናት።',
    addMember: 'አባል ጨምር',
    createEvent: 'መርሃ ግብር ፍጠር',
    nav: {
      dashboard: 'ዳሽቦርድ',
      members: 'አባላት',
      ministries: 'አገልግሎቶች',
      attendance: 'ተገኝነት',
      events: 'መርሃ ግብሮች',
      finance: 'ፋይናንስ',
      giving: 'መስጠት',
      prayer: 'የጸሎት ጥያቄዎች',
      announcements: 'ማስታወቂያዎች',
      notifications: 'ማሳወቂያዎች',
      reports: 'ሪፖርቶች',
      users: 'ተጠቃሚዎች እና ሚናዎች',
      settings: 'ቅንብሮች',
    },
    cards: {
      totalMembers: 'ጠቅላላ አባላት',
      activeMinistries: 'ንቁ አገልግሎቶች',
      todaysAttendance: 'የዛሬ ተገኝነት',
      upcomingEvents: 'ቀጣይ መርሃ ግብሮች',
      totalGiving: 'ጠቅላላ ስጦታ',
      pendingRequests: 'በመጠባበቅ ላይ ያሉ ጥያቄዎች',
    },
    sections: {
      recentActivity: 'የቅርብ ጊዜ እንቅስቃሴ',
      upcomingEvents: 'ቀጣይ መርሃ ግብሮች',
      attendanceOverview: 'የተገኝነት አጠቃላይ እይታ',
      financialOverview: 'የፋይናንስ አጠቃላይ እይታ',
      viewAll: 'ሁሉንም ይመልከቱ',
    },
  },
  OM: {
    systemName: 'Sirna Bulchiinsa Waldaa',
    heroTitle: 'Baga Nagaan Deebitan, Bulchaa',
    heroSubtitle: 'Waldaan keessan walitti hidhamteetti, qindoofteettis.',
    addMember: 'Miseensa Dabali',
    createEvent: 'Sagantaa Uumi',
    nav: {
      dashboard: 'Daashboordii',
      members: 'Miseensota',
      ministries: 'Tajaajiloota',
      attendance: 'Hirmaannaa',
      events: 'Sagantaalee',
      finance: 'Faayinaansii',
      giving: 'Kennaa',
      prayer: 'Gaaffii Kadhannaa',
      announcements: 'Beeksisawwan',
      notifications: 'Yaadachiisota',
      reports: 'Gabaasawwan',
      users: 'Fayyadamtoota & Gahee',
      settings: 'Qindaa’inoota',
    },
    cards: {
      totalMembers: 'Miseensota Waliigalaa',
      activeMinistries: 'Tajaajiloota Hojii Irra Jiran',
      todaysAttendance: 'Hirmaannaa Har’aa',
      upcomingEvents: 'Sagantaalee Dhufan',
      totalGiving: 'Kennaa Waliigalaa',
      pendingRequests: 'Gaaffilee Eeggataa Jiran',
    },
    sections: {
      recentActivity: 'Sochii Dhiyoo',
      upcomingEvents: 'Sagantaalee Dhufan',
      attendanceOverview: 'Haala Hirmaannaa',
      financialOverview: 'Haala Faayinaansii',
      viewAll: 'Hunda Ilaali',
    },
  },
};
