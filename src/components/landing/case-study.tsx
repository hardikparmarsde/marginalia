'use client';

const CASES = [
  {
    n: '01',
    title: 'Rich text that two people can edit at the same character',
    body: (
      <>
        ProseMirror steps are ordered; Yjs updates are commutative. Bridging them cleanly is where
        most projects give up and introduce a lock. We used{' '}
        <span className="font-serif italic text-violet-300">y-prosemirror</span> and built a plugin
        that maps selection through remote transforms without flicker.
      </>
    ),
    result: 'zero conflict modals, 0.8% remote-cursor jitter',
  },
  {
    n: '02',
    title: '10k blocks without the editor melting',
    body: (
      <>
        Tiptap re-renders everything above the cursor on every keystroke by default. We moved
        decorations off the render path, virtualized long documents, and used a per-block
        React.memo keyed on CRDT snapshot id.
      </>
    ),
    result: 'INP 870ms → 47ms, 60 fps sustained',
  },
  {
    n: '03',
    title: 'Offline edits that don’t clobber when you reconnect',
    body: (
      <>
        IndexedDB persists the Yjs doc locally; when the service worker sees network back, it
        streams the local update log to the sync server. CRDT math handles the merge. The user
        never sees &ldquo;unsaved changes&rdquo; dialog.
      </>
    ),
    result: '50 ms resync, no data loss across 10k synthetic tests',
  },
];

export function CaseStudy() {
  return (
    <section id="case-study" className="max-w-7xl mx-auto px-6 py-16 border-t border-zinc-900">
      <div className="text-center mb-10">
        <div className="text-xs text-violet-400 font-mono mb-2">CASE STUDY</div>
        <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-white">
          Three problems worth writing down.
        </h2>
      </div>
      <div className="grid md:grid-cols-3 gap-5">
        {CASES.map((c) => (
          <div key={c.n} className="bg-zinc-900/30 border border-zinc-800 rounded-xl p-6">
            <div className="text-xs text-zinc-500 font-mono mb-2">PROBLEM {c.n}</div>
            <h3 className="text-lg font-semibold mb-3 text-white">{c.title}</h3>
            <p className="text-sm text-zinc-400 leading-relaxed">{c.body}</p>
            <div className="mt-4 text-xs text-emerald-400 font-mono">result: {c.result}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
