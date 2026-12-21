'use client';

import type { Dispatch, ReactNode, SetStateAction } from 'react';
import { createContext, useContext, useEffect, useMemo, useState } from 'react';

interface WorkspaceChromeContextValue {
  navigationHidden: boolean;
  setNavigationHidden: Dispatch<SetStateAction<boolean>>;
}

const WorkspaceChromeContext = createContext<WorkspaceChromeContextValue | null>(null);

export function WorkspaceChromeProvider({ children }: { children: ReactNode }) {
  const [navigationHidden, setNavigationHidden] = useState(false);
  const value = useMemo(() => ({ navigationHidden, setNavigationHidden }), [navigationHidden]);

  return (
    <WorkspaceChromeContext.Provider value={value}>{children}</WorkspaceChromeContext.Provider>
  );
}

export function useWorkspaceChrome() {
  const context = useContext(WorkspaceChromeContext);
  if (!context) {
    throw new Error('useWorkspaceChrome must be used within a WorkspaceChromeProvider');
  }
  return context;
}

/**
 * Keeps the workspace navigation rail in sync with a collapsible page sidebar.
 * The rail is restored when the page layout unmounts.
 */
export function useWorkspaceNavigationHidden(hidden: boolean) {
  const { setNavigationHidden } = useWorkspaceChrome();

  useEffect(() => {
    setNavigationHidden(hidden);
  }, [hidden, setNavigationHidden]);

  useEffect(() => {
    return () => setNavigationHidden(false);
  }, [setNavigationHidden]);
}
