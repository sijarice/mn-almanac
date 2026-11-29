import { useSyncExternalStore } from 'react';
import type { Bookmark } from '../features/bookmarks/types';

const STORAGE_KEY = 'mn-almanac:bookmarks:v1';

function readBookmarks(): Bookmark[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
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

  const toggle = (item: Omit<Bookmark, 'savedAt'>) =>
    setBookmarks(
      bookmarks.some((bookmark) => bookmark.id === item.id)
        ? bookmarks.filter((bookmark) => bookmark.id !== item.id)
        : [{ ...item, savedAt: new Date().toISOString() }, ...bookmarks],
    );

  const clear = () => setBookmarks([]);

  return { bookmarks: list, isBookmarked, toggle, clear };
}
