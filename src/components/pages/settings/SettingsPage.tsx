'use client';

import { useState } from 'react';
import Navbar from '@/components/home/Navbar';
import ContactInfoTab from './ContactInfoTab';
import AlertTypeTab from './AlertTypeTab';
import SettingsTab from './SettingsTab';

// SettingsPage — replicates meraki's PreferencesContent layout:
//   • centered title + address line
//   • two-column body: vertical tab list on the left, content on the right
//   • three tabs (matching meraki PREFERENCE_TABS): Contact Info, Alert Type, Settings
// We don't reproduce the SDK / accessibility / save-pending logic — this is a
// prototype, so each tab persists locally to React state and surfaces a
// "Saved" toast for a moment after Save Changes is clicked.

type TabId = 'contact' | 'alerts' | 'settings';

const TABS: { id: TabId; label: string; icon: React.ReactNode }[] = [
  {
    id: 'contact',
    label: 'Contact Info',
    icon: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <circle cx="10" cy="6.5" r="3" stroke="currentColor" strokeWidth="1.4" fill="none" />
        <path
          d="M3.5 16.5c.7-3.1 3.4-5 6.5-5s5.8 1.9 6.5 5"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          fill="none"
        />
      </svg>
    ),
  },
  {
    id: 'alerts',
    label: 'Alert Type',
    icon: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <path
          d="M10 3a4 4 0 0 0-4 4v3.2L4.5 13h11L14 10.2V7a4 4 0 0 0-4-4Z"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinejoin="round"
          fill="none"
        />
        <path d="M8 15.5a2 2 0 0 0 4 0" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <circle cx="10" cy="10" r="2.2" stroke="currentColor" strokeWidth="1.4" fill="none" />
        <path
          d="M10 2v2.4M10 15.6V18M18 10h-2.4M4.4 10H2M15.66 4.34l-1.7 1.7M6.04 13.96l-1.7 1.7M15.66 15.66l-1.7-1.7M6.04 6.04l-1.7-1.7"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
];

const SERVICE_ADDRESS = '9 Argyle Rd, Plainview, NY 11803';

export default function SettingsPage() {
  const [active, setActive] = useState<TabId>('contact');

  return (
    <div className="min-h-screen w-full bg-[#FBFBFC] font-sans text-[#1e232e]">
      <Navbar />
      <main className="mx-auto max-w-[1080px] px-4 pt-10 pb-16">
        {/* Title block — matches meraki's centered "header-title" + address */}
        <div className="text-center">
          <h1 className="text-[24px] font-bold text-[#2E384D]">Settings &amp; Preferences</h1>
          <p className="mt-2 text-[14px] text-[#66758D]">{SERVICE_ADDRESS}</p>
        </div>

        {/* Body — left tabs + right content */}
        <div className="mt-8 flex flex-col gap-6 md:flex-row">
          {/* Left tabs */}
          <nav className="flex shrink-0 flex-row gap-2 md:w-[260px] md:flex-col">
            {TABS.map((tab) => {
              const isActive = active === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActive(tab.id)}
                  className={[
                    'flex h-14 flex-1 items-center gap-3 rounded-md border px-4 text-[16px] transition-colors',
                    isActive
                      ? 'border-[#1d6cdb] bg-white text-[#1d6cdb] font-semibold'
                      : 'border-[#cdd5e2] bg-white text-[#2E384D] hover:bg-[#f4f6fa]',
                  ].join(' ')}
                >
                  <span className={isActive ? 'text-[#1d6cdb]' : 'text-[#66758D]'}>{tab.icon}</span>
                  <span className="hidden md:inline">{tab.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right content */}
          <section className="flex-1 min-w-0">
            <div className="rounded-md bg-white p-6 md:p-8 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
              {active === 'contact' && <ContactInfoTab />}
              {active === 'alerts' && <AlertTypeTab />}
              {active === 'settings' && <SettingsTab />}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
