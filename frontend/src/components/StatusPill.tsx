import type { AppointmentStatus, AppointmentType } from '../types';
import { getAppointmentStatusMeta, getAppointmentTypeMeta } from '../utils/format';

export function AppointmentTypePill({ type }: { type: AppointmentType }) {
  const meta = getAppointmentTypeMeta(type);
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.badgeClass}`}>
      {meta.label}
    </span>
  );
}

export function AppointmentStatusPill({ status }: { status: AppointmentStatus }) {
  const meta = getAppointmentStatusMeta(status);
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.badgeClass}`}>
      {meta.label}
    </span>
  );
}
