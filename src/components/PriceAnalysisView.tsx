import React, { useMemo, useState } from 'react';
import { ArrowRight, Download } from 'lucide-react';
import {
  BracketAnalysis,
  BrandAnalysis,
  DatasetSummary,
  PriceBracketId,
  RecommendationPriority,
  Smartphone,
} from '../types/smartphone';
import {
  formatInr,
  generateCsvReport,
  getPriceBracket,
  recommendByBudget,
} from '../utils/analytics';

interface PriceAnalysisViewProps {
  phones: Smartphone[];
  summary: DatasetSummary;
  priceRanges: BracketAnalysis[];
  brandComparison: BrandAnalysis[];
  onSelectBracketInExplorer: (bracketId: PriceBracketId) => void;
  onSelectDetails: (phone: Smartphone) => void;
  onToggleCompare: (phoneId: string) => void;
  comparedIds: string[];
}

const PRIORITY_OPTIONS: { id: RecommendationPriority; label: string }[] = [
  { id: 'balanced', label: 'Balanced Value' },
  { id: 'camera', label: 'Camera Quality' },
  { id: 'battery', label: 'Battery Endurance' },
  { id: 'performance', label: 'Peak Performance' },
];

export const PriceAnalysisView: React.FC<PriceAnalysisViewProps> = ({
  phones,
  summary,
  priceRanges,
  brandComparison,
  onSelectBracketInExplorer,
  onSelectDetails,
  onToggleCompare,
  comparedIds,
}) => {
  const [selectedBracket, setSelectedBracket] = useState<PriceBracketId>('20k-30k');
  const [budgetInr, setBudgetInr] = useState<number>(30000);
  const [priority, setPriority] = useState<RecommendationPriority>('balanced');

  const bracketPhones = useMemo(
    () =>
      phones
        .filter((p) => getPriceBracket(p.priceInr) === selectedBracket)
        .sort((a, b) => a.priceInr - b.priceInr),
    [phones, selectedBracket]
  );

  const selectedBracketMeta = priceRanges.find((b) => b.id === selectedBracket);

  const recommendations = useMemo(
    () => recommendByBudget(phones, budgetInr, priority, 4),
    [phones, budgetInr, priority]
  );

  const handleDownloadCsv = () => {
    // Use client-generated CSV or API endpoint cleanly; client Blob guarantees instant offline-safe download
    const csv = generateCsvReport(phones);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'mobilescope-smartphone-analysis.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-12">
      {/* Page Header + CSV Download CTA */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-zinc-900 sm:text-3xl dark:text-white">
            Price Range &amp; Budget Analysis
          </h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Examine model distribution, average pricing, and brand positioning across six INR tiers.
          </p>
        </div>

        <button
          type="button"
          onClick={handleDownloadCsv}
          className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-violet-500 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500"
        >
          <Download className="h-4 w-4" />
          <span>Download CSV Report</span>
        </button>
      </div>

      {/* Summary Price Statistics */}
      <section aria-label="Overall Price Statistics" className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800/80 dark:bg-[#0D0D12]">
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            Average Smartphone Price
          </p>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-zinc-900 dark:text-white">
            {formatInr(summary.avgPrice)}
          </p>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Mean across {summary.totalModels} demonstration models
          </p>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800/80 dark:bg-[#0D0D12]">
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            Entry Price Floor
          </p>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-violet-700 dark:text-violet-400">
            {formatInr(summary.minPrice)}
          </p>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Lowest price in catalog
          </p>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800/80 dark:bg-[#0D0D12]">
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            Flagship Price Ceiling
          </p>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-purple-700 dark:text-purple-400">
            {formatInr(summary.maxPrice)}
          </p>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Highest price in catalog
          </p>
        </div>
      </section>

      {/* 6 Interactive Price Categories */}
      <section aria-labelledby="brackets-heading" className="space-y-5">
        <div>
          <h2 id="brackets-heading" className="font-display text-xl font-bold text-zinc-900 dark:text-white">
            Budget-Wise Smartphone Distribution
          </h2>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Click any price bracket to inspect the models and price spread inside that tier.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {priceRanges.map((bracket) => {
            const isSelected = bracket.id === selectedBracket;
            return (
              <button
                key={bracket.id}
                type="button"
                onClick={() => setSelectedBracket(bracket.id)}
                aria-pressed={isSelected}
                className={`flex flex-col rounded-xl border p-5 text-left transition-all ${
                  isSelected
                    ? 'border-violet-600 bg-violet-50/70 dark:border-violet-500 dark:bg-violet-950/35'
                    : 'border-zinc-200 bg-white hover:border-violet-300 dark:border-zinc-800/80 dark:bg-[#0D0D12] dark:hover:border-violet-600/70'
                }`}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="font-display text-base font-semibold text-zinc-900 dark:text-white">
                    {bracket.label}
                  </span>
                  <span className="font-mono text-xs font-semibold tabular-nums text-violet-700 dark:text-violet-400">
                    {bracket.count} {bracket.count === 1 ? 'model' : 'models'} ({bracket.sharePercent}%)
                  </span>
                </div>

                {/* Progress bar showing distribution share */}
                <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-violet-600 to-purple-500"
                    style={{ width: `${Math.max(bracket.sharePercent, 6)}%` }}
                  />
                </div>

                <dl className="mt-4 grid grid-cols-3 gap-2 text-xs">
                  <div>
                    <dt className="text-zinc-500 dark:text-zinc-400">Avg</dt>
                    <dd className="mt-0.5 font-mono font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
                      {bracket.count > 0 ? formatInr(bracket.avgPrice) : '—'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-zinc-500 dark:text-zinc-400">Min</dt>
                    <dd className="mt-0.5 font-mono font-medium tabular-nums text-zinc-700 dark:text-zinc-300">
                      {bracket.count > 0 ? formatInr(bracket.minPrice) : '—'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-zinc-500 dark:text-zinc-400">Max</dt>
                    <dd className="mt-0.5 font-mono font-medium tabular-nums text-zinc-700 dark:text-zinc-300">
                      {bracket.count > 0 ? formatInr(bracket.maxPrice) : '—'}
                    </dd>
                  </div>
                </dl>
              </button>
            );
          })}
        </div>

        {/* Selected Bracket Models Strip */}
        <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800/80 dark:bg-[#0D0D12]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-100 pb-4 dark:border-zinc-800">
            <div>
              <h3 className="font-display text-base font-semibold text-zinc-900 dark:text-white">
                Models in {selectedBracketMeta?.label}
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                {bracketPhones.length} smartphones sorted from lowest to highest price
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSelectBracketInExplorer(selectedBracket)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-700 hover:underline dark:text-violet-400"
            >
              <span>Open in Explorer</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
            {bracketPhones.map((phone) => (
              <div
                key={phone.id}
                className="flex flex-col justify-between rounded-xl border border-zinc-200 p-4 dark:border-zinc-800 dark:bg-[#09090D]"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400">{phone.brand}</p>
                      <p className="font-display text-sm font-semibold text-zinc-900 dark:text-white">
                        {phone.name}
                      </p>
                    </div>
                    <span className="font-mono text-sm font-bold tabular-nums text-violet-700 dark:text-violet-400">
                      {formatInr(phone.priceInr)}
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-zinc-600 dark:text-zinc-300">
                    {phone.ramGb} GB RAM · {phone.storageGb} GB · {phone.batteryMah} mAh · {phone.processor}
                  </p>
                </div>

                <div className="mt-3 flex items-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => onSelectDetails(phone)}
                    className="rounded-lg bg-violet-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-violet-500"
                  >
                    Specs
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleCompare(phone.id)}
                    className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-semibold text-zinc-700 transition-colors hover:border-violet-400 dark:border-zinc-800 dark:text-zinc-200"
                  >
                    {comparedIds.includes(phone.id) ? 'In Compare' : 'Compare'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Budget-Based Recommendation Engine */}
      <section
        id="budget-finder"
        aria-labelledby="recommender-heading"
        className="rounded-2xl border border-zinc-200 bg-gradient-to-br from-white via-zinc-50 to-violet-50/50 p-6 dark:border-zinc-800/80 dark:from-[#0C0C12] dark:via-[#09090D] dark:to-violet-950/30"
      >
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 id="recommender-heading" className="font-display text-xl font-bold text-zinc-900 dark:text-white">
              Budget-Based Smartphone Recommender
            </h2>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              Set your maximum budget and priority to identify the strongest models in your range.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {PRIORITY_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setPriority(opt.id)}
                aria-pressed={priority === opt.id}
                className={`rounded-lg px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                  priority === opt.id
                    ? 'bg-violet-600 text-white'
                    : 'border border-zinc-200 bg-white text-zinc-700 hover:border-violet-400 dark:border-zinc-800 dark:bg-[#0D0D12] dark:text-zinc-200'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 items-center gap-4 rounded-xl border border-zinc-200 bg-white p-4 sm:grid-cols-12 dark:border-zinc-800 dark:bg-[#050507]">
          <div className="sm:col-span-8">
            <label htmlFor="budget-slider" className="flex items-center justify-between text-xs font-medium text-zinc-600 dark:text-zinc-400">
              <span>Maximum Budget</span>
              <span className="font-mono text-base font-bold tabular-nums text-violet-700 dark:text-violet-400">
                {formatInr(budgetInr)}
              </span>
            </label>
            <input
              id="budget-slider"
              type="range"
              min={8000}
              max={135000}
              step={1000}
              value={budgetInr}
              onChange={(e) => setBudgetInr(Number(e.target.value))}
              className="mt-2 w-full accent-violet-600"
            />
            <div className="mt-1 flex justify-between font-mono text-[11px] text-zinc-400">
              <span>₹8,000</span>
              <span>₹30,000</span>
              <span>₹75,000</span>
              <span>₹1,35,000</span>
            </div>
          </div>

          <div className="sm:col-span-4">
            <label htmlFor="budget-number" className="block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Exact Budget (₹)
            </label>
            <input
              id="budget-number"
              type="number"
              min={8000}
              max={150000}
              step={500}
              value={budgetInr}
              onChange={(e) => setBudgetInr(Math.max(8000, Number(e.target.value) || 8000))}
              className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 font-mono text-sm font-semibold tabular-nums text-zinc-900 dark:border-zinc-800 dark:bg-[#0D0D12] dark:text-white"
            />
          </div>
        </div>

        {/* Recommendations Grid */}
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {recommendations.map((rec, index) => (
            <div
              key={rec.phone.id}
              className="flex flex-col justify-between rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-[#0D0D12]"
            >
              <div>
                <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
                  <span>0{index + 1}. {rec.phone.brand}</span>
                  <span className="font-mono font-semibold tabular-nums text-violet-700 dark:text-violet-400">
                    {formatInr(rec.phone.priceInr)}
                  </span>
                </div>
                <h3 className="mt-1 font-display text-sm font-semibold text-zinc-900 dark:text-white">
                  {rec.phone.name}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-zinc-600 dark:text-zinc-300">
                  {rec.reason}
                </p>
              </div>

              <div className="mt-4 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onSelectDetails(rec.phone)}
                  className="flex-1 rounded-lg bg-violet-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-violet-500"
                >
                  View Specs
                </button>
                <button
                  type="button"
                  onClick={() => onToggleCompare(rec.phone.id)}
                  className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-semibold text-zinc-700 hover:border-violet-400 dark:border-zinc-800 dark:text-zinc-200"
                >
                  {comparedIds.includes(rec.phone.id) ? 'Added' : 'Compare'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Brand-Wise Price Comparison Table */}
      <section aria-labelledby="brand-table-heading">
        <h2 id="brand-table-heading" className="font-display text-xl font-bold text-zinc-900 dark:text-white">
          Brand-Wise Price &amp; Specification Comparison
        </h2>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          Aggregated minimum, average, and maximum prices alongside average memory and battery capacity.
        </p>

        <div className="mt-4 overflow-x-auto rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800/80 dark:bg-[#0D0D12]">
          <table className="w-full min-w-[700px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-zinc-200 bg-zinc-50 text-xs font-semibold text-zinc-600 dark:border-zinc-800 dark:bg-[#050507] dark:text-zinc-400">
                <th className="px-4 py-3">Brand</th>
                <th className="px-4 py-3 text-right">Models</th>
                <th className="px-4 py-3 text-right">Min Price</th>
                <th className="px-4 py-3 text-right">Avg Price</th>
                <th className="px-4 py-3 text-right">Max Price</th>
                <th className="px-4 py-3 text-right">Avg RAM</th>
                <th className="px-4 py-3 text-right">Avg Battery</th>
                <th className="px-4 py-3 text-right">5G Models</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
              {brandComparison.map((row) => (
                <tr
                  key={row.brand}
                  className="transition-colors hover:bg-zinc-50/80 dark:hover:bg-[#14141C]"
                >
                  <td className="px-4 py-3 font-display font-semibold text-zinc-900 dark:text-white">
                    {row.brand}
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums text-zinc-700 dark:text-zinc-300">
                    {row.count}
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums text-zinc-700 dark:text-zinc-300">
                    {formatInr(row.minPrice)}
                  </td>
                  <td className="px-4 py-3 text-right font-mono font-semibold tabular-nums text-violet-700 dark:text-violet-400">
                    {formatInr(row.avgPrice)}
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums text-zinc-700 dark:text-zinc-300">
                    {formatInr(row.maxPrice)}
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums text-zinc-700 dark:text-zinc-300">
                    {row.avgRamGb} GB
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums text-zinc-700 dark:text-zinc-300">
                    {row.avgBatteryMah.toLocaleString('en-IN')} mAh
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums text-zinc-700 dark:text-zinc-300">
                    {row.fiveGCount} / {row.count}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
