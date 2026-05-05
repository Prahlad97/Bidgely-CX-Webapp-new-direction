'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useChatStore } from '@/lib/chat/store';

// MoreSheet — bottom-sheet that surfaces the items not on the primary
// BottomNav tabs. Opens upward from the bottom edge of the viewport over
// a translucent backdrop; tapping the backdrop or pressing Escape closes.
//
// Two groups:
//   1) Chat cluster: New Chat (action), Chat History (destination)
//   2) Other destinations: My Home Survey, FAQs, Green Button, Settings
//
// The Energy Assistant itself doesn't appear here — it's reachable via the
// FAB. New Chat is included as an action because it's a destructive verb
// users might not want hidden.

const Icon = {
  NewChat: (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M3 5a2 2 0 0 1 2-2h5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" fill="none" />
      <path d="M3 8.5v5A2 2 0 0 0 5 15.5h10A2 2 0 0 0 17 13.5V10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" fill="none" />
      <path d="M13.6 3.2l3.2 3.2-6.4 6.4H7.2v-3.2l6.4-6.4Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" fill="none" />
    </svg>
  ),
  History: (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M10 3.5a6.5 6.5 0 1 1-6.13 8.66M3.5 6.5v-3m0 3h3M10 6.5V10l2.5 1.4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  ),
  Survey: (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <rect x="3.5" y="2" width="13" height="16" rx="1.5" stroke="currentColor" strokeWidth="1.5" fill="none" />
      <path d="M7 7h6M7 10.5h6M7 14h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  ),
  FAQ: (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <circle cx="10" cy="10" r="7.5" stroke="currentColor" strokeWidth="1.5" fill="none" />
      <path d="M8 8a2 2 0 1 1 3.2 1.6c-.8.5-1.2 1-1.2 1.7M10 14.5v.05" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" fill="none" />
    </svg>
  ),
  Download: (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M10 2.5v9.5m0 0L7 9m3 3.5L13 9M3 16h14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  ),
  Settings: (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <circle cx="10" cy="10" r="2.2" stroke="currentColor" strokeWidth="1.5" fill="none" />
      <path d="M10 2v2.4M10 15.6V18M18 10h-2.4M4.4 10H2M15.66 4.34l-1.7 1.7M6.04 13.96l-1.7 1.7M15.66 15.66l-1.7-1.7M6.04 6.04l-1.7-1.7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  ),
};

type Item =
  | { kind: 'route'; label: string; icon: React.ReactNode; href: string }
  | { kind: 'newChat'; label: string; icon: React.ReactNode };

const GROUPS: Item[][] = [
  [
    { kind: 'newChat', label: 'New Chat', icon: Icon.NewChat },
    { kind: 'route', label: 'Chat History', icon: Icon.History, href: '/chat/history' },
  ],
  [
    { kind: 'route', label: 'My Home Survey', icon: Icon.Survey, href: '/survey' },
    { kind: 'route', label: 'FAQs', icon: Icon.FAQ, href: '/faqs' },
    { kind: 'route', label: 'Green Button', icon: Icon.Download, href: '/green-button' },
    { kind: 'route', label: 'Settings', icon: Icon.Settings, href: '/settings' },
  ],
];

export default function MoreSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const pathname = usePathname();
  const router = useRouter();

  // Esc closes. Only attached while open so we don't burn cycles otherwise.
  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  // Lock body scroll while sheet is open.
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  function isActive(item: Item): boolean {
    if (item.kind !== 'route') return false;
    return pathname === item.href || pathname.startsWith(item.href + '/');
  }

  function onNewChat() {
    useChatStore.setState({ messages: [], chatMode: false });
    router.push('/chat');
    onClose();
  }

  return (
    <>
      {/* Backdrop. */}
      <div
        aria-hidden="true"
        className={[
          'md:hidden fixed inset-0 z-[60] bg-black transition-opacity duration-200',
          open ? 'opacity-40 pointer-events-auto' : 'opacity-0 pointer-events-none',
        ].join(' ')}
        onClick={onClose}
      />

      {/* Sheet. Slides up from the bottom; rounded top corners. */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="More navigation"
        aria-hidden={!open}
        className={[
          'md:hidden fixed left-0 right-0 bottom-0 z-[61] bg-white rounded-t-2xl shadow-[0_-8px_24px_rgba(16,24,40,0.12)]',
          'transition-transform duration-250 ease-out',
          open ? 'translate-y-0' : 'translate-y-full',
        ].join(' ')}
      >
        {/* Drag handle (visual only — sheet doesn't support drag-to-dismiss). */}
        <div className="flex justify-center pt-2 pb-1" aria-hidden="true">
          <span className="block h-1 w-10 rounded-full bg-[#cdd5e2]" />
        </div>

        <div className="px-4 pb-6 pt-2 max-h-[70vh] overflow-y-auto">
          {GROUPS.map((group, gi) => (
            <div key={gi}>
              {gi > 0 && <div className="my-3 h-px bg-[#eaedf6]" aria-hidden="true" />}
              {group.map((item) => {
                const active = isActive(item);
                const className = [
                  'flex items-center gap-3 h-12 px-3 rounded-md text-[15px] leading-[20px]',
                  active
                    ? 'bg-[#1d6cdb] text-white font-semibold'
                    : 'text-[#1e232e] hover:bg-[#f4f6fa]',
                ].join(' ');
                const inner = (
                  <>
                    <span className="shrink-0 flex items-center justify-center w-5 h-5">
                      {item.icon}
                    </span>
                    <span>{item.label}</span>
                  </>
                );
                if (item.kind === 'newChat') {
                  return (
                    <button
                      key={item.label}
                      type="button"
                      onClick={onNewChat}
                      className={`${className} w-full text-left`}
                    >
                      {inner}
                    </button>
                  );
                }
                return (
                  <Link key={item.label} href={item.href} onClick={onClose} className={className}>
                    {inner}
                  </Link>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
