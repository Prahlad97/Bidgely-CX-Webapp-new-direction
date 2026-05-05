'use client';

// ChatHistoryRoutePage — full-page chat history list. Reuses the existing
// ChatHistoryView (originally built as a modal-internal view), wrapped in
// the chat-specific Header so the route shares the assistant's chrome.

import Header from '@/components/chat/Header';
import ChatHistoryView from '@/components/chat/ChatHistoryView';

export default function ChatHistoryRoutePage() {
  return (
    <div className="chat-page flex h-screen w-full flex-col bg-[#FBFBFC] font-sans text-[#1e232e]">
      <Header />
      <div className="flex-1 min-h-0 overflow-y-auto">
        <ChatHistoryView />
      </div>
    </div>
  );
}
