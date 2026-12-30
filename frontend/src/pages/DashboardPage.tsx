import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowUpRight,
  CalendarPlus,
  Check,
  Plus,
} from 'lucide-react';
import type { Appointment, DashboardReport, NavSection, PetSummary } from '../types';
import {
  formatDate,
  formatDateBadge,
  formatDaysOverdue,
  formatTimeOnly,
} from '../utils/format';
import { getPetPhotoUrl } from '../utils/petPhotos';
import { AnimatedNumber, SpeciesDonutChart } from '../components/MotionPrimitives';
import { PetAvatar } from '../components/PetAvatar';
import { AppointmentTypePill } from '../components/StatusPill';

interface DashboardPageProps {
  dashboard: DashboardReport | null;
  pets: PetSummary[];
  loading: boolean;
  onNavigate: (section: NavSection) => void;
  onOpenPet: (petId: string) => void;
  onRegisterPet: () => void;
  onScheduleAppointment: (petId?: string, type?: 'VET_VISIT') => void;
  onQuickComplete: (appointment: Appointment) => void;
}

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, delay: i * 0.06, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

export function DashboardPage({
  dashboard,
  pets,
  loading,
  onNavigate,
  onOpenPet,
  onRegisterPet,
  onScheduleAppointment,
  onQuickComplete,
}: DashboardPageProps) {
  const [day, setDay] = useState('');
  if (loading && !dashboard) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-[310px] rounded-[2rem] bg-[#ece4d6]" />
        <div className="h-24 rounded-3xl bg-[#ece4d6]" />
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="h-80 rounded-3xl bg-[#ece4d6] lg:col-span-7" />
          <div className="h-80 rounded-3xl bg-[#ece4d6] lg:col-span-5" />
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

  // Use the calendar date from the clinic's local ISO timestamps.
  const dates = new Set(stats.upcomingAppointments.map(visit => visit.dateTime.slice(0, 10)));
  const selectedDay = dates.has(day) ? day : '';
  const agenda = stats.upcomingAppointments.filter(visit => visit.dateTime.startsWith(selectedDay));

  const todayLabel = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="space-y-6">
      {/* Editorial Hero Banner */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="care-hero relative overflow-hidden rounded-[2rem] border border-black/8 bg-[#eee7db] shadow-[0_22px_54px_-28px_rgba(28,25,23,0.3)]"
      >
        {/* Full-bleed editorial photograph */}
        <motion.img
          initial={{ scale: 1.06 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.35, ease: [0.22, 1, 0.36, 1] }}
          src="/images/hero-banner.jpg"
          alt="Calm golden retriever and tabby cat resting together in sunlit studio"
          className="absolute inset-0 h-full w-full object-cover object-[72%_42%] opacity-35 sm:opacity-65 lg:opacity-100"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#f3ede2] via-[#f3ede2]/92 to-[#f3ede2]/15 lg:from-[#f3ede2]/96 lg:via-[#f3ede2]/72 lg:to-transparent"
        />

        <div className="relative z-10 flex min-h-[320px] flex-col justify-between p-7 sm:p-8 lg:min-h-[335px] lg:max-w-[58%]">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-white/85 px-3.5 py-1 text-xs font-medium text-[#4e4943] ring-1 ring-black/6 backdrop-blur-md">
              <span className="h-1.5 w-1.5 rounded-full bg-[#2f6f56]" />
              {todayLabel}
            </p>
            <h1 className="mt-5 font-serif-editorial text-4xl font-semibold leading-[1.04] tracking-tight text-[#1e3a2f] sm:text-5xl lg:text-[60px]">
              Care Dashboard
            </h1>
            <p className="mt-3 max-w-md text-[15px] leading-relaxed text-[#46413b]">
              {stats.upcomingNext7DaysCount === 0
                ? 'No visits scheduled in the next 7 days.'
                : `${stats.upcomingNext7DaysCount} ${stats.upcomingNext7DaysCount === 1 ? 'visit' : 'visits'} in the next 7 days.`}
              {stats.overdueVetCount > 0 &&
                ` ${stats.overdueVetCount} ${stats.overdueVetCount === 1 ? 'pet needs' : 'pets need'} a checkup.`}
            </p>

            <div className="mt-6 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => onScheduleAppointment()}
                className="inline-flex items-center gap-2 rounded-full bg-[#1e3a2f] px-5 py-2.5 text-sm font-semibold text-white shadow-[0_8px_20px_-8px_rgba(30,58,47,0.6)] transition hover:-translate-y-[1px] hover:bg-[#2c5243]"
              >
                <CalendarPlus className="h-4 w-4" />
                Book a Visit
              </button>
              <button
                type="button"
                onClick={onRegisterPet}
                className="inline-flex items-center gap-2 rounded-full border border-black/14 bg-white/90 px-5 py-2.5 text-sm font-semibold text-[#1c1917] backdrop-blur-md transition hover:bg-white"
              >
                <Plus className="h-4 w-4" />
                Register Pet
              </button>
            </div>
          </div>

          <div className="care-stats mt-7 grid max-w-lg grid-cols-4 gap-2">
            {[
              { label: 'Pets', value: stats.totalPets, tone: 'text-[#1c1917]' },
              { label: 'Next 7 days', value: stats.upcomingNext7DaysCount, tone: 'text-[#1e3a2f]' },
              {
                label: 'Vet overdue',
                value: stats.overdueVetCount,
                tone: stats.overdueVetCount > 0 ? 'text-[#c85a32]' : 'text-[#2f6f56]',
              },
              { label: 'Completed', value: stats.completedThisMonthCount, tone: 'text-[#2f6f56]' },
            ].map((metric) => (
              <div
                key={metric.label}
                className="rounded-2xl border border-black/6 bg-white/82 px-3.5 py-2.5 shadow-sm backdrop-blur-md"
              >
                <p className={`font-serif-editorial text-2xl font-semibold leading-none ${metric.tone}`}>
                  <AnimatedNumber value={metric.value} />
                </p>
                <p className="mt-1 text-[11px] font-medium text-[#6c665d]">{metric.label}</p>
              </div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* Companions Portrait Strip */}
      {pets.length > 0 ? (
        <motion.section custom={1} initial="hidden" animate="show" variants={fadeUp}>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-serif-editorial text-xl font-semibold text-[#1c1917]">
              Your Companions
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('pets')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#1e3a2f] transition hover:text-[#c85a32]"
            >
              See gallery <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="portraits flex gap-3 overflow-x-auto py-1">
            {pets.map((pet) => (
              <motion.button
                key={pet.id}
                type="button"
                whileHover={{ y: -4 }}
                transition={{ type: 'spring', stiffness: 420, damping: 26 }}
                onClick={() => onOpenPet(pet.id)}
                className="portrait group flex shrink-0 items-center gap-3 text-left"
                aria-label={`${pet.name}, ${pet.species}, ${pet.overdueForVet ? 'vet check overdue' : 'vet up to date'}`}
              >
                <div className="relative rounded-full p-1 ring-1 ring-black/8 transition group-hover:ring-2 group-hover:ring-[#1e3a2f]/40">
                  <img
                    src={getPetPhotoUrl(pet.id, pet.species)}
                    alt={pet.name}
                    className="h-12 w-12 rounded-full object-cover object-top transition duration-300 group-hover:scale-105 sm:h-14 sm:w-14"
                  />
                  <span
                    title={pet.overdueForVet ? 'Overdue for vet visit' : 'Vet up to date'}
                    className={`absolute right-1 bottom-1 h-3.5 w-3.5 rounded-full border-2 border-[#fbf9f5] ${
                      pet.overdueForVet ? 'bg-[#c85a32]' : 'bg-[#2f6f56]'
                    }`}
                  />
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#1c1917] group-hover:text-[#c85a32]">
                    {pet.name}
                  </p>
                  <p className="text-[11px] text-[#837c72]">{pet.species}</p>
                  <p className={pet.overdueForVet ? 'text-[11px] text-[#9b3d1e]' : 'text-[11px] text-[#2f6f56]'}>
                    {pet.overdueForVet ? 'Checkup due' : 'Up to date'}
                  </p>
                </div>
              </motion.button>
            ))}
          </div>
        </motion.section>
      ) : null}

      {/* Main Asymmetric Editorial Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: This Week's Agenda */}
        <motion.section
          custom={2}
          initial="hidden"
          animate="show"
          variants={fadeUp}
          className="studio-card flex flex-col overflow-hidden lg:col-span-7"
        >
          <div className="flex items-end justify-between border-b border-black/6 px-6 py-5">
            <div>
              <h2 className="font-serif-editorial text-2xl font-semibold text-[#1c1917]">
                This Week&rsquo;s Agenda
              </h2>
              <p className="mt-0.5 text-xs text-[#767067]">
                Scheduled appointments in the next 7 days
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('appointments')}
              className="inline-flex items-center gap-1 rounded-full bg-[#f5f0e7] px-3 py-1.5 text-xs font-semibold text-[#1e3a2f] transition hover:bg-[#e9e0d1]"
            >
              Full schedule <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {dates.size > 0 && (
            <div className="agenda-days" role="group" aria-label="Filter visits by day">
              {['', ...dates].map(date => (
                <button key={date} type="button" aria-pressed={selectedDay === date}
                  onClick={() => setDay(date)}>
                  {date ? new Date(date + 'T12:00:00').toLocaleDateString('en-US',
                    { weekday: 'short', day: 'numeric', month: 'short' }) : 'All visits'}
                </button>
              ))}
            </div>
          )}
          <div className="divide-y divide-black/5" aria-live="polite">
            {stats.upcomingAppointments.length === 0 ? (
              <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
                <p className="font-serif-editorial text-xl text-[#1c1917]">All clear this week</p>
                <p className="mt-1 text-sm text-[#767067]">
                  No visits scheduled in the next 7 days.
                </p>
              </div>
            ) : (
              agenda.map((appt) => {
                const badge = formatDateBadge(appt.dateTime);
                return (
                  <div
                    key={appt.id}
                    className="group flex items-center gap-2 px-3 sm:gap-4 sm:px-6 py-4 transition hover:bg-[#faf7f2]"
                  >
                    <div className="w-12 shrink-0 text-center">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-[#c85a32]">
                        {badge.month}
                      </p>
                      <p className="font-serif-editorial text-2xl font-semibold leading-none text-[#1c1917] tabular-nums">
                        {badge.day}
                      </p>
                      <p className="mt-0.5 text-[10px] font-medium text-[#8a8378]">{badge.weekday}</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenPet(appt.petId)}
                      className="flex min-w-0 flex-1 items-center gap-3.5 text-left"
                    >
                      <PetAvatar petId={appt.petId} species={appt.petSpecies} name={appt.petName} size="sm" />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-[#1c1917] group-hover:text-[#1e3a2f]">
                            {appt.petName}
                          </span>
                          <AppointmentTypePill type={appt.type} />
                        </div>
                        <p className="mt-0.5 truncate text-xs text-[#6d675e]">
                          {formatTimeOnly(appt.dateTime)}
                          {appt.notes ? ` · ${appt.notes}` : ''}
                        </p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => onQuickComplete(appt)}
                      title="Mark completed"
                      aria-label={`Complete ${appt.petName} visit`}
                      className="inline-flex h-8 shrink-0 items-center gap-1 rounded-full border border-black/10 bg-white px-3 text-xs font-semibold text-[#1e3a2f] opacity-80 transition hover:border-[#2f6f56] hover:bg-[#e4f0ea] hover:opacity-100"
                    >
                      <Check className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">Done</span>
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </motion.section>

        {/* Right: Overdue Checkups + Species Donut */}
        <div className="space-y-6 lg:col-span-5">
          <motion.section
            custom={3}
            initial="hidden"
            animate="show"
            variants={fadeUp}
            className="studio-card overflow-hidden"
          >
            <div className="flex items-end justify-between border-b border-black/6 px-6 py-5">
              <div>
                <h2 className="font-serif-editorial text-2xl font-semibold text-[#1c1917]">
                  Vet Reminders
                </h2>
                <p className="mt-0.5 text-xs text-[#767067]">No vet visit in the past 6 months</p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('reports')}
                className="text-xs font-semibold text-[#c85a32] hover:text-[#a94724]"
              >
                Full report
              </button>
            </div>

            <div className="divide-y divide-black/5">
              {stats.overduePets.length === 0 ? (
                <div className="flex items-center gap-3 px-6 py-8 text-sm font-medium text-[#2f6f56]">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#e4f0ea]">
                    <Check className="h-4 w-4" />
                  </span>
                  Every companion is up to date on vet exams.
                </div>
              ) : (
                stats.overduePets.slice(0, 4).map((item) => (
                  <div key={item.petId} className="px-6 py-3.5 transition hover:bg-[#fdf8f5]">
                    <div className="flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => onOpenPet(item.petId)}
                        className="flex min-w-0 items-center gap-3 text-left"
                      >
                        <PetAvatar
                          petId={item.petId}
                          species={item.species}
                          name={item.petName}
                          size="sm"
                          statusDot="overdue"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-[#1c1917]">
                            {item.petName}
                          </p>
                          <p className="flex items-center gap-1 truncate text-xs font-medium text-[#c85a32]">
                            <AlertTriangle className="h-3 w-3 shrink-0" />
                            {formatDaysOverdue(item.daysSinceLastVetVisit)}
                          </p>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => onScheduleAppointment(item.petId, 'VET_VISIT')}
                        className="shrink-0 rounded-full bg-[#f8ece5] px-3 py-1.5 text-xs font-semibold text-[#a94724] transition hover:bg-[#c85a32] hover:text-white"
                      >
                        Book vet
                      </button>
                    </div>
                    {item.nextScheduledVetVisitDateTime ? (
                      <p className="mt-1.5 pl-[52px] text-[11px] font-medium text-[#2f6f56]">
                        Upcoming exam booked · {formatDate(item.nextScheduledVetVisitDateTime)}
                      </p>
                    ) : null}
                  </div>
                ))
              )}
            </div>
          </motion.section>

          <motion.section
            custom={4}
            initial="hidden"
            animate="show"
            variants={fadeUp}
            className="studio-card p-6"
          >
            <h2 className="mb-4 font-serif-editorial text-xl font-semibold text-[#1c1917]">
              Community Mix
            </h2>
            <SpeciesDonutChart data={stats.speciesBreakdown} />
          </motion.section>
        </div>
      </div>
    </div>
  );
}
