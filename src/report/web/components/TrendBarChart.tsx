import type { TrendBarChartSection } from '../../types';

interface Props {
  section: TrendBarChartSection;
}

// TrendBarChart — single-series bar chart with one bar highlighted (Web/Primary/500).
// Per Figma 1476:9694:
//   - Card     : white bg, F7F7F7 1px stroke, 10 radius, 24 padding, 32 vertical gap
//   - Header   : label (FG/500 12/16 SemiBold) on the left, legend chip on the right
//   - Bars     : 22px wide, 4px radius, gap = (frame width − 13×22) / 12. Heights are
//                normalised against the max value in `points` to a 140px chart area.
//   - X-axis   : month names, 12/16 FG/500
//   - Insight  : Web/Primary/200 (#F3F8FD) tinted callout, 10 radius, 24 padding,
//                14/20 Regular text
const NEUTRAL = '#DFDFE0';
const ACCENT = '#186CDD';

export function TrendBarChart({ section }: Props) {
  const max = Math.max(...section.points.map((p) => p.value), 1);
  const CHART_H = 140;

  return (
    <div className="bg-white border border-[#F7F7F7] rounded-[10px] p-6 flex flex-col gap-8 w-full">
      {/* Header row */}
      <div className="flex flex-row items-center justify-between gap-3">
        <span className="text-[12px] leading-[16px] font-semibold text-[#262E40] uppercase tracking-[0.02em]">
          {section.label}
        </span>
        <div className="flex flex-row items-center gap-2">
          <span
            className="w-4 h-4 rounded-[4px]"
            style={{ background: ACCENT }}
          />
          <span
            className="text-[12px] leading-[16px] font-semibold uppercase tracking-[0.02em]"
            style={{ color: ACCENT }}
          >
            {section.legendLabel}
          </span>
        </div>
      </div>

      {/* Bars */}
      <div className="flex flex-col gap-2 w-full">
        <div
          className="flex flex-row items-end gap-0 w-full"
          style={{ height: CHART_H }}
        >
          {section.points.map((p, i) => {
            const h = Math.max((p.value / max) * CHART_H, 4);
            return (
              <div
                key={i}
                className="flex-1 flex justify-center items-end"
                style={{ height: CHART_H }}
              >
                <div
                  className="w-[22px] rounded-[4px]"
                  style={{
                    height: h,
                    background: p.highlighted ? ACCENT : NEUTRAL,
                  }}
                />
              </div>
            );
          })}
        </div>
        <div className="flex flex-row gap-0 w-full">
          {section.points.map((p, i) => (
            <div
              key={i}
              className="flex-1 text-center text-[12px] leading-[16px] text-[#262E40]"
            >
              {p.label}
            </div>
          ))}
        </div>
      </div>

      {/* Insight callout — Web/Primary/200 tint */}
      <div className="bg-[#F3F8FD] rounded-[10px] p-6">
        <p className="text-[14px] leading-[20px] text-[#262E40]">
          {section.insight}
        </p>
      </div>
    </div>
  );
}
