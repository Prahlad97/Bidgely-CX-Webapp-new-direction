export type PanelKey =
  | 'solar-dynamic'
  | 'ev'
  | 'bill-report'
  | 'rate-report'
  | 'optimizer'
  | 'bill'
  | 'usage'
  | 'rate';

export interface MessageOption {
  label: string;
  value: string;
  note?: string;
  isReport?: boolean;
}

export interface ReportCard {
  label: string;
  panel: PanelKey;
  panelTitle: string;
}

/** Inline widgets rendered directly inside an assistant chat bubble.
 *  Discriminated by `type`; each variant carries its own data shape. */
export type ChatWidget =
  | {
      type: 'projected-bill';
      current?: number;
      projected?: number;
      progressPct?: number;
    };

export interface ChatMessage {
  id: string;
  role: 'assistant' | 'user';
  text: string;
  options?: MessageOption[];
  reportCard?: ReportCard;
  /** Inline widget rendered inside the assistant bubble (mini chart, KPI, etc.). */
  widget?: ChatWidget;
  /** Panel to open immediately when this message renders */
  openPanel?: { key: PanelKey; title: string };
  timestamp: number;
}

export type FlowName = 'solar' | 'ev' | null;

export interface FlowData {
  // Solar
  roof?: 'small' | 'medium' | 'large';
  shade?: 'none' | 'partial' | 'heavy';
  // EV
  miles?: number;
  charging?: 'home' | 'public';
  [key: string]: unknown;
}
