import React, { useEffect, useState } from 'react';
import { Smartphone } from '../types/smartphone';

interface SmartphoneVisualProps {
  phone: Smartphone;
  className?: string;
  compact?: boolean;
}

/**
 * Renders the studio photograph for each smartphone model (with automatic
 * CSS/SVG fallback if an asset fails to load).
 */
export const SmartphoneVisual: React.FC<SmartphoneVisualProps> = ({
  phone,
  className = '',
  compact = false,
}) => {
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    setImageFailed(false);
  }, [phone.photoUrl]);

  if (phone.photoUrl && !imageFailed) {
    return (
      <div className={`relative overflow-hidden bg-zinc-100 dark:bg-[#0D0D12] ${className}`}>
        <img
          src={phone.photoUrl}
          alt={`${phone.brand} ${phone.name} studio showcase`}
          referrerPolicy="no-referrer"
          onError={() => setImageFailed(true)}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  // Custom hardware SVG schematic showing authentic camera module geometry and colorway
  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden bg-gradient-to-br from-zinc-100 via-zinc-50 to-violet-50/70 dark:from-[#08080C] dark:via-[#0D0D14] dark:to-violet-950/35 ${className}`}
    >
      <svg
        viewBox="0 0 240 180"
        role="img"
        aria-label={`${phone.brand} ${phone.name} hardware illustration`}
        className={compact ? 'h-full w-full p-2' : 'h-full w-full p-4'}
      >
        <defs>
          <linearGradient id={`body-${phone.id}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={phone.finishHex} stopOpacity="0.95" />
            <stop offset="100%" stopColor="#09090b" stopOpacity="0.95" />
          </linearGradient>
          <linearGradient id={`screen-${phone.id}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#2e1065" />
            <stop offset="55%" stopColor="#7c3aed" />
            <stop offset="100%" stopColor="#a855f7" />
          </linearGradient>
        </defs>

        {/* Subtle architectural shadow */}
        <ellipse cx="120" cy="162" rx="68" ry="7" fill="currentColor" className="text-slate-900/10 dark:text-black/40" />

        {/* Front Display Silhouette (offset left) */}
        <g transform="translate(52, 16)">
          <rect
            x="0"
            y="0"
            width="66"
            height="136"
            rx="11"
            fill="#0f172a"
            stroke="#64748b"
            strokeWidth="1.5"
          />
          <rect
            x="3.5"
            y="3.5"
            width="59"
            height="129"
            rx="8"
            fill={`url(#screen-${phone.id})`}
          />
          {/* Subtle glass reflection */}
          <path d="M4 12 L48 4 L62 4 L62 46 L4 78 Z" fill="#ffffff" fillOpacity="0.12" />
          {/* Punch-hole or Dynamic Island */}
          {phone.brand === 'Apple' ? (
            <rect x="24" y="8" width="18" height="4.5" rx="2.25" fill="#09090b" />
          ) : (
            <circle cx="33" cy="10" r="2.2" fill="#09090b" />
          )}
          {/* Minimal clock / display metric */}
          <text
            x="33"
            y="52"
            textAnchor="middle"
            fill="#ffffff"
            fillOpacity="0.9"
            fontSize="11"
            fontWeight="600"
            fontFamily="JetBrains Mono, monospace"
          >
            {phone.displaySizeInches}&quot;
          </text>
          <text
            x="33"
            y="65"
            textAnchor="middle"
            fill="#e2e8f0"
            fillOpacity="0.8"
            fontSize="6.5"
            fontFamily="DM Sans, sans-serif"
          >
            {phone.supports5g ? '5G READY' : '4G LTE'}
          </text>
        </g>

        {/* Rear Chassis Silhouette (offset right) */}
        <g transform="translate(116, 22)">
          <rect
            x="0"
            y="0"
            width="70"
            height="138"
            rx="12"
            fill={`url(#body-${phone.id})`}
            stroke="#94a3b8"
            strokeOpacity="0.5"
            strokeWidth="1.2"
          />

          {/* Camera Island Geometry */}
          {phone.cameraLayout === 'circular-pro' && (
            <g transform="translate(35, 38)">
              <circle cx="0" cy="0" r="20" fill="#0f172a" stroke="#cbd5e1" strokeWidth="1.5" />
              <circle cx="0" cy="0" r="15.5" fill="#1e293b" />
              <circle cx="-6" cy="-5" r="4.2" fill="#020617" stroke="#64748b" strokeWidth="0.8" />
              <circle cx="6" cy="-5" r="4.2" fill="#020617" stroke="#64748b" strokeWidth="0.8" />
              <circle cx="-6" cy="6" r="4.2" fill="#020617" stroke="#64748b" strokeWidth="0.8" />
              <circle cx="6" cy="6" r="2" fill="#fef08a" />
            </g>
          )}

          {phone.cameraLayout === 'tri-island' && (
            <g transform="translate(8, 10)">
              <rect x="0" y="0" width="26" height="28" rx="6" fill="#0f172a" fillOpacity="0.7" stroke="#94a3b8" strokeOpacity="0.4" />
              <circle cx="8" cy="8" r="4.2" fill="#020617" stroke="#64748b" strokeWidth="0.8" />
              <circle cx="8" cy="20" r="4.2" fill="#020617" stroke="#64748b" strokeWidth="0.8" />
              <circle cx="19" cy="14" r="4.2" fill="#020617" stroke="#64748b" strokeWidth="0.8" />
            </g>
          )}

          {phone.cameraLayout === 'triple-bar' && (
            <g transform="translate(10, 10)">
              <circle cx="6" cy="6" r="4.3" fill="#020617" stroke="#cbd5e1" strokeWidth="1" />
              <circle cx="6" cy="18" r="4.3" fill="#020617" stroke="#cbd5e1" strokeWidth="1" />
              <circle cx="6" cy="30" r="4.3" fill="#020617" stroke="#cbd5e1" strokeWidth="1" />
              <circle cx="16" cy="12" r="1.8" fill="#fef08a" />
            </g>
          )}

          {phone.cameraLayout === 'dual-vertical' && (
            <g transform="translate(8, 10)">
              <rect x="0" y="0" width="18" height="32" rx="6" fill="#0f172a" fillOpacity="0.55" stroke="#94a3b8" strokeOpacity="0.35" />
              <circle cx="9" cy="9" r="4.5" fill="#020617" stroke="#cbd5e1" strokeWidth="0.9" />
              <circle cx="9" cy="23" r="4.5" fill="#020617" stroke="#cbd5e1" strokeWidth="0.9" />
            </g>
          )}

          {phone.cameraLayout === 'dual-pill' && (
            <g transform="translate(10, 10)">
              <rect x="0" y="0" width="17" height="34" rx="8.5" fill="#0f172a" fillOpacity="0.75" stroke="#cbd5e1" strokeOpacity="0.5" />
              <circle cx="8.5" cy="10" r="4.5" fill="#020617" stroke="#64748b" strokeWidth="0.9" />
              <circle cx="8.5" cy="24" r="4.5" fill="#020617" stroke="#64748b" strokeWidth="0.9" />
            </g>
          )}

          {/* Brand wordmark on rear glass */}
          <text
            x="35"
            y="118"
            textAnchor="middle"
            fill="#ffffff"
            fillOpacity="0.55"
            fontSize="7"
            fontWeight="600"
            letterSpacing="0.8"
            fontFamily="Plus Jakarta Sans, sans-serif"
          >
            {phone.brand.toUpperCase()}
          </text>
        </g>
      </svg>
    </div>
  );
};
