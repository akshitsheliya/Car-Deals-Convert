import React from 'react';
import { BRAND_LOGOS } from '../data/logos';

export default function BrandLogo({ brand, size = 40, height = size, className = '' }) {
  if (!brand) return null;
  const d = brand.logo && BRAND_LOGOS[brand.logo];
  const s = Math.min(size, height);
  const mark = Math.round(height === size ? s * 0.62 : s * 0.84);

  return (
    <span
      className={`inline-flex items-center justify-center rounded-lg bg-surface border border-line shrink-0 ${className}`}
      style={{ width: size, height }}
      role="img"
      aria-label={`${brand.name} logo`}
    >
      {d ? (
        <svg viewBox="0 0 24 24" width={mark} height={mark} aria-hidden="true">
          <path d={d} fill={brand.color} />
        </svg>
      ) : (
        <b style={{ color: brand.color, fontSize: Math.round(s * 0.36) }}>
          {brand.mono || brand.name?.[0]}
        </b>
      )}
    </span>
  );
}
