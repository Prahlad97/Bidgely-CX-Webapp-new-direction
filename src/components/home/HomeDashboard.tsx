import React from 'react';
import Navbar from './Navbar';
import HomeAssistantWidget from './HomeAssistantWidget';
import QuickAccessTiles from './QuickAccessTiles';
import ProjectedBill from './ProjectedBill';
import LastMonthOverview from './LastMonthOverview';
import InsightsTrends from './InsightsTrends';
import Promotions from './Promotions';
import CarbonFootprint from './CarbonFootprint';
import Footer from './Footer';

export default function HomeDashboard() {
  return (
    <div className="min-h-screen w-full bg-[#FBFBFC] font-sans text-[#1e232e]">
      <Navbar />
      {/* Horizontal padding scales: 16px on mobile, 32px tablet, 64px small
          desktop, 160px wide desktop (matches Figma 1440 layout). Vertical
          gap shrinks on mobile so sections don't feel disjointed. */}
      <main className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-16 xl:px-[160px] pt-6 md:pt-10 pb-16 flex flex-col gap-10 md:gap-[60px]">
        <div className="flex flex-col gap-6">
          <HomeAssistantWidget />
          <QuickAccessTiles />
        </div>
        <ProjectedBill />
        <LastMonthOverview />
        <InsightsTrends />
        <Promotions />
        <CarbonFootprint />
      </main>
      <Footer />
    </div>
  );
}
