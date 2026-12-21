import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { X, Search, MapPin, CheckCircle2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CITIES, ALL_CITIES, LANDMARKS } from '../data/dealers';

export function CityModal() {
  const { city, setCity, cityModalOpen, setCityModalOpen } = useApp();
  const [query, setQuery] = useState('');

  if (!cityModalOpen) return null;

  const filtered = query.trim()
    ? ALL_CITIES.filter((c) => c.toLowerCase().includes(query.trim().toLowerCase()))
    : [];

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={() => setCityModalOpen(false)}
    >
      <div
        className="bg-surface border border-line rounded-2xl w-full max-w-2xl max-h-[85vh] overflow-y-auto overscroll-contain shadow-2xl p-6 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => setCityModalOpen(false)}
          aria-label="Close city picker"
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-surface-2 text-muted hover:text-text cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <h3 className="text-xl font-bold text-text">Select your city</h3>
        <p className="text-sm text-muted mt-1">
          See ex-showroom &amp; on-road prices, dealer offers and showrooms in your city.
        </p>

        <div className="relative mt-4">
          <Search className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search any city in India..."
            autoFocus
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-surface-2 border border-line text-sm text-text focus:outline-none focus:border-brand"
          />
        </div>

        {query.trim() ? (
          <div className="mt-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-muted mb-2">Matching cities</h4>
            {filtered.length ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {filtered.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCity(c)}
                    className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-sm font-medium text-left transition cursor-pointer ${
                      c === city
                        ? 'border-brand bg-brand-soft text-brand'
                        : 'border-line hover:border-text/30 text-text'
                    }`}
                  >
                    <MapPin className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{c}</span>
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted py-4">No matching cities found.</p>
            )}
          </div>
        ) : (
          <>
            <div className="mt-5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-muted mb-3">Popular cities</h4>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                {CITIES.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCity(c)}
                    className={`flex flex-col items-center gap-2 p-3 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                      c === city
                        ? 'border-brand bg-brand-soft text-brand'
                        : 'border-line bg-surface-2/40 hover:border-text/30 text-text'
                    }`}
                  >
                    <svg
                      viewBox="0 0 24 24"
                      className="w-6 h-6"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d={LANDMARKS[c] || 'M3 21h18M6 21V7h12v14'} />
                    </svg>
                    <span>{c}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6">
              <h4 className="text-xs font-bold uppercase tracking-wider text-muted mb-2">Other cities</h4>
              <div className="flex flex-wrap gap-1.5">
                {ALL_CITIES.filter((c) => !CITIES.includes(c)).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCity(c)}
                    className={`px-2.5 py-1 rounded-lg border text-xs transition cursor-pointer ${
                      c === city
                        ? 'border-brand bg-brand-soft text-brand font-semibold'
                        : 'border-line text-muted hover:text-text hover:border-text/30'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export function LeadModal() {
  const { city, leadModal, setLeadModal, showToast } = useApp();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedCity, setSelectedCity] = useState(city);

  if (!leadModal) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setLeadModal(null);
    setName('');
    setPhone('');
    showToast(`Done! Authorised dealers in ${selectedCity || city} will contact you shortly.`);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={() => setLeadModal(null)}
    >
      <div
        className="bg-surface border border-line rounded-2xl w-full max-w-md shadow-2xl p-6 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => setLeadModal(null)}
          aria-label="Close modal"
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-surface-2 text-muted hover:text-text cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <h3 className="text-xl font-bold text-text pr-8">{leadModal.title}</h3>
        <p className="text-sm text-muted mt-1">
          {leadModal.subtitle || `Get the on-road price, offers and test-drive slots from authorised dealers in ${city}.`}
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-text mb-1">Your name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Full name"
              className="w-full px-3.5 py-2.5 rounded-xl bg-surface-2 border border-line text-sm text-text focus:outline-none focus:border-brand"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-text mb-1">Mobile number</label>
            <input
              type="tel"
              required
              pattern="[0-9]{10}"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="10-digit mobile number"
              className="w-full px-3.5 py-2.5 rounded-xl bg-surface-2 border border-line text-sm text-text focus:outline-none focus:border-brand"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-text mb-1">City</label>
            <input
              type="text"
              required
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-surface-2 border border-line text-sm text-text focus:outline-none focus:border-brand"
            />
          </div>
          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-brand hover:bg-brand-dark text-white font-semibold text-sm transition-colors cursor-pointer"
          >
            Get dealer quotes
          </button>
          <p className="text-[11px] text-muted leading-relaxed">
            By continuing you agree to be contacted by authorised dealers and to our{' '}
            <Link to="/terms" onClick={() => setLeadModal(null)} className="text-brand underline">
              Terms
            </Link>
            . We never sell your data (
            <Link to="/privacy" onClick={() => setLeadModal(null)} className="text-brand underline">
              Privacy
            </Link>
            ).
          </p>
        </form>
      </div>
    </div>
  );
}

export function Toast() {
  const { toastMsg } = useApp();
  if (!toastMsg) return null;

  return (
    <div className="fixed bottom-20 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded-xl bg-ink text-white text-sm font-medium shadow-xl border border-white/10 animate-fade-in">
      <CheckCircle2 className="w-4 h-4 text-accent shrink-0" />
      <span>{toastMsg.text}</span>
    </div>
  );
}
