'use client';

import { create } from 'zustand';
import type { ChatMessage, FlowName, FlowData, PanelKey } from './types';

// Panels that require a fake 4-second load (mirrors original HTML)
const PANELS_REQUIRING_LOAD = new Set<PanelKey>([
  'solar-dynamic',
  'ev',
  'bill-report',
  'rate-report',
  'optimizer',
]);

interface ChatStore {
  // Chat state
  chatMode: boolean;
  messages: ChatMessage[];
  isTyping: boolean;

  // Persistent left rail. `railPinned` is true while the user has clicked
  // the hamburger to keep the rail in its expanded (240px) state. Transient
  // hover-expansion is local state inside the Rail component, not in the
  // store, since it has no cross-component consumers.
  railPinned: boolean;

  // Panel state
  activePanel: PanelKey | null;
  panelTitle: string;
  panelLoading: boolean;

  // Conversational flow
  flow: FlowName;
  flowStep: number;
  flowData: FlowData;

  // Panel-supplied download handler (set by panels that can export PDF)
  panelDownloadHandler: (() => void | Promise<void>) | null;

  // Actions
  setChatMode: (v: boolean) => void;
  addMessage: (msg: ChatMessage) => void;
  setIsTyping: (v: boolean) => void;
  openPanel: (key: PanelKey, title: string) => void;
  closePanel: () => void;
  toggleRailPin: () => void;
  closeRail: () => void;
  setFlow: (flow: FlowName, step?: number, data?: FlowData) => void;
  advanceFlow: (step: number, data?: Partial<FlowData>) => void;
  resetFlow: () => void;
  setPanelDownloadHandler: (handler: (() => void | Promise<void>) | null) => void;
}

export const useChatStore = create<ChatStore>()((set) => ({
  chatMode: false,
  messages: [],
  isTyping: false,
  activePanel: null,
  panelTitle: '',
  panelLoading: false,
  flow: null,
  flowStep: 0,
  flowData: {},
  panelDownloadHandler: null,
  railPinned: false,

  toggleRailPin: () => set((s) => ({ railPinned: !s.railPinned })),
  closeRail: () => set({ railPinned: false }),
  setChatMode: (v) => set({ chatMode: v }),
  setPanelDownloadHandler: (handler) => set({ panelDownloadHandler: handler }),

  addMessage: (msg) => set((s) => ({ messages: [...s.messages, msg] })),

  setIsTyping: (v) => set({ isTyping: v }),

  openPanel: (key, title) => {
    const needsLoad = PANELS_REQUIRING_LOAD.has(key);
    set({ activePanel: key, panelTitle: title, panelLoading: needsLoad });
    if (needsLoad) {
      setTimeout(() => set({ panelLoading: false }), 4000);
    }
  },

  closePanel: () => set({ activePanel: null, panelTitle: '', panelLoading: false, panelDownloadHandler: null }),

  setFlow: (flow, step = 0, data = {}) => set({ flow, flowStep: step, flowData: data }),

  advanceFlow: (step, data = {}) =>
    set((s) => ({ flowStep: step, flowData: { ...s.flowData, ...data } })),

  resetFlow: () => set({ flow: null, flowStep: 0, flowData: {} }),
}));
