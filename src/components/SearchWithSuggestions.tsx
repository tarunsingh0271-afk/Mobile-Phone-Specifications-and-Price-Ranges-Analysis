import React, { useMemo, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import { Smartphone } from '../types/smartphone';
import { formatInr } from '../utils/analytics';

interface SearchWithSuggestionsProps {
  phones: Smartphone[];
  value: string;
  onChange: (value: string) => void;
  onSelectPhone: (phone: Smartphone) => void;
  onSubmitQuery?: (query: string) => void;
  placeholder?: string;
  inputId?: string;
}

export const SearchWithSuggestions: React.FC<SearchWithSuggestionsProps> = ({
  phones,
  value,
  onChange,
  onSelectPhone,
  onSubmitQuery,
  placeholder = 'Search by smartphone name, brand, or chipset...',
  inputId = 'smartphone-search-input',
}) => {
  const [focused, setFocused] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const suggestions = useMemo(() => {
    const q = value.trim().toLowerCase();
    if (!q) return [];
    return phones
      .filter((p) => {
        const hay = `${p.name} ${p.brand} ${p.model} ${p.processor}`.toLowerCase();
        return hay.includes(q);
      })
      .slice(0, 6);
  }, [phones, value]);

  const showDropdown = focused && value.trim().length > 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFocused(false);
    if (onSubmitQuery) {
      onSubmitQuery(value);
    }
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <form onSubmit={handleSubmit} role="search" className="relative">
        <label htmlFor={inputId} className="sr-only">
          Search smartphones by name or brand
        </label>
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400"
        />
        <input
          id={inputId}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => {
            // Delay close slightly so suggestion button click registers cleanly
            setTimeout(() => setFocused(false), 160);
          }}
          placeholder={placeholder}
          autoComplete="off"
          className="w-full rounded-xl border border-zinc-200 bg-white py-3 pr-10 pl-10 text-sm text-zinc-900 placeholder-zinc-400 transition-colors focus:border-violet-600 focus:outline-none dark:border-zinc-800 dark:bg-[#0D0D12] dark:text-zinc-100 dark:placeholder-zinc-500 dark:focus:border-violet-500"
        />
        {value.length > 0 && (
          <button
            type="button"
            onClick={() => onChange('')}
            aria-label="Clear search query"
            className="absolute top-1/2 right-3 -translate-y-1/2 rounded-md p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </form>

      {showDropdown && (
        <div
          role="listbox"
          aria-label="Search suggestions"
          className="absolute right-0 left-0 z-30 mt-2 overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-lg dark:border-zinc-800 dark:bg-[#0D0D12]"
        >
          {suggestions.length === 0 ? (
            <div className="px-4 py-3 text-xs text-zinc-500 dark:text-zinc-400">
              No models match &ldquo;{value.trim()}&rdquo;
            </div>
          ) : (
            <ul className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
              {suggestions.map((phone) => (
                <li key={phone.id}>
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      setFocused(false);
                      onSelectPhone(phone);
                    }}
                    className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left transition-colors hover:bg-violet-50/70 dark:hover:bg-violet-950/40"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">
                        {phone.name}
                      </p>
                      <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                        {phone.brand} · {phone.ramGb} GB / {phone.storageGb} GB · {phone.processor}
                      </p>
                    </div>
                    <span className="font-mono text-xs font-semibold whitespace-nowrap tabular-nums text-violet-700 dark:text-violet-400">
                      {formatInr(phone.priceInr)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
};
