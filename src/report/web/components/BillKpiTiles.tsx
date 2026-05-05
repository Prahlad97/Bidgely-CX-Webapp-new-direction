import type { BillKpiTilesSection } from '../../types';

interface Props {
  section: BillKpiTilesSection;
}

// BillKpiTiles — three side-by-side colored tiles for the High Bill report.
// Per Figma 1476:9673:
//   - Blue tile  : bg #B5E4FF (Web/Blue/300), value Montserrat ExtraBold 36/44
//   - Orange tile: bg #FCAC80, value Montserrat Bold 36/44, white pill chip
//                  (#FFFFFF bg, 6 radius, 4/8 padding) with Solar/700 text
//   - All tiles  : 14 radius, 24 padding, 12 vertical gap, drop_shadow blur=14
//
// The value+chip row uses flex with the chip baseline-aligned near the top
// of the big number — Figma anchors the chip at y=10 within a 44px-tall row,
// which lines up visually with the lower lip of the digits.
export function BillKpiTiles({ section }: Props) {
  return (
    <div className="flex flex-row gap-4 w-full">
      {section.tiles.map((tile, i) => {
        const surfaceClass =
          tile.surface === 'blue' ? 'bg-[#B5E4FF]' : 'bg-[#FCAC80]';
        const valueWeight =
          tile.surface === 'blue' ? 'font-extrabold' : 'font-bold';
        return (
          <div
            key={i}
            className={`flex-1 ${surfaceClass} rounded-[14px] p-6 flex flex-col gap-3 shadow-[0px_8px_14px_-6px_rgba(0,0,0,0.06)]`}
          >
            {/* Label — Webapp/Label/XS/Bold (12/16) */}
            <span className="text-[12px] leading-[16px] font-semibold text-black uppercase tracking-[0.02em]">
              {tile.label}
            </span>

            {/* Value row — big number + optional pct chip */}
            <div className="flex flex-row items-start gap-3 h-11">
              <span
                className={`text-[36px] leading-[44px] ${valueWeight} text-black`}
              >
                {tile.value}
              </span>
              {tile.delta && (
                <span className="self-start mt-[10px] inline-flex items-center bg-white rounded-[6px] px-2 py-1 text-[12px] leading-[16px] font-semibold text-[#A9640B]">
                  {tile.delta}
                </span>
              )}
            </div>

            {/* Subtext — Webapp/Label/XS/Regular (12/16) Foreground/500 */}
            <span className="text-[12px] leading-[16px] text-[#262E40]">
              {tile.subtext}
            </span>
          </div>
        );
      })}
    </div>
  );
}
