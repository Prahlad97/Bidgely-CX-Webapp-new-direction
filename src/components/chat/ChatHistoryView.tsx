'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useChatStore } from '@/lib/chat/store';
import { SEED_CHATS, type Chat } from '@/lib/data/chat-history';

// ChatHistoryView — chat history list rendered on the /chat/history route.
//
// Selecting a chat loads its messages into the store and navigates to /chat.
// New-chat affordance lives elsewhere now (rail icon on desktop, header
// pill on /chat for mobile, More sheet on other mobile routes); having it
// here too was redundant.

function relativeTime(hoursAgo: number): string {
  if (hoursAgo < 1) return 'just now';
  if (hoursAgo < 2) return 'an hour ago';
  if (hoursAgo < 24) return `${Math.floor(hoursAgo)} hours ago`;
  const days = Math.floor(hoursAgo / 24);
  if (days < 2) return 'yesterday';
  if (days < 7) return `${days} days ago`;
  if (days < 14) return 'a week ago';
  if (days < 30) return `${Math.floor(days / 7)} weeks ago`;
  return `${Math.floor(days / 30)} months ago`;
}

export default function ChatHistoryView() {
  const router = useRouter();
  const [query, setQuery] = useState('');

  const filtered = useMemo<Chat[]>(() => {
    if (!query.trim()) return SEED_CHATS;
    const q = query.toLowerCase();
    return SEED_CHATS.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.messages.some((m) => m.text.toLowerCase().includes(q)),
    );
  }, [query]);

  function openChat(chat: Chat) {
    useChatStore.setState({ messages: chat.messages, chatMode: true });
    router.push('/chat');
  }

  return (
    <div className="w-full bg-[#FBFBFC] font-sans text-[#1e232e]">
      <div className="mx-auto max-w-[820px] px-4 pt-10 pb-16">
        <h1 className="text-[28px] font-bold text-[#2E384D]">Chats</h1>

        <div className="mt-6">
          <div className="relative">
            <span
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#66758D]"
              aria-hidden="true"
            >
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <circle cx="8" cy="8" r="5.5" stroke="currentColor" strokeWidth="1.6" fill="none" />
                <path d="M12 12L15.5 15.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search your chats…"
              className="h-12 w-full rounded-lg border border-[#eaedf6] bg-white pl-10 pr-4 text-[14px] text-[#2E384D] placeholder:text-[#66758D] focus:outline-none focus:border-[#1d6cdb]"
            />
          </div>
        </div>

        <div className="mt-7">
          <p className="text-[13px] text-[#66758D]">
            Your chats with the Energy Assistant
          </p>
        </div>

        <div className="mt-3 overflow-hidden rounded-lg border border-[#eaedf6] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
          {filtered.length === 0 ? (
            <p className="px-5 py-10 text-center text-[14px] text-[#66758D]">
              No chats match &ldquo;{query}&rdquo;.
            </p>
          ) : (
            <ul role="list" className="divide-y divide-[#eaedf6]">
              {filtered.map((chat) => (
                <li key={chat.id}>
                  <button
                    type="button"
                    onClick={() => openChat(chat)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-[#f4f6fa]"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[15px] font-semibold text-[#2E384D]">
                        {chat.title}
                      </p>
                      <p className="mt-0.5 text-[13px] text-[#66758D]">
                        Last message {relativeTime(chat.updatedAtHoursAgo)}
                      </p>
                    </div>
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 20 20"
                      fill="none"
                      aria-hidden="true"
                      className="shrink-0 text-[#66758D]"
                    >
                      <path
                        d="M7.5 5L12.5 10L7.5 15"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
