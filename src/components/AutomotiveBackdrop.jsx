import React from 'react';

/**
 * Ultra-subtle architectural automotive line-art backdrop rendered strictly inside
 * the wide desktop margins (`xl:block`) so content stays crisp on pure white.
 */
export default function AutomotiveBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden hidden xl:block select-none"
    >
      {/* Whisper-soft burgundy edge glow fading immediately into pure #ffffff center */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 36% 65% at 0% 42%, rgba(128, 0, 32, 0.032), transparent 72%), radial-gradient(ellipse 34% 70% at 100% 58%, rgba(128, 0, 32, 0.028), transparent 72%)',
        }}
      />

      {/* Left Gutter: Calligraphic Coupe Contour & Precision Alloy Wheel Blueprint */}
      <svg
        viewBox="0 0 360 620"
        fill="none"
        className="absolute left-[-90px] 2xl:left-[-30px] top-[16%] w-[320px] h-auto"
        style={{
          maskImage: 'linear-gradient(to bottom, transparent, black 12%, black 88%, transparent)',
          WebkitMaskImage: 'linear-gradient(to bottom, transparent, black 12%, black 88%, transparent)',
        }}
      >
        {/* Outer precision alloy tyre & rim arcs */}
        <g stroke="#334155" strokeOpacity="0.11" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="155" cy="340" r="142" strokeWidth="1.2" strokeDasharray="6 10" />
          <circle cx="155" cy="340" r="126" strokeWidth="1.8" />
          <circle cx="155" cy="340" r="108" strokeWidth="1" strokeOpacity="0.08" />
          <circle cx="155" cy="340" r="88" strokeWidth="1.4" />
          <circle cx="155" cy="340" r="24" strokeWidth="1.5" />
          <circle cx="155" cy="340" r="9" strokeWidth="1.2" stroke="#800020" strokeOpacity="0.16" />

          {/* 10 fine engineering alloy spokes */}
          {Array.from({ length: 10 }).map((_, idx) => {
            const rad = (idx * 36 * Math.PI) / 180;
            const x1 = 155 + Math.cos(rad) * 24;
            const y1 = 340 + Math.sin(rad) * 24;
            const x2 = 155 + Math.cos(rad) * 88;
            const y2 = 340 + Math.sin(rad) * 88;
            return <line key={idx} x1={x1} y1={y1} x2={x2} y2={y2} strokeWidth="1.35" />;
          })}

          {/* Subtle speedometer / arc ticks */}
          <path d="M 65 210 A 158 158 0 0 1 285 255" stroke="#800020" strokeOpacity="0.14" strokeWidth="1.3" />
          <path d="M 48 192 A 178 178 0 0 1 298 240" stroke="#800020" strokeOpacity="0.08" strokeWidth="1" strokeDasharray="2 7" />
        </g>

        {/* Minimal calligraphic fastback car roofline sweeping gently above wheel */}
        <g stroke="#800020" strokeOpacity="0.15" strokeLinecap="round" fill="none">
          <path
            d="M 18 165 C 72 158, 118 112, 182 108 C 232 105, 266 132, 318 148"
            strokeWidth="1.8"
          />
          <path
            d="M 38 178 C 110 176, 198 172, 296 170"
            stroke="#334155"
            strokeOpacity="0.1"
            strokeWidth="1.2"
            strokeDasharray="16 8 4 8"
          />
          <path
            d="M 42 520 C 98 532, 186 528, 258 498"
            stroke="#800020"
            strokeOpacity="0.1"
            strokeWidth="1.2"
            strokeDasharray="4 8"
          />
        </g>
      </svg>

      {/* Right Gutter: Sweeping Curved One-Way Highway Track & Subtle Tire Path */}
      <svg
        viewBox="0 0 320 900"
        fill="none"
        preserveAspectRatio="none"
        className="absolute right-[-35px] 2xl:right-0 inset-y-0 w-[260px] 2xl:w-[310px] h-full"
        style={{
          maskImage: 'linear-gradient(to bottom, transparent, black 10%, black 90%, transparent)',
          WebkitMaskImage: 'linear-gradient(to bottom, transparent, black 10%, black 90%, transparent)',
        }}
      >
        {/* Graceful curving road track */}
        <path
          d="M 275 -20 C 185 210, 80 420, 145 640 C 185 775, 235 845, 265 920"
          stroke="#800020"
          strokeOpacity="0.09"
          strokeWidth="92"
          strokeLinecap="round"
        />
        {/* Crisp left & right lane shoulders */}
        <path
          d="M 229 -20 C 139 210, 34 420, 99 640 C 139 775, 189 845, 219 920"
          stroke="#800020"
          strokeOpacity="0.15"
          strokeWidth="1.4"
        />
        <path
          d="M 321 -20 C 231 210, 126 420, 191 640 C 231 775, 281 845, 311 920"
          stroke="#800020"
          strokeOpacity="0.12"
          strokeWidth="1.4"
        />
        {/* Center dashed road divider */}
        <path
          d="M 275 -20 C 185 210, 80 420, 145 640 C 185 775, 235 845, 265 920"
          stroke="#ffffff"
          strokeOpacity="0.85"
          strokeWidth="2.5"
          strokeDasharray="22 22"
          strokeLinecap="round"
        />
        {/* Delicate calligraphic tire-tread arcs tracing the inner curve */}
        <path
          d="M 254 -10 C 166 215, 62 420, 126 640"
          stroke="#334155"
          strokeOpacity="0.1"
          strokeWidth="10"
          strokeDasharray="3 9"
        />
        <path
          d="M 296 -10 C 208 215, 104 420, 168 640"
          stroke="#334155"
          strokeOpacity="0.08"
          strokeWidth="10"
          strokeDasharray="3 9"
        />
      </svg>
    </div>
  );
}
