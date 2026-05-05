'use client';

import { useMemo, useState } from 'react';
import Navbar from '@/components/home/Navbar';
import { RECOMMENDATIONS, CATEGORIES, type Recommendation } from '@/lib/data/recommendations';
import RecoCard from './RecoCard';
import RecoDetailModal from './RecoDetailModal';

// RecommendationsPage — modeled on meraki's RecommendationsPageMain.
// Meraki has three sections (Top5, Programs, Tips). For our prototype we
// flatten that into a single grid, adding category filter chips so the user
// can narrow to e.g. "Quick Wins" or "Programs & Rebates".
//
// Card design comes from meraki's RecoCardDetailed: dashboardIcon + title +
// description, optional lightbulb-insight callout, like button (heart) with
// count, and a CTA button at the bottom that opens a detail modal.

export default function RecommendationsPage() {
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [openReco, setOpenReco] = useState<Recommendation | null>(null);
  // Per-card client-side state: liked + adjusted like count.
  const [likes, setLikes] = useState<Record<string, boolean>>({});

  const filtered = useMemo(() => {
    if (activeCategory === 'all') return RECOMMENDATIONS;
    return RECOMMENDATIONS.filter((r) => r.category === activeCategory);
  }, [activeCategory]);

  // Tally totals for the page header so the "Save up to $XXX/yr" prompt is real.
  const totalSavings = RECOMMENDATIONS.reduce(
    (sum, r) => sum + (r.savingsPerYear || 0),
    0,
  );
  const totalRebates = RECOMMENDATIONS.reduce(
    (sum, r) => sum + (r.rebate || 0),
    0,
  );

  function toggleLike(id: string) {
    setLikes((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  return (
    <div className="min-h-screen w-full bg-[#FBFBFC] font-sans text-[#1e232e]">
      <Navbar />
      <main className="mx-auto max-w-[1200px] px-4 pt-10 pb-16">
        {/* Page header — title + roll-up stats, mirrors meraki's centered header */}
        <div>
          <h1 className="text-[28px] font-bold text-[#2E384D]">My Recommendations</h1>
          <p className="mt-2 max-w-2xl text-[14px] text-[#66758D]">
            Personalized for your home based on your usage, appliances, and ZIP code. If
            you act on every recommendation here, you could save up to{' '}
            <span className="font-semibold text-[#1f9b6a]">
              ${totalSavings.toLocaleString()}/yr
            </span>{' '}
            and claim{' '}
            <span className="font-semibold text-[#1f9b6a]">
              ${totalRebates.toLocaleString()}
            </span>{' '}
            in rebates.
          </p>
        </div>

        {/* Category filter chips */}
        <div className="mt-6 flex flex-wrap gap-2">
          {CATEGORIES.map((c) => {
            const active = activeCategory === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setActiveCategory(c.id)}
                className={[
                  'h-8 rounded-full border px-4 text-[13px] transition-colors',
                  active
                    ? 'border-[#1d6cdb] bg-[#1d6cdb] text-white font-semibold'
                    : 'border-[#cdd5e2] bg-white text-[#2E384D] hover:bg-[#f4f6fa]',
                ].join(' ')}
              >
                {c.label}
              </button>
            );
          })}
        </div>

        {/* Card grid */}
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((reco) => (
            <RecoCard
              key={reco.id}
              reco={reco}
              liked={!!likes[reco.id]}
              onLike={() => toggleLike(reco.id)}
              onOpen={() => setOpenReco(reco)}
            />
          ))}
        </div>

        {filtered.length === 0 && (
          <p className="mt-10 text-center text-[14px] text-[#66758D]">
            No recommendations in this category.
          </p>
        )}
      </main>

      {openReco && (
        <RecoDetailModal
          reco={openReco}
          liked={!!likes[openReco.id]}
          onLike={() => toggleLike(openReco.id)}
          onClose={() => setOpenReco(null)}
        />
      )}
    </div>
  );
}
