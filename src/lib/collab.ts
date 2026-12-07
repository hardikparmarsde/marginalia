'use client';

import * as Y from 'yjs';
import { IndexeddbPersistence } from 'y-indexeddb';
import { WebrtcProvider } from 'y-webrtc';
import { colorFor } from './utils';

export type Awareness = WebrtcProvider['awareness'];

export type CollabHandle = {
  doc: Y.Doc;
  provider: WebrtcProvider | null;
  persistence: IndexeddbPersistence;
  destroy: () => void;
};

type User = { name: string; color: string };

function loadUser(): User {
  if (typeof window === 'undefined')
    return { name: 'anon', color: '#a78bfa' };
  const raw = localStorage.getItem('marginalia-user');
  if (raw) {
    try {
      return JSON.parse(raw) as User;
    } catch {}
  }
  const adjectives = ['quiet', 'thoughtful', 'nimble', 'curious', 'crisp', 'bright'];
  const nouns = ['owl', 'otter', 'fox', 'wren', 'hare', 'lark'];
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

export function connect(docId: string, enableWebrtc = true): CollabHandle {
  const existing = handles.get(docId);
  if (existing) return existing;

  const doc = new Y.Doc();
  const persistence = new IndexeddbPersistence(`marginalia-${docId}`, doc);

  let provider: WebrtcProvider | null = null;
  if (enableWebrtc && typeof window !== 'undefined') {
    try {
      provider = new WebrtcProvider(`marginalia-${docId}`, doc, {
        signaling: ['wss://signaling.yjs.dev', 'wss://y-webrtc-signaling-eu.herokuapp.com'],
      });
      const user = loadUser();
      provider.awareness.setLocalStateField('user', user);
    } catch (e) {
      console.warn('[marginalia] WebRTC provider failed to init', e);
    }
  }

  const handle: CollabHandle = {
    doc,
    provider,
    persistence,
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
