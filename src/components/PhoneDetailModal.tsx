import React, { useEffect, useMemo } from 'react';
import { ArrowLeftRight, Check, Heart, X } from 'lucide-react';
import { Smartphone } from '../types/smartphone';
import { formatInr, getPriceBracket } from '../utils/analytics';
import { SmartphoneVisual } from './SmartphoneVisual';

interface PhoneDetailModalProps {
  phone: Smartphone | null;
  allPhones: Smartphone[];
  isCompared: boolean;
  isFavorite: boolean;
  onClose: () => void;
  onSelectPhone: (phone: Smartphone) => void;
  onToggleCompare: (phoneId: string) => void;
  onToggleFavorite: (phoneId: string) => void;
}

export const PhoneDetailModal: React.FC<PhoneDetailModalProps> = ({
  phone,
  allPhones,
  isCompared,
  isFavorite,
  onClose,
  onSelectPhone,
  onToggleCompare,
  onToggleFavorite,
}) => {
  useEffect(() => {
    if (!phone) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [phone, onClose]);

  const similarPhones = useMemo(() => {
    if (!phone) return [];
    const bracket = getPriceBracket(phone.priceInr);
    return allPhones
      .filter((p) => p.id !== phone.id && getPriceBracket(p.priceInr) === bracket)
      .slice(0, 3);
  }, [phone, allPhones]);

  if (!phone) return null;

  const specs: { label: string; value: string }[] = [
    { label: 'Brand', value: phone.brand },
    { label: 'Model Number', value: phone.model },
    { label: 'Sample Price (INR)', value: formatInr(phone.priceInr) },
    { label: 'RAM Capacity', value: `${phone.ramGb} GB` },
    { label: 'Internal Storage', value: `${phone.storageGb} GB` },
    { label: 'Processor', value: `${phone.processor} (${phone.processorTier})` },
    { label: 'Battery Capacity', value: `${phone.batteryMah.toLocaleString('en-IN')} mAh` },
    { label: 'Display Size & Panel', value: `${phone.displaySizeInches}" ${phone.displayType}` },
    { label: 'Camera Specifications', value: phone.cameraSpecs },
    { label: 'Operating System', value: phone.os },
    { label: '5G Support', value: phone.supports5g ? 'Yes (5G Supported)' : 'No (4G LTE)' },
    { label: 'Release Year', value: String(phone.releaseYear) },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-zinc-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-[#0D0D12]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-zinc-200 bg-white/95 px-6 py-4 backdrop-blur-xs dark:border-zinc-800 dark:bg-[#0D0D12]/95">
          <div>
            <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              {phone.brand} · {phone.model} · Released {phone.releaseYear}
            </p>
            <h2
              id="detail-modal-title"
              className="font-display text-xl font-bold text-zinc-900 dark:text-white"
            >
              {phone.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close specifications modal"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body Content */}
        <div className="p-6">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
            {/* Left Visual & Actions */}
            <div className="space-y-4 md:col-span-5">
              <div className="aspect-[4/3] overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800">
                <SmartphoneVisual phone={phone} className="h-full w-full" />
              </div>

              <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-[#14141C]">
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Demonstration Reference Price
                </p>
                <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-violet-700 dark:text-violet-400">
                  {formatInr(phone.priceInr)}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-zinc-600 dark:text-zinc-300">
                  {phone.description}
                </p>

                <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => onToggleCompare(phone.id)}
                    aria-pressed={isCompared}
                    className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold transition-colors ${
                      isCompared
                        ? 'bg-purple-600 text-white hover:bg-purple-500'
                        : 'bg-violet-600 text-white hover:bg-violet-500'
                    }`}
                  >
                    {isCompared ? <Check className="h-4 w-4" /> : <ArrowLeftRight className="h-4 w-4" />}
                    <span>{isCompared ? 'Added to Compare' : 'Add to Compare'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleFavorite(phone.id)}
                    aria-pressed={isFavorite}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-4 py-2.5 text-xs font-semibold transition-colors ${
                      isFavorite
                        ? 'border-violet-600 bg-violet-50 text-violet-700 dark:border-violet-500 dark:bg-violet-950/60 dark:text-violet-300'
                        : 'border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-[#0D0D12] dark:text-zinc-200'
                    }`}
                  >
                    <Heart className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} />
                    <span>{isFavorite ? 'Saved' : 'Favorite'}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Right Full Technical Specs Table */}
            <div className="md:col-span-7">
              <h3 className="font-display text-base font-semibold text-zinc-900 dark:text-white">
                Complete Technical Specifications
              </h3>
              <dl className="mt-3 divide-y divide-zinc-100 rounded-xl border border-zinc-200 bg-white dark:divide-zinc-800/80 dark:border-zinc-800 dark:bg-[#09090D]">
                {specs.map((spec) => (
                  <div
                    key={spec.label}
                    className="grid grid-cols-1 gap-1 px-4 py-2.5 sm:grid-cols-12 sm:gap-4"
                  >
                    <dt className="text-xs font-medium text-zinc-500 sm:col-span-5 dark:text-zinc-400">
                      {spec.label}
                    </dt>
                    <dd className="text-xs font-semibold text-zinc-900 sm:col-span-7 dark:text-zinc-100">
                      {spec.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          {/* Similar Smartphones in Same Price Tier */}
          {similarPhones.length > 0 && (
            <div className="mt-8 border-t border-zinc-200 pt-6 dark:border-zinc-800">
              <h3 className="font-display text-sm font-semibold text-zinc-900 dark:text-white">
                Alternatives in the Same Price Bracket
              </h3>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {similarPhones.map((alt) => (
                  <button
                    key={alt.id}
                    type="button"
                    onClick={() => onSelectPhone(alt)}
                    className="flex flex-col rounded-xl border border-zinc-200 p-3 text-left transition-colors hover:border-violet-400 dark:border-zinc-800 dark:hover:border-violet-500"
                  >
                    <span className="text-xs text-zinc-500 dark:text-zinc-400">{alt.brand}</span>
                    <span className="mt-0.5 font-display text-sm font-semibold text-zinc-900 dark:text-white">
                      {alt.name}
                    </span>
                    <span className="mt-1 font-mono text-xs font-semibold tabular-nums text-violet-700 dark:text-violet-400">
                      {formatInr(alt.priceInr)} · {alt.ramGb}G/{alt.storageGb}G
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
