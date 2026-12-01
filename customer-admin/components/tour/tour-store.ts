const SEEN_KEY = "ovashap-tour-seen";

export type TourState = { step: number | null; finished: boolean };

const IDLE: TourState = { step: null, finished: false };
let state: TourState = IDLE;
const listeners = new Set<() => void>();

function set(next: TourState) {
  state = next;
  listeners.forEach((listener) => listener());
}

function markSeen() {
  try {
    localStorage.setItem(SEEN_KEY, "1");
  } catch {}
}

export const tourStore = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  get: () => state,
  getServer: () => IDLE,
  start() {
    markSeen();
    set({ step: 0, finished: false });
  },
  go(step: number) {
    set({ ...state, step });
  },
  stop(finished: boolean) {
    markSeen();
    set({ step: null, finished });
  },
  dismissFinished() {
    set({ ...state, finished: false });
  },
  isNew() {
    try {
      return localStorage.getItem(SEEN_KEY) === null;
    } catch {
      return false;
    }
  },
};
