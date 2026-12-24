import React from 'react';
import { Link } from 'react-router-dom';
import { BadgePercent, Info, Pencil } from 'lucide-react';
import { emiOf, inr } from '../utils/format';
import { useApp } from '../context/AppContext';

export default function EmiOfferBox({ model, onRoadLakhs, compact = false, className = '' }) {
  const { showToast } = useApp();
  if (!model || !onRoadLakhs) return null;

  // Standard 5-year finance estimate: 80% loan (20% down payment) at 9.2% p.a.
  const monthlyEmi = emiOf(onRoadLakhs * 100000 * 0.8, 9.2, 60);

  return (
    <div
      className={`rounded-xl bg-surface-2/60 border border-line/80 ${
        compact ? 'px-3.5 py-2.5' : 'px-4 py-3.5'
      } ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="min-w-0">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-100/80 text-amber-900 text-[10px] font-semibold">
            <BadgePercent className="w-3 h-3 text-amber-700 shrink-0" />
            Bajaj Finance Ltd
          </span>

          <div className="mt-1 flex flex-wrap items-baseline gap-1.5">
            <span className={`${compact ? 'text-base font-bold' : 'text-lg sm:text-xl font-extrabold'} text-text`}>
              {inr(monthlyEmi)}
            </span>
            <span className="text-[11px] italic text-muted">/month</span>
            <span className="text-xs font-normal text-text">EMI for 5 Years</span>
            <Link
              to={`/emi?m=${model.id}`}
              aria-label={`Customize EMI for ${model.name}`}
              className="text-muted hover:text-brand inline-flex items-center"
            >
              <Pencil className="w-3 h-3" />
            </Link>
          </div>
        </div>

        <Link
          to={`/emi?m=${model.id}`}
          className={`shrink-0 rounded-lg border border-brand/45 bg-surface hover:bg-brand hover:text-white text-brand font-semibold transition-colors ${
            compact ? 'px-3 py-1.5 text-xs' : 'px-4 py-2 text-xs sm:text-sm'
          }`}
        >
          Get EMI Offers
        </Link>
      </div>

      <div className={`${compact ? 'mt-1.5 pt-1.5' : 'mt-2 pt-2'} border-t border-line/70 flex flex-wrap items-center gap-1.5 text-[11px] text-muted`}>
        <span>
          Get cashback up to <b className="text-text font-semibold">₹ 10,000.</b>
        </span>
        <button
          type="button"
          onClick={() =>
            showToast('Cashback up to ₹ 10,000 valid on select Bajaj Finance loans for 5-year tenure.')
          }
          className="inline-flex items-center gap-1 text-[11px] text-muted hover:text-text underline-offset-2 hover:underline cursor-pointer"
        >
          T&amp;C&apos;s Apply <Info className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
}
