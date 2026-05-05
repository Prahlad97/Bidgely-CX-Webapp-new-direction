'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

// AssistantFab — mobile-only floating action button for Energy Assistant.
//
// Hierarchy: this app's primary *action* is "ask the assistant," distinct
// from its primary *destinations* (Home, Insights, Recommendations, More).
// The FAB sits above the BottomNav, anchored to the bottom-right of the
// viewport, so it's always one tap away no matter which destination the
// user is currently on.
//
// Hidden on:
//   • desktop (≥ md) — the navbar's pill takes this role
//   • /chat and /chat/* — already in chat context, no need for an entry
//
// Tapping navigates to /chat without touching messages, so the user
// resumes any in-progress conversation. To start a new chat, the user
// goes through the More sheet's "New Chat" item.

export default function AssistantFab() {
  const pathname = usePathname();

  // Hide on the active chat (/chat) — already in chat context, no need
  // for an entry point. /chat/history is a list page; keep the FAB visible
  // there so the user can quickly resume their active chat.
  if (pathname === '/chat') {
    return null;
  }

  return (
    <Link
      href="/chat"
      aria-label="Open Energy Assistant"
      className={[
        // Mobile-only.
        'md:hidden',
        // Anchor: bottom-right, sitting above the 64px BottomNav with a
        // 16px gap, and 16px from the right edge.
        'fixed right-4 bottom-[80px] z-[55]',
        // 56px circle with the navbar pill's white-bg + soft shadow language.
        'w-14 h-14 rounded-full bg-white flex items-center justify-center',
        'shadow-[0_4px_14px_rgba(16,24,40,0.18),0_1px_3px_rgba(16,24,40,0.08)]',
        'border border-[#eaedf6]',
        'transition-transform active:scale-95',
      ].join(' ')}
    >
      {/* Sparkle with the welcome-heading gradient — keeps the assistant's
          visual identity consistent across pill, FAB, and welcome screen. */}
      <svg width="28" height="28" viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="ea-fab-gradient" x1="3" y1="3" x2="29" y2="29" gradientUnits="userSpaceOnUse">
            <stop stopColor="#0F4184" />
            <stop offset="0.25" stopColor="#1E62C1" />
            <stop offset="0.5" stopColor="#94207B" />
            <stop offset="0.75" stopColor="#E4194B" />
            <stop offset="1" stopColor="#F1774A" />
          </linearGradient>
        </defs>
        <path
          d="M16 1.5l3.6 10.9L30.5 16l-10.9 3.6L16 30.5l-3.6-10.9L1.5 16l10.9-3.6L16 1.5Z"
          fill="url(#ea-fab-gradient)"
        />
        <path
          d="M26.2 4.4l1.5 3.6 3.6 1.5-3.6 1.5-1.5 3.6-1.5-3.6-3.6-1.5 3.6-1.5 1.5-3.6Z"
          fill="url(#ea-fab-gradient)"
          fillOpacity="0.6"
        />
      </svg>
    </Link>
  );
}
