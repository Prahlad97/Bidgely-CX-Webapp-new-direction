import type { AlternativePlansTableSection } from '../../types';

interface Props {
  section: AlternativePlansTableSection;
}

// AlternativePlansTable — used by the rate-plan report. White card with
// subtle stroke. 4 columns: plan name (160), annual cost (94), vs today
// (64), verdict (flex). Header row in Webapp/Label/XS/Bold Foreground/400.
// Each data row separated by a 1px Web/Background/400 (#EFEFEF) top stroke.
export function AlternativePlansTable({ section }: Props) {
  // Column widths per Figma 1476:10394/96/98/00 → 160 / 94 / 64 / 300 with
  // gap 16 between columns. We let the verdict column flex.
  const planW = 'w-[160px]';
  const costW = 'w-[94px]';
  const vsW = 'w-[64px]';

  return (
    <div className="bg-white border border-[#F7F7F7] rounded-[14px] pt-2 pb-3 px-8 w-full">
      {/* Header row — Webapp/Label/XS/Bold (12/16 SemiBold) Foreground/400 */}
      <div className="flex gap-4 items-center py-3">
        <div className={`${planW} shrink-0`}>
          <span className="text-[12px] leading-[16px] font-semibold text-[#66758D] uppercase whitespace-nowrap">
            {section.label}
          </span>
        </div>
        <div className={`${costW} shrink-0`}>
          <span className="text-[12px] leading-[16px] font-semibold text-[#66758D] uppercase whitespace-nowrap">
            ANNUAL COST
          </span>
        </div>
        <div className={`${vsW} shrink-0`}>
          <span className="text-[12px] leading-[16px] font-semibold text-[#66758D] uppercase whitespace-nowrap">
            VS TODAY
          </span>
        </div>
        <div className="flex-1 min-w-0">
          <span className="text-[12px] leading-[16px] font-semibold text-[#66758D] uppercase whitespace-nowrap">
            VERDICT
          </span>
        </div>
      </div>

      {/* Data rows — each has top stroke #EFEFEF, padding 16/0/16 */}
      {section.rows.map((row) => (
        <div key={row.name} className="flex gap-4 items-start py-4 border-t border-[#EFEFEF]">
          <div className={`${planW} shrink-0`}>
            {/* Webapp/Label/SS/Bold (14/20 SemiBold) Foreground/700 */}
            <span className="text-[14px] leading-[20px] font-semibold text-[#000000]">
              {row.name}
            </span>
          </div>
          <div className={`${costW} shrink-0`}>
            {/* Webapp/Label/SS/Regular (14/20) Foreground/700 */}
            <span className="text-[14px] leading-[20px] font-normal text-[#000000]">
              {row.annualCost}
            </span>
          </div>
          <div className={`${vsW} shrink-0`}>
            <span
              className="text-[14px] leading-[20px] font-normal"
              style={{ color: row.vsTodayColor ?? '#000000' }}
            >
              {row.vsToday}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[14px] leading-[20px] font-normal text-[#000000]">
              {row.verdict}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
