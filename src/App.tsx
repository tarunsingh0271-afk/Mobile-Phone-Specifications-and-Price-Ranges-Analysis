import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import {
  BracketAnalysis,
  BrandAnalysis,
  DatasetSummary,
  FilterCriteria,
  PriceBracketId,
  Smartphone,
  SortOption,
} from './types/smartphone';
import {
  computeBrandComparison,
  computeDatasetSummary,
  computePriceRangeAnalysis,
  DEFAULT_FILTERS,
} from './utils/analytics';
import { ActiveTab, Navbar } from './components/Navbar';
import { HomeView } from './components/HomeView';
import { ExplorerView } from './components/ExplorerView';
import { PriceAnalysisView } from './components/PriceAnalysisView';
import { ChartsDashboard } from './components/ChartsDashboard';
import { CompareView } from './components/CompareView';
import { PhoneDetailModal } from './components/PhoneDetailModal';

const STORAGE_FAVORITES = 'mobilescope_favorites_v1';
const STORAGE_COMPARE = 'mobilescope_compare_v1';
const STORAGE_THEME = 'mobilescope_theme_v2';

function readStoredIds(key: string): string[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');
  const [phones, setPhones] = useState<Smartphone[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [filters, setFilters] = useState<FilterCriteria>(DEFAULT_FILTERS);
  const [sortBy, setSortBy] = useState<SortOption>('price-asc');
  const [selectedPhone, setSelectedPhone] = useState<Smartphone | null>(null);

  const [favoriteIds, setFavoriteIds] = useState<string[]>(() =>
    readStoredIds(STORAGE_FAVORITES)
  );
  const [comparedIds, setComparedIds] = useState<string[]>(() =>
    readStoredIds(STORAGE_COMPARE)
  );

  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_THEME);
      if (saved === 'light') return false;
      return true;
    } catch {
      return true;
    }
  });

  // Sync Tailwind v4 dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(STORAGE_THEME, isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage errors
    }
  }, [isDark]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_FAVORITES, JSON.stringify(favoriteIds));
    } catch {
      // Ignore storage errors
    }
  }, [favoriteIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_COMPARE, JSON.stringify(comparedIds));
    } catch {
      // Ignore storage errors
    }
  }, [comparedIds]);

  const loadSmartphones = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const response = await fetch('/api/smartphones?limit=100');
      if (!response.ok) {
        throw new Error(`API returned status ${response.status}`);
      }
      const data = await response.json();
      if (!Array.isArray(data.items)) {
        throw new Error('Unexpected response format from smartphone catalog API');
      }
      setPhones(data.items);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to fetch smartphone dataset';
      setErrorMsg(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSmartphones();
  }, [loadSmartphones]);

  // Derived analytics
  const summary: DatasetSummary = useMemo(
    () => computeDatasetSummary(phones),
    [phones]
  );

  const priceRanges: BracketAnalysis[] = useMemo(
    () => computePriceRangeAnalysis(phones),
    [phones]
  );

  const brandComparison: BrandAnalysis[] = useMemo(
    () => computeBrandComparison(phones),
    [phones]
  );

  const handleToggleFavorite = (phoneId: string) => {
    setFavoriteIds((prev) =>
      prev.includes(phoneId)
        ? prev.filter((id) => id !== phoneId)
        : [...prev, phoneId]
    );
  };

  const handleToggleCompare = (phoneId: string) => {
    setComparedIds((prev) => {
      if (prev.includes(phoneId)) {
        return prev.filter((id) => id !== phoneId);
      }
      if (prev.length >= 4) {
        // Keep max 4 compared models by replacing oldest
        return [...prev.slice(1), phoneId];
      }
      return [...prev, phoneId];
    });
  };

  const handleExploreAll = (initialQuery = '') => {
    setFilters({ ...DEFAULT_FILTERS, query: initialQuery });
    setActiveTab('explorer');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFilterByBrand = (brand: string) => {
    setFilters({ ...DEFAULT_FILTERS, brand });
    setActiveTab('explorer');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectBracketInExplorer = (bracketId: PriceBracketId) => {
    setFilters({ ...DEFAULT_FILTERS, priceBracket: bracketId });
    setActiveTab('explorer');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (tab: ActiveTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenBudgetFinder = () => {
    setActiveTab('analysis');
    setTimeout(() => {
      const el = document.getElementById('budget-finder');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 60);
  };

  return (
    <div className="flex min-h-screen flex-col bg-zinc-50 text-zinc-900 transition-colors dark:bg-[#050507] dark:text-zinc-100">
      <Navbar
        activeTab={activeTab}
        onNavigate={handleNavigate}
        onOpenBudgetFinder={handleOpenBudgetFinder}
        compareCount={comparedIds.length}
        isDark={isDark}
        onToggleTheme={() => setIsDark((prev) => !prev)}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        {errorMsg ? (
          <div
            role="alert"
            className="mx-auto my-12 max-w-lg rounded-2xl border border-red-200 bg-white p-8 text-center dark:border-red-900/60 dark:bg-[#0D0D12]"
          >
            <AlertCircle className="mx-auto h-10 w-10 text-red-600 dark:text-red-400" />
            <h1 className="mt-4 font-display text-lg font-bold text-zinc-900 dark:text-white">
              Unable to Load Smartphone Data
            </h1>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">{errorMsg}</p>
            <button
              type="button"
              onClick={loadSmartphones}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-500"
            >
              <RefreshCw className="h-4 w-4" />
              <span>Retry Loading</span>
            </button>
          </div>
        ) : loading && phones.length === 0 ? (
          <div className="space-y-8" aria-label="Loading MobileScope">
            <div className="h-80 animate-pulse rounded-2xl border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-[#0D0D12]" />
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="h-28 animate-pulse rounded-xl border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-[#0D0D12]"
                />
              ))}
            </div>
          </div>
        ) : (
          <>
            {activeTab === 'overview' && (
              <HomeView
                phones={phones}
                summary={summary}
                brandStats={brandComparison}
                comparedIds={comparedIds}
                favoriteIds={favoriteIds}
                onExploreAll={handleExploreAll}
                onFilterByBrand={handleFilterByBrand}
                onGoToAnalysis={() => handleNavigate('analysis')}
                onSelectDetails={setSelectedPhone}
                onToggleCompare={handleToggleCompare}
                onToggleFavorite={handleToggleFavorite}
              />
            )}

            {activeTab === 'explorer' && (
              <ExplorerView
                phones={phones}
                filters={filters}
                sortBy={sortBy}
                comparedIds={comparedIds}
                favoriteIds={favoriteIds}
                loading={loading}
                onChangeFilters={setFilters}
                onChangeSort={setSortBy}
                onResetFilters={() => setFilters(DEFAULT_FILTERS)}
                onSelectDetails={setSelectedPhone}
                onToggleCompare={handleToggleCompare}
                onToggleFavorite={handleToggleFavorite}
              />
            )}

            {activeTab === 'analysis' && (
              <PriceAnalysisView
                phones={phones}
                summary={summary}
                priceRanges={priceRanges}
                brandComparison={brandComparison}
                onSelectBracketInExplorer={handleSelectBracketInExplorer}
                onSelectDetails={setSelectedPhone}
                onToggleCompare={handleToggleCompare}
                comparedIds={comparedIds}
              />
            )}

            {activeTab === 'charts' && (
              <ChartsDashboard
                phones={phones}
                priceRanges={priceRanges}
                brandComparison={brandComparison}
                isDark={isDark}
              />
            )}

            {activeTab === 'compare' && (
              <CompareView
                phones={phones}
                comparedIds={comparedIds}
                onAddCompare={(id) =>
                  setComparedIds((prev) =>
                    prev.includes(id) || prev.length >= 4 ? prev : [...prev, id]
                  )
                }
                onRemoveCompare={(id) =>
                  setComparedIds((prev) => prev.filter((item) => item !== id))
                }
                onSetCompareIds={setComparedIds}
                onClearCompare={() => setComparedIds([])}
                onSelectDetails={setSelectedPhone}
              />
            )}
          </>
        )}
      </main>

      <footer className="border-t border-zinc-200 bg-white py-8 dark:border-zinc-800/80 dark:bg-[#050507]">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 text-xs text-zinc-500 sm:flex-row sm:items-center sm:px-6 lg:px-8 dark:text-zinc-400">
          <div>
            <p className="font-display font-semibold text-zinc-800 dark:text-zinc-200">
              MobileScope – Smartphone Specifications &amp; Price Analysis
            </p>
            <p className="mt-1">
              Academic demonstration dataset · Sample INR (₹) specifications for comparative study.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => handleNavigate('overview')}
              className="hover:text-violet-600 dark:hover:text-violet-400"
            >
              Overview
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('explorer')}
              className="hover:text-violet-600 dark:hover:text-violet-400"
            >
              Explorer
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('analysis')}
              className="hover:text-violet-600 dark:hover:text-violet-400"
            >
              Price Analysis
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('charts')}
              className="hover:text-violet-600 dark:hover:text-violet-400"
            >
              Charts
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('compare')}
              className="hover:text-violet-600 dark:hover:text-violet-400"
            >
              Compare
            </button>
          </div>
        </div>
      </footer>

      <PhoneDetailModal
        phone={selectedPhone}
        allPhones={phones}
        isCompared={selectedPhone ? comparedIds.includes(selectedPhone.id) : false}
        isFavorite={selectedPhone ? favoriteIds.includes(selectedPhone.id) : false}
        onClose={() => setSelectedPhone(null)}
        onSelectPhone={setSelectedPhone}
        onToggleCompare={handleToggleCompare}
        onToggleFavorite={handleToggleFavorite}
      />
    </div>
  );
}
