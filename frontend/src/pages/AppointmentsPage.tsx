import { CalendarClock, Check, Pencil, Plus, Trash2, XCircle } from 'lucide-react';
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
  formatDateTime,
  formatRelativeDay,
} from '../utils/format';
import { PetBadge } from '../components/PetBadge';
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
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">Schedule</p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#132c29] sm:text-3xl">
            Appointments
          </h1>
          <p className="mt-1 text-sm text-[#5c6d6a]">
            Switch between upcoming bookings and past visit history across all pets.
          </p>
        </div>
        <button
          type="button"
          onClick={onSchedule}
          className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700"
        >
          <Plus className="h-4 w-4" />
          Schedule Visit
        </button>
      </div>

      <div className="card-surface flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="inline-flex rounded-xl bg-[#f3f2ec] p-1">
          {SCOPES.map((tab) => {
            const active = scope === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onScopeChange(tab.id)}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                  active ? 'bg-white text-[#132c29] shadow-sm' : 'text-[#5b6c69] hover:text-[#132c29]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="grid gap-2 sm:grid-cols-3">
          <select
            value={petFilter}
            onChange={(e) => onPetFilterChange(e.target.value)}
            className="input-field py-1.5 text-xs"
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
            className="input-field py-1.5 text-xs"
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
            className="input-field py-1.5 text-xs"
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

      <div className="card-surface overflow-hidden">
        {loading ? (
          <div className="space-y-3 p-5 animate-pulse">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-14 rounded-xl bg-[#eceae1]" />
            ))}
          </div>
        ) : appointments.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <CalendarClock className="h-10 w-10 text-[#9cb0ab]" />
            <h2 className="mt-3 text-base font-bold text-[#1f322f]">No appointments match</h2>
            <p className="mt-1 text-sm text-[#61726f]">
              Adjust your filters or schedule a new pet visit.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#eceae1] bg-[#faf9f5] text-xs font-semibold uppercase tracking-wider text-[#627370]">
                <tr>
                  <th className="px-5 py-3">Pet</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Date &amp; Time</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Notes</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f1efe8]">
                {appointments.map((appt) => (
                  <tr key={appt.id} className="transition hover:bg-[#faf9f5]">
                    <td className="px-5 py-3.5">
                      <button
                        type="button"
                        onClick={() => onOpenPet(appt.petId)}
                        className="flex items-center gap-2.5 text-left"
                      >
                        <PetBadge species={appt.petSpecies} size="sm" />
                        <div>
                          <p className="font-semibold text-[#132c29] hover:text-teal-700">{appt.petName}</p>
                          <p className="font-mono text-[11px] text-[#6f807c]">{appt.petId}</p>
                        </div>
                      </button>
                    </td>
                    <td className="px-4 py-3.5">
                      <AppointmentTypePill type={appt.type} />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <p className="font-medium text-[#172624]">{formatDateTime(appt.dateTime)}</p>
                      <p className="text-[11px] text-[#6f807c]">{formatRelativeDay(appt.dateTime)}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <AppointmentStatusPill status={appt.status} />
                    </td>
                    <td className="max-w-xs truncate px-4 py-3.5 text-xs text-[#576865]">
                      {appt.notes || '—'}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1">
                        {appt.status === 'SCHEDULED' ? (
                          <>
                            <button
                              type="button"
                              onClick={() => onChangeStatus(appt, 'COMPLETED')}
                              title="Mark completed"
                              aria-label={`Mark ${appt.petName} appointment completed`}
                              className="rounded-lg p-1.5 text-emerald-700 transition hover:bg-emerald-50"
                            >
                              <Check className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onChangeStatus(appt, 'CANCELLED')}
                              title="Cancel appointment"
                              aria-label={`Cancel ${appt.petName} appointment`}
                              className="rounded-lg p-1.5 text-stone-600 transition hover:bg-stone-100"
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
                          className="rounded-lg p-1.5 text-[#4f615e] transition hover:bg-[#f1efe8]"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(appt)}
                          title="Delete appointment"
                          aria-label={`Delete ${appt.petName} appointment`}
                          className="rounded-lg p-1.5 text-rose-600 transition hover:bg-rose-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
