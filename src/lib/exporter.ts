'use client';

import type { Editor } from '@tiptap/react';

function htmlToMarkdown(html: string): string {
  if (typeof window === 'undefined') return '';
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const walk = (node: Node): string => {
    if (node.nodeType === Node.TEXT_NODE) return node.textContent ?? '';
    if (node.nodeType !== Node.ELEMENT_NODE) return '';
    const el = node as HTMLElement;
    const kids = Array.from(el.childNodes).map(walk).join('');
    switch (el.tagName) {
      case 'H1':
        return `# ${kids}\n\n`;
      case 'H2':
        return `## ${kids}\n\n`;
      case 'H3':
        return `### ${kids}\n\n`;
      case 'P':
        return `${kids}\n\n`;
      case 'STRONG':
      case 'B':
        return `**${kids}**`;
      case 'EM':
      case 'I':
        return `*${kids}*`;
      case 'CODE':
        if (el.parentElement?.tagName === 'PRE') return kids;
        return `\`${kids}\``;
      case 'PRE': {
        const lang = el.querySelector('code')?.getAttribute('class')?.replace('language-', '') ?? '';
        return `\`\`\`${lang}\n${kids}\n\`\`\`\n\n`;
      }
      case 'BLOCKQUOTE':
        return kids
          .split('\n')
          .filter(Boolean)
          .map((l) => `> ${l}`)
          .join('\n') + '\n\n';
      case 'UL':
        return (
          Array.from(el.children)
            .map((c) => `- ${walk(c).trim()}`)
            .join('\n') + '\n\n'
        );
      case 'OL':
        return (
          Array.from(el.children)
            .map((c, i) => `${i + 1}. ${walk(c).trim()}`)
            .join('\n') + '\n\n'
        );
      case 'LI':
        return kids;
      case 'A':
        return `[${kids}](${el.getAttribute('href') ?? ''})`;
      case 'HR':
        return '---\n\n';
      case 'BR':
        return '\n';
      default:
        return kids;
    }
  };
  return walk(doc.body).trim() + '\n';
}

export function exportMarkdown(editor: Editor, title: string) {
  const html = editor.getHTML();
  const md = `# ${title}\n\n${htmlToMarkdown(html)}`;
  const blob = new Blob([md], { type: 'text/markdown' });
  download(blob, `${slugify(title)}.md`);
}

export function exportJson(editor: Editor, title: string) {
  const json = JSON.stringify(editor.getJSON(), null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  download(blob, `${slugify(title)}.json`);
}

export function exportHtml(editor: Editor, title: string) {
  const content = editor.getHTML();
  const safeTitle = escapeHtml(title);
  const html = `<!doctype html><meta charset="utf-8"><title>${safeTitle}</title><article><h1>${safeTitle}</h1>${content}</article>`;
  const blob = new Blob([html], { type: 'text/html' });
  download(blob, `${slugify(title)}.html`);
}

export async function exportPdf(title: string) {
  if (typeof window === 'undefined') return;
  const prevTitle = document.title;
  document.title = title;
  // Defer so React can unmount the command palette / overlays before Chrome
  // snapshots the DOM for the print preview.
  await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
  window.print();
  document.title = prevTitle;
}

function download(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function slugify(s: string) {
  return (
    s
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'untitled'
  );
}

function escapeHtml(s: string) {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
