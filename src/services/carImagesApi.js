import { CAR_PHOTOS, BODY_FALLBACK_PHOTOS } from '../data/media';

const API_KEY = 'ci_758a86f195605a8da09c69098536decb96fac1240b367712fd295487';

export const getCarImageUrl = ({
  make,
  model,
  year = 2024,
  view = 'front34',
  color = '',
  width = 1200,
  format = 'webp',
}) => {
  let url = `https://carimagesapi.com/image?make=${encodeURIComponent(make)}&model=${encodeURIComponent(
    model
  )}&year=${year}&view=${view}&width=${width}&format=${format}&key=${API_KEY}`;
  if (color) {
    url += `&color=${encodeURIComponent(color.toLowerCase())}`;
  }
  return url;
};

export const EXTERIOR_ANGLES = [
  { id: 'front34', name: 'Right Front Three Quarter', view: 'front34' },
  { id: 'front', name: 'Front View', view: 'front' },
  { id: 'side', name: 'Side Profile', view: 'side' },
  { id: 'rear34', name: 'Right Rear Three Quarter', view: 'rear34' },
  { id: 'rear', name: 'Rear View', view: 'rear' },
  { id: 'rear34-r', name: 'Left Rear Three Quarter', view: 'rear34-r' },
  { id: 'side-r', name: 'Left Side Profile', view: 'side-r' },
  { id: 'front34-r', name: 'Left Front Three Quarter', view: 'front34-r' },
];

export const AVAILABLE_COLORS = [
  { name: 'Default Paint', slug: '', hex: '#64748b' },
  { name: 'Pearl White', slug: 'white', hex: '#FFFFFF' },
  { name: 'Midnight Black', slug: 'black', hex: '#18181B' },
  { name: 'Titan Silver', slug: 'silver', hex: '#D4D4D8' },
  { name: 'Dark Grey', slug: 'grey', hex: '#52525B' },
  { name: 'Deep Blue', slug: 'blue', hex: '#1E3A8A' },
  { name: 'Imperial Red', slug: 'red', hex: '#991B1B' },
];

const MAKE_MAP = {
  'maruti-suzuki': 'Suzuki',
  hyundai: 'Hyundai',
  tata: 'Tata',
  mahindra: 'Mahindra',
  toyota: 'Toyota',
  kia: 'Kia',
  honda: 'Honda',
  mg: 'MG',
  skoda: 'Skoda',
  volkswagen: 'Volkswagen',
  renault: 'Renault',
  byd: 'BYD',
  voltra: 'Hyundai',
};

const MODEL_MAP = {
  'grand-vitara': 'Grand Vitara',
  'e-vitara': 'e Vitara',
  'wagon-r': 'Wagon R',
  'alto-k10': 'Alto',
  's-presso': 'S-Presso',
  'nexon-ev': 'Nexon',
  'scorpio-n': 'Scorpio',
  xuv3xo: 'XUV 3XO',
  be6: 'BE 6',
  hycross: 'Innova Hycross',
  windsor: 'Windsor',
  'voltra-x7': 'Ioniq 5',
};

export function resolveCarApiQuery(model) {
  if (!model) return { make: 'Hyundai', model: 'Creta', year: 2024 };
  const make = MAKE_MAP[model.brand] || model.brandName || 'Hyundai';
  const modelName = MODEL_MAP[model.id] || model.name;
  return { make, model: modelName, year: 2024 };
}

export function getFallbackCarImage(model) {
  if (!model) return '/assets/cars/creta.jpg';
  const photo = CAR_PHOTOS[model.id];
  const bodyFallback = BODY_FALLBACK_PHOTOS[model.body] || BODY_FALLBACK_PHOTOS.suv;
  return photo?.cut || photo?.src || bodyFallback.cut || bodyFallback.src;
}

export function getModel360Frames(model, colorSlug = '', width = 1200) {
  const query = resolveCarApiQuery(model);
  const fallbackSrc = getFallbackCarImage(model);
  return EXTERIOR_ANGLES.map((angle) => ({
    ...angle,
    src: getCarImageUrl({
      make: query.make,
      model: query.model,
      year: query.year,
      view: angle.view,
      color: colorSlug,
      width,
    }),
    fallbackSrc,
  }));
}
