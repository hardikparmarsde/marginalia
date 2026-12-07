# Marginalia

**A collaborative notebook for engineers who think in text.**

Rich-text blocks, slash commands, real-time collaboration, offline-first. Built with Next.js 15 (App Router), Tiptap, Yjs CRDT, and shipped to Vercel.

![status](https://img.shields.io/badge/status-v0-violet) ![license](https://img.shields.io/badge/license-MIT-black) ![next](https://img.shields.io/badge/Next.js-15-black)

---

## What it does

- **Rich-text block editor** — headings, lists, code (syntax-highlighted), quotes, task lists, dividers, images
- **Slash commands** — `/` opens an inline quick-insert menu; keyboard-navigable
- **Command palette** — `⌘K` / `Ctrl+K` for every action: new doc, jump, export, delete, rename
- **Real-time multiplayer** — Yjs CRDT over y-webrtc; presence cursors; multi-writer with no locks
- **Offline-first** — every doc persisted to IndexedDB; the app works with no network and syncs on reconnect
- **Export anywhere** — Markdown round-trip, HTML, JSON, or Print → PDF
- **Design system** — Tailwind + custom tokens, dark theme, Framer Motion transitions
- **Keyboard-first** — slash menu, cmdk, all shortcuts reachable without the mouse

## The stack

| Layer      | Tech                                                                    |
| ---------- | ----------------------------------------------------------------------- |
| App        | Next.js 15 · React 19 · TypeScript 5.7 (strict)                         |
| Editor     | Tiptap 2 · ProseMirror · lowlight (code highlighting)                   |
| Realtime   | Yjs · y-webrtc (peer-to-peer) · y-indexeddb (offline)                   |
| State      | Zustand (doc metadata)                                                  |
| UI         | Tailwind · Framer Motion · cmdk · lucide-react · Lora + Inter + JetBrains Mono |

## Run locally

```bash
npm install
npm run dev          # http://localhost:3000
npm run build && npm start
```

Open two browser tabs on the same `/notes/<id>` URL to see multiplayer cursors.

## Structure

```
src/
├── app/
│   ├── layout.tsx            # fonts, global metadata, viewport
│   ├── page.tsx              # landing page
│   ├── notes/
│   │   ├── page.tsx          # /notes → redirects to most recent doc
│   │   └── [id]/page.tsx     # editor route
│   └── globals.css           # Tailwind + ProseMirror styles + collab cursor
├── components/
│   ├── landing/              # hero, preview, features, metrics, case study
│   └── editor/               # app shell, sidebar, editor surface, slash menu, ⌘K
└── lib/
    ├── collab.ts             # Yjs doc + y-webrtc + y-indexeddb setup
    ├── editor-extensions.ts  # Tiptap extension config
    ├── docs-store.ts         # Zustand persisted doc metadata
    ├── exporter.ts           # Markdown / HTML / JSON / PDF export
    └── utils.ts              # cn(), uid(), colorFor(), initialsFor()
```

## Deploy to Vercel

1. Push this repo to GitHub.
2. Go to [vercel.com/new](https://vercel.com/new), import the repo.
3. No env vars needed for the v0 demo — y-webrtc uses public signaling servers.
4. Deploy. You get a `*.vercel.app` URL in ~30 seconds.

### Upgrading to self-hosted sync

The default signaling uses public servers (`wss://signaling.yjs.dev`). For production:

- Spin up a `y-websocket` server (free tier on Fly.io or Railway)
- Replace `WebrtcProvider` with `WebsocketProvider` in `src/lib/collab.ts`
- Set `NEXT_PUBLIC_YWS_URL` in Vercel env

## Roadmap

- [x] v0.1 — core editor, slash menu, ⌘K, sidebar, IndexedDB persistence
- [x] v0.2 — multiplayer cursors (y-webrtc)
- [ ] v0.3 — virtualized rendering for 10k-block documents
- [ ] v0.4 — Jest + RTL + Playwright coverage
- [ ] v1.0 — launch · Twitter · Show HN

## Case study (in progress)

Three problems worth writing down:

1. **Rich text that two people can edit at the same character.** ProseMirror steps vs Yjs commutative updates.
2. **10k blocks without the editor melting.** Virtualized blocks + per-block memoization.
3. **Offline edits that don't clobber on reconnect.** CRDT merge + queued update log.

Full writeup at `/case-study` once v0.3 ships.

## License

MIT · built by [Hardik Parmar](https://github.com/hrkumar231)
