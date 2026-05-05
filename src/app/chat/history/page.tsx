import type { Metadata } from 'next';
import ChatHistoryRoutePage from '@/components/pages/chat/ChatHistoryRoutePage';

export const metadata: Metadata = {
  title: 'Chat History · Energy Assistant',
  description: 'Your previous conversations with the Energy Assistant.',
};

export default function ChatHistoryRoute() {
  return <ChatHistoryRoutePage />;
}
