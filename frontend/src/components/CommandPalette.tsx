import { AnimatePresence, motion } from 'framer-motion';
import { CalendarPlus, FileBarChart2, LayoutDashboard, PawPrint, Plus, Search, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { NavSection, PetSummary } from '../types';
import { PetAvatar } from './PetAvatar';

interface CommandPaletteProps {
  open: boolean;
  pets: PetSummary[];
  onClose: () => void;
  onNavigate: (section: NavSection) => void;
  onOpenPet: (petId: string) => void;
  onRegisterPet: () => void;
  onScheduleAppointment: (petId?: string) => void;
}

export function CommandPalette({
  open,
  pets,
  onClose,
  onNavigate,
  onOpenPet,
  onRegisterPet,
  onScheduleAppointment,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    const t = window.setTimeout(() => inputRef.current?.focus(), 40);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  const matchingPets = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return pets.slice(0, 5);
    return pets
      .filter((pet) =>
        [pet.name, pet.id, pet.species, pet.breed ?? '', pet.ownerName]
          .join(' ')
          .toLowerCase()
          .includes(q),
      )
      .slice(0, 6);
  }, [pets, query]);

  const actions = [
    {
      label: 'Register a new pet',
      icon: Plus,
      run: () => onRegisterPet(),
    },
    {
      label: 'Schedule an appointment',
      icon: CalendarPlus,
      run: () => onScheduleAppointment(),
    },
    {
      label: 'Go to Dashboard',
      icon: LayoutDashboard,
      run: () => onNavigate('dashboard'),
    },
    {
      label: 'Browse Pets Gallery',
      icon: PawPrint,
      run: () => onNavigate('pets'),
    },
    {
      label: 'Open Care Reports',
      icon: FileBarChart2,
      run: () => onNavigate('reports'),
    },
  ].filter((item) => !query.trim() || item.label.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
          className="fixed inset-0 z-[60] flex items-start justify-center bg-[#1c1917]/40 px-4 pt-[12vh] backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Quick search"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -8 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            className="w-full max-w-lg overflow-hidden rounded-[1.5rem] border border-black/10 bg-[#fdfcfa] shadow-[0_30px_80px_-20px_rgba(28,25,23,0.4)]"
          >
            <div className="flex items-center gap-3 border-b border-black/6 px-4 py-3.5">
              <Search className="h-4 w-4 text-[#767067]" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Jump to a pet, owner, or quick action..."
                className="flex-1 bg-transparent text-sm text-[#1c1917] placeholder:text-[#9c958b] focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close quick search"
                className="rounded-full p-1 text-[#767067] hover:bg-[#f2ede4]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-[58vh] overflow-y-auto p-2.5">
              {matchingPets.length > 0 ? (
                <div className="mb-2">
                  <p className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#8a8378]">
                    Companions
                  </p>
                  <div className="space-y-0.5">
                    {matchingPets.map((pet) => (
                      <button
                        key={pet.id}
                        type="button"
                        onClick={() => {
                          onOpenPet(pet.id);
                          onClose();
                        }}
                        className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition hover:bg-[#f2ede4]"
                      >
                        <PetAvatar
                          petId={pet.id}
                          species={pet.species}
                          name={pet.name}
                          size="xs"
                          statusDot={pet.overdueForVet ? 'overdue' : 'healthy'}
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-[#1c1917]">{pet.name}</p>
                          <p className="truncate text-xs text-[#767067]">
                            {pet.species}
                            {pet.breed ? ` · ${pet.breed}` : ''} · {pet.ownerName}
                          </p>
                        </div>
                        <span className="font-mono text-[11px] text-[#8a8378]">{pet.id}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}

              {actions.length > 0 ? (
                <div>
                  <p className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#8a8378]">
                    Quick Actions
                  </p>
                  <div className="space-y-0.5">
                    {actions.map(({ label, icon: Icon, run }) => (
                      <button
                        key={label}
                        type="button"
                        onClick={() => {
                          run();
                          onClose();
                        }}
                        className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-[#1c1917] transition hover:bg-[#f2ede4]"
                      >
                        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#ece4d6] text-[#1e3a2f]">
                          <Icon className="h-3.5 w-3.5" />
                        </span>
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}

              {matchingPets.length === 0 && actions.length === 0 ? (
                <p className="py-10 text-center text-sm text-[#767067]">
                  Nothing matches &ldquo;{query}&rdquo;.
                </p>
              ) : null}
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
