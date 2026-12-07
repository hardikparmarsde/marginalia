'use client';

import { useEffect, useState } from 'react';
import { useDocsStore } from './docs-store';

/**
 * Returns true once Zustand's persist middleware has finished rehydrating
 * from localStorage. Guards against the race where effects run before the
 * store state reflects what's actually in storage.
 */
export function useHydrated(): boolean {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    if (useDocsStore.persist.hasHydrated()) {
      setHydrated(true);
      return;
    }
    const unsub = useDocsStore.persist.onFinishHydration(() => setHydrated(true));
    return unsub;
  }, []);
  return hydrated;
}
