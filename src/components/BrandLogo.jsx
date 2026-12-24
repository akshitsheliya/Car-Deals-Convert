import React, { useState } from 'react';
import { BRAND_LOGOS } from '../data/logos';

const OFFICIAL_BRAND_IMAGES = new Set([
  'maruti-suzuki',
  'mahindra',
  'tata',
  'hyundai',
  'toyota',
  'kia',
  'honda',
  'skoda',
  'bmw',
  'volkswagen',
  'mg',
  'mercedes-benz',
  'renault',
  'nissan',
  'audi',
  'land-rover',
  'jeep',
]);

export default function BrandLogo({ brand, size = 40, height = size, framed = true, className = '' }) {
  const [imgFailed, setImgFailed] = useState(false);

  if (!brand) return null;
  const d = brand.logo && BRAND_LOGOS[brand.logo];
  const hasOfficialPng = OFFICIAL_BRAND_IMAGES.has(brand.slug) && !imgFailed;
  const s = Math.min(size, height);
  const mark = Math.round(height === size ? s * 0.68 : s * 0.88);

  const frameClass = framed
    ? 'rounded-lg bg-surface border border-line p-1'
    : '';

  return (
    <span
      className={`inline-flex items-center justify-center shrink-0 ${frameClass} ${className}`}
      style={{ width: size, height }}
      role="img"
      aria-label={`${brand.name} logo`}
    >
      {hasOfficialPng ? (
        <img
          src={`/assets/brands/${brand.slug}.png`}
          alt=""
          onError={() => setImgFailed(true)}
          className="max-w-full max-h-full object-contain select-none"
        />
      ) : d ? (
        <svg viewBox="0 0 24 24" width={mark} height={mark} aria-hidden="true">
          <path d={d} fill={brand.color} />
        </svg>
      ) : (
        <b style={{ color: brand.color, fontSize: Math.round(s * 0.38) }}>
          {brand.mono || brand.name?.[0]}
        </b>
      )}
    </span>
  );
}
