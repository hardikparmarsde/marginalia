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
    <div className="flex h-screen w-screen overflow-hidden">
      <Sidebar activeDocId={activeDocId} />
      <div className="flex-1 min-w-0 flex flex-col">{children}</div>
    </div>
  );
}
