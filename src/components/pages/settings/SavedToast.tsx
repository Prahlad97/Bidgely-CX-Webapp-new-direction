'use client';

import { useEffect, useState } from 'react';

// Tiny shared "Saved" badge — appears next to the Save button for ~2 seconds
// after each successful save, then fades. Local-only state, no backend.

export function useSavedFlag() {
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    if (!saved) return;
    const t = setTimeout(() => setSaved(false), 2000);
    return () => clearTimeout(t);
  }, [saved]);
  return [saved, () => setSaved(true)] as const;
}

export function SavedBadge({ visible }: { visible: boolean }) {
  if (!visible) return null;
  return (
    <span className="ml-3 inline-flex items-center gap-1.5 text-[13px] text-[#1f9b6a]">
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
        <path
          d="M2.5 7.5L5.5 10.5L11.5 4.5"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      Saved
    </span>
  );
}
