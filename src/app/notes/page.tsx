'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { AppShell } from '@/components/editor/app-shell';
import { useDocsStore } from '@/lib/docs-store';
import { useHydrated } from '@/lib/use-hydrated';

export default function NotesIndexPage() {
  const router = useRouter();
  const hydrated = useHydrated();
  const order = useDocsStore((s) => s.order);
  const createDoc = useDocsStore((s) => s.createDoc);

  useEffect(() => {
    if (!hydrated) return;
    if (order.length > 0) {
      router.replace(`/notes/${order[0]}`);
    } else {
      const id = createDoc();
      router.replace(`/notes/${id}`);
    }
  }, [hydrated, order, router, createDoc]);

  return (
    <AppShell activeDocId={null}>
      <div className="flex-1 flex items-center justify-center text-zinc-500 text-sm">
        Opening your workspace...
      </div>
    </AppShell>
  );
}
