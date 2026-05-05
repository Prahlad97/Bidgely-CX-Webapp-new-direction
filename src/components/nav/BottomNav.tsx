'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import MoreSheet from './MoreSheet';

// BottomNav — mobile-only primary navigation. Replaces the desktop Rail
// at viewports below the `md` breakpoint (768px). Four destinations:
//
//   Home · Insights · Recommendations · More
//
// Energy Assistant is intentionally absent — it lives as a floating action
// button (AssistantFab), reflecting that the assistant is the primary
// *action* in the app, not just one destination among many. Same reasoning
// the desktop pill in <Navbar /> uses a different visual language than the
// rail icons.
//
// "More" opens a bottom sheet containing the rest of the app's surfaces:
// Survey, FAQs, Green Button, Settings, plus chat-related actions
// (Chat History, New Chat).
//
// Sticky at the viewport bottom, 64px tall, full width. body padding-bottom
// is set globally on mobile so page content doesn't sit under the bar.

const Icon = {
  Home: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M3 11.5L12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1v-8.5Z"
        fill="currentColor"
      />
    </svg>
  ),
  Insights: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" fill="none" />
      <path d="M12 12l5-2.5M12 4v8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  ),
  Reco: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M5 7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-6l-4 3.5V15a2 2 0 0 1-2-2V7Z"
        fill="currentColor"
      />
    </svg>
  ),
  More: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="6" cy="12" r="1.8" fill="currentColor" />
      <circle cx="12" cy="12" r="1.8" fill="currentColor" />
      <circle cx="18" cy="12" r="1.8" fill="currentColor" />
    </svg>
  ),
};

type Tab =
  | { kind: 'route'; label: string; icon: React.ReactNode; href: string }
  | { kind: 'more'; label: string; icon: React.ReactNode };

const TABS: Tab[] = [
  { kind: 'route', label: 'Home', icon: Icon.Home, href: '/' },
  { kind: 'route', label: 'Insights', icon: Icon.Insights, href: '/insights' },
  { kind: 'route', label: 'Recommendations', icon: Icon.Reco, href: '/recommendations' },
  { kind: 'more', label: 'More', icon: Icon.More },
];

export default function BottomNav() {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);

  // Hide the bottom nav only on the active chat conversation (/chat) — the
  // chat page uses its full viewport for the conversation and the bar would
  // compete for vertical space. /chat/history is a list page like any
  // other, so it keeps the nav visible to give users a way out.
  if (pathname === '/chat') {
    return null;
  }

  function isActive(tab: Tab): boolean {
    if (tab.kind !== 'route') return false;
    if (tab.href === '/') return pathname === '/';
    return pathname === tab.href || pathname.startsWith(tab.href + '/');
  }

  return (
    <>
      <nav
        aria-label="Primary navigation"
        className="md:hidden fixed left-0 right-0 bottom-0 z-50 h-16 bg-white border-t border-[#eaedf6] flex items-stretch"
      >
        {TABS.map((tab) => {
          const active = isActive(tab);
          const className = [
            'flex flex-1 flex-col items-center justify-center gap-1 transition-colors',
            active ? 'text-[#1d6cdb]' : 'text-[#66758D] hover:text-[#1e232e]',
          ].join(' ');
          const inner = (
            <>
              <span className="flex items-center justify-center">{tab.icon}</span>
              <span className="text-[11px] leading-[14px] font-semibold">{tab.label}</span>
            </>
          );
          if (tab.kind === 'more') {
            return (
              <button
                key={tab.label}
                type="button"
                onClick={() => setMoreOpen(true)}
                aria-label="Open more navigation"
                className={className}
              >
                {inner}
              </button>
            );
          }
          return (
            <Link key={tab.label} href={tab.href} className={className} aria-current={active ? 'page' : undefined}>
              {inner}
            </Link>
          );
        })}
      </nav>

      <MoreSheet open={moreOpen} onClose={() => setMoreOpen(false)} />
    </>
  );
}
