'use client';

import { useMemo, useState } from 'react';
import Navbar from '@/components/home/Navbar';
import { generateBillingCycles, type BillingCycle } from '@/lib/data/billing-cycles';

// GreenButtonPage — replicates meraki's GBDownloadMain layout:
//   • outer card: max-width 1080px, white, 30px padding, 6px radius
//   • title (24/bold) + subtitle row showing Account ID + service address
//   • disclaimer banner (1px border, lighter bg) — meraki gates on a config
//     flag; we always show it because our prototype has no per-utility config
//   • Section 1: "Select Bill Period" RadioGroup with two mutually-exclusive
//     options — a bill-cycle dropdown OR a custom date range
//   • Section 2: "Select File Format" RadioGroup — XML / CSV
//   • Footer: Cancel + Export buttons (180×32, 4px radius, primary color)
//   • Status line under the buttons (red for errors, green on success)
// Validation matches meraki: end ≥ start, range ≤ 13 months (396 days).
// Export builds a small XML/CSV in the browser and triggers a download —
// no live API call (no real meter data here), just a believable artifact.

const ACCOUNT_ID = '4780737602';
const SERVICE_ADDRESS = '9 Argyle Rd, Plainview, NY 11803';

type RangeMode = 'cycle' | 'custom';
type FileFormat = 'XML' | 'CSV';

const DAYS_IN_13_MONTHS = 396;

function daysBetween(start: string, end: string): number {
  const s = new Date(start).getTime();
  const e = new Date(end).getTime();
  return Math.round((e - s) / (1000 * 60 * 60 * 24));
}

function fmtCsv(start: string, end: string): string {
  // Believable hourly usage row count: ~24 reads/day. Generate a header +
  // a handful of sample rows; the real meraki export is a multi-MB ESPI/CSV.
  const header = 'IntervalStart,IntervalEnd,DurationSeconds,UsageKWh\n';
  const rows: string[] = [];
  const startMs = new Date(start).getTime();
  // One sample row every 6 hours so the file stays small but shows real shape.
  const step = 6 * 60 * 60 * 1000;
  const endMs = new Date(end).getTime();
  for (let t = startMs; t < endMs; t += step) {
    const s = new Date(t).toISOString();
    const e = new Date(t + step).toISOString();
    // Plausible kWh per 6h bucket: 1.4–4.2 (29 kWh/day average household)
    const kwh = (1.4 + Math.random() * 2.8).toFixed(3);
    rows.push(`${s},${e},${step / 1000},${kwh}`);
  }
  return header + rows.join('\n') + '\n';
}

function fmtXml(start: string, end: string): string {
  // Minimal ESPI-flavored skeleton — meraki's API returns a full atom feed
  // wrapping IntervalBlock elements. This is illustrative, not standards-clean.
  const startMs = new Date(start).getTime();
  const endMs = new Date(end).getTime();
  const step = 6 * 60 * 60 * 1000;
  const blocks: string[] = [];
  for (let t = startMs; t < endMs; t += step) {
    const kwh = (1.4 + Math.random() * 2.8).toFixed(3);
    blocks.push(
      `    <IntervalReading><timePeriod><duration>${step / 1000}</duration><start>${t / 1000}</start></timePeriod><value>${kwh}</value></IntervalReading>`,
    );
  }
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<feed xmlns="http://www.w3.org/2005/Atom">',
    `  <title>Energy Usage from ${start} to ${end}</title>`,
    `  <id>urn:uuid:${crypto.randomUUID()}</id>`,
    '  <entry>',
    '    <IntervalBlock>',
    blocks.join('\n'),
    '    </IntervalBlock>',
    '  </entry>',
    '</feed>',
    '',
  ].join('\n');
}

function downloadFile(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export default function GreenButtonPage() {
  const cycles = useMemo<BillingCycle[]>(() => generateBillingCycles(), []);
  const [mode, setMode] = useState<RangeMode>('cycle');
  const [cycleIdx, setCycleIdx] = useState(0); // most recent
  const [customStart, setCustomStart] = useState(cycles[0].intervalStartDate);
  const [customEnd, setCustomEnd] = useState(cycles[0].intervalEndDate);
  const [format, setFormat] = useState<FileFormat>('XML');
  const [status, setStatus] = useState<{ kind: 'idle' | 'error' | 'success'; msg: string }>({
    kind: 'idle',
    msg: '',
  });
  const [exporting, setExporting] = useState(false);

  function effectiveRange(): { start: string; end: string } {
    if (mode === 'cycle') {
      const c = cycles[cycleIdx];
      return { start: c.intervalStartDate, end: c.intervalEndDate };
    }
    return { start: customStart, end: customEnd };
  }

  function onExport() {
    setStatus({ kind: 'idle', msg: '' });
    const { start, end } = effectiveRange();
    if (!start || !end) {
      setStatus({ kind: 'error', msg: 'Please pick a valid From and To date.' });
      return;
    }
    if (new Date(end) < new Date(start)) {
      setStatus({ kind: 'error', msg: 'The To date must be on or after the From date.' });
      return;
    }
    if (daysBetween(start, end) > DAYS_IN_13_MONTHS) {
      setStatus({
        kind: 'error',
        msg: 'Date range cannot exceed 13 months. Please narrow your selection.',
      });
      return;
    }

    setExporting(true);
    // Simulate a moment of "checking for gaps" so the button state is visible.
    setTimeout(() => {
      const filename = `energy-usage_${start}_${end}.${format.toLowerCase()}`;
      const content = format === 'XML' ? fmtXml(start, end) : fmtCsv(start, end);
      const mime = format === 'XML' ? 'application/xml' : 'text/csv';
      downloadFile(filename, content, mime);
      setExporting(false);
      setStatus({ kind: 'success', msg: 'Download successful.' });
    }, 600);
  }

  function onCancel() {
    // Match meraki: navigate back to the dashboard.
    window.location.href = '/';
  }

  return (
    <div className="min-h-screen w-full bg-[#FBFBFC] font-sans text-[#1e232e]">
      <Navbar />
      <main className="mx-auto max-w-[1080px] px-4 pt-[25px] pb-[76px]">
        <div className="rounded-md bg-white p-[30px] shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
          {/* Title block */}
          <div>
            <h1 className="text-[24px] font-bold leading-[20px] text-[#2E384D]">
              Download My Data
            </h1>
            <p className="mt-3 text-[12px] text-[#2E384D]">
              (Account ID: <span className="tabular-nums">{ACCOUNT_ID}</span>{' '}
              · Address: {SERVICE_ADDRESS})
            </p>
          </div>

          {/* Disclaimer */}
          <div className="mt-5 rounded border border-[#cdd5e2] bg-[#f4f6fa] p-2.5 text-[13px] text-[#2E384D]">
            By downloading your data, you authorize us to release your usage history in
            a portable format (Green Button). The file you receive may include up to 13
            months of meter readings. We do not share this file with anyone — it is
            generated for your records only.
          </div>

          {/* Section 1 — Select bill period */}
          <p className="pt-10 m-0 text-[16px] font-bold leading-[20px] text-[#2E384D]">
            Select Bill Period
          </p>
          <fieldset className="mt-3" aria-label="Select bill period">
            {/* Cycle dropdown row */}
            <div className="flex flex-col gap-2">
              <label className="flex items-center gap-2 text-[14px] text-[#2E384D]">
                <input
                  type="radio"
                  name="rangeMode"
                  value="cycle"
                  checked={mode === 'cycle'}
                  onChange={() => setMode('cycle')}
                  className="h-4 w-4 accent-[#1d6cdb]"
                />
                <span>Bill Cycle</span>
              </label>
              <div className="ml-6 max-w-[390px]">
                <select
                  value={cycleIdx}
                  disabled={mode !== 'cycle'}
                  onChange={(e) => setCycleIdx(Number(e.target.value))}
                  aria-label="Bill cycle"
                  className="h-10 w-full rounded border border-[#cdd5e2] bg-white px-3 text-[14px] text-[#2E384D] disabled:opacity-50"
                >
                  {cycles.map((c, i) => (
                    <option key={c.intervalStartDate} value={i}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Custom date range row */}
            <div className="mt-5 flex flex-col gap-2">
              <label className="flex items-center gap-2 text-[14px] text-[#2E384D]">
                <input
                  type="radio"
                  name="rangeMode"
                  value="custom"
                  checked={mode === 'custom'}
                  onChange={() => setMode('custom')}
                  className="h-4 w-4 accent-[#1d6cdb]"
                />
                <span>Date Range</span>
              </label>
              <div className="ml-6 flex gap-3">
                <div className="w-[155px]">
                  <p className="m-0 mt-1 mb-1.5 text-[14px] font-bold text-[#2E384D]">From</p>
                  <input
                    type="date"
                    value={customStart}
                    disabled={mode !== 'custom'}
                    min={cycles[cycles.length - 1].intervalStartDate}
                    max={customEnd}
                    onChange={(e) => setCustomStart(e.target.value)}
                    className="h-8 w-full rounded border border-[#cdd5e2] bg-white px-2 text-[14px] text-[#2E384D] disabled:opacity-50"
                  />
                </div>
                <div className="w-[155px]">
                  <p className="m-0 mt-1 mb-1.5 text-[14px] font-bold text-[#2E384D]">To</p>
                  <input
                    type="date"
                    value={customEnd}
                    disabled={mode !== 'custom'}
                    min={customStart}
                    max={cycles[0].intervalEndDate}
                    onChange={(e) => setCustomEnd(e.target.value)}
                    className="h-8 w-full rounded border border-[#cdd5e2] bg-white px-2 text-[14px] text-[#2E384D] disabled:opacity-50"
                  />
                </div>
              </div>
            </div>
          </fieldset>

          {/* Section 2 — File format */}
          <p className="pt-10 m-0 text-[16px] font-bold leading-[20px] text-[#2E384D]">
            Select Data Download Format
          </p>
          <fieldset className="mt-3 flex gap-4" aria-label="Select data download format">
            {(['XML', 'CSV'] as const).map((f) => (
              <label key={f} className="flex items-center gap-2 text-[14px] text-[#2E384D]">
                <input
                  type="radio"
                  name="format"
                  value={f}
                  checked={format === f}
                  onChange={() => setFormat(f)}
                  className="h-4 w-4 accent-[#1d6cdb]"
                />
                <span>{f}</span>
              </label>
            ))}
          </fieldset>

          {/* Footer — Cancel + Export */}
          <div className="mt-8 flex items-center gap-4">
            <button
              type="button"
              onClick={onCancel}
              className="h-8 w-[180px] rounded border border-[#1d6cdb] bg-white text-[14px] text-[#1d6cdb] hover:bg-[#f4f6fa]"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={onExport}
              disabled={exporting}
              className="h-8 w-[180px] rounded border border-[#1d6cdb] bg-[#1d6cdb] text-[14px] text-white hover:bg-[#1a4fbb] disabled:cursor-not-allowed disabled:bg-[#cdd5e2] disabled:border-[#cdd5e2]"
            >
              {exporting ? 'Preparing…' : 'Export'}
            </button>
            {status.kind !== 'idle' && (
              <span
                className={[
                  'ml-3 text-[14px]',
                  status.kind === 'error' ? 'text-[#c0413a]' : 'text-[#1f9b6a]',
                ].join(' ')}
              >
                {status.msg}
              </span>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
