import { useEffect, useState, type FormEvent } from 'react';
import { ApiError } from '../api/client';
import type { PetCreatePayload, PetDetail, PetUpdatePayload } from '../types';
import { SPECIES_PRESETS, toDateInputValue } from '../utils/format';
import { getPetPortraitKey, PORTRAIT_PRESETS, savePetPortraitKey } from '../utils/petPhotos';
import { Modal } from './Modal';

interface PetFormModalProps {
  open: boolean;
  editingPet: PetDetail | null;
  onClose: () => void;
  onCreate: (payload: PetCreatePayload, portraitKey?: string) => Promise<void>;
  onUpdate: (id: string, payload: PetUpdatePayload, portraitKey?: string) => Promise<void>;
}

export function PetFormModal({ open, editingPet, onClose, onCreate, onUpdate }: PetFormModalProps) {
  const isEdit = Boolean(editingPet);
  const [id, setId] = useState('');
  const [name, setName] = useState('');
  const [species, setSpecies] = useState('Dog');
  const [breed, setBreed] = useState('');
  const [age, setAge] = useState('1');
  const [ownerName, setOwnerName] = useState('');
  const [contactInfo, setContactInfo] = useState('');
  const [registrationDate, setRegistrationDate] = useState(toDateInputValue());
  const [notes, setNotes] = useState('');
  const [portraitKey, setPortraitKey] = useState('bella');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setErrors({});
    setFormError(null);
    if (editingPet) {
      setId(editingPet.id);
      setName(editingPet.name);
      setSpecies(editingPet.species);
      setBreed(editingPet.breed ?? '');
      setAge(String(editingPet.age));
      setOwnerName(editingPet.ownerName);
      setContactInfo(editingPet.contactInfo);
      setRegistrationDate(toDateInputValue(editingPet.registrationDate));
      setNotes(editingPet.notes ?? '');
      setPortraitKey(getPetPortraitKey(editingPet.id, editingPet.species));
    } else {
      setId('');
      setName('');
      setSpecies('Dog');
      setBreed('');
      setAge('1');
      setOwnerName('');
      setContactInfo('');
      setRegistrationDate(toDateInputValue());
      setNotes('');
      setPortraitKey('bella');
    }
  }, [open, editingPet]);

  const validate = (): boolean => {
    const next: Record<string, string> = {};
    if (!isEdit && id.trim() && !/^[A-Za-z0-9_-]+$/.test(id.trim())) {
      next.id = 'Use letters, numbers, hyphens, or underscores only.';
    }
    if (!name.trim()) next.name = 'Pet name is required.';
    if (!species.trim()) next.species = 'Species is required.';
    const parsedAge = Number(age);
    if (
      age.trim() === '' ||
      Number.isNaN(parsedAge) ||
      !Number.isInteger(parsedAge) ||
      parsedAge < 0 ||
      parsedAge > 100
    ) {
      next.age = 'Age must be a whole number between 0 and 100.';
    }
    if (!ownerName.trim()) next.ownerName = 'Owner name is required.';
    if (!contactInfo.trim()) next.contactInfo = 'Contact info is required.';
    if (!registrationDate) {
      next.registrationDate = 'Registration date is required.';
    } else if (registrationDate > toDateInputValue()) {
      next.registrationDate = 'Registration date cannot be in the future.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setFormError(null);
    if (!validate()) return;

    setSubmitting(true);
    try {
      const parsedAge = Number.parseInt(age, 10);
      if (isEdit && editingPet) {
        savePetPortraitKey(editingPet.id, portraitKey);
        await onUpdate(
          editingPet.id,
          {
            name: name.trim(),
            species: species.trim(),
            breed: breed.trim() || undefined,
            age: parsedAge,
            ownerName: ownerName.trim(),
            contactInfo: contactInfo.trim(),
            registrationDate,
            notes: notes.trim() || undefined,
          },
          portraitKey,
        );
      } else {
        await onCreate(
          {
            id: id.trim() || undefined,
            name: name.trim(),
            species: species.trim(),
            breed: breed.trim() || undefined,
            age: parsedAge,
            ownerName: ownerName.trim(),
            contactInfo: contactInfo.trim(),
            registrationDate,
            notes: notes.trim() || undefined,
          },
          portraitKey,
        );
      }
      onClose();
    } catch (err) {
      if (err instanceof ApiError) {
        if (Object.keys(err.fieldErrors).length > 0) {
          setErrors(err.fieldErrors);
        }
        setFormError(err.message);
      } else {
        setFormError('Could not save pet. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? `Edit ${editingPet?.name}` : 'Register a new pet'}
      subtitle={
        isEdit
          ? `Update profile details for ${editingPet?.id}`
          : 'Create a studio profile to track visits and vet reminders.'
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {formError ? (
          <div className="rounded-2xl border border-[#e9c8ba] bg-[#fdf1ec] px-4 py-3 text-sm text-[#8e3315]">
            {formError}
          </div>
        ) : null}

        <div>
          <span className="mb-2 block text-xs font-semibold text-[#5c564e]">Studio Portrait</span>
          <div className="flex gap-2.5 overflow-x-auto pb-1 no-scrollbar">
            {PORTRAIT_PRESETS.map((preset) => {
              const selected = portraitKey === preset.key;
              return (
                <button
                  key={preset.key}
                  type="button"
                  onClick={() => setPortraitKey(preset.key)}
                  className={`group flex shrink-0 flex-col items-center gap-1 rounded-2xl p-1.5 transition ${
                    selected
                      ? 'bg-[#f2ede4] ring-2 ring-[#1e3a2f]'
                      : 'hover:bg-[#f5f0e7]'
                  }`}
                >
                  <img
                    src={preset.src}
                    alt={preset.label}
                    className="h-12 w-12 rounded-xl object-cover object-top"
                  />
                  <span className="text-[10px] font-semibold text-[#4e4943]">{preset.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="pet-id" className="mb-1 block text-xs font-semibold text-[#5c564e]">
              Pet ID <span className="font-normal text-[#8e877c]">(optional)</span>
            </label>
            <input
              id="pet-id"
              type="text"
              className="input-editorial"
              placeholder="Auto (e.g. PET-007)"
              value={id}
              onChange={(e) => setId(e.target.value)}
              disabled={isEdit}
            />
            {errors.id ? <p className="mt-1 text-xs text-[#b84420]">{errors.id}</p> : null}
          </div>

          <div>
            <label htmlFor="pet-name" className="mb-1 block text-xs font-semibold text-[#5c564e]">
              Pet Name *
            </label>
            <input
              id="pet-name"
              type="text"
              className="input-editorial"
              placeholder="e.g. Oliver"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            {errors.name ? <p className="mt-1 text-xs text-[#b84420]">{errors.name}</p> : null}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="pet-species" className="mb-1 block text-xs font-semibold text-[#5c564e]">
              Species *
            </label>
            <input
              id="pet-species"
              list="species-options"
              type="text"
              className="input-editorial"
              placeholder="Dog, Cat..."
              value={species}
              onChange={(e) => setSpecies(e.target.value)}
              required
            />
            <datalist id="species-options">
              {SPECIES_PRESETS.map((preset) => (
                <option key={preset} value={preset} />
              ))}
            </datalist>
            {errors.species ? <p className="mt-1 text-xs text-[#b84420]">{errors.species}</p> : null}
          </div>

          <div>
            <label htmlFor="pet-breed" className="mb-1 block text-xs font-semibold text-[#5c564e]">
              Breed
            </label>
            <input
              id="pet-breed"
              type="text"
              className="input-editorial"
              placeholder="e.g. Corgi"
              value={breed}
              onChange={(e) => setBreed(e.target.value)}
            />
          </div>

          <div>
            <label htmlFor="pet-age" className="mb-1 block text-xs font-semibold text-[#5c564e]">
              Age (yrs) *
            </label>
            <input
              id="pet-age"
              type="number"
              min={0}
              max={100}
              className="input-editorial tabular-nums"
              value={age}
              onChange={(e) => setAge(e.target.value)}
              required
            />
            {errors.age ? <p className="mt-1 text-xs text-[#b84420]">{errors.age}</p> : null}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="pet-owner" className="mb-1 block text-xs font-semibold text-[#5c564e]">
              Owner Name *
            </label>
            <input
              id="pet-owner"
              type="text"
              className="input-editorial"
              placeholder="e.g. Jordan Lee"
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              required
            />
            {errors.ownerName ? <p className="mt-1 text-xs text-[#b84420]">{errors.ownerName}</p> : null}
          </div>

          <div>
            <label htmlFor="pet-reg-date" className="mb-1 block text-xs font-semibold text-[#5c564e]">
              Registration Date *
            </label>
            <input
              id="pet-reg-date"
              type="date"
              max={toDateInputValue()}
              className="input-editorial tabular-nums"
              value={registrationDate}
              onChange={(e) => setRegistrationDate(e.target.value)}
              required
            />
            {errors.registrationDate ? (
              <p className="mt-1 text-xs text-[#b84420]">{errors.registrationDate}</p>
            ) : null}
          </div>
        </div>

        <div>
          <label htmlFor="pet-contact" className="mb-1 block text-xs font-semibold text-[#5c564e]">
            Contact Info (Phone / Email) *
          </label>
          <input
            id="pet-contact"
            type="text"
            className="input-editorial"
            placeholder="e.g. jordan@example.com · (555) 123-4567"
            value={contactInfo}
            onChange={(e) => setContactInfo(e.target.value)}
            required
          />
          {errors.contactInfo ? <p className="mt-1 text-xs text-[#b84420]">{errors.contactInfo}</p> : null}
        </div>

        <div>
          <label htmlFor="pet-notes" className="mb-1 block text-xs font-semibold text-[#5c564e]">
            Care Notes <span className="font-normal text-[#8e877c]">(optional)</span>
          </label>
          <textarea
            id="pet-notes"
            rows={2}
            className="input-editorial resize-none"
            placeholder="Allergies, temperament, carrier preferences..."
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
            className="rounded-full bg-[#1e3a2f] px-6 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#2c5243] disabled:opacity-60"
          >
            {submitting ? 'Saving...' : isEdit ? 'Save Changes' : 'Register Pet'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
