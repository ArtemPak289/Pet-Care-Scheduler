import { motion } from 'framer-motion';
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Download,
  Printer,
} from 'lucide-react';
import type { OverdueVetReport, UpcomingReport } from '../types';
import {
  formatDate,
  formatDateTime,
  formatDaysOverdue,
  formatRelativeDay,
} from '../utils/format';
import { ComplianceRing } from '../components/MotionPrimitives';
import { PetAvatar } from '../components/PetAvatar';
import { AppointmentTypePill } from '../components/StatusPill';

interface ReportsPageProps {
  totalPets: number;
  upcomingReport: UpcomingReport | null;
  overdueReport: OverdueVetReport | null;
  windowDays: number;
  thresholdMonths: number;
  loading: boolean;
  exporting: boolean;
  onWindowDaysChange: (days: number) => void;
  onThresholdMonthsChange: (months: number) => void;
  onOpenPet: (petId: string) => void;
  onBookVetVisit: (petId: string) => void;
  onExportJson: () => void;
}

export function ReportsPage({
  totalPets,
  upcomingReport,
  overdueReport,
  windowDays,
  thresholdMonths,
  loading,
  exporting,
  onWindowDaysChange,
  onThresholdMonthsChange,
  onOpenPet,
  onBookVetVisit,
  onExportJson,
}: ReportsPageProps) {
  const overdueCount = overdueReport?.totalCount ?? 0;
  const upToDateCount = Math.max(0, totalPets - overdueCount);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#c85a32]">
            Insights &amp; Backup
          </p>
          <h1 className="mt-1 font-serif-editorial text-4xl font-semibold tracking-tight text-[#1c1917]">
            Care Reports
          </h1>
          <p className="mt-1 text-sm text-[#6f6960]">
            Monitor vet compliance, plan ahead for upcoming visits, or download a JSON backup.
          </p>
        </div>

        <div className="no-print flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-full border border-black/12 bg-white px-4 py-2 text-sm font-semibold text-[#1c1917] transition hover:bg-[#f2ede4]"
          >
            <Printer className="h-4 w-4" />
            Print
          </button>
          <button
            type="button"
            onClick={onExportJson}
            disabled={exporting}
            className="inline-flex items-center gap-2 rounded-full bg-[#1e3a2f] px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#2c5243] disabled:opacity-60"
          >
            <Download className="h-4 w-4" />
            {exporting ? 'Exporting...' : 'Export JSON Backup'}
          </button>
        </div>
      </div>

      {/* Editorial Health Summary Strip */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="studio-card flex flex-col gap-6 p-6 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="flex items-center gap-5">
          <ComplianceRing upToDate={upToDateCount} total={totalPets} />
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#8c8479]">
              Vet Care Status ({thresholdMonths}-month window)
            </p>
            <h2 className="mt-1 font-serif-editorial text-2xl font-semibold text-[#1c1917]">
              {overdueCount === 0
                ? 'Everyone is caught up'
                : `${overdueCount} ${overdueCount === 1 ? 'pet needs' : 'pets need'} a checkup`}
            </h2>
            <p className="mt-1 text-sm text-[#6f6960]">
              {upToDateCount} of {totalPets} registered pets had a vet visit within the last {thresholdMonths} months.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-6 border-t border-black/6 pt-4 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-6">
          <div>
            <p className="font-serif-editorial text-3xl font-semibold text-[#1e3a2f] tabular-nums">
              {upcomingReport?.totalCount ?? 0}
            </p>
            <p className="text-xs text-[#767067]">Next {windowDays} days</p>
          </div>
          <div>
            <p className="font-serif-editorial text-3xl font-semibold text-[#c85a32] tabular-nums">
              {overdueCount}
            </p>
            <p className="text-xs text-[#767067]">Overdue vet</p>
          </div>
        </div>
      </motion.section>

      {/* Upcoming Report */}
      <section className="studio-card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/6 px-6 py-5">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#e8eff6] text-[#224563]">
              <CalendarClock className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-serif-editorial text-xl font-semibold text-[#1c1917]">
                Upcoming Appointments ({upcomingReport?.totalCount ?? 0})
              </h2>
              <p className="text-xs text-[#767067]">
                Scheduled visits in the next {windowDays} days
              </p>
            </div>
          </div>

          <div className="no-print inline-flex rounded-full bg-[#f1ece2] p-1">
            {[7, 14, 30].map((days) => {
              const active = windowDays === days;
              return (
                <button
                  key={days}
                  type="button"
                  onClick={() => onWindowDaysChange(days)}
                  className={`relative rounded-full px-3.5 py-1 text-xs font-semibold transition-colors ${
                    active ? 'text-white' : 'text-[#5b554d] hover:text-[#1c1917]'
                  }`}
                >
                  {active ? (
                    <motion.span
                      layoutId="windowDaysPill"
                      className="absolute inset-0 rounded-full bg-[#1e3a2f]"
                    />
                  ) : null}
                  <span className="relative z-10">{days} days</span>
                </button>
              );
            })}
          </div>
        </div>

        {loading && !upcomingReport ? (
          <div className="p-6 text-sm text-[#767067]">Loading report...</div>
        ) : !upcomingReport || upcomingReport.items.length === 0 ? (
          <div className="px-6 py-12 text-center text-sm text-[#767067]">
            No scheduled appointments in the next {windowDays} days.
          </div>
        ) : (
          <div className="divide-y divide-black/5">
            {upcomingReport.items.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onOpenPet(item.petId)}
                className="flex w-full flex-wrap items-center justify-between gap-3 px-6 py-4 text-left transition hover:bg-[#faf7f2]"
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <PetAvatar
                    petId={item.petId}
                    species={item.petSpecies}
                    name={item.petName}
                    size="sm"
                  />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-[#1c1917]">{item.petName}</span>
                      <span className="font-mono text-[11px] text-[#8a8378]">{item.petId}</span>
                      <AppointmentTypePill type={item.type} />
                    </div>
                    <p className="mt-0.5 truncate text-xs text-[#6e685f]">
                      {item.notes || 'No notes'}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs font-semibold text-[#c85a32]">
                    {formatRelativeDay(item.dateTime)}
                  </p>
                  <p className="text-xs text-[#767067] tabular-nums">
                    {formatDateTime(item.dateTime)}
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Overdue Vet Report */}
      <section className="studio-card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/6 px-6 py-5">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#f8ece5] text-[#c85a32]">
              <AlertTriangle className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-serif-editorial text-xl font-semibold text-[#1c1917]">
                Overdue for Vet Visit ({overdueReport?.totalCount ?? 0})
              </h2>
              <p className="text-xs text-[#767067]">
                No completed or past vet visit in the last {thresholdMonths} months
              </p>
            </div>
          </div>

          <div className="no-print inline-flex rounded-full bg-[#f1ece2] p-1">
            {[3, 6, 12].map((months) => {
              const active = thresholdMonths === months;
              return (
                <button
                  key={months}
                  type="button"
                  onClick={() => onThresholdMonthsChange(months)}
                  className={`relative rounded-full px-3.5 py-1 text-xs font-semibold transition-colors ${
                    active ? 'text-white' : 'text-[#5b554d] hover:text-[#1c1917]'
                  }`}
                >
                  {active ? (
                    <motion.span
                      layoutId="thresholdMonthsPill"
                      className="absolute inset-0 rounded-full bg-[#c85a32]"
                    />
                  ) : null}
                  <span className="relative z-10">{months} mos</span>
                </button>
              );
            })}
          </div>
        </div>

        {loading && !overdueReport ? (
          <div className="p-6 text-sm text-[#767067]">Loading report...</div>
        ) : !overdueReport || overdueReport.items.length === 0 ? (
          <div className="flex items-center justify-center gap-2.5 px-6 py-12 text-sm font-medium text-[#2f6f56]">
            <CheckCircle2 className="h-5 w-5" />
            All pets have had a vet visit in the last {thresholdMonths} months.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-black/6 bg-[#faf7f2] text-[11px] font-semibold uppercase tracking-wider text-[#767067]">
                <tr>
                  <th className="px-6 py-3">Pet</th>
                  <th className="px-4 py-3">Owner &amp; Contact</th>
                  <th className="px-4 py-3">Last Vet Visit</th>
                  <th className="px-4 py-3">Next Booked</th>
                  <th className="no-print px-6 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/5">
                {overdueReport.items.map((item) => (
                  <tr key={item.petId} className="transition hover:bg-[#fdf9f6]">
                    <td className="px-6 py-4">
                      <button
                        type="button"
                        onClick={() => onOpenPet(item.petId)}
                        className="flex items-center gap-3 text-left"
                      >
                        <PetAvatar
                          petId={item.petId}
                          species={item.species}
                          name={item.petName}
                          size="sm"
                          statusDot="overdue"
                        />
                        <div>
                          <p className="font-semibold text-[#1c1917] hover:text-[#c85a32]">
                            {item.petName}
                          </p>
                          <p className="text-[11px] text-[#767067]">
                            {item.petId} · {item.species}
                            {item.breed ? ` (${item.breed})` : ''}
                          </p>
                        </div>
                      </button>
                    </td>
                    <td className="px-4 py-4">
                      <p className="font-medium text-[#1c1917]">{item.ownerName}</p>
                      <p className="text-xs text-[#767067]">{item.contactInfo}</p>
                    </td>
                    <td className="px-4 py-4">
                      <p className="font-semibold text-[#b84420]">
                        {formatDaysOverdue(item.daysSinceLastVetVisit)}
                      </p>
                      {item.lastVetVisitDateTime ? (
                        <p className="text-xs text-[#767067] tabular-nums">
                          {formatDate(item.lastVetVisitDateTime)}
                        </p>
                      ) : null}
                    </td>
                    <td className="px-4 py-4 text-xs">
                      {item.nextScheduledVetVisitDateTime ? (
                        <span className="inline-flex rounded-full bg-[#e4f0ea] px-2.5 py-1 font-semibold text-[#1f5940] tabular-nums">
                          {formatDate(item.nextScheduledVetVisitDateTime)}
                        </span>
                      ) : (
                        <span className="text-[#9b948a]">Not scheduled</span>
                      )}
                    </td>
                    <td className="no-print px-6 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => onBookVetVisit(item.petId)}
                        className="rounded-full bg-[#f8ece5] px-3.5 py-1.5 text-xs font-semibold text-[#a94724] transition hover:bg-[#c85a32] hover:text-white"
                      >
                        Schedule Vet
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
