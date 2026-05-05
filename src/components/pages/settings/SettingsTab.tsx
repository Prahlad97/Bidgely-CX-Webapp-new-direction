'use client';

import { useState } from 'react';
import { useSavedFlag, SavedBadge } from './SavedToast';

// SettingsTab — meraki's Settings tab is just a language picker. We keep
// that, plus two extras that fit our app: units (kWh vs. therms vs. both)
// and report frequency (so the "How do I stop receiving reports?" FAQ has
// a place to actually act on). All persisted to local state only.

const LANGUAGES = [
  { code: 'en-US', label: 'English (US)' },
  { code: 'es-US', label: 'Español (Estados Unidos)' },
  { code: 'fr-CA', label: 'Français (Canada)' },
  { code: 'zh-CN', label: '中文 (简体)' },
];

const UNITS = [
  { code: 'kwh-only', label: 'Kilowatt-hours (kWh) only' },
  { code: 'therms-only', label: 'Therms only' },
  { code: 'both', label: 'Both kWh and therms' },
];

const REPORT_FREQ = [
  { code: 'monthly', label: 'Monthly (with each bill)' },
  { code: 'quarterly', label: 'Quarterly' },
  { code: 'off', label: 'Don\'t send reports' },
];

export default function SettingsTab() {
  const [language, setLanguage] = useState('en-US');
  const [units, setUnits] = useState('kwh-only');
  const [reportFreq, setReportFreq] = useState('monthly');
  const [saved, markSaved] = useSavedFlag();

  return (
    <div>
      <h2 className="text-[18px] font-semibold text-[#2E384D]">App Settings</h2>
      <p className="mt-1 text-[13px] text-[#66758D]">
        Personalize how the Energy Assistant appears and how often you hear from us.
      </p>

      <RadioSection
        title="Communication language"
        description="The language for emails, alerts, and the dashboard."
        options={LANGUAGES.map((l) => ({ value: l.code, label: l.label }))}
        value={language}
        onChange={setLanguage}
      />

      <RadioSection
        title="Energy units"
        description="How usage is shown in charts and reports."
        options={UNITS.map((u) => ({ value: u.code, label: u.label }))}
        value={units}
        onChange={setUnits}
      />

      <RadioSection
        title="Report frequency"
        description="How often we send the Energy Report. Individual alerts are managed under the Alert Type tab."
        options={REPORT_FREQ.map((r) => ({ value: r.code, label: r.label }))}
        value={reportFreq}
        onChange={setReportFreq}
      />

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

function RadioSection({
  title,
  description,
  options,
  value,
  onChange,
}: {
  title: string;
  description?: string;
  options: { value: string; label: string }[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <section className="mt-6">
      <h3 className="text-[15px] font-semibold text-[#2E384D]">{title}</h3>
      {description && <p className="mt-0.5 text-[13px] text-[#66758D]">{description}</p>}
      <div className="mt-3 flex flex-col gap-2">
        {options.map((opt) => (
          <label
            key={opt.value}
            className="flex items-center gap-2 text-[14px] text-[#2E384D]"
          >
            <input
              type="radio"
              name={title}
              value={opt.value}
              checked={value === opt.value}
              onChange={() => onChange(opt.value)}
              className="h-4 w-4 accent-[#1d6cdb]"
            />
            <span>{opt.label}</span>
          </label>
        ))}
      </div>
    </section>
  );
}
