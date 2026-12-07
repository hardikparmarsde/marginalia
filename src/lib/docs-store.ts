'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { uid } from './utils';

export type DocMeta = {
  id: string;
  title: string;
  folder: string;
  createdAt: number;
  updatedAt: number;
  words: number;
  preview?: string;
};

type Store = {
  docs: Record<string, DocMeta>;
  order: string[];
  folders: string[];
  activeId: string | null;
  createDoc: (folder?: string) => string;
  upsertStub: (id: string, folder?: string) => void;
  deleteDoc: (id: string) => void;
  renameDoc: (id: string, title: string) => void;
  updateMeta: (id: string, patch: Partial<DocMeta>) => void;
  setActive: (id: string | null) => void;
  touch: (id: string) => void;
};

const SEED_FOLDERS = ['Engineering', 'Journal', 'Reading notes'];

function seedDocs(): { docs: Record<string, DocMeta>; order: string[] } {
  const now = Date.now();
  const seeds: Omit<DocMeta, 'id'>[] = [
    {
      title: 'Welcome to Marginalia',
      folder: 'Engineering',
      createdAt: now - 1000 * 60 * 60 * 24,
      updatedAt: now - 1000 * 60 * 60,
      words: 420,
    },
    {
      title: 'Architecture review — event pipeline v3',
      folder: 'Engineering',
      createdAt: now - 1000 * 60 * 60 * 2,
      updatedAt: now - 1000 * 60,
      words: 1214,
    },
    {
      title: 'Scaling plan Q1',
      folder: 'Engineering',
      createdAt: now - 1000 * 60 * 60 * 72,
      updatedAt: now - 1000 * 60 * 60 * 24,
      words: 638,
    },
  ];
  const docs: Record<string, DocMeta> = {};
  const order: string[] = [];
  for (const s of seeds) {
    const id = uid('doc_');
    docs[id] = { id, ...s };
    order.push(id);
  }
  return { docs, order };
}

export const useDocsStore = create<Store>()(
  persist(
    (set, get) => ({
      docs: {},
      order: [],
      folders: SEED_FOLDERS,
      activeId: null,

      createDoc: (folder = 'Engineering') => {
        const id = uid('doc_');
        const now = Date.now();
        const doc: DocMeta = {
          id,
          title: 'Untitled',
          folder,
          createdAt: now,
          updatedAt: now,
          words: 0,
        };
        set((s) => ({
          docs: { ...s.docs, [id]: doc },
          order: [id, ...s.order],
          activeId: id,
        }));
        return id;
      },

      upsertStub: (id, folder = 'Engineering') => {
        set((s) => {
          if (s.docs[id]) return s;
          const now = Date.now();
          const doc: DocMeta = {
            id,
            title: 'Shared document',
            folder,
            createdAt: now,
            updatedAt: now,
            words: 0,
          };
          return {
            docs: { ...s.docs, [id]: doc },
            order: [id, ...s.order],
            activeId: id,
          };
        });
      },

      deleteDoc: (id) => {
        set((s) => {
          const rest = { ...s.docs };
          delete rest[id];
          return {
            docs: rest,
            order: s.order.filter((x) => x !== id),
            activeId: s.activeId === id ? null : s.activeId,
          };
        });
      },

      renameDoc: (id, title) => {
        set((s) => ({
          docs: {
            ...s.docs,
            [id]: { ...s.docs[id], title, updatedAt: Date.now() },
          },
        }));
      },

      updateMeta: (id, patch) => {
        set((s) => ({
          docs: { ...s.docs, [id]: { ...s.docs[id], ...patch } },
        }));
      },

      setActive: (id) => set({ activeId: id }),

      touch: (id) => {
        const d = get().docs[id];
        if (!d) return;
        set((s) => ({
          docs: { ...s.docs, [id]: { ...d, updatedAt: Date.now() } },
        }));
      },
    }),
    {
      name: 'marginalia-docs',
      storage: createJSONStorage(() => localStorage),
      onRehydrateStorage: () => (state) => {
        if (state && state.order.length === 0) {
          const seeded = seedDocs();
          state.docs = seeded.docs;
          state.order = seeded.order;
        }
      },
    },
  ),
);
