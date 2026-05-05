import type { SizeComparisonSection } from '../../types';

interface Props {
  section: SizeComparisonSection;
}

// SizeComparisonTable — white card with subtle Web/Background/400 stroke (no shadow).
// Recommended row uses Solar/50 (#FFFCEE) wash + Solar/700 text. Non-recommended
// row text is Webapp/Label/SS/Regular (14 Regular), not medium.
export function SizeComparisonTable({ section }: Props) {
  return (
    <div className="bg-white border border-[#F7F7F7] rounded-[14px] pb-8 pt-6 px-8 w-full">
      {/* Header row — Figma column widths: 187 / 63 / 60 / 276 (flex-1), gap 24 */}
      <div className="flex gap-6 items-center pl-2 pb-2">
        <div className="w-[187px] shrink-0">
          <span className="text-[12px] leading-[16px] font-semibold text-[#262E40] uppercase whitespace-nowrap">SIZE TRADEOFFS</span>
        </div>
        <div className="w-[63px] shrink-0 text-right">
          <span className="text-[12px] leading-[16px] font-semibold text-[#262E40] uppercase whitespace-nowrap">NET COST</span>
        </div>
        <div className="w-[60px] shrink-0 text-right">
          <span className="text-[12px] leading-[16px] font-semibold text-[#262E40] uppercase whitespace-nowrap">PAYBACK</span>
        </div>
        <div className="flex-1 min-w-0">
          <span className="text-[12px] leading-[16px] font-semibold text-[#262E40] uppercase whitespace-nowrap">VERDICT</span>
        </div>
      </div>

      {/* Option rows */}
      <div className="flex flex-col">
        {section.options.map((opt) => (
          <div
            key={opt.label}
            className={`flex gap-6 items-start pl-2 py-4 border-t border-[#EFEFEF] ${
              opt.isRecommended ? 'bg-[#FFFCEE]' : ''
            }`}
          >
            {/* Label — Figma 1476:8936 / 8947 / 8960 are now all 187x24 (no
                subtext). The "13 panels / 21 panels / 28 panels" sub-line was
                removed; only the size label + (recommended) badge remain. */}
            <div className="w-[187px] shrink-0 flex items-center gap-2 flex-wrap">
              {/* Label — Webapp/Label/MM/Bold (16/24 SemiBold) for recommended;
                  Webapp/Label/SS/Bold (14/20 SemiBold) otherwise */}
              <span
                className={`font-semibold ${
                  opt.isRecommended
                    ? 'text-[16px] leading-[24px] text-[#A9640B]'
                    : 'text-[14px] leading-[20px] text-[#000000]'
                }`}
              >
                {opt.label}
              </span>
              {/* "Recommended" badge — Solar/700 deep amber, radius 10, padding 4/12 */}
              {opt.isRecommended && (
                <span className="text-[12px] leading-[16px] font-semibold text-white px-3 py-1 rounded-[10px] bg-[#A9640B]">
                  Recommended
                </span>
              )}
            </div>

            {/* Net cost — Webapp/Label/SS (14/20) Regular for non-rec, SemiBold + Solar/700 for rec */}
            <div className="w-[63px] shrink-0 text-right">
              <span
                className={`text-[14px] leading-[20px] ${
                  opt.isRecommended ? 'font-semibold text-[#A9640B]' : 'font-normal text-[#000000]'
                }`}
              >
                {opt.netCost}
              </span>
            </div>

            {/* Payback */}
            <div className="w-[60px] shrink-0 text-right">
              <span
                className={`text-[14px] leading-[20px] ${
                  opt.isRecommended ? 'font-semibold text-[#A9640B]' : 'font-normal text-[#000000]'
                }`}
              >
                {opt.payback}
              </span>
            </div>

            {/* Verdict — Webapp/Label/SS/Regular (14/20). Recommended row uses
                Web/Appliance/Solar/700 (#A9640B) per Figma 1476:8958, matching
                the rest of the recommended row. Other rows use Foreground/500. */}
            <div className="flex-1 min-w-0">
              <p
                className={`text-[14px] leading-[20px] font-normal ${
                  opt.isRecommended ? 'text-[#A9640B]' : 'text-[#262E40]'
                }`}
              >
                {opt.verdict}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
