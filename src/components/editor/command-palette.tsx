'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Command } from 'cmdk';
import {
  FileText,
  Plus,
  Download,
  Trash2,
  ArrowLeft,
  Printer,
  Pencil,
} from 'lucide-react';
import { useDocsStore } from '@/lib/docs-store';
import type { Editor } from '@tiptap/react';
import { exportMarkdown, exportJson, exportHtml, exportPdf } from '@/lib/exporter';

type Props = {
  editor: Editor | null;
  activeId: string | null;
  onRename?: () => void;
};

export function CommandPalette({ editor, activeId, onRename }: Props) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const docs = useDocsStore((s) => s.docs);
  const order = useDocsStore((s) => s.order);
  const createDoc = useDocsStore((s) => s.createDoc);
  const deleteDoc = useDocsStore((s) => s.deleteDoc);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if ((k === 'k' && (e.metaKey || e.ctrlKey)) || e.key === 'F1') {
        e.preventDefault();
        setOpen((o) => !o);
      }
      if (e.key === 'Escape' && open) setOpen(false);
    };
    window.addEventListener('keydown', down);
    return () => window.removeEventListener('keydown', down);
  }, [open]);

  const activeDoc = activeId ? docs[activeId] : null;

  function go(id: string) {
    setOpen(false);
    router.push(`/notes/${id}`);
  }

  function newDoc() {
    const id = createDoc();
    setOpen(false);
    router.push(`/notes/${id}`);
  }

  function deleteCurrent() {
    if (!activeDoc) return;
    if (!confirm(`Delete "${activeDoc.title}"? This cannot be undone.`)) return;
    deleteDoc(activeDoc.id);
    setOpen(false);
    router.push('/notes');
  }

  if (!open) return null;

  return (
    <div
      data-print-hide
      className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] bg-black/60 backdrop-blur-sm"
      onClick={() => setOpen(false)}
    >
      <div onClick={(e) => e.stopPropagation()}>
        <Command
          className="w-[540px] max-w-[90vw] rounded-xl overflow-hidden border border-zinc-800 bg-[#141019] shadow-2xl"
          loop
        >
          <div className="border-b border-zinc-900">
            <Command.Input
              autoFocus
              placeholder="Type a command or search..."
              className="w-full px-4 py-3 bg-transparent text-sm text-white placeholder-zinc-500 outline-none"
            />
          </div>
          <Command.List className="max-h-[420px] overflow-y-auto p-2 text-sm">
            <Command.Empty className="px-3 py-6 text-center text-xs text-zinc-500">
              No results found.
            </Command.Empty>

            <Command.Group heading="Actions" className="text-2xs font-mono text-zinc-500 px-2 pt-1 pb-1.5">
              <Item onSelect={newDoc} icon={Plus} shortcut="⌘N">
                New document
              </Item>
              {activeDoc && editor && (
                <>
                  <Item onSelect={() => { setOpen(false); onRename?.(); }} icon={Pencil}>
                    Rename this document
                  </Item>
                  <Item
                    onSelect={() => {
                      setOpen(false);
                      exportMarkdown(editor, activeDoc.title);
                    }}
                    icon={Download}
                  >
                    Export as Markdown
                  </Item>
                  <Item
                    onSelect={() => {
                      setOpen(false);
                      exportHtml(editor, activeDoc.title);
                    }}
                    icon={Download}
                  >
                    Export as HTML
                  </Item>
                  <Item
                    onSelect={() => {
                      setOpen(false);
                      exportJson(editor, activeDoc.title);
                    }}
                    icon={Download}
                  >
                    Export as JSON
                  </Item>
                  <Item
                    onSelect={() => {
                      setOpen(false);
                      exportPdf(activeDoc.title);
                    }}
                    icon={Printer}
                  >
                    Print / Save as PDF
                  </Item>
                  <Item onSelect={deleteCurrent} icon={Trash2} danger>
                    Delete this document
                  </Item>
                </>
              )}
              <Item onSelect={() => { setOpen(false); router.push('/'); }} icon={ArrowLeft}>
                Back to landing page
              </Item>
            </Command.Group>

            {order.length > 0 && (
              <Command.Group heading="Jump to document" className="text-2xs font-mono text-zinc-500 px-2 pt-3 pb-1.5">
                {order.map((id) => {
                  const d = docs[id];
                  if (!d) return null;
                  return (
                    <Item key={id} onSelect={() => go(id)} icon={FileText}>
                      <span className="text-zinc-500 text-2xs mr-1">{d.folder} /</span>
                      {d.title}
                    </Item>
                  );
                })}
              </Command.Group>
            )}
          </Command.List>
          <div className="px-3 py-2 border-t border-zinc-900 flex items-center justify-between text-2xs font-mono text-zinc-500">
            <span>↑↓ navigate · ↵ select · esc close</span>
            <span>⌘K</span>
          </div>
        </Command>
      </div>
    </div>
  );
}

function Item({
  children,
  onSelect,
  icon: Icon,
  shortcut,
  danger,
}: {
  children: React.ReactNode;
  onSelect: () => void;
  icon: React.ComponentType<{ className?: string }>;
  shortcut?: string;
  danger?: boolean;
}) {
  return (
    <Command.Item
      onSelect={onSelect}
      className={`flex items-center gap-2.5 px-2.5 py-1.5 rounded cursor-pointer data-[selected=true]:bg-violet-900/30 ${
        danger
          ? 'text-red-300 data-[selected=true]:text-red-200'
          : 'text-zinc-300 data-[selected=true]:text-white'
      }`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0 opacity-70" />
      <span className="flex-1 truncate">{children}</span>
      {shortcut && (
        <span className="font-mono text-2xs text-zinc-500 border border-zinc-800 px-1.5 py-0.5 rounded">
          {shortcut}
        </span>
      )}
    </Command.Item>
  );
}
