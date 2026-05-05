'use client';

import { useChatStore } from '@/lib/chat/store';
import WelcomeScreen from './WelcomeScreen';
import MessageThread from './MessageThread';
import InputBar from './InputBar';
import RightPanel from '@/components/panels/RightPanel';

// Header is rendered by the chat-page wrapper (ChatRoutePage), not here, so
// it persists across both the chat view and the history view. ChatContainer
// renders only the chat surface itself.
export default function ChatContainer() {
  const { chatMode, activePanel } = useChatStore();

  return (
    <div id="app">
      <div id="content-area">
        <div id="main-panel">
          {chatMode ? (
            <div id="chat-screen" className="visible">
              <MessageThread />
              <InputBar />
            </div>
          ) : (
            <WelcomeScreen />
          )}
        </div>
        <div id="right-panel" className={activePanel ? 'open' : ''}>
          <RightPanel />
        </div>
      </div>
    </div>
  );
}
