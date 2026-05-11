import { create } from 'zustand';

export type CallEntry = {
  id: string;
  peer: string;
  direction: 'in' | 'out';
  status: 'ringing' | 'accepted' | 'declined' | 'missed' | 'ended';
  startedAt: number;
  endedAt?: number;
};

type State = {
  active: CallEntry | null;
  history: CallEntry[];
  startIncoming: (id: string, peer: string) => void;
  accept: () => void;
  decline: () => void;
  end: () => void;
  setHistory: (h: CallEntry[]) => void;
};

export const useCallStore = create<State>((set, get) => ({
  active: null,
  history: [],
  startIncoming: (id, peer) =>
    set({
      active: {
        id,
        peer,
        direction: 'in',
        status: 'ringing',
        startedAt: Date.now(),
      },
    }),
  accept: () => {
    const a = get().active;
    if (!a) return;
    set({ active: { ...a, status: 'accepted' } });
  },
  decline: () => {
    const a = get().active;
    if (!a) return;
    const ended: CallEntry = { ...a, status: 'declined', endedAt: Date.now() };
    set({ active: null, history: [ended, ...get().history].slice(0, 50) });
  },
  end: () => {
    const a = get().active;
    if (!a) return;
    const ended: CallEntry = {
      ...a,
      status: a.status === 'ringing' ? 'missed' : 'ended',
      endedAt: Date.now(),
    };
    set({ active: null, history: [ended, ...get().history].slice(0, 50) });
  },
  setHistory: (h) => set({ history: h }),
}));
