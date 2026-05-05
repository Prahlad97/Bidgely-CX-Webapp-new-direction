// ─── Report Data Schema ─────────────────────────────────────────────────────
// One source of truth for all renderers (web + PDF).
// Adding a new section: add a variant here, then handle it in each renderer's
// switch statement. That's the only required change.

export interface CustomerInfo {
  name: string;
  accountNumber: string;
  address: string;
  zip: string;
  date: string; // ISO 8601
}

export interface BrandingInfo {
  logoUrl?: string;
  companyName: string;
  primaryColor: string; // hex
}

// ─── KPI Section ─────────────────────────────────────────────────────────────

export type KpiAccent = 'green' | 'purple' | 'blue' | 'yellow';

export interface KpiCard {
  label: string;
  value: string;
  subtext: string;
  accent: KpiAccent;
  iconUrl?: string;
}

export interface KpiRowSection {
  type: 'kpi-row';
  kpis: KpiCard[];
}

// ─── Bar Comparison Chart ─────────────────────────────────────────────────────
// Two bars, e.g. "Today vs With Solar"

export interface BarComparisonItem {
  label: string;
  value: number;
  displayValue: string;
  color: string; // hex
}

export interface BarComparisonSection {
  type: 'bar-comparison';
  title: string;
  items: BarComparisonItem[];
  yAxisLabel?: string;
}

// ─── Monthly Grouped Bar Chart ────────────────────────────────────────────────

export interface MonthlyDataPoint {
  month: string; // 'Jan', 'Feb', etc.
  consumption: number;
  generation: number;
}

export interface MonthlyChartSection {
  type: 'monthly-chart';
  title: string;
  data: MonthlyDataPoint[];
  yMax: number;
  yUnit: string;
  series: { consumptionLabel: string; generationLabel: string };
  insight?: string;
}

// ─── System Recommendation ───────────────────────────────────────────────────

export interface SystemFinancial {
  label: string;
  value: string;
  subtext: string;
  highlight?: boolean;
}

export interface SystemRecommendationSection {
  type: 'system-recommendation';
  label: string;
  sizeKw: number;
  panelCount: number;
  roofSqFt: number;
  whySizeBody: string;
  financials: SystemFinancial[];
  iconUrl?: string;
}

// ─── Size Comparison Table ────────────────────────────────────────────────────

export interface SizeOption {
  label: string;
  subtext: string;
  netCost: string;
  payback: string;
  verdict: string;
  isRecommended?: boolean;
}

export interface SizeComparisonSection {
  type: 'size-comparison';
  options: SizeOption[];
}

// ─── Rate Plan Comparison ─────────────────────────────────────────────────────

export interface RatePeriod {
  timeRange: string;
  /**
   * Price tier. `$` = off-peak, `$$` = mid-peak, `$$$` = on-peak. `flat`
   * is used for non-TOU plans where the bar is a single neutral segment
   * (no time-of-use ramp).
   */
  tier: '$' | '$$' | '$$$' | 'flat';
  widthFr: number; // flex proportion
}

export interface RatePlanCostRow {
  /** Label, e.g. "Annual cost" or "Annual Cost with shifting" */
  label: string;
  /** Value, e.g. "$1,820" */
  value: string;
  /**
   * Optional delta caption (e.g. "−$420/yr") rendered under the value in
   * Web/Green/700. Used by the rate-plan report's "with shifting" row.
   */
  delta?: string;
}

export interface RatePlanCard {
  label: string;
  title: string;
  description: string;
  importPeriods: RatePeriod[];
  /**
   * Annual savings or annual cost — for backwards compat with the solar
   * report. New reports should use `costRows` instead, which supports
   * multiple labelled rows separated by a divider.
   */
  annualSavings?: string;
  annualSavingsDelta?: string;
  /**
   * Multi-row cost section (rate-plan report). When present, replaces the
   * single annualSavings row. First row renders above the divider, second
   * below it.
   */
  costRows?: RatePlanCostRow[];
  insight?: string;
  isRecommended?: boolean;
}

export interface ExportRatePeriod {
  timeRange: string;
  rate: string;
  widthFr: number;
  /**
   * Optional tier — when present, the segment is filled with the matching
   * tier color (off_peak / mid_peak / on_peak) so the export bar reads in
   * the same ramp as the import bars. When absent, the segment falls back
   * to a neutral background and `isHighlight` controls the amber accent.
   */
  tier?: '$' | '$$' | '$$$';
  isHighlight?: boolean;
}

export interface RatePlanSection {
  type: 'rate-plan';
  plans: RatePlanCard[];
  exportPeriods: ExportRatePeriod[];
  exportNote?: string;
}

// ─── Inputs / Assumptions Block ───────────────────────────────────────────────

export interface AssumptionChip {
  icon?: string;
  label: string;
  value: string;
}

export interface InputsSection {
  type: 'inputs';
  headline: string; // e.g. "You want to maximize savings."
  bodyParts: Array<{ text: string; bold?: boolean }>;
  assumptions: AssumptionChip[];
}

// ─── Neighborhood Stat ────────────────────────────────────────────────────────

export interface NeighborhoodSection {
  type: 'neighborhood';
  count: number;
  headline: string;
  body: string;
}

// ─── FAQ ──────────────────────────────────────────────────────────────────────

export interface FaqItem {
  question: string;
  answer: string;
}

export interface FaqSection {
  type: 'faq';
  items: FaqItem[];
}

// ─── CTA Banner ───────────────────────────────────────────────────────────────

export interface CtaBannerSection {
  type: 'cta-banner';
  /**
   * Optional eyebrow label rendered above the headline in 12/16 SemiBold.
   * Used by the High Bill report's "NEXT STEPS" CTA. Omit for solar/EV.
   */
  label?: string;
  headline: string;
  subtext: string;
  buttonLabel: string;
  buttonUrl: string;
  /**
   * Visual variant.
   * - 'solar' (default): Web/Appliance/Solar/100 surface + Solar/700 button
   * - 'ev'             : raw mint #B7F6D8 surface + Web/Green/600 button
   * - 'rate'           : Web/Green/200 surface + Web/Green/600 button (rate
   *                      plan report's "Switch online and start saving")
   */
  variant?: 'solar' | 'ev' | 'rate';
}

// ─── Tweaks Grid (3 cards) ────────────────────────────────────────────────────
// Used by the rate-plan report's "SMALL TWEAKS TO SAVE MORE" section. Each
// card represents a behavioral shift (e.g. pre-cooling, pool pump timing)
// with a from/to time chip pair and an annual savings value.

export interface TweakCard {
  /** Title — e.g. "Pre-cooling" */
  title: string;
  /** Icon name (we render a built-in SVG by key, e.g. "cooling", "pool", "ev") */
  icon: 'cooling' | 'pool' | 'ev' | 'water-heating' | 'laundry' | 'cooking';
  /** "Before" time window, e.g. "4–9pm" — rendered as a red error chip */
  fromTime: string;
  /** "After" time window, e.g. "Before 4pm" — rendered as a green success chip */
  toTime: string;
  /** Body explanation. */
  description: string;
  /** Annual savings, e.g. "$117/yr" */
  savings: string;
}

export interface TweaksGridSection {
  type: 'tweaks-grid';
  label: string;       // section title, e.g. "SMALL TWEAKS TO SAVE MORE"
  cards: TweakCard[];
}

// ─── Alternative Plans Table ──────────────────────────────────────────────────
// Used by the rate-plan report. 3-row table comparing other rate plans
// against today, with a verdict explanation.

export interface AlternativePlanRow {
  name: string;        // e.g. "TOU Saver Plan B"
  annualCost: string;  // e.g. "$1,620"
  vsToday: string;     // e.g. "−$270" or "+$150"
  /**
   * Color override for vsToday. Negative deltas in Web/Green/700,
   * positive in Web/Red/600 — chosen by the data layer.
   */
  vsTodayColor?: string;
  verdict: string;     // explanation paragraph
}

export interface AlternativePlansTableSection {
  type: 'alternative-plans-table';
  label: string;       // header column 1, e.g. "TOP ALTERNATIVE PLANS"
  rows: AlternativePlanRow[];
}

// ─── Cost Comparison (stacked bar) ────────────────────────────────────────────
// Two columns side-by-side, each a stacked bar with category segments. Used
// by the EV report ("With Gasoline Car" vs "With EV"). Per-column total is
// shown above the bar; segment dollars are shown inside each segment.

export interface CostComparisonSegment {
  label: string;        // legend label, e.g. "Gasoline"
  value: number;        // numeric for height proportion
  displayValue: string; // text shown inside the segment, e.g. "$2,000"
  color: string;        // hex
}

export interface CostComparisonColumn {
  label: string;             // x-axis label, e.g. "With Gasoline Car"
  total: string;             // displayed above the bar, e.g. "$3,560"
  segments: CostComparisonSegment[]; // bottom-up: first segment sits at the base
}

export interface CostComparisonBarSection {
  type: 'cost-comparison-bar';
  title: string;
  columns: CostComparisonColumn[];
  legend: { label: string; color: string }[];
  /** Optional surface-tinted callout below the chart (Web/Primary/200). */
  insight?: string;
}

// ─── Cost Breakdown Table ─────────────────────────────────────────────────────
// 3-column dollar table with row labels and a styled total row. Used by the
// EV report to walk through Annual fuel cost / Annual home electricity /
// Annual EV charging deltas.

export interface CostBreakdownRow {
  label: string;
  values: string[];          // one per column
  /**
   * Per-column color override. Common pattern: '+$N' lines in red,
   * '−$N' lines in green. When undefined a column uses Foreground/700.
   */
  valueColors?: (string | undefined)[];
}

export interface CostBreakdownSection {
  type: 'cost-breakdown';
  /** Column headers, e.g. ["GASOLINE CAR", "WITH EV", "CHANGE"]. */
  columns: string[];
  rows: CostBreakdownRow[];
  total: CostBreakdownRow; // styled with Webapp/Label/MM/Bold
}

// ─── Bill KPI Tiles ───────────────────────────────────────────────────────────
// Three colored tiles for the High Bill report. Each tile shows a label,
// a big number, an optional percentage delta chip, and a subtext line.
//
// Surface variants:
//  - 'blue'   — Web/Blue/300 (#B5E4FF), value rendered ExtraBold (anchor tile)
//  - 'orange' — raw #FCAC80 (Web/Yellow/300-ish), value rendered Bold (delta tile)
// The percent chip lives only on delta tiles; its label colour is Solar/700.

export interface BillKpiTile {
  label: string;
  value: string;
  delta?: string;
  subtext: string;
  surface: 'blue' | 'orange';
}

export interface BillKpiTilesSection {
  type: 'bill-kpi-tiles';
  tiles: BillKpiTile[];
}

// ─── Trend Bar Chart ──────────────────────────────────────────────────────────
// Single-series 13-month bar chart with one bar highlighted (the current
// month). Used in the High Bill report. Each bar's height is derived from
// `value`; the highlight color is Web/Primary/500.

export interface TrendBarPoint {
  label: string;         // x-axis label, e.g. "Apr"
  value: number;         // numeric height
  highlighted?: boolean; // renders blue instead of neutral grey
}

export interface TrendBarChartSection {
  type: 'trend-bar-chart';
  label: string;          // e.g. "USAGE HISTORY — LAST 13 MONTHS"
  legendLabel: string;    // e.g. "THIS MONTH"
  points: TrendBarPoint[];
  insight: string;        // tinted callout below the chart
}

// ─── Driver Breakdown ─────────────────────────────────────────────────────────
// Stack of attribution cards explaining a bill delta. The first card is
// "primary" — orange surface, embedded daily-usage chart. Subsequent items
// are flat rows separated by a thin white divider strip (same canvas card).

export interface DriverDailyBar {
  hot: boolean;   // true → red (Web/Red/600), false → blue (Web/Info/500)
  value: number;  // 0..1 height fraction
}

export interface DriverPrimary {
  amount: string;            // "+$45"
  title: string;             // bolded portion, e.g. "Weather-Driven —"
  titleSuffix?: string;      // medium-weight portion, e.g. "Dominant Cause"
  description: string;
  chart: {
    label: string;           // "DAILY USAGE — THIS CYCLE"
    legend: { label: string; tone: 'hot' | 'cool' }[];
    bars: DriverDailyBar[];
    axisStart: string;       // "Mar 12"
    axisEnd: string;         // "Apr 11"
    footer: string;
  };
}

export interface DriverItem {
  amount: string;
  title: string;
  description: string;
}

export interface DriverBreakdownSection {
  type: 'driver-breakdown';
  label: string;             // header label, e.g. "Why $87 Up over last month"
  primary: DriverPrimary;
  items: DriverItem[];
}

// ─── Numbered Insights ────────────────────────────────────────────────────────
// Numbered list with a dark FG/500 rounded square badge on the left and a
// rich-text body on the right. Used by the High Bill "KEY INSIGHTS" section.

export interface NumberedInsight {
  body: Array<{ text: string; bold?: boolean; color?: string }>;
}

export interface NumberedInsightsSection {
  type: 'numbered-insights';
  label: string;
  insights: NumberedInsight[];
}

// ─── Optimizer Summary ────────────────────────────────────────────────────────
// Top-of-Optimizer-report block with three colored KPI tiles, a green
// peer-parity callout banner, and a grey peer-benchmark footnote.
// Renders as a single white-surface section (no padding from ReportWebView).

export interface OptimizerKpiTile {
  label: string;
  value: string;
  subtext: string;
  surface: 'blue' | 'violet' | 'mint';
}

export interface OptimizerSummarySection {
  type: 'optimizer-summary';
  tiles: OptimizerKpiTile[];
  insight: string;    // green-tinted banner — "your X already match peers"
  footnote: string;   // peer-benchmark fine print
}

// ─── Top Savings Tips ─────────────────────────────────────────────────────────
// 3-column numbered cards on a white-stroked card. Dividers between columns.

export interface TopSavingsTipCard {
  number: string;      // "01", "02", "03"
  title: string;       // "Shift Pool Pump — $143/yr"
  description: string; // small-grey one-liner
}

export interface TopSavingsTipsSection {
  type: 'top-savings-tips';
  label: string;       // "TOP SAVINGS TIPS"
  tips: TopSavingsTipCard[];
}

// ─── Rate-Plan Savings (compound) ─────────────────────────────────────────────
// "RATE PLAN RELATED SAVINGS" header + green-surface plan callout (with
// import bar) + TOU chart card + 3 single-column behavioral tweak rows.

export interface OptimizerImportPeriod {
  tier: '$' | '$$' | '$$$';
  widthFr: number;
  timeRange: string;
}

export interface TouChartTier {
  label: string;
  tone: 'off-peak' | 'mid-peak' | 'peak';
  kwh: number;     // numeric; absolute value (not normalized) — used for label
  dollar: number;  // numeric; for label
}

export interface BehavioralTweakRow {
  icon: 'cooling' | 'pool' | 'ev';
  title: string;
  description: string;
  fromLabel: string;     // "4–9pm" — red error chip
  toLabel: string;       // "Before 4pm" — green success chip
  savings: string;       // "saves $90/yr"
}

export interface RatePlanSavingsSection {
  type: 'rate-plan-savings';
  label: string;                   // "RATE PLAN RELATED SAVINGS"
  badge: string;                   // "YOU ARE ON BEST RATE PLAN"
  planName: string;                // "TOU Saver Plan A"
  planDescription: string;
  importLabel: string;             // "IMPORT (YOU BUY FROM GRID)"
  importPeriods: OptimizerImportPeriod[];
  touChartLabel: string;           // "ENERGY USAGE BY TIME OF USE"
  touTiers: TouChartTier[];
  tweaks: BehavioralTweakRow[];
}

// ─── Appliance Efficiency (compound) ──────────────────────────────────────────
// "APPLIANCE EFFICIENCY" header + donut card + 3 stacked category cards
// (HVAC, Water heating, Always-on baseload). Each category card shows a
// title + description, 3 KPI sub-tiles (you/peer/savings), and a list of
// sub-actions with savings amounts.

export interface ApplianceCategoryDonutSlice {
  label: string;
  value: string;       // "$920"
  numericValue: number; // for slice angle
  color: string;       // hex
}

export interface ApplianceCategoryAction {
  title: string;
  description: string;
  savings: string;     // "saves $105"
}

export interface ApplianceCategoryCard {
  title: string;          // "HVAC"
  description: string;
  todayCost: string;      // "$920 /year"
  peerCost: string;       // "$640 /year"
  savingsCost: string;    // "$280 /year"
  waysLabel: string;      // "FOUR WAYS TO GET THERE"
  actions: ApplianceCategoryAction[];
}

export interface ApplianceEfficiencySection {
  type: 'appliance-efficiency';
  label: string;          // "APPLIANCE EFFICIENCY"
  donutTotal: string;     // center label "$2,640"
  donutSlices: ApplianceCategoryDonutSlice[];
  categories: ApplianceCategoryCard[];
}

// ─── Capital Actions ──────────────────────────────────────────────────────────
// 2 side-by-side capital-action cards. Each: icon + title + description +
// violet payback chip + green "saves $X/yr" + optional cross-link CTA.

export interface CapitalActionCard {
  icon: 'cooling' | 'solar';
  title: string;
  description: string;
  costPayback: string;     // "~$1,400 net · 12.7-yr payback"
  savings: string;         // "saves $110/yr"
  ctaLabel?: string;       // "Get Solar report"
  ctaUrl?: string;
}

export interface CapitalActionsSection {
  type: 'capital-actions';
  label: string;           // "CAPITAL INVESTMENTS"
  cards: CapitalActionCard[];
}

// ─── Narrative / Rich Text ────────────────────────────────────────────────────

export interface NarrativeSection {
  type: 'narrative';
  body: Array<{ text: string; bold?: boolean }>;
}

// ─── Discriminated Union ─────────────────────────────────────────────────────

export type ReportSection =
  | KpiRowSection
  | BarComparisonSection
  | MonthlyChartSection
  | SystemRecommendationSection
  | SizeComparisonSection
  | RatePlanSection
  | InputsSection
  | NeighborhoodSection
  | FaqSection
  | CtaBannerSection
  | CostComparisonBarSection
  | CostBreakdownSection
  | TweaksGridSection
  | AlternativePlansTableSection
  | BillKpiTilesSection
  | TrendBarChartSection
  | DriverBreakdownSection
  | NumberedInsightsSection
  | OptimizerSummarySection
  | TopSavingsTipsSection
  | RatePlanSavingsSection
  | ApplianceEfficiencySection
  | CapitalActionsSection
  | NarrativeSection;

// ─── Top-level Report ────────────────────────────────────────────────────────

export interface Report {
  id: string;
  title: string;
  titleAccentWords: string[]; // words in the title to render in accent color
  /**
   * Hex color for accent words in the title.
   * Defaults to Web/Appliance/Solar/700 (#A9640B). Override per-report:
   *   solar  → '#A9640B'
   *   EV     → '#14843C' (Web/Green/600)
   *   bill   → '#1467D5' (Web/Info/500)
   */
  titleAccentColor?: string;
  /**
   * When true, the report outer surface is white instead of FBFBFC, and
   * the title block sits flush with the rest of the white-surface bands.
   * Used by the Optimizer report (Figma 1497:11276) where every band is
   * white and the FBFBFC pattern would create a visible seam at the top.
   */
  whiteSurface?: boolean;
  subtitle: string;
  generatedAt: string; // ISO 8601
  customer: CustomerInfo;
  branding: BrandingInfo;
  sections: ReportSection[];
  sources?: string[]; // attribution lines for footer
}
