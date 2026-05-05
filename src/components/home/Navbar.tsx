'use client';

import React from 'react';
import Link from 'next/link';
import EnergyCoLogo from '@/components/brand/EnergyCoLogo';

// Navbar — home page top bar.
//
// Hamburger lives in the persistent left rail (<Rail />). The right-side
// "Energy Assistant" pill is kept (vestigial — it duplicates the rail's
// Energy Assistant icon) per product hunch; it now navigates to /chat
// instead of opening a modal.
export default function Navbar() {
  return (
    <header className="sticky top-0 z-30 w-full bg-[#FBFBFC]/70 backdrop-blur-md backdrop-saturate-150">
      <div className="mx-auto h-14 w-full max-w-[1440px] px-6 flex items-center justify-between">
        {/* Left — Energy Co. logo (Figma 1739:22554, hamburger removed). */}
        <Link href="/" aria-label="Home" className="flex items-center">
          <EnergyCoLogo />
        </Link>

        {/* Right pill — navigates to /chat (Figma 1739:22559 — slight shadow).
            Hidden on mobile (< md) where AssistantFab takes over. */}
        <Link
          id="open-energy-assistant"
          href="/chat"
          className="hidden md:flex items-center gap-2 h-9 pl-4 pr-6 rounded-full bg-white border border-[#eaedf6] shadow-[0_1px_2px_rgba(16,24,40,0.06),0_1px_3px_rgba(16,24,40,0.04)] text-[14px] leading-[20px] font-normal text-[#66758D] hover:text-[#1e232e] hover:border-[#cdd5e2] transition-colors"
        >
          <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
            <path d="M11 1L13.5 8.5L21 11L13.5 13.5L11 21L8.5 13.5L1 11L8.5 8.5L11 1Z" fill="currentColor" />
            <path d="M18 3L19 5.5L21.5 6.5L19 7.5L18 10L17 7.5L14.5 6.5L17 5.5L18 3Z" fill="currentColor" fillOpacity="0.4" />
          </svg>
          <span>Energy Assistant</span>
        </Link>
      </div>
    </header>
  );
}
