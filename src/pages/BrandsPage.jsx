import React from 'react';
import { Link } from 'react-router-dom';
import { BRANDS, MODELS } from '../data/cars';
import BrandLogo from '../components/BrandLogo';

export default function BrandsPage() {
  const active = BRANDS.filter((b) => !b.hidden);
  const more = BRANDS.filter((b) => b.more);

  return (
    <div className="max-w-[1240px] mx-auto px-4 py-8">
      <div className="text-xs text-muted mb-2 flex items-center gap-1.5">
        <Link to="/" className="hover:text-brand">Home</Link>
        <span>›</span>
        <b className="text-text">Brands</b>
      </div>
      <h1 className="text-2xl sm:text-3xl font-extrabold text-text">Car brands in India</h1>
      <p className="text-sm text-muted mt-1 mb-8">
        Explore models, prices and authorised showrooms by manufacturer.
      </p>

      <h2 className="text-lg font-extrabold text-text mb-4">Popular brands with full catalogue</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 mb-12">
        {active.map((b) => {
          const count = MODELS.filter((m) => m.brand === b.slug).length;
          return (
            <Link
              key={b.slug}
              to={`/brand/${b.slug}`}
              className="bg-surface border border-line rounded-2xl p-5 flex flex-col items-center text-center gap-3 hover:border-brand/50 hover:shadow-md transition"
            >
              <BrandLogo brand={b} size={56} />
              <div>
                <b className="block text-sm font-bold text-text">{b.name}</b>
                <span className="text-xs text-muted">{count} models</span>
              </div>
            </Link>
          );
        })}
      </div>

      <h2 className="text-lg font-extrabold text-text mb-4">Other carmakers in India</h2>
      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-7 gap-3">
        {more.map((b) => (
          <Link
            key={b.slug}
            to={`/brand/${b.slug}`}
            className="bg-surface border border-line rounded-2xl p-4 flex flex-col items-center text-center gap-2 hover:border-brand/40 transition"
          >
            <BrandLogo brand={b} size={44} />
            <span className="text-xs font-semibold text-text">{b.name}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
