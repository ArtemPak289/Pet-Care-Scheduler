import {
  CalendarClock,
  FileBarChart2,
  LayoutDashboard,
  PawPrint,
  Plus,
  ExternalLink,
  X,
} from 'lucide-react';
import type { NavSection } from '../types';

interface SidebarProps {
  active: NavSection;
  overdueCount: number;
  mobileOpen: boolean;
  onSelect: (section: NavSection) => void;
  onCloseMobile: () => void;
  onRegisterPet: () => void;
  onScheduleAppointment: () => void;
}

const NAV_ITEMS: { id: NavSection; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'pets', label: 'Pets', icon: PawPrint },
  { id: 'appointments', label: 'Appointments', icon: CalendarClock },
  { id: 'reports', label: 'Reports', icon: FileBarChart2 },
];

export function Sidebar({
  active,
  overdueCount,
  mobileOpen,
  onSelect,
  onCloseMobile,
  onRegisterPet,
  onScheduleAppointment,
}: SidebarProps) {
  const content = (
    <div className="flex h-full flex-col bg-pine-900 text-[#e9f0ee]">
      <div className="flex items-center justify-between px-5 py-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-600 text-white shadow-inner">
            <PawPrint className="h-5 w-5" />
          </div>
          <div>
            <p className="font-display text-base font-extrabold leading-tight tracking-tight text-white">
              Paws &amp; Whiskers
            </p>
            <p className="text-[11px] font-medium text-[#9cb5af]">PetCare Scheduler</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation"
          className="rounded-lg p-1.5 text-[#9cb5af] hover:bg-pine-800 hover:text-white lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="space-y-2 px-4 pb-5">
        <button
          type="button"
          onClick={() => {
            onRegisterPet();
            onCloseMobile();
          }}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 px-3.5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700"
        >
          <Plus className="h-4 w-4" />
          Register Pet
        </button>
        <button
          type="button"
          onClick={() => {
            onScheduleAppointment();
            onCloseMobile();
          }}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-pine-700 bg-pine-800/70 px-3.5 py-2 text-sm font-medium text-[#e9f0ee] transition hover:bg-pine-700"
        >
          <CalendarClock className="h-4 w-4 text-teal-300" />
          Schedule Visit
        </button>
      </div>

      <nav className="flex-1 space-y-1 px-3" aria-label="Main navigation">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = active === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => {
                onSelect(id);
                onCloseMobile();
              }}
              aria-current={isActive ? 'page' : undefined}
              className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                isActive
                  ? 'bg-white/12 text-white shadow-sm'
                  : 'text-[#b7cbc6] hover:bg-white/6 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon className={`h-4 w-4 ${isActive ? 'text-teal-300' : 'text-[#8ea8a2]'}`} />
                {label}
              </span>
              {id === 'reports' && overdueCount > 0 ? (
                <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-coral-500 px-1.5 py-0.5 text-[11px] font-bold text-white">
                  {overdueCount}
                </span>
              ) : null}
            </button>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-4">
        <a
          href="http://localhost:8080/swagger-ui.html"
          target="_blank"
          rel="noreferrer"
          className="flex items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium text-[#9cb5af] transition hover:bg-white/6 hover:text-white"
        >
          <span>REST API Docs (Swagger)</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
        <p className="mt-2 px-2.5 text-[11px] text-[#77918b]">Spring Boot 3.4 · React 19</p>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64">{content}</aside>
      {mobileOpen ? (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div className="fixed inset-0 bg-pine-950/60" onClick={onCloseMobile} />
          <aside className="relative z-10 h-full w-72 max-w-[85vw] shadow-2xl">{content}</aside>
        </div>
      ) : null}
    </>
  );
}
