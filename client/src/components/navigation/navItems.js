import {
  LayoutDashboard,
  FilePlus2,
  FolderClock,
  BookOpenText,
  BarChart3,
} from 'lucide-react';

export const NAV_ITEMS = [
  { key: 'dashboard', path: '/operator', icon: LayoutDashboard, end: true },
  { key: 'newSession', path: '/operator/new-session', icon: FilePlus2, end: false },
  { key: 'sessions', path: '/operator/sessions', icon: FolderClock, end: false },
  { key: 'schemes', path: '/operator/schemes', icon: BookOpenText, end: false },
  { key: 'insights', path: '/operator/insights', icon: BarChart3, end: false },
];
