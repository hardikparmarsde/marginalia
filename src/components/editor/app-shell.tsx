'use client';

import { Sidebar } from './sidebar';

export function AppShell({
  activeDocId,
  children,
}: {
  activeDocId: string | null;
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-screen w-screen overflow-hidden print:block print:h-auto print:w-auto print:overflow-visible">
      <div data-print-hide>
        <Sidebar activeDocId={activeDocId} />
      </div>
      <div className="flex-1 min-w-0 flex flex-col">{children}</div>
    </div>
  );
}
