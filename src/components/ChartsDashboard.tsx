import React, { useMemo, useState } from 'react';
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  type ChartOptions,
} from 'chart.js';
import { Bar, Doughnut, Line, Pie } from 'react-chartjs-2';
import { Download } from 'lucide-react';
import { BracketAnalysis, BrandAnalysis, Smartphone } from '../types/smartphone';
import { formatInr, generateCsvReport } from '../utils/analytics';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface ChartsDashboardProps {
  phones: Smartphone[];
  priceRanges: BracketAnalysis[];
  brandComparison: BrandAnalysis[];
  isDark: boolean;
}

const CHART_PALETTE = [
  '#7c3aed', // Violet 600
  '#a855f7', // Purple 500
  '#6d28d9', // Violet 700
  '#c084fc', // Purple 400
  '#5b21b6', // Violet 800
  '#9333ea', // Purple 600
  '#8b5cf6', // Violet 500
  '#d8b4fe', // Purple 300
  '#4c1d95', // Violet 900
  '#e879f9', // Fuchsia 400
];

export const ChartsDashboard: React.FC<ChartsDashboardProps> = ({
  phones,
  priceRanges,
  brandComparison,
  isDark,
}) => {
  const [lineBrandFilter, setLineBrandFilter] = useState<string>('all');

  const textColor = isDark ? '#d4d4d8' : '#3f3f46';
  const gridColor = isDark ? 'rgba(161, 161, 170, 0.14)' : 'rgba(24, 24, 27, 0.08)';

  const brandsList = useMemo(
    () => brandComparison.map((b) => b.brand),
    [brandComparison]
  );

  // 1. Bar Chart – Smartphone prices by brand
  const brandPricesData = useMemo(
    () => ({
      labels: brandComparison.map((b) => b.brand),
      datasets: [
        {
          label: 'Average Price (₹)',
          data: brandComparison.map((b) => b.avgPrice),
          backgroundColor: '#7c3aed',
          borderRadius: 6,
        },
        {
          label: 'Max Price (₹)',
          data: brandComparison.map((b) => b.maxPrice),
          backgroundColor: '#c084fc',
          borderRadius: 6,
        },
      ],
    }),
    [brandComparison]
  );

  const priceBarOptions: ChartOptions<'bar'> = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'top',
          labels: { color: textColor, boxWidth: 12, usePointStyle: true },
        },
        tooltip: {
          callbacks: {
            label: (ctx) => `${ctx.dataset.label}: ${formatInr(Number(ctx.raw) || 0)}`,
          },
        },
      },
      scales: {
        x: {
          ticks: { color: textColor },
          grid: { display: false },
        },
        y: {
          ticks: {
            color: textColor,
            callback: (val) => `₹${Math.round(Number(val) / 1000)}k`,
          },
          grid: { color: gridColor },
        },
      },
    }),
    [textColor, gridColor]
  );

  // 2. Pie Chart – Smartphone distribution by price range
  const pricePieData = useMemo(
    () => ({
      labels: priceRanges.map((r) => r.label),
      datasets: [
        {
          label: 'Models',
          data: priceRanges.map((r) => r.count),
          backgroundColor: CHART_PALETTE.slice(0, priceRanges.length),
          borderColor: isDark ? '#0d0d12' : '#ffffff',
          borderWidth: 2,
        },
      ],
    }),
    [priceRanges, isDark]
  );

  const pieOptions: ChartOptions<'pie'> = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'right',
          labels: { color: textColor, boxWidth: 12, padding: 14 },
        },
      },
    }),
    [textColor]
  );

  // 3. Line Chart – Smartphone price comparison
  const linePhones = useMemo(() => {
    const filtered =
      lineBrandFilter === 'all'
        ? phones
        : phones.filter((p) => p.brand === lineBrandFilter);
    return [...filtered].sort((a, b) => a.priceInr - b.priceInr);
  }, [phones, lineBrandFilter]);

  const priceLineData = useMemo(
    () => ({
      labels: linePhones.map((p) => p.name.replace(/Samsung Galaxy |Apple |Motorola |Realme /g, '')),
      datasets: [
        {
          label: 'Model Price (₹)',
          data: linePhones.map((p) => p.priceInr),
          borderColor: '#8b5cf6',
          backgroundColor: isDark ? 'rgba(139, 92, 246, 0.22)' : 'rgba(124, 58, 237, 0.14)',
          pointBackgroundColor: '#a855f7',
          pointRadius: 4,
          pointHoverRadius: 6,
          fill: true,
          tension: 0.28,
        },
      ],
    }),
    [linePhones, isDark]
  );

  const lineOptions: ChartOptions<'line'> = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: true,
          labels: { color: textColor },
        },
        tooltip: {
          callbacks: {
            label: (ctx) => `Price: ${formatInr(Number(ctx.raw) || 0)}`,
          },
        },
      },
      scales: {
        x: {
          ticks: {
            color: textColor,
            maxRotation: 40,
            minRotation: 25,
            font: { size: 10 },
          },
          grid: { display: false },
        },
        y: {
          ticks: {
            color: textColor,
            callback: (val) => `₹${Math.round(Number(val) / 1000)}k`,
          },
          grid: { color: gridColor },
        },
      },
    }),
    [textColor, gridColor]
  );

  // 4. Doughnut Chart – Brand market distribution
  const brandDoughnutData = useMemo(
    () => ({
      labels: brandComparison.map((b) => `${b.brand} (${b.count})`),
      datasets: [
        {
          label: 'Models in Catalog',
          data: brandComparison.map((b) => b.count),
          backgroundColor: CHART_PALETTE,
          borderColor: isDark ? '#0d0d12' : '#ffffff',
          borderWidth: 2,
        },
      ],
    }),
    [brandComparison, isDark]
  );

  const doughnutOptions: ChartOptions<'doughnut'> = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      cutout: '58%',
      plugins: {
        legend: {
          position: 'right',
          labels: { color: textColor, boxWidth: 12, padding: 12 },
        },
      },
    }),
    [textColor]
  );

  // 5. Bar Chart – RAM and storage comparison
  const ramStorageData = useMemo(
    () => ({
      labels: brandComparison.map((b) => b.brand),
      datasets: [
        {
          label: 'Avg RAM (GB)',
          data: brandComparison.map((b) => b.avgRamGb),
          backgroundColor: '#7c3aed',
          borderRadius: 6,
          yAxisID: 'y',
        },
        {
          label: 'Avg Storage (GB)',
          data: brandComparison.map((b) => b.avgStorageGb),
          backgroundColor: '#c084fc',
          borderRadius: 6,
          yAxisID: 'y1',
        },
      ],
    }),
    [brandComparison]
  );

  const ramStorageOptions: ChartOptions<'bar'> = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'top',
          labels: { color: textColor, boxWidth: 12, usePointStyle: true },
        },
      },
      scales: {
        x: {
          ticks: { color: textColor },
          grid: { display: false },
        },
        y: {
          type: 'linear',
          position: 'left',
          title: { display: true, text: 'RAM (GB)', color: textColor },
          ticks: { color: textColor },
          grid: { color: gridColor },
        },
        y1: {
          type: 'linear',
          position: 'right',
          title: { display: true, text: 'Storage (GB)', color: textColor },
          ticks: { color: textColor },
          grid: { drawOnChartArea: false },
        },
      },
    }),
    [textColor, gridColor]
  );

  const handleDownloadCsv = () => {
    const csv = generateCsvReport(phones);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'mobilescope-analytics-data.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-zinc-900 sm:text-3xl dark:text-white">
            Data Visualization Dashboard
          </h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Five interactive analytical views comparing brand pricing, tier distribution, and memory specs.
          </p>
        </div>

        <button
          type="button"
          onClick={handleDownloadCsv}
          className="inline-flex items-center gap-2 rounded-xl border border-zinc-300 bg-white px-4 py-2.5 text-xs font-semibold text-zinc-800 transition-colors hover:border-violet-400 dark:border-zinc-800 dark:bg-[#0D0D12] dark:text-zinc-100 dark:hover:border-violet-500 whitespace-nowrap shrink-0"
        >
          <Download className="h-4 w-4" />
          <span>Export Dataset CSV</span>
        </button>
      </div>

      {/* Row 1: Chart 1 (Bar: Brand Prices) + Chart 2 (Pie: Price Range Distribution) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section
          aria-labelledby="chart-brand-prices"
          className="rounded-2xl border border-zinc-200 bg-white p-6 lg:col-span-7 dark:border-zinc-800/80 dark:bg-[#0D0D12]"
        >
          <h2 id="chart-brand-prices" className="font-display text-base font-semibold text-zinc-900 dark:text-white">
            01. Smartphone Prices by Brand
          </h2>
          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
            Average and maximum INR price comparison across manufacturers
          </p>
          <div className="mt-4 h-72 w-full" data-testid="chart-brand-prices">
            <Bar data={brandPricesData} options={priceBarOptions} />
          </div>
        </section>

        <section
          aria-labelledby="chart-price-pie"
          className="rounded-2xl border border-zinc-200 bg-white p-6 lg:col-span-5 dark:border-zinc-800/80 dark:bg-[#0D0D12]"
        >
          <h2 id="chart-price-pie" className="font-display text-base font-semibold text-zinc-900 dark:text-white">
            02. Distribution by Price Range
          </h2>
          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
            Number of smartphone models across the six budget tiers
          </p>
          <div className="mt-4 h-72 w-full" data-testid="chart-price-pie">
            <Pie data={pricePieData} options={pieOptions} />
          </div>
        </section>
      </div>

      {/* Row 2: Chart 3 (Line: Price Comparison) */}
      <section
        aria-labelledby="chart-price-line"
        className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800/80 dark:bg-[#0D0D12]"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 id="chart-price-line" className="font-display text-base font-semibold text-zinc-900 dark:text-white">
              03. Smartphone Price Comparison Curve
            </h2>
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
              Models ordered from entry-level to flagship pricing
            </p>
          </div>
          <div className="flex items-center gap-2">
            <label htmlFor="line-brand-filter" className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Filter curve:
            </label>
            <select
              id="line-brand-filter"
              value={lineBrandFilter}
              onChange={(e) => setLineBrandFilter(e.target.value)}
              className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-900 dark:border-zinc-800 dark:bg-[#050507] dark:text-zinc-100"
            >
              <option value="all">All Brands ({phones.length})</option>
              {brandsList.map((brand) => (
                <option key={brand} value={brand}>
                  {brand}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="mt-4 h-80 w-full" data-testid="chart-price-line">
          <Line data={priceLineData} options={lineOptions} />
        </div>
      </section>

      {/* Row 3: Chart 4 (Doughnut: Brand Market Distribution) + Chart 5 (Bar: RAM & Storage) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section
          aria-labelledby="chart-brand-doughnut"
          className="rounded-2xl border border-zinc-200 bg-white p-6 lg:col-span-5 dark:border-zinc-800/80 dark:bg-[#0D0D12]"
        >
          <h2 id="chart-brand-doughnut" className="font-display text-base font-semibold text-zinc-900 dark:text-white">
            04. Brand Catalog Distribution
          </h2>
          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
            Share of models represented per manufacturer
          </p>
          <div className="mt-4 h-72 w-full" data-testid="chart-brand-doughnut">
            <Doughnut data={brandDoughnutData} options={doughnutOptions} />
          </div>
        </section>

        <section
          aria-labelledby="chart-ram-storage"
          className="rounded-2xl border border-zinc-200 bg-white p-6 lg:col-span-7 dark:border-zinc-800/80 dark:bg-[#0D0D12]"
        >
          <h2 id="chart-ram-storage" className="font-display text-base font-semibold text-zinc-900 dark:text-white">
            05. RAM and Storage Comparison
          </h2>
          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
            Average RAM (GB, left axis) and internal storage (GB, right axis) by brand
          </p>
          <div className="mt-4 h-72 w-full" data-testid="chart-ram-storage">
            <Bar data={ramStorageData} options={ramStorageOptions} />
          </div>
        </section>
      </div>
    </div>
  );
};
