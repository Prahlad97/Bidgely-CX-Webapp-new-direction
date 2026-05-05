// Energy Insights fixtures — realistic numbers for an average US single-family
// home. Annual electric usage ~10,500 kWh (~875 kWh/mo), at ~$0.16/kWh giving
// roughly $140/mo. The seasonal pattern reflects a home with central AC and
// some electric supplemental heat: summer peaks Jul-Aug, secondary winter peak
// Jan-Feb, lows in shoulder months.

// ─── Monthly usage (past 13 cycles, oldest → newest) ──────────────────
export type MonthlyUsage = {
  month: string;       // "May 2025"
  shortMonth: string;  // "May", used on the x-axis
  year: number;
  kwh: number;
  cost: number;
  hdd: number;         // heating-degree-days (used in bill analysis)
  cdd: number;         // cooling-degree-days
};

export const MONTHLY_USAGE: MonthlyUsage[] = [
  { month: 'May 2025', shortMonth: 'May', year: 2025, kwh: 720,  cost: 115.20, hdd: 95,  cdd: 12 },
  { month: 'Jun 2025', shortMonth: 'Jun', year: 2025, kwh: 980,  cost: 156.80, hdd: 8,   cdd: 175 },
  { month: 'Jul 2025', shortMonth: 'Jul', year: 2025, kwh: 1280, cost: 204.80, hdd: 0,   cdd: 320 },
  { month: 'Aug 2025', shortMonth: 'Aug', year: 2025, kwh: 1310, cost: 209.60, hdd: 0,   cdd: 335 },
  { month: 'Sep 2025', shortMonth: 'Sep', year: 2025, kwh: 1020, cost: 163.20, hdd: 18,  cdd: 165 },
  { month: 'Oct 2025', shortMonth: 'Oct', year: 2025, kwh: 720,  cost: 115.20, hdd: 145, cdd: 22 },
  { month: 'Nov 2025', shortMonth: 'Nov', year: 2025, kwh: 750,  cost: 120.00, hdd: 380, cdd: 0 },
  { month: 'Dec 2025', shortMonth: 'Dec', year: 2025, kwh: 920,  cost: 147.20, hdd: 670, cdd: 0 },
  { month: 'Jan 2026', shortMonth: 'Jan', year: 2026, kwh: 1150, cost: 184.00, hdd: 820, cdd: 0 },
  { month: 'Feb 2026', shortMonth: 'Feb', year: 2026, kwh: 1080, cost: 172.80, hdd: 720, cdd: 0 },
  { month: 'Mar 2026', shortMonth: 'Mar', year: 2026, kwh: 880,  cost: 140.80, hdd: 510, cdd: 0 },
  { month: 'Apr 2026', shortMonth: 'Apr', year: 2026, kwh: 750,  cost: 120.00, hdd: 230, cdd: 8 },
  { month: 'May 2026', shortMonth: 'May', year: 2026, kwh: 195,  cost:  31.20, hdd: 18,  cdd: 4 }, // partial (mid-cycle)
];

// ─── Appliance breakdown for the most recent FULL cycle (Apr 2026) ────
export type ApplianceSlice = {
  name: string;
  kwh: number;
  cost: number;
  pctOfTotal: number;
  color: string;
};

const APR_TOTAL_KWH = 750;
const APR_TOTAL_COST = 120.0;

export const APPLIANCE_BREAKDOWN: ApplianceSlice[] = [
  { name: 'Heating',          kwh: 180, cost: 28.80, pctOfTotal: 24, color: '#ef6c2f' },
  { name: 'Always On',        kwh: 130, cost: 20.80, pctOfTotal: 17, color: '#125AAA' },
  { name: 'Refrigeration',    kwh:  95, cost: 15.20, pctOfTotal: 13, color: '#7b8fb1' },
  { name: 'Water Heating',    kwh:  95, cost: 15.20, pctOfTotal: 13, color: '#1d6cdb' },
  { name: 'Laundry & Cleaning', kwh: 70, cost: 11.20, pctOfTotal:  9, color: '#480355' },
  { name: 'Cooling',          kwh:  60, cost:  9.60, pctOfTotal:  8, color: '#1f9b6a' },
  { name: 'Cooking',          kwh:  50, cost:  8.00, pctOfTotal:  7, color: '#b48400' },
  { name: 'Lighting',         kwh:  35, cost:  5.60, pctOfTotal:  5, color: '#ffb45e' },
  { name: 'Other',            kwh:  35, cost:  5.60, pctOfTotal:  4, color: '#cdd5e2' },
];

export const LATEST_CYCLE = {
  label: 'Apr 1 - Apr 30, 2026',
  kwh: APR_TOTAL_KWH,
  cost: APR_TOTAL_COST,
  daysInCycle: 30,
};

// ─── Similar homes comparison (your home vs. peer set) ────────────────
export const SIMILAR_HOMES = {
  yours: 750,
  efficientSimilar: 590,  // top-performing 20%
  allSimilar: 820,
  // What "similar" means in plain words.
  peerCriteria: 'Single-family homes within 5 miles, 1,800–2,400 sq ft, 2–3 occupants, with central AC',
};

// ─── Bill analysis — current cycle vs. previous cycle ─────────────────
// Apr 2026 vs. Mar 2026: usage dropped because winter heating eased.
export type BillDriver = {
  label: string;
  delta: number;          // signed kWh change
  reason: string;
};

export const BILL_ANALYSIS = {
  current: { month: 'Apr 2026', kwh: 750, cost: 120.00, daysInCycle: 30 },
  previous: { month: 'Mar 2026', kwh: 880, cost: 140.80, daysInCycle: 31 },
  drivers: [
    {
      label: 'Heating',
      delta: -110,
      reason: 'Heating-degree days dropped from 510 to 230 — significantly milder month, so the furnace ran less.',
    },
    {
      label: 'Days in billing cycle',
      delta: -25,
      reason: 'April had 30 days vs. March\'s 31 — that\'s about 3% less usage just from the calendar.',
    },
    {
      label: 'Cooling',
      delta: 8,
      reason: 'A few warmer days late in April brought CDDs back. Cooling load was minimal but non-zero.',
    },
    {
      label: 'Always On',
      delta: -3,
      reason: 'Standby load held roughly steady at 130 kWh.',
    },
  ] as BillDriver[],
};
