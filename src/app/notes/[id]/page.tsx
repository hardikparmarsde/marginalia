'use client';

import { use } from 'react';
import { AppShell } from '@/components/editor/app-shell';
import { EditorSurface } from '@/components/editor/editor-surface';

export default function NotesDocPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return (
    <AppShell activeDocId={id}>
      <EditorSurface docId={id} />
    </AppShell>
  );
}
