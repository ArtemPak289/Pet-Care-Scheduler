import {
  AlertTriangle,
  CalendarPlus,
  Check,
  Mail,
  Pencil,
  Trash2,
  User,
  X,
  XCircle,
} from 'lucide-react';
import { useEffect } from 'react';
import type { Appointment, AppointmentStatus, PetDetail } from '../types';
import { formatDate, formatDateTime, formatRelativeDay } from '../utils/format';
import { PetBadge } from './PetBadge';
import { AppointmentStatusPill, AppointmentTypePill } from './StatusPill';

interface PetDetailDrawerProps {
  pet: PetDetail | null;
  loading: boolean;
  onClose: () => void;
  onEditPet: (pet: PetDetail) => void;
  onDeletePet: (pet: PetDetail) => void;
  onScheduleForPet: (petId: string) => void;
  onEditAppointment: (appointment: Appointment) => void;
  onDeleteAppointment: (appointment: Appointment) => void;
  onChangeAppointmentStatus: (appointment: Appointment, status: AppointmentStatus) => void;
}

export function PetDetailDrawer({
  pet,
  loading,
  onClose,
  onEditPet,
  onDeletePet,
  onScheduleForPet,
  onEditAppointment,
  onDeleteAppointment,
  onChangeAppointmentStatus,
}: PetDetailDrawerProps) {
  useEffect(() => {
    if (!pet && !loading) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [pet, loading, onClose]);

  if (!pet && !loading) return null;

  return (
    <div
      className="fixed inset-0 z-40 flex justify-end bg-pine-950/45 backdrop-blur-[1px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={pet ? `${pet.name} profile` : 'Pet profile'}
        className="flex h-full w-full max-w-xl flex-col bg-[#faf9f5] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-[#e6e3d8] bg-white px-6 py-4">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#647572]">
            Pet Profile
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close pet profile"
            className="rounded-lg p-1.5 text-[#5c6d6a] transition hover:bg-[#f3f2ec] hover:text-[#132c29]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6">
          {loading || !pet ? (
            <div className="space-y-4 animate-pulse">
              <div className="h-20 rounded-2xl bg-[#eceae1]" />
              <div className="h-28 rounded-2xl bg-[#eceae1]" />
              <div className="h-44 rounded-2xl bg-[#eceae1]" />
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <PetBadge species={pet.species} size="lg" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-2xl font-extrabold text-[#132c29]">{pet.name}</h2>
                    <span className="rounded-md bg-[#eceae1] px-2 py-0.5 font-mono text-xs font-semibold text-[#42524f]">
                      {pet.id}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-[#556663]">
                    {pet.species}
                    {pet.breed ? ` · ${pet.breed}` : ''} · {pet.age} {pet.age === 1 ? 'year' : 'years'} old
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => onScheduleForPet(pet.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-teal-700"
                    >
                      <CalendarPlus className="h-3.5 w-3.5" />
                      Schedule Visit
                    </button>
                    <button
                      type="button"
                      onClick={() => onEditPet(pet)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#d5d1c3] bg-white px-3 py-1.5 text-xs font-semibold text-[#2c3d3a] transition hover:bg-[#f3f2ec]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeletePet(pet)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  </div>
                </div>
              </div>

              {pet.overdueForVet ? (
                <div className="flex items-start gap-3 rounded-xl border border-amber-300/70 bg-amber-50 p-3.5 text-amber-950">
                  <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
                  <div className="text-sm">
                    <p className="font-semibold">Overdue for a vet visit</p>
                    <p className="mt-0.5 text-amber-800">
                      {pet.lastVetVisitDateTime
                        ? `Last vet visit was ${formatDate(pet.lastVetVisitDateTime)} (${formatRelativeDay(pet.lastVetVisitDateTime)}).`
                        : 'No completed vet visit is on record yet.'}
                    </p>
                  </div>
                </div>
              ) : null}

              <div className="card-surface divide-y divide-[#efede5]">
                <div className="flex items-center gap-3 px-4 py-3 text-sm">
                  <User className="h-4 w-4 text-[#738480]" />
                  <span className="w-28 text-xs font-semibold uppercase tracking-wide text-[#6b7b78]">Owner</span>
                  <span className="font-medium text-[#172624]">{pet.ownerName}</span>
                </div>
                <div className="flex items-center gap-3 px-4 py-3 text-sm">
                  <Mail className="h-4 w-4 text-[#738480]" />
                  <span className="w-28 text-xs font-semibold uppercase tracking-wide text-[#6b7b78]">Contact</span>
                  <span className="text-[#172624]">{pet.contactInfo}</span>
                </div>
                <div className="flex items-center gap-3 px-4 py-3 text-sm">
                  <CalendarPlus className="h-4 w-4 text-[#738480]" />
                  <span className="w-28 text-xs font-semibold uppercase tracking-wide text-[#6b7b78]">Registered</span>
                  <span className="text-[#172624]">{formatDate(pet.registrationDate)}</span>
                </div>
                <div className="px-4 py-3 text-sm">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#6b7b78]">Care Notes</p>
                  <p className="mt-1 text-[#374744]">
                    {pet.notes || 'No special care notes added.'}
                  </p>
                </div>
              </div>

              <div>
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-sm font-bold uppercase tracking-wide text-[#42524f]">
                    Appointment History ({pet.appointments.length})
                  </h3>
                </div>

                {pet.appointments.length === 0 ? (
                  <div className="card-surface p-6 text-center text-sm text-[#61726f]">
                    No appointments recorded yet for {pet.name}.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {pet.appointments.map((appt) => (
                      <div key={appt.id} className="card-surface p-4">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <AppointmentTypePill type={appt.type} />
                            <AppointmentStatusPill status={appt.status} />
                          </div>
                          <span className="text-xs font-medium text-[#647572]">
                            {formatRelativeDay(appt.dateTime)}
                          </span>
                        </div>
                        <p className="mt-2 text-sm font-semibold text-[#172624]">
                          {formatDateTime(appt.dateTime)}
                        </p>
                        {appt.notes ? (
                          <p className="mt-1 text-sm text-[#556663]">{appt.notes}</p>
                        ) : null}
                        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#f1efe8] pt-2.5">
                          {appt.status === 'SCHEDULED' ? (
                            <>
                              <button
                                type="button"
                                onClick={() => onChangeAppointmentStatus(appt, 'COMPLETED')}
                                className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100"
                              >
                                <Check className="h-3.5 w-3.5" />
                                Complete
                              </button>
                              <button
                                type="button"
                                onClick={() => onChangeAppointmentStatus(appt, 'CANCELLED')}
                                className="inline-flex items-center gap-1 rounded-md bg-stone-100 px-2.5 py-1 text-xs font-semibold text-stone-700 transition hover:bg-stone-200"
                              >
                                <XCircle className="h-3.5 w-3.5" />
                                Cancel
                              </button>
                            </>
                          ) : null}
                          <button
                            type="button"
                            onClick={() => onEditAppointment(appt)}
                            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-[#4f615e] transition hover:bg-[#f3f2ec]"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteAppointment(appt)}
                            className="ml-auto inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-rose-600 transition hover:bg-rose-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
