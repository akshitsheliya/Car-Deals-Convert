import React from 'react';
import { Link } from 'react-router-dom';
import { BRANDS, MODELS } from '../data/cars';
import BrandLogo from '../components/BrandLogo';
import { TYPO } from '../styles/typography';
import { PageHeader, SectionHeader } from '../components/SectionHeader';

export default function BrandsPage() {
  const active = BRANDS.filter((b) => !b.hidden);
  const more = BRANDS.filter((b) => b.more);

  return (
    <div className="max-w-[1060px] mx-auto px-4 sm:px-6 py-8">
      <PageHeader
        title="Car brands in India"
        description="Explore models, prices and authorised showrooms by manufacturer."
        className="mb-8"
      />

      <SectionHeader title="Popular brands with full catalogue" className="mb-4" />
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 mb-12">
        {active.map((b) => {
          const count = MODELS.filter((m) => m.brand === b.slug).length;
          return (
            <Link
              key={b.slug}
              to={`/brand/${b.slug}`}
              className="bg-surface border border-line rounded-2xl p-5 flex flex-col items-center text-center gap-3 hover:border-brand/60 transition-colors"
            >
              <BrandLogo brand={b} size={68} framed={false} />
              <div>
                <span className={`block font-medium text-text text-sm`}>{b.name}</span>
                <span className="text-xs text-muted">{count} models</span>
              </div>
            </Link>
          );
        })}
      </div>

      <SectionHeader title="Other carmakers in India" className="mb-4" />
      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-7 gap-3">
        {more.map((b) => (
          <Link
            key={b.slug}
            to={`/brand/${b.slug}`}
            className="bg-surface border border-line rounded-2xl p-4 flex flex-col items-center text-center gap-2 hover:border-brand/40 transition"
          >
            <BrandLogo brand={b} size={44} framed={false} />
            <span className={TYPO.itemLabel}>{b.name}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
