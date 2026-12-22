import { getSpeciesStyle } from '../utils/format';

interface PetBadgeProps {
  species: string;
  size?: 'sm' | 'md' | 'lg';
}

export function PetBadge({ species, size = 'md' }: PetBadgeProps) {
  const style = getSpeciesStyle(species);
  const dims =
    size === 'sm'
      ? 'h-8 w-8 text-base rounded-lg'
      : size === 'lg'
        ? 'h-14 w-14 text-2xl rounded-2xl'
        : 'h-11 w-11 text-xl rounded-xl';

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center border ${style.bg} ${style.text} ${style.ring} ${dims}`}
      aria-hidden="true"
      title={species}
    >
      {style.emoji}
    </span>
  );
}
