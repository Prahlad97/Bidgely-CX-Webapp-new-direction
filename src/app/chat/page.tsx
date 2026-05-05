import type { Metadata } from 'next';
import ChatRoutePage from '@/components/pages/chat/ChatRoutePage';

export const metadata: Metadata = {
  title: 'Energy Assistant',
  description: 'Chat with your personal energy savings advisor.',
};

export default function ChatRoute() {
  return <ChatRoutePage />;
}
