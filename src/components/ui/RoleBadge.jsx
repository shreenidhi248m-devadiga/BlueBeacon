import { Anchor, LifeBuoy, ShieldCheck } from 'lucide-react';

export const ROLE_METADATA = {
  fisherman: {
    label: 'Fisherman / Boat Owner',
    shortLabel: 'Boat Owner',
    description: 'Access your registered vessel information, last-received GPS location, and SOS alerts.',
    icon: Anchor,
    badgeClasses: 'bg-sky-50 text-sky-800 border-sky-200',
  },
  officer: {
    label: 'Rescue / Monitoring Officer',
    shortLabel: 'Monitoring Officer',
    description: 'Monitor fleet positions, review active emergency alerts, and manage response status.',
    icon: LifeBuoy,
    badgeClasses: 'bg-cyan-50 text-cyan-900 border-cyan-200',
  },
  admin: {
    label: 'Administrator',
    shortLabel: 'Administrator',
    description: 'Manage users, boat registrations, role permissions, and system-wide audit activity.',
    icon: ShieldCheck,
    badgeClasses: 'bg-slate-900 text-white border-slate-800',
  },
};

export function RoleBadge({ role }) {
  const meta = ROLE_METADATA[role] || ROLE_METADATA.fisherman;
  const Icon = meta.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${meta.badgeClasses}`}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      <span>{meta.label}</span>
    </span>
  );
}
