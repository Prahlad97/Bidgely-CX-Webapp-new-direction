import type { Metadata } from 'next';
import { Suspense } from 'react';
import ChatRoutePage from '@/components/pages/chat/ChatRoutePage';

export const metadata: Metadata = {
  title: 'Energy Assistant',
  description: 'Chat with your personal energy savings advisor.',
};

// ChatRoutePage uses `useSearchParams()` to consume the optional `?q=`
// seed prompt sent over from the home widget. In Next 15's App Router,
// any client component that reads search params must be wrapped in a
// <Suspense> boundary so the rest of the page can be statically generated
// while the dynamic param-reader streams in. Without this, `next build`
// fails with a "useSearchParams should be wrapped in a suspense boundary"
// error during prerendering.
export default function ChatRoute() {
  return (
    <Suspense fallback={null}>
      <ChatRoutePage />
    </Suspense>
  );
}
