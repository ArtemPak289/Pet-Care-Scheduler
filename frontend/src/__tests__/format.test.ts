import { describe, expect, it } from 'vitest';
import {
  formatDaysOverdue,
  formatRelativeDay,
  getAppointmentTypeMeta,
  getSpeciesStyle,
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

  it('maps appointment types and species styles with fallback', () => {
    expect(getAppointmentTypeMeta('VET_VISIT').label).toBe('Vet Visit');
    expect(getSpeciesStyle('Dog').emoji).toBe('🐶');
    expect(getSpeciesStyle('Hamster').emoji).toBe('🐾');
  });
});
