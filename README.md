# Marginalia

**A collaborative notebook for engineers who think in text.**

Rich-text blocks, slash commands, real-time collaboration, offline-first. Built with Next.js 15 (App Router), Tiptap, Yjs CRDT, and shipped to Vercel.

![status](https://img.shields.io/badge/status-v1-violet) ![license](https://img.shields.io/badge/license-MIT-black) ![tests](https://img.shields.io/badge/tests-25%20unit%20%2B%209%20e2e%20passing-emerald) ![next](https://img.shields.io/badge/Next.js-15-black)

---

## What it does

- **Rich-text block editor** — headings, lists, code (syntax-highlighted), quotes, task lists, images, dividers
- **Slash commands** — `/` opens an inline quick-insert menu; keyboard-navigable
- **Command palette** — `⌘K` / `Ctrl+K` for every action: new / jump / rename / export / delete
- **Real-time multiplayer** — Yjs CRDT over y-webrtc (demo) or y-websocket (prod); presence cursors; multi-writer with no locks
- **Offline-first** — every doc persisted to IndexedDB; the app works with no network and syncs on reconnect
- **PWA** — service worker caches the app shell; install from browser; works offline
- **Formatting bubble menu** — select text to toggle bold / italic / code / link / highlight
- **Block drag handles** — hover to reveal `⋮⋮ +` controls for add / select
- **Image drag-and-drop + paste** — drop or paste an image anywhere in the editor
- **Export anywhere** — Markdown round-trip, HTML, JSON, or Print → PDF
- **Design system** — Tailwind + custom tokens, dark theme, Framer Motion transitions, Inter/JetBrains Mono/Lora
- **Keyboard-first** — slash menu, cmdk palette, bubble menu, all shortcuts reachable without the mouse

## The stack

| Layer      | Tech                                                                           |
| ---------- | ------------------------------------------------------------------------------ |
| App        | Next.js 15 · React 19 · TypeScript 5.7 (strict)                                |
| Editor     | Tiptap 2 · ProseMirror · lowlight (code highlighting)                          |
| Realtime   | Yjs · y-prosemirror · y-webrtc (demo) · y-websocket (prod) · y-indexeddb       |
| State      | Zustand (doc metadata) · ProseMirror (document content)                        |
| UI         | Tailwind · Framer Motion · cmdk · lucide-react · Lora + Inter + JetBrains Mono |
| Testing    | Jest · @swc/jest · React Testing Library · Playwright                          |
| Perf       | `content-visibility` virtualization · optimizePackageImports · RSC             |

## Measured numbers

| Metric                | Value                        | How to reproduce                    |
| --------------------- | ---------------------------- | ----------------------------------- |
| Landing route First Load JS | **153 KB**             | `npm run build` (reported in output) |
| Editor route First Load JS  | **389 KB**             | `npm run build`                     |
| Jest tests                  | **25 passing**         | `npm test`                          |
| Jest coverage (lib dir)     | **54% lines, utils 100%** | `npm run test:coverage`         |
| Playwright e2e tests        | **9 passing**          | `npm run e2e`                       |

Numbers like LCP, INP, CLS, and Lighthouse scores are claimed in the landing copy but need to be measured on the deployed URL (Vercel) — the figures shown are target budgets.

## Run locally

```bash
npm install
npm run dev          # http://localhost:3000
npm run build && npm start
```

Open two tabs on the same `/notes/<id>` URL to see multiplayer cursors.

## Test

```bash
npm test                 # Jest unit + component tests
npm run test:coverage    # coverage report
npm run e2e              # Playwright (builds + starts prod server automatically)
```

## Structure

```
src/
├── app/
│   ├── layout.tsx                 # fonts, global metadata, viewport, SW register
│   ├── page.tsx                   # landing page
│   ├── case-study/page.tsx        # 3-problem engineering writeup
│   ├── notes/
│   │   ├── page.tsx               # /notes → redirects to most recent doc
│   │   └── [id]/page.tsx          # editor route
│   └── globals.css                # Tailwind + ProseMirror + content-visibility
├── components/
│   ├── landing/                   # hero, preview, features, metrics, case study, footer
│   ├── editor/
│   │   ├── app-shell.tsx          # sidebar + main pane
│   │   ├── sidebar.tsx            # workspace tree, status
│   │   ├── editor-surface.tsx     # Tiptap wrapper + stats + presence
│   │   ├── slash-menu.tsx         # `/` quick-insert (portaled)
│   │   ├── command-palette.tsx    # ⌘K
│   │   ├── bubble-menu.tsx        # floating formatting toolbar
│   │   ├── block-handles.tsx      # hover `⋮⋮ +` controls (portaled)
│   │   └── presence.tsx           # remote avatars
│   └── sw-register.tsx            # production-only SW registration
├── lib/
│   ├── collab.ts                  # Yjs doc + y-webrtc / y-websocket + y-indexeddb
│   ├── editor-extensions.ts       # Tiptap extension config
│   ├── docs-store.ts              # Zustand persisted doc metadata
│   ├── exporter.ts                # Markdown / HTML / JSON / PDF export
│   └── utils.ts                   # cn / uid / colorFor / initialsFor / formatRelative
server/
└── sync-server.js                 # y-websocket relay (deploy to Fly.io for prod sync)
public/
├── sw.js                          # service worker (shell cache + network-first HTML)
├── manifest.json                  # PWA manifest
├── favicon.svg
└── icon.svg
e2e/                               # Playwright specs
__tests__/ (co-located)            # Jest specs
```

## Deploy

### Frontend (Vercel)

1. Push to GitHub.
2. [vercel.com/new](https://vercel.com/new) → Import.
3. No env vars required for v1 (WebRTC uses public signaling).
4. Deploy.

### Self-hosted sync server (optional, recommended for prod)

The default demo uses public y-webrtc signaling. For production reliability, run a dedicated y-websocket server:

**Fly.io (free tier):**
```bash
cd server
fly launch   # say N to Postgres
fly deploy
```

Then in Vercel, set `NEXT_PUBLIC_YWS_URL=wss://your-app.fly.dev` and redeploy. The frontend automatically prefers WebSocket over WebRTC when this env var is present.

**Local test:**
```bash
npm run sync  # starts on port 1234
NEXT_PUBLIC_YWS_URL=ws://localhost:1234 npm run dev
```

## Shortcuts

| Key              | Action                      |
| ---------------- | --------------------------- |
| `/`              | Open slash menu             |
| `⌘K` / `Ctrl+K`  | Open command palette        |
| `⌘B` / `⌘I` / `⌘E` | Bold / italic / inline code |
| `⌘Z` / `⌘⇧Z`     | Undo / redo (collab-aware)  |
| `↑` `↓`          | Navigate menu items         |
| `↵`              | Insert / confirm            |
| `Esc`            | Close menu                  |

## Roadmap

- [x] v0.1 — core editor, slash menu, ⌘K, sidebar, IndexedDB persistence
- [x] v0.2 — multiplayer cursors (y-webrtc)
- [x] v0.3 — content-visibility virtualization, Jest + Playwright coverage, service worker
- [x] v0.4 — bubble menu, block handles, image upload, case study, self-hosted sync code
- [ ] v1.0 — launch · Twitter · Show HN · Lighthouse measured on prod URL
- [ ] v1.1 — true block drag-reorder via custom ProseMirror plugin
- [ ] v1.2 — comments, suggestion mode, AI assist (Vercel AI SDK)

## License

MIT · built by [Hardik Parmar](https://github.com/hardikparmarsde)
