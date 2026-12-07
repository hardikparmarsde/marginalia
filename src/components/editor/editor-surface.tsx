'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { EditorContent, useEditor } from '@tiptap/react';
import { Share2, Command as CommandIcon, Wifi, WifiOff } from 'lucide-react';
import { connect, type CollabHandle } from '@/lib/collab';
import { buildExtensions } from '@/lib/editor-extensions';
import { useDocsStore } from '@/lib/docs-store';
import { formatRelative } from '@/lib/utils';
import { SlashMenu } from './slash-menu';
import { CommandPalette } from './command-palette';
import { Presence } from './presence';

type Props = {
  docId: string;
};

export function EditorSurface({ docId }: Props) {
  const [mounted, setMounted] = useState(false);
  const [collab, setCollab] = useState<CollabHandle | null>(null);
  const [online, setOnline] = useState(true);
  const [stats, setStats] = useState({ words: 0, ops: 0, bytes: 0 });
  const titleRef = useRef<HTMLHeadingElement>(null);

  const doc = useDocsStore((s) => (s.docs[docId] ?? null));
  const renameDoc = useDocsStore((s) => s.renameDoc);
  const updateMeta = useDocsStore((s) => s.updateMeta);
  const touch = useDocsStore((s) => s.touch);

  useEffect(() => {
    setMounted(true);
    const h = connect(docId);
    setCollab(h);
    return () => {
      // keep handle cached so navigating back is instant; don't destroy here
    };
  }, [docId]);

  useEffect(() => {
    const onOn = () => setOnline(true);
    const onOff = () => setOnline(false);
    setOnline(typeof navigator !== 'undefined' ? navigator.onLine : true);
    window.addEventListener('online', onOn);
    window.addEventListener('offline', onOff);
    return () => {
      window.removeEventListener('online', onOn);
      window.removeEventListener('offline', onOff);
    };
  }, []);

  const extensions = useMemo(() => {
    if (!collab) return buildExtensions(null);
    return buildExtensions(collab);
  }, [collab]);

  const editor = useEditor(
    {
      extensions,
      editorProps: {
        attributes: {
          class: 'focus:outline-none',
          'aria-label': 'Document editor',
        },
      },
      onUpdate: ({ editor }) => {
        const text = editor.getText();
        const words = text.trim().length ? text.trim().split(/\s+/).length : 0;
        setStats((s) => ({ ...s, words }));
        if (doc) {
          updateMeta(doc.id, { words });
          touch(doc.id);
        }
      },
      immediatelyRender: false,
    },
    [collab],
  );

  // live stat tick for CRDT ops/bytes
  useEffect(() => {
    if (!collab) return;
    const id = setInterval(() => {
      setStats((s) => ({
        ...s,
        ops: collab.doc.store.clients.size
          ? Array.from(collab.doc.store.clients.values()).reduce((acc, arr) => acc + arr.length, 0)
          : 0,
        bytes: 0,
      }));
    }, 1500);
    return () => clearInterval(id);
  }, [collab]);

  function handleTitleBlur() {
    if (!doc || !titleRef.current) return;
    const t = titleRef.current.textContent?.trim() || 'Untitled';
    renameDoc(doc.id, t);
  }

  function focusTitle() {
    titleRef.current?.focus();
    const sel = window.getSelection();
    const range = document.createRange();
    if (titleRef.current) {
      range.selectNodeContents(titleRef.current);
      range.collapse(false);
      sel?.removeAllRanges();
      sel?.addRange(range);
    }
  }

  if (!mounted || !doc) {
    return (
      <div className="flex-1 flex items-center justify-center text-zinc-500 text-sm">
        Loading document...
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full bg-bg-elevated">
      {/* header */}
      <div className="flex items-center justify-between px-6 py-3 border-b border-zinc-900">
        <div className="flex items-center gap-3 text-xs text-zinc-500">
          <span className="font-mono">{doc.folder}</span>
          <span className="text-zinc-700">/</span>
          <span className="truncate text-zinc-300">{doc.title}</span>
        </div>
        <div className="flex items-center gap-2">
          <Presence handle={collab} />
          <button
            className="text-2xs font-mono text-zinc-400 border border-zinc-800 hover:border-zinc-700 px-2.5 py-1 rounded transition flex items-center gap-1.5"
            onClick={() => {
              navigator.clipboard.writeText(window.location.href);
            }}
            title="Copy share link"
          >
            <Share2 className="w-3 h-3" /> Share
          </button>
          <button
            className="text-2xs font-mono text-zinc-400 border border-zinc-800 hover:border-zinc-700 px-2.5 py-1 rounded transition flex items-center gap-1.5"
            onClick={() => {
              const ev = new KeyboardEvent('keydown', { key: 'k', metaKey: true });
              window.dispatchEvent(ev);
            }}
          >
            <CommandIcon className="w-3 h-3" /> ⌘K
          </button>
        </div>
      </div>

      {/* editor */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-3xl mx-auto px-10 py-10 relative">
          <div className="flex items-center gap-3 text-xs text-zinc-500 mb-4">
            <span>Updated {formatRelative(doc.updatedAt)}</span>
            <span className="text-zinc-700">·</span>
            <span>{stats.words.toLocaleString()} words</span>
            <span className="text-zinc-700">·</span>
            <span className="text-emerald-400 flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full" />
              {online ? 'Synced' : 'Offline · queued'}
            </span>
          </div>
          <h1
            ref={titleRef}
            contentEditable
            suppressContentEditableWarning
            onBlur={handleTitleBlur}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                titleRef.current?.blur();
                editor?.commands.focus('start');
              }
            }}
            className="text-4xl font-bold mb-8 tracking-tight text-white outline-none empty:before:content-['Untitled'] empty:before:text-zinc-600"
          >
            {doc.title}
          </h1>
          <div className="relative block-handle-anchor">
            <EditorContent editor={editor} />
            <SlashMenu editor={editor} />
          </div>
          <div className="h-32" />
        </div>
      </div>

      {/* status bar */}
      <div className="border-t border-zinc-900 px-4 py-2 flex items-center justify-between text-2xs font-mono text-zinc-500 bg-bg">
        <div className="flex items-center gap-4">
          <span className={online ? 'text-emerald-400' : 'text-amber-400'}>
            {online ? '● Synced' : '● Offline'}
          </span>
          <span>CRDT ops: {stats.ops.toLocaleString()}</span>
          <span>IndexedDB: active</span>
        </div>
        <div className="flex items-center gap-4">
          {online ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
          <span className="text-violet-400 cursor-pointer hover:text-violet-300" onClick={focusTitle}>
            rename
          </span>
        </div>
      </div>

      <CommandPalette editor={editor} activeId={docId} onRename={focusTitle} />
    </div>
  );
}
