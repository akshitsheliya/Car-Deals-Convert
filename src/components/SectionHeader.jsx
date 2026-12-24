import React from 'react';
import { Link } from 'react-router-dom';
import { TYPO } from '../styles/typography';

export function PageHeader({ title, description, eyebrow = null, right = null, className = 'mb-6' }) {
  return (
    <div className={`flex flex-col sm:flex-row sm:items-end justify-between gap-4 ${className}`}>
      <div>
        {eyebrow && <div className="mb-1">{eyebrow}</div>}
        <h1 className={TYPO.pageTitle}>{title}</h1>
        {description && <p className={TYPO.pageDesc}>{description}</p>}
      </div>
      {right}
    </div>
  );
}

export function SectionHeader({ title, description, eyebrow = null, right = null, className = 'mb-5' }) {
  return (
    <div className={`flex flex-col sm:flex-row sm:items-end justify-between gap-3 ${className}`}>
      <div>
        {eyebrow && <div className="mb-1">{eyebrow}</div>}
        <h2 className={TYPO.sectionTitle}>{title}</h2>
        {description && <p className={TYPO.sectionDesc}>{description}</p>}
      </div>
      {right}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description, actionTo, actionLabel, onAction }) {
  return (
    <div className="bg-surface border border-line rounded-3xl p-10 sm:p-12 text-center max-w-xl mx-auto my-8">
      {Icon && (
        <div className="w-14 h-14 rounded-full bg-brand-soft text-brand flex items-center justify-center mx-auto mb-4">
          <Icon className="w-7 h-7" />
        </div>
      )}
      <h2 className={TYPO.cardTitle}>{title}</h2>
      {description && <p className="text-sm text-muted mt-1.5 mb-6">{description}</p>}
      {actionTo && actionLabel && (
        <Link to={actionTo} className={`${TYPO.btnPrimary} gap-2 px-5 py-2.5`}>
          {actionLabel}
        </Link>
      )}
      {onAction && actionLabel && !actionTo && (
        <button type="button" onClick={onAction} className={`${TYPO.btnPrimary} px-5 py-2.5`}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}
