'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { createPortal } from 'react-dom';
import type { Editor } from '@tiptap/react';
import { GripVertical, Plus } from 'lucide-react';

type HoveredBlock = {
  element: HTMLElement;
  top: number;
  left: number;
  pos: number;
};

export function BlockHandles({
  editor,
  containerRef,
}: {
  editor: Editor | null;
  containerRef: React.RefObject<HTMLDivElement | null>;
}) {
  const [hovered, setHovered] = useState<HoveredBlock | null>(null);
  const handleRef = useRef<HTMLDivElement>(null);

  const findBlock = useCallback(
    (target: HTMLElement): HTMLElement | null => {
      if (!editor || !containerRef.current) return null;
      const proseMirror = containerRef.current.querySelector<HTMLElement>('.ProseMirror');
      if (!proseMirror) return null;
      let el: HTMLElement | null = target;
      while (el && el !== proseMirror) {
        if (el.parentElement === proseMirror) return el;
        el = el.parentElement;
      }
      return null;
    },
    [editor, containerRef],
  );

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !editor) return;

    let rafId = 0;
    const onMove = (e: MouseEvent) => {
      if (handleRef.current?.contains(e.target as Node)) return;
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const block = findBlock(e.target as HTMLElement);
        if (!block) {
          setHovered(null);
          return;
        }
        const rect = block.getBoundingClientRect();
        try {
          const pos = editor.view.posAtDOM(block, 0);
          setHovered({
            element: block,
            top: rect.top + 4,
            left: rect.left - 44,
            pos,
          });
        } catch {
          setHovered(null);
        }
      });
    };

    const onLeave = () => {
      cancelAnimationFrame(rafId);
      setHovered(null);
    };

    container.addEventListener('mousemove', onMove);
    container.addEventListener('mouseleave', onLeave);
    return () => {
      container.removeEventListener('mousemove', onMove);
      container.removeEventListener('mouseleave', onLeave);
      cancelAnimationFrame(rafId);
    };
  }, [editor, containerRef, findBlock]);

  if (!hovered || !editor || typeof document === 'undefined') return null;

  function insertBelow() {
    if (!editor || !hovered) return;
    try {
      const node = editor.view.state.doc.nodeAt(hovered.pos);
      const size = node?.nodeSize ?? 1;
      editor
        .chain()
        .focus()
        .insertContentAt(hovered.pos + size, { type: 'paragraph' })
        .focus(hovered.pos + size + 1)
        .run();
    } catch {
      /* position stale after re-render */
    }
  }

  function selectBlock() {
    if (!editor || !hovered) return;
    try {
      editor.chain().focus().setNodeSelection(hovered.pos).run();
    } catch {
      /* non-selectable node */
    }
  }

  return createPortal(
    <div
      ref={handleRef}
      className="fixed flex items-center gap-0.5 transition-opacity z-30"
      style={{ top: hovered.top, left: Math.max(hovered.left, 0) }}
    >
      <button
        onClick={insertBelow}
        title="Add block below"
        aria-label="Add block below"
        className="p-1 rounded text-zinc-500 hover:text-white hover:bg-zinc-900 transition"
      >
        <Plus className="w-3.5 h-3.5" />
      </button>
      <button
        onClick={selectBlock}
        title="Select block"
        aria-label="Select block"
        className="p-1 rounded text-zinc-500 hover:text-white hover:bg-zinc-900 transition cursor-grab active:cursor-grabbing"
      >
        <GripVertical className="w-3.5 h-3.5" />
      </button>
    </div>,
    document.body,
  );
}
