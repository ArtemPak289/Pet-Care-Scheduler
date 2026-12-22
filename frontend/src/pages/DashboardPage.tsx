import {
  AlertTriangle,
  ArrowRight,
  CalendarCheck2,
  CalendarClock,
  Check,
  PawPrint,
  Plus,
} from 'lucide-react';
import type { DashboardReport, NavSection, OverdueVetPetItem } from '../types';
import { formatDate, formatDateTime, formatDaysOverdue, formatRelativeDay } from '../utils/format';
import { PetBadge } from '../components/PetBadge';
import { AppointmentTypePill } from '../components/StatusPill';

interface DashboardPageProps {
  dashboard: DashboardReport | null;
  loading: boolean;
  onNavigate: (section: NavSection) => void;
  onOpenPet: (petId: string) => void;
  onRegisterPet: () => void;
  onScheduleAppointment: (petId?: string, type?: 'VET_VISIT') => void;
}

export function DashboardPage({
  dashboard,
  loading,
  onNavigate,
  onOpenPet,
  onRegisterPet,
  onScheduleAppointment,
}: DashboardPageProps) {
  if (loading && !dashboard) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 rounded-2xl bg-[#eceae1]" />
          ))}
        </div>
        <div className="grid gap-6 xl:grid-cols-3">
          <div className="h-80 rounded-2xl bg-[#eceae1] xl:col-span-2" />
          <div className="h-80 rounded-2xl bg-[#eceae1]" />
        </div>
      </div>
    );
  }

  const stats = dashboard ?? {
    totalPets: 0,
    upcomingNext7DaysCount: 0,
    overdueVetCount: 0,
    completedThisMonthCount: 0,
    totalAppointmentsCount: 0,
    speciesBreakdown: [],
    upcomingAppointments: [],
    overduePets: [],
  };

  const kpis = [
    {
      label: 'Registered Pets',
      value: stats.totalPets,
      sub: `${stats.totalAppointmentsCount} total visits logged`,
      icon: PawPrint,
      accent: 'bg-teal-50 text-teal-700',
    },
    {
      label: 'Upcoming (7 Days)',
      value: stats.upcomingNext7DaysCount,
      sub: 'Scheduled appointments',
      icon: CalendarClock,
      accent: 'bg-sky-50 text-sky-700',
    },
    {
      label: 'Overdue Vet Visits',
      value: stats.overdueVetCount,
      sub: 'No vet visit in 6 months',
      icon: AlertTriangle,
      accent: stats.overdueVetCount > 0 ? 'bg-amber-100 text-amber-800' : 'bg-emerald-50 text-emerald-700',
    },
    {
      label: 'Completed This Month',
      value: stats.completedThisMonthCount,
      sub: 'Finished care visits',
      icon: CalendarCheck2,
      accent: 'bg-emerald-50 text-emerald-700',
    },
  ];

  const maxSpeciesCount = Math.max(1, ...stats.speciesBreakdown.map((item) => item.count));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">Overview</p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#132c29] sm:text-3xl">
            Care Dashboard
          </h1>
          <p className="mt-1 text-sm text-[#5c6d6a]">
            Track upcoming appointments, spot overdue checkups, and keep every pet on schedule.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={onRegisterPet}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#d5d1c3] bg-white px-4 py-2 text-sm font-semibold text-[#1f322f] transition hover:bg-[#f3f2ec]"
          >
            <Plus className="h-4 w-4" />
            Register Pet
          </button>
          <button
            type="button"
            onClick={() => onScheduleAppointment()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700"
          >
            <CalendarClock className="h-4 w-4" />
            Schedule Visit
          </button>
        </div>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Key metrics">
        {kpis.map(({ label, value, sub, icon: Icon, accent }) => (
          <div key={label} className="card-surface p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[#637471]">{label}</p>
                <p className="mt-2 font-display text-3xl font-extrabold text-[#132c29]">{value}</p>
              </div>
              <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${accent}`}>
                <Icon className="h-5 w-5" />
              </div>
            </div>
            <p className="mt-2 text-xs text-[#697976]">{sub}</p>
          </div>
        ))}
      </section>

      <div className="grid gap-6 xl:grid-cols-3">
        <section className="card-surface flex flex-col xl:col-span-2">
          <div className="flex items-center justify-between border-b border-[#efede5] px-5 py-4">
            <div>
              <h2 className="text-base font-bold text-[#132c29]">Upcoming in the Next 7 Days</h2>
              <p className="text-xs text-[#637471]">Scheduled visits requiring attention this week</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('appointments')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 transition hover:text-teal-800"
            >
              View all <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="flex-1 divide-y divide-[#f1efe8]">
            {stats.upcomingAppointments.length === 0 ? (
              <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
                <CalendarCheck2 className="h-9 w-9 text-[#9ab0ab]" />
                <p className="mt-3 text-sm font-semibold text-[#2d3e3b]">All clear this week</p>
                <p className="mt-1 text-xs text-[#6a7a77]">No scheduled appointments in the next 7 days.</p>
              </div>
            ) : (
              stats.upcomingAppointments.map((appt) => (
                <button
                  key={appt.id}
                  type="button"
                  onClick={() => onOpenPet(appt.petId)}
                  className="flex w-full items-center gap-3.5 px-5 py-3.5 text-left transition hover:bg-[#faf9f5]"
                >
                  <PetBadge species={appt.petSpecies} size="sm" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-[#132c29]">{appt.petName}</span>
                      <span className="font-mono text-[11px] text-[#6d7e7a]">{appt.petId}</span>
                      <AppointmentTypePill type={appt.type} />
                    </div>
                    <p className="mt-0.5 truncate text-xs text-[#5d6e6b]">
                      {appt.notes || 'No additional notes'}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-xs font-bold text-teal-800">{formatRelativeDay(appt.dateTime)}</p>
                    <p className="text-[11px] text-[#6d7e7a]">{formatDateTime(appt.dateTime)}</p>
                  </div>
                </button>
              ))
            )}
          </div>
        </section>

        <div className="space-y-6">
          <section className="card-surface overflow-hidden">
            <div className="flex items-center justify-between border-b border-[#efede5] px-5 py-4">
              <div>
                <h2 className="text-base font-bold text-[#132c29]">Overdue Vet Alerts</h2>
                <p className="text-xs text-[#637471]">6+ months since last vet visit</p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('reports')}
                className="text-xs font-semibold text-teal-700 hover:text-teal-800"
              >
                Full report
              </button>
            </div>
            <div className="divide-y divide-[#f1efe8]">
              {stats.overduePets.length === 0 ? (
                <div className="flex items-center gap-2.5 px-5 py-6 text-sm text-emerald-800">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-100">
                    <Check className="h-4 w-4 text-emerald-700" />
                  </span>
                  Every pet is up to date on vet visits!
                </div>
              ) : (
                stats.overduePets.slice(0, 4).map((item: OverdueVetPetItem) => (
                  <div key={item.petId} className="px-5 py-3.5">
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenPet(item.petId)}
                        className="flex min-w-0 items-center gap-2.5 text-left"
                      >
                        <PetBadge species={item.species} size="sm" />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-[#132c29] hover:text-teal-700">
                            {item.petName}
                          </p>
                          <p className="truncate text-xs text-amber-800">
                            {formatDaysOverdue(item.daysSinceLastVetVisit)}
                          </p>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => onScheduleAppointment(item.petId, 'VET_VISIT')}
                        className="shrink-0 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-900 transition hover:bg-amber-100"
                      >
                        Book vet
                      </button>
                    </div>
                    {item.nextScheduledVetVisitDateTime ? (
                      <p className="mt-1.5 pl-10 text-[11px] font-medium text-teal-700">
                        Scheduled: {formatDate(item.nextScheduledVetVisitDateTime)}
                      </p>
                    ) : null}
                  </div>
                ))
              )}
            </div>
          </section>

          <section className="card-surface p-5">
            <h2 className="text-base font-bold text-[#132c29]">Pets by Species</h2>
            <div className="mt-4 space-y-3">
              {stats.speciesBreakdown.length === 0 ? (
                <p className="text-xs text-[#6a7a77]">Register pets to see species distribution.</p>
              ) : (
                stats.speciesBreakdown.map((item) => {
                  const pct = Math.round((item.count / maxSpeciesCount) * 100);
                  return (
                    <div key={item.species}>
                      <div className="flex items-center justify-between text-xs font-medium">
                        <span className="text-[#263835]">{item.species}</span>
                        <span className="text-[#61726f]">{item.count}</span>
                      </div>
                      <div className="mt-1 h-2 overflow-hidden rounded-full bg-[#efede5]">
                        <div
                          className="h-full rounded-full bg-teal-600 transition-all duration-300"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
