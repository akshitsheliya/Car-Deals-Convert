/**
 * Central CarOne Typography, Description & Button System.
 * Update any token here to change heading weights, colors, descriptions,
 * brand labels, and buttons consistently across every page.
 */
export const TYPO = {
  // Primary Page Titles (e.g., "New cars in India", "Upcoming cars in India")
  pageTitle: 'text-2xl sm:text-[26px] font-semibold tracking-tight text-text leading-snug',
  // Main Page Description
  pageDesc: 'text-sm font-normal text-muted leading-relaxed mt-1',
  // Section Titles (e.g., "All Brands", "Recently launched in India", "Popular new cars")
  sectionTitle: 'text-xl sm:text-[22px] font-semibold tracking-tight text-text leading-snug',
  // Section Description
  sectionDesc: 'text-xs sm:text-sm font-normal text-muted leading-relaxed mt-0.5',
  // Listing / Car / Offer Card Heading
  cardTitle: 'text-lg sm:text-xl font-semibold text-text leading-snug',
  // Secondary Sub-heading
  subTitle: 'text-sm sm:text-base font-medium text-text',
  // Brand / Light Grid Item Label ("Maruti Suzuki", "Mahindra", etc.)
  itemLabel: 'text-xs sm:text-[13px] font-normal text-muted',
  // Text Action / View More Link ("View More Brands", "All dealers →")
  linkBtn: 'text-sm font-normal text-brand hover:text-brand-dark hover:underline transition-colors cursor-pointer',
  // Unified Cards & Buttons
  card: 'bg-surface border border-line hover:border-brand/50 rounded-2xl transition-colors',
  btnPrimary:
    'px-4 py-2 rounded-lg bg-brand hover:bg-brand-dark text-white text-[13px] font-semibold transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5',
  btnOutline:
    'px-4 py-2 rounded-lg border border-line hover:border-brand text-text text-[13px] font-medium transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5',
};
