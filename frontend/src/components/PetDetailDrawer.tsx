import { AnimatePresence, motion } from 'framer-motion';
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
import { useEffect, useState } from 'react';
import type { Appointment, AppointmentStatus, PetDetail } from '../types';
import { formatDate, formatDateTime, formatRelativeDay } from '../utils/format';
import { getPetPhotoUrl } from '../utils/petPhotos';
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
  const [tab, setTab] = useState<'timeline' | 'profile'>('timeline');
  const open = Boolean(pet || loading);

  useEffect(() => {
    if (pet?.id) setTab('timeline');
  }, [pet?.id]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-40 flex justify-end bg-[#1c1917]/40 backdrop-blur-[2px]"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 34 }}
            role="dialog"
            aria-modal="true"
            aria-label={pet ? `${pet.name} profile` : 'Pet profile'}
            className="flex h-full w-full max-w-[520px] flex-col bg-[#fbf9f5] shadow-[-20px_0_60px_-20px_rgba(28,25,23,0.3)]"
          >
            {loading || !pet ? (
              <div className="space-y-4 p-6 animate-pulse">
                <div className="h-56 rounded-3xl bg-[#ece4d6]" />
                <div className="h-24 rounded-2xl bg-[#ece4d6]" />
                <div className="h-44 rounded-2xl bg-[#ece4d6]" />
              </div>
            ) : (
              <>
                <div className="relative h-60 shrink-0 overflow-hidden bg-[#ece4d6]">
                  <motion.img
                    key={pet.id}
                    initial={{ scale: 1.06, opacity: 0.85 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                    src={getPetPhotoUrl(pet.id, pet.species)}
                    alt={`${pet.name} the ${pet.species}`}
                    className="h-full w-full object-cover object-center"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1c1917]/80 via-[#1c1917]/20 to-transparent" />

                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close pet profile"
                    className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#1c1917] shadow-md backdrop-blur transition hover:scale-105 hover:bg-white"
                  >
                    <X className="h-4 w-4" />
                  </button>

                  <span className="absolute top-4 left-4 rounded-full bg-white/88 px-3 py-1 font-mono text-[11px] font-semibold text-[#1c1917] shadow-sm backdrop-blur">
                    {pet.id}
                  </span>

                  <div className="absolute inset-x-6 bottom-5 text-white">
                    <h2 className="font-serif-editorial text-3xl font-semibold leading-tight tracking-tight">
                      {pet.name}
                    </h2>
                    <p className="mt-1 text-sm text-white/85">
                      {pet.species}
                      {pet.breed ? ` · ${pet.breed}` : ''} · {pet.age} {pet.age === 1 ? 'year' : 'years'} old
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 border-b border-black/8 bg-white px-6 py-3.5">
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => onScheduleForPet(pet.id)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#c85a32] px-4 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#a94724]"
                    >
                      <CalendarPlus className="h-3.5 w-3.5" />
                      Book Visit
                    </button>
                    <button
                      type="button"
                      onClick={() => onEditPet(pet)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-black/12 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1c1917] transition hover:bg-[#f5f0e7]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeletePet(pet)}
                    className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold text-[#b84420] transition hover:bg-[#fbeae4]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>

                <div className="border-b border-black/6 bg-[#fbf9f5] px-6 pt-3">
                  <div className="flex gap-5">
                    {([
                      { id: 'timeline', label: `Appointments (${pet.appointments.length})` },
                      { id: 'profile', label: 'Care Details' },
                    ] as const).map((item) => {
                      const active = tab === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setTab(item.id)}
                          className={`relative pb-3 text-xs font-semibold tracking-wide transition ${
                            active ? 'text-[#1c1917]' : 'text-[#7c756c] hover:text-[#1c1917]'
                          }`}
                        >
                          {item.label}
                          {active ? (
                            <motion.span
                              layoutId="drawerTabUnderline"
                              className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-[#1e3a2f]"
                            />
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto px-6 py-5">
                  {pet.overdueForVet ? (
                    <div className="mb-5 flex items-start gap-3 rounded-2xl border border-[#e9c8ba] bg-[#fdf1ec] p-4 text-[#6d2c15]">
                      <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#c85a32]" />
                      <div className="text-sm">
                        <p className="font-semibold">Overdue for a vet visit</p>
                        <p className="mt-0.5 text-xs leading-relaxed text-[#8d4328]">
                          {pet.lastVetVisitDateTime
                            ? `Last vet visit was ${formatDate(pet.lastVetVisitDateTime)} (${formatRelativeDay(pet.lastVetVisitDateTime)}).`
                            : 'No completed vet visit is on record yet.'}
                        </p>
                      </div>
                    </div>
                  ) : null}

                  <AnimatePresence mode="wait">
                    {tab === 'timeline' ? (
                      <motion.div
                        key="timeline"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.2 }}
                        className="space-y-3"
                      >
                        {pet.appointments.length === 0 ? (
                          <div className="studio-card px-6 py-12 text-center text-sm text-[#767067]">
                            No appointments logged for {pet.name} yet.
                          </div>
                        ) : (
                          pet.appointments.map((appt) => (
                            <motion.div
                              layout
                              key={appt.id}
                              className="studio-card p-4 transition hover:border-black/14"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <AppointmentTypePill type={appt.type} />
                                  <AppointmentStatusPill status={appt.status} />
                                </div>
                                <span className="text-xs font-medium text-[#767067]">
                                  {formatRelativeDay(appt.dateTime)}
                                </span>
                              </div>
                              <p className="mt-2.5 text-sm font-semibold text-[#1c1917] tabular-nums">
                                {formatDateTime(appt.dateTime)}
                              </p>
                              {appt.notes ? (
                                <p className="mt-1 text-sm leading-relaxed text-[#5c564e]">
                                  {appt.notes}
                                </p>
                              ) : null}
                              <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-black/5 pt-2.5">
                                {appt.status === 'SCHEDULED' ? (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => onChangeAppointmentStatus(appt, 'COMPLETED')}
                                      className="inline-flex items-center gap-1 rounded-full bg-[#e4f0ea] px-3 py-1 text-xs font-semibold text-[#1f5940] transition hover:bg-[#d2e6dc]"
                                    >
                                      <Check className="h-3.5 w-3.5" />
                                      Complete
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => onChangeAppointmentStatus(appt, 'CANCELLED')}
                                      className="inline-flex items-center gap-1 rounded-full bg-[#f2ede4] px-3 py-1 text-xs font-semibold text-[#5b554d] transition hover:bg-[#e5ded2]"
                                    >
                                      <XCircle className="h-3.5 w-3.5" />
                                      Cancel
                                    </button>
                                  </>
                                ) : null}
                                <button
                                  type="button"
                                  onClick={() => onEditAppointment(appt)}
                                  className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium text-[#5c564e] transition hover:bg-[#f2ede4]"
                                >
                                  <Pencil className="h-3.5 w-3.5" />
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onDeleteAppointment(appt)}
                                  className="ml-auto inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium text-[#b84420] transition hover:bg-[#fbeae4]"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                  Delete
                                </button>
                              </div>
                            </motion.div>
                          ))
                        )}
                      </motion.div>
                    ) : (
                      <motion.div
                        key="profile"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.2 }}
                        className="studio-card divide-y divide-black/6 overflow-hidden"
                      >
                        <div className="flex items-center gap-3 px-5 py-4 text-sm">
                          <User className="h-4 w-4 text-[#8c8479]" />
                          <span className="w-24 text-xs font-semibold text-[#767067]">Owner</span>
                          <span className="font-semibold text-[#1c1917]">{pet.ownerName}</span>
                        </div>
                        <div className="flex items-center gap-3 px-5 py-4 text-sm">
                          <Mail className="h-4 w-4 text-[#8c8479]" />
                          <span className="w-24 text-xs font-semibold text-[#767067]">Contact</span>
                          <span className="text-[#1c1917]">{pet.contactInfo}</span>
                        </div>
                        <div className="flex items-center gap-3 px-5 py-4 text-sm">
                          <CalendarPlus className="h-4 w-4 text-[#8c8479]" />
                          <span className="w-24 text-xs font-semibold text-[#767067]">Registered</span>
                          <span className="text-[#1c1917] tabular-nums">
                            {formatDate(pet.registrationDate)}
                          </span>
                        </div>
                        <div className="px-5 py-4 text-sm">
                          <p className="text-xs font-semibold text-[#767067]">Care Notes</p>
                          <p className="mt-1.5 leading-relaxed text-[#3f3a34]">
                            {pet.notes || 'No special care notes added yet.'}
                          </p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </>
            )}
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
