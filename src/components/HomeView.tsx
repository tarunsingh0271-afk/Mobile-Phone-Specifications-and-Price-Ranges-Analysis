import React, { useMemo, useState } from 'react';
import { ArrowRight, BarChart3, Info, Smartphone as SmartphoneIcon } from 'lucide-react';
import { BrandAnalysis, DatasetSummary, Smartphone } from '../types/smartphone';
import { formatInr } from '../utils/analytics';
import { SearchWithSuggestions } from './SearchWithSuggestions';
import { SmartphoneCard } from './SmartphoneCard';

interface HomeViewProps {
  phones: Smartphone[];
  summary: DatasetSummary;
  brandStats: BrandAnalysis[];
  comparedIds: string[];
  favoriteIds: string[];
  onExploreAll: (initialQuery?: string) => void;
  onFilterByBrand: (brand: string) => void;
  onGoToAnalysis: () => void;
  onSelectDetails: (phone: Smartphone) => void;
  onToggleCompare: (phoneId: string) => void;
  onToggleFavorite: (phoneId: string) => void;
}

const HERO_IMAGE_PATH = '/src/assets/images/hero_mobilescope_showcase_1796104452794.jpg';

export const HomeView: React.FC<HomeViewProps> = ({
  phones,
  summary,
  brandStats,
  comparedIds,
  favoriteIds,
  onExploreAll,
  onFilterByBrand,
  onGoToAnalysis,
  onSelectDetails,
  onToggleCompare,
  onToggleFavorite,
}) => {
  const [heroSearch, setHeroSearch] = useState('');
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const featuredPhones = useMemo(() => phones.filter((p) => p.featured), [phones]);
  const fiveGPercent =
    summary.totalModels > 0
      ? Math.round((summary.fiveGCount / summary.totalModels) * 100)
      : 0;

  return (
    <div className="space-y-14">
      {/* Hero Section: Balanced 2-Column Split */}
      <section aria-labelledby="hero-heading" className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
        <div className="flex flex-col justify-between rounded-2xl border border-zinc-200 bg-gradient-to-br from-white via-zinc-50/70 to-violet-50/60 p-6 sm:p-10 lg:col-span-7 dark:border-zinc-800/80 dark:from-[#0C0C12] dark:via-[#09090E] dark:to-violet-950/35">
          <div>
            <p className="text-xs font-semibold tracking-wider text-violet-700 uppercase dark:text-violet-400">
              Smartphone Intelligence Platform
            </p>
            <h1
              id="hero-heading"
              className="mt-3 font-display text-3xl font-bold tracking-tight text-zinc-900 [text-wrap:balance] sm:text-4xl lg:text-[2.65rem] lg:leading-[1.15] dark:text-white"
            >
              Compare Mobile Specifications &amp; Price Brackets with Precision
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-zinc-600 dark:text-zinc-300">
              Explore {summary.totalModels} smartphones across {summary.brandsCount} leading brands.
              Analyze hardware value from entry {formatInr(summary.minPrice)} models to flagship tiers, visualize market
              distributions, and benchmark devices side by side.
            </p>

            {/* Instant Search with Suggestions */}
            <div className="mt-6 max-w-xl">
              <SearchWithSuggestions
                phones={phones}
                value={heroSearch}
                onChange={setHeroSearch}
                onSelectPhone={onSelectDetails}
                onSubmitQuery={(q) => onExploreAll(q)}
                placeholder="Search Galaxy S24 Ultra, OnePlus 12, Apple, Snapdragon..."
                inputId="hero-smartphone-search"
              />
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onExploreAll(heroSearch)}
              className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-violet-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500 whitespace-nowrap"
            >
              <span>Explore All Models</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onGoToAnalysis}
              className="inline-flex items-center gap-2 rounded-xl border border-zinc-300 bg-white px-5 py-3 text-sm font-semibold text-zinc-800 transition-colors hover:border-violet-400 hover:text-violet-700 dark:border-zinc-800 dark:bg-[#111118] dark:text-zinc-100 dark:hover:border-violet-500 dark:hover:text-violet-300 whitespace-nowrap"
            >
              <BarChart3 className="h-4 w-4" />
              <span>Price Range Analysis</span>
            </button>
          </div>
        </div>

        {/* Hero Visual */}
        <div className="relative min-h-[280px] overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-100 lg:col-span-5 dark:border-zinc-800/80 dark:bg-[#0D0D12]">
          {!heroImgFailed ? (
            <img
              src={HERO_IMAGE_PATH}
              alt="Studio showcase of modern flagship smartphones"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className="h-full w-full object-cover lg:h-full"
            />
          ) : (
            <div className="flex h-full min-h-[280px] flex-col items-center justify-center bg-gradient-to-br from-violet-800 to-black p-8 text-white">
              <SmartphoneIcon className="h-14 w-14 opacity-80" />
              <p className="mt-3 font-display text-lg font-semibold">MobileScope Showcase</p>
            </div>
          )}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/55 to-transparent p-6">
            <p className="text-xs font-medium text-zinc-200">
              Demonstration Dataset · {summary.brandsCount} Brands · 6 Price Brackets
            </p>
            <p className="mt-1 font-display text-base font-semibold text-white">
              {formatInr(summary.minPrice)} – {formatInr(summary.maxPrice)}
            </p>
          </div>
        </div>
      </section>

      {/* Full-Width 4-Column KPI Strip */}
      <section aria-label="Dataset Key Metrics" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800/80 dark:bg-[#0D0D12]">
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            Available Models
          </p>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-zinc-900 dark:text-white">
            {summary.totalModels}
          </p>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Across {summary.brandsCount} smartphone brands
          </p>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800/80 dark:bg-[#0D0D12]">
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            Minimum Price
          </p>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-violet-700 dark:text-violet-400">
            {formatInr(summary.minPrice)}
          </p>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Entry-tier demonstration price
          </p>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800/80 dark:bg-[#0D0D12]">
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            Maximum Price
          </p>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-purple-700 dark:text-purple-400">
            {formatInr(summary.maxPrice)}
          </p>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Average catalog price {formatInr(summary.avgPrice)}
          </p>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800/80 dark:bg-[#0D0D12]">
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            5G Connectivity
          </p>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-zinc-900 dark:text-white">
            {fiveGPercent}%
          </p>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            {summary.fiveGCount} of {summary.totalModels} models support 5G
          </p>
        </div>
      </section>

      {/* Popular Smartphone Brands */}
      <section aria-labelledby="brands-heading">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="brands-heading" className="font-display text-2xl font-bold text-zinc-900 dark:text-white">
              Popular Smartphone Brands
            </h2>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              Select a manufacturer to filter models, specifications, and price spans.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onExploreAll('')}
            className="text-sm font-semibold text-violet-700 hover:underline dark:text-violet-400"
          >
            View full catalog
          </button>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
          {brandStats.map((brand) => (
            <button
              key={brand.brand}
              type="button"
              onClick={() => onFilterByBrand(brand.brand)}
              className="group flex flex-col items-start rounded-xl border border-zinc-200 bg-white p-4 text-left transition-all duration-150 hover:-translate-y-0.5 hover:border-violet-400 hover:shadow-sm focus-visible:outline-2 focus-visible:outline-violet-500 dark:border-zinc-800/80 dark:bg-[#0D0D12] dark:hover:border-violet-500"
            >
              <span className="font-display text-base font-semibold text-zinc-900 group-hover:text-violet-700 dark:text-white dark:group-hover:text-violet-400">
                {brand.brand}
              </span>
              <span className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                {brand.count} {brand.count === 1 ? 'model' : 'models'} · Avg RAM {brand.avgRamGb} GB
              </span>
              <span className="mt-2 font-mono text-xs font-medium tabular-nums text-zinc-700 dark:text-zinc-300">
                {formatInr(brand.minPrice)} – {formatInr(brand.maxPrice)}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Featured Smartphones */}
      <section aria-labelledby="featured-heading">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="featured-heading" className="font-display text-2xl font-bold text-zinc-900 dark:text-white">
              Featured Smartphones
            </h2>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              Representative flagship, performance, upper-midrange, and budget 5G models.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onExploreAll('')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-violet-700 hover:underline dark:text-violet-400"
          >
            <span>Browse all {summary.totalModels} phones</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featuredPhones.map((phone) => (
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
      </section>

      {/* Demonstration Data Notice */}
      <aside
        aria-label="Demonstration dataset notice"
        className="flex items-start gap-3 rounded-xl border border-zinc-200 bg-zinc-50 p-4 text-xs leading-relaxed text-zinc-600 dark:border-zinc-800/80 dark:bg-[#0D0D12] dark:text-zinc-400"
      >
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-violet-600 dark:text-violet-400" />
        <p>
          <strong className="font-semibold text-zinc-800 dark:text-zinc-200">
            Demonstration Dataset Notice:
          </strong>{' '}
          All smartphone specifications and INR (₹) price entries shown in MobileScope are curated
          sample demonstration records designed for academic specification comparison and price-tier
          analytics. They do not represent verified real-time retail market pricing.
        </p>
      </aside>
    </div>
  );
};
