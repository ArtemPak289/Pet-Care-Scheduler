import type { Appointment, AppointmentStatus, AppointmentType } from '../types';

export const APPOINTMENT_TYPES: {
  value: AppointmentType;
  label: string;
  badgeClass: string;
  dotColor: string;
}[] = [
  {
    value: 'VET_VISIT',
    label: 'Vet Visit',
    badgeClass: 'bg-[#e6efea] text-[#1e3a2f] border-[#c9dcd1]',
    dotColor: '#1e3a2f',
  },
  {
    value: 'VACCINATION',
    label: 'Vaccination',
    badgeClass: 'bg-[#e8eff6] text-[#224563] border-[#c8d8e8]',
    dotColor: '#2d628f',
  },
  {
    value: 'GROOMING',
    label: 'Grooming',
    badgeClass: 'bg-[#f8ece5] text-[#9b3d1e] border-[#eccbbd]',
    dotColor: '#c85a32',
  },
  {
    value: 'DENTAL',
    label: 'Dental Care',
    badgeClass: 'bg-[#eeeaf5] text-[#4c3975] border-[#d8d0ea]',
    dotColor: '#66509c',
  },
  {
    value: 'CHECKUP',
    label: 'Wellness Checkup',
    badgeClass: 'bg-[#edf2ea] text-[#355a3b] border-[#d0ddcb]',
    dotColor: '#45764c',
  },
  {
    value: 'OTHER',
    label: 'Other',
    badgeClass: 'bg-[#f2ede4] text-[#554f47] border-[#ded6c8]',
    dotColor: '#81786d',
  },
];

export const APPOINTMENT_STATUSES: { value: AppointmentStatus; label: string; badgeClass: string }[] = [
  { value: 'SCHEDULED', label: 'Scheduled', badgeClass: 'bg-[#f4f1ea] text-[#1e3a2f] border-[#d8d2c6]' },
  { value: 'COMPLETED', label: 'Completed', badgeClass: 'bg-[#e4f0ea] text-[#1f5940] border-[#bdd8ca]' },
  {
    value: 'CANCELLED',
    label: 'Cancelled',
    badgeClass: 'bg-[#f2f0ec] text-[#7a746c] border-[#dedad3] line-through decoration-[#a59f96]',
  },
];

export const SPECIES_PRESETS = ['Dog', 'Cat', 'Rabbit', 'Bird', 'Reptile', 'Other'];

export function getAppointmentTypeMeta(type: AppointmentType) {
  return APPOINTMENT_TYPES.find((item) => item.value === type) ?? APPOINTMENT_TYPES[APPOINTMENT_TYPES.length - 1];
}

export function getAppointmentStatusMeta(status: AppointmentStatus) {
  return APPOINTMENT_STATUSES.find((item) => item.value === status) ?? APPOINTMENT_STATUSES[0];
}

export function getSpeciesStyle(species: string): { bg: string; text: string; ring: string; emoji: string; hex: string } {
  const key = species.trim().toLowerCase();
  switch (key) {
    case 'dog':
      return { bg: 'bg-[#f4e7d6]', text: 'text-[#6f4821]', ring: 'border-[#e3ccb0]', emoji: '🐶', hex: '#c85a32' };
    case 'cat':
      return { bg: 'bg-[#e0e8e3]', text: 'text-[#1e3a2f]', ring: 'border-[#c2d2c8]', emoji: '🐱', hex: '#1e3a2f' };
    case 'rabbit':
      return { bg: 'bg-[#f3e5e0]', text: 'text-[#7c4134]', ring: 'border-[#e5cbc1]', emoji: '🐰', hex: '#d38a6d' };
    case 'bird':
      return { bg: 'bg-[#e4edf2]', text: 'text-[#2b4d63]', ring: 'border-[#c8dae3]', emoji: '🐦', hex: '#49738c' };
    case 'reptile':
      return { bg: 'bg-[#e7eee1]', text: 'text-[#3f592c]', ring: 'border-[#cddcc1]', emoji: '🦎', hex: '#638248' };
    default:
      return { bg: 'bg-[#ede7dc]', text: 'text-[#4e4943]', ring: 'border-[#d8cfc1]', emoji: '🐾', hex: '#8f8474' };
  }
}

export function formatDate(isoDate: string | null | undefined): string {
  if (!isoDate) return '—';
  const datePart = isoDate.slice(0, 10);
  const [y, m, d] = datePart.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function formatDateTime(isoDateTime: string | null | undefined): string {
  if (!isoDateTime) return '—';
  const date = new Date(isoDateTime);
  if (Number.isNaN(date.getTime())) return isoDateTime;
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatTimeOnly(isoDateTime: string | null | undefined): string {
  if (!isoDateTime) return '';
  const date = new Date(isoDateTime);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}

export function formatDateBadge(isoDateTime: string): { day: string; month: string; weekday: string } {
  const date = new Date(isoDateTime);
  if (Number.isNaN(date.getTime())) return { day: '--', month: '', weekday: '' };
  return {
    day: String(date.getDate()).padStart(2, '0'),
    month: date.toLocaleDateString('en-US', { month: 'short' }).toUpperCase(),
    weekday: date.toLocaleDateString('en-US', { weekday: 'short' }),
  };
}

export function formatRelativeDay(isoDateTime: string | null | undefined, now: Date = new Date()): string {
  if (!isoDateTime) return '';
  const target = new Date(isoDateTime);
  if (Number.isNaN(target.getTime())) return '';

  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfTarget = new Date(target.getFullYear(), target.getMonth(), target.getDate());
  const diffDays = Math.round((startOfTarget.getTime() - startOfToday.getTime()) / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Tomorrow';
  if (diffDays === -1) return 'Yesterday';
  if (diffDays > 1 && diffDays < 30) return `In ${diffDays} days`;
  if (diffDays < -1 && diffDays > -30) return `${Math.abs(diffDays)} days ago`;
  if (diffDays >= 30) {
    const months = Math.round(diffDays / 30);
    return months === 1 ? 'In 1 month' : `In ${months} months`;
  }
  const monthsAgo = Math.round(Math.abs(diffDays) / 30);
  return monthsAgo <= 1 ? '1 month ago' : `${monthsAgo} months ago`;
}

export function toDateInputValue(isoDate?: string | null): string {
  if (isoDate) return isoDate.slice(0, 10);
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export function toDateTimeInputValue(isoDateTime?: string | null): string {
  if (isoDateTime) {
    return isoDateTime.slice(0, 16);
  }
  const d = new Date();
  d.setDate(d.getDate() + 1);
  d.setHours(10, 0, 0, 0);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function normalizeDateTimePayload(inputValue: string): string {
  return inputValue.length === 16 ? `${inputValue}:00` : inputValue;
}

export function formatDaysOverdue(days: number | null): string {
  if (days === null) return 'Never visited';
  if (days < 30) return `${days} days ago`;
  const months = Math.floor(days / 30.4375);
  return months === 1 ? '1 mo ago' : `${months} mos ago (${days}d)`;
}

export function groupAppointmentsByDay(items: Appointment[]): { key: string; label: string; badge: { day: string; month: string; weekday: string }; items: Appointment[] }[] {
  const groups = new Map<string, Appointment[]>();
  for (const item of items) {
    const key = item.dateTime.slice(0, 10);
    const list = groups.get(key) ?? [];
    list.push(item);
    groups.set(key, list);
  }
  return Array.from(groups.entries()).map(([key, dayItems]) => ({
    key,
    label: formatRelativeDay(dayItems[0].dateTime),
    badge: formatDateBadge(dayItems[0].dateTime),
    items: dayItems,
  }));
}
