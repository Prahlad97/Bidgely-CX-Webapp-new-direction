'use client';

import { SIMILAR_HOMES, LATEST_CYCLE } from '@/lib/data/insights';

// SimilarHomesView — meraki's InsightsSimilarHomes tab. Three horizontal
// bars: efficient peers, this home, all peers, with values labeled at the
// end of each bar. The longest bar (typically "All similar") sets the scale.

export default function SimilarHomesView() {
  const max = Math.max(
    SIMILAR_HOMES.yours,
    SIMILAR_HOMES.efficientSimilar,
    SIMILAR_HOMES.allSimilar,
  );

  const bars = [
    {
      label: 'Efficient similar homes',
      sub: 'Top 20% in your peer set',
      value: SIMILAR_HOMES.efficientSimilar,
      color: '#1f9b6a',
    },
    {
      label: 'Your home',
      sub: LATEST_CYCLE.label,
      value: SIMILAR_HOMES.yours,
      color: '#1d6cdb',
      isYou: true,
    },
    {
      label: 'All similar homes',
      sub: 'Average across your peer set',
      value: SIMILAR_HOMES.allSimilar,
      color: '#7b8fb1',
    },
  ];

  // Verdict: how does "your home" compare to the average?
  const diff = SIMILAR_HOMES.yours - SIMILAR_HOMES.allSimilar;
  const pctDiff = Math.round((Math.abs(diff) / SIMILAR_HOMES.allSimilar) * 100);
  const verdict =
    diff < 0
      ? `You used ${pctDiff}% less than the typical similar home.`
      : `You used ${pctDiff}% more than the typical similar home.`;
  const verdictTone = diff < 0 ? 'text-[#1f9b6a]' : 'text-[#c0413a]';

  return (
    <section>
      <div className="rounded-lg border border-[#eaedf6] bg-white p-6 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
        <div>
          <h2 className="text-[18px] font-semibold text-[#2E384D]">
            How You Compare
          </h2>
          <p className="mt-0.5 text-[13px] text-[#66758D]">
            {SIMILAR_HOMES.peerCriteria}
          </p>
        </div>

        {/* Verdict badge */}
        <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#eaedf6] px-3 py-1.5">
          <span aria-hidden="true">{diff < 0 ? '🌿' : '⚠️'}</span>
          <span className={`text-[14px] font-semibold ${verdictTone}`}>{verdict}</span>
        </div>

        {/* Bars */}
        <div className="mt-6 space-y-5">
          {bars.map((b) => {
            const widthPct = (b.value / max) * 100;
            return (
              <div key={b.label}>
                <div className="flex items-baseline justify-between gap-3">
                  <div>
                    <p className={['text-[14px]', b.isYou ? 'font-semibold' : ''].join(' ').trim() + ' text-[#2E384D]'}>
                      {b.label}
                    </p>
                    <p className="text-[12px] text-[#66758D]">{b.sub}</p>
                  </div>
                  <p className="shrink-0 text-[14px] font-semibold text-[#2E384D] tabular-nums">
                    {b.value.toLocaleString()} kWh
                  </p>
                </div>
                <div className="mt-2 h-3 rounded-full bg-[#f4f6fa]">
                  <div
                    className="h-3 rounded-full"
                    style={{ width: `${widthPct}%`, backgroundColor: b.color }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Methodology note */}
        <div className="mt-6 rounded border border-[#eaedf6] bg-[#FBFBFC] p-4 text-[13px] text-[#66758D]">
          <span className="text-[#2E384D] font-semibold">How peers are chosen.</span>{' '}
          We match homes by structural footprint (size, age, fuel mix, AC presence) and
          local climate. We don\'t use anything you didn\'t share — your peers are
          anonymous, aggregated, and never less than 50 households.
        </div>
      </div>
    </section>
  );
}
