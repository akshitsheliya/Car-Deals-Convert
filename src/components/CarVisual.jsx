import React, { useState } from 'react';
import { CAR_PHOTOS, UPCOMING_PHOTOS, BODY_FALLBACK_PHOTOS } from '../data/media';

const DEFAULT_CAR_IMG = '/assets/cars/creta.jpg';

export default function CarVisual({
  model,
  upcomingName,
  useCutout = false,
  className = '',
  imgClassName = 'w-full h-full object-cover',
}) {
  const [err, setErr] = useState(false);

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

  const src = err ? DEFAULT_CAR_IMG : primarySrc;

  return (
    <img
      src={src}
      alt={model ? model.full : upcomingName || 'Car'}
      loading="lazy"
      decoding="async"
      onError={() => {
        if (!err) setErr(true);
      }}
      className={`${imgClassName} ${className}`}
    />
  );
}
