'use client';

import { useMemo, useState } from 'react';
import Navbar from '@/components/home/Navbar';

// SurveyPage — slimmed-down version of meraki's surveyV2/SurveyMain. Per the
// brief: 4–5 questions, single step (no multi-page wizard). Question UI
// matches meraki's SingleChoiceQuestion: bold question title at top with
// clickable option cards (Paper) underneath; the selected card gets a primary
// border + tinted background. A progress bar at the top shows how many of the
// required questions have been answered. Saving flips to a success card.

type Question = {
  id: string;
  text: string;
  helper?: string;
  options: { value: string; label: string }[];
};

const QUESTIONS: Question[] = [
  {
    id: 'home-type',
    text: 'What kind of home do you live in?',
    options: [
      { value: 'single-family', label: 'Single-family house' },
      { value: 'townhouse', label: 'Townhouse / row house' },
      { value: 'apartment', label: 'Apartment' },
      { value: 'condo', label: 'Condo' },
    ],
  },
  {
    id: 'sqft',
    text: 'About how big is your home?',
    helper: 'A rough range is fine — we use it to calibrate your appliance breakdown.',
    options: [
      { value: 'under-1000', label: 'Under 1,000 sq ft' },
      { value: '1000-1800', label: '1,000–1,800 sq ft' },
      { value: '1800-2500', label: '1,800–2,500 sq ft' },
      { value: '2500-3500', label: '2,500–3,500 sq ft' },
      { value: 'over-3500', label: 'Over 3,500 sq ft' },
    ],
  },
  {
    id: 'occupants',
    text: 'How many people live here?',
    options: [
      { value: '1', label: '1' },
      { value: '2', label: '2' },
      { value: '3', label: '3' },
      { value: '4', label: '4' },
      { value: '5+', label: '5 or more' },
    ],
  },
  {
    id: 'heating-fuel',
    text: 'What heats your home?',
    helper:
      'Pick the primary source. If you use a mix, choose whatever runs the most.',
    options: [
      { value: 'natural-gas', label: 'Natural gas furnace' },
      { value: 'electric-resistance', label: 'Electric (baseboard / forced air)' },
      { value: 'heat-pump', label: 'Heat pump' },
      { value: 'oil', label: 'Oil furnace' },
      { value: 'propane', label: 'Propane' },
      { value: 'none', label: 'No central heating' },
    ],
  },
  {
    id: 'cooling',
    text: 'How do you cool your home in summer?',
    options: [
      { value: 'central-ac', label: 'Central air conditioning' },
      { value: 'heat-pump', label: 'Heat pump (cools and heats)' },
      { value: 'window-units', label: 'Window or portable AC units' },
      { value: 'no-ac', label: 'No air conditioning' },
    ],
  },
];

export default function SurveyPage() {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const answeredCount = Object.keys(answers).filter((k) => answers[k]).length;
  const total = QUESTIONS.length;
  const pctComplete = Math.round((answeredCount / total) * 100);
  const allAnswered = answeredCount === total;

  function pick(qid: string, value: string) {
    setAnswers((prev) => ({ ...prev, [qid]: value }));
  }

  function reset() {
    setAnswers({});
    setSubmitted(false);
  }

  // For the success view, render the answers as a friendly summary.
  const summary = useMemo(() => {
    return QUESTIONS.map((q) => {
      const v = answers[q.id];
      const opt = q.options.find((o) => o.value === v);
      return { question: q.text, answer: opt?.label ?? '' };
    });
  }, [answers]);

  return (
    <div className="min-h-screen w-full bg-[#FBFBFC] font-sans text-[#1e232e]">
      <Navbar />
      <main className="mx-auto max-w-[820px] px-4 pt-10 pb-16">
        <div>
          <h1 className="text-[28px] font-bold text-[#2E384D]">My Home Profile</h1>
          <p className="mt-2 text-[14px] text-[#66758D]">
            Five quick questions. Your answers refine the appliance breakdown and tailor
            the recommendations we surface.
          </p>
        </div>

        {!submitted && (
          <>
            {/* Progress */}
            <div className="mt-6">
              <div className="flex items-center justify-between text-[12px] text-[#66758D]">
                <span>
                  {answeredCount} of {total} answered
                </span>
                <span>{pctComplete}%</span>
              </div>
              <div className="mt-1.5 h-1.5 rounded-full bg-[#eaedf6]">
                <div
                  className="h-1.5 rounded-full bg-[#1d6cdb] transition-[width]"
                  style={{ width: `${pctComplete}%` }}
                />
              </div>
            </div>

            {/* Questions */}
            <div className="mt-6 space-y-5">
              {QUESTIONS.map((q, i) => (
                <SurveyQuestion
                  key={q.id}
                  index={i + 1}
                  question={q}
                  selected={answers[q.id]}
                  onPick={(v) => pick(q.id, v)}
                />
              ))}
            </div>

            {/* Submit */}
            <div className="mt-8 flex items-center gap-3">
              <button
                type="button"
                disabled={!allAnswered}
                onClick={() => setSubmitted(true)}
                className="h-10 rounded border border-[#1d6cdb] bg-[#1d6cdb] px-6 text-[14px] font-semibold text-white hover:bg-[#1a4fbb] disabled:cursor-not-allowed disabled:bg-[#cdd5e2] disabled:border-[#cdd5e2]"
              >
                Save Profile
              </button>
              {!allAnswered && (
                <span className="text-[12px] text-[#66758D]">
                  Answer all {total} questions to save.
                </span>
              )}
            </div>
          </>
        )}

        {submitted && (
          <div className="mt-6 rounded-lg border border-[#1f9b6a] bg-[#e8f6ee] p-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#1f9b6a] text-white">
                <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
                  <path
                    d="M5 11.5L9.5 16L17 7"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <div>
                <h2 className="text-[18px] font-semibold text-[#0f6b48]">
                  Profile saved
                </h2>
                <p className="text-[13px] text-[#0f6b48]">
                  Your appliance breakdown will refine over the next billing cycle.
                </p>
              </div>
            </div>

            <dl className="mt-5 divide-y divide-[#bce4cd]">
              {summary.map((s) => (
                <div key={s.question} className="flex justify-between gap-4 py-2.5">
                  <dt className="text-[13px] text-[#0f6b48]">{s.question}</dt>
                  <dd className="text-[14px] font-semibold text-[#0f6b48]">
                    {s.answer}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="mt-5 flex gap-3">
              <button
                type="button"
                onClick={reset}
                className="h-9 rounded border border-[#0f6b48] bg-white px-5 text-[13px] font-semibold text-[#0f6b48] hover:bg-[#daf0e3]"
              >
                Edit Answers
              </button>
              <a
                href="/insights"
                className="flex h-9 items-center rounded border border-[#0f6b48] bg-[#0f6b48] px-5 text-[13px] font-semibold text-white hover:bg-[#0a5237]"
              >
                See Updated Insights
              </a>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

function SurveyQuestion({
  index,
  question,
  selected,
  onPick,
}: {
  index: number;
  question: Question;
  selected?: string;
  onPick: (v: string) => void;
}) {
  return (
    <fieldset className="rounded-lg border border-[#eaedf6] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
      <legend className="px-1 text-[12px] font-semibold uppercase tracking-wide text-[#66758D]">
        Question {index}
      </legend>
      <p className="text-[16px] font-semibold text-[#2E384D]">{question.text}</p>
      {question.helper && (
        <p className="mt-1 text-[13px] text-[#66758D]">{question.helper}</p>
      )}
      <div className="mt-4 flex flex-wrap gap-2">
        {question.options.map((opt) => {
          const active = selected === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onPick(opt.value)}
              aria-pressed={active}
              className={[
                'rounded-md border px-4 py-2.5 text-left text-[14px] transition-colors',
                active
                  ? 'border-[#1d6cdb] bg-[#f4f8fe] text-[#1d6cdb] font-semibold'
                  : 'border-[#cdd5e2] bg-white text-[#2E384D] hover:bg-[#f4f6fa]',
              ].join(' ')}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
