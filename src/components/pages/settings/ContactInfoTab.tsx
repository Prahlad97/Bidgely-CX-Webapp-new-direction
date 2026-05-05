'use client';

import { useState } from 'react';
import { useSavedFlag, SavedBadge } from './SavedToast';

// ContactInfoTab — meraki's ContactInfo.tsx, simplified.
// Lets the customer manage primary/secondary email and phone, plus the
// mailing address (which can differ from service address). Validation:
//   • email: regex check on shape
//   • phone: 10-digit US, formatted on blur
// Save is local-only (no API) — flips the "Saved" badge for 2 seconds.

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}$/;

function fmtPhone(v: string): string {
  const d = v.replace(/\D/g, '').slice(0, 10);
  if (d.length === 0) return '';
  if (d.length <= 3) return `(${d}`;
  if (d.length <= 6) return `(${d.slice(0, 3)}) ${d.slice(3)}`;
  return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
}

export default function ContactInfoTab() {
  const [primaryEmail, setPrimaryEmail] = useState('alex.rivera@example.com');
  const [secondaryEmail, setSecondaryEmail] = useState('');
  const [primaryPhone, setPrimaryPhone] = useState('(516) 822-8358');
  const [secondaryPhone, setSecondaryPhone] = useState('');
  const [mailingSame, setMailingSame] = useState(true);
  const [mailingAddress, setMailingAddress] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saved, markSaved] = useSavedFlag();

  function validate(): boolean {
    const e: Record<string, string> = {};
    if (!primaryEmail) e.primaryEmail = 'Required';
    else if (!EMAIL_RE.test(primaryEmail)) e.primaryEmail = 'Enter a valid email';
    if (secondaryEmail && !EMAIL_RE.test(secondaryEmail))
      e.secondaryEmail = 'Enter a valid email';
    if (secondaryEmail && secondaryEmail.toLowerCase() === primaryEmail.toLowerCase())
      e.secondaryEmail = 'Must differ from primary';
    if (!primaryPhone) e.primaryPhone = 'Required';
    else if (!PHONE_RE.test(primaryPhone)) e.primaryPhone = 'Enter a 10-digit phone';
    if (secondaryPhone && !PHONE_RE.test(secondaryPhone))
      e.secondaryPhone = 'Enter a 10-digit phone';
    if (!mailingSame && !mailingAddress.trim())
      e.mailingAddress = 'Required when different from service address';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function onSave() {
    if (validate()) markSaved();
  }

  return (
    <div>
      <h2 className="text-[18px] font-semibold text-[#2E384D]">Contact Information</h2>
      <p className="mt-1 text-[13px] text-[#66758D]">
        We use these to send your monthly report and any high-bill alerts you have
        opted in to. Changes affect this account only.
      </p>

      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
        <Field label="Primary Email" error={errors.primaryEmail}>
          <input
            type="email"
            value={primaryEmail}
            onChange={(e) => setPrimaryEmail(e.target.value)}
            className={inputClass(!!errors.primaryEmail)}
          />
        </Field>
        <Field label="Secondary Email (optional)" error={errors.secondaryEmail}>
          <input
            type="email"
            value={secondaryEmail}
            onChange={(e) => setSecondaryEmail(e.target.value)}
            placeholder="Leave blank if none"
            className={inputClass(!!errors.secondaryEmail)}
          />
        </Field>
        <Field label="Primary Phone" error={errors.primaryPhone}>
          <input
            type="tel"
            value={primaryPhone}
            onChange={(e) => setPrimaryPhone(fmtPhone(e.target.value))}
            className={inputClass(!!errors.primaryPhone)}
          />
        </Field>
        <Field label="Secondary Phone (optional)" error={errors.secondaryPhone}>
          <input
            type="tel"
            value={secondaryPhone}
            onChange={(e) => setSecondaryPhone(fmtPhone(e.target.value))}
            placeholder="Leave blank if none"
            className={inputClass(!!errors.secondaryPhone)}
          />
        </Field>
      </div>

      <div className="mt-6">
        <h3 className="text-[15px] font-semibold text-[#2E384D]">Mailing Address</h3>
        <label className="mt-3 flex items-center gap-2 text-[14px] text-[#2E384D]">
          <input
            type="checkbox"
            checked={mailingSame}
            onChange={(e) => setMailingSame(e.target.checked)}
            className="h-4 w-4 accent-[#1d6cdb]"
          />
          <span>Same as service address (9 Argyle Rd, Plainview, NY 11803)</span>
        </label>
        {!mailingSame && (
          <div className="mt-3">
            <Field label="Mailing Address" error={errors.mailingAddress}>
              <textarea
                rows={2}
                value={mailingAddress}
                onChange={(e) => setMailingAddress(e.target.value)}
                placeholder="Street, City, State, ZIP"
                className={`${inputClass(!!errors.mailingAddress)} resize-y`}
              />
            </Field>
          </div>
        )}
      </div>

      <div className="mt-8 flex items-center">
        <button
          type="button"
          onClick={onSave}
          className="h-9 rounded border border-[#1d6cdb] bg-[#1d6cdb] px-6 text-[14px] font-semibold text-white hover:bg-[#1a4fbb]"
        >
          Save Changes
        </button>
        <SavedBadge visible={saved} />
      </div>
    </div>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="block text-[13px] font-semibold text-[#2E384D]">{label}</label>
      <div className="mt-1.5">{children}</div>
      {error && <p className="mt-1 text-[12px] text-[#c0413a]">{error}</p>}
    </div>
  );
}

function inputClass(invalid: boolean): string {
  return [
    'h-10 w-full rounded border px-3 text-[14px] text-[#2E384D]',
    invalid ? 'border-[#c0413a]' : 'border-[#cdd5e2]',
    'focus:outline-none focus:border-[#1d6cdb]',
  ].join(' ');
}
