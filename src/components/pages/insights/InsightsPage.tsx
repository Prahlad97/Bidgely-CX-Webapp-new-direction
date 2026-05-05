'use client';

import { useState } from 'react';
import Navbar from '@/components/home/Navbar';
import UsageView from './UsageView';
import MonthlySummaryView from './MonthlySummaryView';
import SimilarHomesView from './SimilarHomesView';
import BillAnalysisView from './BillAnalysisView';

// InsightsPage — meraki's InsightsPageMain has 6 sub-tabs (Usage, Activity
// Map, Monthly Summary, Similar Homes, Bill Analysis, Rate Plans). For our
// prototype we keep the four tabs that read clearly without live meter data:
// Usage (12-month bar chart), Monthly Summary (appliance donut), Similar
// Homes (peer comparison), Bill Analysis (cycle-over-cycle drivers).
//
// Layout matches meraki's "secondary navbar" pattern: a horizontal tab strip
// with an active underline indicator, content area below.

type TabId = 'usage' | 'monthly' | 'similar' | 'bill';

const TABS: { id: TabId; label: string }[] = [
  { id: 'usage', label: 'Usage' },
  { id: 'monthly', label: 'Monthly Summary' },
  { id: 'similar', label: 'Similar Homes' },
  { id: 'bill', label: 'Bill Analysis' },
];

export default function InsightsPage() {
  const [active, setActive] = useState<TabId>('usage');

  return (
    <div className="min-h-screen w-full bg-[#FBFBFC] font-sans text-[#1e232e]">
      <Navbar />
      <main className="mx-auto max-w-[1200px] px-4 pt-8 pb-16">
        <h1 className="text-[28px] font-bold text-[#2E384D]">Energy Insights</h1>

        {/* Secondary navbar — meraki's SecondaryNavbar pattern */}
        <nav
          role="tablist"
          aria-label="Insights sections"
          className="mt-4 flex gap-1 overflow-x-auto border-b border-[#eaedf6]"
        >
          {TABS.map((tab) => {
            const isActive = active === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                aria-selected={isActive}
                type="button"
                onClick={() => setActive(tab.id)}
                className={[
                  'relative h-11 whitespace-nowrap px-4 text-[14px] transition-colors',
                  isActive
                    ? 'font-semibold text-[#1d6cdb]'
                    : 'text-[#66758D] hover:text-[#2E384D]',
                ].join(' ')}
              >
                {tab.label}
                {isActive && (
                  <span className="absolute bottom-0 left-2 right-2 h-[3px] rounded-full bg-[#1d6cdb]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Tab content */}
        <div className="mt-6">
          {active === 'usage' && <UsageView />}
          {active === 'monthly' && <MonthlySummaryView />}
          {active === 'similar' && <SimilarHomesView />}
          {active === 'bill' && <BillAnalysisView />}
        </div>
      </main>
    </div>
  );
}
