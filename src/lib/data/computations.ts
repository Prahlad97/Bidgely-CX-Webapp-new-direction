import type { User } from './user';
import type { Report } from '@/report/types';

// ─── Solar constants (ported from original HTML) ────────────────────────────
const PEAK_SUN_HRS = 5.0;
const SYSTEM_EFF = 0.80;
const COST_PER_KW = 3100;
const FEDERAL_ITC = 0.30;

export type RoofSize = 'small' | 'medium' | 'large';
export type ShadeLevel = 'none' | 'partial' | 'heavy';

const ROOF_KW: Record<RoofSize, number> = {
  small: 3.5,
  medium: 0,   // auto-sized to consumption
  large: 7.5,
};

const SHADE_FACTOR: Record<ShadeLevel, number> = {
  none:    1.0,
  partial: 0.85,
  heavy:   0.60,
};

// Monthly generation profile (relative weights, sums to ~12)
const MONTHLY_PROFILE = [0.65, 0.72, 0.90, 1.02, 1.12, 1.18, 1.20, 1.15, 1.04, 0.92, 0.72, 0.58];
const MONTHS_SHORT = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

export interface SolarMetrics {
  systemKw: number;
  annualGenerationKwh: number;
  annualUsageKwh: number;
  coveragePct: number;
  annualSavings: number;
  monthlySavings: number;
  grossCost: number;
  netCost: number;
  paybackYears: number;
  twentyYearSavings: number;
  co2OffsetLbs: number;
  treesEquivalent: number;
}

export function computeSolarMetrics(roof: RoofSize, shade: ShadeLevel, user: User): SolarMetrics {
  const avgMonthlyKwh = user.bill.kwh;
  const annualUsageKwh = avgMonthlyKwh * 12;
  const avgRate = (user.bill.electricCost / user.bill.kwh);

  // System size
  let systemKw = ROOF_KW[roof];
  if (roof === 'medium') {
    // Size to cover ~90% of annual usage
    systemKw = (annualUsageKwh * 0.9) / (PEAK_SUN_HRS * 365 * SYSTEM_EFF);
    systemKw = Math.round(systemKw * 10) / 10;
  }

  const shadeFactor = SHADE_FACTOR[shade];
  const annualGenerationKwh = systemKw * PEAK_SUN_HRS * 365 * SYSTEM_EFF * shadeFactor;
  const coveragePct = Math.min(100, Math.round((annualGenerationKwh / annualUsageKwh) * 100));

  const annualSavings = Math.round(annualGenerationKwh * avgRate);
  const monthlySavings = Math.round(annualSavings / 12);

  const grossCost = systemKw * COST_PER_KW;
  const netCost = grossCost * (1 - FEDERAL_ITC);
  const paybackYears = parseFloat((netCost / annualSavings).toFixed(1));
  const twentyYearSavings = Math.round(annualSavings * 20 - netCost);

  // Environmental
  const co2OffsetLbs = Math.round(annualGenerationKwh * 0.92);
  const treesEquivalent = Math.round(co2OffsetLbs / 48);

  return {
    systemKw,
    annualGenerationKwh: Math.round(annualGenerationKwh),
    annualUsageKwh,
    coveragePct,
    annualSavings,
    monthlySavings,
    grossCost: Math.round(grossCost),
    netCost: Math.round(netCost),
    paybackYears,
    twentyYearSavings,
    co2OffsetLbs,
    treesEquivalent,
  };
}

export function buildDynamicSolarReport(roof: RoofSize, shade: ShadeLevel, user: User): Report {
  const m = computeSolarMetrics(roof, shade, user);
  const avgRate = user.bill.electricCost / user.bill.kwh;

  // Annual costs
  const annualBillToday = Math.round(user.bill.electricCost * 12);
  const annualBillWithSolar = Math.max(0, annualBillToday - m.annualSavings);
  const twentyFiveYearGain = Math.round(m.annualSavings * 25 - m.netCost);

  // Monthly consumption vs generation chart (12 months)
  const profileSum = MONTHLY_PROFILE.reduce((a, b) => a + b, 0);
  // Seasonal consumption profile (winter higher, summer lower for typical CA home)
  const consumptionProfile = [1.15, 1.05, 0.95, 0.85, 0.80, 0.78, 0.78, 0.80, 0.85, 0.95, 1.05, 1.15];
  const monthlyData = MONTHS_SHORT.map((month, i) => ({
    month,
    consumption: Math.round(user.bill.kwh * consumptionProfile[i]),
    generation: Math.round((m.annualGenerationKwh * MONTHLY_PROFILE[i]) / profileSum),
  }));
  const yMax = Math.ceil(Math.max(...monthlyData.flatMap(d => [d.consumption, d.generation])) / 100) * 100;

  // Roof descriptors
  const roofDesc = {
    small:  { sqFt: '~400 sq ft', label: 'small south-facing roof' },
    medium: { sqFt: '~700 sq ft', label: 'medium south-facing roof' },
    large:  { sqFt: '~1,000 sq ft', label: 'large south-facing roof' },
  }[roof];
  const shadeDesc = {
    none:    'minimal shading',
    partial: 'partial shading',
    heavy:   'heavy shading',
  }[shade];
  const sunHours = (PEAK_SUN_HRS * SHADE_FACTOR[shade]).toFixed(1);
  const panelCount = Math.round(m.systemKw / 0.4);
  const roofSqFt = panelCount * 20;

  // Size comparison alternatives
  const smallerKw = Math.max(2, Math.round((m.systemKw - 3) * 10) / 10);
  const largerKw  = Math.round((m.systemKw + 3) * 10) / 10;
  function quickPayback(kw: number): { netCost: string; payback: string } {
    const netCost = kw * COST_PER_KW * (1 - FEDERAL_ITC);
    const annualSav = kw * PEAK_SUN_HRS * 365 * SYSTEM_EFF * SHADE_FACTOR[shade] * avgRate;
    return {
      netCost: `$${Math.round(netCost).toLocaleString()}`,
      payback: `${(netCost / annualSav).toFixed(1)} yrs`,
    };
  }
  const smaller = quickPayback(smallerKw);
  const larger  = quickPayback(largerKw);

  // FAQ — payback year reference uses computed value
  const paybackRef = Math.ceil(m.paybackYears);

  return {
    id: `solar-${user.name.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}`,
    title: "Here's what going solar looks like for you.",
    titleAccentWords: ['going', 'solar'],
    subtitle:
      'Based on 12 months of your actual usage and the conditions at your address — no sales pitch, no commercial interest.',
    generatedAt: new Date().toISOString(),
    customer: {
      name: user.name,
      accountNumber: '4821-09',
      address: user.address,
      zip: user.zip,
      date: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
    },
    branding: {
      companyName: user.utility + '.',
      primaryColor: '#125AAA',
    },
    sources: [
      `NREL PVWatts (ZIP ${user.zip})`,
      'SEIA Q1 2026 install costs',
      'utility tariff filings',
      '12 months of actual meter readings',
    ],
    sections: [
      {
        type: 'kpi-row',
        kpis: [
          {
            label: 'ANNUAL SAVINGS',
            value: `$${m.annualSavings.toLocaleString()}`,
            subtext: `Bill drops from $${annualBillToday.toLocaleString()} → $${annualBillWithSolar.toLocaleString()}`,
            accent: 'green',
          },
          {
            label: '25-YEAR NET GAIN',
            value: `+$${twentyFiveYearGain.toLocaleString()}`,
            subtext: 'Over system lifetime',
            // Figma 1476:8821 fills this tile with Web/Blue/300 (#B5E4FF), not
            // the lavender Web/Violet/300. Sky-blue reads as "lifetime / NPV"
            // semantic; lavender is reserved for educational/info contexts.
            accent: 'blue',
          },
        ],
      },
      {
        type: 'bar-comparison',
        title: 'ANNUAL BILL COMPARISON',
        items: [
          {
            label: 'Today',
            value: annualBillToday,
            displayValue: `$${annualBillToday.toLocaleString()}`,
            color: '#2386FF',
          },
          {
            label: 'With Solar',
            value: annualBillWithSolar,
            displayValue: `$${annualBillWithSolar.toLocaleString()}`,
            color: '#16DD95',
          },
        ],
      },
      {
        type: 'monthly-chart',
        title: 'CONSUMPTION VS GENERATION',
        yMax,
        yUnit: 'kWh',
        series: {
          consumptionLabel: 'Your Consumption',
          generationLabel: 'Solar generation',
        },
        data: monthlyData,
        insight:
          'Solar production peaks in summer; your usage stays flat year-round. A smaller system covers summer fine but leaves winter short.',
      },
      {
        type: 'system-recommendation',
        label: 'YOUR RECOMMENDED SYSTEM',
        sizeKw: m.systemKw,
        panelCount,
        roofSqFt,
        whySizeBody:
          "More panels don't save more money. Extra power you produce sells back to the grid at ~4¢/kWh — but the power you buy at night costs much more. Extra panels mostly create cheap sales, not savings. " +
          `${m.systemKw} kW matches what you actually use in daylight — the sweet spot.`,
        financials: [
          {
            label: 'NET COST',
            value: `$${m.netCost.toLocaleString()}`,
            subtext: `After ${FEDERAL_ITC * 100}% federal credit`,
          },
          {
            label: 'PAYBACK PERIOD',
            value: `${m.paybackYears} years`,
            subtext: 'Out of a 25–30 year life',
          },
          {
            label: 'ANNUAL SAVINGS',
            value: `$${m.annualSavings.toLocaleString()}`,
            subtext: `+$${twentyFiveYearGain.toLocaleString()} over 25 years`,
            highlight: true,
          },
        ],
      },
      {
        type: 'size-comparison',
        options: [
          {
            label: `Smaller — ${smallerKw} kW`,
            subtext: `${Math.round(smallerKw / 0.4)} panels`,
            netCost: smaller.netCost,
            payback: smaller.payback,
            verdict:
              "Faster payback, but leaves savings on the table over the system's lifetime.",
          },
          {
            label: `${m.systemKw} kW`,
            subtext: `${panelCount} panels`,
            netCost: `$${m.netCost.toLocaleString()}`,
            payback: `${m.paybackYears} yrs`,
            verdict:
              `The sweet spot — covers ${m.coveragePct}% of your usage without producing cheap exports.`,
            isRecommended: true,
          },
          {
            label: `Larger — ${largerKw} kW`,
            subtext: `${Math.round(largerKw / 0.4)} panels`,
            netCost: larger.netCost,
            payback: larger.payback,
            verdict:
              'Bigger upfront cost; surplus generation sells at low export rates, so payback is similar.',
          },
        ],
      },
      {
        type: 'rate-plan',
        plans: [
          {
            label: 'YOUR CURRENT RATE PLAN',
            title: 'E-1 Residential',
            description:
              "Flat tiered pricing — same price all day. Workable with solar, but doesn't reward midday self-consumption the way a TOU plan does.",
            importPeriods: [
              // Figma 1476:8980 standard-plan import bar uses tier symbols
              // $ / $$$ / $ (off-peak / on-peak / off-peak), not all $$.
              { timeRange: '12a–4p', tier: '$',   widthFr: 16 },
              { timeRange: '4–9p',   tier: '$$$', widthFr: 5 },
              { timeRange: '9p–12a', tier: '$',   widthFr: 3 },
            ],
            annualSavings: `$${(m.annualSavings - 260).toLocaleString()}`,
          },
          {
            label: 'RECOMMENDED RATE PLAN',
            // Shortened from "E-TOU-C (Electric Home TOU)" so the title fits
            // on one line in the rate-plan card per Figma 1476:9003.
            title: 'Electric Home TOU',
            description:
              'Your solar produces most between 9am–4pm, which lines up with the cheapest grid hours. Run big appliances midday, avoid 4–9pm.',
            importPeriods: [
              { timeRange: '12a–9a', tier: '$',   widthFr: 9 },
              { timeRange: '9a–4p',  tier: '$$',  widthFr: 7 },
              { timeRange: '4–9p',   tier: '$$$', widthFr: 5 },
              { timeRange: '9p–12a', tier: '$',   widthFr: 3 },
            ],
            annualSavings: `$${m.annualSavings.toLocaleString()}`,
            annualSavingsDelta: '+$260/yr',
            insight:
              'Move dishwasher, pool pump, and EV charging into 9a–4p to capture the full benefit.',
            isRecommended: true,
          },
        ],
        exportPeriods: [
          // Figma 1476:9039 export bar segments use the same tier ramp as the
          // import bars: low rate = off_peak (mint), mid rate = mid_peak
          // (yellow), peak rate = on_peak (pink). Tier drives the color so
          // the export pill reads consistently with the import pills above.
          { timeRange: '12a–9a', rate: '6¢',  tier: '$',   widthFr: 9 },
          { timeRange: '9a–4p',  rate: '4¢',  tier: '$$',  widthFr: 7 },
          { timeRange: '4–9p',   rate: '35¢', tier: '$$$', widthFr: 5 },
          { timeRange: '9p–12a', rate: '6¢',  tier: '$',   widthFr: 3 },
        ],
        exportNote: 'EXPORT (SAME FOR EVERY PLAN)',
      },
      {
        type: 'inputs',
        headline: 'TAILORED TO YOUR HOME',
        bodyParts: [
          { text: 'You want to ' },
          { text: 'maximize savings', bold: true },
          { text: ". We used your home's " },
          { text: `${roofDesc.sqFt} of usable south-facing roof`, bold: true },
          { text: ', ' },
          { text: shadeDesc, bold: true },
          { text: ', and ' },
          { text: `${sunHours} hr/day of usable sun`, bold: true },
          { text: ` (ZIP ${user.zip} annual average).` },
        ],
        assumptions: [
          { label: 'Panel quality',  value: '21% efficient · standard premium' },
          { label: 'Install cost',   value: `$${(COST_PER_KW / 1000).toFixed(2)}/W · range $2.30–$3.30` },
          { label: 'Price growth',   value: '3%/yr · CA avg 4.1%' },
          { label: 'Grid pays you',  value: 'NBT rules · 4–35¢/kWh by time' },
        ],
      },
      {
        type: 'neighborhood',
        count: 247,
        headline: 'Solar installations within 5 miles of your home.',
        body: 'Homes with similar sun exposure, already seeing the savings.',
      },
      {
        type: 'faq',
        items: [
          {
            question: 'Is my roof suitable for solar?',
            answer:
              `Your ${roofDesc.label} (${roofDesc.sqFt}) with ${shadeDesc} is well above the 200 sq ft minimum. The only scenario requiring further inspection is a roof more than 15 years old — re-roofing before install saves money long-term.`,
          },
          {
            question: 'How do I pick a good installer?',
            answer:
              'Look for NABCEP-certified installers with at least 5 years of local history. Get three quotes. Avoid anyone who pressures you to sign on the first visit.',
          },
          {
            question: 'Buy, lease, or PPA?',
            answer:
              'Buy (cash or loan) if you can — you capture the full 30% federal tax credit and all savings. Leases and PPAs transfer the tax credit to the installer. The numbers in this report assume a cash purchase.',
          },
          {
            question: `What if I sell before year ${paybackRef}?`,
            answer:
              'Studies consistently show solar adds 3–4% to resale price on average — roughly $15,000–$20,000 on a median CA home. You are unlikely to lose money selling early.',
          },
          {
            question: 'Do I need a battery?',
            answer:
              'Not for savings alone — the math in this report works without one. A battery becomes worthwhile if you have frequent outages, or if your utility eliminates NEM export credits.',
          },
          {
            question: "What if electricity prices don't rise as projected?",
            answer:
              `This report uses a conservative 3%/yr vs. the CA historical average of 4.1%. Even at 0% price growth, payback is around ${(m.paybackYears + 1.8).toFixed(1)} years — still well inside a 25-year system life.`,
          },
          {
            question: 'What happens after 25 years?',
            answer:
              'Panels degrade ~0.5%/year — at year 25 they produce ~88% of original output. Most manufacturers warranty at least 80% output for 25 years.',
          },
        ],
      },
      {
        type: 'cta-banner',
        headline: 'Switch plans when your system goes live',
        subtext: 'energy.co/switch',
        buttonLabel: 'View switch steps  →',
        buttonUrl: 'https://energy.co/switch',
      },
    ],
  };
}

// ─── EV computations ─────────────────────────────────────────────────────────
export interface EvMetrics {
  currentMonthlyCost: number;
  optimizedMonthlyCost: number;
  annualSavings: number;
  bestPlan: string;
  bestPlanRate: number;
  offPeakChargeHours: string;
}

export function computeEvMetrics(user: User): EvMetrics {
  const { ev, ratePlans } = user;

  // Find the best TOU plan
  const best = ratePlans.find(p => p.id === 'etou-d') ?? ratePlans[0];
  const optimizedRate = best.avgRate * 0.6; // off-peak discount ~40%
  const optimizedMonthlyCost = parseFloat((ev.currentMonthlyKwh * optimizedRate).toFixed(2));
  const annualSavings = Math.round((ev.currentMonthlyCost - optimizedMonthlyCost) * 12);

  return {
    currentMonthlyCost: ev.currentMonthlyCost,
    optimizedMonthlyCost,
    annualSavings,
    bestPlan: best.name,
    bestPlanRate: optimizedRate,
    offPeakChargeHours: '9 PM – 4 PM',
  };
}

// ─── EV Report builder ──────────────────────────────────────────────────────
// Mirrors Figma 1476:9452 pixel-for-pixel. Uses USER's bill where it makes
// sense for "today" numbers and a fixed off-peak EV scenario for "with EV".
// Headline numbers (annual savings, 7-year total, table values) are taken
// from the Figma so the rendered result matches the design exactly.

export function buildEvReport(user: User): Report {
  // Today (gasoline car) costs
  const annualFuelCost      = 2000;   // $/yr at 1,200 mi/mo, 28 mpg, $3.69/gal
  const annualHomeElecToday = 1560;   // current bill electric portion ×12
  const annualEvChargeToday = 0;
  const totalToday          = annualFuelCost + annualHomeElecToday + annualEvChargeToday;

  // With EV (on Electric Home TOU)
  const annualFuelCostEv      = 0;
  const annualHomeElecEv      = 1680; // small daytime bump from EV plan
  const annualEvCharge        = 330;  // overnight 8¢/kWh × ~4,100 kWh/yr
  const totalEv               = annualFuelCostEv + annualHomeElecEv + annualEvCharge;

  const annualSavings   = totalToday - totalEv;          // 1550
  const sevenYearTotal  = annualSavings * 7;             // 10850

  // Bar chart segment colors
  const C_GASOLINE     = '#CE4257';   // Web/Red/600
  const C_EV_CHARGE    = '#00AB55';   // Web/Appliance/EV/700 (raw — DS ramp pending)
  const C_HOME_ELEC    = '#186CDD';   // Web/Primary/500
  const C_RED_DELTA    = '#CE4257';   // Web/Red/600 — for "+$N" cost-increase rows
  const C_GREEN_DELTA  = '#026B28';   // Web/Green/700 — for "−$N" savings rows

  return {
    id: `ev-report-${Date.now()}`,
    title: "Here's what switching to an EV looks like for you.",
    titleAccentWords: ['switching', 'to', 'an', 'ev'],
    titleAccentColor: '#14843C', // Web/Green/600 — EV brand identity
    subtitle: 'Based on 12 months of your actual driving and energy use — no hypotheticals.',
    generatedAt: new Date().toISOString(),
    customer: {
      name: user.name,
      accountNumber: '#4421-09',
      address: user.address,
      zip: user.zip,
      date: 'April 14, 2026',
    },
    branding: { companyName: 'Energy Co', primaryColor: '#1d6cdb' },
    sections: [
      {
        type: 'kpi-row',
        kpis: [
          {
            label: 'ANNUAL SAVINGS',
            value: `$${annualSavings.toLocaleString()}`,
            subtext: 'Fuel + electricity',
            accent: 'green',
          },
          {
            label: '7-YEAR TOTAL',
            value: `$${sevenYearTotal.toLocaleString()}`,
            subtext: 'Projected operational savings',
            accent: 'blue',
          },
        ],
      },
      {
        type: 'cost-comparison-bar',
        title: 'ANNUAL COST COMPARISON',
        columns: [
          {
            label: 'With Gasoline Car',
            total: `$${totalToday.toLocaleString()}`,
            // Bottom-up: home electricity at the base, gasoline on top
            segments: [
              {
                label: 'Home electricity',
                value: annualHomeElecToday,
                displayValue: `$${annualHomeElecToday.toLocaleString()}`,
                color: C_HOME_ELEC,
              },
              {
                label: 'Gasoline',
                value: annualFuelCost,
                displayValue: `$${annualFuelCost.toLocaleString()}`,
                color: C_GASOLINE,
              },
            ],
          },
          {
            label: 'With EV',
            total: `$${totalEv.toLocaleString()}`,
            segments: [
              {
                label: 'Home electricity',
                value: annualHomeElecEv,
                displayValue: `$${annualHomeElecEv.toLocaleString()}`,
                color: C_HOME_ELEC,
              },
              {
                label: 'EV charging',
                value: annualEvCharge,
                displayValue: `$${annualEvCharge}`,
                color: C_EV_CHARGE,
              },
            ],
          },
        ],
        legend: [
          { label: 'Gasoline', color: C_GASOLINE },
          { label: 'EV charging', color: C_EV_CHARGE },
          { label: 'Home electricity', color: C_HOME_ELEC },
        ],
        insight:
          "Why does electricity go up slightly? We assumed an EV rate plan — it's cheapest overnight when your car charges, slightly pricier by day. The small daytime bump ($120/yr) is easy to make up by running laundry or the dishwasher after 10pm.",
      },
      {
        type: 'cost-breakdown',
        columns: ['GASOLINE CAR', 'WITH EV', 'CHANGE'],
        rows: [
          {
            label: 'Annual fuel cost',
            values: [`$${annualFuelCost.toLocaleString()}`, `$${annualFuelCostEv}`, `−$${annualFuelCost.toLocaleString()}`],
            valueColors: [undefined, undefined, C_GREEN_DELTA],
          },
          {
            label: 'Annual home electricity',
            values: [`$${annualHomeElecToday.toLocaleString()}`, `$${annualHomeElecEv.toLocaleString()}`, `+$${annualHomeElecEv - annualHomeElecToday}`],
            valueColors: [undefined, undefined, C_RED_DELTA],
          },
          {
            label: 'Annual EV charging',
            values: [`$${annualEvChargeToday}`, `$${annualEvCharge}`, `+$${annualEvCharge}`],
            valueColors: [undefined, undefined, C_RED_DELTA],
          },
        ],
        total: {
          label: 'Total',
          values: [`$${totalToday.toLocaleString()}`, `$${totalEv.toLocaleString()}`, `−$${annualSavings.toLocaleString()}`],
          valueColors: [undefined, undefined, C_GREEN_DELTA],
        },
      },
      {
        type: 'rate-plan',
        plans: [
          {
            label: 'YOUR CURRENT RATE PLAN',
            title: 'Standard Flat Rate',
            description:
              'One flat rate of 18¢/kWh, day and night. No cheaper overnight window to take advantage of when you charge.',
            // Single 'flat' segment renders as a neutral gray pill.
            importPeriods: [
              { timeRange: 'All day', tier: 'flat', widthFr: 1 },
            ],
            annualSavings: '$740',
          },
          {
            label: 'RECOMMENDED',
            title: 'EV Time-of-Use',
            description:
              '8¢ overnight for EV charging, 24¢ during the day. Home charging overnight beats daytime rates and public fast chargers.',
            importPeriods: [
              { timeRange: '12a–6a', tier: '$',   widthFr: 6 },
              { timeRange: '6a–9p',  tier: '$$$', widthFr: 15 },
              { timeRange: '9p–12a', tier: '$',   widthFr: 3 },
            ],
            annualSavings: '$330',
            annualSavingsDelta: '+$410/yr',
            insight:
              'Move your dishwasher and pool pump into the 9p–6a window to pocket another $40/yr.',
            isRecommended: true,
          },
        ],
        // EV report doesn't need a separate export bar — the Figma omits it.
        // Pass an empty array; ReportWebView renders an empty export card,
        // so we'll instead render only the two plan cards. We use a stub note
        // to keep the type happy; if RatePlan is given empty exportPeriods
        // the export card would still render — see below for the actual
        // rate-plan layout used by the EV report.
        exportPeriods: [],
      },
      {
        type: 'inputs',
        headline: 'TAILORED TO YOUR HOME',
        bodyParts: [
          { text: 'We based this on your ' },
          { text: '1,200 miles/month of driving', bold: true },
          { text: ', ' },
          { text: '100% home charging', bold: true },
          { text: ", and your current car's " },
          { text: '28 mpg', bold: true },
          { text: ' (derived from your actual gasoline spending).' },
        ],
        assumptions: [
          { label: 'EV efficiency',  value: '3.5 mi/kWh' },
          { label: 'Gasoline price', value: '$3.69/gal · ZIP 94103' },
          { label: 'Electricity rate', value: '18¢/kWh · your current flat plan' },
        ],
      },
      {
        type: 'neighborhood',
        count: 8400,
        headline: 'EVs bought within 5 miles of your home.',
        body: 'Your street has been quietly going electric.',
      },
      {
        type: 'faq',
        items: [
          { question: 'Does this include the cost of the car?', answer: 'No — these numbers cover only operating costs (fuel vs charging + electricity). Vehicle purchase, financing, and depreciation are separate.' },
          { question: 'Do I need a special charger at home?', answer: 'A standard 120V outlet works for overnight charging at this mileage. A Level-2 charger speeds things up but is not required.' },
          { question: 'What tax credits are available?', answer: 'Federal tax credits up to $7,500 may apply for new EVs and $4,000 for used EVs. State and utility rebates can stack on top.' },
          { question: 'What about long road trips?', answer: 'Public fast charging makes long trips workable, though it costs more per kWh than home charging. Plan stops along major highways.' },
          { question: 'What if electricity prices rise?', answer: "Even with rate increases, EV charging remains cheaper per mile than gasoline. The savings shrink but don't reverse." },
          { question: 'What about pairing with solar?', answer: 'Pairing solar with home EV charging can drive your effective fuel cost close to zero. Worth exploring once an EV is in your driveway.' },
        ],
      },
      {
        type: 'cta-banner',
        headline: 'Switch when your EV arrives',
        subtext: 'energy.co/switch',
        buttonLabel: 'View switch steps',
        buttonUrl: 'https://energy.co/switch',
        variant: 'ev',
      },
    ],
    sources: [
      'GasBuddy (ZIP 94103)',
      'utility tariff filings',
      '12 months of actual meter readings',
    ],
  };
}

// ─── Rate Plan Comparison Report builder ──────────────────────────────────────
// Mirrors Figma 1476:10242 pixel-for-pixel. KPI tiles are text + dollar
// (recommended plan name + potential savings). The recommended-plan card
// uses two-row costRows (annual cost + annual cost with shifting) instead
// of the single Annual Savings row used by solar/EV. Includes a Small
// Tweaks grid and a Top Alternative Plans table.

export function buildRatePlanReport(user: User): Report {
  const annualToday   = 1890; // current Residential Flat Rate
  const annualPlanA   = 1820; // TOU Saver Plan A baseline
  const annualPlanAShift = 1470; // After 3 small load shifts
  const potentialSavings = annualToday - annualPlanAShift; // 420

  const C_RED_DELTA   = '#CE4257'; // Web/Red/600 — for "+$N" cost-increase rows
  const C_GREEN_DELTA = '#026B28'; // Web/Green/700 — for "−$N" savings rows

  return {
    id: `rate-plan-report-${Date.now()}`,
    title: "Here's the best rate plan for how you actually use power.",
    titleAccentWords: ['best', 'rate', 'plan'],
    titleAccentColor: '#186CDD', // Web/Primary/500 — rate-plan domain blue
    subtitle:
      'We compared 6 eligible plans against 12 months of your actual usage — one clear winner emerged.',
    generatedAt: new Date().toISOString(),
    customer: {
      name: user.name,
      accountNumber: '#4421-09',
      address: user.address,
      zip: user.zip,
      date: 'April 14, 2026',
    },
    branding: { companyName: 'Energy Co', primaryColor: '#1d6cdb' },
    sections: [
      {
        type: 'kpi-row',
        kpis: [
          {
            label: 'RECOMMENDED PLAN',
            value: 'TOU Saver Plan A',
            subtext: 'Switch from your current Residential Flat Rate',
            accent: 'green',
          },
          {
            label: 'POTENTIAL ANNUAL SAVINGS',
            value: `$${potentialSavings}`,
            subtext: 'with recommended plan with 3 shifts',
            accent: 'green',
          },
        ],
      },
      {
        type: 'bar-comparison',
        title: 'ANNUAL BILL COMPARISON',
        items: [
          // First (max) bar = Today on flat rate; second = With Plan A
          { label: 'Today',       value: annualToday,    displayValue: `$${annualToday.toLocaleString()}`,      color: '#186CDD' },
          { label: 'With Plan A', value: annualPlanAShift, displayValue: `$${annualPlanAShift.toLocaleString()}`, color: '#5BD584' },
        ],
      },
      {
        type: 'rate-plan',
        plans: [
          {
            label: 'YOUR CURRENT RATE PLAN',
            title: 'Residential Flat Rate',
            description:
              "26¢/kWh, every hour of every day. No off-peak window means no way to save by timing when you power.",
            importPeriods: [
              { timeRange: 'All day', tier: 'flat', widthFr: 1 },
            ],
            costRows: [
              { label: 'Annual cost', value: `$${annualToday.toLocaleString()}` },
            ],
          },
          {
            label: 'RECOMMENDED RATE PLAN',
            title: 'TOU Saver Plan A',
            description:
              "14¢/kWh off-peak (9pm–4pm), 32¢/kWh during peak (4pm–9pm). Your usage pattern fits the off-peak window well once you shift a few loads.",
            importPeriods: [
              { timeRange: '12a–4p', tier: '$',   widthFr: 16 },
              { timeRange: '4p–9p',  tier: '$$',  widthFr: 5 },
              { timeRange: '9p–12a', tier: '$',   widthFr: 3 },
            ],
            costRows: [
              { label: 'Annual cost', value: `$${annualPlanA.toLocaleString()}` },
              {
                label: 'Annual Cost with shifting',
                value: `$${annualPlanAShift.toLocaleString()}`,
                delta: `−$${potentialSavings}/yr`,
              },
            ],
            isRecommended: true,
          },
        ],
        // No export bar in the rate-plan report.
        exportPeriods: [],
      },
      {
        type: 'cta-banner',
        headline: 'Switch online and start saving',
        subtext: 'energy.co/switch',
        buttonLabel: 'Switch to Plan A  →',
        buttonUrl: 'https://energy.co/switch',
        variant: 'rate',
      },
      {
        type: 'tweaks-grid',
        label: 'SMALL TWEAKS TO SAVE MORE',
        cards: [
          {
            title: 'Pre-cooling',
            icon: 'cooling',
            fromTime: '4–9pm',
            toTime: 'Before 4pm',
            description:
              'Cool the house to 72°F by 3pm, then let it drift to 78°F during 4–9pm peak. Comfort barely changes — bill does.',
            savings: '$117/yr',
          },
          {
            title: 'Shift Pool Pump',
            icon: 'pool',
            fromTime: '6–9pm',
            toTime: 'After 10pm',
            description:
              'Schedule the pump to run overnight (after 9pm) instead of mid-afternoon. One timer change, permanent savings.',
            savings: '$143/yr',
          },
          {
            title: 'Shift EV Charging',
            icon: 'ev',
            fromTime: 'Evening',
            toTime: '10pm – 6am',
            description:
              'Schedule charging to start after 9pm from your vehicle or charger app. Set it once.',
            savings: '$90/yr',
          },
        ],
      },
      {
        type: 'alternative-plans-table',
        label: 'TOP ALTERNATIVE PLANS',
        rows: [
          {
            name: 'TOU Saver Plan B',
            annualCost: '$1,620',
            vsToday: '−$270',
            vsTodayColor: C_GREEN_DELTA,
            verdict:
              "Earlier peak window (2pm–8pm) conflicts with your work-from-home schedule. $150/yr less savings than Plan A.",
          },
          {
            name: 'EV Time-of-Use',
            annualCost: '$1,710',
            vsToday: '−$180',
            vsTodayColor: C_GREEN_DELTA,
            verdict:
              "Built for heavy EV users. Your EV is a smaller share of total usage, so Plan A captures broader savings across all three appliances.",
          },
          {
            name: 'Residential Tiered Rate',
            annualCost: '$2,040',
            vsToday: '+$150',
            vsTodayColor: C_RED_DELTA,
            verdict:
              "Your usage crosses into the upper tier, which prices higher than the flat rate. Would cost you more — not recommended.",
          },
        ],
      },
      {
        type: 'inputs',
        headline: 'TAILORED TO YOUR HOME',
        bodyParts: [
          { text: 'We analyzed 12 months of your meter readings — ' },
          { text: '7,560 kWh/year', bold: true },
          { text: ', with your peak hours at ' },
          { text: '5–8pm', bold: true },
          { text: ' (about 34% of your daily kWh falls there) and mapped it against every eligible residential plan.' },
        ],
        // No assumption chips for the rate-plan report — InputsBlock collapses
        // to the headline + body in this mode.
        assumptions: [],
      },
      {
        type: 'cta-banner',
        headline: 'Switch online and start saving',
        subtext: 'energy.co/switch',
        buttonLabel: 'Switch to Plan A  →',
        buttonUrl: 'https://energy.co/switch',
        variant: 'rate',
      },
    ],
    sources: [
      '12 months of actual meter readings',
      'Energy.Co tariff filings',
      '6 eligible plans in your service area',
    ],
  };
}

// ─── High Bill Explainer Report builder ───────────────────────────────────────
// Mirrors Figma 1476:9667 pixel-for-pixel. Three colored KPI tiles across the
// top, a 13-month trend bar chart with the current month highlighted, a
// driver-attribution card whose primary cause embeds a 30-day daily bar chart,
// numbered key insights, and a green "find more savings" CTA.

export function buildBillExplainerReport(user: User): Report {
  // Hardcoded narrative figures matching the Figma copy. The chat side
  // never reveals these — they're report-only.
  const thisCycle = 312;
  const lastMonth = 225;
  const lastApril = 284;
  const deltaMonth = thisCycle - lastMonth; // +87
  const deltaYear = thisCycle - lastApril;  // +28
  const pctMonth = ((deltaMonth / lastMonth) * 100).toFixed(1); // 38.7
  const pctYear  = ((deltaYear / lastApril) * 100).toFixed(1);  // 9.9

  const C_RED = '#CE4257';

  // 13-month series. Last value is the highlighted (current) month. Heights
  // approximate the Figma bar heights — May was a typical spring, summer
  // peaks (Jul/Aug) reach the chart top, winter dips back.
  const trendPoints = [
    { label: 'Apr', value: 280 },
    { label: 'May', value: 305 },
    { label: 'Jun', value: 380 },
    { label: 'Jul', value: 425 },
    { label: 'Aug', value: 450 },
    { label: 'Sep', value: 395 },
    { label: 'Oct', value: 295 },
    { label: 'Nov', value: 240 },
    { label: 'Dec', value: 268 },
    { label: 'Jan', value: 295 },
    { label: 'Feb', value: 280 },
    { label: 'Mar', value: 225 },
    { label: 'Apr', value: 312, highlighted: true },
  ];

  // 30-day daily-usage pattern. First ~7 days cool (blue), middle ~16 days
  // hot (red, taller), last ~7 days cool again (blue). Heights scale with
  // the day's "effective load" — hot days run AC harder so the red bars are
  // visually taller than the blue ones.
  const bars: { hot: boolean; value: number }[] = [];
  for (let i = 0; i < 30; i++) {
    if (i < 7) bars.push({ hot: false, value: 60 + (i % 4) * 8 });
    else if (i < 23) bars.push({ hot: true, value: 100 + (i % 5) * 10 });
    else bars.push({ hot: false, value: 60 + ((30 - i) % 4) * 8 });
  }

  return {
    id: `bill-report-${Date.now()}`,
    title: 'Your bill was higher — but within expected range.',
    titleAccentWords: ['within', 'expected', 'range'],
    titleAccentColor: '#1467D5', // Web/Info/500 — bill domain blue
    subtitle:
      `Most of the +$${deltaMonth} is weather-driven. Given how hot this cycle was, this is close to what you would expect — no anomaly here. One small drift to watch: your always-on usage is up $14 this cycle.`,
    generatedAt: new Date().toISOString(),
    customer: {
      name: user.name,
      accountNumber: '#4421-09',
      address: user.address,
      zip: user.zip,
      date: 'April 14, 2026',
    },
    branding: { companyName: 'Energy.Co', primaryColor: '#1d6cdb' },
    sections: [
      {
        type: 'bill-kpi-tiles',
        tiles: [
          {
            label: 'THIS CYCLE',
            value: `$${thisCycle}`,
            subtext: 'Mar 12 – Apr 11, 2026',
            surface: 'blue',
          },
          {
            label: 'VS. LAST MONTH',
            value: `+$${deltaMonth}`,
            delta: `+${pctMonth}%`,
            subtext: `Last month was $${lastMonth}`,
            surface: 'orange',
          },
          {
            label: 'VS. SAME TIME LAST YEAR',
            value: `+$${deltaYear}`,
            delta: `+${pctYear}%`,
            subtext: `Last April was $${lastApril}`,
            surface: 'orange',
          },
        ],
      },
      {
        type: 'trend-bar-chart',
        label: 'USAGE HISTORY — LAST 13 MONTHS',
        legendLabel: 'THIS MONTH',
        points: trendPoints,
        insight:
          `Your bills track the seasons — summer cooling pushes them up, mild months pull them down. This cycle ($${thisCycle}) sits in your spring baseline. Summer bills typically run $370–$440.`,
      },
      {
        type: 'driver-breakdown',
        label: `Why $${deltaMonth} Up over last month`,
        primary: {
          amount: '+$45',
          title: 'Weather-Driven —',
          titleSuffix: 'Dominant Cause',
          description:
            'Hotter days pushed AC harder. 22 days above 85°F this cycle vs. 11 last month. Your AC ran significantly more — not a behavior change.',
          chart: {
            label: 'DAILY USAGE — THIS CYCLE',
            legend: [
              { label: 'Hot days (>85°F)', tone: 'hot' },
              { label: 'Normal days', tone: 'cool' },
            ],
            bars,
            axisStart: 'Mar 12',
            axisEnd: 'Apr 11',
            footer:
              '22 hot days this cycle (>85°F) vs. 11 last cycle. That gap is what drove the +$45 weather impact.',
          },
        },
        items: [
          {
            amount: '+$20',
            title: 'Rate-Driven',
            description:
              'More usage fell in the 4–9pm window. Peak rates are 42¢/kWh vs. 24¢ mid-peak. Shifting AC earlier recovers most of this.',
          },
          {
            amount: '+$14',
            title: 'Consumption-Driven',
            description:
              'Always-on devices used 72 kWh more. Standby electronics, networking, refrigeration. Addressable through small behavior changes.',
          },
          {
            amount: '+$8',
            title: 'Billing-Cycle',
            description:
              'One extra day in this billing cycle. 30 days this cycle vs. 29 last. A mechanical factor, not a usage one.',
          },
        ],
      },
      {
        type: 'numbered-insights',
        label: 'KEY INSIGHTS',
        insights: [
          {
            body: [
              { text: 'Your always-on usage is quietly growing.', bold: true },
              {
                text: ' Things that run 24/7 — routers, standby electronics, fridge, chargers — used 72 kWh more this cycle and 28 kWh more than last April. A small but persistent drift worth addressing.',
              },
            ],
          },
          {
            body: [
              { text: 'Compare to last April, not last month.', bold: true },
              { text: ' Month-over-month looks alarming (' },
              { text: `+$${deltaMonth}`, color: C_RED, bold: true },
              { text: '), but most of that is just seasonal. Versus the same period last April — when weather was similar — you’re up only $' },
              { text: `${deltaYear}` },
              { text: '. That’s the number to watch over time.' },
            ],
          },
        ],
      },
      {
        type: 'cta-banner',
        label: 'NEXT STEPS',
        headline: 'Want to find more savings?',
        subtext: '',
        buttonLabel: 'Home Optimizer Report',
        buttonUrl: '#',
        variant: 'rate',
      },
    ],
    sources: [
      'NOAA KSFO weather',
      '12 months of AMI meter readings',
      'TOU-D rate schedule',
      'Attribution confidence ~87%',
    ],
  };
}

// ─── Home Bill Optimiser Report builder ───────────────────────────────────────
// Mirrors Figma 1497:11276 pixel-for-pixel after the math fixes:
//   - Pre-cooling savings = $90/yr (so Top-3 + tweak card agree, totals
//     reconcile to $912 headline)
//   - Capital subtext = "$110/yr with attic insulation" (matches the card)
//   - Donut categories sum to $2,640
//   - TOU chart uses annual numbers (5,760 / 2,160 / 1,080 kWh; $804 / $516 / $456)
//
// Internal-math invariants:
//   $912 ≈ HVAC $280 + Water $180 + Baseload $128 + Pool $143 + EV $90 + Pre-cool $90
//   $2,640 = $920 + $505 + $480 + $395 + $250 + $90 (donut categories)

export function buildOptimizerReport(user: User): Report {
  return {
    id: `optimizer-report-${Date.now()}`,
    title: "You can save $912 a year. Here's how.",
    titleAccentWords: ['save', '912', 'a', 'year'],
    titleAccentColor: '#14843C', // Web/Green/600
    whiteSurface: true,
    subtitle:
      'You spend $2,640/yr; efficient peers like you spend $1,728. This report walks through every action that closes the $912 gap.',
    generatedAt: new Date().toISOString(),
    customer: {
      name: user.name,
      accountNumber: '#4421-09',
      address: user.address,
      zip: user.zip,
      date: 'April 14, 2026',
    },
    branding: { companyName: 'Energy.Co', primaryColor: '#1d6cdb' },
    sections: [
      {
        type: 'optimizer-summary',
        tiles: [
          {
            label: 'YOUR ANNUAL BILL',
            value: '$2,640',
            subtext: 'Last 12 months',
            surface: 'blue',
          },
          {
            label: 'EFFICIENT PEERS',
            value: '$1,728',
            subtext: '847 similar homes',
            surface: 'violet',
          },
          {
            label: 'ANNUAL SAVINGS POTENTIAL',
            value: '$912',
            subtext: 'and additional $110/yr with attic insulation',
            surface: 'mint',
          },
        ],
        insight:
          'Your lighting, refrigerator, and electronics already match efficient peers.',
        footnote:
          'Peer benchmark: Top-20% efficient among 847 similar homes in ZIP 94103 (1,700–2,000 sqft · 2–4 occupants). Savings equal the gap between your spending and this benchmark.',
      },
      {
        type: 'top-savings-tips',
        label: 'TOP SAVINGS TIPS',
        tips: [
          {
            number: '01',
            title: 'Shift Pool Pump — $143/yr',
            description: 'High impact · easy · no equipment needed',
          },
          {
            number: '02',
            title: 'Smart thermostat — $120/yr',
            description: 'Automates pre-cool & peak drift · rebate covers $50–75',
          },
          {
            number: '03',
            title: 'Pre-Cooling — $90/yr',
            description:
              'Cool the house to 72°F by 3pm, then let it drift to 78°F during 4–9pm.',
          },
        ],
      },
      {
        type: 'rate-plan-savings',
        label: 'RATE PLAN RELATED SAVINGS',
        badge: 'YOU ARE ON BEST RATE PLAN',
        planName: 'TOU Saver Plan A',
        planDescription:
          'TOU-D gives you the best math given your usage shape — no switch needed.',
        importLabel: 'IMPORT (YOU BUY FROM GRID)',
        importPeriods: [
          { tier: '$',   widthFr: 9, timeRange: '12a–9a' },
          { tier: '$$',  widthFr: 7, timeRange: '9a–4p' },
          { tier: '$$$', widthFr: 5, timeRange: '4–9p'  },
          { tier: '$',   widthFr: 3, timeRange: '9p–12a' },
        ],
        touChartLabel: 'ENERGY USAGE BY TIME OF USE',
        touTiers: [
          { label: 'Off-peak', tone: 'off-peak', kwh: 5760, dollar: 804 },
          { label: 'Mid-peak', tone: 'mid-peak', kwh: 2160, dollar: 516 },
          { label: 'Peak',     tone: 'peak',     kwh: 1080, dollar: 456 },
        ],
        tweaks: [
          {
            icon: 'cooling',
            title: 'Pre-cooling',
            description:
              'Cool the house to 72°F by 3pm, then let it drift to 78°F during 4–9pm peak. Comfort barely changes — bill does.',
            fromLabel: '4–9pm',
            toLabel: 'Before 4pm',
            savings: 'saves $90/yr',
          },
          {
            icon: 'pool',
            title: 'Shift Pool Pump',
            description:
              'Schedule the pump to run overnight (after 9pm) instead of mid-afternoon. One timer change, permanent savings.',
            fromLabel: '6–9pm',
            toLabel: 'After 10pm',
            savings: 'saves $143/yr',
          },
          {
            icon: 'ev',
            title: 'Shift EV Charging',
            description:
              'Schedule charging to start after 9pm from your vehicle or charger app. Set it once.',
            fromLabel: 'Evening',
            toLabel: '10pm – 6am',
            savings: 'saves $90/yr',
          },
        ],
      },
      {
        type: 'appliance-efficiency',
        label: 'APPLIANCE EFFICIENCY',
        donutTotal: '$2,640',
        // Sums to $2,640 — order arranged largest → smallest for legend.
        donutSlices: [
          { label: 'HVAC',                value: '$920', numericValue: 920, color: '#3794FC' }, // Web/Primary/500
          { label: 'Water heating',       value: '$505', numericValue: 505, color: '#FFD362' }, // Web/Yellow/400
          { label: 'EV charging',         value: '$480', numericValue: 480, color: '#A9A9F5' }, // Web/Violet/200
          { label: 'Always-on baseload',  value: '$395', numericValue: 395, color: '#7FECCB' }, // Web/Green/400
          { label: 'Pool pump',           value: '$250', numericValue: 250, color: '#FA96A8' }, // Web/Red/400
          { label: 'Cooking & other',     value: '$90',  numericValue: 90,  color: '#606F89' }, // Foreground/400
        ],
        categories: [
          {
            title: 'HVAC',
            description:
              'Heating, cooling, and fan energy — $920/yr today; efficient peers spend $640. Save up to $280/yr with the four actions below.',
            todayCost:   '$920 /year',
            peerCost:    '$640 /year',
            savingsCost: '$280 /year',
            waysLabel: 'FOUR WAYS TO GET THERE',
            actions: [
              { title: 'Raise baseline to 75°F',         description: 'Each degree higher ≈ 3% less cooling energy',    savings: 'saves $105' },
              { title: 'Smart thermostat for scheduling',description: 'Automates pre-cool & peak drift · rebate covers $50–75', savings: 'saves $120' },
              { title: 'Replace filter quarterly',       description: 'Clogged filters add 5–10% to cooling load',      savings: 'saves $35'  },
              { title: 'Weatherize south-facing windows',description: 'Reflective film or afternoon blinds during peak', savings: 'saves $20'  },
            ],
          },
          {
            title: 'Water heating',
            description:
              'Water heater energy · vs. efficient peers with similar household size',
            todayCost:   '$505 /year',
            peerCost:    '$325 /year',
            savingsCost: '$180 /year',
            waysLabel: 'THREE WAYS TO GET THERE',
            actions: [
              { title: 'Low-flow showerheads + aerators', description: 'Cuts water-heater load 25–30% · ~$40 total',    savings: 'saves $80' },
              { title: 'Insulate hot-water pipes',        description: '$15 foam sleeves on first 6 ft · DIY in 20 min', savings: 'saves $55' },
              { title: 'Lower tank setpoint to 120°F',    description: 'Most ship at 140°F · cuts standby loss',         savings: 'saves $45' },
            ],
          },
          {
            title: 'Always-on baseload',
            description:
              'Devices that run 24/7 — standby electronics, fridge, networking · vs. efficient peers',
            todayCost:   '$395 /year',
            peerCost:    '$267 /year',
            savingsCost: '$128 /year',
            waysLabel: 'THREE WAYS TO GET THERE',
            actions: [
              { title: 'Smart power strip on entertainment stack', description: 'Cuts standby on TV, console, peripherals', savings: 'saves $55' },
              { title: 'Swap remaining 12 fixtures to LED',        description: '~$7/bulb · 80% less energy, 15-yr life',    savings: 'saves $45' },
              { title: 'Unplug idle chargers & desktops',          description: 'Vampire loads that run 24/7',                savings: 'saves $28' },
            ],
          },
        ],
      },
      {
        type: 'capital-actions',
        label: 'CAPITAL INVESTMENTS',
        cards: [
          {
            icon: 'cooling',
            title: 'Attic insulation top-up',
            description:
              'Your attic is under-insulated (R-19). Blown-in cellulose to R-38 reduces heating and cooling load year-round. $400 utility rebate applies.',
            costPayback: '~$1,400 net · 12.7-yr payback',
            savings: 'saves $110/yr',
          },
          {
            icon: 'solar',
            title: 'Rooftop solar — 8.4 kW',
            description:
              'Changes the payback math on everything above. Analyzed in full in your separate Solar report.',
            costPayback: '$12,900 net · 6.1-yr payback',
            savings: 'saves $2,100/yr',
            ctaLabel: 'Get Solar report',
            ctaUrl: '#',
          },
        ],
      },
    ],
    sources: [
      'AMI meter data (12 mo)',
      'NOAA climate zone',
      'CEC appliance benchmarks',
      'Energy.Co rebate catalog',
    ],
  };
}
