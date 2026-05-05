'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useChatStore } from '@/lib/chat/store';

// Rail — persistent left navigation. 56px collapsed, 240px expanded.
//
// Two ways to expand:
//   • Hover anywhere on the rail → transient expand (collapses on mouseleave
//     after a short debounce, mirroring the old nav-hover timer).
//   • Click the hamburger at the top → "pin" the rail open. Pinned state
//     ignores mouseleave; click hamburger again to unpin.
//
// Tier 1 items (Home, Energy Assistant, New Chat, Chat History) have visible
// icons in the collapsed state — those are the daily-driver entries. Tier 2
// items (Insights, Recommendations, Survey, FAQs, Green Button, Settings)
// only fade in when the rail is expanded; they would be noise as a stack of
// 6 unfamiliar glyphs in the 56px state.
//
// Sits at z-1100 so it overlays both the page and the chat modal (z-1000).

const COLLAPSE_DELAY_MS = 100;

// ── Icons ─────────────────────────────────────────────────────────────
// All 14×14, currentColor, no fill on outlined glyphs. Mirrors the icon
// vocabulary of the old NavMenu but inlined here so this component owns
// its visuals.
const Icon = {
  Hamburger: (
    <svg width="18" height="14" viewBox="0 0 18 14" fill="none" aria-hidden="true">
      <rect x="0" y="0" width="18" height="2" rx="1" fill="currentColor" />
      <rect x="0" y="6" width="18" height="2" rx="1" fill="currentColor" />
      <rect x="0" y="12" width="18" height="2" rx="1" fill="currentColor" />
    </svg>
  ),
  Home: (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path d="M2 6.5L7 2l5 4.5V12a.5.5 0 0 1-.5.5H8.5V9h-3v3.5H2.5A.5.5 0 0 1 2 12V6.5Z" fill="currentColor" />
    </svg>
  ),
  Sparkle: (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path d="M7 1l1.6 4.4L13 7l-4.4 1.6L7 13l-1.6-4.4L1 7l4.4-1.6L7 1Z" fill="currentColor" />
    </svg>
  ),
  NewChat: (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path d="M2 3.5a1.5 1.5 0 0 1 1.5-1.5H7" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" fill="none" />
      <path d="M2 6v4.5A1.5 1.5 0 0 0 3.5 12h7A1.5 1.5 0 0 0 12 10.5V7" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" fill="none" />
      <path d="M9.5 2.2l2.3 2.3-4.6 4.6H4.9V6.8l4.6-4.6Z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" fill="none" />
    </svg>
  ),
  History: (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path d="M7 2.5a4.5 4.5 0 1 1-4.243 6M2.5 4.5v-2m0 2h2M7 4.5V7l1.75 1" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  ),
  Insights: (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <circle cx="7" cy="7" r="5" stroke="currentColor" strokeWidth="1.2" fill="none" />
      <path d="M7 7l3-1.5M7 2v5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  ),
  Reco: (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path d="M2 4a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H6l-3 2.5V10a2 2 0 0 1-1-2V4Z" fill="currentColor" />
    </svg>
  ),
  Survey: (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <rect x="2.5" y="1.5" width="9" height="11" rx="1" stroke="currentColor" strokeWidth="1.2" fill="none" />
      <path d="M5 5h4M5 7.5h4M5 10h2.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  ),
  FAQ: (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <circle cx="7" cy="7" r="5.5" stroke="currentColor" strokeWidth="1.2" fill="none" />
      <path d="M5.5 5.5a1.5 1.5 0 1 1 2.4 1.2c-.6.4-.9.7-.9 1.3M7 10.2v.05" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" fill="none" />
    </svg>
  ),
  Download: (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path d="M7 1.5v7m0 0L4.5 6M7 8.5L9.5 6M2 11h10" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  ),
  Settings: (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <circle cx="7" cy="7" r="1.6" stroke="currentColor" strokeWidth="1.2" fill="none" />
      <path d="M7 1.5v1.6M7 10.9v1.6M12.5 7h-1.6M3.1 7H1.5M10.9 3.1L9.8 4.2M4.2 9.8L3.1 10.9M10.9 10.9L9.8 9.8M4.2 4.2L3.1 3.1" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  ),
};

type Tier1Item =
  | { kind: 'route'; label: string; icon: React.ReactNode; href: string }
  | { kind: 'assistant'; label: string; icon: React.ReactNode }
  | { kind: 'newChat'; label: string; icon: React.ReactNode }
  | { kind: 'history'; label: string; icon: React.ReactNode };

type Tier2Item = { label: string; icon: React.ReactNode; href: string };

const TIER1_HOME: Tier1Item = { kind: 'route', label: 'Home', icon: Icon.Home, href: '/' };

// Energy Assistant has both a rail icon and a navbar pill on desktop. The
// pill is the elevated CTA (top-right, prominent, discoverable for first-
// time users). The rail icon is the navigational entry — it lights up when
// the user is on /chat, completing the rail's spatial map of the app and
// keeping the assistant cluster (resume / new / history) coherent.
//
// On mobile the rail is hidden; the FAB takes the rail icon's role.
const TIER1_ASSISTANT: Tier1Item[] = [
  { kind: 'assistant', label: 'Energy Assistant', icon: Icon.Sparkle },
  { kind: 'newChat', label: 'New Chat', icon: Icon.NewChat },
  { kind: 'history', label: 'Chat History', icon: Icon.History },
];

const TIER2_GROUPS: Tier2Item[][] = [
  [
    { label: 'Energy Insights', icon: Icon.Insights, href: '/insights' },
    { label: 'My Recommendations', icon: Icon.Reco, href: '/recommendations' },
    { label: 'My Home Survey', icon: Icon.Survey, href: '/survey' },
  ],
  [
    { label: 'FAQs', icon: Icon.FAQ, href: '/faqs' },
    { label: 'Green Button', icon: Icon.Download, href: '/green-button' },
    { label: 'Settings', icon: Icon.Settings, href: '/settings' },
  ],
];

export default function Rail() {
  const pathname = usePathname();
  const router = useRouter();
  const railPinned = useChatStore((s) => s.railPinned);
  const toggleRailPin = useChatStore((s) => s.toggleRailPin);
  const closeRail = useChatStore((s) => s.closeRail);

  const [hovered, setHovered] = useState(false);
  const collapseTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const expanded = railPinned || hovered;

  // Hover handlers with a short close-debounce so brushing past doesn't
  // strobe the rail open/closed.
  function onEnter() {
    if (collapseTimer.current) {
      clearTimeout(collapseTimer.current);
      collapseTimer.current = null;
    }
    setHovered(true);
  }
  function onLeave() {
    if (collapseTimer.current) clearTimeout(collapseTimer.current);
    collapseTimer.current = setTimeout(() => {
      setHovered(false);
      collapseTimer.current = null;
    }, COLLAPSE_DELAY_MS);
  }

  // Escape closes the pinned rail; transient hover-state isn't keyboard-driven
  // so it's not affected.
  useEffect(() => {
    if (!railPinned) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') closeRail();
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [railPinned, closeRail]);

  // ── Active-state logic ──
  // Pathname-driven. Energy Assistant lights up on /chat (any non-history
  // chat sub-route counts), Chat History lights up on /chat/history, and
  // route items use prefix-matching with a "/" special-case.
  function isAssistantActive() {
    return pathname === '/chat';
  }
  function isHistoryActive() {
    return pathname === '/chat/history' || pathname.startsWith('/chat/history/');
  }
  function isRouteActive(href: string) {
    if (href === '/') return pathname === '/';
    return pathname === href || pathname.startsWith(href + '/');
  }

  // ── Action handlers ──
  // Resume — opens /chat without wiping messages, so an in-progress
  // conversation continues where it left off.
  function onAssistant() {
    router.push('/chat');
  }
  // Action only — wipes messages and navigates. "New Chat" keeps its literal
  // meaning across the rail and the history view's "+ New chat" pill.
  function onNewChat() {
    useChatStore.setState({ messages: [], chatMode: false });
    router.push('/chat');
  }
  function onChatHistory() {
    router.push('/chat/history');
  }
  // Route items navigate via <Link>; nothing extra needed on click now that
  // there's no modal to dismiss. Kept as a no-op so the prop signature stays
  // future-proof for things like analytics or rail auto-collapse.
  function onRouteClick() {}

  return (
    <aside
      className={[
        'fixed left-0 top-0 bottom-0 z-[1100] bg-white border-r border-[#eaedf6]',
        // Hidden on mobile (< md) — replaced by BottomNav + AssistantFab.
        'overflow-hidden hidden md:flex flex-col',
        'transition-[width] duration-200 ease-out',
        expanded ? 'w-[240px] shadow-[2px_0_8px_rgba(16,24,40,0.04)]' : 'w-14',
      ].join(' ')}
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      aria-label="Primary navigation"
    >
      {/* Header band — same 56px height as the navbar so the hamburger
          aligns exactly with the navbar's content baseline. */}
      <div className="h-14 flex items-center shrink-0 border-b border-[#eaedf6]">
        <button
          type="button"
          aria-label={railPinned ? 'Unpin menu' : 'Pin menu open'}
          aria-pressed={railPinned}
          onClick={toggleRailPin}
          className="flex items-center gap-3 h-10 mx-2 px-3 rounded-md text-[#1e232e] hover:bg-[#f4f6fa] transition-colors w-[224px] -translate-x-0"
        >
          <span className="shrink-0 flex items-center justify-center w-[18px] h-[14px]">
            {Icon.Hamburger}
          </span>
          <span
            className={[
              'whitespace-nowrap text-[14px] font-semibold transition-opacity duration-150',
              expanded ? 'opacity-100' : 'opacity-0',
            ].join(' ')}
          >
            Energy Co.
          </span>
        </button>
      </div>

      {/* Tier 1 — Home (its own group), then the assistant cluster. Every
          row exists in both states; only the rail width changes. Icons stay
          at the same x as the hamburger so the column reads as one. */}
      <nav className="flex flex-col py-2">
        <RailItem
          icon={TIER1_HOME.icon}
          label={TIER1_HOME.label}
          expanded={expanded}
          active={isRouteActive(TIER1_HOME.href)}
          href={TIER1_HOME.href}
          onClick={onRouteClick}
        />

        <Divider expanded={expanded} />

        <RailItem
          icon={TIER1_ASSISTANT[0].icon}
          label={TIER1_ASSISTANT[0].label}
          expanded={expanded}
          active={isAssistantActive()}
          onClick={onAssistant}
        />
        <RailItem
          icon={TIER1_ASSISTANT[1].icon}
          label={TIER1_ASSISTANT[1].label}
          expanded={expanded}
          active={false}
          onClick={onNewChat}
        />
        <RailItem
          icon={TIER1_ASSISTANT[2].icon}
          label={TIER1_ASSISTANT[2].label}
          expanded={expanded}
          active={isHistoryActive()}
          onClick={onChatHistory}
        />

        {/* Tier 2 — only present when expanded. The wrapper animates
            max-height + opacity so the rows reveal smoothly without
            shifting Tier 1 above. */}
        <div
          className={[
            'overflow-hidden transition-[max-height,opacity] duration-200 ease-out',
            expanded ? 'max-h-[600px] opacity-100' : 'max-h-0 opacity-0',
          ].join(' ')}
          aria-hidden={!expanded}
        >
          {TIER2_GROUPS.map((group, gi) => (
            <div key={gi}>
              <Divider expanded={expanded} />
              {group.map((item) => (
                <RailItem
                  key={item.label}
                  icon={item.icon}
                  label={item.label}
                  expanded={expanded}
                  active={isRouteActive(item.href)}
                  href={item.href}
                  onClick={onRouteClick}
                />
              ))}
            </div>
          ))}
        </div>
      </nav>
    </aside>
  );
}

// ── RailItem ──
// Single row. Width is driven by the rail's overflow:hidden + width
// transition — no per-row width logic needed. Label is always rendered;
// `whitespace-nowrap` keeps it on one line so it clips cleanly when the
// rail is narrow, and fades in when expanded.
function RailItem({
  icon,
  label,
  expanded,
  active,
  href,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  expanded: boolean;
  active: boolean;
  href?: string;
  onClick?: () => void;
}) {
  const className = [
    'flex items-center gap-3 h-10 mx-2 px-3 rounded-md text-left transition-colors w-[224px] shrink-0',
    active
      ? 'bg-[#1d6cdb] text-white font-semibold'
      : 'text-[#1e232e] hover:bg-[#f4f6fa]',
  ].join(' ');

  const content = (
    <>
      <span className="shrink-0 flex items-center justify-center w-[14px] h-[14px]">
        {icon}
      </span>
      <span
        className={[
          'whitespace-nowrap text-[14px] leading-[20px] transition-opacity duration-150',
          expanded ? 'opacity-100' : 'opacity-0',
        ].join(' ')}
        // When collapsed, the label is invisible AND non-interactive.
        aria-hidden={!expanded}
      >
        {label}
      </span>
    </>
  );

  if (href) {
    return (
      <Link href={href} onClick={onClick} className={className}>
        {content}
      </Link>
    );
  }
  return (
    <button type="button" onClick={onClick} className={className}>
      {content}
    </button>
  );
}

// Hairline divider. Visible only when expanded — in collapsed state we use
// the absence of icons (whitespace) as the group separator instead.
function Divider({ expanded }: { expanded: boolean }) {
  return (
    <div
      aria-hidden="true"
      className={[
        'mx-4 my-2 h-px bg-[#eaedf6] transition-opacity duration-150',
        expanded ? 'opacity-100' : 'opacity-0',
      ].join(' ')}
    />
  );
}
