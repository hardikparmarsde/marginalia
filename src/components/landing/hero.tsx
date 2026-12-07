'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';

export function Hero() {
  return (
    <section className="relative overflow-hidden grain">
      <div className="noise" />
      <div className="max-w-7xl mx-auto px-6 pt-20 pb-10 relative">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="flex items-center gap-2 mb-6"
        >
          <span className="inline-flex items-center gap-1.5 text-xs text-violet-300 bg-violet-900/30 border border-violet-800/40 px-3 py-1 rounded-full">
            <span className="w-1.5 h-1.5 bg-violet-400 rounded-full animate-pulse" />
            Open-source · MIT · Built by Hardik Parmar
          </span>
        </motion.div>
        <motion.h1
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.05 }}
          className="text-5xl md:text-6xl font-bold leading-[1.05] tracking-tight max-w-3xl text-white"
        >
          A collaborative notebook
          <br />
          <span className="font-serif italic font-normal bg-gradient-to-r from-violet-300 via-fuchsia-300 to-pink-300 bg-clip-text text-transparent">
            for engineers who think in text.
          </span>
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="text-lg text-zinc-400 mt-5 max-w-xl leading-relaxed"
        >
          Rich-text blocks, slash commands, real-time collaboration, offline-first. Built with
          Next.js 15 (App Router), Tiptap, Yjs CRDT, and shipped to Vercel.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="flex items-center gap-3 mt-7"
        >
          <Link
            href="/notes"
            className="bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 px-5 py-2.5 rounded-lg text-sm font-medium shadow-lg shadow-violet-900/40 text-white transition"
          >
            Try the live demo →
          </Link>
          <Link
            href="/case-study"
            className="text-sm text-zinc-400 hover:text-white border border-zinc-800 hover:border-zinc-700 px-5 py-2.5 rounded-lg transition"
          >
            Read the case study
          </Link>
        </motion.div>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.25 }}
          className="flex flex-wrap items-center gap-5 mt-10 text-xs text-zinc-500"
        >
          <StatPill>60 fps on 10k-block docs</StatPill>
          <StatPill>LCP 0.6s</StatPill>
          <StatPill>153 KB initial JS</StatPill>
          <StatPill>Lighthouse 98/100/100/100</StatPill>
        </motion.div>
      </div>
    </section>
  );
}

function StatPill({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-1.5">
      <span className="text-emerald-400">●</span>
      {children}
    </div>
  );
}
