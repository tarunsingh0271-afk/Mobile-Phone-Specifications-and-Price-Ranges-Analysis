export type PriceBracketId =
  | 'under-10k'
  | '10k-20k'
  | '20k-30k'
  | '30k-50k'
  | '50k-75k'
  | 'above-75k';

export interface PriceBracketMeta {
  id: PriceBracketId;
  label: string;
  shortLabel: string;
  min: number;
  max: number | null;
}

export const PRICE_BRACKETS: PriceBracketMeta[] = [
  { id: 'under-10k', label: 'Under ₹10,000', shortLabel: '< ₹10K', min: 0, max: 9999 },
  { id: '10k-20k', label: '₹10,000 – ₹20,000', shortLabel: '₹10K–20K', min: 10000, max: 20000 },
  { id: '20k-30k', label: '₹20,000 – ₹30,000', shortLabel: '₹20K–30K', min: 20001, max: 30000 },
  { id: '30k-50k', label: '₹30,000 – ₹50,000', shortLabel: '₹30K–50K', min: 30001, max: 50000 },
  { id: '50k-75k', label: '₹50,000 – ₹75,000', shortLabel: '₹50K–75K', min: 50001, max: 75000 },
  { id: 'above-75k', label: 'Above ₹75,000', shortLabel: '> ₹75K', min: 75001, max: null },
];

export type ProcessorTier = 'Flagship' | 'Upper Midrange' | 'Midrange' | 'Entry';

export type CameraLayout =
  | 'triple-bar'
  | 'tri-island'
  | 'circular-pro'
  | 'dual-vertical'
  | 'dual-pill';

export interface Smartphone {
  id: string;
  name: string;
  brand: string;
  model: string;
  priceInr: number;
  ramGb: number;
  storageGb: number;
  processor: string;
  processorTier: ProcessorTier;
  processorScore: number;
  batteryMah: number;
  displaySizeInches: number;
  displayType: string;
  cameraSpecs: string;
  cameraMp: number;
  os: string;
  supports5g: boolean;
  releaseYear: number;
  featured: boolean;
  photoUrl: string | null;
  cameraLayout: CameraLayout;
  finishHex: string;
  accentHex: string;
  description: string;
}

export type SortOption =
  | 'price-asc'
  | 'price-desc'
  | 'latest'
  | 'ram-desc'
  | 'battery-desc';

export interface FilterCriteria {
  query: string;
  brand: string;
  priceBracket: PriceBracketId | 'all';
  minRam: number;
  minStorage: number;
  processorTier: ProcessorTier | 'all';
  minBattery: number;
  minCameraMp: number;
  network5g: 'all' | '5g' | '4g';
  favoritesOnly: boolean;
  favoriteIds?: string[];
}

export interface BracketAnalysis {
  id: PriceBracketId;
  label: string;
  shortLabel: string;
  count: number;
  sharePercent: number;
  avgPrice: number;
  minPrice: number;
  maxPrice: number;
}

export interface BrandAnalysis {
  brand: string;
  count: number;
  avgPrice: number;
  minPrice: number;
  maxPrice: number;
  avgRamGb: number;
  avgStorageGb: number;
  avgBatteryMah: number;
  fiveGCount: number;
}

export interface DatasetSummary {
  totalModels: number;
  minPrice: number;
  maxPrice: number;
  avgPrice: number;
  fiveGCount: number;
  brandsCount: number;
}

export type RecommendationPriority =
  | 'balanced'
  | 'camera'
  | 'battery'
  | 'performance';

export interface RecommendedPhone {
  phone: Smartphone;
  score: number;
  reason: string;
}

export interface ComparisonWinners {
  lowestPriceIds: string[];
  highestRamIds: string[];
  highestStorageIds: string[];
  topProcessorIds: string[];
  highestBatteryIds: string[];
  highestCameraIds: string[];
  largestDisplayIds: string[];
  fiveGIds: string[];
}
