import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App';

const mockDashboard = {
  totalPets: 2,
  upcomingNext7DaysCount: 1,
  overdueVetCount: 1,
  completedThisMonthCount: 1,
  totalAppointmentsCount: 3,
  speciesBreakdown: [
    { species: 'Dog', count: 1 },
    { species: 'Cat', count: 1 },
  ],
  upcomingAppointments: [
    {
      id: 11,
      petId: 'PET-001',
      petName: 'Bella',
      petSpecies: 'Dog',
      type: 'GROOMING',
      typeLabel: 'Grooming',
      status: 'SCHEDULED',
      statusLabel: 'Scheduled',
      dateTime: '2026-12-25T10:30:00',
      notes: 'Winter trim',
    },
  ],
  overduePets: [
    {
      petId: 'PET-002',
      petName: 'Milo',
      species: 'Cat',
      breed: 'Tabby',
      ownerName: 'Daniel',
      contactInfo: '555-391-4402',
      lastVetVisitDateTime: '2026-03-10T09:00:00',
      daysSinceLastVetVisit: 288,
      nextScheduledVetVisitDateTime: null,
    },
  ],
};

const mockPets = [
  {
    id: 'PET-001',
    name: 'Bella',
    species: 'Dog',
    breed: 'Golden Retriever',
    age: 4,
    ownerName: 'Maya Lin',
    contactInfo: 'maya@example.com',
    registrationDate: '2025-05-01',
    notes: null,
    appointmentCount: 2,
    nextAppointmentDateTime: '2026-12-25T10:30:00',
    nextAppointmentType: 'GROOMING',
    lastVetVisitDateTime: '2026-10-10T10:00:00',
    overdueForVet: false,
  },
  {
    id: 'PET-002',
    name: 'Milo',
    species: 'Cat',
    breed: 'Tabby',
    age: 6,
    ownerName: 'Daniel',
    contactInfo: '555-391-4402',
    registrationDate: '2024-11-12',
    notes: null,
    appointmentCount: 1,
    nextAppointmentDateTime: null,
    nextAppointmentType: null,
    lastVetVisitDateTime: '2026-03-10T09:00:00',
    overdueForVet: true,
  },
];

describe('App navigation and dashboard rendering', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input);
        let payload: unknown = [];
        if (url.includes('/reports/dashboard')) payload = mockDashboard;
        else if (url.includes('/reports/upcoming')) {
          payload = {
            windowDays: 7,
            generatedAt: '2026-12-23T00:00:00',
            totalCount: 1,
            items: mockDashboard.upcomingAppointments,
          };
        } else if (url.includes('/reports/overdue-vet')) {
          payload = {
            thresholdMonths: 6,
            generatedAt: '2026-12-23T00:00:00',
            totalCount: 1,
            items: mockDashboard.overduePets,
          };
        } else if (url.includes('/pets')) {
          payload = mockPets;
        } else if (url.includes('/appointments')) {
          payload = mockDashboard.upcomingAppointments;
        }
        return new Response(JSON.stringify(payload), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }),
    );
  });

  it('loads dashboard metrics, companions strip, and switches across views', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(await screen.findByText('Care Dashboard')).toBeInTheDocument();
    expect((await screen.findAllByText('Bella')).length).toBeGreaterThan(0);
    expect((await screen.findAllByText('Milo')).length).toBeGreaterThan(0);

    expect(vi.mocked(fetch).mock.calls.map(([url]) => String(url))).toHaveLength(2);
    const day = screen.getByRole('button', { name: /Dec 25/ });
    await user.click(day);
    expect(day).toHaveAttribute('aria-pressed', 'true');
    await user.click(screen.getByRole('button', { name: 'All visits' }));
    expect(day).toHaveAttribute('aria-pressed', 'false');

    await user.click(screen.getByRole('button', { name: 'Pets' }));
    expect(await screen.findByRole('heading', { name: 'Registered Pets' })).toBeInTheDocument();
    expect(await screen.findByText(/Golden Retriever/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Appointments' }));
    expect(await screen.findByRole('heading', { name: 'Appointments' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Reports/i }));
    expect(await screen.findByRole('heading', { name: 'Care Reports' })).toBeInTheDocument();
    expect(screen.getByText('Export JSON Backup')).toBeInTheDocument();
  });
});
