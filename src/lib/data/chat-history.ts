// Chat history fixtures — five plausible past Energy Assistant
// conversations for the /chat-history demo. Per the brief: no auto-save,
// no localStorage, no backend — these are seeded and read-only on the list
// page. Clicking a row restores the messages into the chat store so the
// modal can resume the conversation.
//
// Each Chat carries an updatedAt offset (in hours) from "now" so the
// "Last message X ago" labels stay sensible without storing absolute dates.

import type { ChatMessage } from '@/lib/chat/types';

export type Chat = {
  id: string;
  title: string;
  updatedAtHoursAgo: number;
  messages: ChatMessage[];
};

// ─── Helpers ───────────────────────────────────────────────────────────
let mid = 0;
const nextId = () => `seed-${++mid}`;
const tsNow = () => Date.now();
const userMsg = (text: string): ChatMessage => ({
  id: nextId(),
  role: 'user',
  text,
  timestamp: tsNow(),
});
const aiMsg = (text: string): ChatMessage => ({
  id: nextId(),
  role: 'assistant',
  text,
  timestamp: tsNow(),
});

// ─── Seed conversations ────────────────────────────────────────────────
export const SEED_CHATS: Chat[] = [
  {
    id: 'chat-bill-higher',
    title: 'Why is my bill higher this month',
    updatedAtHoursAgo: 2,
    messages: [
      userMsg('Why is my bill higher this month?'),
      aiMsg(
        'Your April bill landed at $120, up from $93 in March. The biggest single driver was a few warmer days late in the month — cooling kicked in earlier than typical. A handful of longer wash cycles also contributed.',
      ),
      userMsg('Should I be worried it will keep going up?'),
      aiMsg(
        'Probably not by much. We expect May to land around $135 if the weather pattern holds. Once we get into June, summer cooling will be the main driver — based on last year, around $185 for June.',
      ),
    ],
  },
  {
    id: 'chat-tou',
    title: 'Should I switch to a TOU rate plan',
    updatedAtHoursAgo: 26,
    messages: [
      userMsg('Should I switch to a TOU rate plan?'),
      aiMsg(
        'Based on your usage pattern, switching to TOU would save you about $216 per year. Most of your usage already happens off-peak (overnight and mid-day), so the cheaper off-peak rate works in your favor.',
      ),
      userMsg('What are the downsides?'),
      aiMsg(
        'Two things to know: (1) on-peak rates 4–9 PM weekdays are about 60% higher than your current flat rate, so running heavy loads in that window will cost more, and (2) most utilities lock you into TOU for 12 months once you switch. If you can shift dishwasher and laundry to off-peak, the savings hold up easily.',
      ),
    ],
  },
  {
    id: 'chat-ev',
    title: 'Best time to charge my EV',
    updatedAtHoursAgo: 3 * 24 + 6,
    messages: [
      userMsg('When is the best time to charge my EV?'),
      aiMsg(
        'For your rate plan, midnight to 6 AM is cheapest — about $0.09/kWh vs. $0.21/kWh during peak (4–9 PM). On a full overnight charge of 50 kWh, that is the difference between $4.50 and $10.50.',
      ),
      userMsg('Will charging that late hurt the battery?'),
      aiMsg(
        'No — the charge speed and the time of day are independent. Modern Li-ion batteries actually fare slightly better when charged during cooler ambient temperatures, which overnight typically is.',
      ),
    ],
  },
  {
    id: 'chat-cooling',
    title: 'How do I reduce my AC bill',
    updatedAtHoursAgo: 5 * 24 + 3,
    messages: [
      userMsg('How can I reduce my AC bill this summer?'),
      aiMsg(
        'Three biggest levers for your home:\n\n1. Set the thermostat to 78°F when you\'re home, 85°F when away. Each degree above 72°F saves about 6–8% on cooling.\n2. Pre-cool to 70°F between 2–4 PM, then let it ride to 78°F during peak (4–9 PM). Keeps the house comfortable and dodges peak rates.\n3. Change the filter monthly during heavy use — a clogged filter can add 15% to your AC load.',
      ),
      userMsg('How much would all three save me?'),
      aiMsg(
        'Combined, around $90–110 over a typical summer (June–September) for your home. The pre-cooling alone is about $40 of that.',
      ),
    ],
  },
  {
    id: 'chat-breakdown',
    title: 'How accurate is my appliance breakdown',
    updatedAtHoursAgo: 9 * 24,
    messages: [
      userMsg('How accurate is the appliance breakdown?'),
      aiMsg(
        'For the big categories (Cooling, Heating, Always On, Water Heating), per-month estimates are typically within ±10% of metered ground truth. The model gets more accurate the more data it has — after about three months it stabilizes.',
      ),
      userMsg('Mine has been off for cooking — we don\'t cook that much.',
      ),
      aiMsg(
        'Good signal. The Cooking category includes any appliance with an electrical element, even if it is mostly gas — so range hood fan, microwave, toaster oven, and coffee machine all count. If you tell me what you actually have in your kitchen via the Home Profile survey, I can re-classify.',
      ),
    ],
  },
];
