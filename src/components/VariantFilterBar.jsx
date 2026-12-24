import React, { useState, useMemo } from 'react';
import {
  SlidersHorizontal, Shield, Sparkles, Monitor, Users, Settings2, X, Check, RotateCcw
} from 'lucide-react';
import { TIER_FEATURES } from '../data/cars';

export const EMPTY_VARIANT_FILTERS = {
  subTrans: [],
  safetyRating: 0,
  minAirbags: 0,
  features: [],
  seating: [],
};

const FILTER_CATEGORIES = [
  { id: 'transmission', label: 'Gearbox', icon: Settings2 },
  { id: 'safety', label: 'Safety', icon: Shield },
  { id: 'comfort', label: 'Comfort & Style', icon: Sparkles },
  { id: 'tech', label: 'Tech & Convenience', icon: Monitor },
  { id: 'seating', label: 'Seating', icon: Users },
];

const SUB_TRANS_OPTIONS = [
  { id: 'MT', label: 'Manual', desc: '5 / 6-speed MT' },
  { id: 'AMT', label: 'AMT', desc: 'Automated Manual Transmission' },
  { id: 'CVT', label: 'CVT / IVT', desc: 'Continuous Variable Transmission' },
  { id: 'TC', label: 'TC (AT)', desc: 'Torque Converter Automatic' },
  { id: 'DCT', label: 'DCT / DSG', desc: 'Dual Clutch Transmission' },
  { id: 'SEMI', label: 'Semi-Automatic', desc: 'Clutchless Manual (iMT)' },
];

const SAFETY_RATING_OPTIONS = [5, 4, 3, 2, 1];
const AIRBAG_OPTIONS = [12, 10, 8, 6, 4, 2];

const COMFORT_GROUPS = [
  {
    title: 'Sunroof / Moonroof',
    items: [
      { id: 'panoramic_sunroof', label: 'Panoramic Sunroof' },
      { id: 'standard_sunroof', label: 'Standard Sunroof' },
      { id: 'any_sunroof', label: 'Any Sunroof' },
    ],
  },
  {
    title: 'Seating Comfort',
    items: [
      { id: 'electric_seats', label: 'Electrically Adjustable Seats' },
      { id: 'ventilated_seats', label: 'Ventilated Seats' },
      { id: 'rear_headrests', label: 'Rear Adjustable Headrests' },
      { id: 'leather_upholstery', label: 'Leather Upholstery' },
    ],
  },
  {
    title: 'Air Conditioning',
    items: [
      { id: 'rear_ac', label: 'Rear AC Vents' },
      { id: 'dual_zone_ac', label: 'Dual/Multi Zone AC' },
      { id: 'auto_climate', label: 'Automatic Climate Control' },
    ],
  },
];

const TECH_OPTIONS = [
  { id: 'camera_360', label: '360 Camera' },
  { id: 'reverse_camera', label: 'Reverse Camera' },
  { id: 'parking_sensors', label: 'Parking Sensors' },
  { id: 'tpms', label: 'TPMS', desc: 'Tyre Pressure Monitoring System' },
  { id: 'touchscreen', label: 'Touch Screen Display' },
  { id: 'music_system', label: 'Music System' },
  { id: 'voice_control', label: 'Voice Control' },
  { id: 'android_auto', label: 'Android Auto' },
  { id: 'apple_carplay', label: 'Apple Carplay' },
  { id: 'wireless_charging', label: 'Wireless Charging' },
];

const SEATING_OPTIONS = [
  { id: '2', label: '2 Seater' },
  { id: '4-5', label: '4/5 Seater' },
  { id: '6', label: '6 Seater' },
  { id: '7', label: '7 Seater' },
  { id: '8+', label: '8+ Seater' },
];

export function formatEngineTabLabel(engine, allEngines = []) {
  const sameFuel = allEngines.filter((e) => e.fuelCode === engine.fuelCode);
  if (engine.fuelCode === 'P') {
    if (/turbo/i.test(engine.label)) return 'Petrol Turbo';
    return sameFuel.length > 1 && !sameFuel.every((e) => /turbo/i.test(e.label))
      ? engine.label
      : 'Petrol';
  }
  if (engine.fuelCode === 'D') return sameFuel.length > 1 ? engine.label : 'Diesel';
  if (engine.fuelCode === 'C') return sameFuel.length > 1 ? engine.label : 'CNG';
  if (engine.fuelCode === 'H') return sameFuel.length > 1 ? engine.label : 'Hybrid';
  if (engine.fuelCode === 'E') return sameFuel.length > 1 ? engine.label : 'Electric';
  return engine.label;
}

export function getVariantFeatureSet(variant, model) {
  const featSrc = model.features || TIER_FEATURES;
  const tier = variant.tier || 0;
  const tokens = [];

  Object.values(featSrc).forEach((rows) => {
    rows.forEach(([label, vals]) => {
      const val = vals[Math.min(tier, vals.length - 1)];
      if (val && val !== 0 && val !== false) {
        tokens.push(`${label} ${val === 1 ? '' : val}`.toLowerCase());
      }
    });
  });

  if (model.trimAdds) {
    for (let t = 0; t <= Math.min(tier, model.trimAdds.length - 1); t++) {
      (model.trimAdds[t] || []).forEach((s) => tokens.push(String(s).toLowerCase()));
    }
  }

  const blob = tokens.join(' | ');
  const has = (rx) => rx.test(blob);

  const set = new Set();
  if (has(/panoramic.*sunroof|sunroof.*panoramic/)) {
    set.add('panoramic_sunroof');
    set.add('any_sunroof');
  }
  if (has(/sunroof|moonroof/)) {
    if (!set.has('panoramic_sunroof')) set.add('standard_sunroof');
    set.add('any_sunroof');
  }
  if (has(/electric.*seat|powered.*seat/)) set.add('electric_seats');
  if (has(/ventilated seat/)) set.add('ventilated_seats');
  if (has(/rear.*headrest|adjustable headrest/)) set.add('rear_headrests');
  if (has(/leather upholstery|leatherette seat|leather seat/)) set.add('leather_upholstery');
  if (has(/rear ac/)) set.add('rear_ac');
  if (has(/dual.*zone|multi.*zone/)) set.add('dual_zone_ac');
  if (has(/automatic climate|auto climate|auto ac/)) set.add('auto_climate');
  if (has(/360.? camera|360-degree camera/)) set.add('camera_360');
  if (has(/rear.*camera|reverse.*camera/)) set.add('reverse_camera');
  if (has(/parking sensor/)) set.add('parking_sensors');
  if (has(/tpms|tyre pressure/)) set.add('tpms');
  if (has(/touchscreen|touch screen|smartplay/)) set.add('touchscreen');
  if (has(/speaker|music system|audio|arkamys/)) set.add('music_system');
  if (has(/voice assistant|voice control|voice command/)) set.add('voice_control');
  if (has(/android auto/)) set.add('android_auto');
  if (has(/apple carplay|carplay/)) set.add('apple_carplay');
  if (has(/wireless charg/)) set.add('wireless_charging');

  return set;
}

export function getVariantAirbags(variant, model) {
  const tier = variant.tier || 0;
  return Array.isArray(model.airbags)
    ? model.airbags[Math.min(tier, model.airbags.length - 1)]
    : model.airbags || 2;
}

export function matchesSubTrans(variant, code) {
  if (code === 'MT') return variant.trans === 'MT';
  if (code === 'AMT') return variant.trans === 'AMT';
  if (code === 'CVT') return ['CVT', 'IVT', 'eCVT'].includes(variant.trans);
  if (code === 'TC') return ['AT', 'EV'].includes(variant.trans);
  if (code === 'DCT') return ['DCT', 'DSG'].includes(variant.trans);
  if (code === 'SEMI') return variant.trans === 'iMT';
  return false;
}

export function matchesSeatingCode(seats, code) {
  if (code === '2') return seats === 2;
  if (code === '4-5') return seats === 4 || seats === 5;
  if (code === '6') return seats === 6;
  if (code === '7') return seats === 7;
  if (code === '8+') return seats >= 8;
  return false;
}

export function variantMatchesAdvancedFilters(variant, model, f = EMPTY_VARIANT_FILTERS) {
  if (f.subTrans.length > 0 && !f.subTrans.some((code) => matchesSubTrans(variant, code))) {
    return false;
  }
  if (f.safetyRating > 0 && (model.ncap || 0) < f.safetyRating) {
    return false;
  }
  if (f.minAirbags > 0 && getVariantAirbags(variant, model) < f.minAirbags) {
    return false;
  }
  if (f.seating.length > 0 && !f.seating.some((code) => matchesSeatingCode(model.seats, code))) {
    return false;
  }
  if (f.features.length > 0) {
    const featSet = getVariantFeatureSet(variant, model);
    if (!f.features.every((fid) => featSet.has(fid))) return false;
  }
  return true;
}

export default function VariantFilterBar({
  model,
  engFilter,
  setEngFilter,
  transFilter,
  setTransFilter,
  filterState,
  setFilterState,
  onReset,
}) {
  const [openCat, setOpenCat] = useState(null);

  const hasAuto = useMemo(
    () => model.variants.some((v) => v.trans !== 'MT') && model.variants.some((v) => v.trans === 'MT'),
    [model.variants]
  );

  // Pre-compute availability counts per option on this car (for smart enable/disable like CarWale)
  const availability = useMemo(() => {
    const subTrans = {};
    const features = {};
    const seating = {};
    const ncap = {};
    const airbags = {};

    SUB_TRANS_OPTIONS.forEach((o) => {
      subTrans[o.id] = model.variants.filter((v) => matchesSubTrans(v, o.id)).length;
    });
    SAFETY_RATING_OPTIONS.forEach((star) => {
      ncap[star] = (model.ncap || 0) >= star ? model.variants.length : 0;
    });
    AIRBAG_OPTIONS.forEach((cnt) => {
      airbags[cnt] = model.variants.filter((v) => getVariantAirbags(v, model) >= cnt).length;
    });
    SEATING_OPTIONS.forEach((o) => {
      seating[o.id] = matchesSeatingCode(model.seats, o.id) ? model.variants.length : 0;
    });

    const variantFeatSets = model.variants.map((v) => getVariantFeatureSet(v, model));
    [...COMFORT_GROUPS.flatMap((g) => g.items), ...TECH_OPTIONS].forEach((opt) => {
      features[opt.id] = variantFeatSets.filter((s) => s.has(opt.id)).length;
    });

    return { subTrans, features, seating, ncap, airbags };
  }, [model]);

  const categoryActiveCount = (catId) => {
    if (catId === 'transmission') return filterState.subTrans.length;
    if (catId === 'safety') return (filterState.safetyRating ? 1 : 0) + (filterState.minAirbags ? 1 : 0);
    if (catId === 'comfort') {
      const ids = new Set(COMFORT_GROUPS.flatMap((g) => g.items.map((i) => i.id)));
      return filterState.features.filter((id) => ids.has(id)).length;
    }
    if (catId === 'tech') {
      const ids = new Set(TECH_OPTIONS.map((i) => i.id));
      return filterState.features.filter((id) => ids.has(id)).length;
    }
    if (catId === 'seating') return filterState.seating.length;
    return 0;
  };

  const totalAdvancedCount =
    filterState.subTrans.length +
    (filterState.safetyRating ? 1 : 0) +
    (filterState.minAirbags ? 1 : 0) +
    filterState.features.length +
    filterState.seating.length;

  const hasAnyFilter = Boolean(engFilter || transFilter || totalAdvancedCount > 0);

  const toggleArrayVal = (key, val) => {
    setFilterState((prev) => {
      const list = prev[key];
      const next = list.includes(val) ? list.filter((x) => x !== val) : [...list, val];
      return { ...prev, [key]: next };
    });
  };

  const activeChips = useMemo(() => {
    const chips = [];
    filterState.subTrans.forEach((id) => {
      const opt = SUB_TRANS_OPTIONS.find((o) => o.id === id);
      if (opt) chips.push({ key: `st-${id}`, label: opt.label, remove: () => toggleArrayVal('subTrans', id) });
    });
    if (filterState.safetyRating) {
      chips.push({
        key: 'ncap',
        label: filterState.safetyRating === 5 ? '5★ NCAP' : `${filterState.safetyRating}★ & above`,
        remove: () => setFilterState((p) => ({ ...p, safetyRating: 0 })),
      });
    }
    if (filterState.minAirbags) {
      chips.push({
        key: 'airbags',
        label: `${filterState.minAirbags}+ Airbags`,
        remove: () => setFilterState((p) => ({ ...p, minAirbags: 0 })),
      });
    }
    const allFeatOpts = [...COMFORT_GROUPS.flatMap((g) => g.items), ...TECH_OPTIONS];
    filterState.features.forEach((id) => {
      const opt = allFeatOpts.find((o) => o.id === id);
      if (opt) chips.push({ key: `ft-${id}`, label: opt.label, remove: () => toggleArrayVal('features', id) });
    });
    filterState.seating.forEach((id) => {
      const opt = SEATING_OPTIONS.find((o) => o.id === id);
      if (opt) chips.push({ key: `seat-${id}`, label: opt.label, remove: () => toggleArrayVal('seating', id) });
    });
    return chips;
  }, [filterState]);

  return (
    <div className="p-4 sm:px-6 sm:py-5 bg-surface-2/35 border-b border-line">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="inline-flex items-center gap-2 text-xs font-semibold text-text">
          <SlidersHorizontal className="w-3.5 h-3.5 text-brand" />
          <span>Filter by Fuel Type, Transmission &amp; Features</span>
        </div>
        {hasAnyFilter && (
          <button
            type="button"
            onClick={() => {
              onReset();
              setOpenCat(null);
            }}
            className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" /> Reset all filters
          </button>
        )}
      </div>

      {/* Fuel Type Underline Tabs (CarWale Clarity: All | Petrol | Petrol Turbo | CNG | Diesel) */}
      <div className="flex items-center gap-6 border-b border-line overflow-x-auto no-scrollbar">
        <button
          type="button"
          onClick={() => setEngFilter('')}
          className={`pb-2.5 text-[13px] sm:text-sm font-semibold border-b-2 transition-colors cursor-pointer whitespace-nowrap -mb-px ${
            !engFilter ? 'border-brand text-brand' : 'border-transparent text-muted hover:text-text'
          }`}
        >
          All
        </button>
        {model.engines.map((e) => (
          <button
            key={e.key}
            type="button"
            onClick={() => setEngFilter(e.key)}
            className={`pb-2.5 text-[13px] sm:text-sm font-semibold border-b-2 transition-colors cursor-pointer whitespace-nowrap -mb-px ${
              engFilter === e.key ? 'border-brand text-brand' : 'border-transparent text-muted hover:text-text'
            }`}
          >
            {formatEngineTabLabel(e, model.engines)}
          </button>
        ))}
      </div>

      {/* Transmission + Discoverable Features Category Row (Replaces buried popup!) */}
      <div className="pt-3.5 flex flex-wrap items-center gap-2">
        {hasAuto && (
          <div className="inline-flex items-center rounded-lg border border-line bg-surface p-0.5 mr-1">
            {[
              ['', 'All'],
              ['MT', 'Manual'],
              ['AUTO', 'Automatic'],
            ].map(([k, l]) => (
              <button
                key={k}
                type="button"
                onClick={() => setTransFilter(k)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  transFilter === k ? 'bg-brand text-white font-semibold' : 'text-muted hover:text-text'
                }`}
              >
                {l}
              </button>
            ))}
          </div>
        )}

        {/* Prominent Features Pills — Immediately Visible & Clickable */}
        <div className="flex flex-wrap items-center gap-1.5">
          {FILTER_CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const count = categoryActiveCount(cat.id);
            const isOpen = openCat === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setOpenCat(isOpen ? null : cat.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                  isOpen
                    ? 'bg-brand text-white border-brand'
                    : count > 0
                    ? 'bg-brand-soft text-brand border-brand font-semibold'
                    : 'bg-surface text-text border-line hover:border-brand/50'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{cat.label}</span>
                {count > 0 && (
                  <span
                    className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold leading-tight ${
                      isOpen ? 'bg-white/20 text-white' : 'bg-brand text-white'
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Inline Expandable Feature Filter Tray (No blocking popup!) */}
      {openCat && (
        <div className="mt-3.5 rounded-2xl bg-surface border border-line p-4 sm:p-5 shadow-xs">
          <div className="flex items-center justify-between gap-3 pb-3 mb-3.5 border-b border-line">
            <div className="text-xs sm:text-sm font-semibold text-text">
              {FILTER_CATEGORIES.find((c) => c.id === openCat)?.label} Filters
            </div>
            <button
              type="button"
              onClick={() => setOpenCat(null)}
              aria-label="Close feature filter panel"
              className="inline-flex items-center gap-1 text-xs font-medium text-muted hover:text-text cursor-pointer"
            >
              Done <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {openCat === 'transmission' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {SUB_TRANS_OPTIONS.map((opt) => {
                const count = availability.subTrans[opt.id] || 0;
                const checked = filterState.subTrans.includes(opt.id);
                const disabled = count === 0 && !checked;
                return (
                  <label
                    key={opt.id}
                    className={`flex items-start gap-2.5 p-2.5 rounded-xl border text-xs transition-colors ${
                      disabled
                        ? 'opacity-45 cursor-not-allowed border-line/60 bg-surface-2/30'
                        : checked
                        ? 'border-brand bg-brand-soft/60 cursor-pointer'
                        : 'border-line hover:border-brand/40 cursor-pointer'
                    }`}
                  >
                    <input
                      type="checkbox"
                      disabled={disabled}
                      checked={checked}
                      onChange={() => toggleArrayVal('subTrans', opt.id)}
                      className="mt-0.5 w-3.5 h-3.5 accent-brand cursor-pointer disabled:cursor-not-allowed"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold text-text flex items-center justify-between gap-1">
                        <span>{opt.label}</span>
                        {count > 0 && <span className="text-[11px] font-normal text-muted">({count})</span>}
                      </div>
                      <div className="text-[11px] text-muted">{opt.desc}</div>
                    </div>
                  </label>
                );
              })}
            </div>
          )}

          {openCat === 'safety' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <div className="text-xs font-semibold text-text mb-2.5">Safety Ratings (NCAP)</div>
                <div className="space-y-1.5">
                  {SAFETY_RATING_OPTIONS.map((star) => {
                    const avail = availability.ncap[star] > 0;
                    const active = filterState.safetyRating === star;
                    return (
                      <button
                        key={star}
                        type="button"
                        disabled={!avail && !active}
                        onClick={() =>
                          setFilterState((p) => ({ ...p, safetyRating: active ? 0 : star }))
                        }
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-lg border text-xs transition-colors ${
                          !avail && !active
                            ? 'opacity-45 cursor-not-allowed border-line/50 text-muted'
                            : active
                            ? 'border-brand bg-brand-soft text-brand font-semibold cursor-pointer'
                            : 'border-line hover:border-brand/40 text-text cursor-pointer'
                        }`}
                      >
                        <span>
                          ★ {star} Star{star < 5 ? ' & above' : ''}
                        </span>
                        {active && <Check className="w-3.5 h-3.5" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="text-xs font-semibold text-text mb-2.5">Airbags</div>
                <div className="grid grid-cols-2 gap-2">
                  {AIRBAG_OPTIONS.map((cnt) => {
                    const avail = availability.airbags[cnt] > 0;
                    const active = filterState.minAirbags === cnt;
                    return (
                      <button
                        key={cnt}
                        type="button"
                        disabled={!avail && !active}
                        onClick={() =>
                          setFilterState((p) => ({ ...p, minAirbags: active ? 0 : cnt }))
                        }
                        className={`flex items-center justify-between px-3 py-2 rounded-lg border text-xs transition-colors ${
                          !avail && !active
                            ? 'opacity-45 cursor-not-allowed border-line/50 text-muted'
                            : active
                            ? 'border-brand bg-brand-soft text-brand font-semibold cursor-pointer'
                            : 'border-line hover:border-brand/40 text-text cursor-pointer'
                        }`}
                      >
                        <span>{cnt} &amp; more</span>
                        {active && <Check className="w-3.5 h-3.5" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {openCat === 'comfort' && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              {COMFORT_GROUPS.map((grp) => (
                <div key={grp.title}>
                  <div className="text-xs font-semibold text-text mb-2.5">{grp.title}</div>
                  <div className="space-y-2">
                    {grp.items.map((opt) => {
                      const count = availability.features[opt.id] || 0;
                      const checked = filterState.features.includes(opt.id);
                      const disabled = count === 0 && !checked;
                      return (
                        <label
                          key={opt.id}
                          className={`flex items-center gap-2 text-xs ${
                            disabled ? 'opacity-45 cursor-not-allowed text-muted' : 'cursor-pointer text-text'
                          }`}
                        >
                          <input
                            type="checkbox"
                            disabled={disabled}
                            checked={checked}
                            onChange={() => toggleArrayVal('features', opt.id)}
                            className="w-3.5 h-3.5 accent-brand cursor-pointer disabled:cursor-not-allowed"
                          />
                          <span className="flex-1">{opt.label}</span>
                          {count > 0 && <span className="text-[11px] text-muted">({count})</span>}
                        </label>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          {openCat === 'tech' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {TECH_OPTIONS.map((opt) => {
                const count = availability.features[opt.id] || 0;
                const checked = filterState.features.includes(opt.id);
                const disabled = count === 0 && !checked;
                return (
                  <label
                    key={opt.id}
                    className={`flex items-start gap-2.5 p-2.5 rounded-xl border text-xs transition-colors ${
                      disabled
                        ? 'opacity-45 cursor-not-allowed border-line/60 bg-surface-2/30'
                        : checked
                        ? 'border-brand bg-brand-soft/60 cursor-pointer'
                        : 'border-line hover:border-brand/40 cursor-pointer'
                    }`}
                  >
                    <input
                      type="checkbox"
                      disabled={disabled}
                      checked={checked}
                      onChange={() => toggleArrayVal('features', opt.id)}
                      className="mt-0.5 w-3.5 h-3.5 accent-brand cursor-pointer disabled:cursor-not-allowed"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="font-medium text-text flex items-center justify-between gap-1">
                        <span>{opt.label}</span>
                        {count > 0 && <span className="text-[11px] text-muted">({count})</span>}
                      </div>
                      {opt.desc && <div className="text-[10px] text-muted">{opt.desc}</div>}
                    </div>
                  </label>
                );
              })}
            </div>
          )}

          {openCat === 'seating' && (
            <div className="flex flex-wrap items-center gap-2.5">
              {SEATING_OPTIONS.map((opt) => {
                const count = availability.seating[opt.id] || 0;
                const checked = filterState.seating.includes(opt.id);
                const disabled = count === 0 && !checked;
                return (
                  <label
                    key={opt.id}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs transition-colors ${
                      disabled
                        ? 'opacity-45 cursor-not-allowed border-line/60 text-muted'
                        : checked
                        ? 'border-brand bg-brand-soft text-brand font-semibold cursor-pointer'
                        : 'border-line hover:border-brand/40 text-text cursor-pointer'
                    }`}
                  >
                    <input
                      type="checkbox"
                      disabled={disabled}
                      checked={checked}
                      onChange={() => toggleArrayVal('seating', opt.id)}
                      className="w-3.5 h-3.5 accent-brand cursor-pointer disabled:cursor-not-allowed"
                    />
                    <span>{opt.label}</span>
                  </label>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Active Feature Filter Chips */}
      {activeChips.length > 0 && (
        <div className="mt-3 pt-2.5 border-t border-line/60 flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] text-muted mr-1">Active:</span>
          {activeChips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              onClick={chip.remove}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-brand-soft text-brand text-[11px] font-semibold hover:bg-brand hover:text-white transition-colors cursor-pointer"
            >
              <span>{chip.label}</span>
              <X className="w-3 h-3" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
