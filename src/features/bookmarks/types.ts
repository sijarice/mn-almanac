export type BookmarkKind = 'event' | 'birth' | 'death' | 'apod';

export interface Bookmark {
  id: string;
  kind: BookmarkKind;
  date: string;
  title: string;
  description?: string;
  url?: string;
  imageUrl?: string;
  savedAt: string;
  year?: number;
}
