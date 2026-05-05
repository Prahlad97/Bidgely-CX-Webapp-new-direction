'use client';

import Link from 'next/link';

// QuickAccessTiles — Per Figma 1500:19322. Four circular shortcuts shown
// directly under the search/HomeAssistantWidget on the home page:
//   Home Profile (67% donut), My Recommendations, Energy Insights, Energy Calculator
// Each tile is a 70px white ring (1px #e1e0e0 border) wrapping a 46px inner
// chip (white/95 + 0.5px drop shadow) holding a 24px icon. 12px Montserrat
// SemiBold label below at 80% opacity per design system.
//
// Each tile links to its corresponding route. Energy Calculator has no
// dedicated route yet; for now it remains a non-interactive tile so the
// visual layout stays intact — when the page exists, give it an `href`.

type Tile = {
  label: string;
  icon: React.ReactNode;
  /** Destination route. Undefined = tile is rendered as a disabled placeholder. */
  href?: string;
};

// Inner icons — pulled to match the Figma renders. Colors lifted from the
// design tokens called out in get_design_context (Warning/600 #AE3F01,
// Red/300 #FF9B54, Violet/800 #480355, Foreground/500 #2E384D).

function HomeProfileDonut() {
  // Matches Figma: a 24×24 inner box (so the chip sizes the same as the
  // other three tiles) with a 46×46 donut ring absolutely positioned and
  // centered so it overflows the inner box. 67% progress in Warning/600.
  const r = 20;
  const c = 2 * Math.PI * r;
  const pct = 0.67;
  return (
    <div className="relative w-6 h-6">
      <svg
        width="46"
        height="46"
        viewBox="0 0 46 46"
        fill="none"
        aria-hidden="true"
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
      >
        <circle cx="23" cy="23" r={r} stroke="#F5E0D2" strokeWidth="3" />
        <circle
          cx="23"
          cy="23"
          r={r}
          stroke="#AE3F01"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={`${c * pct} ${c}`}
          transform="rotate(-90 23 23)"
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-[14px] leading-[20px] font-semibold text-[#AE3F01]">
        67%
      </span>
    </div>
  );
}

const Lightbulb = (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M12 3a6 6 0 0 0-3.5 10.9c.5.4.8 1 .9 1.7l.1.9h5l.1-.9c.1-.7.4-1.3.9-1.7A6 6 0 0 0 12 3Z"
      fill="#FF9B54"
    />
    <path d="M9.5 18h5M10 20.5h4" stroke="#FF9B54" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

const BarChart = (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="4" y="13" width="3.5" height="7" rx="0.7" fill="#125AAA" />
    <rect x="10.25" y="8" width="3.5" height="12" rx="0.7" fill="#125AAA" />
    <rect x="16.5" y="11" width="3.5" height="9" rx="0.7" fill="#125AAA" />
  </svg>
);

const Calculator = (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="4.5" y="3" width="15" height="18" rx="2" fill="#480355" />
    <rect x="7" y="5.5" width="10" height="3.5" rx="0.6" fill="#FFFFFF" fillOpacity="0.9" />
    <circle cx="8.5" cy="12.5" r="1" fill="#FFFFFF" />
    <circle cx="12" cy="12.5" r="1" fill="#FFFFFF" />
    <circle cx="15.5" cy="12.5" r="1" fill="#FFFFFF" />
    <circle cx="8.5" cy="16" r="1" fill="#FFFFFF" />
    <circle cx="12" cy="16" r="1" fill="#FFFFFF" />
    <rect x="14.6" y="15" width="2" height="3.5" rx="0.5" fill="#FFFFFF" />
  </svg>
);

const TILES: Tile[] = [
  // "Home Profile" maps to the "My Home Survey" page — the survey is what
  // produces the home-profile completion percentage shown in the donut.
  { label: 'Home Profile', icon: <HomeProfileDonut />, href: '/survey' },
  { label: 'My Recommendations', icon: Lightbulb, href: '/recommendations' },
  { label: 'Energy Insights', icon: BarChart, href: '/insights' },
  // No /calculator route yet — leave undefined so the tile stays in place
  // but doesn't navigate. Add `href: '/calculator'` once the page exists.
  { label: 'Energy Calculator', icon: Calculator },
];

export default function QuickAccessTiles() {
  return (
    <div className="grid grid-cols-2 gap-y-4 gap-x-2 justify-items-center sm:flex sm:items-start sm:justify-center sm:gap-2">
      {TILES.map((tile) => {
        // Inner visuals are identical regardless of tile interactivity, so
        // they live in `inner`; the wrapper element switches between Link
        // (route-bound tiles) and a non-interactive div (placeholders).
        const inner = (
          <>
            <span className="flex items-center justify-center p-2 rounded-full bg-white border border-[#e1e0e0] transition-shadow group-hover:shadow-[0_2px_6px_rgba(16,24,40,0.06)]">
              <span className="flex items-center justify-center p-3 rounded-full bg-white/95 drop-shadow-[0_0_0.5px_rgba(0,0,0,0.1)]">
                {tile.icon}
              </span>
            </span>
            <span className="text-[12px] leading-4 font-semibold text-[#2E384D]/80 text-center whitespace-nowrap">
              {tile.label}
            </span>
          </>
        );

        if (tile.href) {
          return (
            <Link
              key={tile.label}
              href={tile.href}
              className="flex flex-col items-center gap-2 w-[140px] group"
            >
              {inner}
            </Link>
          );
        }

        return (
          <div
            key={tile.label}
            className="flex flex-col items-center gap-2 w-[140px] group cursor-default"
            aria-disabled="true"
          >
            {inner}
          </div>
        );
      })}
    </div>
  );
}
