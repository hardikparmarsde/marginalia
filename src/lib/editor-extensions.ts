'use client';

import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import Link from '@tiptap/extension-link';
import TaskList from '@tiptap/extension-task-list';
import TaskItem from '@tiptap/extension-task-item';
import CodeBlockLowlight from '@tiptap/extension-code-block-lowlight';
import Collaboration from '@tiptap/extension-collaboration';
import CollaborationCursor from '@tiptap/extension-collaboration-cursor';
import { createLowlight, common } from 'lowlight';
import type { CollabHandle } from './collab';

const lowlight = createLowlight(common);

export function buildExtensions(collab: CollabHandle | null) {
  const base = [
    StarterKit.configure({
      history: collab ? false : undefined,
      codeBlock: false,
    }),
    Placeholder.configure({
      placeholder: ({ node }) => {
        if (node.type.name === 'heading') return 'Heading';
        return 'Press / for blocks, or just start writing.';
      },
      emptyEditorClass: 'is-editor-empty',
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
  ];

  if (!collab) return base;

  return [
    ...base,
    Collaboration.configure({ document: collab.doc }),
    ...(collab.provider
      ? [
          CollaborationCursor.configure({
            provider: collab.provider,
          }),
        ]
      : []),
  ];
}
