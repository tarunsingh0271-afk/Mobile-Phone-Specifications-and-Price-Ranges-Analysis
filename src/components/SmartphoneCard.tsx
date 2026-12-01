import React from 'react';
import { ArrowLeftRight, Check, Heart } from 'lucide-react';
import { Smartphone } from '../types/smartphone';
import { formatInr } from '../utils/analytics';
import { SmartphoneVisual } from './SmartphoneVisual';

interface SmartphoneCardProps {
  phone: Smartphone;
  isCompared: boolean;
  isFavorite: boolean;
  onSelectDetails: (phone: Smartphone) => void;
  onToggleCompare: (phoneId: string) => void;
  onToggleFavorite: (phoneId: string) => void;
}

export const SmartphoneCard: React.FC<SmartphoneCardProps> = ({
  phone,
  isCompared,
  isFavorite,
  onSelectDetails,
  onToggleCompare,
  onToggleFavorite,
}) => {
  return (
    <article
      className="group flex flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-violet-400 hover:shadow-md dark:border-zinc-800/80 dark:bg-[#0D0D12] dark:hover:border-violet-500"
      data-testid={`phone-card-${phone.id}`}
    >
      {/* Visual container */}
      <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-zinc-100 dark:border-zinc-800/80">
        <SmartphoneVisual phone={phone} className="h-full w-full" />
        <button
          type="button"
          onClick={() => onToggleFavorite(phone.id)}
          aria-label={
            isFavorite
              ? `Remove ${phone.name} from favorites`
              : `Add ${phone.name} to favorites`
          }
          aria-pressed={isFavorite}
          className={`absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-lg border transition-colors focus-visible:outline-2 focus-visible:outline-violet-500 ${
            isFavorite
              ? 'border-violet-500 bg-violet-600 text-white'
              : 'border-zinc-200/90 bg-white/90 text-zinc-600 hover:bg-white hover:text-violet-600 dark:border-zinc-700 dark:bg-black/80 dark:text-zinc-300 dark:hover:border-violet-500 dark:hover:text-violet-400'
          }`}
        >
          <Heart className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* Card body */}
      <div className="flex flex-1 flex-col p-5">
        {/* Clean unboxed metadata kicker (zero pills) */}
        <div className="flex items-center gap-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400">
          <span>{phone.brand}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{phone.releaseYear}</span>
          <span aria-hidden="true">·</span>
          <span>{phone.supports5g ? '5G' : '4G LTE'}</span>
        </div>

        <div className="mt-1.5 flex items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-base font-semibold leading-snug text-zinc-900 dark:text-zinc-50">
              {phone.name}
            </h3>
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
              {phone.model} · {phone.processorTier}
            </p>
          </div>
          <p className="font-mono text-base font-semibold whitespace-nowrap tabular-nums text-violet-700 dark:text-violet-400">
            {formatInr(phone.priceInr)}
          </p>
        </div>

        {/* Clean hairline spec rows */}
        <dl className="mt-4 grid grid-cols-3 gap-2 border-t border-zinc-100 pt-3 text-xs dark:border-zinc-800/80">
          <div>
            <dt className="text-zinc-500 dark:text-zinc-400">Memory</dt>
            <dd className="mt-0.5 font-mono font-medium tabular-nums text-zinc-800 dark:text-zinc-200">
              {phone.ramGb}G / {phone.storageGb}G
            </dd>
          </div>
          <div>
            <dt className="text-zinc-500 dark:text-zinc-400">Battery</dt>
            <dd className="mt-0.5 font-mono font-medium tabular-nums text-zinc-800 dark:text-zinc-200">
              {phone.batteryMah} mAh
            </dd>
          </div>
          <div>
            <dt className="text-zinc-500 dark:text-zinc-400">Camera</dt>
            <dd className="mt-0.5 font-mono font-medium tabular-nums text-zinc-800 dark:text-zinc-200">
              {phone.cameraMp} MP
            </dd>
          </div>
        </dl>

        <p className="mt-3 truncate text-xs text-zinc-500 dark:text-zinc-400" title={phone.processor}>
          {phone.processor} · {phone.displaySizeInches}&quot; {phone.displayType}
        </p>

        {/* Actions */}
        <div className="mt-auto flex items-center gap-2 pt-4">
          <button
            type="button"
            onClick={() => onSelectDetails(phone)}
            className="flex-1 rounded-lg bg-violet-600 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-violet-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500 whitespace-nowrap"
          >
            View Specs
          </button>
          <button
            type="button"
            onClick={() => onToggleCompare(phone.id)}
            aria-pressed={isCompared}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500 ${
              isCompared
                ? 'border-violet-500 bg-violet-50 text-violet-700 dark:border-violet-500 dark:bg-violet-950/60 dark:text-violet-300'
                : 'border-zinc-200 bg-white text-zinc-700 hover:border-violet-400 hover:text-violet-700 dark:border-zinc-800 dark:bg-[#14141C] dark:text-zinc-200 dark:hover:border-violet-500'
            }`}
          >
            {isCompared ? <Check className="h-3.5 w-3.5" /> : <ArrowLeftRight className="h-3.5 w-3.5" />}
            <span>{isCompared ? 'Added' : 'Compare'}</span>
          </button>
        </div>
      </div>
    </article>
  );
};
