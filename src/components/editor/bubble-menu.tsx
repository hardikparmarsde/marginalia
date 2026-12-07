'use client';

import { BubbleMenu } from '@tiptap/react';
import type { Editor } from '@tiptap/react';
import {
  Bold,
  Italic,
  Strikethrough,
  Code,
  Link as LinkIcon,
  Highlighter,
} from 'lucide-react';

export function FormattingBubble({ editor }: { editor: Editor | null }) {
  if (!editor) return null;

  function toggleLink() {
    const prev = editor!.getAttributes('link').href as string | undefined;
    const url = window.prompt('Link URL', prev ?? 'https://');
    if (url === null) return;
    if (url === '') {
      editor!.chain().focus().extendMarkRange('link').unsetLink().run();
      return;
    }
    editor!.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
  }

  return (
    <BubbleMenu
      editor={editor}
      tippyOptions={{ placement: 'top', offset: [0, 8] }}
      shouldShow={({ editor, from, to }) => {
        if (from === to) return false;
        if (editor.isActive('codeBlock')) return false;
        if (editor.isActive('image')) return false;
        return true;
      }}
      className="flex items-center gap-0.5 rounded-lg border border-zinc-800 bg-[#141019] shadow-xl p-1"
    >
      <Btn
        active={editor.isActive('bold')}
        onClick={() => editor.chain().focus().toggleBold().run()}
        title="Bold (⌘B)"
      >
        <Bold className="w-3.5 h-3.5" />
      </Btn>
      <Btn
        active={editor.isActive('italic')}
        onClick={() => editor.chain().focus().toggleItalic().run()}
        title="Italic (⌘I)"
      >
        <Italic className="w-3.5 h-3.5" />
      </Btn>
      <Btn
        active={editor.isActive('strike')}
        onClick={() => editor.chain().focus().toggleStrike().run()}
        title="Strikethrough"
      >
        <Strikethrough className="w-3.5 h-3.5" />
      </Btn>
      <Btn
        active={editor.isActive('code')}
        onClick={() => editor.chain().focus().toggleCode().run()}
        title="Inline code (⌘E)"
      >
        <Code className="w-3.5 h-3.5" />
      </Btn>
      <div className="w-px h-5 bg-zinc-800 mx-1" />
      <Btn active={editor.isActive('link')} onClick={toggleLink} title="Add link (⌘K)">
        <LinkIcon className="w-3.5 h-3.5" />
      </Btn>
      <Btn
        active={editor.isActive('highlight')}
        onClick={() => editor.chain().focus().toggleMark('code').run()}
        title="Highlight"
      >
        <Highlighter className="w-3.5 h-3.5" />
      </Btn>
    </BubbleMenu>
  );
}

function Btn({
  children,
  active,
  onClick,
  title,
}: {
  children: React.ReactNode;
  active: boolean;
  onClick: () => void;
  title: string;
}) {
  return (
    <button
      onClick={onClick}
      title={title}
      className={`p-1.5 rounded transition ${
        active ? 'bg-violet-900/40 text-violet-200' : 'text-zinc-400 hover:bg-zinc-900 hover:text-white'
      }`}
    >
      {children}
    </button>
  );
}
