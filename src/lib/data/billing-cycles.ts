// Generates 13 months of plausible billing cycles for the Green Button
// download page. Mirrors what meraki's `gbDownload.downloadData` array
// looks like — intervalStartDate / intervalEndDate per cycle, newest first.
// Cycles are pinned to calendar months (most US residential billing is
// monthly, aligned to month boundaries); the most recent cycle ends
// "yesterday" relative to today's date so the data feels live.

export type BillingCycle = {
  intervalStartDate: string; // ISO yyyy-mm-dd
  intervalEndDate: string;
  label: string; // human-readable, used as <option> text
};

function fmt(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${dd}`;
}

function fmtHuman(d: Date): string {
  // "May 6, 2026" — matches meraki's MONTH_IN_WORDS_SPACE_DAY_COMMA_YEAR
  return d.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export function generateBillingCycles(): BillingCycle[] {
  const cycles: BillingCycle[] = [];
  const today = new Date();
  // Most recent cycle ends yesterday (smart-meter data lags ~24h).
  const lastEnd = new Date(today);
  lastEnd.setDate(lastEnd.getDate() - 1);

  // Walk back 13 calendar months, pinning each cycle to month boundaries.
  // Cycle N: first → last day of (current month - N).
  for (let i = 0; i < 13; i++) {
    const refMonth = new Date(today.getFullYear(), today.getMonth() - i, 1);
    const start = new Date(refMonth.getFullYear(), refMonth.getMonth(), 1);
    const end =
      i === 0
        ? lastEnd
        : new Date(refMonth.getFullYear(), refMonth.getMonth() + 1, 0);
    cycles.push({
      intervalStartDate: fmt(start),
      intervalEndDate: fmt(end),
      label: `${fmtHuman(start)} - ${fmtHuman(end)}`,
    });
  }
  return cycles;
}
