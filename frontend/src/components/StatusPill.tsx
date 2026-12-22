import type { AppointmentStatus, AppointmentType } from '../types';
import { getAppointmentStatusMeta, getAppointmentTypeMeta } from '../utils/format';

export function AppointmentTypePill({ type }: { type: AppointmentType }) {
  const meta = getAppointmentTypeMeta(type);
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-tight ${meta.badgeClass}`}
    >
      <span
        className="h-1.5 w-1.5 rounded-full"
        style={{ backgroundColor: meta.dotColor }}
        aria-hidden="true"
      />
      {meta.label}
    </span>
  );
}

export function AppointmentStatusPill({ status }: { status: AppointmentStatus }) {
  const meta = getAppointmentStatusMeta(status);
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${meta.badgeClass}`}
    >
      {meta.label}
    </span>
  );
}
