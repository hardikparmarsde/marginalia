import type { Editor } from '@tiptap/react';
import { exportMarkdown, exportJson, exportHtml } from '../exporter';

const createMockEditor = (html: string, json: object = {}): Editor =>
  ({
    getHTML: () => html,
    getJSON: () => json,
  }) as unknown as Editor;

let lastClickedDownload = '';
let lastBlobContent = '';

beforeAll(() => {
  // @ts-expect-error — jsdom polyfill
  URL.createObjectURL = jest.fn(() => 'blob:mock');
  // @ts-expect-error — jsdom polyfill
  URL.revokeObjectURL = jest.fn();
  // Intercept click + capture the download attribute before the element is removed
  const origAppend = document.body.appendChild.bind(document.body);
  jest.spyOn(document.body, 'appendChild').mockImplementation((node: unknown) => {
    const el = node as HTMLElement;
    if (el instanceof HTMLAnchorElement && el.hasAttribute('download')) {
      lastClickedDownload = el.getAttribute('download') || '';
    }
    return origAppend(node as Node);
  });
  HTMLAnchorElement.prototype.click = jest.fn();
});

beforeEach(() => {
  lastClickedDownload = '';
  lastBlobContent = '';
});

describe('exportMarkdown', () => {
  it('writes a .md file with the slug of the title', () => {
    const editor = createMockEditor('<h1>Hi</h1><p>Hello <strong>world</strong>.</p>');
    exportMarkdown(editor, 'My doc');
    expect(lastClickedDownload).toBe('my-doc.md');
  });

  it('slugs special characters', () => {
    const editor = createMockEditor('<p>x</p>');
    exportMarkdown(editor, 'Hello, World! 2026');
    expect(lastClickedDownload).toBe('hello-world-2026.md');
  });

  it('falls back to "untitled" for empty titles', () => {
    const editor = createMockEditor('<p>x</p>');
    exportMarkdown(editor, '');
    expect(lastClickedDownload).toBe('untitled.md');
  });
});

describe('exportJson', () => {
  it('writes a .json file', () => {
    const editor = createMockEditor('', { type: 'doc' });
    exportJson(editor, 'My Doc');
    expect(lastClickedDownload).toBe('my-doc.json');
  });
});

describe('exportHtml', () => {
  it('writes an .html file', () => {
    const editor = createMockEditor('<p>test</p>');
    exportHtml(editor, 'Page');
    expect(lastClickedDownload).toBe('page.html');
  });
});
