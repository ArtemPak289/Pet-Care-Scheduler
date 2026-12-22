import { AlertTriangle, CalendarClock, CheckCircle2, Download, Printer } from 'lucide-react';
import type { OverdueVetReport, UpcomingReport } from '../types';
import { formatDate, formatDateTime, formatDaysOverdue, formatRelativeDay } from '../utils/format';
import { PetBadge } from '../components/PetBadge';
import { AppointmentTypePill } from '../components/StatusPill';

interface ReportsPageProps {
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
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">Insights &amp; Backup</p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#132c29] sm:text-3xl">
            Care Reports
          </h1>
          <p className="mt-1 text-sm text-[#5c6d6a]">
            Review upcoming appointments, identify pets overdue for vet visits, or export a full JSON backup.
          </p>
        </div>
        <div className="no-print flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#d5d1c3] bg-white px-4 py-2 text-sm font-semibold text-[#1f322f] transition hover:bg-[#f3f2ec]"
          >
            <Printer className="h-4 w-4" />
            Print Report
          </button>
          <button
            type="button"
            onClick={onExportJson}
            disabled={exporting}
            className="inline-flex items-center gap-1.5 rounded-xl bg-pine-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-pine-800 disabled:opacity-60"
          >
            <Download className="h-4 w-4" />
            {exporting ? 'Exporting...' : 'Export JSON Backup'}
          </button>
        </div>
      </div>

      <section className="card-surface overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#efede5] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
              <CalendarClock className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#132c29]">
                Upcoming Appointments ({upcomingReport?.totalCount ?? 0})
              </h2>
              <p className="text-xs text-[#637471]">
                Scheduled appointments in the next {windowDays} days
              </p>
            </div>
          </div>
          <div className="no-print inline-flex rounded-lg bg-[#f3f2ec] p-1">
            {[7, 14, 30].map((days) => (
              <button
                key={days}
                type="button"
                onClick={() => onWindowDaysChange(days)}
                className={`rounded-md px-3 py-1 text-xs font-semibold transition ${
                  windowDays === days
                    ? 'bg-white text-[#132c29] shadow-sm'
                    : 'text-[#5b6c69] hover:text-[#132c29]'
                }`}
              >
                {days} days
              </button>
            ))}
          </div>
        </div>

        {loading && !upcomingReport ? (
          <div className="p-6 text-sm text-[#61726f]">Loading report...</div>
        ) : !upcomingReport || upcomingReport.items.length === 0 ? (
          <div className="px-6 py-10 text-center text-sm text-[#61726f]">
            No scheduled appointments in the next {windowDays} days.
          </div>
        ) : (
          <div className="divide-y divide-[#f1efe8]">
            {upcomingReport.items.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onOpenPet(item.petId)}
                className="flex w-full flex-wrap items-center justify-between gap-3 px-5 py-3.5 text-left transition hover:bg-[#faf9f5]"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <PetBadge species={item.petSpecies} size="sm" />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-[#132c29]">{item.petName}</span>
                      <span className="font-mono text-[11px] text-[#6d7e7a]">{item.petId}</span>
                      <AppointmentTypePill type={item.type} />
                    </div>
                    <p className="mt-0.5 truncate text-xs text-[#5d6e6b]">{item.notes || 'No notes'}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs font-bold text-teal-800">{formatRelativeDay(item.dateTime)}</p>
                  <p className="text-xs text-[#647572]">{formatDateTime(item.dateTime)}</p>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>

      <section className="card-surface overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#efede5] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#132c29]">
                Pets Overdue for Vet Visit ({overdueReport?.totalCount ?? 0})
              </h2>
              <p className="text-xs text-[#637471]">
                No completed or past vet visit in the last {thresholdMonths} months
              </p>
            </div>
          </div>
          <div className="no-print inline-flex rounded-lg bg-[#f3f2ec] p-1">
            {[3, 6, 12].map((months) => (
              <button
                key={months}
                type="button"
                onClick={() => onThresholdMonthsChange(months)}
                className={`rounded-md px-3 py-1 text-xs font-semibold transition ${
                  thresholdMonths === months
                    ? 'bg-white text-[#132c29] shadow-sm'
                    : 'text-[#5b6c69] hover:text-[#132c29]'
                }`}
              >
                {months} mos
              </button>
            ))}
          </div>
        </div>

        {loading && !overdueReport ? (
          <div className="p-6 text-sm text-[#61726f]">Loading report...</div>
        ) : !overdueReport || overdueReport.items.length === 0 ? (
          <div className="flex items-center justify-center gap-2 px-6 py-10 text-sm font-medium text-emerald-800">
            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
            All pets have had a vet visit in the last {thresholdMonths} months.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#eceae1] bg-[#faf9f5] text-xs font-semibold uppercase tracking-wider text-[#627370]">
                <tr>
                  <th className="px-5 py-3">Pet</th>
                  <th className="px-4 py-3">Owner &amp; Contact</th>
                  <th className="px-4 py-3">Last Vet Visit</th>
                  <th className="px-4 py-3">Next Booked Vet Visit</th>
                  <th className="no-print px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f1efe8]">
                {overdueReport.items.map((item) => (
                  <tr key={item.petId} className="hover:bg-[#faf9f5]">
                    <td className="px-5 py-3.5">
                      <button
                        type="button"
                        onClick={() => onOpenPet(item.petId)}
                        className="flex items-center gap-2.5 text-left"
                      >
                        <PetBadge species={item.species} size="sm" />
                        <div>
                          <p className="font-semibold text-[#132c29] hover:text-teal-700">{item.petName}</p>
                          <p className="text-[11px] text-[#6a7a77]">
                            {item.petId} · {item.species}
                            {item.breed ? ` (${item.breed})` : ''}
                          </p>
                        </div>
                      </button>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-[#172624]">{item.ownerName}</p>
                      <p className="text-xs text-[#647572]">{item.contactInfo}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-amber-800">
                        {formatDaysOverdue(item.daysSinceLastVetVisit)}
                      </p>
                      {item.lastVetVisitDateTime ? (
                        <p className="text-xs text-[#647572]">{formatDate(item.lastVetVisitDateTime)}</p>
                      ) : null}
                    </td>
                    <td className="px-4 py-3.5 text-xs">
                      {item.nextScheduledVetVisitDateTime ? (
                        <span className="inline-flex rounded-full border border-teal-200 bg-teal-50 px-2.5 py-0.5 font-semibold text-teal-800">
                          {formatDate(item.nextScheduledVetVisitDateTime)}
                        </span>
                      ) : (
                        <span className="text-[#8a9794]">Not scheduled</span>
                      )}
                    </td>
                    <td className="no-print px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => onBookVetVisit(item.petId)}
                        className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900 transition hover:bg-amber-100"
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
