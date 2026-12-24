/**
 * Clearly labelled Demo Authentication Users & Role Navigation Config.
 * These are mock frontend accounts for testing role-based navigation before
 * the Node.js + Express + JWT backend is connected.
 */

export const ROLE_META = {
  citizen: {
    id: 'citizen',
    label: 'Citizen',
    dashboardPath: '/dashboard',
    summary: 'Submit waste reports, attach photos, and track complaint resolution.',
  },
  authority: {
    id: 'authority',
    label: 'Municipal Authority',
    dashboardPath: '/authority',
    summary: 'Review complaints, verify valid reports, and assign cleaning staff.',
  },
  staff: {
    id: 'staff',
    label: 'Cleaning Staff',
    dashboardPath: '/staff',
    summary: 'View assigned cleanup tasks and monitor status progress.',
  },
  ngo: {
    id: 'ngo',
    label: 'NGO Partner',
    dashboardPath: '/ngo',
    summary: 'Track authorized cleanliness activities and community drives.',
  },
  admin: {
    id: 'admin',
    label: 'Admin',
    dashboardPath: '/admin',
    summary: 'Oversee users, roles, categories, and platform summary metrics.',
  },
};

export const ROLE_NAV_LINKS = {
  citizen: [
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/report', label: 'Report Waste' },
    { to: '/complaints', label: 'My Complaints' },
    { to: '/track', label: 'Track ID' },
  ],
  authority: [
    { to: '/authority', label: 'Dashboard' },
    { to: '/complaints', label: 'All Complaints' },
    { to: '/track', label: 'Track ID' },
    { to: '/lifecycle', label: 'Lifecycle' },
  ],
  staff: [
    { to: '/staff', label: 'My Tasks' },
    { to: '/track', label: 'Track ID' },
    { to: '/how-it-works', label: 'How It Works' },
    { to: '/lifecycle', label: 'Lifecycle' },
  ],
  ngo: [
    { to: '/ngo', label: 'Dashboard' },
    { to: '/track', label: 'Track ID' },
    { to: '/about', label: 'About' },
    { to: '/lifecycle', label: 'Lifecycle' },
  ],
  admin: [
    { to: '/admin', label: 'Dashboard' },
    { to: '/complaints', label: 'Complaints' },
    { to: '/track', label: 'Track ID' },
    { to: '/lifecycle', label: 'Lifecycle' },
  ],
};

export const DEMO_USERS = [
  {
    id: 'USER001',
    name: 'Rahul Patil',
    initials: 'RP',
    mobile: '9876543210',
    password: 'password123',
    role: 'citizen',
    ward: 'Ward 14',
  },
  {
    id: 'USER002',
    name: 'Meera Deshmukh',
    initials: 'MD',
    mobile: '9876543211',
    password: 'password123',
    role: 'authority',
    ward: 'Zone B Office',
  },
  {
    id: 'USER003',
    name: 'Vikram Shinde',
    initials: 'VS',
    mobile: '9876543212',
    password: 'password123',
    role: 'staff',
    ward: 'Crew Team B',
  },
  {
    id: 'USER004',
    name: 'Ananya Kulkarni',
    initials: 'AK',
    mobile: '9876543213',
    password: 'password123',
    role: 'ngo',
    ward: 'GreenCity Volunteers',
  },
  {
    id: 'USER005',
    name: 'Suresh Nair',
    initials: 'SN',
    mobile: '9876543214',
    password: 'password123',
    role: 'admin',
    ward: 'City Operations',
  },
];

export function getInitials(fullName) {
  const parts = (fullName || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'CC';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
