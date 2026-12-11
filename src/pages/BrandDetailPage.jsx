import React, { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { MapPin, Clock, CheckCircle2 } from 'lucide-react';
import { getBrand, MODELS } from '../data/cars';
import { getRoster, getOpenState } from '../data/dealers';
import { useApp } from '../context/AppContext';
import BrandLogo from '../components/BrandLogo';
import { ModelRow } from '../components/ModelCard';

export default function BrandDetailPage() {
  const { slug } = useParams();
  const brand = getBrand(slug);
  const { city, openLead, setCityModalOpen } = useApp();

  const models = useMemo(() => MODELS.filter((m) => m.brand === slug), [slug]);
  const dealers = useMemo(() => {
    if (!brand) return [];
    const chans = brand.slug === 'maruti-suzuki' ? ['Arena', 'NEXA'] : [''];
    return chans.flatMap((ch) => getRoster(brand.slug, ch, city));
  }, [brand, city]);
  const hrs = getOpenState();

  if (!brand) {
    return (
      <div className="max-w-[1240px] mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-extrabold text-text">Brand not found</h1>
        <Link to="/brands" className="inline-block mt-4 px-5 py-2.5 rounded-xl bg-brand text-white text-sm font-semibold">
          All brands
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-[1240px] mx-auto px-4 py-8">
      <nav className="text-xs text-muted mb-5 flex items-center gap-1.5">
        <Link to="/" className="hover:text-brand">Home</Link>
        <span>›</span>
        <Link to="/brands" className="hover:text-brand">Brands</Link>
        <span>›</span>
        <b className="text-text">{brand.name}</b>
      </nav>

      <div className="bg-surface border border-line rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center gap-5 mb-8">
        <BrandLogo brand={brand} size={68} />
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-text">{brand.name} Cars</h1>
          <p className="text-sm text-muted mt-1 max-w-2xl">{brand.about}</p>
        </div>
      </div>

      {models.length > 0 ? (
        <section className="space-y-4 mb-12">
          <h2 className="text-xl font-extrabold text-text">{brand.name} models ({models.length})</h2>
          {models.map((m) => (
            <ModelRow key={m.id} model={m} />
          ))}
        </section>
      ) : (
        <div className="bg-surface border border-line rounded-2xl p-8 text-center mb-12">
          <p className="text-sm text-muted">
            Models for {brand.name} are coming soon to the CarsOne catalogue.
          </p>
        </div>
      )}

      {dealers.length > 0 && (
        <section>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
            <div>
              <h2 className="text-xl font-extrabold text-text">
                {brand.name} dealers in <span className="text-brand">{city}</span>
              </h2>
              <p className="text-xs text-muted mt-0.5">{dealers.length} authorised showrooms</p>
            </div>
            <button
              type="button"
              onClick={() => setCityModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-line text-xs font-semibold hover:bg-surface-2 cursor-pointer self-start"
            >
              <MapPin className="w-3.5 h-3.5 text-brand" /> Change city
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {dealers.map((d) => (
              <article key={d.id} className="bg-surface border border-line rounded-2xl p-4 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2.5 mb-2">
                    <BrandLogo brand={d.brand} size={32} />
                    <div>
                      <Link to={d.url} className="text-sm font-bold text-text hover:text-brand block">
                        {d.name}
                      </Link>
                      <span className="inline-flex items-center gap-1 text-[11px] text-accent font-medium">
                        <CheckCircle2 className="w-3 h-3" /> Authorised {d.brand.name} {d.channel}
                      </span>
                    </div>
                  </div>
                  <div className="text-xs text-muted space-y-1">
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5" /> {d.area}, {d.city}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" /> {hrs.text}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => openLead(`${brand.name} (${d.name})`)}
                  className="w-full py-2 rounded-xl bg-brand text-white text-xs font-semibold cursor-pointer"
                >
                  Get best price
                </button>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
