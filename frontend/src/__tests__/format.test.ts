import { describe, expect, it } from 'vitest';
import {
  formatDateBadge,
  formatDaysOverdue,
  formatRelativeDay,
  getAppointmentTypeMeta,
  getSpeciesStyle,
  groupAppointmentsByDay,
  normalizeDateTimePayload,
} from '../utils/format';

describe('format utilities', () => {
  it('formats relative days cleanly', () => {
    const base = new Date(2026, 5, 15, 12, 0, 0);
    expect(formatRelativeDay('2026-06-15T18:00:00', base)).toBe('Today');
    expect(formatRelativeDay('2026-06-16T09:00:00', base)).toBe('Tomorrow');
    expect(formatRelativeDay('2026-06-14T09:00:00', base)).toBe('Yesterday');
    expect(formatRelativeDay('2026-06-20T09:00:00', base)).toBe('In 5 days');
    expect(formatRelativeDay('2026-06-10T09:00:00', base)).toBe('5 days ago');
  });

  it('formats overdue day counts including never visited', () => {
    expect(formatDaysOverdue(null)).toBe('Never visited');
    expect(formatDaysOverdue(14)).toBe('14 days ago');
    expect(formatDaysOverdue(245)).toContain('8 mos ago');
  });

  it('normalizes datetime-local input to ISO seconds', () => {
    expect(normalizeDateTimePayload('2026-06-20T14:30')).toBe('2026-06-20T14:30:00');
    expect(normalizeDateTimePayload('2026-06-20T14:30:45')).toBe('2026-06-20T14:30:45');
  });

  it('formats date badges and groups appointments by day', () => {
    const badge = formatDateBadge('2026-12-25T10:30:00');
    expect(badge.day).toBe('25');
    expect(badge.month).toBe('DEC');

    const grouped = groupAppointmentsByDay([
      {
        id: 1,
        petId: 'PET-001',
        petName: 'Bella',
        petSpecies: 'Dog',
        type: 'GROOMING',
        typeLabel: 'Grooming',
        status: 'SCHEDULED',
        statusLabel: 'Scheduled',
        dateTime: '2026-12-25T10:00:00',
        notes: null,
      },
      {
        id: 2,
        petId: 'PET-002',
        petName: 'Milo',
        petSpecies: 'Cat',
        type: 'VET_VISIT',
        typeLabel: 'Vet Visit',
        status: 'SCHEDULED',
        statusLabel: 'Scheduled',
        dateTime: '2026-12-25T14:00:00',
        notes: null,
      },
      {
        id: 3,
        petId: 'PET-003',
        petName: 'Clover',
        petSpecies: 'Rabbit',
        type: 'CHECKUP',
        typeLabel: 'Wellness Checkup',
        status: 'SCHEDULED',
        statusLabel: 'Scheduled',
        dateTime: '2026-12-26T09:00:00',
        notes: null,
      },
    ]);

    expect(grouped).toHaveLength(2);
    expect(grouped[0].items).toHaveLength(2);
    expect(grouped[1].items).toHaveLength(1);
  });

  it('maps appointment types and species styles with fallback', () => {
    expect(getAppointmentTypeMeta('VET_VISIT').label).toBe('Vet Visit');
    expect(getSpeciesStyle('Dog').hex).toBe('#c85a32');
    expect(getSpeciesStyle('Hamster').emoji).toBe('🐾');
  });
});
