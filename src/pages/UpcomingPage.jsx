import React, { useState, useMemo } from 'react';
import { Calendar, Bell } from 'lucide-react';
import { UPCOMING, BODY, getBrand } from '../data/cars';
import { useApp } from '../context/AppContext';
import CarVisual from '../components/CarVisual';

const KIND_LABELS = {
  all: 'All upcoming',
  new: 'All-new models',
  gen: 'New generation',
  facelift: 'Facelifts',
  edition: 'Special editions',
};

export default function UpcomingPage() {
  const { openLead, city } = useApp();
  const [kind, setKind] = useState('all');
  const [fuel, setFuel] = useState('');

  const filtered = useMemo(() => {
    return UPCOMING.filter(
      (u) => (kind === 'all' || u.kind === kind) && (!fuel || u.fuels.includes(fuel))
    );
  }, [kind, fuel]);

  return (
    <div className="max-w-[1240px] mx-auto px-4 py-8">
      <div className="mb-6">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand mb-1">
          <Calendar className="w-3.5 h-3.5" /> Launch calendar
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-text">Upcoming cars in India</h1>
        <p className="text-sm text-muted mt-1">
          Expected launch dates and indicative starting prices. Set an alert to hear when bookings open in {city}.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div className="flex flex-wrap gap-1.5">
          {Object.entries(KIND_LABELS).map(([k, label]) => (
            <button
              key={k}
              type="button"
              onClick={() => setKind(k)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                kind === k ? 'bg-text text-surface' : 'bg-surface border border-line text-muted hover:text-text'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <select
          value={fuel}
          onChange={(e) => setFuel(e.target.value)}
          className="px-3 py-2 rounded-xl bg-surface border border-line text-xs font-semibold text-text focus:outline-none"
        >
          <option value="">All fuels</option>
          {['Petrol', 'CNG', 'Hybrid', 'Electric'].map((f) => (
            <option key={f} value={f}>
              {f}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((u) => {
          const brand = getBrand(u.b);
          return (
            <article
              key={u.name}
              className="bg-surface border border-line rounded-2xl overflow-hidden flex flex-col justify-between hover:shadow-md transition"
            >
              <div
                className="h-48 relative flex items-center justify-center overflow-hidden bg-surface-2"
                style={{
                  background: `linear-gradient(180deg, color-mix(in srgb, ${u.color} 15%, var(--surface)), var(--surface))`,
                }}
              >
                <span className="absolute top-3 left-3 z-10 px-2.5 py-1 rounded-full bg-ink/85 text-white text-xs font-bold">
                  Expected: {u.date}
                </span>
                <span className="absolute top-3 right-3 z-10 px-2.5 py-1 rounded-full bg-surface/90 border border-line text-[11px] font-semibold text-text">
                  {KIND_LABELS[u.kind] || u.kind}
                </span>
                <CarVisual
                  upcomingName={u.name}
                  model={{ shape: u.shape, color: u.color, full: u.name }}
                  imgClassName="w-full h-full object-cover"
                  fallbackClassName="w-4/5 max-w-[230px] h-auto"
                />
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-muted">
                    {brand?.name} · {BODY[u.body]}
                  </div>
                  <h2 className="text-lg font-extrabold text-text mt-0.5">{u.name}</h2>
                  <div className="text-base font-extrabold text-brand mt-1">{u.price}</div>
                  <p className="text-xs text-muted mt-2 leading-relaxed">{u.note}</p>
                </div>

                <div className="space-y-3">
                  <div className="flex flex-wrap gap-1.5">
                    {u.fuels.map((f) => (
                      <span key={f} className="px-2.5 py-0.5 rounded-full bg-surface-2 border border-line text-[11px] font-medium text-text">
                        {f}
                      </span>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => openLead(`${u.name} launch alert`, `We'll notify you when ${u.name} bookings open in ${city}.`)}
                    className="w-full py-2.5 rounded-xl bg-brand hover:bg-brand-dark text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
                  >
                    <Bell className="w-3.5 h-3.5" /> Alert me on launch
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
