import type { InputsSection } from '../../types';

interface Props {
  section: InputsSection;
}

// InputsBlock — Web/Blue/300 surface ("informational / contextual inputs"
// callout) with Web/Blue/700 deep-blue labels. The "PLUS A FEW ASSUMPTIONS"
// chip section + its divider are conditional: when the data passes an empty
// assumptions array (rate-plan report does this — Figma 1476:10430 has only
// the body line), the block collapses to just the headline + body and the
// padding shrinks from 40/32 to 24/32.
export function InputsBlock({ section }: Props) {
  const hasChips = section.assumptions.length > 0;
  // Solar/EV reports use 40 top/bottom; rate-plan compact form uses 24.
  const paddingClass = hasChips ? 'py-10' : 'py-6';

  return (
    <div className={`bg-[#B5E4FF] rounded-[14px] px-8 ${paddingClass} w-full flex flex-col gap-3`}>
      {/* Headline label — Webapp/Label/XS/Bold (12/16 SemiBold) Web/Blue/700 */}
      <span className="text-[12px] leading-[16px] font-semibold text-[#005984] uppercase">
        {section.headline}
      </span>

      {/* Body — Webapp/Label/SS/Regular (14/20) Foreground/700 */}
      <p className="text-[14px] leading-[20px] text-[#000000]">
        {section.bodyParts.map((part, i) =>
          part.bold ? (
            <strong key={i} className="text-[14px] leading-[20px] font-semibold">
              {part.text}
            </strong>
          ) : (
            <span key={i}>{part.text}</span>
          )
        )}
      </p>

      {hasChips && (
        <>
          <div className="border-t border-[rgba(0,89,132,0.18)] my-3" />

          <span className="text-[12px] leading-[16px] font-semibold text-[#005984] uppercase">
            PLUS A FEW ASSUMPTIONS
          </span>

          <div className="flex flex-wrap gap-2">
            {section.assumptions.map((chip) => (
              <div
                key={chip.label}
                className="bg-white border border-white/80 rounded-full px-3 py-2 flex gap-1 items-center shadow-[0px_2px_8px_0px_rgba(0,89,132,0.08),0px_1px_3px_0px_rgba(0,89,132,0.1)]"
              >
                <span className="text-[14px] leading-[20px] font-normal text-[#262E40]">{chip.label}</span>
                <span className="text-[14px] leading-[20px] font-semibold text-[#000000]">{chip.value}</span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
