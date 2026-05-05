'use client';

// ChatRoutePage — full-page version of the assistant. Replaces the old
// EnergyAssistantModal.
//
// Layout: chat-specific Header at the top (EnergyCo logo + vestigial close
// button that calls router.back()), then ChatContainer underneath. Sits
// flush with the rail at x=56 via the global body padding from globals.css.
//
// If the user arrives with `?q=<text>` (from the home page's
// HomeAssistantWidget), we consume the param on mount and dispatch it via
// useSendChat, so the conversation opens with the user's first message and
// the AI's typing indicator — same hand-off the modal morph used to give.

import { useEffect, useRef } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Header from '@/components/chat/Header';
import ChatContainer from '@/components/chat/ChatContainer';
import { useSendChat } from '@/lib/chat/useSendChat';

export default function ChatRoutePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const send = useSendChat();
  const dispatchedRef = useRef(false);

  useEffect(() => {
    const q = searchParams.get('q');
    if (!q || dispatchedRef.current) return;
    dispatchedRef.current = true;
    // Strip the param from the URL so a refresh doesn't re-fire the prompt.
    router.replace('/chat');
    send(q);
  }, [searchParams, router, send]);

  return (
    <div className="chat-page flex h-screen w-full flex-col bg-white font-sans text-[#1e232e]">
      <Header />
      <div className="flex-1 min-h-0">
        <ChatContainer />
      </div>
    </div>
  );
}
