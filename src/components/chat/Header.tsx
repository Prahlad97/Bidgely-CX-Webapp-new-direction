'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import EnergyCoLogo from '@/components/brand/EnergyCoLogo';
import { useChatStore } from '@/lib/chat/store';

// Header — chat-page top bar. Used by both /chat and /chat/history.
//
// The right-side cluster differs by route:
//   • /chat          → close button (✕). On mobile, additionally a pill
//                      containing two icon-buttons: New Chat (✎) and Chat
//                      History (⏱). Mobile /chat hides BottomNav + FAB so
//                      these affordances would otherwise be unreachable
//                      from inside an active conversation. Per Figma
//                      1761:9726 the two icons share a single rounded
//                      container with the same Elevation/01 shadow as the
//                      close button. Desktop /chat skips the pill — the
//                      rail already provides both actions.
//   • /chat/history  → "Energy Assistant" pill (desktop only). Hidden on
//                      mobile where AssistantFab takes that role.
//
// Close means "I'm done with this conversation" — calls router.back() so
// users land back on whatever page they came from. Falls back to "/" on a
// deep link / refresh where there's no history to pop.
//
//   Left  : "Energy Co." logo (links to /)
export default function Header() {
  const router = useRouter();
  const pathname = usePathname();

  const isHistoryPage = pathname === '/chat/history' || pathname.startsWith('/chat/history/');
  const isChatPage = !isHistoryPage; // i.e. /chat (or any future sub-route besides /chat/history)

  function handleClose() {
    if (typeof window !== 'undefined' && window.history.length > 1) {
      router.back();
    } else {
      router.push('/');
    }
  }

  function handleNewChat() {
    // Wipe messages + drop chatMode so the welcome screen renders. We're
    // already on /chat, so no navigation needed — the component re-renders
    // with the cleared state. No confirmation prompt, matching the rail's
    // and More sheet's New Chat behavior.
    useChatStore.setState({ messages: [], chatMode: false });
  }

  return (
    <header
      id="header"
      className="relative flex items-center justify-between h-14 px-6 bg-white border-b border-[#eaedf6] flex-shrink-0 z-10"
    >
      <Link href="/" aria-label="Home" className="flex items-center">
        <EnergyCoLogo />
      </Link>

      <div className="flex items-center gap-2">
        {/* Mobile-only twin-icon pill on /chat — replaces the BottomNav +
            FAB affordances that are intentionally hidden on this route.
            Per Figma 1761:9726: single rounded container, 24px icons, 16px
            gap, 8px padding, Elevation/01 shadow. Order matches Figma:
            new-chat first (left), history second (right). */}
        {isChatPage && (
          <div
            role="group"
            aria-label="Conversation actions"
            className="md:hidden flex items-center gap-4 p-2 rounded-full bg-white shadow-[0_0_1px_rgba(40,41,61,0.08),0_0.5px_2px_rgba(96,97,112,0.16)]"
          >
            <button
              type="button"
              onClick={handleNewChat}
              aria-label="New chat"
              className="w-6 h-6 flex items-center justify-center text-[#262E40]"
            >
              {/* tabler:message-plus — speech bubble with a + sign inside. */}
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v8a2.5 2.5 0 0 1-2.5 2.5H13l-3.6 3.2a.5.5 0 0 1-.83-.37V17H6.5A2.5 2.5 0 0 1 4 14.5v-8Z"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                  fill="none"
                />
                <path
                  d="M9 10.5h6M12 7.5v6"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => router.push('/chat/history')}
              aria-label="Chat history"
              className="w-6 h-6 flex items-center justify-center text-[#262E40]"
            >
              {/* akar-icons:history — clock face with a curved arrow tail. */}
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M12 4a8 8 0 1 1-7.55 10.7M4 8.5V4m0 4.5h4.5"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                />
                <path d="M12 8v4.5l3 1.7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </button>
          </div>
        )}

        {isHistoryPage ? (
          // Same pill as in <Navbar /> on the home/insights/faqs/etc. routes.
          // Hidden on mobile — AssistantFab covers that role.
          <Link
            href="/chat"
            className="hidden md:flex items-center gap-2 h-9 pl-4 pr-6 rounded-full bg-white border border-[#eaedf6] shadow-[0_1px_2px_rgba(16,24,40,0.06),0_1px_3px_rgba(16,24,40,0.04)] text-[14px] leading-[20px] font-normal text-[#66758D] hover:text-[#1e232e] hover:border-[#cdd5e2] transition-colors"
          >
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
              <path d="M11 1L13.5 8.5L21 11L13.5 13.5L11 21L8.5 13.5L1 11L8.5 8.5L11 1Z" fill="currentColor" />
              <path d="M18 3L19 5.5L21.5 6.5L19 7.5L18 10L17 7.5L14.5 6.5L17 5.5L18 3Z" fill="currentColor" fillOpacity="0.4" />
            </svg>
            <span>Energy Assistant</span>
          </Link>
        ) : (
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close Energy Assistant"
            className="w-10 h-10 flex items-center justify-center rounded-full bg-white text-[#262E40] shadow-[0_0_1px_rgba(40,41,61,0.08),0_0.5px_2px_rgba(96,97,112,0.16)] hover:bg-[#f3f5fa] transition-colors"
          >
            <svg width="24" height="24" viewBox="0 0 18 18" fill="none">
              <path d="M3 3l12 12M15 3L3 15" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </button>
        )}
      </div>
    </header>
  );
}
