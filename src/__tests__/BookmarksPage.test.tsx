import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import type { Bookmark } from '../features/bookmarks/types';

const STORAGE_KEY = 'mn-almanac:bookmarks:v1';

const bookmarks: Bookmark[] = [
  {
    id: 'event:1990:Gorbachev',
    kind: 'event',
    date: '2024-03-15',
    year: 1990,
    title: 'Gorbachev is elected President of the Soviet Union',
    url: 'https://en.wikipedia.org/wiki/Mikhail_Gorbachev',
    savedAt: '2024-03-15T10:00:00.000Z',
  },
  {
    id: 'birth:1933:Ginsburg',
    kind: 'birth',
    date: '2024-03-15',
    year: 1933,
    title: 'Ruth Bader Ginsburg, American jurist',
    savedAt: '2024-03-15T10:01:00.000Z',
  },
];

/** Renders the page with `saved` already in localStorage, using a fresh copy of the store (see BookmarkButton.test). */
async function renderPage(saved: Bookmark[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
  vi.resetModules();
  const { default: BookmarksPage } = await import('../features/bookmarks/BookmarksPage');

  render(
    <MemoryRouter>
      <BookmarksPage />
    </MemoryRouter>,
  );
  return userEvent.setup();
}

const cards = () => screen.queryAllByRole('listitem');

describe('BookmarksPage', () => {
  it('shows an empty state with a link back to today', async () => {
    await renderPage([]);

    expect(screen.getByText(/No bookmarks yet/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Go to today' })).toHaveAttribute('href', '/');
  });

  it('lists saved bookmarks with a count and links to their date and source', async () => {
    await renderPage(bookmarks);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Bookmarks2');
    expect(cards()).toHaveLength(2);

    const event = within(cards()[0]!);
    expect(event.getByRole('heading', { name: /Gorbachev/ })).toBeInTheDocument();
    expect(event.getByRole('link', { name: 'Friday, March 15, 2024' })).toHaveAttribute(
      'href',
      '/date/2024-03-15',
    );
    expect(event.getByRole('link', { name: 'Wikipedia' })).toHaveAttribute(
      'href',
      'https://en.wikipedia.org/wiki/Mikhail_Gorbachev',
    );
  });

  it('filters by kind', async () => {
    const user = await renderPage(bookmarks);

    await user.click(screen.getByRole('button', { name: 'Births' }));

    expect(screen.getByRole('button', { name: 'Births' })).toHaveAttribute('aria-pressed', 'true');
    expect(cards()).toHaveLength(1);
    expect(screen.getByText(/Ginsburg/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Pictures' }));

    expect(cards()).toHaveLength(0);
    expect(screen.getByText('No bookmarks of this kind.')).toBeInTheDocument();
  });

  it('removes a single bookmark from its card', async () => {
    const user = await renderPage(bookmarks);

    await user.click(within(cards()[0]!).getByRole('button', { name: 'Remove from bookmarks' }));

    expect(cards()).toHaveLength(1);
    expect(screen.queryByText(/Gorbachev/)).not.toBeInTheDocument();
  });

  it('clears everything only after confirmation', async () => {
    const confirm = vi.spyOn(window, 'confirm');
    const user = await renderPage(bookmarks);

    confirm.mockReturnValueOnce(false);
    await user.click(screen.getByRole('button', { name: 'Clear all' }));
    expect(cards()).toHaveLength(2);

    confirm.mockReturnValueOnce(true);
    await user.click(screen.getByRole('button', { name: 'Clear all' }));
    expect(confirm).toHaveBeenLastCalledWith('Remove all 2 bookmarks?');
    expect(screen.getByText(/No bookmarks yet/)).toBeInTheDocument();
    expect(localStorage.getItem(STORAGE_KEY)).toBe('[]');
  });
});
