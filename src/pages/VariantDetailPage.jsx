import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { Calculator, GitCompare, Check, Minus } from 'lucide-react';
import { getVariant, getModel } from '../data/cars';
import { useApp } from '../context/AppContext';
import { price, inr, onRoadPrice } from '../utils/format';
import { specGroups } from '../utils/specs';
import CarVisual from '../components/CarVisual';

export default function VariantDetailPage() {
  const { id } = useParams();
  const variant = getVariant(id) || getModel('dzire').variants[0];
  const model = variant.model;
  const { city, compare, toggleCompare, openLead } = useApp();

  const isCmp = compare.includes(variant.id);
  const groups = specGroups(variant);
  const onRoad = onRoadPrice(variant.price, model.isEV) * 1e5;

  return (
    <div className="max-w-[1240px] mx-auto px-4 py-8">
      <nav className="text-xs text-muted mb-5 flex flex-wrap items-center gap-1.5">
        <Link to="/" className="hover:text-brand">Home</Link>
        <span>›</span>
        <Link to={`/brand/${model.brand}`} className="hover:text-brand">{model.brandName}</Link>
        <span>›</span>
        <Link to={`/model/${model.id}`} className="hover:text-brand">{model.name}</Link>
        <span>›</span>
        <b className="text-text">{variant.name}</b>
      </nav>

      <div className="bg-surface border border-line rounded-3xl p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-5 h-60 rounded-2xl bg-surface-2 overflow-hidden flex items-center justify-center">
          <CarVisual model={model} priority imgClassName="w-full h-full object-cover" />
        </div>

        <div className="lg:col-span-7 space-y-4">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-muted">{model.brandName} · {variant.trim} trim</div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-text mt-1">
              {model.full} {variant.name}
            </h1>
          </div>

          <div className="flex flex-wrap items-baseline gap-4">
            <div>
              <span className="text-xs text-muted block">Ex-showroom</span>
              <b className="text-2xl font-extrabold text-text">{price(variant.price)}</b>
            </div>
            <div>
              <span className="text-xs text-muted block">Est. on-road ({city})</span>
              <b className="text-xl font-bold text-brand">{inr(onRoad)}</b>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 text-xs">
            <span className="px-3 py-1 rounded-full bg-surface-2 border border-line font-semibold">{variant.fuel}</span>
            <span className="px-3 py-1 rounded-full bg-surface-2 border border-line font-semibold">{variant.transName}</span>
            <span className="px-3 py-1 rounded-full bg-surface-2 border border-line font-semibold">{variant.mileageText}</span>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={() => openLead(`${model.full} ${variant.name}`)}
              className="px-5 py-2.5 rounded-xl bg-brand hover:bg-brand-dark text-white text-sm font-bold cursor-pointer"
            >
              Get dealer quote
            </button>
            <Link
              to={`/emi?v=${variant.id}`}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-line hover:bg-surface-2 text-sm font-semibold text-text"
            >
              <Calculator className="w-4 h-4" /> Calculate EMI
            </Link>
            <button
              type="button"
              onClick={() => toggleCompare(variant.id, `${model.name} ${variant.name}`)}
              className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border text-sm font-semibold cursor-pointer ${
                isCmp ? 'border-brand bg-brand-soft text-brand' : 'border-line hover:bg-surface-2 text-text'
              }`}
            >
              <GitCompare className="w-4 h-4" /> {isCmp ? 'In compare' : 'Compare'}
            </button>
          </div>
        </div>
      </div>

      {/* All spec groups */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
        {groups.map((g) => (
          <section key={g.key} className="bg-surface border border-line rounded-2xl p-5">
            <h2 className="text-base font-extrabold text-text mb-3 pb-2 border-b border-line">{g.title}</h2>
            <dl className="divide-y divide-line/60 text-xs">
              {g.rows.map((r) => (
                <div key={r.label} className="py-2.5 flex items-center justify-between gap-4">
                  <dt className="text-muted">{r.label}</dt>
                  <dd className="font-semibold text-text text-right">
                    {r.flag === 'yes' && r.text === 'Yes' ? (
                      <span className="inline-flex items-center gap-1 text-accent">
                        <Check className="w-3.5 h-3.5" /> Yes
                      </span>
                    ) : r.flag === 'no' ? (
                      <span className="inline-flex items-center gap-1 text-muted">
                        <Minus className="w-3.5 h-3.5" /> —
                      </span>
                    ) : (
                      r.text
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>
    </div>
  );
}
