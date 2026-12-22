import { motion } from 'framer-motion';
import { CalendarClock, Check, Pencil, Plus, Trash2, XCircle } from 'lucide-react';
import { useMemo } from 'react';
import type {
  Appointment,
  AppointmentScope,
  AppointmentStatus,
  AppointmentType,
  PetSummary,
} from '../types';
import {
  APPOINTMENT_STATUSES,
  APPOINTMENT_TYPES,
  formatTimeOnly,
  groupAppointmentsByDay,
} from '../utils/format';
import { PetAvatar } from '../components/PetAvatar';
import { AppointmentStatusPill, AppointmentTypePill } from '../components/StatusPill';

interface AppointmentsPageProps {
  appointments: Appointment[];
  pets: PetSummary[];
  scope: AppointmentScope;
  petFilter: string;
  typeFilter: AppointmentType | '';
  statusFilter: AppointmentStatus | '';
  loading: boolean;
  onScopeChange: (scope: AppointmentScope) => void;
  onPetFilterChange: (petId: string) => void;
  onTypeFilterChange: (type: AppointmentType | '') => void;
  onStatusFilterChange: (status: AppointmentStatus | '') => void;
  onSchedule: () => void;
  onOpenPet: (petId: string) => void;
  onEdit: (appointment: Appointment) => void;
  onDelete: (appointment: Appointment) => void;
  onChangeStatus: (appointment: Appointment, status: AppointmentStatus) => void;
}

const SCOPES: { id: AppointmentScope; label: string }[] = [
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'past', label: 'Past History' },
  { id: 'all', label: 'All Visits' },
];

export function AppointmentsPage({
  appointments,
  pets,
  scope,
  petFilter,
  typeFilter,
  statusFilter,
  loading,
  onScopeChange,
  onPetFilterChange,
  onTypeFilterChange,
  onStatusFilterChange,
  onSchedule,
  onOpenPet,
  onEdit,
  onDelete,
  onChangeStatus,
}: AppointmentsPageProps) {
  const grouped = useMemo(() => groupAppointmentsByDay(appointments), [appointments]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#c85a32]">
            Schedule
          </p>
          <h1 className="mt-1 font-serif-editorial text-4xl font-semibold tracking-tight text-[#1c1917]">
            Appointments
          </h1>
          <p className="mt-1 text-sm text-[#6f6960]">
            Day-by-day care schedule across every companion, past and upcoming.
          </p>
        </div>

        <button
          type="button"
          onClick={onSchedule}
          className="inline-flex items-center gap-2 rounded-full bg-[#c85a32] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-[1px] hover:bg-[#a94724]"
        >
          <Plus className="h-4 w-4" />
          Book Visit
        </button>
      </div>

      {/* Controls */}
      <div className="studio-card-soft flex flex-col gap-3 p-3.5 lg:flex-row lg:items-center lg:justify-between">
        <div className="inline-flex rounded-full bg-[#f1ece2] p-1">
          {SCOPES.map((tab) => {
            const active = scope === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onScopeChange(tab.id)}
                className={`relative rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                  active ? 'text-white' : 'text-[#5b554d] hover:text-[#1c1917]'
                }`}
              >
                {active ? (
                  <motion.span
                    layoutId="scopeTabPill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-[#1e3a2f]"
                  />
                ) : null}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="grid gap-2 sm:grid-cols-3">
          <select
            value={petFilter}
            onChange={(e) => onPetFilterChange(e.target.value)}
            className="input-editorial rounded-full py-1.5 text-xs"
            aria-label="Filter by pet"
          >
            <option value="">All Pets</option>
            {pets.map((pet) => (
              <option key={pet.id} value={pet.id}>
                {pet.name} ({pet.id})
              </option>
            ))}
          </select>

          <select
            value={typeFilter}
            onChange={(e) => onTypeFilterChange(e.target.value as AppointmentType | '')}
            className="input-editorial rounded-full py-1.5 text-xs"
            aria-label="Filter by type"
          >
            <option value="">All Types</option>
            {APPOINTMENT_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => onStatusFilterChange(e.target.value as AppointmentStatus | '')}
            className="input-editorial rounded-full py-1.5 text-xs"
            aria-label="Filter by status"
          >
            <option value="">All Statuses</option>
            {APPOINTMENT_STATUSES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Grouped Day Timeline */}
      {loading ? (
        <div className="space-y-4 animate-pulse">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-28 rounded-3xl bg-[#ece4d6]" />
          ))}
        </div>
      ) : grouped.length === 0 ? (
        <div className="studio-card flex flex-col items-center justify-center px-6 py-16 text-center">
          <CalendarClock className="h-10 w-10 text-[#b0a89b]" />
          <h2 className="mt-3 font-serif-editorial text-2xl font-semibold text-[#1c1917]">
            No visits match these filters
          </h2>
          <p className="mt-1 text-sm text-[#767067]">
            Try widening your filters or book a new appointment.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {grouped.map((group, gIdx) => (
            <motion.section
              key={group.key}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: Math.min(gIdx * 0.05, 0.25) }}
              className="grid gap-3 md:grid-cols-12 md:gap-5"
            >
              <div className="flex items-baseline gap-2.5 md:col-span-2 md:flex-col md:items-end md:gap-0 md:pt-4 md:text-right">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#c85a32]">
                  {group.badge.month}
                </p>
                <p className="font-serif-editorial text-3xl font-semibold leading-none text-[#1c1917] tabular-nums md:text-4xl">
                  {group.badge.day}
                </p>
                <p className="text-xs font-medium text-[#767067]">
                  {group.badge.weekday} · {group.label}
                </p>
              </div>

              <div className="studio-card divide-y divide-black/5 overflow-hidden md:col-span-10">
                {group.items.map((appt) => (
                  <div
                    key={appt.id}
                    className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 transition hover:bg-[#faf7f2] sm:px-6"
                  >
                    <button
                      type="button"
                      onClick={() => onOpenPet(appt.petId)}
                      className="flex min-w-0 flex-1 items-center gap-3.5 text-left"
                    >
                      <PetAvatar
                        petId={appt.petId}
                        species={appt.petSpecies}
                        name={appt.petName}
                        size="md"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-serif-editorial text-lg font-semibold text-[#1c1917]">
                            {appt.petName}
                          </span>
                          <span className="font-mono text-[11px] text-[#8a8378]">{appt.petId}</span>
                          <AppointmentTypePill type={appt.type} />
                          <AppointmentStatusPill status={appt.status} />
                        </div>
                        <p className="mt-1 truncate text-xs text-[#69635a]">
                          <span className="font-semibold text-[#1c1917] tabular-nums">
                            {formatTimeOnly(appt.dateTime)}
                          </span>
                          {appt.notes ? ` · ${appt.notes}` : ' · No notes'}
                        </p>
                      </div>
                    </button>

                    <div className="flex shrink-0 items-center gap-1">
                      {appt.status === 'SCHEDULED' ? (
                        <>
                          <button
                            type="button"
                            onClick={() => onChangeStatus(appt, 'COMPLETED')}
                            title="Mark completed"
                            aria-label={`Mark ${appt.petName} appointment completed`}
                            className="inline-flex h-8 items-center gap-1 rounded-full bg-[#e4f0ea] px-2.5 text-xs font-semibold text-[#1f5940] transition hover:bg-[#d1e5db]"
                          >
                            <Check className="h-3.5 w-3.5" />
                            <span className="hidden sm:inline">Done</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onChangeStatus(appt, 'CANCELLED')}
                            title="Cancel appointment"
                            aria-label={`Cancel ${appt.petName} appointment`}
                            className="rounded-full p-2 text-[#767067] transition hover:bg-[#f2ede4] hover:text-[#1c1917]"
                          >
                            <XCircle className="h-4 w-4" />
                          </button>
                        </>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => onEdit(appt)}
                        title="Edit appointment"
                        aria-label={`Edit ${appt.petName} appointment`}
                        className="rounded-full p-2 text-[#6b655e] transition hover:bg-[#f2ede4] hover:text-[#1c1917]"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(appt)}
                        title="Delete appointment"
                        aria-label={`Delete ${appt.petName} appointment`}
                        className="rounded-full p-2 text-[#b84420] transition hover:bg-[#fbeae4]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </motion.section>
          ))}
        </div>
      )}
    </div>
  );
}
