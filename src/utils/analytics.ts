import {
  BracketAnalysis,
  BrandAnalysis,
  ComparisonWinners,
  DatasetSummary,
  FilterCriteria,
  PRICE_BRACKETS,
  PriceBracketId,
  ProcessorTier,
  RecommendationPriority,
  RecommendedPhone,
  Smartphone,
  SortOption,
} from '../types/smartphone';

export const DEFAULT_FILTERS: FilterCriteria = {
  query: '',
  brand: 'all',
  priceBracket: 'all',
  minRam: 0,
  minStorage: 0,
  processorTier: 'all',
  minBattery: 0,
  minCameraMp: 0,
  network5g: 'all',
  favoritesOnly: false,
};

/** Formats an integer INR price using Indian digit grouping (e.g. ₹79,999). */
export function formatInr(amount: number): string {
  if (!Number.isFinite(amount)) return '₹0';
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

/** Maps a smartphone price in INR to one of the six defined price brackets. */
export function getPriceBracket(priceInr: number): PriceBracketId {
  if (priceInr < 10000) return 'under-10k';
  if (priceInr <= 20000) return '10k-20k';
  if (priceInr <= 30000) return '20k-30k';
  if (priceInr <= 50000) return '30k-50k';
  if (priceInr <= 75000) return '50k-75k';
  return 'above-75k';
}

/** Filters and sorts a smartphone collection according to multi-facet criteria. */
export function filterAndSortSmartphones(
  phones: Smartphone[],
  criteria: FilterCriteria,
  sortBy: SortOption
): Smartphone[] {
  const normalizedQuery = criteria.query.trim().toLowerCase();
  const favoriteSet = new Set(criteria.favoriteIds ?? []);

  const filtered = phones.filter((phone) => {
    if (normalizedQuery) {
      const searchable = `${phone.name} ${phone.brand} ${phone.model} ${phone.processor}`.toLowerCase();
      if (!searchable.includes(normalizedQuery)) return false;
    }

    if (criteria.brand !== 'all' && phone.brand.toLowerCase() !== criteria.brand.toLowerCase()) {
      return false;
    }

    if (criteria.priceBracket !== 'all' && getPriceBracket(phone.priceInr) !== criteria.priceBracket) {
      return false;
    }

    if (criteria.minRam > 0 && phone.ramGb < criteria.minRam) {
      return false;
    }

    if (criteria.minStorage > 0 && phone.storageGb < criteria.minStorage) {
      return false;
    }

    if (criteria.processorTier !== 'all' && phone.processorTier !== criteria.processorTier) {
      return false;
    }

    if (criteria.minBattery > 0 && phone.batteryMah < criteria.minBattery) {
      return false;
    }

    if (criteria.minCameraMp > 0 && phone.cameraMp < criteria.minCameraMp) {
      return false;
    }

    if (criteria.network5g === '5g' && !phone.supports5g) {
      return false;
    }
    if (criteria.network5g === '4g' && phone.supports5g) {
      return false;
    }

    if (criteria.favoritesOnly && !favoriteSet.has(phone.id)) {
      return false;
    }

    return true;
  });

  const sorted = [...filtered];
  sorted.sort((a, b) => {
    switch (sortBy) {
      case 'price-asc':
        return a.priceInr - b.priceInr;
      case 'price-desc':
        return b.priceInr - a.priceInr;
      case 'latest':
        return b.releaseYear - a.releaseYear || b.priceInr - a.priceInr;
      case 'ram-desc':
        return b.ramGb - a.ramGb || b.storageGb - a.storageGb || a.priceInr - b.priceInr;
      case 'battery-desc':
        return b.batteryMah - a.batteryMah || a.priceInr - b.priceInr;
      default:
        return 0;
    }
  });

  return sorted;
}

/** Computes overall summary KPI metrics for a dataset. */
export function computeDatasetSummary(phones: Smartphone[]): DatasetSummary {
  if (phones.length === 0) {
    return {
      totalModels: 0,
      minPrice: 0,
      maxPrice: 0,
      avgPrice: 0,
      fiveGCount: 0,
      brandsCount: 0,
    };
  }

  let minPrice = Infinity;
  let maxPrice = -Infinity;
  let totalPrice = 0;
  let fiveGCount = 0;
  const brands = new Set<string>();

  for (const phone of phones) {
    if (phone.priceInr < minPrice) minPrice = phone.priceInr;
    if (phone.priceInr > maxPrice) maxPrice = phone.priceInr;
    totalPrice += phone.priceInr;
    if (phone.supports5g) fiveGCount += 1;
    brands.add(phone.brand);
  }

  return {
    totalModels: phones.length,
    minPrice,
    maxPrice,
    avgPrice: Math.round(totalPrice / phones.length),
    fiveGCount,
    brandsCount: brands.size,
  };
}

/** Computes counts, share %, avg, min, and max prices across all 6 price brackets. */
export function computePriceRangeAnalysis(phones: Smartphone[]): BracketAnalysis[] {
  const total = phones.length;

  return PRICE_BRACKETS.map((bracket) => {
    const group = phones.filter((p) => getPriceBracket(p.priceInr) === bracket.id);
    if (group.length === 0) {
      return {
        id: bracket.id,
        label: bracket.label,
        shortLabel: bracket.shortLabel,
        count: 0,
        sharePercent: 0,
        avgPrice: 0,
        minPrice: 0,
        maxPrice: 0,
      };
    }

    const prices = group.map((p) => p.priceInr);
    const sum = prices.reduce((acc, val) => acc + val, 0);

    return {
      id: bracket.id,
      label: bracket.label,
      shortLabel: bracket.shortLabel,
      count: group.length,
      sharePercent: total > 0 ? Math.round((group.length / total) * 100) : 0,
      avgPrice: Math.round(sum / group.length),
      minPrice: Math.min(...prices),
      maxPrice: Math.max(...prices),
    };
  });
}

/** Aggregates smartphone statistics grouped by brand, sorted by model count then avg price. */
export function computeBrandComparison(phones: Smartphone[]): BrandAnalysis[] {
  const grouped = new Map<string, Smartphone[]>();

  for (const phone of phones) {
    const existing = grouped.get(phone.brand) ?? [];
    existing.push(phone);
    grouped.set(phone.brand, existing);
  }

  const results: BrandAnalysis[] = [];
  for (const [brand, items] of grouped.entries()) {
    const prices = items.map((i) => i.priceInr);
    const totalPrice = prices.reduce((a, b) => a + b, 0);
    const totalRam = items.reduce((a, b) => a + b.ramGb, 0);
    const totalStorage = items.reduce((a, b) => a + b.storageGb, 0);
    const totalBattery = items.reduce((a, b) => a + b.batteryMah, 0);
    const fiveGCount = items.filter((i) => i.supports5g).length;

    results.push({
      brand,
      count: items.length,
      avgPrice: Math.round(totalPrice / items.length),
      minPrice: Math.min(...prices),
      maxPrice: Math.max(...prices),
      avgRamGb: Number((totalRam / items.length).toFixed(1)),
      avgStorageGb: Math.round(totalStorage / items.length),
      avgBatteryMah: Math.round(totalBattery / items.length),
      fiveGCount,
    });
  }

  return results.sort((a, b) => b.count - a.count || b.avgPrice - a.avgPrice);
}

/** Identifies the best-value smartphone ID(s) across each comparable specification category. */
export function computeComparisonWinners(phones: Smartphone[]): ComparisonWinners {
  if (phones.length === 0) {
    return {
      lowestPriceIds: [],
      highestRamIds: [],
      highestStorageIds: [],
      topProcessorIds: [],
      highestBatteryIds: [],
      highestCameraIds: [],
      largestDisplayIds: [],
      fiveGIds: [],
    };
  }

  const minPrice = Math.min(...phones.map((p) => p.priceInr));
  const maxRam = Math.max(...phones.map((p) => p.ramGb));
  const maxStorage = Math.max(...phones.map((p) => p.storageGb));
  const maxProcessor = Math.max(...phones.map((p) => p.processorScore));
  const maxBattery = Math.max(...phones.map((p) => p.batteryMah));
  const maxCamera = Math.max(...phones.map((p) => p.cameraMp));
  const maxDisplay = Math.max(...phones.map((p) => p.displaySizeInches));

  return {
    lowestPriceIds: phones.filter((p) => p.priceInr === minPrice).map((p) => p.id),
    highestRamIds: phones.filter((p) => p.ramGb === maxRam).map((p) => p.id),
    highestStorageIds: phones.filter((p) => p.storageGb === maxStorage).map((p) => p.id),
    topProcessorIds: phones.filter((p) => p.processorScore === maxProcessor).map((p) => p.id),
    highestBatteryIds: phones.filter((p) => p.batteryMah === maxBattery).map((p) => p.id),
    highestCameraIds: phones.filter((p) => p.cameraMp === maxCamera).map((p) => p.id),
    largestDisplayIds: phones.filter((p) => p.displaySizeInches === maxDisplay).map((p) => p.id),
    fiveGIds: phones.filter((p) => p.supports5g).map((p) => p.id),
  };
}

/** Scores and recommends smartphones within a user's maximum budget and focus priority. */
export function recommendByBudget(
  phones: Smartphone[],
  maxBudgetInr: number,
  priority: RecommendationPriority = 'balanced',
  limit = 4
): RecommendedPhone[] {
  const withinBudget = phones.filter((p) => p.priceInr <= maxBudgetInr);
  if (withinBudget.length === 0) return [];

  const scored: RecommendedPhone[] = withinBudget.map((phone) => {
    const ramScore = Math.min(phone.ramGb / 16, 1) * 100;
    const storageScore = Math.min(phone.storageGb / 512, 1) * 100;
    const batteryScore = Math.min(phone.batteryMah / 6000, 1) * 100;
    const cameraScore = Math.min(phone.cameraMp / 200, 1) * 100;
    const perfScore = phone.processorScore;
    const fiveGBonus = phone.supports5g ? 10 : 0;
    const recencyBonus = phone.releaseYear >= 2024 ? 6 : 0;
    const valueEfficiency = Math.max(0, 1 - Math.abs(maxBudgetInr - phone.priceInr) / Math.max(maxBudgetInr, 1)) * 12;

    let total = 0;
    let reason = '';

    switch (priority) {
      case 'camera':
        total = cameraScore * 0.45 + perfScore * 0.25 + ramScore * 0.15 + fiveGBonus + valueEfficiency;
        reason = `${phone.cameraSpecs} with ${phone.processor}`;
        break;
      case 'battery':
        total = batteryScore * 0.5 + ramScore * 0.2 + perfScore * 0.15 + fiveGBonus + valueEfficiency;
        reason = `${phone.batteryMah.toLocaleString('en-IN')} mAh endurance + ${phone.supports5g ? '5G ready' : '4G LTE'}`;
        break;
      case 'performance':
        total = perfScore * 0.45 + ramScore * 0.25 + storageScore * 0.15 + fiveGBonus + valueEfficiency;
        reason = `${phone.processor} · ${phone.ramGb} GB RAM / ${phone.storageGb} GB`;
        break;
      case 'balanced':
      default:
        total =
          perfScore * 0.28 +
          ramScore * 0.18 +
          cameraScore * 0.22 +
          batteryScore * 0.2 +
          fiveGBonus +
          recencyBonus +
          valueEfficiency;
        reason = `${phone.ramGb} GB RAM · ${phone.cameraMp} MP camera · ${phone.batteryMah} mAh`;
        break;
    }

    return {
      phone,
      score: Math.round(total),
      reason,
    };
  });

  return scored.sort((a, b) => b.score - a.score || b.phone.priceInr - a.phone.priceInr).slice(0, limit);
}

/** Escapes a single CSV field safely. */
function escapeCsv(value: string | number | boolean): string {
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/** Generates a RFC-4180 CSV report string for the provided smartphones. */
export function generateCsvReport(phones: Smartphone[]): string {
  const headers = [
    'ID',
    'Name',
    'Brand',
    'Model',
    'Price (INR)',
    'Price Range',
    'RAM (GB)',
    'Storage (GB)',
    'Processor',
    'Processor Tier',
    'Battery (mAh)',
    'Display Size (Inches)',
    'Display Type',
    'Camera Specifications',
    'OS',
    '5G Support',
    'Release Year',
  ];

  const bracketLabelMap = new Map(PRICE_BRACKETS.map((b) => [b.id, b.label]));

  const rows = phones.map((p) => {
    const bracketLabel = bracketLabelMap.get(getPriceBracket(p.priceInr)) ?? '';
    return [
      p.id,
      p.name,
      p.brand,
      p.model,
      p.priceInr,
      bracketLabel,
      p.ramGb,
      p.storageGb,
      p.processor,
      p.processorTier,
      p.batteryMah,
      p.displaySizeInches,
      p.displayType,
      p.cameraSpecs,
      p.os,
      p.supports5g ? 'Yes' : 'No',
      p.releaseYear,
    ]
      .map(escapeCsv)
      .join(',');
  });

  return [headers.map(escapeCsv).join(','), ...rows].join('\n');
}

export const PROCESSOR_TIERS: ProcessorTier[] = [
  'Flagship',
  'Upper Midrange',
  'Midrange',
  'Entry',
];
