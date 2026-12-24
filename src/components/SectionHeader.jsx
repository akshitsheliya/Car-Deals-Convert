import React from 'react';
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
