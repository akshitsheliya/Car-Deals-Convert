import React, { useState, useMemo, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Calculator } from 'lucide-react';
import { MODELS, getModel, getVariant } from '../data/cars';
import { useApp } from '../context/AppContext';
import { inr, price, clamp, onRoadPct, emiOf } from '../utils/format';

const TENURES = [1, 2, 3, 4, 5, 6, 7];
const BANK_RATES = [
  { bank: 'SBI Car Loan', rate: 8.85 },
  { bank: 'HDFC Bank', rate: 9.15 },
  { bank: 'ICICI Bank', rate: 9.2 },
  { bank: 'Axis Bank', rate: 9.35 },
];

export default function EmiPage() {
  const [searchParams] = useSearchParams();
  const { openLead, showToast } = useApp();

  const [modelId, setModelId] = useState(searchParams.get('m') || '');
  const selectedModel = useMemo(() => (modelId ? getModel(modelId) : null), [modelId]);
  const [variantId, setVariantId] = useState(searchParams.get('v') || '');
  const [exShow, setExShow] = useState(() => {
    const p = Number(searchParams.get('p'));
    return p > 0 ? p : 1000000;
  });
  const [onroad, setOnroad] = useState(true);
  const [downPct, setDownPct] = useState(20);
  const [rate, setRate] = useState(9.0);
  const [years, setYears] = useState(5);

  useEffect(() => {
    const vParam = searchParams.get('v');
    const mParam = searchParams.get('m');
    if (vParam) {
      const v = getVariant(vParam);
      if (v) {
        setModelId(v.model.id);
        setVariantId(v.id);
        setExShow(Math.round(v.price * 100000));
        return;
      }
    }
    if (mParam) {
      const m = getModel(mParam);
      if (m) {
        setModelId(m.id);
        setVariantId(m.variants[0].id);
        setExShow(Math.round(m.variants[0].price * 100000));
      }
    }
  }, []);

  const modelsByBrand = useMemo(() => {
    const map = {};
    MODELS.forEach((m) => {
      (map[m.brandName] ||= []).push(m);
    });
    return Object.entries(map).sort(([a], [b]) => a.localeCompare(b));
  }, []);

  const selectedVariant = useMemo(
    () => (selectedModel ? selectedModel.variants.find((v) => v.id === variantId) || selectedModel.variants[0] : null),
    [selectedModel, variantId]
  );

  const isEV = Boolean(selectedVariant ? selectedVariant.fuel === 'Electric' : selectedModel?.isEV);
  const carPrice = Math.round(exShow * (onroad ? 1 + onRoadPct(isEV) : 1));
  const downAmount = Math.round((carPrice * downPct) / 100);
  const loanAmount = carPrice - downAmount;
  const months = years * 12;
  const emi = emiOf(loanAmount, rate, months);
  const totalPayable = emi * months;
  const totalInterest = totalPayable - loanAmount;

  const interestShare = totalPayable > 0 ? Math.round((totalInterest / totalPayable) * 100) : 0;
  const C = 2 * Math.PI * 52;
  const interestArc = totalPayable > 0 ? (totalInterest / totalPayable) * C : 0;

  const handleModelChange = (id) => {
    setModelId(id);
    const m = getModel(id);
    if (m) {
      setVariantId(m.variants[0].id);
      setExShow(Math.round(m.variants[0].price * 100000));
    } else {
      setVariantId('');
    }
  };

  const handleVariantChange = (vid) => {
    setVariantId(vid);
    const v = selectedModel?.variants.find((x) => x.id === vid);
    if (v) setExShow(Math.round(v.price * 100000));
  };

  const detachCar = () => {
    if (modelId) {
      setModelId('');
      setVariantId('');
    }
  };

  return (
    <div className="max-w-[1240px] mx-auto px-4 py-8">
      <div className="mb-6">
        <div className="text-xs text-muted mb-2 flex items-center gap-1.5">
          <Link to="/" className="hover:text-brand">Home</Link>
          <span>›</span>
          <b className="text-text">EMI calculator</b>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand mb-1">
          <Calculator className="w-3.5 h-3.5" /> Car loan planner
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-text">Car EMI Calculator</h1>
        <p className="text-sm text-muted mt-1">
          Pick a car or enter any price to estimate your monthly EMI, down payment and total interest.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Controls */}
        <div className="lg:col-span-7 bg-surface border border-line rounded-2xl p-6 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-text mb-1">Select car (optional)</label>
              <select
                value={modelId}
                onChange={(e) => handleModelChange(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-surface-2 border border-line text-sm text-text"
              >
                <option value="">Custom price</option>
                {modelsByBrand.map(([bName, ms]) => (
                  <optgroup key={bName} label={bName}>
                    {ms.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.full}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-text mb-1">Variant</label>
              <select
                disabled={!selectedModel}
                value={selectedVariant?.id || ''}
                onChange={(e) => handleVariantChange(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-surface-2 border border-line text-sm text-text disabled:opacity-50"
              >
                {!selectedModel ? (
                  <option value="">Select a car first</option>
                ) : (
                  selectedModel.variants.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name} · {price(v.price)}
                    </option>
                  ))
                )}
              </select>
            </div>
          </div>

          {/* On-road toggle */}
          <label className="flex items-center justify-between p-3.5 rounded-xl bg-surface-2/60 border border-line cursor-pointer">
            <div>
              <b className="block text-sm text-text">Include estimated on-road charges</b>
              <span className="text-xs text-muted">
                +{Math.round(onRoadPct(isEV) * 1000) / 10}%{isEV ? ' (EV road tax waived)' : ' (RTO, insurance & other)'}
              </span>
            </div>
            <input
              type="checkbox"
              checked={onroad}
              onChange={(e) => setOnroad(e.target.checked)}
              className="w-4 h-4 accent-brand cursor-pointer"
            />
          </label>

          {/* Ex-showroom price */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold uppercase tracking-wider text-muted">Ex-showroom price</label>
              <div className="flex items-center gap-1.5">
                <span className="text-xs text-muted">₹</span>
                <input
                  type="number"
                  value={exShow}
                  min={300000}
                  max={20000000}
                  step={25000}
                  onChange={(e) => {
                    detachCar();
                    setExShow(clamp(Number(e.target.value) || 0, 300000, 20000000));
                  }}
                  className="w-32 px-2.5 py-1.5 rounded-lg bg-surface-2 border border-line text-sm font-bold text-right text-text"
                />
              </div>
            </div>
            <input
              type="range"
              min={300000}
              max={5000000}
              step={25000}
              value={clamp(exShow, 300000, 5000000)}
              onChange={(e) => {
                detachCar();
                setExShow(Number(e.target.value));
              }}
              className="w-full c1-range"
            />
            <p className="text-xs text-muted mt-1.5">
              {onroad ? (
                <>
                  Ex-showroom {inr(exShow)} + on-road charges ≈ <b className="text-text">{inr(carPrice)}</b>
                </>
              ) : (
                'Loan calculated on ex-showroom price.'
              )}
            </p>
          </div>

          {/* Down payment */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold uppercase tracking-wider text-muted">
                Down payment ({Math.round(downPct)}%)
              </label>
              <div className="flex items-center gap-1.5">
                <span className="text-xs text-muted">₹</span>
                <input
                  type="number"
                  value={downAmount}
                  min={0}
                  max={Math.round(carPrice * 0.9)}
                  step={10000}
                  onChange={(e) => setDownPct(clamp(((Number(e.target.value) || 0) / carPrice) * 100, 0, 90))}
                  className="w-32 px-2.5 py-1.5 rounded-lg bg-surface-2 border border-line text-sm font-bold text-right text-text"
                />
              </div>
            </div>
            <input
              type="range"
              min={0}
              max={90}
              step={1}
              value={Math.round(downPct)}
              onChange={(e) => setDownPct(Number(e.target.value))}
              className="w-full c1-range"
            />
          </div>

          {/* Interest rate */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold uppercase tracking-wider text-muted">Interest rate (p.a.)</label>
              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  value={rate}
                  min={5}
                  max={20}
                  step={0.1}
                  onChange={(e) => setRate(clamp(Number(e.target.value) || 9, 5, 20))}
                  className="w-20 px-2.5 py-1.5 rounded-lg bg-surface-2 border border-line text-sm font-bold text-right text-text"
                />
                <span className="text-xs text-muted">%</span>
              </div>
            </div>
            <input
              type="range"
              min={5}
              max={20}
              step={0.1}
              value={rate}
              onChange={(e) => setRate(Number(e.target.value))}
              className="w-full c1-range"
            />
          </div>

          {/* Tenure */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold uppercase tracking-wider text-muted">Loan tenure</label>
              <span className="text-xs font-bold text-text">{months} months</span>
            </div>
            <div className="grid grid-cols-7 gap-1.5">
              {TENURES.map((y) => (
                <button
                  key={y}
                  type="button"
                  onClick={() => setYears(y)}
                  className={`py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                    years === y
                      ? 'bg-brand text-white'
                      : 'bg-surface-2 border border-line text-muted hover:text-text'
                  }`}
                >
                  {y}y
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Result */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-surface border border-line rounded-2xl p-6">
            <div className="text-xs font-bold uppercase tracking-wider text-muted">Monthly EMI</div>
            <div className="text-3xl sm:text-4xl font-extrabold text-brand mt-1">{inr(emi)}</div>
            <p className="text-xs text-muted mt-1">
              for {years} {years === 1 ? 'year' : 'years'} at {rate}% p.a.
            </p>

            <div className="my-6 flex items-center justify-center gap-6">
              <svg viewBox="0 0 140 140" className="w-36 h-36 shrink-0">
                <circle cx="70" cy="70" r="52" fill="none" stroke="var(--accent)" strokeWidth="18" />
                <circle
                  cx="70"
                  cy="70"
                  r="52"
                  fill="none"
                  stroke="var(--brand)"
                  strokeWidth="18"
                  strokeDasharray={`${interestArc} ${C}`}
                  transform="rotate(-90 70 70)"
                />
                <text x="70" y="66" textAnchor="middle" className="fill-text text-xl font-extrabold">
                  {interestShare}%
                </text>
                <text x="70" y="84" textAnchor="middle" className="fill-muted text-[11px]">
                  interest
                </text>
              </svg>

              <div className="space-y-3 text-xs">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-muted">
                    <i className="w-2.5 h-2.5 rounded-full bg-accent inline-block" /> Principal loan
                  </span>
                  <b className="block text-sm text-text mt-0.5">{inr(loanAmount)}</b>
                </div>
                <div>
                  <span className="inline-flex items-center gap-1.5 text-muted">
                    <i className="w-2.5 h-2.5 rounded-full bg-brand inline-block" /> Total interest
                  </span>
                  <b className="block text-sm text-text mt-0.5">{inr(totalInterest)}</b>
                </div>
                <div className="pt-2 border-t border-line">
                  <span className="text-muted">Total payable</span>
                  <b className="block text-sm text-text mt-0.5">{inr(totalPayable + downAmount)}</b>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                openLead(
                  selectedModel ? `${selectedModel.full} finance quote` : 'Car loan quote',
                  `Loan amount ${inr(loanAmount)} · EMI ~${inr(emi)}/mo`
                )
              }
              className="w-full py-3 rounded-xl bg-brand hover:bg-brand-dark text-white text-sm font-semibold transition cursor-pointer"
            >
              Check personalised finance offers
            </button>
          </div>

          <div className="bg-surface border border-line rounded-2xl p-5">
            <h3 className="text-sm font-bold text-text mb-3">Indicative bank interest rates</h3>
            <div className="space-y-2">
              {BANK_RATES.map((b) => (
                <button
                  key={b.bank}
                  type="button"
                  onClick={() => {
                    setRate(b.rate);
                    showToast(`Interest rate set to ${b.rate}% (${b.bank})`);
                  }}
                  className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-surface-2/60 hover:bg-surface-2 border border-line text-xs transition cursor-pointer"
                >
                  <span className="font-semibold text-text">{b.bank}</span>
                  <span className="font-bold text-brand">{b.rate}% p.a. →</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
