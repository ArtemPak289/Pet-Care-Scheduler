import { AlertTriangle, CalendarClock, PawPrint, Plus, Search } from 'lucide-react';
import { useMemo } from 'react';
import type { PetSummary } from '../types';
import { formatDate, formatRelativeDay } from '../utils/format';
import { PetBadge } from '../components/PetBadge';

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
  const filterOptions = useMemo(() => ['all', ...allSpecies], [allSpecies]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">Directory</p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#132c29] sm:text-3xl">
            Registered Pets
          </h1>
          <p className="mt-1 text-sm text-[#5c6d6a]">
            Click any pet card to view full details, edit info, or manage appointment history.
          </p>
        </div>
        <button
          type="button"
          onClick={onRegisterPet}
          className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700"
        >
          <Plus className="h-4 w-4" />
          Register Pet
        </button>
      </div>

      <div className="card-surface flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#788885]" />
          <input
            type="search"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by ID, pet name, breed, or owner..."
            className="input-field pl-9"
            aria-label="Search pets"
          />
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {filterOptions.map((option) => {
            const active = speciesFilter.toLowerCase() === option.toLowerCase();
            return (
              <button
                key={option}
                type="button"
                onClick={() => onSpeciesFilterChange(option)}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'bg-pine-900 text-white'
                    : 'bg-[#f3f2ec] text-[#4b5c59] hover:bg-[#e6e3d8]'
                }`}
              >
                {option === 'all' ? 'All Species' : option}
              </button>
            );
          })}
        </div>
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 animate-pulse">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-44 rounded-2xl bg-[#eceae1]" />
          ))}
        </div>
      ) : pets.length === 0 ? (
        <div className="card-surface flex flex-col items-center justify-center px-6 py-16 text-center">
          <PawPrint className="h-10 w-10 text-[#9cb0ab]" />
          <h2 className="mt-3 text-base font-bold text-[#1f322f]">No matching pets found</h2>
          <p className="mt-1 max-w-sm text-sm text-[#61726f]">
            {search || speciesFilter !== 'all'
              ? 'Try clearing your search or species filter.'
              : 'Get started by registering your first pet profile.'}
          </p>
          {!search && speciesFilter === 'all' ? (
            <button
              type="button"
              onClick={onRegisterPet}
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-700"
            >
              <Plus className="h-4 w-4" />
              Register First Pet
            </button>
          ) : null}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {pets.map((pet) => (
            <button
              key={pet.id}
              type="button"
              onClick={() => onOpenPet(pet.id)}
              className="card-surface group flex flex-col p-5 text-left transition hover:-translate-y-0.5 hover:border-teal-500/50 hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <PetBadge species={pet.species} />
                  <div className="min-w-0">
                    <h2 className="truncate text-lg font-bold text-[#132c29] group-hover:text-teal-700">
                      {pet.name}
                    </h2>
                    <p className="truncate text-xs text-[#61726f]">
                      {pet.species}
                      {pet.breed ? ` · ${pet.breed}` : ''} · {pet.age} {pet.age === 1 ? 'yr' : 'yrs'}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 rounded-md bg-[#f3f2ec] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#4c5e5a]">
                  {pet.id}
                </span>
              </div>

              <div className="mt-4 space-y-1 text-xs text-[#51625f]">
                <p className="truncate">
                  <span className="font-semibold text-[#2d3e3b]">Owner:</span> {pet.ownerName}
                </p>
                <p className="truncate">
                  <span className="font-semibold text-[#2d3e3b]">Contact:</span> {pet.contactInfo}
                </p>
                <p>
                  <span className="font-semibold text-[#2d3e3b]">Registered:</span>{' '}
                  {formatDate(pet.registrationDate)}
                </p>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#f1efe8] pt-3">
                {pet.overdueForVet ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                    <AlertTriangle className="h-3 w-3" />
                    Vet overdue
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                    Vet up to date
                  </span>
                )}

                {pet.nextAppointmentDateTime ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-teal-700">
                    <CalendarClock className="h-3.5 w-3.5" />
                    {formatRelativeDay(pet.nextAppointmentDateTime)}
                  </span>
                ) : (
                  <span className="text-[11px] text-[#7a8a86]">
                    {pet.appointmentCount} {pet.appointmentCount === 1 ? 'visit' : 'visits'}
                  </span>
                )}
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
