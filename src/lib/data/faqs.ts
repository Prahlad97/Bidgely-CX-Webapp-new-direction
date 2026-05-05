// FAQ fixtures — modeled after meraki's FAQV2 payload shape
// (category / subCategory / questionId / para1 / para2 / relatedQuestions).
//
// Three of these questions are taken verbatim from the live Bidgely dev API
// (`GET /v2.0/pdf-report/users/:uuid/user-faqs`) — flagged below as
// "Source: live API". The rest expand on the same "how we know your data
// and what we do with it" theme. Topics intentionally exclude billing,
// payments, AutoPay, security, and rate-plan choice — the Energy Assistant
// doesn't handle those.

export type FaqQuestion = {
  questionId: string;
  category: string;
  categoryText: string;
  subCategory: string;
  subCategoryText: string;
  question: string;
  para1?: string; // HTML allowed
  para2?: string;
  relatedQuestions: string[]; // questionIds
};

export const FAQS: FaqQuestion[] = [
  // ─── My Energy Data ─────────────────────────────────────────────────
  {
    questionId: 'data-source',
    category: 'data',
    categoryText: 'My Energy Data',
    subCategory: 'where-it-comes-from',
    subCategoryText: 'Where the data comes from',
    question: 'Where does my energy data come from?',
    para1:
      'Your usage data comes directly from your utility meter. If you have a <b>smart meter (AMI)</b>, readings are taken every 15 minutes to one hour and uploaded to your utility at least once a day. We then receive a feed of those readings and use them to power everything you see in the app.',
    para2:
      'You don\'t need to install anything in your home — there\'s no extra device, no Wi-Fi link, no app pairing. The same meter that the utility bills you from is what we read.',
    relatedQuestions: ['data-freshness', 'data-smart-meter'],
  },
  {
    questionId: 'data-freshness',
    category: 'data',
    categoryText: 'My Energy Data',
    subCategory: 'where-it-comes-from',
    subCategoryText: 'Where the data comes from',
    question: 'How often is my usage updated, and why is today’s data missing?',
    para1:
      'Smart-meter readings reach us about <b>24 hours behind real time</b>. So if today is Tuesday, the chart will typically show data through Sunday or Monday — today and yesterday fill in once the overnight sync runs.',
    para2:
      'If you have an older mechanical meter, we get one reading per billing cycle. The dashboard fills in plausible daily values between reads using your historical pattern, and they snap to actuals once the next read comes in.',
    relatedQuestions: ['data-source', 'data-accuracy'],
  },
  {
    questionId: 'data-accuracy',
    category: 'data',
    categoryText: 'My Energy Data',
    subCategory: 'accuracy',
    subCategoryText: 'Accuracy',
    question: 'How accurate is the data we show?',
    para1:
      'The total usage we show matches what your utility uses to bill you — we are reading the same meter. Day-to-day numbers settle within about 1% of the final bill once the cycle closes.',
    para2:
      'Where there is more uncertainty is in the appliance breakdown (see <a href="#appliance-breakdown">Appliance Breakdown</a>). That is a model, not a direct read from each appliance, so the per-appliance numbers are estimates with a typical accuracy band of ±10%.',
    relatedQuestions: ['breakdown-how', 'breakdown-accuracy'],
  },
  {
    questionId: 'data-smart-meter',
    category: 'data',
    categoryText: 'My Energy Data',
    subCategory: 'accuracy',
    subCategoryText: 'Accuracy',
    question: 'Do I have a smart meter?',
    para1:
      'Most US households on the major utilities now have smart (AMI) meters. The fastest way to tell: if the chart shows <b>day-by-day or hour-by-hour usage</b>, you have a smart meter. If it only shows monthly totals, you have an older mechanical or AMR meter.',
    para2:
      'Upgrades to AMI are usually free of charge — your utility runs the program. Reach out to them directly if you want to switch.',
    relatedQuestions: ['data-source', 'data-freshness'],
  },

  // ─── Appliance Breakdown ────────────────────────────────────────────
  {
    questionId: 'breakdown-how',
    category: 'breakdown',
    categoryText: 'Appliance Breakdown',
    subCategory: 'how-it-works',
    subCategoryText: 'How it works',
    // Source: live Bidgely dev API — `/v2.0/pdf-report/users/.../user-faqs`
    question: 'How do you break down my energy usage?',
    para1:
      'Appliance itemization is powered by <b>disaggregation</b>, a process that takes the energy usage data from your meter and uses software algorithms to identify the individual appliances that are actually using the energy.',
    para2:
      'No sensors, no smart plugs — the breakdown is inferred from the shape of the meter signal. A heat pump cycling on at 6 AM looks different from a fridge compressor or a clothes dryer, and the model has been trained on millions of homes to tell those signatures apart.',
    relatedQuestions: ['breakdown-categories', 'breakdown-accuracy'],
  },
  {
    questionId: 'breakdown-categories',
    category: 'breakdown',
    categoryText: 'Appliance Breakdown',
    subCategory: 'how-it-works',
    subCategoryText: 'How it works',
    // Source: live Bidgely dev API — `/v2.0/pdf-report/users/.../user-faqs`
    question: 'What do the appliance categories mean?',
    para1:
      '<b>Always On</b> includes any device you keep plugged in all the time, like computers and chargers. For <b>Heating, Cooking, and Laundry and Cleaning</b>, we include any appliance with an electrical component, even if the main energy source is gas.',
    para2:
      '<b>Cooling</b> covers central AC, window units, and heat-pump cooling. <b>Other</b> is the catch-all for everything we couldn\'t confidently assign — typically 5–15% of the total in a well-classified home.',
    relatedQuestions: ['breakdown-how', 'breakdown-fix'],
  },
  {
    questionId: 'breakdown-accuracy',
    category: 'breakdown',
    categoryText: 'Appliance Breakdown',
    subCategory: 'accuracy',
    subCategoryText: 'Accuracy',
    question: 'How accurate is the breakdown?',
    para1:
      'For the big-ticket categories (Cooling, Heating, Always On, Cooking, Laundry), the per-month estimate is typically within <b>±10%</b> of metered ground truth. The model gets more accurate the more data it has — after about three months of smart-meter readings, accuracy stabilizes.',
    para2:
      'Smaller categories with intermittent use (e.g. EV charging on a household without a dedicated circuit) carry a wider margin. We mark anything we can\'t confidently classify as <b>Other</b> rather than guess.',
    relatedQuestions: ['breakdown-how', 'breakdown-fix'],
  },
  {
    questionId: 'breakdown-fix',
    category: 'breakdown',
    categoryText: 'Appliance Breakdown',
    subCategory: 'accuracy',
    subCategoryText: 'Accuracy',
    question: 'My breakdown looks wrong — how do I fix it?',
    para1:
      'The biggest single thing you can do is keep your <a href="/survey">Home Profile</a> up to date — number of occupants, primary heating fuel, AC type, presence of a pool or EV. The model uses the profile as a prior for what to expect; if the profile is wrong, the breakdown will be too.',
    para2:
      'If the breakdown still looks off after the profile is correct, the model will continue learning from your meter signal — give it a billing cycle or two of fresh data. You can always ask the Energy Assistant questions like "Why is my Cooling so high this month?" to dig in.',
    relatedQuestions: ['breakdown-categories', 'breakdown-accuracy'],
  },

  // ─── Insights & Recommendations ─────────────────────────────────────
  {
    questionId: 'insights-recos',
    category: 'insights',
    categoryText: 'Insights & Recommendations',
    subCategory: 'how-recos-work',
    subCategoryText: 'How recommendations work',
    question: 'How are recommendations chosen for me?',
    para1:
      'Recommendations are matched to your home: your appliance breakdown, your <a href="/survey">Home Profile</a>, your local climate, and the rebate programs available in your ZIP code. A heat-pump upgrade is only suggested if you currently use electric resistance or oil heat; pre-cooling tips are only suggested if you have central AC.',
    para2:
      'We rank by estimated annual savings, factoring in both the energy bill impact and any applicable rebates. The top 3 are surfaced on the home page; the full list is at <a href="/recommendations">My Recommendations</a>.',
    relatedQuestions: ['insights-stop-reports', 'data-accuracy'],
  },
  {
    questionId: 'insights-stop-reports',
    category: 'insights',
    categoryText: 'Insights & Recommendations',
    subCategory: 'reports',
    subCategoryText: 'Reports',
    // Source: live Bidgely dev API — `/v2.0/pdf-report/users/.../user-faqs`
    question: 'How do I stop receiving reports?',
    para1:
      'If you would like to receive only email reports or stop receiving reports, please call us at <b>1-234-567-8901</b>.',
    para2:
      'You can also manage report frequency from <a href="/settings">Settings and Preferences</a> — choose monthly, quarterly, or off, separately for the home-energy report and the high-bill alert.',
    relatedQuestions: ['insights-recos'],
  },

  // ─── My Data & Privacy ─────────────────────────────────────────────
  {
    questionId: 'privacy-green-button',
    category: 'privacy',
    categoryText: 'My Data & Privacy',
    subCategory: 'download',
    subCategoryText: 'Download my data',
    question: 'What is Green Button data?',
    para1:
      'Green Button is a national standard for utility customers to download their own energy usage data in a portable, machine-readable format (XML or CSV). You own this data and can share it with third parties — energy advisors, solar installers, smart-home apps — to get better insights or quotes.',
    para2:
      'Visit <a href="/green-button">Green Button - Download my data</a> to export. You can pick a date range from 13 months back up to your most recent meter read.',
    relatedQuestions: ['privacy-third-party'],
  },
  {
    questionId: 'privacy-third-party',
    category: 'privacy',
    categoryText: 'My Data & Privacy',
    subCategory: 'download',
    subCategoryText: 'Download my data',
    question: 'Who can see my usage data?',
    para1:
      'Only you, your utility (for billing and grid operations), and any third party you explicitly authorize. We never sell or share usage data without your consent.',
    para2:
      'You can review and revoke any third-party connections from <a href="/settings">Settings and Preferences</a>.',
    relatedQuestions: ['privacy-green-button'],
  },
];
