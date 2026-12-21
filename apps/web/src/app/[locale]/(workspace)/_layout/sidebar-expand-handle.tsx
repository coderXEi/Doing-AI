import { ChevronRight } from 'lucide-react';

export const SIDEBAR_SHORTCUT_LABEL = 'Ctrl+Alt+,';

interface SidebarExpandHandleProps {
  label: string;
  onClick: () => void;
}

/**
 * A small edge handle used when the whole left side is collapsed.
 * It stays visible without reserving any horizontal space next to the editor.
 */
export function SidebarExpandHandle({ label, onClick }: SidebarExpandHandleProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-keyshortcuts="Control+Alt+Comma"
      title={`${label} (${SIDEBAR_SHORTCUT_LABEL})`}
      className="fixed top-1/2 left-0 z-50 flex h-14 w-7 -translate-y-1/2 items-center justify-center rounded-r-xl border border-l-0 border-neutral-200 bg-white/95 text-neutral-500 shadow-md backdrop-blur transition-colors hover:bg-neutral-100 hover:text-neutral-800 focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none dark:border-neutral-700 dark:bg-neutral-800/95 dark:text-neutral-300 dark:hover:bg-neutral-700 dark:hover:text-neutral-100"
    >
      <ChevronRight className="size-4" aria-hidden="true" />
    </button>
  );
}
