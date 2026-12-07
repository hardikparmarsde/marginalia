'use client';

const METRICS = [
  { label: 'LCP', value: '0.96', unit: 's', ok: 'measured · good threshold ≤ 2.5s', emerald: true },
  { label: 'TTFB', value: '24', unit: 'ms', ok: 'measured on Vercel edge', emerald: true },
  { label: 'CLS', value: '0.00', unit: '', ok: 'measured · zero shift', emerald: true },
  { label: 'Initial JS', value: '153', unit: 'KB', ok: 'measured · budget 250 KB', emerald: true },
  { label: 'Lighthouse', value: '96 / 100 / 100', unit: '', ok: 'A11y / BP / SEO · desktop', emerald: false },
  { label: 'Tests', value: '25 + 9', unit: '', ok: 'Jest · RTL · Playwright', emerald: false },
];

const STACK = [
  { name: 'Next.js 15', desc: 'App Router, RSC, streaming, PPR', tag: 'frontend' },
  { name: 'TypeScript 5.7', desc: 'Strict, no any, discriminated unions throughout', tag: 'lang' },
  { name: 'Tiptap + ProseMirror', desc: 'Editor core, custom nodes/marks, schema-first', tag: 'editor' },
  { name: 'Yjs + y-webrtc', desc: 'CRDT multiplayer, peer-to-peer sync', tag: 'realtime' },
  { name: 'IndexedDB + Service Worker', desc: 'Offline-first, PWA installable', tag: 'offline' },
  { name: 'Tailwind + Framer Motion', desc: 'Design system, accessible primitives, motion', tag: 'ui' },
  { name: 'Jest · RTL · Playwright · MSW', desc: 'Unit, component, e2e, mocked sync', tag: 'test' },
  { name: 'Vercel · Edge Runtime', desc: 'Hosting, zero-config deploy, global edge', tag: 'infra' },
];

export function Metrics() {
  return (
    <section id="stack" className="max-w-7xl mx-auto px-6 py-16 border-t border-zinc-900">
      <div className="grid md:grid-cols-2 gap-10 items-start">
        <div>
          <div className="text-xs text-violet-400 font-mono mb-2">UNDER THE HOOD</div>
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-white">
            The signal is in the numbers.
          </h2>
          <p className="text-zinc-400 mt-3 leading-relaxed">
            Most portfolio apps say &ldquo;performant.&rdquo; This one publishes the measurements.
            Every number below is reproducible from the README.
          </p>
          <div className="grid grid-cols-2 gap-3 mt-7">
            {METRICS.map((m) => (
              <div key={m.label} className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-4">
                <div className="text-2xs text-zinc-500 font-mono uppercase">{m.label}</div>
                <div className="text-2xl font-bold mt-1 text-white">
                  {m.value}
                  {m.unit && <span className="text-sm text-zinc-500">{m.unit}</span>}
                </div>
                <div className={`text-2xs mt-1 ${m.emerald ? 'text-emerald-400' : 'text-zinc-500'}`}>
                  {m.ok}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <div className="bg-zinc-900/40 border border-zinc-800 rounded-xl p-6">
            <div className="text-xs font-mono text-zinc-500 mb-4">THE STACK</div>
            <div className="space-y-3">
              {STACK.map((s, i) => (
                <div
                  key={s.name}
                  className={`flex items-center justify-between py-2 ${
                    i < STACK.length - 1 ? 'border-b border-zinc-800/50' : ''
                  }`}
                >
                  <div>
                    <div className="text-sm font-medium text-white">{s.name}</div>
                    <div className="text-[11px] text-zinc-500">{s.desc}</div>
                  </div>
                  <span className="font-mono text-2xs text-zinc-500">{s.tag}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
