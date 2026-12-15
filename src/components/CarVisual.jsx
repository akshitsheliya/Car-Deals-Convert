import React from 'react';
import { CAR_PHOTOS, UPCOMING_PHOTOS, BODY_FALLBACK_PHOTOS } from '../data/media';
import SmoothImage from './SmoothImage';

const DEFAULT_CAR_IMG = '/assets/cars/creta.jpg';

export default function CarVisual({
  model,
  upcomingName,
  useCutout = false,
  priority = false,
  className = '',
  imgClassName = 'w-full h-full object-cover',
}) {
  const photo = model ? CAR_PHOTOS[model.id] : null;
  const upSrc = upcomingName ? UPCOMING_PHOTOS[upcomingName] : null;
  const bodyFallback = BODY_FALLBACK_PHOTOS[model?.body] || BODY_FALLBACK_PHOTOS.suv;

  const primarySrc =
    upSrc ||
    (photo
      ? useCutout && photo.cut
        ? photo.cut
        : photo.src
      : useCutout && bodyFallback.cut
      ? bodyFallback.cut
      : bodyFallback.src);

  return (
    <SmoothImage
      src={primarySrc}
      fallbackSrc={DEFAULT_CAR_IMG}
      alt={model ? model.full : upcomingName || 'Car'}
      priority={priority}
      wrapperClassName={`w-full h-full flex items-center justify-center ${className}`}
      className={imgClassName}
    />
  );
}
