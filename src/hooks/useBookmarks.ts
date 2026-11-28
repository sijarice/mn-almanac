import { useSyncExternalStore } from 'react';
import type { Bookmark } from '../features/bookmarks/types';

const STORAGE_KEY = 'mn-almanac:bookmarks:v1';

function readBookmarks(): Bookmark[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
    // Only this app writes this key, so an array is trusted to hold bookmarks.
    return Array.isArray(parsed) ? (parsed as Bookmark[]) : [];
  } catch {
    return [];
  }
}

let bookmarks = readBookmarks();
const listeners = new Set<() => void>();

function setBookmarks(next: Bookmark[]) {
  bookmarks = next;
  listeners.forEach((listener) => listener());
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

const getSnapshot = () => bookmarks;

export function useBookmarks() {
  const list = useSyncExternalStore(subscribe, getSnapshot);

  const isBookmarked = (id: string) => list.some((bookmark) => bookmark.id === id);

  /** Saves `item` (newest first), or removes it if it's already saved. */
  const toggle = (item: Omit<Bookmark, 'savedAt'>) =>
    setBookmarks(
      bookmarks.some((bookmark) => bookmark.id === item.id)
        ? bookmarks.filter((bookmark) => bookmark.id !== item.id)
        : [{ ...item, savedAt: new Date().toISOString() }, ...bookmarks],
    );

  const clear = () => setBookmarks([]);

  return { bookmarks: list, isBookmarked, toggle, clear };
}
