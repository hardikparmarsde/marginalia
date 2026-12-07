'use client';

import Link from 'next/link';
import { Star } from 'lucide-react';

export function Nav() {
  return (
    <nav className="sticky top-0 z-40 backdrop-blur-xl bg-bg/80 border-b border-zinc-900">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-10">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-fuchsia-600 flex items-center justify-center font-bold shadow-lg shadow-violet-900/40">
              <span className="font-serif italic text-lg text-white">M</span>
            </div>
            <div>
              <div className="font-semibold text-sm leading-none text-white">Marginalia</div>
              <div className="text-2xs text-zinc-500 leading-none mt-1 font-mono">
                v0.1 · collaborative notebook
              </div>
            </div>
          </Link>
          <div className="hidden md:flex items-center gap-7 text-sm text-zinc-400">
            <a href="#features" className="hover:text-white transition">Product</a>
            <a href="#stack" className="hover:text-white transition">Under the hood</a>
            <Link href="/case-study" className="hover:text-white transition">Case study</Link>
            <a
              href="https://github.com/hardikparmarsde/marginalia"
              target="_blank"
              rel="noreferrer"
              className="hover:text-white transition flex items-center gap-1.5"
            >
              GitHub
              <span className="font-mono text-xs text-zinc-500 flex items-center gap-0.5">
                <Star className="w-3 h-3" />0
              </span>
            </a>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/notes"
            className="bg-white text-zinc-900 px-4 py-1.5 rounded-lg text-sm font-medium hover:bg-zinc-100 transition"
          >
            Open the app →
          </Link>
        </div>
      </div>
    </nav>
  );
}
