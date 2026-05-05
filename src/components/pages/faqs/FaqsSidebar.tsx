'use client';

import { useEffect, useState } from 'react';
import type { FaqGroups } from './FaqsPage';

// FaqsSidebar — meraki's FAQV2Sidebar, reduced to web layout only.
// Categories are collapsible (click chevron or label). When a category is
// open, its subcategories list underneath; clicking a subcategory marks it
// active (primary_200 background, ~rgb(220,235,255)) and collapses other
// categories — matching meraki's handleSubCategoryClick behavior.

type Props = {
  groups: FaqGroups;
  activeCat: string;
  activeSubCat: string;
  onSelect: (cat: string, sub: string) => void;
};

export default function FaqsSidebar({ groups, activeCat, activeSubCat, onSelect }: Props) {
  const [open, setOpen] = useState<Set<string>>(() => new Set([activeCat].filter(Boolean)));

  // Keep the active category open when it changes from outside (e.g. a
  // related-question link in the content area jumps to a different category).
  useEffect(() => {
    if (activeCat && !open.has(activeCat)) {
      setOpen(new Set([activeCat]));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeCat]);

  function toggle(cat: string) {
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(cat)) next.delete(cat);
      else next.add(cat);
      return next;
    });
  }

  return (
    <aside className="w-full md:w-[260px] md:min-w-[220px] md:max-w-[300px] shrink-0">
      <nav>
        {Object.keys(groups).map((cat) => {
          const subs = groups[cat];
          const firstQ = subs[Object.keys(subs)[0]][0];
          const isOpen = open.has(cat);
          return (
            <div key={cat}>
              <button
                type="button"
                onClick={() => toggle(cat)}
                className="m-[5px] flex w-[calc(100%-10px)] items-center justify-between rounded-lg px-3 py-2 text-left text-[16px] font-medium text-[#2E384D] hover:bg-[#f4f6fa]"
              >
                <span>{firstQ.categoryText}</span>
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 20 20"
                  fill="none"
                  aria-hidden="true"
                  className="transition-transform"
                  style={{ transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}
                >
                  <path
                    d="M5 7.5L10 12.5L15 7.5"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
              {isOpen && (
                <div className="ml-5">
                  {Object.keys(subs).map((sub) => {
                    const subText = subs[sub][0].subCategoryText;
                    const active = activeCat === cat && activeSubCat === sub;
                    return (
                      <button
                        key={sub}
                        type="button"
                        onClick={() => {
                          // Match meraki: collapse all other categories on subcat click.
                          setOpen(new Set([cat]));
                          onSelect(cat, sub);
                        }}
                        className={[
                          'm-[5px] block w-[calc(100%-10px)] rounded-lg px-3 py-2 text-left text-[14px]',
                          active
                            ? 'bg-[#dbe7fe] text-[#1d6cdb] font-semibold'
                            : 'text-[#2E384D] hover:bg-[#f4f6fa]',
                        ].join(' ')}
                      >
                        {subText}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>
    </aside>
  );
}
