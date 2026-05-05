'use client';

import React from 'react';
import { useChatStore } from '@/lib/chat/store';

const tabs = [
  { label: 'Home', active: true },
  { label: 'Energy Insights', active: false },
  { label: 'My Recommendations', active: false },
  { label: 'FAQs', active: false },
];

export default function Navbar() {
  const openModal = useChatStore((s) => s.openModal);
  return (
    <header className="sticky top-0 z-30 w-full bg-white border-b border-[#eaedf6]">
      <div className="mx-auto h-14 w-full max-w-[1440px] px-8 flex items-center justify-between">
        {/* Logo pill */}
        <div className="flex items-center">
          <div className="flex items-center gap-1.5 h-7 px-3 rounded-full bg-[#1d6cdb] text-white">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M13 2L3 14h7l-1 8 11-14h-7l0-6z" fill="#9BFFD0" />
            </svg>
            <span className="text-[12px] font-semibold tracking-wide">Energy Co.</span>
          </div>
        </div>

        {/* Tabs */}
        <nav className="flex items-center gap-10 h-14">
          {tabs.map((t) => (
            <button
              key={t.label}
              type="button"
              className={`relative h-14 text-[13px] font-medium ${
                t.active ? 'text-[#1d6cdb]' : 'text-[#1e232e] hover:text-[#1d6cdb]'
              }`}
            >
              <span className="flex items-center h-14">{t.label}</span>
              {t.active && (
                <span className="absolute bottom-0 left-1/2 -translate-x-1/2 h-[2px] w-[47px] rounded-t bg-[#1d6cdb]" />
              )}
            </button>
          ))}
        </nav>

        {/* Right side */}
        <div className="flex items-center gap-4">
          <button
            id="open-energy-assistant"
            type="button"
            onClick={() => openModal()}
            className="flex items-center gap-2 text-[13px] font-medium text-[#1e232e] hover:text-[#1d6cdb] transition-colors"
          >
            <svg width="18" height="18" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <path d="M11 1L13.5 8.5L21 11L13.5 13.5L11 21L8.5 13.5L1 11L8.5 8.5L11 1Z" fill="#1E232E" />
              <path d="M18 3L19 5.5L21.5 6.5L19 7.5L18 10L17 7.5L14.5 6.5L17 5.5L18 3Z" fill="#1E232E" fillOpacity="0.4" />
            </svg>
            <span>Energy Assistant</span>
          </button>
          <button
            type="button"
            aria-label="Menu"
            className="w-6 h-6 flex flex-col justify-center gap-[4px] text-[#1e232e]"
          >
            <span className="block h-[2px] w-6 bg-current rounded-full" />
            <span className="block h-[2px] w-6 bg-current rounded-full" />
            <span className="block h-[2px] w-6 bg-current rounded-full" />
          </button>
        </div>
      </div>
    </header>
  );
}
