'use client';

import { useEffect, useState } from 'react';
import type { CollabHandle } from '@/lib/collab';
import { initialsFor } from '@/lib/utils';

type Peer = { id: number; name: string; color: string };

export function Presence({ handle }: { handle: CollabHandle | null }) {
  const [peers, setPeers] = useState<Peer[]>([]);

  useEffect(() => {
    if (!handle?.provider) return;
    const aw = handle.provider.awareness;
    const update = () => {
      const list: Peer[] = [];
      aw.getStates().forEach((state, id) => {
        if (id === aw.clientID) return;
        const u = (state as { user?: { name?: string; color?: string } }).user;
        if (!u) return;
        list.push({ id, name: u.name ?? 'anon', color: u.color ?? '#a78bfa' });
      });
      setPeers(list);
    };
    aw.on('change', update);
    update();
    return () => {
      aw.off('change', update);
    };
  }, [handle]);

  return (
    <div className="flex -space-x-2">
      {peers.slice(0, 5).map((p) => (
        <div
          key={p.id}
          className="w-7 h-7 rounded-full border-2 border-bg-elevated text-[10px] font-bold flex items-center justify-center text-white shadow"
          style={{ background: p.color }}
          title={p.name}
        >
          {initialsFor(p.name)}
        </div>
      ))}
      {peers.length > 5 && (
        <div className="w-7 h-7 rounded-full border-2 border-bg-elevated bg-zinc-800 text-[10px] font-bold flex items-center justify-center text-zinc-300">
          +{peers.length - 5}
        </div>
      )}
    </div>
  );
}
