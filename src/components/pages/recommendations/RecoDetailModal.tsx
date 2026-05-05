'use client';

import { useEffect } from 'react';
import type { Recommendation } from '@/lib/data/recommendations';

// RecoDetailModal — port of meraki's RecommendationDetailsModal pattern.
// Opens when a card's CTA is clicked. Shows the full title + description,
// effort/time estimate, step-by-step list, and the savings/rebate stack.
// Closes on backdrop click, Escape, or the X button.

type Props = {
  reco: Recommendation;
  liked: boolean;
  onLike: () => void;
  onClose: () => void;
};

const EFFORT_LABEL: Record<Recommendation['effort'], string> = {
  low: 'Easy',
  medium: 'Moderate',
  high: 'Major project',
};

const EFFORT_COLOR: Record<Recommendation['effort'], string> = {
  low: 'text-[#1f9b6a] bg-[#e8f6ee]',
  medium: 'text-[#b48400] bg-[#fff8e6]',
  high: 'text-[#c0413a] bg-[#fbeae6]',
};

export default function RecoDetailModal({ reco, liked, onLike, onClose }: Props) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', onKey);
    // Lock body scroll while the modal is open.
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  const likeCount = reco.countLike + (liked ? 1 : 0);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={reco.title}
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-[640px] overflow-hidden rounded-lg bg-white shadow-[0_20px_50px_rgba(16,24,40,0.18)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close X */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#2E384D] shadow-[0_0_1px_rgba(40,41,61,0.08),0_0.5px_2px_rgba(96,97,112,0.16)] hover:bg-[#f3f5fa]"
        >
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <path d="M3 3l12 12M15 3L3 15" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </button>

        <div className="max-h-[90vh] overflow-y-auto p-7">
          {/* Hero icon + category */}
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[#f4f6fa] text-[36px]">
              <span aria-hidden="true">{reco.icon}</span>
            </div>
            <div>
              <span className="text-[12px] font-semibold uppercase tracking-wide text-[#66758D]">
                {reco.categoryLabel}
              </span>
              <h2 className="mt-1 text-[20px] font-bold leading-tight text-[#2E384D]">
                {reco.title}
              </h2>
            </div>
          </div>

          {/* Description */}
          <p className="mt-5 text-[14px] leading-relaxed text-[#2E384D]">
            {reco.description}
          </p>

          {/* Insight (if any) */}
          {reco.insight && (
            <div className="mt-4 flex gap-2 rounded bg-[#fff8e6] p-3 text-[13px] text-[#7a5800]">
              <span aria-hidden="true">💡</span>
              <span>{reco.insight}</span>
            </div>
          )}

          {/* Stats row */}
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Stat label="Effort">
              <span
                className={`inline-flex items-center rounded px-2 py-0.5 text-[12px] font-semibold ${EFFORT_COLOR[reco.effort]}`}
              >
                {EFFORT_LABEL[reco.effort]}
              </span>
            </Stat>
            <Stat label="Time">{reco.timeEstimate}</Stat>
            {reco.savingsPerYear !== undefined && (
              <Stat label="Annual savings">
                <span className="font-semibold text-[#1f9b6a]">
                  ${reco.savingsPerYear}/yr
                </span>
              </Stat>
            )}
            {reco.rebate !== undefined && (
              <Stat label="Rebate">
                <span className="font-semibold text-[#1d6cdb]">${reco.rebate}</span>
              </Stat>
            )}
          </div>

          {/* Steps */}
          <div className="mt-6">
            <h3 className="text-[15px] font-semibold text-[#2E384D]">How to do it</h3>
            <ol className="mt-3 space-y-2.5">
              {reco.steps.map((step, i) => (
                <li key={i} className="flex gap-3 text-[14px] text-[#2E384D]">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#1d6cdb] text-[12px] font-semibold text-white">
                    {i + 1}
                  </span>
                  <span className="leading-snug">{step}</span>
                </li>
              ))}
            </ol>
          </div>

          {/* Footer actions */}
          <div className="mt-7 flex items-center justify-between border-t border-[#eaedf6] pt-5">
            <button
              type="button"
              aria-pressed={liked}
              aria-label={`Like ${reco.title}`}
              onClick={onLike}
              className="flex items-center gap-1.5 text-[14px] text-[#66758D] hover:text-[#c0413a]"
            >
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                <path
                  d="M9 15s-6-3.6-6-8.5A3 3 0 0 1 9 5.5 3 3 0 0 1 15 6.5c0 4.9-6 8.5-6 8.5Z"
                  fill={liked ? '#c0413a' : 'none'}
                  stroke={liked ? '#c0413a' : 'currentColor'}
                  strokeWidth="1.4"
                  strokeLinejoin="round"
                />
              </svg>
              <span className="tabular-nums">{likeCount}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="h-9 rounded border border-[#1d6cdb] bg-[#1d6cdb] px-5 text-[14px] font-semibold text-white hover:bg-[#1a4fbb]"
            >
              {reco.callToAction}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-[11px] uppercase tracking-wide text-[#66758D]">{label}</p>
      <div className="mt-1 text-[14px] text-[#2E384D]">{children}</div>
    </div>
  );
}
