'use client';

import Link from 'next/link';

export function FooterCTA() {
  return (
    <section className="max-w-7xl mx-auto px-6 py-24 border-t border-zinc-900 text-center">
      <h2 className="text-4xl md:text-5xl font-bold tracking-tight max-w-2xl mx-auto leading-tight text-white">
        Six weeks of focused work.
        <br />
        <span className="font-serif italic bg-gradient-to-r from-violet-300 via-fuchsia-300 to-pink-300 bg-clip-text text-transparent">
          A year of career dividends.
        </span>
      </h2>
      <p className="text-zinc-400 mt-5 max-w-lg mx-auto">
        The portfolio artifact that answers &ldquo;what have you shipped&rdquo; without a caveat.
      </p>
      <div className="flex items-center gap-3 justify-center mt-8">
        <Link
          href="/notes"
          className="bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 px-6 py-3 rounded-lg font-medium shadow-lg shadow-violet-900/40 text-white transition"
        >
          Open Marginalia →
        </Link>
      </div>
      <div className="mt-16 pt-8 border-t border-zinc-900 text-xs text-zinc-600 font-mono flex items-center justify-between max-w-3xl mx-auto">
        <span>Built by Hardik Parmar · MIT License</span>
        <a
          href="https://github.com/hardikparmarsde/marginalia"
          target="_blank"
          rel="noreferrer"
          className="hover:text-zinc-400"
        >
          github.com/hardikparmarsde/marginalia
        </a>
      </div>
    </section>
  );
}
