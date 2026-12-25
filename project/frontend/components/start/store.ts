import { create } from 'zustand';

export type Tab = 'call' | 'packages' | 'questions';

interface Ask {
  tab: Tab;
  /** The package that is already chosen. */
  pick?: string;
  /** Where the visitor came from, such as a project's name. */
  about?: string;
}

interface Start extends Ask {
  open: boolean;
  show: (ask: Ask) => void;
  close: () => void;
}

/** The window for prices, packages and calls. Any button can open it. */
export const useStart = create<Start>((set) => ({
  open: false,
  tab: 'packages',
  show: (ask) => set({ pick: undefined, about: undefined, ...ask, open: true }),
  close: () => set({ open: false }),
}));

/** The same window as a link that can be shared. */
export const startHref = ({ tab, pick }: Ask) =>
  `/services?start=${tab}${pick ? `&pick=${pick}` : ''}#pricing`;
