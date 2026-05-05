import type { DriverBreakdownSection } from '../../types';

interface Props {
  section: DriverBreakdownSection;
}

// DriverBreakdown — bill-attribution card. Per Figma 1476:9745:
//   - Outer  : white bg, F7F7F7 1px stroke, 14 radius, 24 padding, 16 gap
//   - Header : "Why $X Up over last month" (FG/500 12/16 SemiBold)
//   - Primary card (first driver): orange #FCAC80 surface, 12 radius, 16 pad,
//     16 gap. Contains: amount + title row, description, embedded daily chart.
//   - Daily chart card: white, DFDFE0 stroke, 10 radius, 24 padding. Bars are
//     16.2px wide, 4 radius, hot=red(#CE4257), cool=blue(#1467D5), height
//     normalised to a 160px chart area.
//   - Subsequent driver rows: no surface, 16 padding, separated by an 8px
//     white strip (visually a thin gap between rows).

const C_RED = '#CE4257';
const C_BLUE = '#1467D5';

function DailyChart({ chart }: { chart: DriverBreakdownSection['primary']['chart'] }) {
  const max = Math.max(...chart.bars.map((b) => b.value), 1);
  const CHART_H = 160;
  return (
    <div className="bg-white border border-[#DFDFE0] rounded-[10px] p-6 flex flex-col gap-4 w-full">
      {/* Header — label + legend */}
      <div className="flex flex-row items-center justify-between gap-3 flex-wrap">
        <span className="text-[12px] leading-[16px] font-semibold text-[#262E40] uppercase tracking-[0.02em]">
          {chart.label}
        </span>
        <div className="flex flex-row items-center gap-4">
          {chart.legend.map((l, i) => (
            <div key={i} className="flex flex-row items-center gap-2">
              <span
                className="w-4 h-4 rounded-[4px]"
                style={{ background: l.tone === 'hot' ? C_RED : C_BLUE }}
              />
              <span className="text-[12px] leading-[16px] font-semibold text-[#262E40] uppercase tracking-[0.02em]">
                {l.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Bars */}
      <div
        className="flex flex-row items-end gap-1 w-full"
        style={{ height: CHART_H }}
      >
        {chart.bars.map((b, i) => {
          const h = Math.max((b.value / max) * CHART_H, 4);
          return (
            <div
              key={i}
              className="flex-1 rounded-[4px]"
              style={{
                height: h,
                background: b.hot ? C_RED : C_BLUE,
              }}
            />
          );
        })}
      </div>

      {/* X-axis range labels */}
      <div className="flex flex-row justify-between w-full">
        <span className="text-[12px] leading-[16px] text-[#262E40]">
          {chart.axisStart}
        </span>
        <span className="text-[12px] leading-[16px] text-[#262E40]">
          {chart.axisEnd}
        </span>
      </div>

      {/* Footer */}
      <p className="text-[14px] leading-[20px] text-[#262E40]">
        {chart.footer}
      </p>
    </div>
  );
}

export function DriverBreakdown({ section }: Props) {
  return (
    <div className="bg-white border border-[#F7F7F7] rounded-[14px] p-6 flex flex-col gap-4 w-full shadow-[0px_4px_32px_0px_rgba(0,0,0,0.04)]">
      {/* Section label */}
      <span className="text-[12px] leading-[16px] font-semibold text-black uppercase tracking-[0.02em]">
        {section.label}
      </span>

      {/* Primary driver — orange card */}
      <div className="bg-[#FCAC80] rounded-[12px] p-4 flex flex-col gap-4">
        <div className="flex flex-row gap-4 items-start">
          {/* Amount column — 64px wide */}
          <span className="w-16 shrink-0 text-[16px] leading-[24px] font-semibold text-black">
            {section.primary.amount}
          </span>
          <div className="flex-1 flex flex-col gap-2">
            <h3 className="text-[16px] leading-[24px] text-black">
              <span className="font-semibold">{section.primary.title}</span>
              {section.primary.titleSuffix && (
                <span className="font-medium">
                  {' '}
                  {section.primary.titleSuffix}
                </span>
              )}
            </h3>
            <p className="text-[14px] leading-[20px] text-[#262E40]">
              {section.primary.description}
            </p>
          </div>
        </div>

        {/* Embedded daily chart */}
        <DailyChart chart={section.primary.chart} />
      </div>

      {/* Subsequent driver rows */}
      {section.items.map((item, i) => (
        <div key={i} className="flex flex-col">
          {/* 8px white divider strip above each row (Figma uses a Rectangle 2 spacer) */}
          <div className="h-2 bg-white" />
          <div className="flex flex-row gap-4 items-start p-4">
            <span className="w-16 shrink-0 text-[16px] leading-[24px] font-semibold text-black">
              {item.amount}
            </span>
            <div className="flex-1 flex flex-col gap-2">
              <h4 className="text-[16px] leading-[24px] font-semibold text-black">
                {item.title}
              </h4>
              <p className="text-[14px] leading-[20px] text-[#262E40]">
                {item.description}
              </p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
