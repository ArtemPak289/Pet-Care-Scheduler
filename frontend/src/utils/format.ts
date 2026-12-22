import type { AppointmentStatus, AppointmentType } from '../types';

export const APPOINTMENT_TYPES: { value: AppointmentType; label: string; badgeClass: string }[] = [
  { value: 'VET_VISIT', label: 'Vet Visit', badgeClass: 'bg-teal-50 text-teal-800 border-teal-200' },
  { value: 'VACCINATION', label: 'Vaccination', badgeClass: 'bg-sky-50 text-sky-800 border-sky-200' },
  { value: 'GROOMING', label: 'Grooming', badgeClass: 'bg-amber-50 text-amber-800 border-amber-200' },
  { value: 'DENTAL', label: 'Dental Care', badgeClass: 'bg-indigo-50 text-indigo-800 border-indigo-200' },
  { value: 'CHECKUP', label: 'Wellness Checkup', badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  { value: 'OTHER', label: 'Other', badgeClass: 'bg-stone-100 text-stone-700 border-stone-200' },
];

export const APPOINTMENT_STATUSES: { value: AppointmentStatus; label: string; badgeClass: string }[] = [
  { value: 'SCHEDULED', label: 'Scheduled', badgeClass: 'bg-teal-50 text-teal-800 border-teal-200' },
  { value: 'COMPLETED', label: 'Completed', badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  { value: 'CANCELLED', label: 'Cancelled', badgeClass: 'bg-stone-100 text-stone-600 border-stone-200 line-through decoration-stone-400' },
];

export const SPECIES_PRESETS = ['Dog', 'Cat', 'Rabbit', 'Bird', 'Reptile', 'Other'];

export function getAppointmentTypeMeta(type: AppointmentType) {
  return APPOINTMENT_TYPES.find((item) => item.value === type) ?? APPOINTMENT_TYPES[APPOINTMENT_TYPES.length - 1];
}

export function getAppointmentStatusMeta(status: AppointmentStatus) {
  return APPOINTMENT_STATUSES.find((item) => item.value === status) ?? APPOINTMENT_STATUSES[0];
}

export function getSpeciesStyle(species: string): { bg: string; text: string; ring: string; emoji: string } {
  const key = species.trim().toLowerCase();
  switch (key) {
    case 'dog':
      return { bg: 'bg-amber-100', text: 'text-amber-800', ring: 'border-amber-200', emoji: '🐶' };
    case 'cat':
      return { bg: 'bg-teal-100', text: 'text-teal-800', ring: 'border-teal-200', emoji: '🐱' };
    case 'rabbit':
      return { bg: 'bg-rose-100', text: 'text-rose-800', ring: 'border-rose-200', emoji: '🐰' };
    case 'bird':
      return { bg: 'bg-sky-100', text: 'text-sky-800', ring: 'border-sky-200', emoji: '🐦' };
    case 'reptile':
      return { bg: 'bg-lime-100', text: 'text-lime-800', ring: 'border-lime-200', emoji: '🦎' };
    default:
      return { bg: 'bg-stone-200', text: 'text-stone-700', ring: 'border-stone-300', emoji: '🐾' };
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
