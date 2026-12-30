import { motion } from 'framer-motion';
import { CalendarPlus, ExternalLink, PawPrint, Plus, Search } from 'lucide-react';
import type { NavSection } from '../types';

interface TopNavProps {
  active: NavSection;
  overdueCount: number;
  onSelect: (section: NavSection) => void;
  onOpenCommand: () => void;
  onRegisterPet: () => void;
  onScheduleAppointment: () => void;
}

const NAV_ITEMS: { id: NavSection; label: string }[] = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'pets', label: 'Pets' },
  { id: 'appointments', label: 'Appointments' },
  { id: 'reports', label: 'Reports' },
];

export function TopNav({
  active,
  overdueCount,
  onSelect,
  onOpenCommand,
  onRegisterPet,
  onScheduleAppointment,
}: TopNavProps) {
  return (
    <header className="no-print sticky top-0 z-30 border-b border-black/6 bg-[#fbf9f5]/85 backdrop-blur-xl">
      <div className="care-nav mx-auto flex max-w-[1320px] items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => onSelect('dashboard')}
          className="group flex shrink-0 items-center gap-2.5 text-left"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-[#1e3a2f] text-[#f5efe6] shadow-sm transition duration-300 group-hover:rotate-[-6deg] group-hover:scale-105">
            <PawPrint className="h-[18px] w-[18px]" />
          </span>
          <span className="block">
            <span className="block font-serif-editorial text-[17px] font-semibold leading-none tracking-tight text-[#1c1917]">
              Paws &amp; Whiskers
            </span>
            <span className="mt-0.5 block text-[11px] font-medium tracking-wide text-[#767067]">
              Care Studio
            </span>
          </span>
        </button>

        <nav
          aria-label="Main navigation"
          className="flex items-center gap-0.5 rounded-full border border-black/8 bg-[#f1ece2]/85 p-1 shadow-[inset_0_1px_2px_rgba(28,25,23,0.04)]"
        >
          {NAV_ITEMS.map(({ id, label }) => {
            const isActive = active === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelect(id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors sm:px-4 sm:text-[13px] ${
                  isActive ? 'text-white' : 'text-[#5b554d] hover:text-[#1c1917]'
                }`}
              >
                {isActive ? (
                  <motion.span
                    layoutId="activeNavPill"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute inset-0 rounded-full bg-[#1e3a2f] shadow-sm"
                  />
                ) : null}
                <span className="relative z-10">{label}</span>
                {id === 'reports' && overdueCount > 0 ? (
                  <span
                    className={`relative z-10 inline-flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-bold tabular-nums ${
                      isActive ? 'bg-[#e37d57] text-white' : 'bg-[#c85a32] text-white'
                    }`}
                  >
                    {overdueCount}
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onOpenCommand}
            aria-label="Quick search"
            title="Quick search (⌘K)"
            className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-white/90 px-3 py-1.5 text-xs font-medium text-[#6f6960] transition hover:border-black/20 hover:text-[#1c1917] md:inline-flex"
          >
            <Search className="h-3.5 w-3.5" />
            <span className="hidden xl:inline">Search</span>
            <kbd className="hidden xl:inline rounded bg-[#f2ede4] px-1.5 py-0.5 font-sans text-[10px] font-semibold text-[#5b554d]">
              ⌘K
            </kbd>
          </button>

          <a
            href="/swagger-ui.html"
            target="_blank"
            rel="noreferrer"
            title="Open REST API Docs"
            aria-label="REST API docs"
            className="hidden h-9 w-9 items-center justify-center rounded-full border border-black/10 bg-white/90 text-[#666057] transition hover:border-black/20 hover:text-[#1c1917] xl:inline-flex"
          >
            <ExternalLink className="h-4 w-4" />
          </a>

          <button
            type="button"
            aria-label="Add pet" onClick={onRegisterPet}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-black/12 bg-white px-3 text-xs font-semibold text-[#1c1917] transition hover:bg-[#f2ede4] sm:px-3.5"
          >
            <Plus className="h-3.5 w-3.5" />
            <span className="hidden sm:max-lg:inline xl:inline">Add Pet</span>
          </button>

          <button
            type="button"
            aria-label="Book visit" onClick={onScheduleAppointment}
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#c85a32] px-3.5 text-xs font-semibold text-white shadow-[0_6px_16px_-6px_rgba(200,90,50,0.65)] transition hover:-translate-y-[1px] hover:bg-[#a94724] sm:px-4"
          >
            <CalendarPlus className="h-3.5 w-3.5" />
            <span className="hidden sm:max-lg:inline xl:inline">Book Visit</span>
          </button>
        </div>
      </div>
    </header>
  );
}
