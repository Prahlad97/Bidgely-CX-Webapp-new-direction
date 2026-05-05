'use client';

import { useMemo, useState } from 'react';
import Navbar from '@/components/home/Navbar';
import { FAQS, type FaqQuestion } from '@/lib/data/faqs';
import FaqsSidebar from './FaqsSidebar';
import FaqsContent from './FaqsContent';

// FaqsPage — replicates meraki's FAQV2 layout (FAQV2MainContainer →
// Paper → Header + Body[Sidebar | ContentBlock]). Same visual language:
//   • outer "paper" card: max-width 1048px, white, 30px padding, 8px radius
//   • centered title row above the body
//   • left sidebar (220–300px): collapsible categories → subcategory list
//     with the active subcategory highlighted (primary_200 = light blue)
//   • right column: question accordions, 1px border, 8px radius, no shadow
// Data is grouped client-side from the flat FAQS array, mirroring meraki's
// preparefaqs() shape: { [category]: { [subCategory]: FaqQuestion[] } }.

export type FaqGroups = Record<string, Record<string, FaqQuestion[]>>;

function groupFaqs(list: FaqQuestion[]): FaqGroups {
  const groups: FaqGroups = {};
  for (const q of list) {
    if (!groups[q.category]) groups[q.category] = {};
    if (!groups[q.category][q.subCategory]) groups[q.category][q.subCategory] = [];
    groups[q.category][q.subCategory].push(q);
  }
  return groups;
}

export default function FaqsPage() {
  const groups = useMemo(() => groupFaqs(FAQS), []);
  const firstCat = Object.keys(groups)[0];
  const firstSub = firstCat ? Object.keys(groups[firstCat])[0] : '';

  const [activeCat, setActiveCat] = useState<string>(firstCat);
  const [activeSubCat, setActiveSubCat] = useState<string>(firstSub);

  function setActive(cat: string, sub: string) {
    setActiveCat(cat);
    setActiveSubCat(sub);
  }

  return (
    <div className="min-h-screen w-full bg-[#FBFBFC] font-sans text-[#1e232e]">
      <Navbar />
      <main className="max-w-[1048px] mx-auto my-10 px-4">
        <div className="rounded-lg bg-white p-[30px]">
          <h1 className="mb-5 text-center text-[20px] font-semibold text-[#2E384D]">
            FAQs
          </h1>
          <div className="flex flex-col md:flex-row gap-2">
            <FaqsSidebar
              groups={groups}
              activeCat={activeCat}
              activeSubCat={activeSubCat}
              onSelect={setActive}
            />
            <FaqsContent
              groups={groups}
              activeCat={activeCat}
              activeSubCat={activeSubCat}
              onJumpTo={setActive}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
