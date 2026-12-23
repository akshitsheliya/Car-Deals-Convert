import React from 'react';

const SIZES = {
  inline: {
    svgClass: 'w-16 h-6',
    barWidth: 'w-16',
  },
  sm: {
    svgClass: 'w-24 h-9',
    barWidth: 'w-24',
  },
  md: {
    svgClass: 'w-36 h-14',
    barWidth: 'w-36',
  },
  lg: {
    svgClass: 'w-44 h-16',
    barWidth: 'w-44',
  },
};

function WireWheel({ cx, cy }) {
  return (
    <g className="c1-wheel-spin">
      {/* Minimalist Wireframe Tyre & Rim */}
      <circle cx={cx} cy={cy} r="10.2" stroke="#0f172a" strokeWidth="2.1" fill="none" />
      <circle cx={cx} cy={cy} r="6.4" stroke="#800020" strokeOpacity="0.65" strokeWidth="1.1" fill="none" />
      {/* 5 Delicate Alloy Spokes */}
      <line x1={cx} y1={cy - 6} x2={cx} y2={cy - 1.8} stroke="#0f172a" strokeWidth="1.2" strokeLinecap="round" />
      <line x1={cx + 5.7} y1={cy - 1.8} x2={cx + 1.7} y2={cy - 0.5} stroke="#0f172a" strokeWidth="1.2" strokeLinecap="round" />
      <line x1={cx + 3.5} y1={cy + 4.9} x2={cx + 1.1} y2={cy + 1.5} stroke="#0f172a" strokeWidth="1.2" strokeLinecap="round" />
      <line x1={cx - 3.5} y1={cy + 4.9} x2={cx - 1.1} y2={cy + 1.5} stroke="#0f172a" strokeWidth="1.2" strokeLinecap="round" />
      <line x1={cx - 5.7} y1={cy - 1.8} x2={cx - 1.7} y2={cy - 0.5} stroke="#0f172a" strokeWidth="1.2" strokeLinecap="round" />
      <circle cx={cx} cy={cy} r="1.7" fill="#800020" />
    </g>
  );
}

const ROOF_AND_HOOD_PATH =
  'M 16 41 C 15 36, 20 30, 32 27 C 47 18, 65 13, 86 13 C 106 13, 120 21, 130 27 C 145 29, 160 31, 166 36 C 168 39, 166 43, 160 44';

const BODY_CREASES_PATH =
  'M 51 27 C 66 19, 84 18, 104 20 C 112 21, 118 24, 123 27 M 37 33 C 70 31, 112 32, 148 34';

function CalligraphicCarSvg({ className = '' }) {
  return (
    <svg viewBox="0 0 180 60" fill="none" className={className} aria-hidden="true">
      {/* Base Ghost Sketch Strokes */}
      <path
        d={ROOF_AND_HOOD_PATH}
        stroke="#0f172a"
        strokeOpacity="0.24"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={BODY_CREASES_PATH}
        stroke="#0f172a"
        strokeOpacity="0.2"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      {/* B-Pillar & Lower Sill */}
      <path
        d="M 88 19 L 85 27 M 18 44 L 32 44 M 60 44 L 124 44 M 152 44 L 160 44"
        stroke="#0f172a"
        strokeOpacity="0.26"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      {/* Wheel Arch Calligraphic Curves */}
      <path
        d="M 32 44 A 14 14 0 0 1 60 44 M 124 44 A 14 14 0 0 1 152 44"
        stroke="#0f172a"
        strokeOpacity="0.3"
        strokeWidth="1.8"
        strokeLinecap="round"
      />

      {/* Animated Left-to-Right Burgundy Calligraphic Brush Trace */}
      <path
        d={ROOF_AND_HOOD_PATH}
        pathLength="100"
        stroke="#800020"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray="38 62"
        className="c1-ink-trace"
      />
      <path
        d="M 37 33 C 70 31, 112 32, 148 34"
        pathLength="100"
        stroke="#800020"
        strokeOpacity="0.7"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeDasharray="32 68"
        className="c1-ink-trace"
      />

      {/* Spinning Minimalist Wire Wheels */}
      <WireWheel cx={46} cy={44} />
      <WireWheel cx={138} cy={44} />
    </svg>
  );
}

/**
 * Calligraphic hand-drawn car silhouette + spinning wire wheels + left-to-right ink progress loader.
 */
export default function CarLoader({
  label = '',
  size = 'md',
  variant = 'track',
  className = '',
}) {
  const cfg = variant === 'inline' ? SIZES.inline : SIZES[size] || SIZES.md;

  const graphic = (
    <div className="flex flex-col items-center select-none" role="status" aria-label={label || 'Loading'}>
      <CalligraphicCarSvg className={cfg.svgClass} />
      {/* Sleek Left-to-Right Progress Baseline */}
      <div className={`relative ${cfg.barWidth} h-[2px] rounded-full bg-line overflow-hidden -mt-0.5`}>
        <div className="c1-bar-sweep absolute inset-y-0 left-0 w-1/3 rounded-full bg-gradient-to-r from-transparent via-brand to-brand/70" />
      </div>
    </div>
  );

  if (variant === 'inline') {
    return (
      <div className={`inline-flex items-center gap-3 ${className}`}>
        {graphic}
        {label && <span className="text-xs font-semibold text-text">{label}</span>}
      </div>
    );
  }

  return (
    <div className={`flex flex-col items-center justify-center gap-2.5 ${className}`}>
      {graphic}
      {label && <span className="text-xs font-semibold text-muted">{label}</span>}
    </div>
  );
}
