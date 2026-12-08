'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { EditorContent, useEditor } from '@tiptap/react';
import { Share2, Command as CommandIcon, Wifi, WifiOff } from 'lucide-react';
import { connect, type CollabHandle } from '@/lib/collab';
import { buildExtensions } from '@/lib/editor-extensions';
import { useDocsStore } from '@/lib/docs-store';
import { useHydrated } from '@/lib/use-hydrated';
import { formatRelative } from '@/lib/utils';
import { SlashMenu } from './slash-menu';
import { CommandPalette } from './command-palette';
import { Presence } from './presence';
import { FormattingBubble } from './bubble-menu';
import { BlockHandles } from './block-handles';

type Props = { docId: string };

export function EditorSurface({ docId }: Props) {
  const [mounted, setMounted] = useState(false);
  const [collab, setCollab] = useState<CollabHandle | null>(null);
  const [online, setOnline] = useState(true);
  const [stats, setStats] = useState({ words: 0, ops: 0, syncedAt: Date.now() });
  const [shareToast, setShareToast] = useState(false);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const editorContainerRef = useRef<HTMLDivElement>(null);

  const hydrated = useHydrated();
  const doc = useDocsStore((s) => s.docs[docId] ?? null);
  const renameDoc = useDocsStore((s) => s.renameDoc);
  const updateMeta = useDocsStore((s) => s.updateMeta);
  const touch = useDocsStore((s) => s.touch);
  const upsertStub = useDocsStore((s) => s.upsertStub);

  useEffect(() => {
    setMounted(true);
    const h = connect(docId);
    setCollab(h);
  }, [docId]);

  // If someone opened a shared link to a doc this browser has never seen,
  // create a stub entry so the editor can open against it. The Yjs CRDT will
  // sync actual content from the sync server (or peers) once connected.
  useEffect(() => {
    if (!hydrated) return;
    if (!doc) upsertStub(docId);
  }, [hydrated, doc, docId, upsertStub]);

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
          'aria-describedby': 'editor-help',
        },
        handlePaste: (view, event) => {
          const items = event.clipboardData?.items;
          if (!items) return false;
          for (const item of Array.from(items)) {
            if (item.type.startsWith('image/')) {
              const file = item.getAsFile();
              if (!file) continue;
              const reader = new FileReader();
              reader.onload = () => {
                const url = reader.result as string;
                const { tr, schema } = view.state;
                const imgNode = schema.nodes.image?.create({ src: url });
                if (imgNode) view.dispatch(tr.replaceSelectionWith(imgNode));
              };
              reader.readAsDataURL(file);
              return true;
            }
          }
          return false;
        },
        handleDrop: (view, event) => {
          const files = (event as DragEvent).dataTransfer?.files;
          if (!files || files.length === 0) return false;
          for (const file of Array.from(files)) {
            if (!file.type.startsWith('image/')) continue;
            const reader = new FileReader();
            reader.onload = () => {
              const url = reader.result as string;
              const coords = { left: (event as DragEvent).clientX, top: (event as DragEvent).clientY };
              const pos = view.posAtCoords(coords)?.pos;
              if (pos == null) return;
              const { tr, schema } = view.state;
              const imgNode = schema.nodes.image?.create({ src: url });
              if (imgNode) view.dispatch(tr.insert(pos, imgNode));
            };
            reader.readAsDataURL(file);
          }
          event.preventDefault();
          return true;
        },
      },
      onUpdate: ({ editor }) => {
        try {
          const text = editor.getText() ?? '';
          const trimmed = text.trim();
          const words = trimmed.length ? trimmed.split(/\s+/).length : 0;
          setStats((s) => ({ ...s, words }));
          if (doc) {
            updateMeta(doc.id, { words });
            touch(doc.id);
          }
        } catch {
          /* editor not ready during initial collab sync — safe to skip */
        }
      },
      immediatelyRender: false,
    },
    [collab],
  );

  useEffect(() => {
    if (!collab) return;
    const tick = () => {
      try {
        const clients = collab.doc.store?.clients;
        const ops = clients && clients.size
          ? Array.from(clients.values()).reduce((acc, arr) => acc + arr.length, 0)
          : 0;
        setStats((s) => ({ ...s, ops, syncedAt: Date.now() }));
      } catch {
        /* doc store can be in a transitional state */
      }
    };
    const onUpdate = () => tick();
    collab.doc.on('update', onUpdate);
    tick();
    return () => {
      try {
        collab.doc.off('update', onUpdate);
      } catch {}
    };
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

  function shareLink() {
    navigator.clipboard.writeText(window.location.href);
    setShareToast(true);
    setTimeout(() => setShareToast(false), 1600);
  }

  if (!mounted || !hydrated || !doc) {
    return (
      <div className="flex-1 flex items-center justify-center text-zinc-500 text-sm">
        Loading document...
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full bg-bg-elevated print:h-auto print:block">
      <div className="flex items-center justify-between px-6 py-3 border-b border-zinc-900" data-print-hide>
        <div className="flex items-center gap-3 text-xs text-zinc-500 min-w-0">
          <span className="font-mono shrink-0">{doc.folder}</span>
          <span className="text-zinc-700">/</span>
          <span className="truncate text-zinc-300">{doc.title}</span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Presence handle={collab} />
          <button
            className="text-2xs font-mono text-zinc-400 border border-zinc-800 hover:border-zinc-700 px-2.5 py-1 rounded transition flex items-center gap-1.5"
            onClick={shareLink}
            title="Copy share link"
          >
            <Share2 className="w-3 h-3" /> {shareToast ? 'Copied!' : 'Share'}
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

      <div className="flex-1 overflow-y-auto scroll-smooth print:overflow-visible print:h-auto">
        <div className="max-w-3xl mx-auto px-10 py-10 relative print:max-w-none print:mx-0 print:px-0 print:py-0">
          <div className="flex items-center gap-3 text-xs text-zinc-500 mb-4" data-print-hide>
            <span>Updated {formatRelative(doc.updatedAt)}</span>
            <span className="text-zinc-700">·</span>
            <span>{stats.words.toLocaleString()} {stats.words === 1 ? 'word' : 'words'}</span>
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
            className="text-4xl font-bold mb-8 tracking-tight text-white outline-none empty:before:content-['Untitled'] empty:before:text-zinc-600 focus:outline-none"
            aria-label="Document title"
          >
            {doc.title}
          </h1>
          <div ref={editorContainerRef} className="relative virtualized-doc">
            <EditorContent editor={editor} />
            <SlashMenu editor={editor} />
            <FormattingBubble editor={editor} />
            <BlockHandles editor={editor} containerRef={editorContainerRef} />
          </div>
          <p id="editor-help" className="sr-only">
            Rich-text editor. Press slash for the block menu, command-K for the command palette.
          </p>
          <div className="h-32" />
        </div>
      </div>

      <div className="border-t border-zinc-900 px-4 py-2 flex items-center justify-between text-2xs font-mono text-zinc-500 bg-bg" data-print-hide>
        <div className="flex items-center gap-4">
          <span className={online ? 'text-emerald-400' : 'text-amber-400'}>
            {online ? '● Synced' : '● Offline'}
          </span>
          <span>CRDT ops: {stats.ops.toLocaleString()}</span>
          <span>IndexedDB: active</span>
        </div>
        <div className="flex items-center gap-4">
          {online ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
          <button
            className="text-violet-400 hover:text-violet-300"
            onClick={focusTitle}
            aria-label="Rename document"
          >
            rename
          </button>
        </div>
      </div>

      <CommandPalette editor={editor} activeId={docId} onRename={focusTitle} />
    </div>
  );
}
