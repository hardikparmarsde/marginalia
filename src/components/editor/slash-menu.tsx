'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { Editor } from '@tiptap/react';
import {
  Heading1,
  Heading2,
  Heading3,
  Code2,
  Quote,
  List,
  ListOrdered,
  ListChecks,
  Minus,
  Image as ImageIcon,
  Type,
} from 'lucide-react';

type Item = {
  id: string;
  label: string;
  hint: string;
  keywords: string[];
  icon: React.ComponentType<{ className?: string }>;
  run: (e: Editor) => void;
};

const ITEMS: Item[] = [
  {
    id: 'p',
    label: 'Text',
    hint: 'Start writing with plain text',
    keywords: ['paragraph', 'text', 'p'],
    icon: Type,
    run: (e) => e.chain().focus().setParagraph().run(),
  },
  {
    id: 'h1',
    label: 'Heading 1',
    hint: 'Top-level section title',
    keywords: ['heading', 'h1', 'title'],
    icon: Heading1,
    run: (e) => e.chain().focus().toggleHeading({ level: 1 }).run(),
  },
  {
    id: 'h2',
    label: 'Heading 2',
    hint: 'Section title',
    keywords: ['heading', 'h2'],
    icon: Heading2,
    run: (e) => e.chain().focus().toggleHeading({ level: 2 }).run(),
  },
  {
    id: 'h3',
    label: 'Heading 3',
    hint: 'Sub-section',
    keywords: ['heading', 'h3'],
    icon: Heading3,
    run: (e) => e.chain().focus().toggleHeading({ level: 3 }).run(),
  },
  {
    id: 'bullet',
    label: 'Bulleted list',
    hint: 'Simple unordered list',
    keywords: ['list', 'bullet', 'ul'],
    icon: List,
    run: (e) => e.chain().focus().toggleBulletList().run(),
  },
  {
    id: 'ordered',
    label: 'Numbered list',
    hint: 'Ordered list of items',
    keywords: ['list', 'ordered', 'ol', 'number'],
    icon: ListOrdered,
    run: (e) => e.chain().focus().toggleOrderedList().run(),
  },
  {
    id: 'task',
    label: 'Task list',
    hint: 'Checkable items',
    keywords: ['task', 'todo', 'checkbox'],
    icon: ListChecks,
    run: (e) => e.chain().focus().toggleTaskList().run(),
  },
  {
    id: 'code',
    label: 'Code block',
    hint: 'Syntax-highlighted',
    keywords: ['code', 'pre', 'snippet'],
    icon: Code2,
    run: (e) => e.chain().focus().toggleCodeBlock().run(),
  },
  {
    id: 'quote',
    label: 'Quote',
    hint: 'Blockquote with left bar',
    keywords: ['quote', 'blockquote'],
    icon: Quote,
    run: (e) => e.chain().focus().toggleBlockquote().run(),
  },
  {
    id: 'hr',
    label: 'Divider',
    hint: 'Horizontal rule',
    keywords: ['divider', 'hr', 'rule'],
    icon: Minus,
    run: (e) => e.chain().focus().setHorizontalRule().run(),
  },
  {
    id: 'image',
    label: 'Image',
    hint: 'Paste URL after selection',
    keywords: ['image', 'img', 'picture'],
    icon: ImageIcon,
    run: (e) => {
      const url = window.prompt('Image URL');
      if (url) e.chain().focus().insertContent(`<img src="${url}" alt="" />`).run();
    },
  },
];

export function SlashMenu({ editor }: { editor: Editor | null }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [index, setIndex] = useState(0);
  const [coords, setCoords] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const popoverRef = useRef<HTMLDivElement>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ITEMS;
    return ITEMS.filter(
      (it) =>
        it.label.toLowerCase().includes(q) ||
        it.keywords.some((k) => k.includes(q)),
    );
  }, [query]);

  useEffect(() => {
    setIndex(0);
  }, [query, open]);

  useEffect(() => {
    if (!editor) return;
    const compute = () => {
      try {
        const { from } = editor.state.selection;
        const node = editor.state.doc.resolve(from).parent;
        const text = node.textContent;

        const match = text.match(/(?:^|\s)\/(\w*)$/);
        if (!match) {
          setOpen(false);
          setQuery('');
          return;
        }
        setQuery(match[1]);
        setOpen(true);
        const view = editor.view;
        const pos = view.coordsAtPos(from);
        setCoords({ x: pos.left, y: pos.bottom + 4 });
      } catch (e) {
        console.warn('[marginalia] slash menu position failed', e);
      }
    };
    // Defer to next frame so we don't fight the ProseMirror transaction
    const onUpdate = () => {
      requestAnimationFrame(compute);
    };
    editor.on('selectionUpdate', onUpdate);
    editor.on('update', onUpdate);
    return () => {
      editor.off('selectionUpdate', onUpdate);
      editor.off('update', onUpdate);
    };
  }, [editor]);

  useEffect(() => {
    if (!open || !editor) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setIndex((i) => (i + 1) % filtered.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setIndex((i) => (i - 1 + filtered.length) % filtered.length);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        runItem(filtered[index]);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, index, filtered, editor]);

  function runItem(item: Item | undefined) {
    if (!editor || !item) return;
    // delete the "/query" trigger text
    const { from } = editor.state.selection;
    const node = editor.state.doc.resolve(from).parent;
    const text = node.textContent;
    const match = text.match(/(?:^|\s)\/(\w*)$/);
    if (match) {
      const delLen = match[0].startsWith(' ') ? match[0].length - 1 : match[0].length;
      editor
        .chain()
        .focus()
        .deleteRange({ from: from - delLen, to: from })
        .run();
    }
    item.run(editor);
    setOpen(false);
  }

  if (!open || !editor || typeof document === 'undefined') return null;

  return createPortal(
    <div
      ref={popoverRef}
      className="fixed z-50 shadow-slash-menu bg-[#141019] border border-zinc-800 rounded-lg w-[280px] overflow-hidden"
      style={{ left: coords.x, top: coords.y }}
      role="listbox"
      aria-label="Block insert menu"
    >
      <div className="px-3 py-2 border-b border-zinc-900 text-2xs font-mono text-zinc-500 flex items-center justify-between">
        <span>/ Quick insert</span>
        <span>↑↓ to navigate</span>
      </div>
      <div className="py-1 text-sm max-h-[280px] overflow-y-auto">
        {filtered.length === 0 && (
          <div className="px-3 py-3 text-xs text-zinc-500 italic">No matches</div>
        )}
        {filtered.map((it, i) => (
          <button
            key={it.id}
            className={`w-full text-left px-3 py-1.5 flex items-center gap-2.5 ${
              i === index ? 'bg-violet-900/20 text-white' : 'hover:bg-zinc-900/50 text-zinc-300'
            }`}
            onMouseEnter={() => setIndex(i)}
            onClick={() => runItem(it)}
          >
            <div className="w-7 h-7 rounded bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-300">
              <it.icon className="w-3.5 h-3.5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="truncate">{it.label}</div>
              <div className="text-2xs text-zinc-500 truncate">{it.hint}</div>
            </div>
            {i === index && (
              <span className="font-mono text-2xs text-zinc-400 border border-zinc-800 px-1.5 py-0.5 rounded">
                ↵
              </span>
            )}
          </button>
        ))}
      </div>
    </div>,
    document.body,
  );
}
