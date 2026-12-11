import {
  LayoutDashboard,
  MapPin,
  AlertTriangle,
  Ship,
  BarChart3,
  BrainCircuit,
  History,
  Bell,
  MessageSquareWarning,
  Settings,
  HelpCircle,
} from 'lucide-react';

export const DASHBOARD_NAV_ITEMS = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    path: '/dashboard',
    icon: LayoutDashboard,
    roles: ['fisherman', 'officer', 'admin'],
    section: 'Operations',
  },
  {
    id: 'tracking',
    label: 'Live Tracking',
    path: '/tracking',
    icon: MapPin,
    roles: ['fisherman', 'officer', 'admin'],
    section: 'Operations',
  },
  {
    id: 'sos',
    label: 'SOS Emergency Center',
    path: '/sos',
    icon: AlertTriangle,
    roles: ['fisherman', 'officer', 'admin'],
    section: 'Operations',
  },
  {
    id: 'boats',
    label: 'Boat Management',
    path: '/boats',
    icon: Ship,
    roles: ['fisherman', 'officer', 'admin'],
    section: 'Operations',
  },
  {
    id: 'analytics',
    label: 'Risk Analytics',
    path: '/analytics',
    icon: BarChart3,
    roles: ['officer', 'admin'],
    section: 'Intelligence',
  },
  {
    id: 'ai-insights',
    label: 'Explainable AI',
    path: '/ai-insights',
    icon: BrainCircuit,
    roles: ['fisherman', 'officer', 'admin'],
    section: 'Intelligence',
  },
  {
    id: 'history',
    label: 'Alert History',
    path: '/history',
    icon: History,
    roles: ['fisherman', 'officer', 'admin'],
    section: 'Intelligence',
  },
  {
    id: 'notifications',
    label: 'Notifications',
    path: '/notifications',
    icon: Bell,
    roles: ['fisherman', 'officer', 'admin'],
    section: 'System',
  },
  {
    id: 'feedback',
    label: 'Feedback & Reports',
    path: '/feedback',
    icon: MessageSquareWarning,
    roles: ['fisherman', 'officer', 'admin'],
    section: 'System',
  },
  {
    id: 'settings',
    label: 'Settings',
    path: '/settings',
    icon: Settings,
    roles: ['fisherman', 'officer', 'admin'],
    section: 'System',
  },
  {
    id: 'support',
    label: 'Help & Support',
    path: '/support',
    icon: HelpCircle,
    roles: ['fisherman', 'officer', 'admin'],
    section: 'System',
  },
];

export function getNavItemsForRole(role) {
  return DASHBOARD_NAV_ITEMS.filter((item) => item.roles.includes(role));
}

export function getPageMetaByPath(pathname) {
  return (
    DASHBOARD_NAV_ITEMS.find((item) => pathname.startsWith(item.path)) ||
    DASHBOARD_NAV_ITEMS[0]
  );
}
