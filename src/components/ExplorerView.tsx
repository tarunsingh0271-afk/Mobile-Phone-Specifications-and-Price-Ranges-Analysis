import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Heart, RotateCcw, SlidersHorizontal } from 'lucide-react';
import {
  FilterCriteria,
  PRICE_BRACKETS,
  PriceBracketId,
  ProcessorTier,
  Smartphone,
  SortOption,
} from '../types/smartphone';
import { filterAndSortSmartphones, PROCESSOR_TIERS } from '../utils/analytics';
import { SearchWithSuggestions } from './SearchWithSuggestions';
import { SmartphoneCard } from './SmartphoneCard';

interface ExplorerViewProps {
  phones: Smartphone[];
  filters: FilterCriteria;
  sortBy: SortOption;
  comparedIds: string[];
  favoriteIds: string[];
  loading: boolean;
  onChangeFilters: (next: FilterCriteria) => void;
  onChangeSort: (next: SortOption) => void;
  onResetFilters: () => void;
  onSelectDetails: (phone: Smartphone) => void;
  onToggleCompare: (phoneId: string) => void;
  onToggleFavorite: (phoneId: string) => void;
}

const ITEMS_PER_PAGE = 9;

export const ExplorerView: React.FC<ExplorerViewProps> = ({
  phones,
  filters,
  sortBy,
  comparedIds,
  favoriteIds,
  loading,
  onChangeFilters,
  onChangeSort,
  onResetFilters,
  onSelectDetails,
  onToggleCompare,
  onToggleFavorite,
}) => {
  const [page, setPage] = useState(1);
  const [filtersExpanded, setFiltersExpanded] = useState(true);

  const brands = useMemo(
    () => Array.from(new Set(phones.map((p) => p.brand))).sort(),
    [phones]
  );

  const filteredPhones = useMemo(
    () =>
      filterAndSortSmartphones(
        phones,
        { ...filters, favoriteIds },
        sortBy
      ),
    [phones, filters, favoriteIds, sortBy]
  );

  const totalPages = Math.max(1, Math.ceil(filteredPhones.length / ITEMS_PER_PAGE));
  const safePage = Math.min(page, totalPages);

  const paginatedPhones = useMemo(() => {
    const start = (safePage - 1) * ITEMS_PER_PAGE;
    return filteredPhones.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredPhones, safePage]);

  const updateFilter = <K extends keyof FilterCriteria>(key: K, value: FilterCriteria[K]) => {
    setPage(1);
    onChangeFilters({ ...filters, [key]: value });
  };

  const handleReset = () => {
    setPage(1);
    onResetFilters();
  };

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.query.trim()) count++;
    if (filters.brand !== 'all') count++;
    if (filters.priceBracket !== 'all') count++;
    if (filters.minRam > 0) count++;
    if (filters.minStorage > 0) count++;
    if (filters.processorTier !== 'all') count++;
    if (filters.minBattery > 0) count++;
    if (filters.minCameraMp > 0) count++;
    if (filters.network5g !== 'all') count++;
    if (filters.favoritesOnly) count++;
    return count;
  }, [filters]);

  return (
    <div className="space-y-6">
      {/* Header & Search Bar */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-zinc-900 sm:text-3xl dark:text-white">
            Smartphone Catalog &amp; Specifications
          </h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Filter by brand, price tier, memory, processor, battery, camera, and 5G support.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => updateFilter('favoritesOnly', !filters.favoritesOnly)}
            aria-pressed={filters.favoritesOnly}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              filters.favoritesOnly
                ? 'border-violet-600 bg-violet-600 text-white'
                : 'border-zinc-200 bg-white text-zinc-700 hover:border-violet-400 dark:border-zinc-800 dark:bg-[#0D0D12] dark:text-zinc-200'
            }`}
          >
            <Heart className={`h-3.5 w-3.5 ${filters.favoritesOnly ? 'fill-current' : ''}`} />
            <span>Favorites ({favoriteIds.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setFiltersExpanded((prev) => !prev)}
            aria-expanded={filtersExpanded}
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-700 transition-colors hover:border-violet-400 dark:border-zinc-800 dark:bg-[#0D0D12] dark:text-zinc-200 whitespace-nowrap"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>{filtersExpanded ? 'Hide Filters' : 'Show Filters'}</span>
          </button>
        </div>
      </div>

      {/* Search + Sort Toolbar */}
      <div className="grid grid-cols-1 gap-4 rounded-2xl border border-zinc-200 bg-white p-4 md:grid-cols-12 dark:border-zinc-800/80 dark:bg-[#0D0D12]">
        <div className="md:col-span-7">
          <SearchWithSuggestions
            phones={phones}
            value={filters.query}
            onChange={(q) => updateFilter('query', q)}
            onSelectPhone={onSelectDetails}
            placeholder="Search models, brands, or chipsets (e.g. Samsung, 8 Gen 3, 200 MP)..."
            inputId="explorer-search-input"
          />
        </div>

        <div className="flex items-center gap-3 md:col-span-5">
          <label
            htmlFor="sort-select"
            className="text-xs font-medium whitespace-nowrap text-zinc-600 dark:text-zinc-400"
          >
            Sort by
          </label>
          <select
            id="sort-select"
            value={sortBy}
            onChange={(e) => {
              setPage(1);
              onChangeSort(e.target.value as SortOption);
            }}
            className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-sm text-zinc-900 focus:border-violet-600 focus:outline-none dark:border-zinc-800 dark:bg-[#050507] dark:text-zinc-100"
          >
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="latest">Latest Smartphones</option>
            <option value="ram-desc">Highest RAM</option>
            <option value="battery-desc">Highest Battery Capacity</option>
          </select>
        </div>
      </div>

      {/* Multi-Facet Filters Panel */}
      {filtersExpanded && (
        <section
          aria-label="Smartphone Specification Filters"
          className="rounded-2xl border border-zinc-200 bg-zinc-50/70 p-5 dark:border-zinc-800/80 dark:bg-[#0B0B10]"
        >
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-8">
            <div>
              <label htmlFor="filter-brand" className="block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Brand
              </label>
              <select
                id="filter-brand"
                value={filters.brand}
                onChange={(e) => updateFilter('brand', e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-2 text-xs font-medium text-zinc-900 dark:border-zinc-800 dark:bg-[#050507] dark:text-zinc-100"
              >
                <option value="all">All Brands</option>
                {brands.map((brand) => (
                  <option key={brand} value={brand}>
                    {brand}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="filter-price" className="block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Price Range
              </label>
              <select
                id="filter-price"
                value={filters.priceBracket}
                onChange={(e) => updateFilter('priceBracket', e.target.value as PriceBracketId | 'all')}
                className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-2 text-xs font-medium text-zinc-900 dark:border-zinc-800 dark:bg-[#050507] dark:text-zinc-100"
              >
                <option value="all">All Prices</option>
                {PRICE_BRACKETS.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="filter-ram" className="block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                RAM
              </label>
              <select
                id="filter-ram"
                value={filters.minRam}
                onChange={(e) => updateFilter('minRam', Number(e.target.value))}
                className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-2 text-xs font-medium text-zinc-900 dark:border-zinc-800 dark:bg-[#050507] dark:text-zinc-100"
              >
                <option value={0}>Any RAM</option>
                <option value={4}>4 GB+</option>
                <option value={6}>6 GB+</option>
                <option value={8}>8 GB+</option>
                <option value={12}>12 GB+</option>
                <option value={16}>16 GB</option>
              </select>
            </div>

            <div>
              <label htmlFor="filter-storage" className="block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Storage
              </label>
              <select
                id="filter-storage"
                value={filters.minStorage}
                onChange={(e) => updateFilter('minStorage', Number(e.target.value))}
                className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-2 text-xs font-medium text-zinc-900 dark:border-zinc-800 dark:bg-[#050507] dark:text-zinc-100"
              >
                <option value={0}>Any Storage</option>
                <option value={128}>128 GB+</option>
                <option value={256}>256 GB+</option>
                <option value={512}>512 GB</option>
              </select>
            </div>

            <div>
              <label htmlFor="filter-processor" className="block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Processor Tier
              </label>
              <select
                id="filter-processor"
                value={filters.processorTier}
                onChange={(e) => updateFilter('processorTier', e.target.value as ProcessorTier | 'all')}
                className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-2 text-xs font-medium text-zinc-900 dark:border-zinc-800 dark:bg-[#050507] dark:text-zinc-100"
              >
                <option value="all">All Tiers</option>
                {PROCESSOR_TIERS.map((tier) => (
                  <option key={tier} value={tier}>
                    {tier}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="filter-battery" className="block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Battery
              </label>
              <select
                id="filter-battery"
                value={filters.minBattery}
                onChange={(e) => updateFilter('minBattery', Number(e.target.value))}
                className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-2 text-xs font-medium text-zinc-900 dark:border-zinc-800 dark:bg-[#050507] dark:text-zinc-100"
              >
                <option value={0}>Any Capacity</option>
                <option value={4500}>4,500 mAh+</option>
                <option value={5000}>5,000 mAh+</option>
                <option value={5400}>5,400 mAh+</option>
                <option value={6000}>6,000 mAh</option>
              </select>
            </div>

            <div>
              <label htmlFor="filter-camera" className="block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Camera Quality
              </label>
              <select
                id="filter-camera"
                value={filters.minCameraMp}
                onChange={(e) => updateFilter('minCameraMp', Number(e.target.value))}
                className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-2 text-xs font-medium text-zinc-900 dark:border-zinc-800 dark:bg-[#050507] dark:text-zinc-100"
              >
                <option value={0}>Any Sensor</option>
                <option value={48}>48 MP+</option>
                <option value={50}>50 MP+</option>
                <option value={64}>64 MP+</option>
                <option value={108}>108 MP+</option>
                <option value={200}>200 MP</option>
              </select>
            </div>

            <div>
              <label htmlFor="filter-5g" className="block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                5G Support
              </label>
              <select
                id="filter-5g"
                value={filters.network5g}
                onChange={(e) => updateFilter('network5g', e.target.value as FilterCriteria['network5g'])}
                className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-2 text-xs font-medium text-zinc-900 dark:border-zinc-800 dark:bg-[#050507] dark:text-zinc-100"
              >
                <option value="all">All Networks</option>
                <option value="5g">5G Only</option>
                <option value="4g">4G LTE Only</option>
              </select>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-200 pt-3 dark:border-zinc-800">
            <p className="text-xs text-zinc-600 dark:text-zinc-400">
              Showing <strong className="font-mono tabular-nums text-zinc-900 dark:text-white">{filteredPhones.length}</strong> of{' '}
              <span className="font-mono tabular-nums">{phones.length}</span> smartphones
              {activeFilterCount > 0 && ` · ${activeFilterCount} active filter${activeFilterCount > 1 ? 's' : ''}`}
            </p>
            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-700 hover:underline dark:text-violet-400"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset all filters</span>
              </button>
            )}
          </div>
        </section>
      )}

      {/* Loading Skeletons */}
      {loading ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-label="Loading smartphones">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-96 animate-pulse rounded-xl border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-[#0D0D12]"
            />
          ))}
        </div>
      ) : paginatedPhones.length === 0 ? (
        /* Empty State */
        <div className="flex flex-col items-center justify-center rounded-2xl border border-zinc-200 bg-white px-6 py-16 text-center dark:border-zinc-800 dark:bg-[#0D0D12]">
          <h2 className="font-display text-lg font-semibold text-zinc-900 dark:text-white">
            No smartphones match your active filters
          </h2>
          <p className="mt-2 max-w-md text-sm text-zinc-600 dark:text-zinc-400">
            Try widening your price range, lowering the minimum RAM or camera requirement, or clearing
            the search query.
          </p>
          <button
            type="button"
            onClick={handleReset}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-violet-500"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Reset Filters</span>
          </button>
        </div>
      ) : (
        /* Results Grid */
        <>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {paginatedPhones.map((phone) => (
              <SmartphoneCard
                key={phone.id}
                phone={phone}
                isCompared={comparedIds.includes(phone.id)}
                isFavorite={favoriteIds.includes(phone.id)}
                onSelectDetails={onSelectDetails}
                onToggleCompare={onToggleCompare}
                onToggleFavorite={onToggleFavorite}
              />
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <nav
              aria-label="Catalog pagination"
              className="flex flex-wrap items-center justify-between gap-4 border-t border-zinc-200 pt-6 dark:border-zinc-800"
            >
              <p className="text-xs text-zinc-600 dark:text-zinc-400">
                Page <span className="font-mono font-semibold tabular-nums">{safePage}</span> of{' '}
                <span className="font-mono font-semibold tabular-nums">{totalPages}</span>
              </p>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs font-semibold text-zinc-700 transition-colors hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-zinc-800 dark:bg-[#0D0D12] dark:text-zinc-200"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  <span>Previous</span>
                </button>

                {Array.from({ length: totalPages }).map((_, idx) => {
                  const pageNum = idx + 1;
                  const active = pageNum === safePage;
                  return (
                    <button
                      key={pageNum}
                      type="button"
                      onClick={() => setPage(pageNum)}
                      aria-current={active ? 'page' : undefined}
                      className={`h-8 w-8 rounded-lg font-mono text-xs font-semibold transition-colors ${
                        active
                          ? 'bg-violet-600 text-white'
                          : 'border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-[#0D0D12] dark:text-zinc-200'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}

                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs font-semibold text-zinc-700 transition-colors hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-zinc-800 dark:bg-[#0D0D12] dark:text-zinc-200"
                >
                  <span>Next</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </nav>
          )}
        </>
      )}
    </div>
  );
};
