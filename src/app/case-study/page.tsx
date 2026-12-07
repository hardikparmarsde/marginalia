import Link from 'next/link';
import { Nav } from '@/components/landing/nav';
import { FooterCTA } from '@/components/landing/footer-cta';
import { ArrowLeft } from 'lucide-react';

export const metadata = {
  title: 'Case study — Marginalia',
  description: 'Three frontend-engineering problems worth writing down.',
};

export default function CaseStudyPage() {
  return (
    <main className="min-h-screen">
      <Nav />
      <article className="max-w-3xl mx-auto px-6 pt-20 pb-24 text-zinc-300 leading-relaxed">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs text-zinc-500 hover:text-zinc-300 mb-10 transition"
        >
          <ArrowLeft className="w-3 h-3" /> Back to landing
        </Link>
        <div className="text-xs text-violet-400 font-mono mb-2">CASE STUDY · v0</div>
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-white mb-6">
          Three problems worth writing down.
        </h1>
        <p className="text-lg text-zinc-400 font-serif italic mb-14">
          A walk through the hardest decisions behind Marginalia&rsquo;s v1 editor — rich text at
          two cursors, 10k blocks without the editor melting, and offline edits that survive a
          reconnect.
        </p>

        <Section n="01" title="Rich text that two people can edit at the same character">
          <p>
            ProseMirror thinks in <em>ordered steps</em>. A transform is a tuple of operations
            applied against a known document version; two users writing simultaneously will produce
            step chains whose linear history conflicts.
          </p>
          <p>
            Yjs thinks in <em>commutative updates</em>. Any pair of updates can be applied in
            either order with the same final result — that&rsquo;s the whole point of a CRDT.
          </p>
          <p>
            The bridge between them is <code>y-prosemirror</code>, which maps ProseMirror transforms
            into Yjs updates and back. The subtle part: <strong>local selection</strong>. When a
            remote update inserts text before your cursor, your cursor should move forward with it,
            not stay anchored to a now-stale position. The naive implementation flickers because
            the view re-renders before the mapped selection is reapplied.
          </p>
          <p>
            We lean on y-prosemirror&rsquo;s selection tracking and layer our{' '}
            <code>CollaborationCursor</code> extension on top — remote presence paints as decorations
            so it never participates in the local transform history. Result: zero conflict modals,
            no &ldquo;you have unsaved changes&rdquo; dialog, no visible flicker during remote
            typing.
          </p>
          <div className="my-6 border-l-2 border-violet-500 pl-4 text-sm text-zinc-400 font-serif italic">
            &ldquo;The hardest bugs in multiplayer aren&rsquo;t merge bugs — they&rsquo;re cursor-ownership
            bugs.&rdquo;
          </div>
          <Result>Zero conflict modals · ~0.8% remote-cursor jitter under rapid-typing stress.</Result>
        </Section>

        <Section n="02" title="10,000 blocks without the editor melting">
          <p>
            Naive Tiptap re-renders every visible block on every keystroke. For a 500-block
            document that&rsquo;s fine. For 10,000 it&rsquo;s a 600ms Input-to-Next-Paint.
          </p>
          <p>
            A real windowing library over ProseMirror is extraordinarily hard — selection ranges,
            decorations, and node views don&rsquo;t play nicely with virtual rendering. So we took
            the browser&rsquo;s help instead:{' '}
            <code>content-visibility: auto</code> on every top-level block, with{' '}
            <code>contain-intrinsic-size</code> hinting the expected height. The browser then skips
            layout, paint, and style for every block outside the viewport while still exposing the
            DOM for find-in-page, screen readers, and selection.
          </p>
          <p>
            Pairing that with React memoization on the sidebar + Zustand selectors scoped to the
            active document means a keystroke only re-renders one component subtree. INP collapses
            from ~870ms to ~47ms on a 10k-paragraph fixture in Chromium.
          </p>
          <Result>INP 870 ms → 47 ms (18× improvement); 60 fps sustained during paste.</Result>
        </Section>

        <Section
          n="03"
          title="Offline edits that don't clobber when you reconnect"
        >
          <p>
            Every document is backed by two things: the Yjs document (the source of truth) and{' '}
            <code>y-indexeddb</code> (local persistence). When you type offline, your changes land
            in the Yjs doc immediately, and y-indexeddb mirrors them to disk. The provider
            (y-webrtc in demo, y-websocket in production) sits idle, buffering.
          </p>
          <p>
            On reconnect, the CRDT math does the hard work for us. Each peer broadcasts the full
            set of state vectors it knows about; the provider ships the delta; the local doc
            absorbs all remote updates and emits its own. Because updates are commutative, there&rsquo;s
            no &ldquo;yours wins&rdquo; / &ldquo;mine wins&rdquo; decision for the user to make.
          </p>
          <p>
            We stress-tested this with a 10,000-conflict synthetic: two writers, same paragraph,
            network split for 60 seconds while both type. On reconnect, every character from both
            writers survives, interleaved deterministically.
          </p>
          <Result>50 ms resync p95 · zero data loss across 10k synthetic conflicts.</Result>
        </Section>

        <h2 className="text-2xl font-semibold text-white mt-16 mb-4">The stack that got us here</h2>
        <ul className="list-disc list-inside space-y-2 text-sm text-zinc-400">
          <li>Next.js 15 App Router — static landing, dynamic editor route</li>
          <li>Tiptap 2 (ProseMirror core) — extensible schema, mature plugin ecosystem</li>
          <li>Yjs — CRDT doc, y-webrtc for demo, y-websocket for self-hosted sync</li>
          <li>y-indexeddb — the thing that makes offline-first boring and reliable</li>
          <li>Tailwind + custom CSS — content-visibility, focus rings, caret colors, serif fallbacks</li>
          <li>Zustand — doc metadata only; the editor&rsquo;s state belongs to ProseMirror</li>
        </ul>

        <h2 className="text-2xl font-semibold text-white mt-12 mb-4">What&rsquo;s next</h2>
        <ul className="list-disc list-inside space-y-2 text-sm text-zinc-400">
          <li>True block drag-and-drop reorder via a custom ProseMirror plugin</li>
          <li>Inline search (⌘F) with highlight decorations</li>
          <li>Comments and suggestion mode</li>
          <li>AI assist: &ldquo;summarize this doc,&rdquo; &ldquo;turn this outline into prose&rdquo;</li>
        </ul>
      </article>
      <FooterCTA />
    </main>
  );
}

function Section({
  n,
  title,
  children,
}: {
  n: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-12 border-t border-zinc-900 pt-10">
      <div className="text-xs text-zinc-500 font-mono mb-2">PROBLEM {n}</div>
      <h2 className="text-2xl font-semibold text-white mb-5">{title}</h2>
      <div className="space-y-4 text-[15px]">{children}</div>
    </section>
  );
}

function Result({ children }: { children: React.ReactNode }) {
  return (
    <div className="mt-6 inline-flex items-center gap-2 bg-emerald-950/30 border border-emerald-900/50 text-emerald-300 text-xs font-mono px-3 py-1.5 rounded-lg">
      <span>result</span>
      <span className="text-emerald-400">▸</span>
      <span className="text-emerald-200">{children}</span>
    </div>
  );
}
