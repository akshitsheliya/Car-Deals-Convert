import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { Calculator, GitCompare, Check, Minus } from 'lucide-react';
import { getVariant, getModel } from '../data/cars';
import { getModelGallery } from '../data/media';
import { useApp } from '../context/AppContext';
import { price, inr, onRoadPrice } from '../utils/format';
import { specGroups } from '../utils/specs';
import CarVisual from '../components/CarVisual';
import { TYPO } from '../styles/typography';

export default function VariantDetailPage() {
  const { id } = useParams();
  const variant = getVariant(id) || getModel('dzire').variants[0];
  const model = variant.model;
  const { city, compare, toggleCompare, openImageViewer } = useApp();

  const isCmp = compare.includes(variant.id);
  const groups = specGroups(variant);
  const onRoad = onRoadPrice(variant.price, model.isEV) * 1e5;

  return (
    <div className="max-w-[1060px] mx-auto px-4 sm:px-6 py-8">
      <div className="bg-surface border border-line rounded-2xl p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
        <div
          onClick={() => openImageViewer(getModelGallery(model), 0, model.full, model)}
          className="lg:col-span-5 h-56 rounded-2xl bg-white lg:border-r border-line/70 overflow-hidden flex items-center justify-center cursor-pointer p-4"
        >
          <CarVisual model={model} useCutout priority imgClassName="max-h-48 w-auto object-contain" />
        </div>

        <div className="lg:col-span-7 space-y-3.5">
          <div>
            <div className="text-[11px] font-medium uppercase tracking-wider text-muted">{model.brandName} · {variant.trim} trim</div>
            <h1 className={`${TYPO.pageTitle} mt-0.5`}>
              {model.full} {variant.name}
            </h1>
          </div>

          <div className="flex flex-wrap items-baseline gap-5">
            <div>
              <span className="text-[11px] text-muted block">Ex-showroom</span>
              <b className="text-xl sm:text-2xl font-bold text-text">{price(variant.price)}</b>
            </div>
            <div>
              <span className="text-[11px] text-muted block">Est. on-road ({city})</span>
              <b className="text-lg sm:text-xl font-bold text-brand">{inr(onRoad)}</b>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted pt-2 border-t border-line/70">
            <span>Fuel <b className="font-medium text-text ml-0.5">{variant.fuel}</b></span>
            <span className="text-line">|</span>
            <span>Gearbox <b className="font-medium text-text ml-0.5">{variant.transName}</b></span>
            <span className="text-line">|</span>
            <span>Efficiency <b className="font-medium text-text ml-0.5">{variant.mileageText}</b></span>
          </div>

          <div className="flex flex-wrap gap-2.5 pt-1">
            <Link to={`/emi?v=${variant.id}`} className={TYPO.btnPrimary}>
              <Calculator className="w-4 h-4" /> Calculate EMI
            </Link>
            <button
              type="button"
              onClick={() => toggleCompare(variant.id, `${model.name} ${variant.name}`)}
              className={`${TYPO.btnOutline} ${isCmp ? 'border-brand bg-brand-soft text-brand' : ''}`}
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
            <h2 className="text-base font-semibold text-text mb-3 pb-2 border-b border-line">{g.title}</h2>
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
