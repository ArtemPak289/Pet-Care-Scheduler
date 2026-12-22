import { getPetPhotoUrl } from '../utils/petPhotos';

interface PetAvatarProps {
  petId: string;
  species: string;
  name?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  statusDot?: 'overdue' | 'healthy' | null;
  className?: string;
}

export function PetAvatar({
  petId,
  species,
  name,
  size = 'md',
  statusDot = null,
  className = '',
}: PetAvatarProps) {
  const src = getPetPhotoUrl(petId, species);
  const dims =
    size === 'xs'
      ? 'h-8 w-8'
      : size === 'sm'
        ? 'h-10 w-10'
        : size === 'lg'
          ? 'h-16 w-16'
          : 'h-12 w-12';

  const dotDims = size === 'lg' ? 'h-4 w-4 border-[3px]' : 'h-3 w-3 border-2';

  return (
    <span className={`relative inline-flex shrink-0 ${dims} ${className}`}>
      <img
        src={src}
        alt={name ? `${name} the ${species}` : species}
        loading="lazy"
        className="h-full w-full rounded-full object-cover object-top ring-1 ring-black/10"
      />
      {statusDot ? (
        <span
          title={statusDot === 'overdue' ? 'Overdue for vet visit' : 'Vet care up to date'}
          className={`absolute -right-0.5 -bottom-0.5 rounded-full border-white ${dotDims} ${
            statusDot === 'overdue' ? 'bg-[#c85a32]' : 'bg-[#2f6f56]'
          }`}
        />
      ) : null}
    </span>
  );
}
