import '@testing-library/jest-dom';
import { render, screen, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Sidebar } from '@/components/editor/sidebar';
import { useDocsStore } from '@/lib/docs-store';

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: jest.fn(), replace: jest.fn() }),
}));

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

describe('Sidebar', () => {
  beforeEach(() => {
    localStorage.clear();
    resetStore();
  });

  it('renders the Marginalia brand and folder names', () => {
    render(<Sidebar activeDocId={null} />);
    expect(screen.getByText('Marginalia')).toBeInTheDocument();
    expect(screen.getByText('Engineering')).toBeInTheDocument();
    expect(screen.getByText('Journal')).toBeInTheDocument();
    expect(screen.getByText('Reading notes')).toBeInTheDocument();
  });

  it('renders doc titles from the store', () => {
    act(() => {
      const id = useDocsStore.getState().createDoc('Engineering');
      useDocsStore.getState().renameDoc(id, 'Design doc v1');
    });
    render(<Sidebar activeDocId={null} />);
    expect(screen.getByText('Design doc v1')).toBeInTheDocument();
  });

  it('shows "Empty" when a folder has no docs', () => {
    render(<Sidebar activeDocId={null} />);
    expect(screen.getAllByText('Empty').length).toBe(3);
  });

  it('clicking the + in the header creates a new doc', async () => {
    render(<Sidebar activeDocId={null} />);
    const before = useDocsStore.getState().order.length;
    const newBtn = screen.getByTitle('New document (⌘N)');
    await userEvent.click(newBtn);
    const after = useDocsStore.getState().order.length;
    expect(after).toBe(before + 1);
  });

  it('highlights the active document', () => {
    let id = '';
    act(() => {
      id = useDocsStore.getState().createDoc('Engineering');
      useDocsStore.getState().renameDoc(id, 'Focused doc');
    });
    render(<Sidebar activeDocId={id} />);
    const el = screen.getByText('Focused doc').closest('a');
    expect(el).toHaveClass('bg-violet-900/20');
  });
});
