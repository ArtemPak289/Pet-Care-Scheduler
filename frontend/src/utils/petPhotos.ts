export interface PortraitPreset {
  key: string;
  label: string;
  src: string;
  speciesHint: string;
  tint: string;
}

export const PORTRAIT_PRESETS: PortraitPreset[] = [
  { key: 'bella', label: 'Golden', src: '/images/pet-bella.jpg', speciesHint: 'Dog', tint: '#F2E6D6' },
  { key: 'atlas', label: 'Aussie', src: '/images/pet-atlas.jpg', speciesHint: 'Dog', tint: '#DFE3E6' },
  { key: 'milo', label: 'Shorthair', src: '/images/pet-milo.jpg', speciesHint: 'Cat', tint: '#E0E7E1' },
  { key: 'luna', label: 'Siamese', src: '/images/pet-luna.jpg', speciesHint: 'Cat', tint: '#EAE2D7' },
  { key: 'clover', label: 'Lop Bunny', src: '/images/pet-clover.jpg', speciesHint: 'Rabbit', tint: '#F3E6E1' },
  { key: 'kiwi', label: 'Cockatiel', src: '/images/pet-kiwi.jpg', speciesHint: 'Bird', tint: '#F3EFE2' },
  { key: 'default', label: 'Studio', src: '/images/pet-default.jpg', speciesHint: 'Other', tint: '#F3EDE2' },
];

const SEEDED_PHOTO_BY_ID: Record<string, string> = {
  'PET-001': '/images/pet-bella.jpg',
  'PET-002': '/images/pet-milo.jpg',
  'PET-003': '/images/pet-clover.jpg',
  'PET-004': '/images/pet-atlas.jpg',
  'PET-005': '/images/pet-luna.jpg',
  'PET-006': '/images/pet-kiwi.jpg',
};

const CUSTOM_PORTRAIT_STORAGE_KEY = 'petcare.customPortraits.v1';

function readCustomPortraitMap(): Record<string, string> {
  try {
    const raw = window.localStorage.getItem(CUSTOM_PORTRAIT_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, string>) : {};
  } catch {
    return {};
  }
}

export function savePetPortraitKey(petId: string, presetKey: string): void {
  try {
    const map = readCustomPortraitMap();
    map[petId] = presetKey;
    window.localStorage.setItem(CUSTOM_PORTRAIT_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage errors in restricted environments
  }
}

export function getPetPortraitKey(petId: string, species: string): string {
  const custom = readCustomPortraitMap()[petId];
  if (custom && PORTRAIT_PRESETS.some((p) => p.key === custom)) {
    return custom;
  }

  const seededKeyMap: Record<string, string> = {
    'PET-001': 'bella',
    'PET-002': 'milo',
    'PET-003': 'clover',
    'PET-004': 'atlas',
    'PET-005': 'luna',
    'PET-006': 'kiwi',
  };
  if (seededKeyMap[petId]) return seededKeyMap[petId];

  const hash = Array.from(petId).reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const key = species.trim().toLowerCase();
  if (key === 'dog') return hash % 2 === 0 ? 'bella' : 'atlas';
  if (key === 'cat') return hash % 2 === 0 ? 'milo' : 'luna';
  if (key === 'rabbit') return 'clover';
  if (key === 'bird') return 'kiwi';
  return 'default';
}

export function getPetPhotoUrl(petId: string, species: string): string {
  const customKey = readCustomPortraitMap()[petId];
  if (customKey) {
    const preset = PORTRAIT_PRESETS.find((p) => p.key === customKey);
    if (preset) return preset.src;
  }

  if (SEEDED_PHOTO_BY_ID[petId]) {
    return SEEDED_PHOTO_BY_ID[petId];
  }

  const hash = Array.from(petId).reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const key = species.trim().toLowerCase();
  if (key === 'dog') return hash % 2 === 0 ? '/images/pet-bella.jpg' : '/images/pet-atlas.jpg';
  if (key === 'cat') return hash % 2 === 0 ? '/images/pet-milo.jpg' : '/images/pet-luna.jpg';
  if (key === 'rabbit') return '/images/pet-clover.jpg';
  if (key === 'bird') return '/images/pet-kiwi.jpg';
  return '/images/pet-default.jpg';
}
