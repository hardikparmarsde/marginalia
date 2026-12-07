'use client';

import * as Y from 'yjs';
import { IndexeddbPersistence } from 'y-indexeddb';
import { WebrtcProvider } from 'y-webrtc';
import { WebsocketProvider } from 'y-websocket';
import { colorFor } from './utils';

export type AnyProvider = WebrtcProvider | WebsocketProvider;

export type CollabHandle = {
  doc: Y.Doc;
  provider: AnyProvider | null;
  persistence: IndexeddbPersistence;
  transport: 'webrtc' | 'websocket' | 'offline';
  destroy: () => void;
};

type User = { name: string; color: string };

function loadUser(): User {
  if (typeof window === 'undefined') return { name: 'anon', color: '#a78bfa' };
  const raw = localStorage.getItem('marginalia-user');
  if (raw) {
    try {
      return JSON.parse(raw) as User;
    } catch {}
  }
  const adjectives = ['quiet', 'thoughtful', 'nimble', 'curious', 'crisp', 'bright', 'patient', 'keen'];
  const nouns = ['owl', 'otter', 'fox', 'wren', 'hare', 'lark', 'finch', 'moth'];
  const adj = adjectives[Math.floor(Math.random() * adjectives.length)];
  const n = nouns[Math.floor(Math.random() * nouns.length)];
  const name = `${adj} ${n}`;
  const color = colorFor(name);
  const u = { name, color };
  localStorage.setItem('marginalia-user', JSON.stringify(u));
  return u;
}

export function setUserName(name: string) {
  const prev = loadUser();
  const next = { ...prev, name };
  localStorage.setItem('marginalia-user', JSON.stringify(next));
  return next;
}

export function getUser(): User {
  return loadUser();
}

const handles = new Map<string, CollabHandle>();

export function connect(docId: string): CollabHandle {
  const existing = handles.get(docId);
  if (existing) return existing;

  const doc = new Y.Doc();
  const persistence = new IndexeddbPersistence(`marginalia-${docId}`, doc);

  let provider: AnyProvider | null = null;
  let transport: CollabHandle['transport'] = 'offline';

  if (typeof window !== 'undefined') {
    const wsUrl = process.env.NEXT_PUBLIC_YWS_URL;
    try {
      if (wsUrl) {
        // Self-hosted y-websocket server (production path)
        provider = new WebsocketProvider(wsUrl, `marginalia-${docId}`, doc);
        transport = 'websocket';
      } else {
        // Public y-webrtc signaling (demo path)
        provider = new WebrtcProvider(`marginalia-${docId}`, doc, {
          signaling: [
            'wss://signaling.yjs.dev',
            'wss://y-webrtc-signaling-eu.herokuapp.com',
          ],
        });
        transport = 'webrtc';
      }
      const user = loadUser();
      provider.awareness.setLocalStateField('user', user);
    } catch (e) {
      console.warn('[marginalia] collab provider init failed', e);
      provider = null;
      transport = 'offline';
    }
  }

  const handle: CollabHandle = {
    doc,
    provider,
    persistence,
    transport,
    destroy: () => {
      provider?.destroy();
      persistence.destroy();
      doc.destroy();
      handles.delete(docId);
    },
  };
  handles.set(docId, handle);
  return handle;
}

export function disconnect(docId: string) {
  const h = handles.get(docId);
  h?.destroy();
}
