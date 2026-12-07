'use client';

import { motion } from 'framer-motion';

export function Preview() {
  return (
    <section className="max-w-7xl mx-auto px-6 pb-20">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-100px' }}
        transition={{ duration: 0.6 }}
        className="rounded-2xl overflow-hidden border border-zinc-800 bg-bg-elevated shadow-glow"
      >
        <WindowChrome />
        <div className="grid grid-cols-12 min-h-[640px]">
          <Sidebar />
          <EditorPreview />
        </div>
        <StatusBar />
      </motion.div>
    </section>
  );
}

function WindowChrome() {
  return (
    <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-900 bg-bg-elevated">
      <div className="flex items-center gap-2">
        <div className="flex gap-1.5">
          <div className="w-3 h-3 rounded-full bg-red-500/70" />
          <div className="w-3 h-3 rounded-full bg-yellow-500/70" />
          <div className="w-3 h-3 rounded-full bg-green-500/70" />
        </div>
        <span className="font-mono text-xs text-zinc-500 ml-3">
          marginalia.app/notes/architecture-review
        </span>
      </div>
      <div className="flex items-center gap-2">
        <div className="flex -space-x-2">
          <Avatar initials="HP" gradient="from-pink-500 to-orange-500" />
          <Avatar initials="AK" gradient="from-emerald-500 to-teal-500" />
          <Avatar initials="MR" gradient="from-sky-500 to-blue-500" />
        </div>
        <button className="text-2xs font-mono text-zinc-400 border border-zinc-800 hover:border-zinc-700 px-2.5 py-1 rounded transition">
          Share
        </button>
        <button className="text-2xs font-mono text-zinc-400 border border-zinc-800 hover:border-zinc-700 px-2.5 py-1 rounded transition">
          ⌘K
        </button>
      </div>
    </div>
  );
}

function Avatar({ initials, gradient }: { initials: string; gradient: string }) {
  return (
    <div
      className={`w-6 h-6 rounded-full border-2 border-bg-elevated bg-gradient-to-br ${gradient} text-[9px] font-bold flex items-center justify-center text-white`}
    >
      {initials}
    </div>
  );
}

function Sidebar() {
  return (
    <aside className="col-span-3 border-r border-zinc-900 bg-bg p-3 text-sm">
      <div className="flex items-center gap-2 text-xs text-zinc-500 px-2 py-1">
        <span>Workspace</span>
      </div>
      <div className="px-2 py-1.5 rounded-md hover:bg-zinc-900/60 text-zinc-300 text-xs flex items-center gap-2">
        <span className="text-zinc-500">▾</span>
        <span className="text-zinc-400">📁</span>
        Engineering
      </div>
      <div className="pl-6 space-y-0.5 text-xs">
        <div className="px-2 py-1 rounded-md bg-violet-900/20 text-violet-200 flex items-center gap-2 border-l-2 border-violet-500">
          📄 Architecture review
        </div>
        <div className="px-2 py-1 rounded-md hover:bg-zinc-900/60 text-zinc-400 flex items-center gap-2">
          📄 Scaling plan Q1
        </div>
        <div className="px-2 py-1 rounded-md hover:bg-zinc-900/60 text-zinc-400 flex items-center gap-2">
          📄 Incident 2026-11-28
        </div>
        <div className="px-2 py-1 rounded-md hover:bg-zinc-900/60 text-zinc-400 flex items-center gap-2">
          📄 Hiring rubric
        </div>
      </div>
      <div className="px-2 py-1.5 mt-3 rounded-md hover:bg-zinc-900/60 text-zinc-300 text-xs flex items-center gap-2">
        <span className="text-zinc-500">▸</span>
        <span className="text-zinc-400">📁</span>
        Journal
      </div>
      <div className="mt-5 border-t border-zinc-900 pt-4 text-2xs text-zinc-500 px-2 space-y-1.5">
        <SidebarRow label="Status">
          <span className="text-emerald-400 flex items-center gap-1">
            <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full" />
            Online · synced
          </span>
        </SidebarRow>
        <SidebarRow label="Last sync">
          <span className="font-mono">just now</span>
        </SidebarRow>
        <SidebarRow label="Offline cache">
          <span className="font-mono">124 docs · 8.2 MB</span>
        </SidebarRow>
      </div>
    </aside>
  );
}

function SidebarRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between">
      <span>{label}</span>
      {children}
    </div>
  );
}

function EditorPreview() {
  return (
    <main className="col-span-9 relative p-10 overflow-hidden">
      <div className="flex items-center gap-3 text-xs text-zinc-500 mb-6">
        <span>Last edited by Alex · 32 seconds ago</span>
        <span className="text-zinc-700">·</span>
        <span>1,214 words</span>
        <span className="text-zinc-700">·</span>
        <span className="text-emerald-400">● Synced</span>
      </div>
      <h1 className="text-4xl font-bold mb-2 tracking-tight text-white">
        Architecture review — event pipeline v3
      </h1>
      <div className="text-sm text-zinc-500 mb-8 font-serif italic">
        A living document. Written collaboratively with Alex and Mira.
      </div>
      <div className="space-y-3 max-w-2xl">
        <p className="text-[15px] text-zinc-200 leading-relaxed">
          The current pipeline handles{' '}
          <span className="bg-violet-900/40 text-violet-200 px-1 rounded">~3k events/sec</span>{' '}
          across 180+ edge nodes. We&rsquo;re hitting the back-pressure ceiling on the ingest
          side — specifically where fan-out from MQTT bridges stacks against the Postgres write
          path.
        </p>
        <h2 className="text-2xl font-semibold text-zinc-100 pt-3 pb-1">The three bottlenecks</h2>
        <ol className="list-decimal list-inside text-[15px] text-zinc-300 space-y-1.5">
          <li>
            <strong className="text-zinc-100">Ingest</strong> — single-writer-per-partition means
            hot partitions queue.
          </li>
          <li>
            <strong className="text-zinc-100">Fanout</strong> — WebSocket bridge re-serializes JSON
            for every subscriber.
          </li>
          <li>
            <strong className="text-zinc-100">Persistence</strong> — write-amp from the audit log on
            every event.
          </li>
        </ol>
        <div className="bg-[#0a0810] border border-zinc-900 rounded-lg overflow-hidden mt-2">
          <div className="flex items-center justify-between px-3 py-1.5 border-b border-zinc-900 text-2xs font-mono text-zinc-500">
            <span>typescript · ingest/partition.ts</span>
            <span className="hover:text-zinc-300 cursor-pointer">copy</span>
          </div>
          <pre className="font-mono text-[12.5px] text-zinc-300 p-3 leading-[1.6]">
            <span className="text-violet-400">export</span>{' '}
            <span className="text-violet-400">async</span>{' '}
            <span className="text-violet-400">function</span>{' '}
            <span className="text-sky-300">routeEvent</span>(e:{' '}
            <span className="text-amber-300">Event</span>){' {'}
            {'\n  '}
            <span className="text-violet-400">const</span> key = hashPartition(e.deviceId);
            {'\n  '}
            <span className="text-violet-400">await</span> partitions[key].write(e);{' '}
            <span className="text-zinc-600">{'// ⚠ hot partition risk'}</span>
            {'\n  '}bus.publish(<span className="text-emerald-300">&apos;event.raw&apos;</span>, e);
            {'\n}'}
          </pre>
        </div>
        <h2 className="text-2xl font-semibold text-zinc-100 pt-3 pb-1 relative">
          Proposed changes
          <span className="absolute -right-2 top-2 flex items-center gap-1 text-2xs text-white bg-sky-500 px-1.5 py-0.5 rounded-sm animate-cursor-float">
            Mira
          </span>
        </h2>
        <blockquote className="border-l-2 border-violet-500 pl-4 italic text-zinc-400 font-serif">
          &ldquo;Consistency is the currency we spend to buy throughput. Spend it here
          deliberately.&rdquo;
          <div className="text-xs font-mono text-zinc-600 mt-1 not-italic">— Alex, in the margin</div>
        </blockquote>
        <p className="text-[15px] text-zinc-300 leading-relaxed">
          Shift from single-writer to sharded consumer groups, then move the audit stream to an
          append-only log on object storage. Early measurements show{' '}
          <span className="bg-violet-900/40 text-violet-200 px-1 rounded">4.8× headroom</span>{' '}
          before the next ceiling
          <span className="animate-blink inline-block w-[1px] h-[16px] bg-violet-400 align-middle ml-0.5" />
        </p>
      </div>
    </main>
  );
}

function StatusBar() {
  return (
    <div className="border-t border-zinc-900 px-4 py-2 flex items-center justify-between text-2xs font-mono text-zinc-500">
      <div className="flex items-center gap-4">
        <span className="text-emerald-400">● Synced</span>
        <span>Yjs doc: 24.1 KB</span>
        <span>CRDT ops: 4,218</span>
      </div>
      <div className="flex items-center gap-4">
        <span>fps: 60</span>
        <span>INP: 47ms</span>
        <span className="text-violet-400 cursor-pointer hover:text-violet-300">⌘K</span>
      </div>
    </div>
  );
}
