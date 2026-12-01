import React, { useMemo, useState } from 'react';
import { Award, Plus, Trash2 } from 'lucide-react';
import { Smartphone } from '../types/smartphone';
import { computeComparisonWinners, formatInr } from '../utils/analytics';
import { SmartphoneVisual } from './SmartphoneVisual';

interface CompareViewProps {
  phones: Smartphone[];
  comparedIds: string[];
  onAddCompare: (phoneId: string) => void;
  onRemoveCompare: (phoneId: string) => void;
  onSetCompareIds: (ids: string[]) => void;
  onClearCompare: () => void;
  onSelectDetails: (phone: Smartphone) => void;
}

export const CompareView: React.FC<CompareViewProps> = ({
  phones,
  comparedIds,
  onAddCompare,
  onRemoveCompare,
  onSetCompareIds,
  onClearCompare,
  onSelectDetails,
}) => {
  const [pickerValue, setPickerValue] = useState('');

  const selectedPhones = useMemo(
    () =>
      comparedIds
        .map((id) => phones.find((p) => p.id === id))
        .filter((p): p is Smartphone => Boolean(p)),
    [phones, comparedIds]
  );

  const availableToAdd = useMemo(
    () => phones.filter((p) => !comparedIds.includes(p.id)),
    [phones, comparedIds]
  );

  const winners = useMemo(
    () => computeComparisonWinners(selectedPhones),
    [selectedPhones]
  );

  const handleAddFromPicker = (id: string) => {
    if (!id) return;
    onAddCompare(id);
    setPickerValue('');
  };

  const renderCell = (
    phoneId: string,
    value: string,
    isWinner: boolean,
    winnerLabel = 'Best Value'
  ) => (
    <td
      key={phoneId}
      className={`px-4 py-3.5 align-top text-xs ${
        isWinner && selectedPhones.length >= 2
          ? 'bg-violet-50/80 font-semibold text-violet-950 dark:bg-violet-950/40 dark:text-violet-100'
          : 'text-zinc-700 dark:text-zinc-300'
      }`}
    >
      <div className="flex flex-col gap-1">
        <span>{value}</span>
        {isWinner && selectedPhones.length >= 2 && (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-violet-700 dark:text-violet-300">
            <Award className="h-3 w-3 shrink-0" />
            <span>{winnerLabel}</span>
          </span>
        )}
      </div>
    </td>
  );

  return (
    <div className="space-y-8">
      {/* Header & Controls */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-zinc-900 sm:text-3xl dark:text-white">
            Side-by-Side Smartphone Comparison
          </h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Compare up to 4 smartphones across price, memory, chipset, battery, camera, and 5G support.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {selectedPhones.length < 4 && (
            <div className="flex items-center gap-2">
              <label htmlFor="compare-phone-picker" className="sr-only">
                Add smartphone to comparison
              </label>
              <select
                id="compare-phone-picker"
                value={pickerValue}
                onChange={(e) => handleAddFromPicker(e.target.value)}
                className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-900 dark:border-zinc-800 dark:bg-[#0D0D12] dark:text-zinc-100"
              >
                <option value="">+ Add smartphone to compare...</option>
                {availableToAdd.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({formatInr(p.priceInr)})
                  </option>
                ))}
              </select>
            </div>
          )}

          {selectedPhones.length > 0 && (
            <button
              type="button"
              onClick={onClearCompare}
              className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-700 hover:border-red-300 hover:text-red-600 dark:border-zinc-800 dark:bg-[#0D0D12] dark:text-zinc-300"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Clear All</span>
            </button>
          )}
        </div>
      </div>

      {/* Empty or Single-Phone Guidance */}
      {selectedPhones.length < 2 && (
        <div className="rounded-2xl border border-zinc-200 bg-zinc-50/80 p-6 dark:border-zinc-800/80 dark:bg-[#0D0D12]">
          <h2 className="font-display text-base font-semibold text-zinc-900 dark:text-white">
            {selectedPhones.length === 0
              ? 'Select at least 2 smartphones to start comparing'
              : 'Add 1 more smartphone to highlight best-value winners'}
          </h2>
          <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
            Use the selector above or load one of the quick comparison presets below:
          </p>
          <div className="mt-4 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() =>
                onSetCompareIds([
                  'apple-iphone-16-pro',
                  'samsung-galaxy-s24-ultra',
                  'xiaomi-14-ultra',
                ])
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-500"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Compare Flagships (iPhone 16 Pro vs S24 Ultra vs Xiaomi 14 Ultra)</span>
            </button>
            <button
              type="button"
              onClick={() =>
                onSetCompareIds([
                  'oneplus-nord-ce-4',
                  'motorola-edge-50-pro',
                  'redmi-note-13-pro-plus',
                ])
              }
              className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-300 bg-white px-4 py-2 text-xs font-semibold text-zinc-800 hover:border-violet-400 dark:border-zinc-800 dark:bg-[#14141C] dark:text-zinc-100"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Compare ₹25K–₹30K Midrange</span>
            </button>
          </div>
        </div>
      )}

      {/* Comparison Matrix */}
      {selectedPhones.length > 0 && (
        <div className="overflow-x-auto rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800/80 dark:bg-[#0D0D12]">
          <table className="w-full min-w-[720px] table-fixed border-collapse text-left">
            <thead>
              <tr className="border-b border-zinc-200 dark:border-zinc-800">
                <th className="w-44 bg-zinc-50 p-4 align-bottom text-xs font-semibold text-zinc-600 dark:bg-[#050507] dark:text-zinc-400">
                  Specification
                </th>
                {selectedPhones.map((phone) => (
                  <th key={phone.id} className="p-4 align-top">
                    <div className="space-y-3">
                      <div className="aspect-[4/3] w-full overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800">
                        <SmartphoneVisual phone={phone} compact className="h-full w-full" />
                      </div>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                            {phone.brand} · {phone.model}
                          </p>
                          <button
                            type="button"
                            onClick={() => onSelectDetails(phone)}
                            className="mt-0.5 text-left font-display text-sm font-bold text-zinc-900 hover:text-violet-700 dark:text-white dark:hover:text-violet-400"
                          >
                            {phone.name}
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveCompare(phone.id)}
                          aria-label={`Remove ${phone.name} from comparison`}
                          className="rounded-lg border border-zinc-200 p-1.5 text-zinc-500 hover:border-red-300 hover:text-red-600 dark:border-zinc-800 dark:text-zinc-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
              <tr>
                <th scope="row" className="bg-zinc-50 px-4 py-3.5 text-xs font-semibold text-zinc-600 dark:bg-[#050507] dark:text-zinc-400">
                  Price (₹)
                </th>
                {selectedPhones.map((p) =>
                  renderCell(
                    p.id,
                    formatInr(p.priceInr),
                    winners.lowestPriceIds.includes(p.id),
                    'Lowest Price'
                  )
                )}
              </tr>

              <tr>
                <th scope="row" className="bg-zinc-50 px-4 py-3.5 text-xs font-semibold text-zinc-600 dark:bg-[#050507] dark:text-zinc-400">
                  RAM
                </th>
                {selectedPhones.map((p) =>
                  renderCell(
                    p.id,
                    `${p.ramGb} GB`,
                    winners.highestRamIds.includes(p.id),
                    'Highest RAM'
                  )
                )}
              </tr>

              <tr>
                <th scope="row" className="bg-zinc-50 px-4 py-3.5 text-xs font-semibold text-zinc-600 dark:bg-[#050507] dark:text-zinc-400">
                  Internal Storage
                </th>
                {selectedPhones.map((p) =>
                  renderCell(
                    p.id,
                    `${p.storageGb} GB`,
                    winners.highestStorageIds.includes(p.id),
                    'Largest Storage'
                  )
                )}
              </tr>

              <tr>
                <th scope="row" className="bg-zinc-50 px-4 py-3.5 text-xs font-semibold text-zinc-600 dark:bg-[#050507] dark:text-zinc-400">
                  Processor
                </th>
                {selectedPhones.map((p) =>
                  renderCell(
                    p.id,
                    `${p.processor} (${p.processorTier})`,
                    winners.topProcessorIds.includes(p.id),
                    'Top Chipset'
                  )
                )}
              </tr>

              <tr>
                <th scope="row" className="bg-zinc-50 px-4 py-3.5 text-xs font-semibold text-zinc-600 dark:bg-[#050507] dark:text-zinc-400">
                  Battery Capacity
                </th>
                {selectedPhones.map((p) =>
                  renderCell(
                    p.id,
                    `${p.batteryMah.toLocaleString('en-IN')} mAh`,
                    winners.highestBatteryIds.includes(p.id),
                    'Largest Battery'
                  )
                )}
              </tr>

              <tr>
                <th scope="row" className="bg-zinc-50 px-4 py-3.5 text-xs font-semibold text-zinc-600 dark:bg-[#050507] dark:text-zinc-400">
                  Camera System
                </th>
                {selectedPhones.map((p) =>
                  renderCell(
                    p.id,
                    p.cameraSpecs,
                    winners.highestCameraIds.includes(p.id),
                    'Highest Resolution'
                  )
                )}
              </tr>

              <tr>
                <th scope="row" className="bg-zinc-50 px-4 py-3.5 text-xs font-semibold text-zinc-600 dark:bg-[#050507] dark:text-zinc-400">
                  Display
                </th>
                {selectedPhones.map((p) =>
                  renderCell(
                    p.id,
                    `${p.displaySizeInches}" ${p.displayType}`,
                    winners.largestDisplayIds.includes(p.id),
                    'Largest Display'
                  )
                )}
              </tr>

              <tr>
                <th scope="row" className="bg-zinc-50 px-4 py-3.5 text-xs font-semibold text-zinc-600 dark:bg-[#050507] dark:text-zinc-400">
                  Operating System
                </th>
                {selectedPhones.map((p) =>
                  renderCell(p.id, p.os, false)
                )}
              </tr>

              <tr>
                <th scope="row" className="bg-zinc-50 px-4 py-3.5 text-xs font-semibold text-zinc-600 dark:bg-[#050507] dark:text-zinc-400">
                  5G Availability
                </th>
                {selectedPhones.map((p) =>
                  renderCell(
                    p.id,
                    p.supports5g ? 'Yes (5G)' : 'No (4G LTE)',
                    p.supports5g && winners.fiveGIds.length < selectedPhones.length,
                    '5G Supported'
                  )
                )}
              </tr>

              <tr>
                <th scope="row" className="bg-zinc-50 px-4 py-3.5 text-xs font-semibold text-zinc-600 dark:bg-[#050507] dark:text-zinc-400">
                  Release Year
                </th>
                {selectedPhones.map((p) =>
                  renderCell(p.id, String(p.releaseYear), false)
                )}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
