import { useState } from 'react';
import { Link as RouterLink } from 'react-router';
import { useBookmarks } from '../../hooks/useBookmarks';
import { formatLongDate } from '../../utils/date';
import BookmarkButton from './BookmarkButton';
import type { Bookmark, BookmarkKind } from './types';
import styles from './BookmarksPage.module.css';

const KIND_LABELS: Record<BookmarkKind, string> = {
  event: 'Event',
  birth: 'Birth',
  death: 'Death',
  apod: 'Astronomy picture',
};

type Filter = BookmarkKind | 'all';

const FILTERS: { value: Filter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'event', label: 'Events' },
  { value: 'birth', label: 'Births' },
  { value: 'death', label: 'Deaths' },
  { value: 'apod', label: 'Pictures' },
];

const BookmarksPage = () => {
  const { bookmarks, clear } = useBookmarks();
  const [filter, setFilter] = useState<Filter>('all');

  const visible =
    filter === 'all' ? bookmarks : bookmarks.filter((bookmark) => bookmark.kind === filter);

  const handleClear = () => {
    if (window.confirm(`Remove all ${bookmarks.length} bookmarks?`)) clear();
  };

  return (
    <>
      <header className={styles.header}>
        <h1 className={styles.title}>
          Bookmarks
          {bookmarks.length > 0 && <span className={styles.count}>{bookmarks.length}</span>}
        </h1>
        {bookmarks.length > 0 && (
          <button type="button" className={styles.clearButton} onClick={handleClear}>
            Clear all
          </button>
        )}
      </header>

      {bookmarks.length === 0 ? (
        <div className={styles.empty}>
          <p>No bookmarks yet. Save events, people and pictures from any date.</p>
          <RouterLink to="/" className={styles.link}>
            Go to today
          </RouterLink>
        </div>
      ) : (
        <>
          <div className={styles.filters} role="group" aria-label="Filter bookmarks">
            {FILTERS.map(({ value, label }) => (
              <button
                key={value}
                type="button"
                className={styles.filter}
                aria-pressed={filter === value}
                onClick={() => setFilter(value)}
              >
                {label}
              </button>
            ))}
          </div>

          {visible.length === 0 ? (
            <div className={styles.empty}>
              <p>No bookmarks of this kind.</p>
            </div>
          ) : (
            <ul className={styles.grid}>
              {visible.map((bookmark) => (
                <li key={bookmark.id}>
                  <BookmarkCard bookmark={bookmark} />
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </>
  );
};

const BookmarkCard = ({ bookmark }: { bookmark: Bookmark }) => (
  <article className={styles.card}>
    {bookmark.imageUrl && (
      <img className={styles.image} src={bookmark.imageUrl} alt="" loading="lazy" />
    )}

    <div className={styles.body}>
      <div className={styles.meta}>
        <span className={styles.badge}>{KIND_LABELS[bookmark.kind]}</span>
        {bookmark.year !== undefined && <span>{bookmark.year}</span>}
      </div>
      <h2 className={styles.cardTitle}>{bookmark.title}</h2>
      {bookmark.description && <p className={styles.description}>{bookmark.description}</p>}
    </div>

    <footer className={styles.footer}>
      <div className={styles.links}>
        <RouterLink to={`/date/${bookmark.date}`} className={styles.link}>
          {formatLongDate(bookmark.date)}
        </RouterLink>
        {bookmark.url && (
          <a className={styles.link} href={bookmark.url} target="_blank" rel="noopener noreferrer">
            {bookmark.kind === 'apod' ? 'NASA' : 'Wikipedia'}
          </a>
        )}
      </div>
      <BookmarkButton bookmark={bookmark} />
    </footer>
  </article>
);

export default BookmarksPage;
