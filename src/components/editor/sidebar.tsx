'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ChevronRight, ChevronDown, FileText, Folder, Plus } from 'lucide-react';
import { useDocsStore, type DocMeta } from '@/lib/docs-store';
import { cn, formatRelative } from '@/lib/utils';

export function Sidebar({ activeDocId }: { activeDocId: string | null }) {
  const router = useRouter();
  const docs = useDocsStore((s) => s.docs);
  const order = useDocsStore((s) => s.order);
  const folders = useDocsStore((s) => s.folders);
  const createDoc = useDocsStore((s) => s.createDoc);

  const byFolder = useMemo(() => {
    const m: Record<string, DocMeta[]> = {};
    for (const f of folders) m[f] = [];
    for (const id of order) {
      const d = docs[id];
      if (!d) continue;
      if (!m[d.folder]) m[d.folder] = [];
      m[d.folder].push(d);
    }
    return m;
  }, [docs, order, folders]);

  function handleNew(folder: string) {
    const id = createDoc(folder);
    router.push(`/notes/${id}`);
  }

  return (
    <aside className="w-[260px] shrink-0 border-r border-zinc-900 bg-bg flex flex-col h-full">
      <div className="px-3 py-3 border-b border-zinc-900 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-6 h-6 rounded bg-gradient-to-br from-violet-500 to-fuchsia-600 flex items-center justify-center shadow">
            <span className="font-serif italic text-xs text-white">M</span>
          </div>
          <span className="font-semibold text-sm text-white">Marginalia</span>
        </Link>
        <button
          onClick={() => handleNew(folders[0] ?? 'Engineering')}
          className="text-zinc-500 hover:text-white rounded p-1 transition"
          title="New document (⌘N)"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-2">
        {folders.map((f) => (
          <FolderGroup
            key={f}
            name={f}
            docs={byFolder[f] ?? []}
            activeDocId={activeDocId}
            onNew={() => handleNew(f)}
          />
        ))}
      </div>

      <div className="border-t border-zinc-900 px-3 py-3 text-2xs font-mono text-zinc-500 space-y-1.5">
        <Row label="Status">
          <span className="text-emerald-400 flex items-center gap-1">
            <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full" />
            Local · synced
          </span>
        </Row>
        <Row label="Offline cache">
          <span>{order.length} docs</span>
        </Row>
        <Row label="Shortcuts">
          <span className="text-violet-400">⌘K</span>
        </Row>
      </div>
    </aside>
  );
}

function FolderGroup({
  name,
  docs,
  activeDocId,
  onNew,
}: {
  name: string;
  docs: DocMeta[];
  activeDocId: string | null;
  onNew: () => void;
}) {
  const [open, setOpen] = useState(true);
  return (
    <div className="mb-2">
      <div className="group flex items-center gap-1.5 px-2 py-1 rounded text-xs text-zinc-300 hover:bg-zinc-900/60">
        <button
          onClick={() => setOpen(!open)}
          className="shrink-0 text-zinc-500"
          aria-label={open ? 'collapse' : 'expand'}
        >
          {open ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
        </button>
        <Folder className="w-3.5 h-3.5 text-zinc-500" />
        <span className="flex-1 truncate">{name}</span>
        <button
          onClick={onNew}
          className="opacity-0 group-hover:opacity-100 text-zinc-500 hover:text-white transition"
          title={`New in ${name}`}
        >
          <Plus className="w-3 h-3" />
        </button>
      </div>
      {open && (
        <div className="pl-5 mt-0.5 space-y-0.5">
          {docs.length === 0 && (
            <div className="px-2 py-1 text-2xs text-zinc-600 italic">Empty</div>
          )}
          {docs.map((d) => (
            <Link
              key={d.id}
              href={`/notes/${d.id}`}
              className={cn(
                'px-2 py-1 rounded flex items-center gap-2 text-xs transition',
                d.id === activeDocId
                  ? 'bg-violet-900/20 text-violet-200 border-l-2 border-violet-500'
                  : 'text-zinc-400 hover:bg-zinc-900/60 hover:text-zinc-200',
              )}
              title={`${d.title} · updated ${formatRelative(d.updatedAt)}`}
            >
              <FileText className="w-3 h-3 shrink-0" />
              <span className="truncate">{d.title || 'Untitled'}</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between">
      <span>{label}</span>
      {children}
    </div>
  );
}
