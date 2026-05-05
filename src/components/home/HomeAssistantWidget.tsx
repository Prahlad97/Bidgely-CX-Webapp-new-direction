'use client';

// HomeAssistantWidget — embedded entry point on the Home dashboard.
//
// Renders the same AssistantPrompt block that /chat's WelcomeScreen uses, so
// the visuals are identical between the home hero and the assistant page.
//
// On send, navigates to /chat with the user's prompt as a query param. The
// /chat page picks up the seed prompt on mount and dispatches it through
// useSendChat — so the conversation starts with the user's message + the
// AI's typing indicator already in place, just like before. The previous
// modal-morph animation is gone (the modal is gone), but the seamless
// hand-off from this surface into /chat is preserved.

import { useRef } from 'react';
import { useRouter } from 'next/navigation';
import AssistantPrompt from '@/components/chat/AssistantPrompt';

export default function HomeAssistantWidget() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  function handleSend(text: string) {
    const trimmed = text.trim();
    if (!trimmed) return;
    router.push(`/chat?q=${encodeURIComponent(trimmed)}`);
  }

  return (
    <div ref={wrapperRef} className="home-assistant-widget">
      <AssistantPrompt onSend={handleSend} showAccountInfo={false} />
    </div>
  );
}
