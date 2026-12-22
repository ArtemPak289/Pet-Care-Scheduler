import { useEffect, useState, type FormEvent } from 'react';
import { ApiError } from '../api/client';
import type {
  Appointment,
  AppointmentCreatePayload,
  AppointmentStatus,
  AppointmentType,
  AppointmentUpdatePayload,
  PetSummary,
} from '../types';
import {
  APPOINTMENT_STATUSES,
  APPOINTMENT_TYPES,
  normalizeDateTimePayload,
  toDateTimeInputValue,
} from '../utils/format';
import { Modal } from './Modal';

interface AppointmentFormModalProps {
  open: boolean;
  pets: PetSummary[];
  editingAppointment: Appointment | null;
  defaultPetId?: string;
  defaultType?: AppointmentType;
  onClose: () => void;
  onCreate: (petId: string, payload: AppointmentCreatePayload) => Promise<void>;
  onUpdate: (id: number, payload: AppointmentUpdatePayload) => Promise<void>;
}

export function AppointmentFormModal({
  open,
  pets,
  editingAppointment,
  defaultPetId,
  defaultType,
  onClose,
  onCreate,
  onUpdate,
}: AppointmentFormModalProps) {
  const isEdit = Boolean(editingAppointment);
  const [petId, setPetId] = useState('');
  const [type, setType] = useState<AppointmentType>('VET_VISIT');
  const [dateTime, setDateTime] = useState(toDateTimeInputValue());
  const [status, setStatus] = useState<AppointmentStatus>('SCHEDULED');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setErrors({});
    setFormError(null);
    if (editingAppointment) {
      setPetId(editingAppointment.petId);
      setType(editingAppointment.type);
      setDateTime(toDateTimeInputValue(editingAppointment.dateTime));
      setStatus(editingAppointment.status);
      setNotes(editingAppointment.notes ?? '');
    } else {
      setPetId(defaultPetId ?? pets[0]?.id ?? '');
      setType(defaultType ?? 'VET_VISIT');
      setDateTime(toDateTimeInputValue());
      setStatus('SCHEDULED');
      setNotes('');
    }
  }, [open, editingAppointment, defaultPetId, defaultType, pets]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setFormError(null);

    const next: Record<string, string> = {};
    if (!isEdit && !petId) next.petId = 'Please select a pet.';
    if (!dateTime) next.dateTime = 'Date and time are required.';
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setSubmitting(true);
    try {
      const normalized = normalizeDateTimePayload(dateTime);
      if (isEdit && editingAppointment) {
        await onUpdate(editingAppointment.id, {
          type,
          dateTime: normalized,
          status,
          notes: notes.trim() || undefined,
        });
      } else {
        await onCreate(petId, {
          type,
          dateTime: normalized,
          status,
          notes: notes.trim() || undefined,
        });
      }
      onClose();
    } catch (err) {
      if (err instanceof ApiError) {
        setErrors(err.fieldErrors);
        setFormError(err.message);
      } else {
        setFormError('Could not save appointment. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? 'Edit appointment' : 'Book a visit'}
      subtitle={
        isEdit
          ? `Update visit for ${editingAppointment?.petName} (${editingAppointment?.petId})`
          : 'Schedule a vet exam, vaccine, grooming session, or wellness checkup.'
      }
    >
      {pets.length === 0 && !isEdit ? (
        <div className="rounded-2xl border border-[#e9c8ba] bg-[#fdf1ec] p-4 text-sm text-[#6d2c15]">
          Register a pet first before scheduling an appointment.
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {formError ? (
            <div className="rounded-2xl border border-[#e9c8ba] bg-[#fdf1ec] px-4 py-3 text-sm text-[#8e3315]">
              {formError}
            </div>
          ) : null}

          <div>
            <label htmlFor="appt-pet" className="mb-1 block text-xs font-semibold text-[#5c564e]">
              Pet *
            </label>
            <select
              id="appt-pet"
              className="input-editorial"
              value={petId}
              onChange={(e) => setPetId(e.target.value)}
              disabled={isEdit}
              required
            >
              {pets.map((pet) => (
                <option key={pet.id} value={pet.id}>
                  {pet.name} ({pet.id}) — {pet.species}
                </option>
              ))}
            </select>
            {errors.petId ? <p className="mt-1 text-xs text-[#b84420]">{errors.petId}</p> : null}
          </div>

          <div>
            <span className="mb-1.5 block text-xs font-semibold text-[#5c564e]">Visit Type *</span>
            <div className="flex flex-wrap gap-2">
              {APPOINTMENT_TYPES.map((item) => {
                const selected = type === item.value;
                return (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setType(item.value)}
                    className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                      selected
                        ? 'border-[#1e3a2f] bg-[#1e3a2f] text-white shadow-sm'
                        : 'border-black/10 bg-white text-[#4e4943] hover:border-black/20 hover:bg-[#f5f0e7]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="appt-datetime" className="mb-1 block text-xs font-semibold text-[#5c564e]">
                Date &amp; Time *
              </label>
              <input
                id="appt-datetime"
                type="datetime-local"
                className="input-editorial tabular-nums"
                value={dateTime}
                onChange={(e) => setDateTime(e.target.value)}
                required
              />
              {errors.dateTime ? <p className="mt-1 text-xs text-[#b84420]">{errors.dateTime}</p> : null}
            </div>

            <div>
              <label htmlFor="appt-status" className="mb-1 block text-xs font-semibold text-[#5c564e]">
                Status
              </label>
              <select
                id="appt-status"
                className="input-editorial"
                value={status}
                onChange={(e) => setStatus(e.target.value as AppointmentStatus)}
              >
                {APPOINTMENT_STATUSES.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="appt-notes" className="mb-1 block text-xs font-semibold text-[#5c564e]">
              Notes <span className="font-normal text-[#8e877c]">(optional)</span>
            </label>
            <textarea
              id="appt-notes"
              rows={3}
              className="input-editorial resize-none"
              placeholder="Symptoms, vaccine name, grooming preferences..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <div className="flex justify-end gap-2.5 border-t border-black/6 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-black/12 bg-white px-5 py-2 text-sm font-medium text-[#1c1917] transition hover:bg-[#f2ede4]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-full bg-[#c85a32] px-6 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#a94724] disabled:opacity-60"
            >
              {submitting ? 'Saving...' : isEdit ? 'Update Visit' : 'Book Visit'}
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}
