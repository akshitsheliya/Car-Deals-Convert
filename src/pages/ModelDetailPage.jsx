import React, { useState, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Star, Shield, Bookmark, MapPin, Check, X, ThumbsUp, ChevronLeft, ChevronRight,
  Image as ImageIcon, ExternalLink, Clock, Gift, Maximize2, Phone
} from 'lucide-react';
import { getModel, getBrand, TIER_FEATURES, OFFERS } from '../data/cars';
import { getModelGallery } from '../data/media';
import { getDealersForModel, getOpenState, getDealerPhotos } from '../data/dealers';
import { useApp, MAX_COMPARE } from '../context/AppContext';
import { price, priceRange, lakh, inr, onRoadPrice, onRoadPct } from '../utils/format';
import { specGroups, analyseModel, getSampleReviews } from '../utils/specs';
import { useLockBodyScroll } from '../utils/useLockBodyScroll';
import CarVisual from '../components/CarVisual';
import SmoothImage from '../components/SmoothImage';
import BrandLogo from '../components/BrandLogo';

export default function ModelDetailPage() {
  const { id } = useParams();
  const model = getModel(id) || getModel('dzire');
  const brand = getBrand(model.brand);
  const { city, favs, toggleFav, compare, toggleCompare, openLead, setCityModalOpen, showToast, openImageViewer } = useApp();

  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [galleryIdx, setGalleryIdx] = useState(0);
  const [breakupOpen, setBreakupOpen] = useState(false);
  const [engFilter, setEngFilter] = useState('');
  const [transFilter, setTransFilter] = useState('');
  const [activeSpecTab, setActiveSpecTab] = useState('engine');
  const [helpfulIds, setHelpfulIds] = useState({});
  useLockBodyScroll(breakupOpen);

  const galleryItems = useMemo(() => getModelGallery(model), [model]);

  const baseVariant = model.variants[0];
  const isFav = favs.has(model.id);
  const isCmp = compare.includes(baseVariant.id);

  const onRoadMin = onRoadPrice(model.min, model.isEV);
  const onRoadMax = onRoadPrice(model.max, model.isEV);

  const filteredVariants = useMemo(() => {
    return model.variants.filter((v) => {
      if (engFilter && v.engine.key !== engFilter) return false;
      if (transFilter === 'MT' && v.trans !== 'MT') return false;
      if (transFilter === 'AUTO' && v.trans === 'MT') return false;
      return true;
    });
  }, [model.variants, engFilter, transFilter]);

  const hasAuto =
    model.variants.some((v) => v.trans !== 'MT') && model.variants.some((v) => v.trans === 'MT');

  const modelOffers = useMemo(
    () =>
      OFFERS.filter(([mid]) => mid === model.id).map(([, dealer, area, till, items]) => ({
        dealer,
        area,
        till: new Date(till + 'T00:00:00'),
        items,
        total: items.reduce((t, [, , a]) => t + a, 0),
      })),
    [model.id]
  );

  const dealers = useMemo(() => getDealersForModel(model, city), [model, city]);
  const hrs = getOpenState();

  const analysis = useMemo(() => analyseModel(model), [model]);
  const reviews = useMemo(() => getSampleReviews(model), [model]);
  const baseSpecs = useMemo(() => specGroups(baseVariant), [baseVariant]);

  const featureSrc = model.features || TIER_FEATURES;
  const getTierAdds = (t) => {
    if (model.trimAdds) return model.trimAdds[t] || [];
    if (t === 0) return ['Base trim'];
    const out = [];
    Object.values(featureSrc).forEach((rows) =>
      rows.forEach(([label, vals]) => {
        if (vals[t] !== vals[t - 1] && vals[t]) out.push(vals[t] === 1 ? label : `${label}: ${vals[t]}`);
      })
    );
    return out;
  };

  const activeColor = model.colors[selectedColorIdx] || model.colors[0];

  return (
    <div className="max-w-[1060px] mx-auto px-4 sm:px-6 py-8">
      {/* Breadcrumbs */}
      <nav className="text-xs text-muted mb-5 flex flex-wrap items-center gap-1.5">
        <Link to="/" className="hover:text-brand">Home</Link>
        <span>›</span>
        <Link to="/new-cars" className="hover:text-brand">New cars</Link>
        <span>›</span>
        <Link to={`/brand/${brand.slug}`} className="hover:text-brand">{brand.name}</Link>
        <span>›</span>
        <b className="text-text">{model.name}</b>
      </nav>

      {/* Hero Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 bg-surface border border-line rounded-3xl p-5 sm:p-8">
        {/* Gallery */}
        <div className="lg:col-span-6 space-y-4">
          <div
            className="relative h-72 sm:h-96 rounded-2xl overflow-hidden flex items-center justify-center bg-surface-2 cursor-pointer group"
            onClick={() => {
              if (galleryItems.length > 0) {
                openImageViewer(galleryItems, galleryIdx, model.full);
              }
            }}
            style={{
              background: `linear-gradient(180deg, color-mix(in srgb, ${activeColor?.[1] || model.color} 16%, var(--surface)), var(--surface-2))`,
            }}
          >
            {galleryItems.length > 0 ? (
              <>
                <SmoothImage
                  src={galleryItems[galleryIdx]?.src}
                  alt={galleryItems[galleryIdx]?.part || model.full}
                  priority
                  wrapperClassName="w-full h-full"
                  className="w-full h-full object-cover"
                />
                <span className="absolute top-3 right-3 px-2.5 py-1.5 rounded-lg bg-black/60 border border-white/15 text-white text-[11px] font-semibold inline-flex items-center gap-1.5 backdrop-blur-md opacity-85 group-hover:opacity-100">
                  <Maximize2 className="w-3.5 h-3.5" /> Full view
                </span>
                {galleryItems.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setGalleryIdx((i) => (i - 1 + galleryItems.length) % galleryItems.length);
                      }}
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/70 cursor-pointer"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setGalleryIdx((i) => (i + 1) % galleryItems.length);
                      }}
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/70 cursor-pointer"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </>
                )}
                <div className="absolute bottom-3 left-3 px-2.5 py-1 rounded-lg bg-black/60 text-white text-[11px] font-medium flex items-center gap-1.5">
                  <ImageIcon className="w-3.5 h-3.5" />
                  {galleryItems[galleryIdx]?.part}
                </div>
              </>
            ) : (
              <CarVisual model={{ ...model, color: activeColor?.[1] || model.color }} fallbackClassName="w-4/5 max-w-[320px] h-auto" />
            )}
          </div>

          {galleryItems.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {galleryItems.map((g, i) => (
                <button
                  key={g.src}
                  type="button"
                  onClick={() => setGalleryIdx(i)}
                  className={`w-20 h-14 rounded-xl overflow-hidden border-2 shrink-0 cursor-pointer ${
                    i === galleryIdx ? 'border-brand' : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={g.src} alt={g.part} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}

          {/* Color swatches */}
          <div className="pt-2">
            <div className="text-xs font-semibold text-muted mb-2">
              Colour: <b className="text-text">{activeColor?.[0]}</b>
            </div>
            <div className="flex flex-wrap gap-2">
              {model.colors.map(([cname, c1, c2], idx) => (
                <button
                  key={cname}
                  type="button"
                  title={cname}
                  onClick={() => setSelectedColorIdx(idx)}
                  className={`w-7 h-7 rounded-full border-2 transition cursor-pointer ${
                    idx === selectedColorIdx ? 'border-brand scale-110 ring-2 ring-brand/30' : 'border-line'
                  }`}
                  style={{
                    background: c2 ? `linear-gradient(135deg, ${c1} 50%, ${c2} 50%)` : c1,
                  }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Info */}
        <div className="lg:col-span-6 flex flex-col justify-between gap-5">
          <div>
            <Link to={`/brand/${brand.slug}`} className="inline-flex items-center gap-2 text-xs font-bold text-muted hover:text-brand mb-2">
              <BrandLogo brand={brand} size={28} />
              <span>{brand.name}</span>
            </Link>

            <h1 className="text-3xl sm:text-4xl font-extrabold text-text">{model.full}</h1>

            <div className="flex flex-wrap items-center gap-2.5 mt-2.5">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 text-xs font-bold">
                <Star className="w-3.5 h-3.5 fill-current" /> {model.rating}
              </span>
              <span className="text-xs text-muted">{model.reviews} owner reviews</span>
              {model.ncap > 0 ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-accent-soft text-accent text-xs font-bold">
                  <Shield className="w-3.5 h-3.5" /> {model.ncap}-star NCAP
                </span>
              ) : (
                <span className="px-2.5 py-1 rounded-full bg-surface-2 text-muted text-xs">NCAP: not tested</span>
              )}
              {model.tag && (
                <span className="px-2.5 py-1 rounded-full bg-brand text-white text-xs font-bold">{model.tag}</span>
              )}
            </div>

            <div className="mt-5 p-4 rounded-2xl bg-surface-2/60 border border-line">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div className="text-2xl sm:text-3xl font-extrabold text-text">
                  ₹ {lakh(onRoadMin)} – {lakh(onRoadMax)} Lakh
                </div>
                <button
                  type="button"
                  onClick={() => setBreakupOpen(true)}
                  className="text-xs font-semibold text-brand hover:underline cursor-pointer"
                >
                  View Price Breakup
                </button>
              </div>
              <button
                type="button"
                onClick={() => setCityModalOpen(true)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-muted hover:text-brand mt-1 cursor-pointer"
              >
                <MapPin className="w-3.5 h-3.5 text-brand" /> On-Road Price, {city}
              </button>
              <div className="text-xs text-muted mt-1">
                Ex-showroom {priceRange(model)} · {model.variants.length} variants
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5">
              {[
                ['Fuel', model.fuels.join(' / ')],
                [model.isEV ? 'Range' : 'Mileage', model.effText],
                ['Power', model.powerText],
                ['Seats', `${model.seats} seats`],
              ].map(([k, v]) => (
                <div key={k} className="p-3 rounded-xl bg-surface-2/40 border border-line text-xs">
                  <span className="text-muted block">{k}</span>
                  <b className="text-text mt-0.5 block truncate">{v}</b>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              to={`/emi?m=${model.id}`}
              className="flex-1 py-3 px-5 rounded-xl bg-brand hover:bg-brand-dark text-white text-center font-bold text-sm transition-colors"
            >
              Calculate EMI
            </Link>
            <button
              type="button"
              onClick={() => toggleCompare(baseVariant.id, `${model.name} ${baseVariant.name}`)}
              className={`px-4 py-3 rounded-xl border text-sm font-semibold transition-colors cursor-pointer ${
                isCmp ? 'border-brand bg-brand-soft text-brand' : 'border-line hover:border-brand text-text'
              }`}
            >
              {isCmp ? 'In compare ✓' : '+ Add to compare'}
            </button>
            <button
              type="button"
              onClick={() => toggleFav(model.id, model.name)}
              aria-label="Save car"
              className={`p-3 rounded-xl border transition-colors cursor-pointer ${
                isFav ? 'bg-brand text-white border-brand' : 'border-line text-muted hover:text-brand hover:border-brand'
              }`}
            >
              <Bookmark className="w-5 h-5" fill={isFav ? 'currentColor' : 'none'} />
            </button>
          </div>
        </div>
      </div>

      {/* Variants Table */}
      <section id="variants" className="mt-10 bg-surface border border-line rounded-3xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
          <div>
            <h2 className="text-xl font-extrabold text-text">{model.name} price &amp; variants</h2>
            <p className="text-xs text-muted mt-0.5">Ex-showroom prices. Click any variant for full specs &amp; EMI.</p>
          </div>

          <div className="flex flex-wrap gap-2">
            {model.engines.length > 1 && (
              <div className="flex flex-wrap gap-1 bg-surface-2 p-1 rounded-xl">
                <button
                  type="button"
                  onClick={() => setEngFilter('')}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                    !engFilter ? 'bg-surface text-text shadow-xs' : 'text-muted'
                  }`}
                >
                  All engines
                </button>
                {model.engines.map((e) => (
                  <button
                    key={e.key}
                    type="button"
                    onClick={() => setEngFilter(e.key)}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                      engFilter === e.key ? 'bg-surface text-text shadow-xs' : 'text-muted'
                    }`}
                  >
                    {e.label}
                  </button>
                ))}
              </div>
            )}

            {hasAuto && (
              <div className="flex gap-1 bg-surface-2 p-1 rounded-xl">
                {[
                  ['', 'All'],
                  ['MT', 'Manual'],
                  ['AUTO', 'Automatic'],
                ].map(([k, l]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setTransFilter(k)}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                      transFilter === k ? 'bg-surface text-text shadow-xs' : 'text-muted'
                    }`}
                  >
                    {l}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[600px]">
            <thead>
              <tr className="border-b border-line text-xs uppercase tracking-wider text-muted">
                <th className="py-3 pr-4">Variant</th>
                <th className="py-3 px-4">Fuel &amp; Gearbox</th>
                <th className="py-3 px-4">{model.isEV ? 'Range' : 'Mileage'}</th>
                <th className="py-3 px-4">Ex-showroom</th>
                <th className="py-3 pl-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line text-sm">
              {filteredVariants.map((v) => (
                <tr key={v.id} className="hover:bg-surface-2/40">
                  <td className="py-3.5 pr-4">
                    <Link to={`/variant/${v.id}`} className="font-bold text-text hover:text-brand">
                      {v.name}
                    </Link>
                    <div className="text-xs text-muted">{v.trim} trim</div>
                  </td>
                  <td className="py-3.5 px-4 text-xs text-muted">
                    {v.fuel} · {v.transName}
                  </td>
                  <td className="py-3.5 px-4 text-xs font-semibold text-text">{v.mileageText}</td>
                  <td className="py-3.5 px-4 font-extrabold text-text">{price(v.price)}</td>
                  <td className="py-3.5 pl-4 text-right space-x-2">
                    <Link
                      to={`/emi?v=${v.id}`}
                      className="text-xs font-semibold text-muted hover:text-brand"
                    >
                      EMI
                    </Link>
                    <Link
                      to={`/variant/${v.id}`}
                      className="px-3 py-1.5 rounded-lg bg-brand-soft text-brand hover:bg-brand hover:text-white text-xs font-semibold transition-colors inline-block"
                    >
                      Specs →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Specs & Pros/Cons */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-8">
        <section className="lg:col-span-7 bg-surface border border-line rounded-3xl p-6">
          <h2 className="text-xl font-extrabold text-text mb-4">Key specifications</h2>
          <div className="flex flex-wrap gap-1.5 mb-4">
            {baseSpecs.map((g) => (
              <button
                key={g.key}
                type="button"
                onClick={() => setActiveSpecTab(g.key)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition ${
                  activeSpecTab === g.key ? 'bg-text text-surface' : 'bg-surface-2 text-muted hover:text-text'
                }`}
              >
                {g.title}
              </button>
            ))}
          </div>
          <dl className="divide-y divide-line text-sm">
            {(baseSpecs.find((g) => g.key === activeSpecTab) || baseSpecs[0]).rows.map((r) => (
              <div key={r.label} className="py-2.5 flex items-center justify-between gap-4">
                <dt className="text-muted">{r.label}</dt>
                <dd className="font-semibold text-text text-right">{r.text}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="lg:col-span-5 bg-surface border border-line rounded-3xl p-6 space-y-5">
          <div>
            <h2 className="text-xl font-extrabold text-text">Expert verdict</h2>
            <p className="text-sm font-semibold text-brand mt-1">{analysis.headline}</p>
            <div className="mt-3 flex items-center gap-3">
              <div className="px-3 py-1.5 rounded-xl bg-accent text-white font-extrabold text-lg">
                {analysis.expert10}/10
              </div>
              <span className="text-xs text-muted">CarOne data-driven score</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 text-xs">
            {analysis.cats.map(([, label, sc]) => (
              <div key={label} className="p-2.5 rounded-xl bg-surface-2/60 border border-line flex justify-between">
                <span className="text-muted">{label}</span>
                <b className="text-text">{sc}/5</b>
              </div>
            ))}
          </div>

          {(model.pros || model.cons) && (
            <div className="space-y-3 pt-2 border-t border-line text-xs">
              {model.pros && (
                <div>
                  <h3 className="font-bold text-accent mb-1.5">What&apos;s good</h3>
                  <ul className="space-y-1">
                    {model.pros.map((p) => (
                      <li key={p} className="flex items-start gap-1.5 text-text">
                        <Check className="w-3.5 h-3.5 text-accent shrink-0 mt-0.5" />
                        <span>{p}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {model.cons && (
                <div>
                  <h3 className="font-bold text-brand mb-1.5">What could be better</h3>
                  <ul className="space-y-1">
                    {model.cons.map((c) => (
                      <li key={c} className="flex items-start gap-1.5 text-text">
                        <X className="w-3.5 h-3.5 text-brand shrink-0 mt-0.5" />
                        <span>{c}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </section>
      </div>

      {/* Dealers in City */}
      <section className="mt-8 bg-surface border border-line rounded-3xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div>
            <h2 className="text-xl font-extrabold text-text">
              {model.name} dealers in <span className="text-brand">{city}</span>
            </h2>
            <p className="text-xs text-muted mt-0.5">
              {dealers.length} authorised showrooms for test drives, quotes &amp; offers.
            </p>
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
          {dealers.map((d) => {
            const dPhoto = getDealerPhotos(d)[0];
            return (
              <article key={d.id} className="rounded-2xl border border-line hover:border-brand/60 bg-surface-2/30 overflow-hidden flex flex-col justify-between transition-colors">
                {dPhoto && (
                  <div className="h-32 bg-surface-2 overflow-hidden relative">
                    <img src={dPhoto.src} alt={d.name} className="w-full h-full object-cover" />
                    <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-brand text-white text-[10px] font-bold">
                      {d.distanceKm} km away
                    </span>
                  </div>
                )}
                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2.5 mb-2">
                      <BrandLogo brand={d.brand} size={32} />
                      <div>
                        <Link to={d.url} className="text-sm font-bold text-text hover:text-brand block">
                          {d.name}
                        </Link>
                        <span className="text-[11px] text-accent font-medium">
                          Authorized {d.brand.name} {d.channel}
                        </span>
                      </div>
                    </div>
                    <div className="text-xs text-muted space-y-1">
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-brand" /> {d.area}, {d.city}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5" /> {d.phone}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" /> {hrs.text}
                      </div>
                    </div>
                    {d.offer && (
                      <div className="mt-2.5 p-2 rounded-xl bg-accent-soft text-accent text-xs font-semibold flex items-center gap-1.5">
                        <Gift className="w-3.5 h-3.5 shrink-0" />
                        Save up to {inr(d.offer.total)}
                      </div>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Link
                      to={d.url}
                      className="flex-1 py-2 rounded-xl bg-brand hover:bg-brand-dark text-white text-center text-xs font-semibold transition-colors"
                    >
                      Storefront →
                    </Link>
                    <a
                      href={d.maps}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-2 rounded-xl border border-line text-xs font-semibold inline-flex items-center gap-1 hover:border-brand transition-colors"
                    >
                      Map <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Owner Reviews */}
      <section className="mt-8 bg-surface border border-line rounded-3xl p-6">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-xl font-extrabold text-text">Owner reviews</h2>
            <p className="text-xs text-muted">Sample owner experiences based on {model.full} specifications.</p>
          </div>
          <button
            type="button"
            onClick={() => showToast('Review submission is available when connected to a backend.')}
            className="px-4 py-2 rounded-xl border border-line text-xs font-semibold hover:bg-surface-2 cursor-pointer"
          >
            Write a review
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {reviews.map((r) => (
            <article key={r.id} className="p-4 rounded-2xl border border-line bg-surface-2/30 flex flex-col justify-between gap-3">
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-500">
                    <Star className="w-3.5 h-3.5 fill-current" /> {r.rating}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-surface border border-line text-[10px] font-semibold text-muted">
                    Sample
                  </span>
                </div>
                <h3 className="text-sm font-bold text-text">{r.title}</h3>
                <p className="text-xs text-muted mt-1.5 leading-relaxed">{r.body}</p>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-line text-[11px] text-muted">
                <span>
                  {r.author} · {r.city}
                </span>
                <button
                  type="button"
                  onClick={() => setHelpfulIds((prev) => ({ ...prev, [r.id]: !prev[r.id] }))}
                  className={`inline-flex items-center gap-1 cursor-pointer ${
                    helpfulIds[r.id] ? 'text-brand font-bold' : 'hover:text-text'
                  }`}
                >
                  <ThumbsUp className="w-3 h-3" /> {r.helpful + (helpfulIds[r.id] ? 1 : 0)}
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Price Breakup Modal */}
      {breakupOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setBreakupOpen(false)}
        >
          <div
            className="bg-surface border border-line rounded-2xl w-full max-w-3xl max-h-[85vh] overflow-y-auto overscroll-contain p-6 shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setBreakupOpen(false)}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-surface-2 text-muted cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-xl font-bold text-text">{model.full} on-road price breakup</h3>
            <p className="text-xs text-muted mt-1">
              Estimated on-road prices in <b>{city}</b>. Includes approx. RTO, insurance and other charges
              {model.isEV ? ' (EV road tax waived)' : ''}.
            </p>
            <div className="overflow-x-auto mt-4">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-line text-muted uppercase">
                    <th className="py-2 pr-3">Variant</th>
                    <th className="py-2 px-3">Ex-showroom</th>
                    <th className="py-2 px-3">RTO</th>
                    <th className="py-2 px-3">Insurance</th>
                    <th className="py-2 pl-3 text-right">On-road</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {model.variants.map((v) => {
                    const ex = v.price * 1e5;
                    const rto = model.isEV ? 0 : ex * 0.09;
                    const ins = ex * 0.035;
                    const oth = ex * 0.01;
                    return (
                      <tr key={v.id}>
                        <td className="py-2.5 pr-3 font-semibold text-text">{v.name}</td>
                        <td className="py-2.5 px-3">{inr(ex)}</td>
                        <td className="py-2.5 px-3">{model.isEV ? 'Waived' : inr(rto)}</td>
                        <td className="py-2.5 px-3">{inr(ins)}</td>
                        <td className="py-2.5 pl-3 text-right font-extrabold text-brand">
                          {inr(ex + rto + ins + oth)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
