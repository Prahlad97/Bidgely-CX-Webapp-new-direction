'use client';

// AssistantPrompt — the visual welcome block (greeting + glowing input + chip
// row + suggestion dropdown). Used by:
//   • WelcomeScreen.tsx  (inside the fullscreen modal)
//   • HomeAssistantWidget.tsx  (embedded on the home dashboard)
//
// All styling comes from global classes in globals.css (welcome-heading,
// input-section, glow-bg, chat-input.welcome-input, chip, chips-row,
// suggestion-dropdown), so both surfaces render pixel-identically.

import { useEffect, useRef, useState } from 'react';

export type ChipKey = 'bill' | 'reduce' | 'solar';

const CHIP_SUGGESTIONS: Record<ChipKey, { label: string; prompts: string[] }> = {
  bill: {
    label: 'Understand my Bill',
    prompts: [
      'Why is my bill higher this month?',
      "What's my bill going to look like next month?",
      'What changed in my usage?',
    ],
  },
  reduce: {
    label: 'Reduce my Bill',
    prompts: ['How can I lower my bill?', 'Am I on the best rate plan?'],
  },
  solar: {
    label: 'Explore Solar & EV',
    prompts: ['Is solar worth it for me?', 'Is an EV a good fit for me?'],
  },
};

const CHIP_ICONS: Record<ChipKey, React.ReactNode> = {
  bill: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <rect x="2.5" y="1.5" width="11" height="13" rx="1.5" stroke="currentColor" strokeWidth="1.3" />
      <path d="M5 5.5h6M5 8h6M5 10.5h4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  ),
  reduce: (
    <svg width="14" height="9" viewBox="0 0 14 9" fill="none">
      <path d="M1 2l3 5 3-3 3 4 3-4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  solar: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <circle cx="8" cy="8" r="2.5" stroke="currentColor" strokeWidth="1.3" />
      <path d="M8 1.5v2M8 12.5v2M1.5 8h2M12.5 8h2M3.4 3.4l1.4 1.4M11.2 11.2l1.4 1.4M3.4 12.6l1.4-1.4M11.2 4.8l1.4-1.4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  ),
};

function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

interface Props {
  /** Called when the user commits a message (typing + Enter, send button, or chip suggestion click). */
  onSend: (text: string) => void;
  /** Show the "Connected to your Energy Co account…" line under the chips. Default false. */
  showAccountInfo?: boolean;
}

export default function AssistantPrompt({ onSend, showAccountInfo = false }: Props) {
  const [inputValue, setInputValue] = useState('');
  const [activeChip, setActiveChip] = useState<ChipKey | null>(null);
  // Compute greeting inline at render time. Server and client both run this
  // and, on a local prototype, share a timezone so they produce the same
  // string — no hydration mismatch, no flash. suppressHydrationWarning on
  // the <span> covers the edge case where server/client clocks straddle a
  // boundary (e.g. server says "Good morning", client crosses into noon).
  const greeting = getGreeting();
  const wrapperRef = useRef<HTMLDivElement>(null);

  // Close the suggestion dropdown when clicking outside the input wrapper or chips
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      const target = e.target as HTMLElement;
      if (!target.closest('[data-assistant-input-wrapper]') && !target.closest('.chip')) {
        setActiveChip(null);
      }
    }
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed) return;
    setActiveChip(null);
    setInputValue('');
    onSend(trimmed);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') send(inputValue);
  }

  return (
    <div className="welcome-center">
      <h1 className="welcome-heading">
        <svg
          className="welcome-heading-mark"
          width="32"
          height="32"
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <defs>
            <linearGradient
              id="ea-sparkle-gradient"
              x1="25.4605"
              y1="42.5456"
              x2="40.2654"
              y2="40.2227"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#0F4184" />
              <stop offset="0.233409" stopColor="#1E62C1" />
              <stop offset="0.4" stopColor="#94207B" />
              <stop offset="0.6" stopColor="#E4194B" />
              <stop offset="0.8" stopColor="#E4194B" />
              <stop offset="1" stopColor="#F1774A" />
            </linearGradient>
          </defs>
          <path d="M15.9996 1.45459L19.6359 12.3637L30.545 16L19.6359 19.6364L15.9996 30.5455L12.3632 19.6364L1.4541 16L12.3632 12.3637L15.9996 1.45459Z" fill="url(#ea-sparkle-gradient)" />
          <path d="M26.1814 4.36368L27.6359 8.00004L31.2723 9.45459L27.6359 10.9091L26.1814 14.5455L24.7268 10.9091L21.0905 9.45459L24.7268 8.00004L26.1814 4.36368Z" fill="url(#ea-sparkle-gradient)" />
        </svg>
        <span suppressHydrationWarning>{greeting}, Alex</span>
      </h1>

      <div className="input-section">
        <div
          className="input-wrapper"
          data-assistant-input-wrapper
          ref={wrapperRef}
        >
          <div className="glow-bg" />
          <input
            type="text"
            className="chat-input welcome-input"
            placeholder="How can I help with your energy today?"
            autoComplete="off"
            style={{ position: 'relative', zIndex: 1 }}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <button
            className={`send-btn${inputValue.trim() ? ' has-text' : ''}`}
            title="Send"
            onClick={() => send(inputValue)}
          >
            <svg viewBox="0 0 20 20" fill="none">
              <path d="M3 10h14M10 3l7 7-7 7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>

        <div className="chips-row">
          {(Object.keys(CHIP_SUGGESTIONS) as ChipKey[]).map((key) => (
            <button
              key={key}
              className={`chip${activeChip === key ? ' open' : ''}`}
              onClick={(e) => {
                e.stopPropagation();
                setActiveChip((prev) => (prev === key ? null : key));
              }}
            >
              {CHIP_ICONS[key]}
              {CHIP_SUGGESTIONS[key].label}
            </button>
          ))}
        </div>

        {activeChip && (
          <div className="suggestion-dropdown">
            <div className="suggestion-header">
              <span style={{ width: 16, height: 16, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                {CHIP_ICONS[activeChip]}
              </span>
              <span className="suggestion-label">{CHIP_SUGGESTIONS[activeChip].label}</span>
              <button className="suggestion-close" onClick={() => setActiveChip(null)} aria-label="Close">
                <svg viewBox="0 0 16 16" fill="none">
                  <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                </svg>
              </button>
            </div>
            <div className="suggestion-divider" />
            {CHIP_SUGGESTIONS[activeChip].prompts.map((prompt) => (
              <div
                key={prompt}
                className="suggestion-item"
                onClick={() => send(prompt)}
              >
                {prompt}
              </div>
            ))}
          </div>
        )}
      </div>

      {showAccountInfo && (
        <p className="account-info">Connected to your Energy Co account · 94703 · Energy Co</p>
      )}
    </div>
  );
}
