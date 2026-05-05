'use client';

import { BILL_ANALYSIS } from '@/lib/data/insights';

// BillAnalysisView — meraki's InsightsBillAnalysis tab, simplified.
// Top: side-by-side cards showing the current vs. previous cycle (kWh,
// cost, days). Below: a "drivers" list — for each contributing factor,
// a signed delta and a one-line reason. The largest absolute driver is
// highlighted at the top with a brief diagnostic.

export default function BillAnalysisView() {
  const { current, previous, drivers } = BILL_ANALYSIS;
  const kwhDelta = current.kwh - previous.kwh;
  const costDelta = current.cost - previous.cost;
  const kwhPct = Math.round((Math.abs(kwhDelta) / previous.kwh) * 100);

  // Sort drivers by absolute delta, biggest first.
  const sorted = [...drivers].sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta));
  const biggest = sorted[0];
  const direction = kwhDelta < 0 ? 'less' : 'more';
  const tone = kwhDelta < 0 ? 'text-[#1f9b6a]' : 'text-[#c0413a]';

  return (
    <section>
      <div className="rounded-lg border border-[#eaedf6] bg-white p-6 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
        <h2 className="text-[18px] font-semibold text-[#2E384D]">
          {current.month} vs. {previous.month}
        </h2>
        <p className="mt-0.5 text-[13px] text-[#66758D]">
          What changed between your last two billing cycles.
        </p>

        {/* Cycle cards */}
        <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2">
          <CycleCard
            label={previous.month}
            kwh={previous.kwh}
            cost={previous.cost}
            days={previous.daysInCycle}
          />
          <CycleCard
            label={current.month}
            kwh={current.kwh}
            cost={current.cost}
            days={current.daysInCycle}
            highlight
          />
        </div>

        {/* Net change banner */}
        <div className="mt-4 rounded-md bg-[#FBFBFC] p-4">
          <p className="text-[14px] text-[#2E384D]">
            You used <span className={`font-semibold ${tone}`}>{kwhPct}% {direction}</span>{' '}
            energy this cycle —{' '}
            <span className="font-semibold tabular-nums">
              {kwhDelta < 0 ? '' : '+'}
              {kwhDelta} kWh
            </span>{' '}
            and{' '}
            <span className="font-semibold tabular-nums">
              {costDelta < 0 ? '−' : '+'}${Math.abs(costDelta).toFixed(2)}
            </span>
            .
          </p>
          <p className="mt-2 text-[13px] text-[#66758D]">
            <span className="font-semibold text-[#2E384D]">Biggest driver:</span>{' '}
            {biggest.label} (
            <span className="tabular-nums">
              {biggest.delta > 0 ? '+' : ''}
              {biggest.delta} kWh
            </span>
            ). {biggest.reason}
          </p>
        </div>

        {/* Driver breakdown */}
        <div className="mt-6">
          <h3 className="text-[15px] font-semibold text-[#2E384D]">All drivers</h3>
          <ul className="mt-3 space-y-2">
            {sorted.map((d) => {
              const positive = d.delta > 0;
              return (
                <li
                  key={d.label}
                  className="flex items-start justify-between gap-4 rounded border border-[#eaedf6] p-3"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-[14px] font-semibold text-[#2E384D]">{d.label}</p>
                    <p className="mt-0.5 text-[13px] text-[#66758D]">{d.reason}</p>
                  </div>
                  <span
                    className={[
                      'shrink-0 rounded px-2 py-1 text-[13px] font-semibold tabular-nums',
                      positive
                        ? 'bg-[#fbeae6] text-[#c0413a]'
                        : 'bg-[#e8f6ee] text-[#1f9b6a]',
                    ].join(' ')}
                  >
                    {positive ? '+' : ''}
                    {d.delta} kWh
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}

function CycleCard({
  label,
  kwh,
  cost,
  days,
  highlight,
}: {
  label: string;
  kwh: number;
  cost: number;
  days: number;
  highlight?: boolean;
}) {
  return (
    <div
      className={[
        'rounded-md border p-4',
        highlight ? 'border-[#1d6cdb] bg-[#f4f8fe]' : 'border-[#eaedf6] bg-white',
      ].join(' ')}
    >
      <p className="text-[12px] uppercase tracking-wide text-[#66758D]">{label}</p>
      <p className="mt-1 text-[24px] font-bold text-[#2E384D]">
        {kwh.toLocaleString()}{' '}
        <span className="text-[14px] font-normal text-[#66758D]">kWh</span>
      </p>
      <div className="mt-2 flex items-center gap-4 text-[13px] text-[#2E384D]">
        <span className="font-semibold">${cost.toFixed(2)}</span>
        <span className="text-[#66758D]">{days} days</span>
      </div>
    </div>
  );
}
