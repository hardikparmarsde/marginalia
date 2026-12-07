'use client';

import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import Link from '@tiptap/extension-link';
import TaskList from '@tiptap/extension-task-list';
import TaskItem from '@tiptap/extension-task-item';
import CodeBlockLowlight from '@tiptap/extension-code-block-lowlight';
import Collaboration from '@tiptap/extension-collaboration';
import CollaborationCursor from '@tiptap/extension-collaboration-cursor';
import Image from '@tiptap/extension-image';
import Dropcursor from '@tiptap/extension-dropcursor';
import Gapcursor from '@tiptap/extension-gapcursor';
import { createLowlight, common } from 'lowlight';
import type { CollabHandle } from './collab';

const lowlight = createLowlight(common);

export function buildExtensions(collab: CollabHandle | null) {
  const base = [
    StarterKit.configure({
      history: collab ? false : undefined,
      codeBlock: false,
      dropcursor: false,
      gapcursor: false,
    }),
    Placeholder.configure({
      placeholder: ({ node }) => {
        if (node.type.name === 'heading') return 'Heading';
        if (node.type.name === 'codeBlock') return '';
        return 'Press / for blocks, or just start writing.';
      },
      emptyEditorClass: 'is-editor-empty',
      showOnlyCurrent: false,
    }),
    Link.configure({
      openOnClick: false,
      autolink: true,
      HTMLAttributes: { class: 'marginalia-link' },
    }),
    TaskList,
    TaskItem.configure({ nested: true }),
    CodeBlockLowlight.configure({
      lowlight,
      defaultLanguage: 'typescript',
    }),
    Image.configure({
      inline: false,
      allowBase64: true,
      HTMLAttributes: { class: 'marginalia-image rounded-lg my-2 max-w-full' },
    }),
    Dropcursor.configure({ color: '#a78bfa', width: 2 }),
    Gapcursor,
  ];

  if (!collab) return base;

  return [
    ...base,
    Collaboration.configure({ document: collab.doc }),
    ...(collab.provider
      ? [
          CollaborationCursor.configure({
            provider: collab.provider,
            render: (user: { name?: string; color?: string }) => {
              const color = user.color || '#a78bfa';
              const rawName = user.name || 'guest';
              // Collapse any name that starts with "user-" / "client-" to just "guest"
              const name = /^(user|client)-/i.test(rawName) ? 'guest' : rawName;

              const cursor = document.createElement('span');
              cursor.classList.add('collaboration-cursor__caret');
              cursor.style.borderColor = color;

              const label = document.createElement('div');
              label.classList.add('collaboration-cursor__label');
              label.style.backgroundColor = color;
              label.textContent = name;
              cursor.appendChild(label);
              return cursor;
            },
          }),
        ]
      : []),
  ];
}
