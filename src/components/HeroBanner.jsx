import React, { useMemo } from 'react';
import { HERO_SLIDES, HERO_ROLLS_PICKS } from '../data/media';
import ShowcaseBanner from './ShowcaseBanner';

export default function HeroBanner() {
  const batches = useMemo(
    () => [
      { id: 'bmw', label: 'BMW Flagship Series', shortName: 'BMW (6)', slides: HERO_SLIDES },
      {
        id: 'rolls',
        label: 'Rolls-Royce Bespoke Collection',
        shortName: 'Rolls-Royce (5)',
        slides: HERO_ROLLS_PICKS.slice(0, 5),
      },
    ],
    []
  );

  const allSlides = useMemo(() => batches.flatMap((b) => b.slides), [batches]);

  return (
    <ShowcaseBanner
      batches={batches}
      allSlides={allSlides}
      ariaLabel="Featured flagship showcase"
      headingLevel="h2"
      galleryCategory="Exterior"
      intervalMs={3200}
      getSlideMeta={({ activeSlide, currentBatch, handleOpenGallery }) => {
        const isRolls = currentBatch.id === 'rolls';
        return {
          priceLabel: 'Starting at',
          primaryLink: isRolls ? '/new-launches' : activeSlide.link,
          primaryText: isRolls ? 'Explore Rolls-Royce Launches' : 'Explore 360° & Specs',
          secondaryText: isRolls ? 'View Bespoke Photos' : 'View Track Photos',
          secondaryOnClick: handleOpenGallery,
        };
      }}
    />
  );
}
