'use client';

import type { Recommendation } from '@/lib/data/recommendations';

// RecoCard — port of meraki's RecoCardDetailed. White card with a fixed
// header image area (we use an emoji on a tinted background since meraki's
// PNG icons aren't shipped with the repo), then content (title +
// description), an optional insight strip with a lightbulb icon, and the
// footer (like button with count + CTA button). Hover lifts the card
// slightly to signal it's interactive.

type Props = {
  reco: Recommendation;
  liked: boolean;
  onLike: () => void;
  onOpen: () => void;
};

const CATEGORY_TINTS: Record<string, { bg: string; fg: string }> = {
  'quick-wins': { bg: '#fff8e6', fg: '#b48400' },
  'smart-home': { bg: '#e7f0ff', fg: '#1d6cdb' },
  'big-ticket': { bg: '#fbeae6', fg: '#c0413a' },
  'programs': { bg: '#e8f6ee', fg: '#1f9b6a' },
};

export default function RecoCard({ reco, liked, onLike, onOpen }: Props) {
  const tint = CATEGORY_TINTS[reco.category] ?? { bg: '#f4f6fa', fg: '#2E384D' };
  const likeCount = reco.countLike + (liked ? 1 : 0);

  return (
    <article
      className="flex flex-col rounded-lg border border-[#eaedf6] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)] transition-shadow hover:shadow-[0_4px_12px_rgba(16,24,40,0.08)]"
    >
      {/* Header — tinted band with the icon (meraki uses a PNG dashboardIcon) */}
      <div
        className="flex h-[120px] items-center justify-center rounded-t-lg"
        style={{ backgroundColor: tint.bg }}
      >
        <span className="text-[56px]" aria-hidden="true">
          {reco.icon}
        </span>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-5">
        <span
          className="self-start rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide"
          style={{ backgroundColor: tint.bg, color: tint.fg }}
        >
          {reco.categoryLabel}
        </span>
        <h3 className="mt-2 text-[16px] font-semibold leading-tight text-[#2E384D]">
          {reco.title}
        </h3>
        <p className="mt-2 line-clamp-3 text-[13px] leading-snug text-[#66758D]">
          {reco.description}
        </p>

        {/* Savings/rebate badges */}
        {(reco.savingsPerYear || reco.rebate) && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {reco.savingsPerYear && (
              <span className="inline-flex items-center gap-1 rounded bg-[#e8f6ee] px-2 py-0.5 text-[12px] font-semibold text-[#1f9b6a]">
                <SavingsIcon />
                Save ~${reco.savingsPerYear}/yr
              </span>
            )}
            {reco.rebate && (
              <span className="inline-flex items-center gap-1 rounded bg-[#e7f0ff] px-2 py-0.5 text-[12px] font-semibold text-[#1d6cdb]">
                <RebateIcon />
                ${reco.rebate} rebate
              </span>
            )}
          </div>
        )}

        {/* Insight callout — meraki's recommendationInsight pattern */}
        {reco.insight && (
          <div className="mt-3 flex gap-2 rounded bg-[#fff8e6] p-2.5 text-[12px] text-[#7a5800]">
            <span aria-hidden="true">💡</span>
            <span>{reco.insight}</span>
          </div>
        )}

        {/* Footer — like + CTA, mirrors meraki's likes-container + CTA */}
        <div className="mt-4 flex items-center justify-between border-t border-[#eaedf6] pt-3">
          <button
            type="button"
            aria-pressed={liked}
            aria-label={`Like ${reco.title}`}
            onClick={onLike}
            className="flex items-center gap-1.5 text-[13px] text-[#66758D] hover:text-[#c0413a]"
          >
            <Heart filled={liked} />
            <span className="tabular-nums">{likeCount}</span>
          </button>
          <button
            type="button"
            onClick={onOpen}
            className="h-8 rounded border border-[#1d6cdb] px-3 text-[13px] font-semibold text-[#1d6cdb] hover:bg-[#1d6cdb] hover:text-white"
          >
            {reco.callToAction}
          </button>
        </div>
      </div>
    </article>
  );
}

function Heart({ filled }: { filled: boolean }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M8 13.5s-5-3.2-5-7A2.7 2.7 0 0 1 8 5.5 2.7 2.7 0 0 1 13 6.5c0 3.8-5 7-5 7Z"
        fill={filled ? '#c0413a' : 'none'}
        stroke={filled ? '#c0413a' : 'currentColor'}
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function SavingsIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <path d="M6 1v10M3 4l3-3 3 3M3 8l3 3 3-3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function RebateIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <rect x="1.5" y="3" width="9" height="6.5" rx="1" stroke="currentColor" strokeWidth="1.2" fill="none" />
      <circle cx="6" cy="6.25" r="1.4" stroke="currentColor" strokeWidth="1.2" fill="none" />
    </svg>
  );
}
