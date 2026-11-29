import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Bookmark } from '../features/bookmarks/types';

const STORAGE_KEY = 'mn-almanac:bookmarks:v1';

const event: Omit<Bookmark, 'savedAt'> = {
  id: 'event:1990:Gorbachev is elected',
  kind: 'event',
  date: '2024-03-15',
  year: 1990,
  title: 'Gorbachev is elected',
};

const stored = (): Bookmark[] =>
  JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]') as Bookmark[];

/**
 * The store reads localStorage once, when its module is first imported, and then keeps the list in
 * memory. Importing a fresh copy per test gives every test a clean store, and doing it after writing
 * to localStorage simulates reloading the page.
 */
async function loadBookmarkButton() {
  vi.resetModules();
  const module = await import('../features/bookmarks/BookmarkButton');
  return module.default;
}

describe('BookmarkButton', () => {
  let BookmarkButton: Awaited<ReturnType<typeof loadBookmarkButton>>;

  beforeEach(async () => {
    BookmarkButton = await loadBookmarkButton();
  });

  it('starts unsaved', () => {
    render(<BookmarkButton bookmark={event} />);

    const button = screen.getByRole('button', { name: 'Save to bookmarks' });
    expect(button).toHaveAttribute('aria-pressed', 'false');
  });

  it('saves on click and stores the bookmark with a timestamp', async () => {
    const user = userEvent.setup();
    render(<BookmarkButton bookmark={event} />);

    await user.click(screen.getByRole('button', { name: 'Save to bookmarks' }));

    expect(screen.getByRole('button', { name: 'Remove from bookmarks' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(stored()).toEqual([{ ...event, savedAt: expect.any(String) }]);
  });

  it('removes on a second click', async () => {
    const user = userEvent.setup();
    render(<BookmarkButton bookmark={event} />);

    await user.click(screen.getByRole('button', { name: 'Save to bookmarks' }));
    await user.click(screen.getByRole('button', { name: 'Remove from bookmarks' }));

    expect(screen.getByRole('button', { name: 'Save to bookmarks' })).toBeInTheDocument();
    expect(stored()).toEqual([]);
  });

  it('keeps every button for the same item in sync', async () => {
    // e.g. the same event on the date page and on the bookmarks page.
    const user = userEvent.setup();
    render(
      <>
        <BookmarkButton bookmark={event} />
        <BookmarkButton bookmark={event} />
      </>,
    );

    const [first] = screen.getAllByRole('button', { name: 'Save to bookmarks' });
    await user.click(first!);

    expect(screen.getAllByRole('button', { name: 'Remove from bookmarks' })).toHaveLength(2);
  });

  it('shows bookmarks saved in an earlier session as saved', async () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([{ ...event, savedAt: '2024-01-01' }]));
    BookmarkButton = await loadBookmarkButton(); // "reload the page"

    render(<BookmarkButton bookmark={event} />);

    expect(screen.getByRole('button', { name: 'Remove from bookmarks' })).toBeInTheDocument();
  });

  it('treats corrupted storage as no bookmarks instead of crashing', async () => {
    localStorage.setItem(STORAGE_KEY, '{not json');
    BookmarkButton = await loadBookmarkButton();

    render(<BookmarkButton bookmark={event} />);

    expect(screen.getByRole('button', { name: 'Save to bookmarks' })).toBeInTheDocument();
  });
});
