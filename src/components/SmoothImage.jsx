import React, { useState, useEffect, useRef } from 'react';

export default function SmoothImage({
  src,
  fallbackSrc = '/assets/cars/creta.jpg',
  alt = '',
  className = '',
  wrapperClassName = 'w-full h-full',
  priority = false,
  ...rest
}) {
  const [loaded, setLoaded] = useState(false);
  const [errored, setErrored] = useState(false);
  const imgRef = useRef(null);

  const activeSrc = errored && fallbackSrc ? fallbackSrc : src;

  useEffect(() => {
    setErrored(false);
    // If image is already cached by the browser, show it immediately
    if (imgRef.current && imgRef.current.complete && imgRef.current.naturalWidth > 0) {
      setLoaded(true);
    } else {
      setLoaded(false);
    }
  }, [src]);

  return (
    <div className={`relative overflow-hidden ${wrapperClassName}`}>
      {!loaded && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-surface-2 animate-pulse flex items-center justify-center"
        >
          <div className="w-8 h-8 rounded-full border-2 border-white/10 border-t-brand/70 animate-spin" />
        </div>
      )}
      <img
        ref={imgRef}
        src={activeSrc}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        fetchPriority={priority ? 'high' : 'auto'}
        onLoad={() => setLoaded(true)}
        onError={() => {
          if (!errored && fallbackSrc && activeSrc !== fallbackSrc) {
            setErrored(true);
          } else {
            setLoaded(true);
          }
        }}
        className={`transition-opacity duration-300 ${loaded ? 'opacity-100' : 'opacity-0'} ${className}`}
        {...rest}
      />
    </div>
  );
}
