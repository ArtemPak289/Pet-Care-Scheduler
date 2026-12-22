import { motion } from 'framer-motion';
import {
  AlertTriangle,
  CalendarClock,
  LayoutGrid,
  List,
  Plus,
  Search,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import type { PetSummary } from '../types';
import { formatDate, formatRelativeDay } from '../utils/format';
import { getPetPhotoUrl } from '../utils/petPhotos';
import { PetAvatar } from '../components/PetAvatar';

interface PetsPageProps {
  pets: PetSummary[];
  allSpecies: string[];
  search: string;
  speciesFilter: string;
  loading: boolean;
  onSearchChange: (value: string) => void;
  onSpeciesFilterChange: (value: string) => void;
  onOpenPet: (petId: string) => void;
  onRegisterPet: () => void;
}

export function PetsPage({
  pets,
  allSpecies,
  search,
  speciesFilter,
  loading,
  onSearchChange,
  onSpeciesFilterChange,
  onOpenPet,
  onRegisterPet,
}: PetsPageProps) {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const filterOptions = useMemo(() => ['all', ...allSpecies], [allSpecies]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#c85a32]">
            Directory
          </p>
          <h1 className="mt-1 font-serif-editorial text-4xl font-semibold tracking-tight text-[#1c1917]">
            Registered Pets
          </h1>
          <p className="mt-1 text-sm text-[#6f6960]">
            Select any companion to explore their profile, notes, and visit timeline.
          </p>
        </div>

        <button
          type="button"
          onClick={onRegisterPet}
          className="inline-flex items-center gap-2 rounded-full bg-[#1e3a2f] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-[1px] hover:bg-[#2c5243]"
        >
          <Plus className="h-4 w-4" />
          Register Pet
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="studio-card-soft flex flex-col gap-3 p-3.5 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#8c8479]" />
          <input
            type="search"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by name, ID, breed, or owner..."
            className="input-editorial rounded-full pl-10"
            aria-label="Search pets"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1 rounded-full bg-[#f1ece2] p-1">
            {filterOptions.map((option) => {
              const active = speciesFilter.toLowerCase() === option.toLowerCase();
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => onSpeciesFilterChange(option)}
                  className={`relative rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                    active ? 'text-white' : 'text-[#5b554d] hover:text-[#1c1917]'
                  }`}
                >
                  {active ? (
                    <motion.span
                      layoutId="speciesFilterPill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-[#1e3a2f]"
                    />
                  ) : null}
                  <span className="relative z-10">
                    {option === 'all' ? 'All Species' : option}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="inline-flex rounded-full border border-black/10 bg-white p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Gallery view"
              className={`rounded-full p-2 transition ${
                viewMode === 'grid' ? 'bg-[#f1ece2] text-[#1c1917]' : 'text-[#8c8479] hover:text-[#1c1917]'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-label="List view"
              className={`rounded-full p-2 transition ${
                viewMode === 'list' ? 'bg-[#f1ece2] text-[#1c1917]' : 'text-[#8c8479] hover:text-[#1c1917]'
              }`}
            >
              <List className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 animate-pulse">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-80 rounded-[1.75rem] bg-[#ece4d6]" />
          ))}
        </div>
      ) : pets.length === 0 ? (
        <div className="studio-card flex flex-col items-center justify-center px-6 py-16 text-center">
          <h2 className="font-serif-editorial text-2xl font-semibold text-[#1c1917]">
            No matching pets found
          </h2>
          <p className="mt-1 max-w-sm text-sm text-[#767067]">
            {search || speciesFilter !== 'all'
              ? 'Try clearing your search or choosing another species filter.'
              : 'Get started by registering your first companion.'}
          </p>
          {!search && speciesFilter === 'all' ? (
            <button
              type="button"
              onClick={onRegisterPet}
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#1e3a2f] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#2c5243]"
            >
              <Plus className="h-4 w-4" />
              Register First Pet
            </button>
          ) : null}
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {pets.map((pet, idx) => (
            <motion.button
              key={pet.id}
              type="button"
              layout
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.4,
                delay: Math.min(idx * 0.045, 0.3),
                ease: [0.22, 1, 0.36, 1],
              }}
              whileHover={{ y: -5 }}
              onClick={() => onOpenPet(pet.id)}
              className="studio-card group flex flex-col overflow-hidden text-left transition-shadow hover:shadow-[0_24px_48px_-22px_rgba(28,25,23,0.28)]"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#efe8db]">
                <img
                  src={getPetPhotoUrl(pet.id, pet.species)}
                  alt={`${pet.name} the ${pet.species}`}
                  loading="lazy"
                  className="h-full w-full object-cover object-top transition duration-700 ease-out group-hover:scale-105"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/45 to-transparent" />

                <span className="absolute top-3.5 left-3.5 rounded-full bg-white/88 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#1c1917] shadow-sm backdrop-blur">
                  {pet.id}
                </span>

                {pet.overdueForVet ? (
                  <span className="absolute top-3.5 right-3.5 inline-flex items-center gap-1 rounded-full bg-[#c85a32] px-2.5 py-0.5 text-[11px] font-semibold text-white shadow-sm">
                    <AlertTriangle className="h-3 w-3" />
                    Vet due
                  </span>
                ) : (
                  <span className="absolute top-3.5 right-3.5 inline-flex items-center gap-1 rounded-full bg-[#1e3a2f]/88 px-2.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur">
                    Current
                  </span>
                )}

                <div className="absolute inset-x-4 bottom-3 flex items-end justify-between text-white">
                  <div>
                    <h2 className="font-serif-editorial text-2xl font-semibold leading-none tracking-tight drop-shadow-sm">
                      {pet.name}
                    </h2>
                    <p className="mt-1 text-xs font-medium text-white/90">
                      {pet.breed ? `${pet.breed} · ` : ''}
                      {pet.age} {pet.age === 1 ? 'yr' : 'yrs'}
                    </p>
                  </div>
                  <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-semibold backdrop-blur">
                    {pet.species}
                  </span>
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-between p-5">
                <div className="space-y-1 text-xs text-[#5d574f]">
                  <p className="truncate">
                    <span className="font-semibold text-[#1c1917]">{pet.ownerName}</span>
                    <span className="mx-1.5 text-[#c0b8ac]">·</span>
                    {pet.contactInfo}
                  </p>
                  <p className="text-[#857e74]">Joined {formatDate(pet.registrationDate)}</p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-black/6 pt-3 text-xs">
                  <span className="font-medium text-[#767067] tabular-nums">
                    {pet.appointmentCount} {pet.appointmentCount === 1 ? 'visit' : 'visits'}
                  </span>
                  {pet.nextAppointmentDateTime ? (
                    <span className="inline-flex items-center gap-1 font-semibold text-[#1e3a2f]">
                      <CalendarClock className="h-3.5 w-3.5 text-[#c85a32]" />
                      {formatRelativeDay(pet.nextAppointmentDateTime)}
                    </span>
                  ) : (
                    <span className="text-[#9b948a]">No upcoming visit</span>
                  )}
                </div>
              </div>
            </motion.button>
          ))}
        </div>
      ) : (
        <div className="studio-card overflow-hidden">
          <div className="divide-y divide-black/6">
            {pets.map((pet) => (
              <button
                key={pet.id}
                type="button"
                onClick={() => onOpenPet(pet.id)}
                className="flex w-full flex-wrap items-center justify-between gap-4 px-6 py-4 text-left transition hover:bg-[#faf7f2]"
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <PetAvatar
                    petId={pet.id}
                    species={pet.species}
                    name={pet.name}
                    size="md"
                    statusDot={pet.overdueForVet ? 'overdue' : 'healthy'}
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-serif-editorial text-lg font-semibold text-[#1c1917]">
                        {pet.name}
                      </span>
                      <span className="rounded bg-[#f2ede4] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#5b554d]">
                        {pet.id}
                      </span>
                    </div>
                    <p className="truncate text-xs text-[#6e685f]">
                      {pet.species}
                      {pet.breed ? ` · ${pet.breed}` : ''} · {pet.age} yrs · {pet.ownerName}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4 text-xs">
                  {pet.overdueForVet ? (
                    <span className="rounded-full bg-[#f8ece5] px-2.5 py-1 font-semibold text-[#a94724]">
                      Vet overdue
                    </span>
                  ) : (
                    <span className="rounded-full bg-[#e4f0ea] px-2.5 py-1 font-semibold text-[#1f5940]">
                      Current
                    </span>
                  )}
                  <span className="min-w-[84px] text-right font-medium text-[#5c564e]">
                    {pet.nextAppointmentDateTime
                      ? formatRelativeDay(pet.nextAppointmentDateTime)
                      : '—'}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
