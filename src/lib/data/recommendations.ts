// Recommendation fixtures — modeled after meraki's `recommendationsMetaData`
// shape (recommendationId / title / description / dashboardIcon / link /
// callToAction / recommendationDetailsExist) plus the per-item statistics
// (countLike) and feedback (response: LIKE/UNLIKE) it tracks.
//
// Content is realistic for an average US single-family home (~29 kWh/day,
// central AC + gas furnace, electric water heater, 2 occupants). Savings
// are in USD/year and rebate amounts mirror common utility programs.

export type RecoCategory =
  | 'quick-wins'
  | 'smart-home'
  | 'big-ticket'
  | 'programs';

export type Recommendation = {
  id: string;
  category: RecoCategory;
  categoryLabel: string;
  icon: string; // emoji as a stand-in for meraki's PNG dashboardIcon
  title: string;
  description: string;
  insight?: string; // shows in a lightbulb callout — meraki.recommendationInsight
  savingsPerYear?: number; // USD/year
  rebate?: number; // USD one-time, if any
  effort: 'low' | 'medium' | 'high';
  timeEstimate: string; // human-readable
  steps: string[]; // bullet list shown in the detail view
  callToAction: string;
  countLike: number;
};

export const RECOMMENDATIONS: Recommendation[] = [
  // ─── Quick Wins (no/low cost, < 30 min) ─────────────────────────────
  {
    id: 'led-swap',
    category: 'quick-wins',
    categoryLabel: 'Quick Wins',
    icon: '💡',
    title: 'Swap your remaining bulbs to LED',
    description:
      'Most homes still have 5–10 incandescent or CFL bulbs in fixtures that get long use. LEDs use ~80% less energy and last 10–15 years.',
    insight:
      'Based on your home profile, we estimate you have about 8 non-LED bulbs left.',
    savingsPerYear: 75,
    effort: 'low',
    timeEstimate: '15 minutes',
    steps: [
      'Check the wattage on each bulb in your most-used fixtures (kitchen, living room, hallway).',
      'Replace anything labeled 40W / 60W / 100W with an LED of equivalent brightness (look for the lumen rating).',
      'Recycle old bulbs at any home improvement store.',
    ],
    callToAction: 'Find LED options',
    countLike: 142,
  },
  {
    id: 'thermostat-2deg',
    category: 'quick-wins',
    categoryLabel: 'Quick Wins',
    icon: '🌡️',
    title: 'Adjust your thermostat by 2°F',
    description:
      'Setting the thermostat 2°F warmer in summer (and 2°F cooler in winter) is one of the highest-ROI changes you can make. The comfort difference is usually unnoticeable after a day or two.',
    insight:
      'Your average summer setpoint of 72°F is 3°F lower than the typical home in your ZIP.',
    savingsPerYear: 120,
    effort: 'low',
    timeEstimate: '2 minutes',
    steps: [
      'Set your thermostat to 78°F when you\'re home and awake during summer; 68°F in winter.',
      'When you\'re asleep or away, push it 7–10°F further (warmer in summer, cooler in winter).',
      'A programmable or smart thermostat will do this automatically — see "Get a smart thermostat" below.',
    ],
    callToAction: 'Adjust now',
    countLike: 218,
  },
  {
    id: 'smart-strip',
    category: 'quick-wins',
    categoryLabel: 'Quick Wins',
    icon: '🔌',
    title: 'Use a smart power strip for your TV setup',
    description:
      'TVs, game consoles, and streaming boxes all draw power even when "off." A smart power strip cuts that phantom load completely when nothing is in use.',
    savingsPerYear: 55,
    effort: 'low',
    timeEstimate: '10 minutes',
    steps: [
      'Pick up a Tier-2 smart power strip ($25–35).',
      'Plug your TV into the "control" outlet. Plug peripherals (game console, soundbar, streaming box) into the "switched" outlets.',
      'When you turn off the TV, the strip cuts power to everything else.',
    ],
    callToAction: 'Shop strips',
    countLike: 71,
  },
  {
    id: 'water-heater-temp',
    category: 'quick-wins',
    categoryLabel: 'Quick Wins',
    icon: '🚿',
    title: 'Lower your water heater to 120°F',
    description:
      'Most water heaters ship set to 140°F. 120°F is plenty hot for showers and dishes, and reduces standby losses by roughly 7–11%.',
    savingsPerYear: 45,
    effort: 'low',
    timeEstimate: '5 minutes',
    steps: [
      'Find the temperature dial on the side or top of your water heater.',
      'Turn it down to 120°F (most dials are marked, or it\'s the "Normal" or "A" setting).',
      'Wait a day to confirm shower temperature is comfortable.',
    ],
    callToAction: 'How-to guide',
    countLike: 38,
  },

  // ─── Smart Home ─────────────────────────────────────────────────────
  {
    id: 'smart-thermostat',
    category: 'smart-home',
    categoryLabel: 'Smart Home',
    icon: '🏠',
    title: 'Install a smart thermostat',
    description:
      'A smart thermostat learns your schedule and pre-cools or pre-heats efficiently. Many utilities offer instant rebates of $50–100.',
    insight: 'Your utility offers a $75 instant rebate on Energy Star smart thermostats.',
    savingsPerYear: 180,
    rebate: 75,
    effort: 'medium',
    timeEstimate: '30 minutes',
    steps: [
      'Confirm your HVAC is compatible (most C-wire-based systems are; check the brand\'s site).',
      'Pick up an Energy Star certified model — Nest, Ecobee, and Honeywell all qualify.',
      'Install per the included guide, or schedule a free professional install through your utility.',
      'Submit the rebate form within 60 days of purchase.',
    ],
    callToAction: 'See models',
    countLike: 304,
  },
  {
    id: 'precool-schedule',
    category: 'smart-home',
    categoryLabel: 'Smart Home',
    icon: '❄️',
    title: 'Pre-cool before peak hours',
    description:
      'If you\'re on a Time-of-Use rate, run your AC harder before 4 PM and ease back during peak. The house stays cool, the bill drops.',
    insight:
      'Your peak-hour usage is 28% of total — pre-cooling could shift about 35% of that out of peak.',
    savingsPerYear: 90,
    effort: 'low',
    timeEstimate: '5 minutes (with smart thermostat)',
    steps: [
      'In your smart thermostat app, create a schedule that drops the setpoint to 70°F from 2–4 PM.',
      'Raise the setpoint to 78°F from 4–9 PM (peak).',
      'Drop it back to 72°F overnight.',
    ],
    callToAction: 'Set schedule',
    countLike: 92,
  },
  {
    id: 'cold-wash',
    category: 'smart-home',
    categoryLabel: 'Smart Home',
    icon: '👕',
    title: 'Wash clothes in cold water',
    description:
      'About 90% of the energy in a wash cycle goes to heating water. Modern detergents are formulated to clean just as well in cold.',
    savingsPerYear: 60,
    effort: 'low',
    timeEstimate: 'No setup',
    steps: [
      'Switch your default wash cycle to Cold/Cold or Tap/Tap.',
      'Use a detergent labeled for cold-water washing if you notice cleaning issues.',
      'Reserve hot water for heavily soiled items or sanitizing loads.',
    ],
    callToAction: 'Learn more',
    countLike: 67,
  },

  // ─── Big-Ticket Upgrades ────────────────────────────────────────────
  {
    id: 'heat-pump-water',
    category: 'big-ticket',
    categoryLabel: 'Big-Ticket Upgrades',
    icon: '♨️',
    title: 'Upgrade to a heat-pump water heater',
    description:
      'Heat-pump water heaters use 60–70% less energy than electric resistance models. Federal tax credit of $2,000 plus a typical utility rebate of $500–1,000.',
    savingsPerYear: 330,
    rebate: 800,
    effort: 'high',
    timeEstimate: 'Half-day install',
    steps: [
      'Confirm your existing water heater is electric (gas units don\'t qualify for the same rebate).',
      'Get quotes from 2–3 licensed installers.',
      'Schedule install — typical equipment cost $1,400–2,000 before rebates.',
      'Submit federal tax credit (Form 5695) and utility rebate within program windows.',
    ],
    callToAction: 'Get quotes',
    countLike: 188,
  },
  {
    id: 'heat-pump-hvac',
    category: 'big-ticket',
    categoryLabel: 'Big-Ticket Upgrades',
    icon: '🔥',
    title: 'Replace old HVAC with a heat pump',
    description:
      'A modern cold-climate heat pump can replace both your AC and furnace. Federal credit covers up to 30% of the cost (max $2,000).',
    insight:
      'Your central AC is 14 years old. Replacing in the next 2–3 years is likely.',
    savingsPerYear: 520,
    rebate: 2500,
    effort: 'high',
    timeEstimate: '1–2 day install',
    steps: [
      'Schedule a Manual J load calculation with a Building Performance Institute (BPI) contractor.',
      'Get 2–3 quotes specifying cold-climate heat pump models (e.g. Mitsubishi M-Series, Daikin Aurora).',
      'Confirm electrical panel capacity — older 100A panels may need upgrade ($1,500–3,000).',
      'Stack federal 25C tax credit + utility rebate + state incentives.',
    ],
    callToAction: 'Find contractors',
    countLike: 411,
  },
  {
    id: 'attic-insulation',
    category: 'big-ticket',
    categoryLabel: 'Big-Ticket Upgrades',
    icon: '🏚️',
    title: 'Add attic insulation',
    description:
      'Most homes built before 1990 are under-insulated. Bringing the attic up to R-49 (Northeast/Midwest) typically pays back in 4–6 years.',
    savingsPerYear: 240,
    rebate: 400,
    effort: 'medium',
    timeEstimate: 'Half-day with contractor',
    steps: [
      'Check current insulation depth (loose-fill should be ≥14 inches for R-49).',
      'Get a free home energy audit through your utility — they include insulation depth measurements.',
      'Hire a contractor for blown-in cellulose or fiberglass; DIY only if your attic is easily accessible.',
      'Apply for the utility insulation rebate (typically $0.10–0.30 per square foot).',
    ],
    callToAction: 'Schedule audit',
    countLike: 96,
  },

  // ─── Programs & Rebates ─────────────────────────────────────────────
  {
    id: 'free-audit',
    category: 'programs',
    categoryLabel: 'Programs & Rebates',
    icon: '🔍',
    title: 'Free home energy audit',
    description:
      'A trained auditor visits your home, identifies the top 3–5 efficiency opportunities, and seals minor air leaks for free. Takes about 90 minutes.',
    effort: 'low',
    timeEstimate: '90-minute appointment',
    steps: [
      'Schedule online through your utility\'s energy efficiency portal.',
      'The auditor uses a blower door, infrared camera, and combustion safety tests.',
      'You receive a written report with prioritized recommendations and rebate eligibility.',
    ],
    callToAction: 'Schedule free audit',
    countLike: 156,
  },
  {
    id: 'ev-charger-rebate',
    category: 'programs',
    categoryLabel: 'Programs & Rebates',
    icon: '🔋',
    title: 'EV home charger rebate',
    description:
      'If you have or are planning to get an EV, your utility offers a $350 rebate on a Level 2 charger plus discounted off-peak charging rates.',
    rebate: 350,
    effort: 'medium',
    timeEstimate: '4-hour electrician install',
    steps: [
      'Pick a UL-listed Level 2 charger (Wallbox, ChargePoint, Tesla Universal, etc.) — $400–700.',
      'Hire a licensed electrician for the install (typically $500–1,200 if a new circuit is needed).',
      'Submit the receipt + electrician\'s permit to your utility for the rebate.',
      'Enroll in the off-peak EV rate plan (saves another $200–400/yr).',
    ],
    callToAction: 'Apply for rebate',
    countLike: 78,
  },
];

export const CATEGORIES: { id: RecoCategory | 'all'; label: string }[] = [
  { id: 'all', label: 'All Recommendations' },
  { id: 'quick-wins', label: 'Quick Wins' },
  { id: 'smart-home', label: 'Smart Home' },
  { id: 'big-ticket', label: 'Big-Ticket Upgrades' },
  { id: 'programs', label: 'Programs & Rebates' },
];
