'use client';

import { useState } from 'react';
import { useSavedFlag, SavedBadge } from './SavedToast';

// AlertTypeTab — meraki's AlertType + MainPanel pattern, simplified.
// Two sections in an accordion-style layout:
//   1) "How would you like to receive alerts?" — channel toggles (Email, SMS)
//   2) Per-alert toggles — for each alert type, choose whether to receive it
//      (and implicitly through any subscribed channel)
// Channel toggles use the green-switch visual cue meraki uses.
// Realistic average-American utility alerts: high-bill projection, monthly
// summary, weekly digest, billing-cycle-end reminder, and unusual-use alert.

type Channel = 'email' | 'sms';

type AlertOption = {
  id: string;
  title: string;
  description: string;
  defaultOn: boolean;
};

const ALERTS: AlertOption[] = [
  {
    id: 'high-bill',
    title: 'High Bill Projection',
    description:
      'Get notified mid-cycle if your bill is on track to exceed your typical usage by 20% or more.',
    defaultOn: true,
  },
  {
    id: 'monthly-summary',
    title: 'Monthly Energy Summary',
    description:
      'A breakdown of your usage at the end of each billing cycle, with the top three things that drove your bill.',
    defaultOn: true,
  },
  {
    id: 'weekly-digest',
    title: 'Weekly Digest',
    description:
      'Every Monday: a quick recap of last week\'s usage and one personalized tip to help you save.',
    defaultOn: false,
  },
  {
    id: 'cycle-end',
    title: 'Billing Cycle Reminder',
    description:
      'A heads-up two days before your billing cycle closes, with your projected total.',
    defaultOn: true,
  },
  {
    id: 'unusual-use',
    title: 'Unusual Usage Alert',
    description:
      'A same-day notice if your daily usage spikes more than 50% above your normal pattern.',
    defaultOn: false,
  },
];

export default function AlertTypeTab() {
  const [channels, setChannels] = useState<Record<Channel, boolean>>({
    email: true,
    sms: false,
  });
  const [alerts, setAlerts] = useState<Record<string, boolean>>(
    Object.fromEntries(ALERTS.map((a) => [a.id, a.defaultOn])),
  );
  const [saved, markSaved] = useSavedFlag();

  return (
    <div>
      <h2 className="text-[18px] font-semibold text-[#2E384D]">Alert Preferences</h2>
      <p className="mt-1 text-[13px] text-[#66758D]">
        Choose which alerts you want and how you'd like to receive them. You can change
        these any time.
      </p>

      {/* Section 1: channels */}
      <section className="mt-6">
        <h3 className="text-[15px] font-semibold text-[#2E384D]">
          How would you like to receive alerts?
        </h3>
        <div className="mt-3 divide-y divide-[#eaedf6] rounded border border-[#eaedf6]">
          <ChannelRow
            label="Email"
            sub="alex.rivera@example.com"
            checked={channels.email}
            onChange={(v) => setChannels((c) => ({ ...c, email: v }))}
          />
          <ChannelRow
            label="Text message (SMS)"
            sub="(516) 822-8358 — message and data rates may apply"
            checked={channels.sms}
            onChange={(v) => setChannels((c) => ({ ...c, sms: v }))}
          />
        </div>
      </section>

      {/* Section 2: per-alert toggles */}
      <section className="mt-8">
        <h3 className="text-[15px] font-semibold text-[#2E384D]">Which alerts to send</h3>
        <div className="mt-3 space-y-3">
          {ALERTS.map((alert) => (
            <AlertRow
              key={alert.id}
              alert={alert}
              checked={alerts[alert.id]}
              onChange={(v) => setAlerts((a) => ({ ...a, [alert.id]: v }))}
            />
          ))}
        </div>
      </section>

      <div className="mt-8 flex items-center">
        <button
          type="button"
          onClick={() => markSaved()}
          className="h-9 rounded border border-[#1d6cdb] bg-[#1d6cdb] px-6 text-[14px] font-semibold text-white hover:bg-[#1a4fbb]"
        >
          Save Changes
        </button>
        <SavedBadge visible={saved} />
      </div>
    </div>
  );
}

function ChannelRow({
  label,
  sub,
  checked,
  onChange,
}: {
  label: string;
  sub: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 px-4 py-3">
      <div>
        <p className="text-[15px] text-[#2E384D]">{label}</p>
        <p className="text-[12px] text-[#66758D]">{sub}</p>
      </div>
      <ToggleSwitch checked={checked} onChange={onChange} ariaLabel={`Receive alerts via ${label}`} />
    </div>
  );
}

function AlertRow({
  alert,
  checked,
  onChange,
}: {
  alert: AlertOption;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-start justify-between gap-4 rounded border border-[#eaedf6] px-4 py-3">
      <div className="flex-1 min-w-0">
        <p className="text-[15px] font-semibold text-[#2E384D]">{alert.title}</p>
        <p className="mt-0.5 text-[13px] text-[#66758D]">{alert.description}</p>
      </div>
      <ToggleSwitch checked={checked} onChange={onChange} ariaLabel={`Toggle ${alert.title}`} />
    </div>
  );
}

function ToggleSwitch({
  checked,
  onChange,
  ariaLabel,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  ariaLabel: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      onClick={() => onChange(!checked)}
      className={[
        'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors',
        checked ? 'bg-[#1d6cdb]' : 'bg-[#cdd5e2]',
      ].join(' ')}
    >
      <span
        className={[
          'inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform',
          checked ? 'translate-x-5' : 'translate-x-0.5',
        ].join(' ')}
      />
    </button>
  );
}
