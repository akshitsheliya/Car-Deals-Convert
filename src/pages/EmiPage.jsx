import React, { useState, useMemo, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Calculator, ChevronDown, ChevronUp, ShieldCheck, Info } from 'lucide-react';
import { MODELS, getModel, getVariant } from '../data/cars';
import { useApp } from '../context/AppContext';
import { inr, price, clamp, onRoadPct, emiOf } from '../utils/format';
import CarVisual from '../components/CarVisual';

const TENURES = [1, 2, 3, 4, 5, 6, 7];
const BANK_RATES = [
  { bank: 'SBI Car Loan', rate: 8.85, note: 'Lowest processing fee' },
  { bank: 'HDFC Bank', rate: 9.15, note: 'Instant pre-approved' },
  { bank: 'ICICI Bank', rate: 9.2, note: 'Up to 100% on-road funding' },
  { bank: 'Axis Bank', rate: 9.35, note: 'Flexible tenure' },
];

export default function EmiPage() {
  const [searchParams] = useSearchParams();
  const { city, openLead, showToast } = useApp();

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
  const [showSchedule, setShowSchedule] = useState(true);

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
  }, [searchParams]);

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
  const loanAmount = Math.max(0, carPrice - downAmount);
  const months = years * 12;
  const emi = emiOf(loanAmount, rate, months);
  const totalPayable = emi * months;
  const totalInterest = Math.max(0, totalPayable - loanAmount);

  const interestShare = totalPayable > 0 ? Math.round((totalInterest / totalPayable) * 100) : 0;
  const C = 2 * Math.PI * 52;
  const interestArc = totalPayable > 0 ? (totalInterest / totalPayable) * C : 0;

  // Tenure comparison rows (1 to 7 years)
  const tenureRows = useMemo(() => {
    return TENURES.map((y) => {
      const n = y * 12;
      const e = emiOf(loanAmount, rate, n);
      const tot = e * n;
      const intr = Math.max(0, tot - loanAmount);
      return { y, n, emi: e, interest: intr, total: tot };
    });
  }, [loanAmount, rate]);

  // Year-by-year amortization schedule
  const schedule = useMemo(() => {
    const rows = [];
    let balance = loanAmount;
    const r = rate / 1200;
    for (let y = 1; y <= years; y++) {
      let yearPrincipal = 0;
      let yearInterest = 0;
      const opening = balance;
      for (let m = 0; m < 12; m++) {
        if (balance <= 0) break;
        const mInt = balance * r;
        const mPrin = Math.min(balance, emi - mInt);
        yearInterest += mInt;
        yearPrincipal += mPrin;
        balance = Math.max(0, balance - mPrin);
      }
      rows.push({
        year: y,
        opening,
        principal: yearPrincipal,
        interest: yearInterest,
        closing: balance,
      });
    }
    return rows;
  }, [loanAmount, rate, years, emi]);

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
          Pick a car or enter any price to estimate your monthly EMI, down payment, tenure comparison and repayment schedule.
        </p>
      </div>

      {/* Selected Car Banner if a model is chosen */}
      {selectedModel && selectedVariant && (
        <div className="mb-6 bg-surface border border-line rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-24 h-16 rounded-xl bg-surface-2 overflow-hidden shrink-0">
              <CarVisual model={selectedModel} imgClassName="w-full h-full object-cover" />
            </div>
            <div>
              <div className="text-xs font-semibold text-muted uppercase">{selectedModel.brandName}</div>
              <Link to={`/model/${selectedModel.id}`} className="text-base font-extrabold text-text hover:text-brand">
                {selectedModel.full} · {selectedVariant.name}
              </Link>
              <div className="text-xs text-muted mt-0.5">
                {selectedVariant.fuel} · {selectedVariant.transName} · Ex-showroom {price(selectedVariant.price)}
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-xs text-muted">Est. on-road ({city})</div>
            <div className="text-lg font-extrabold text-brand">{inr(Math.round(exShow * (1 + onRoadPct(isEV))))}</div>
          </div>
        </div>
      )}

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
              <b className="block text-sm text-text">Include estimated on-road charges ({city})</b>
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
              for {years} {years === 1 ? 'year' : 'years'} ({months} months) at {rate}% p.a.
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
                  <span className="text-muted">Total payable (incl. down)</span>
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
              {BANK_RATES.map((b) => {
                const bankEmi = emiOf(loanAmount, b.rate, months);
                return (
                  <button
                    key={b.bank}
                    type="button"
                    onClick={() => {
                      setRate(b.rate);
                      showToast(`Interest rate set to ${b.rate}% (${b.bank})`);
                    }}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-xs transition cursor-pointer ${
                      rate === b.rate
                        ? 'bg-brand-soft border-brand text-text'
                        : 'bg-surface-2/60 hover:bg-surface-2 border-line'
                    }`}
                  >
                    <div className="text-left">
                      <span className="font-semibold text-text block">{b.bank}</span>
                      <span className="text-[11px] text-muted">{b.note}</span>
                    </div>
                    <div className="text-right">
                      <span className="font-bold text-brand block">{b.rate}% p.a.</span>
                      <span className="text-[11px] text-muted">{inr(bankEmi)}/mo</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Tenure Comparison Table */}
      <section className="mt-8 bg-surface border border-line rounded-2xl p-6">
        <h2 className="text-lg font-extrabold text-text mb-1">Compare loan tenures</h2>
        <p className="text-xs text-muted mb-4">
          See how your monthly EMI and total interest change across 1 to 7 years for a loan of {inr(loanAmount)} at {rate}% p.a.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs min-w-[520px]">
            <thead>
              <tr className="border-b border-line text-muted uppercase">
                <th className="py-2.5 pr-4">Tenure</th>
                <th className="py-2.5 px-4">Monthly EMI</th>
                <th className="py-2.5 px-4">Total interest</th>
                <th className="py-2.5 px-4">Total loan payable</th>
                <th className="py-2.5 pl-4 text-right">Select</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {tenureRows.map((row) => {
                const active = row.y === years;
                return (
                  <tr
                    key={row.y}
                    onClick={() => setYears(row.y)}
                    className={`cursor-pointer transition ${active ? 'bg-brand-soft/60' : 'hover:bg-surface-2/40'}`}
                  >
                    <td className="py-3 pr-4 font-bold text-text">
                      {row.y} {row.y === 1 ? 'year' : 'years'} ({row.n} mo)
                    </td>
                    <td className="py-3 px-4 font-extrabold text-brand">{inr(row.emi)}</td>
                    <td className="py-3 px-4 text-text">{inr(row.interest)}</td>
                    <td className="py-3 px-4 font-semibold text-text">{inr(row.total)}</td>
                    <td className="py-3 pl-4 text-right">
                      <span
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold ${
                          active ? 'bg-brand text-white' : 'bg-surface-2 text-muted'
                        }`}
                      >
                        {active ? 'Selected' : 'Choose'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Year-by-year Amortization Schedule */}
      <section className="mt-6 bg-surface border border-line rounded-2xl p-6">
        <button
          type="button"
          onClick={() => setShowSchedule((s) => !s)}
          className="w-full flex items-center justify-between text-left cursor-pointer"
        >
          <div>
            <h2 className="text-lg font-extrabold text-text">Year-by-year repayment schedule</h2>
            <p className="text-xs text-muted mt-0.5">
              Principal vs interest breakdown for each year of your {years}-year loan.
            </p>
          </div>
          {showSchedule ? <ChevronUp className="w-5 h-5 text-muted" /> : <ChevronDown className="w-5 h-5 text-muted" />}
        </button>

        {showSchedule && (
          <div className="overflow-x-auto mt-4">
            <table className="w-full text-left border-collapse text-xs min-w-[540px]">
              <thead>
                <tr className="border-b border-line text-muted uppercase">
                  <th className="py-2.5 pr-4">Year</th>
                  <th className="py-2.5 px-4">Opening balance</th>
                  <th className="py-2.5 px-4">Principal paid</th>
                  <th className="py-2.5 px-4">Interest paid</th>
                  <th className="py-2.5 pl-4 text-right">Closing balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {schedule.map((row) => (
                  <tr key={row.year} className="hover:bg-surface-2/40">
                    <td className="py-2.5 pr-4 font-bold text-text">Year {row.year}</td>
                    <td className="py-2.5 px-4 text-muted">{inr(row.opening)}</td>
                    <td className="py-2.5 px-4 font-semibold text-accent">{inr(row.principal)}</td>
                    <td className="py-2.5 px-4 font-semibold text-brand">{inr(row.interest)}</td>
                    <td className="py-2.5 pl-4 text-right font-bold text-text">{inr(row.closing)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Loan Tips */}
      <section className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-surface border border-line rounded-2xl p-5 flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-accent shrink-0 mt-0.5" />
          <div>
            <h3 className="text-sm font-bold text-text">The 20 / 4 / 10 rule</h3>
            <p className="text-xs text-muted mt-1 leading-relaxed">
              Aim for at least a 20% down payment, keep your loan tenure at 4 years or less, and keep total monthly car costs under 10% of your monthly income.
            </p>
          </div>
        </div>
        <div className="bg-surface border border-line rounded-2xl p-5 flex items-start gap-3">
          <Info className="w-5 h-5 text-brand shrink-0 mt-0.5" />
          <div>
            <h3 className="text-sm font-bold text-text">Indicative figures</h3>
            <p className="text-xs text-muted mt-1 leading-relaxed">
              On-road charges (RTO, insurance, TCS/FASTag) and exact interest rates vary by state, credit score and bank. Check with an authorised dealer for a final quote.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
