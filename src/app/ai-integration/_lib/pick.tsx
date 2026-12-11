'use client';

import { createContext, useContext, useMemo, useState } from 'react';
import type { PainId } from '../_content/pains';

const PickContext = createContext<{ pick: PainId | null; setPick: (pick: PainId | null) => void }>({
  pick: null,
  setPick: () => {},
});

/** The visitor's pick in the hero's "What's your mess?" picker, for everything below it. */
export function PickProvider({ children }: { children: React.ReactNode }) {
  const [pick, setPick] = useState<PainId | null>(null);
  const value = useMemo(() => ({ pick, setPick }), [pick]);
  return <PickContext.Provider value={value}>{children}</PickContext.Provider>;
}

/** The visitor's pick (null until they choose, and outside the page) and its setter. */
export function usePick() {
  return useContext(PickContext);
}
