'use client';

import { useState } from 'react';
import { FAQS, type FaqQuestion } from '@/lib/data/faqs';
import type { FaqGroups } from './FaqsPage';

// FaqsContent — meraki's FAQV2ContentBlock, simplified.
// Renders the questions for the active (cat, subCat) as a stack of
// accordions with 1px #e1e0e0 border, 8px radius, no shadow. Clicking the
// summary toggles open. Each accordion shows para1, para2 (HTML), thumbs
// up/down feedback, and a list of related questions that — on click — jump
// the page to that question's category/subcategory (meraki behavior).

type Props = {
  groups: FaqGroups;
  activeCat: string;
  activeSubCat: string;
  onJumpTo: (cat: string, sub: string) => void;
};

export default function FaqsContent({ groups, activeCat, activeSubCat, onJumpTo }: Props) {
  const questions: FaqQuestion[] =
    groups[activeCat] && groups[activeCat][activeSubCat]
      ? groups[activeCat][activeSubCat]
      : [];

  return (
    <section className="flex-1 min-w-0">
      {questions.map((q) => (
        <FaqAccordion key={q.questionId} question={q} onJumpTo={onJumpTo} />
      ))}
      {questions.length === 0 && (
        <p className="py-10 text-center text-sm text-[#66758D]">
          No questions in this section.
        </p>
      )}
    </section>
  );
}

function FaqAccordion({
  question,
  onJumpTo,
}: {
  question: FaqQuestion;
  onJumpTo: (cat: string, sub: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [feedback, setFeedback] = useState<'up' | 'down' | null>(null);

  const related = question.relatedQuestions
    .map((id) => FAQS.find((q) => q.questionId === id))
    .filter((q): q is FaqQuestion => Boolean(q));

  return (
    <div className="my-5 rounded-lg border border-[#e1e0e0] bg-white">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-4 px-4 py-3 text-left"
      >
        <span className="text-[16px] font-semibold text-[#2E384D]">{question.question}</span>
        <svg
          width="20"
          height="20"
          viewBox="0 0 20 20"
          fill="none"
          aria-hidden="true"
          className="shrink-0 text-[#66758D] transition-transform"
          style={{ transform: open ? 'rotate(180deg)' : 'rotate(0deg)' }}
        >
          <path
            d="M5 7.5L10 12.5L15 7.5"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
      {open && (
        <div className="border-t border-[#eaedf6] px-4 py-3 text-left text-[14px] text-[#2E384D]">
          {question.para1 && (
            <div
              className="faq-para my-2.5"
              dangerouslySetInnerHTML={{ __html: question.para1 }}
            />
          )}
          {question.para2 && (
            <div
              className="faq-para my-2.5"
              dangerouslySetInnerHTML={{ __html: question.para2 }}
            />
          )}

          {/* Thumbs feedback — meraki shows this inline under each answer */}
          <div className="mt-4 flex items-center gap-3 text-[12px] text-[#66758D]">
            <span>Was this helpful?</span>
            <button
              type="button"
              aria-label="Helpful"
              onClick={() => setFeedback('up')}
              className={[
                'flex h-7 w-7 items-center justify-center rounded-full border border-[#eaedf6] transition-colors',
                feedback === 'up' ? 'bg-[#1d6cdb] text-white border-[#1d6cdb]' : 'text-[#2E384D] hover:bg-[#f4f6fa]',
              ].join(' ')}
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M3 6h2v6H3V6Zm3 0l2-4c1 0 2 .5 2 1.5V6h2.5c.5 0 .8.4.7.9L12.5 11c-.1.6-.6 1-1.2 1H6V6Z" fill="currentColor" />
              </svg>
            </button>
            <button
              type="button"
              aria-label="Not helpful"
              onClick={() => setFeedback('down')}
              className={[
                'flex h-7 w-7 items-center justify-center rounded-full border border-[#eaedf6] transition-colors',
                feedback === 'down' ? 'bg-[#1d6cdb] text-white border-[#1d6cdb]' : 'text-[#2E384D] hover:bg-[#f4f6fa]',
              ].join(' ')}
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M11 8H9V2h2v6Zm-3 0l-2 4c-1 0-2-.5-2-1.5V8H1.5c-.5 0-.8-.4-.7-.9L1.5 3c.1-.6.6-1 1.2-1H8v6Z" fill="currentColor" />
              </svg>
            </button>
            {feedback && <span className="ml-2 text-[#1d6cdb]">Thanks for the feedback.</span>}
          </div>

          {related.length > 0 && (
            <div className="mt-4 text-[14px]">
              <div className="text-[#2E384D]">Other questions you might have:</div>
              <ul className="mt-2 space-y-1.5">
                {related.map((r) => (
                  <li key={r.questionId}>
                    <button
                      type="button"
                      onClick={() => onJumpTo(r.category, r.subCategory)}
                      className="text-left text-[#1d6cdb] underline hover:no-underline"
                    >
                      {r.question}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
