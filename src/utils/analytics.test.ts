import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeBrandComparison,
  computeComparisonWinners,
  computeDatasetSummary,
  computePriceRangeAnalysis,
  DEFAULT_FILTERS,
  filterAndSortSmartphones,
  formatInr,
  generateCsvReport,
  getPriceBracket,
  recommendByBudget,
} from './analytics';
import { Smartphone } from '../types/smartphone';

const SAMPLE_PHONES: Smartphone[] = [
  {
    id: 'p1',
    name: 'Budget Alpha',
    brand: 'Redmi',
    model: '23106RN0DA',
    priceInr: 8999,
    ramGb: 4,
    storageGb: 128,
    processor: 'MediaTek Helio G85',
    processorTier: 'Entry',
    processorScore: 42,
    batteryMah: 5000,
    displaySizeInches: 6.74,
    displayType: '90Hz IPS LCD',
    cameraSpecs: '50 MP + 2 MP Dual Rear',
    cameraMp: 50,
    os: 'Android 14',
    supports5g: false,
    releaseYear: 2023,
    featured: false,
    photoUrl: null,
    cameraLayout: 'dual-vertical',
    finishHex: '#4f46e5',
    accentHex: '#6366f1',
    description: 'Entry model',
  },
  {
    id: 'p2',
    name: 'Midrange Pro',
    brand: 'OnePlus',
    model: 'CPH2613',
    priceInr: 24999,
    ramGb: 8,
    storageGb: 256,
    processor: 'Snapdragon 7 Gen 3',
    processorTier: 'Midrange',
    processorScore: 76,
    batteryMah: 5500,
    displaySizeInches: 6.7,
    displayType: '120Hz AMOLED',
    cameraSpecs: '50 MP OIS + 8 MP Ultrawide',
    cameraMp: 50,
    os: 'Android 14',
    supports5g: true,
    releaseYear: 2024,
    featured: true,
    photoUrl: null,
    cameraLayout: 'dual-pill',
    finishHex: '#1e3a8a',
    accentHex: '#3b82f6',
    description: 'Balanced 5G phone',
  },
  {
    id: 'p3',
    name: 'Ultra Flagship',
    brand: 'Samsung',
    model: 'SM-S928B',
    priceInr: 129999,
    ramGb: 12,
    storageGb: 512,
    processor: 'Snapdragon 8 Gen 3',
    processorTier: 'Flagship',
    processorScore: 98,
    batteryMah: 5000,
    displaySizeInches: 6.8,
    displayType: '120Hz Dynamic AMOLED 2X',
    cameraSpecs: '200 MP + 50 MP + 12 MP + 10 MP',
    cameraMp: 200,
    os: 'Android 14',
    supports5g: true,
    releaseYear: 2024,
    featured: true,
    photoUrl: null,
    cameraLayout: 'triple-bar',
    finishHex: '#334155',
    accentHex: '#60a5fa',
    description: 'Flagship model',
  },
  {
    id: 'p4',
    name: 'Upper Mid',
    brand: 'Samsung',
    model: 'SM-A556E',
    priceInr: 39999,
    ramGb: 8,
    storageGb: 128,
    processor: 'Exynos 1480',
    processorTier: 'Upper Midrange',
    processorScore: 74,
    batteryMah: 5000,
    displaySizeInches: 6.6,
    displayType: '120Hz Super AMOLED',
    cameraSpecs: '50 MP OIS + 12 MP + 5 MP',
    cameraMp: 50,
    os: 'Android 14',
    supports5g: true,
    releaseYear: 2024,
    featured: false,
    photoUrl: null,
    cameraLayout: 'triple-bar',
    finishHex: '#1d4ed8',
    accentHex: '#93c5fd',
    description: 'Upper mid Samsung',
  },
];

test('formatInr formats Indian Rupee strings accurately', () => {
  assert.equal(formatInr(8999), '₹8,999');
  assert.equal(formatInr(129999), '₹1,29,999');
});

test('getPriceBracket classifies all six price ranges at boundaries', () => {
  assert.equal(getPriceBracket(9999), 'under-10k');
  assert.equal(getPriceBracket(10000), '10k-20k');
  assert.equal(getPriceBracket(20000), '10k-20k');
  assert.equal(getPriceBracket(20001), '20k-30k');
  assert.equal(getPriceBracket(30000), '20k-30k');
  assert.equal(getPriceBracket(30001), '30k-50k');
  assert.equal(getPriceBracket(50000), '30k-50k');
  assert.equal(getPriceBracket(50001), '50k-75k');
  assert.equal(getPriceBracket(75000), '50k-75k');
  assert.equal(getPriceBracket(75001), 'above-75k');
});

test('filterAndSortSmartphones handles brand, 5G, RAM filters and sorting', () => {
  const fiveGOnly = filterAndSortSmartphones(
    SAMPLE_PHONES,
    { ...DEFAULT_FILTERS, network5g: '5g', minRam: 8 },
    'price-asc'
  );
  assert.deepEqual(
    fiveGOnly.map((p) => p.id),
    ['p2', 'p4', 'p3']
  );

  const batterySorted = filterAndSortSmartphones(
    SAMPLE_PHONES,
    { ...DEFAULT_FILTERS, brand: 'Samsung' },
    'price-desc'
  );
  assert.deepEqual(
    batterySorted.map((p) => p.id),
    ['p3', 'p4']
  );
});

test('computeDatasetSummary calculates min, max, avg, and 5G counts', () => {
  const summary = computeDatasetSummary(SAMPLE_PHONES);
  assert.equal(summary.totalModels, 4);
  assert.equal(summary.minPrice, 8999);
  assert.equal(summary.maxPrice, 129999);
  assert.equal(summary.fiveGCount, 3);
  assert.equal(summary.brandsCount, 3);
});

test('computePriceRangeAnalysis produces 6 brackets with correct counts', () => {
  const brackets = computePriceRangeAnalysis(SAMPLE_PHONES);
  assert.equal(brackets.length, 6);
  const under10 = brackets.find((b) => b.id === 'under-10k');
  const above75 = brackets.find((b) => b.id === 'above-75k');
  assert.equal(under10?.count, 1);
  assert.equal(above75?.count, 1);
});

test('computeBrandComparison aggregates brand-level price and specs', () => {
  const brands = computeBrandComparison(SAMPLE_PHONES);
  const samsung = brands.find((b) => b.brand === 'Samsung');
  assert.ok(samsung);
  assert.equal(samsung.count, 2);
  assert.equal(samsung.minPrice, 39999);
  assert.equal(samsung.maxPrice, 129999);
  assert.equal(samsung.avgPrice, 84999);
});

test('computeComparisonWinners identifies best value per category', () => {
  const winners = computeComparisonWinners(SAMPLE_PHONES);
  assert.deepEqual(winners.lowestPriceIds, ['p1']);
  assert.deepEqual(winners.highestRamIds, ['p3']);
  assert.deepEqual(winners.highestBatteryIds, ['p2']);
  assert.deepEqual(winners.highestCameraIds, ['p3']);
  assert.deepEqual(winners.largestDisplayIds, ['p3']);
});

test('recommendByBudget filters strictly by maxBudgetInr and ranks by priority', () => {
  const recs = recommendByBudget(SAMPLE_PHONES, 30000, 'battery');
  assert.equal(recs.length, 2);
  assert.equal(recs[0].phone.id, 'p2');
});

test('generateCsvReport produces valid CSV with header and rows', () => {
  const csv = generateCsvReport(SAMPLE_PHONES.slice(0, 2));
  const lines = csv.split('\n');
  assert.equal(lines.length, 3);
  assert.ok(lines[0].includes('Price (INR)'));
  assert.ok(lines[1].includes('Budget Alpha'));
});
