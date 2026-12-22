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
      title={isEdit ? 'Edit Appointment' : 'Schedule Appointment'}
      subtitle={
        isEdit
          ? `Update visit for ${editingAppointment?.petName} (${editingAppointment?.petId})`
          : 'Book a vet visit, vaccination, grooming, or wellness checkup.'
      }
    >
      {pets.length === 0 && !isEdit ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          Register a pet first before scheduling an appointment.
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {formError ? (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-800">
              {formError}
            </div>
          ) : null}

          <div>
            <label htmlFor="appt-pet" className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[#4f615e]">
              Pet *
            </label>
            <select
              id="appt-pet"
              className="input-field"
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
            {errors.petId ? <p className="mt-1 text-xs text-rose-600">{errors.petId}</p> : null}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="appt-type" className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[#4f615e]">
                Appointment Type *
              </label>
              <select
                id="appt-type"
                className="input-field"
                value={type}
                onChange={(e) => setType(e.target.value as AppointmentType)}
              >
                {APPOINTMENT_TYPES.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="appt-status" className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[#4f615e]">
                Status
              </label>
              <select
                id="appt-status"
                className="input-field"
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
            <label htmlFor="appt-datetime" className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[#4f615e]">
              Date &amp; Time *
            </label>
            <input
              id="appt-datetime"
              type="datetime-local"
              className="input-field"
              value={dateTime}
              onChange={(e) => setDateTime(e.target.value)}
              required
            />
            {errors.dateTime ? <p className="mt-1 text-xs text-rose-600">{errors.dateTime}</p> : null}
          </div>

          <div>
            <label htmlFor="appt-notes" className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[#4f615e]">
              Notes <span className="font-normal normal-case text-[#7b8b88]">(optional)</span>
            </label>
            <textarea
              id="appt-notes"
              rows={3}
              className="input-field resize-none"
              placeholder="Symptoms, vaccine name, grooming preferences..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <div className="flex justify-end gap-2.5 border-t border-[#eceae1] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-[#d5d1c3] bg-white px-4 py-2 text-sm font-medium text-[#2c3d3a] transition hover:bg-[#f6f5f0]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-teal-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-teal-700 disabled:opacity-60"
            >
              {submitting ? 'Saving...' : isEdit ? 'Update Appointment' : 'Schedule Visit'}
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}
