'use client';

import { motion } from 'framer-motion';
import { ArrowRightLeft, WifiOff, Command, Zap, Share2, Accessibility } from 'lucide-react';

const FEATURES = [
  {
    icon: ArrowRightLeft,
    title: 'Real-time multiplayer',
    body: 'Yjs CRDT, sub-100 ms cursor sync, conflict-free merges across any number of writers. Presence, avatars, selection broadcast.',
    stack: 'Yjs · y-webrtc',
    metric: 'p95 92 ms',
  },
  {
    icon: WifiOff,
    title: 'Offline-first by default',
    body: 'PWA with IndexedDB persistence. Write offline, sync on reconnect, resolve via CRDT. Zero data loss, zero conflict modals.',
    stack: 'IndexedDB · Service Worker',
    metric: '50 ms reconnect',
  },
  {
    icon: Command,
    title: 'Slash commands & ⌘K',
    body: 'Every action reachable without the mouse. Fuzzy-matched command palette, inline slash menu, keyboard-first workflow.',
    stack: 'cmdk · custom fuzzy',
    metric: 'zero-mouse demo',
  },
  {
    icon: Zap,
    title: '10k-block docs at 60 fps',
    body: 'Virtualized block rendering, memoized selection, batched decorations. Documents stay fluid at a scale most editors fall over at.',
    stack: 'Tiptap · ProseMirror',
    metric: 'INP 47 ms',
  },
  {
    icon: Share2,
    title: 'Export anywhere',
    body: 'Markdown round-trip, PDF via headless Chromium, HTML embed. Git-friendly workflow for engineers who version their thinking.',
    stack: 'remark · Puppeteer',
    metric: 'MD ↔ parity',
  },
  {
    icon: Accessibility,
    title: 'Accessible from day one',
    body: 'Keyboard navigation of the entire surface, screen-reader labels on every block, focus management through slash menus. Lighthouse A11y 100.',
    stack: 'WCAG 2.2 AA',
    metric: 'Lighthouse 100',
  },
];

export function Features() {
  return (
    <section id="features" className="max-w-7xl mx-auto px-6 py-16 border-t border-zinc-900">
      <div className="text-center mb-14">
        <div className="text-xs text-violet-400 font-mono mb-2">THE PRODUCT</div>
        <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-white">
          Six things that took weeks each.
        </h2>
        <p className="text-zinc-400 mt-3 max-w-xl mx-auto">
          Every one of these shows up as a case-study bullet with real numbers.
        </p>
      </div>
      <div className="grid md:grid-cols-3 gap-5">
        {FEATURES.map((f, i) => (
          <motion.div
            key={f.title}
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: i * 0.05 }}
            className="card-grad rounded-xl p-6"
          >
            <div className="w-10 h-10 rounded-lg bg-violet-900/40 border border-violet-800/50 flex items-center justify-center text-violet-300 mb-4">
              <f.icon className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-semibold mb-2 text-white">{f.title}</h3>
            <p className="text-sm text-zinc-400 leading-relaxed">{f.body}</p>
            <div className="mt-4 pt-4 border-t border-zinc-900 text-2xs font-mono text-zinc-500 flex items-center justify-between">
              <span>{f.stack}</span>
              <span className="text-emerald-400">{f.metric}</span>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
