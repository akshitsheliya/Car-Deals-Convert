import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Shield, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { MODELS, BODY, getModel } from '../data/cars';
import { LAUNCH_SLIDES } from '../data/media';
import { useApp } from '../context/AppContext';
import CarVisual from '../components/CarVisual';

const TAGLINE = {
  dzire: 'The all-new Dzire. Safer, smarter, still frugal.',
  xuv3xo: 'Mahindra’s compact SUV, reworked inside and out.',
  victoris: 'Maruti’s new mid-size SUV with petrol, CNG and strong-hybrid power.',
  be6: 'Mahindra’s sporty, born-electric SUV.',
  'e-vitara': 'Maruti Suzuki’s first electric SUV.',
};

const PAINT = {
  be6: '#e0532c',
  'e-vitara': '#8c8f76',
  xuv3xo: '#8fa9c2',
  dzire: '#56657d',
  victoris: '#0f766e',
};

const half = (x) => {
  const s = String(x);
  return s.endsWith('.0') ? s.slice(0, -2) : s;
};
const expectedPrice = (m) =>
  `₹ ${half((Math.floor(m.min * 2) / 2).toFixed(1))} – ${half((Math.ceil(m.max * 2) / 2).toFixed(1))} Lakh`;

export default function NewLaunchesPage() {
  const { openLead } = useApp();
  const [tab, setTab] = useState('all');
  const [slideIdx, setSlideIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  const launched = useMemo(() => {
    const ids = [...new Set([...MODELS.filter((m) => m.tag === 'New').map((m) => m.id), 'dzire'])];
    return ids.map(getModel).filter(Boolean).sort((a, b) => b.reviews - a.reviews);
  }, []);

  const slides = useMemo(() => {
    const list = LAUNCH_SLIDES.map((s) => ({ ...s, m: getModel(s.car) })).filter((s) => s.m);
    return list.length ? list : launched.map((m) => ({ car: m.id, type: 'studio', m }));
  }, [launched]);

  useEffect(() => {
    if (paused || slides.length <= 1) return;
    const t = setInterval(() => setSlideIdx((i) => (i + 1) % slides.length), 6000);
    return () => clearInterval(t);
  }, [paused, slides.length]);

  const filtered = useMemo(() => {
    if (tab === 'all') return launched;
    if (tab === 'ev') return launched.filter((m) => m.isEV);
    return launched.filter((m) => m.body === tab);
  }, [launched, tab]);

  const active = slides[slideIdx]?.m || launched[0];

  return (
    <div>
      {/* Studio Hero Carousel */}
      {active && (
        <section
          className="relative bg-ink text-white overflow-hidden"
          style={{
            background: `radial-gradient(circle at 72% 45%, color-mix(in srgb, ${
              PAINT[active.id] || active.color
            } 38%, #0a0d12), #07090d 72%)`,
          }}
        >
          <div className="max-w-[1240px] mx-auto px-4 py-12 sm:py-16 min-h-[460px] flex flex-col justify-between">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-6 space-y-4">
                <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-amber-300">
                  <Sparkles className="w-3.5 h-3.5" /> Just launched · {active.brandName}
                </p>
                <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">{active.name}</h1>
                <p className="text-base text-white/80">{TAGLINE[active.id] || `The new ${active.full}.`}</p>

                <dl className="grid grid-cols-3 gap-4 pt-2 border-t border-white/10">
                  <div>
                    <dt className="text-[11px] uppercase tracking-wider text-white/60">Expected price*</dt>
                    <dd className="text-sm sm:text-base font-bold mt-0.5">{expectedPrice(active)}</dd>
                  </div>
                  <div>
                    <dt className="text-[11px] uppercase tracking-wider text-white/60">
                      {active.isEV ? 'Range' : 'Mileage'}
                    </dt>
                    <dd className="text-sm sm:text-base font-bold mt-0.5">{active.effText}</dd>
                  </div>
                  <div>
                    <dt className="text-[11px] uppercase tracking-wider text-white/60">Safety</dt>
                    <dd className="text-sm sm:text-base font-bold mt-0.5">
                      {active.ncap ? `${active.ncap}★ NCAP` : 'Not rated'}
                    </dd>
                  </div>
                </dl>

                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => openLead(`${active.full} exact price`)}
                    className="px-5 py-2.5 rounded-xl bg-white text-ink font-bold text-sm hover:bg-white/90 transition cursor-pointer"
                  >
                    Get exact price
                  </button>
                  <Link
                    to={`/model/${active.id}`}
                    className="px-5 py-2.5 rounded-xl border border-white/30 text-white font-semibold text-sm hover:bg-white/10 transition"
                  >
                    View details
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-6 flex items-center justify-center h-64 sm:h-80">
                <CarVisual
                  model={active}
                  useCutout
                  imgClassName="max-h-full w-auto object-contain drop-shadow-[0_24px_32px_rgba(0,0,0,0.65)]"
                  fallbackClassName="w-4/5 max-w-[360px] h-auto"
                />
              </div>
            </div>

            <div className="mt-8 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap gap-2">
                {slides.map((s, i) => (
                  <button
                    key={s.m.id}
                    type="button"
                    onClick={() => setSlideIdx(i)}
                    className={`px-3 py-1.5 rounded-lg text-left text-xs transition cursor-pointer ${
                      i === slideIdx ? 'bg-white/20 text-white font-semibold' : 'bg-white/5 text-white/60 hover:text-white'
                    }`}
                  >
                    <span className="block text-[10px] opacity-70">{s.m.brandName}</span>
                    <span>{s.m.name}</span>
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setSlideIdx((i) => (i - 1 + slides.length) % slides.length)}
                  className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setPaused((p) => !p)}
                  className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer"
                >
                  {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => setSlideIdx((i) => (i + 1) % slides.length)}
                  className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Launch List */}
      <section className="max-w-[1240px] mx-auto px-4 py-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-extrabold text-text">Recently launched in India</h2>
            <p className="text-sm text-muted mt-0.5">
              *Indicative expected ranges shown; contact an authorised dealer for final ex-showroom &amp; on-road prices.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {[
              ['all', 'All'],
              ['suv', 'SUV'],
              ['sedan', 'Sedan'],
              ['ev', 'Electric'],
            ].map(([k, l]) => (
              <button
                key={k}
                type="button"
                onClick={() => setTab(k)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                  tab === k ? 'bg-text text-surface' : 'bg-surface border border-line text-muted hover:text-text'
                }`}
              >
                {l}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          {filtered.map((m) => (
            <article
              key={m.id}
              className="bg-surface border border-line rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-12"
            >
              <Link
                to={`/model/${m.id}`}
                className="lg:col-span-5 relative h-60 lg:h-auto flex items-center justify-center p-6 overflow-hidden"
                style={{
                  background: `radial-gradient(circle at center, color-mix(in srgb, ${
                    PAINT[m.id] || m.color
                  } 22%, var(--surface-2)), var(--surface-2))`,
                }}
              >
                <span className="absolute top-4 left-4 px-2.5 py-1 rounded-full bg-brand text-white text-[11px] font-bold">
                  Just launched
                </span>
                <CarVisual
                  model={m}
                  useCutout
                  imgClassName="max-h-52 w-auto object-contain"
                  fallbackClassName="w-4/5 max-w-[260px] h-auto"
                />
              </Link>

              <div className="lg:col-span-7 p-6 flex flex-col justify-between gap-4">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-muted">
                    {m.brandName} · {BODY[m.body]}
                  </div>
                  <div className="flex flex-wrap items-baseline justify-between gap-2 mt-1">
                    <h3 className="text-2xl font-extrabold text-text">
                      <Link to={`/model/${m.id}`} className="hover:text-brand">
                        {m.name}
                      </Link>
                    </h3>
                    <div className="text-lg font-extrabold text-brand">{expectedPrice(m)}</div>
                  </div>
                  <p className="text-sm text-muted mt-1">{TAGLINE[m.id] || `The new ${m.full}.`}</p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 py-3 border-y border-line text-xs">
                  <div>
                    <span className="text-muted block">Fuel</span>
                    <b className="text-text">{m.fuels.join(', ')}</b>
                  </div>
                  <div>
                    <span className="text-muted block">Power</span>
                    <b className="text-text">{m.powerText}</b>
                  </div>
                  <div>
                    <span className="text-muted block">{m.isEV ? 'Range' : 'Mileage'}</span>
                    <b className="text-text">{m.effText}</b>
                  </div>
                  <div>
                    <span className="text-muted block">Gearbox</span>
                    <b className="text-text">{m.transText}</b>
                  </div>
                  <div>
                    <span className="text-muted block">Safety</span>
                    <b className="text-text inline-flex items-center gap-1">
                      {m.ncap ? (
                        <>
                          <Shield className="w-3.5 h-3.5 text-accent" /> {m.ncap}★ NCAP
                        </>
                      ) : (
                        'Not yet rated'
                      )}
                    </b>
                  </div>
                  <div>
                    <span className="text-muted block">Variants</span>
                    <b className="text-text">{m.variants.length} variants</b>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-1.5">
                    {m.colors.slice(0, 6).map(([cname, c1]) => (
                      <span
                        key={cname}
                        title={cname}
                        className="w-4 h-4 rounded-full border border-line"
                        style={{ backgroundColor: c1 }}
                      />
                    ))}
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Link
                      to={`/model/${m.id}`}
                      className="px-4 py-2 rounded-xl border border-line hover:bg-surface-2 text-xs font-semibold text-text"
                    >
                      Explore model
                    </Link>
                    <button
                      type="button"
                      onClick={() => openLead(`${m.full} exact price`)}
                      className="px-4 py-2 rounded-xl bg-brand hover:bg-brand-dark text-white text-xs font-semibold cursor-pointer"
                    >
                      Get exact price
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
