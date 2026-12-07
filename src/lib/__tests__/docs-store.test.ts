import { act } from '@testing-library/react';
import { useDocsStore } from '../docs-store';

function resetStore() {
  act(() => {
    useDocsStore.setState({
      docs: {},
      order: [],
      folders: ['Engineering', 'Journal', 'Reading notes'],
      activeId: null,
    });
  });
}

describe('useDocsStore', () => {
  beforeEach(() => {
    localStorage.clear();
    resetStore();
  });

  it('createDoc returns an id and prepends to order', () => {
    const initialLen = useDocsStore.getState().order.length;
    let id = '';
    act(() => {
      id = useDocsStore.getState().createDoc('Journal');
    });
    const state = useDocsStore.getState();
    expect(id).toMatch(/^doc_/);
    expect(state.docs[id].folder).toBe('Journal');
    expect(state.docs[id].title).toBe('Untitled');
    expect(state.order[0]).toBe(id);
    expect(state.order.length).toBe(initialLen + 1);
    expect(state.activeId).toBe(id);
  });

  it('renameDoc updates title and timestamp', async () => {
    let id = '';
    act(() => {
      id = useDocsStore.getState().createDoc();
    });
    const before = useDocsStore.getState().docs[id].updatedAt;
    await new Promise((r) => setTimeout(r, 5));
    act(() => {
      useDocsStore.getState().renameDoc(id, 'A new title');
    });
    const after = useDocsStore.getState().docs[id];
    expect(after.title).toBe('A new title');
    expect(after.updatedAt).toBeGreaterThan(before);
  });

  it('deleteDoc removes from docs, order, and clears activeId if active', () => {
    let id = '';
    act(() => {
      id = useDocsStore.getState().createDoc();
    });
    act(() => {
      useDocsStore.getState().deleteDoc(id);
    });
    const state = useDocsStore.getState();
    expect(state.docs[id]).toBeUndefined();
    expect(state.order.includes(id)).toBe(false);
    expect(state.activeId).toBe(null);
  });

  it('updateMeta patches partial fields', () => {
    let id = '';
    act(() => {
      id = useDocsStore.getState().createDoc();
    });
    act(() => {
      useDocsStore.getState().updateMeta(id, { words: 123 });
    });
    expect(useDocsStore.getState().docs[id].words).toBe(123);
  });
});
