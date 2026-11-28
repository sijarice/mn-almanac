import { IconButton, Tooltip } from '@mui/material';
import BookmarkIcon from '@mui/icons-material/Bookmark';
import BookmarkBorderIcon from '@mui/icons-material/BookmarkBorder';
import { useBookmarks } from '../../hooks/useBookmarks';
import type { Bookmark } from './types';

interface BookmarkButtonProps {
  bookmark: Omit<Bookmark, 'savedAt'>;
}

/** Saves or removes `bookmark`. Works anywhere: the caller decides what the bookmark contains. */
const BookmarkButton = ({ bookmark }: BookmarkButtonProps) => {
  const { isBookmarked, toggle } = useBookmarks();
  const saved = isBookmarked(bookmark.id);
  const label = saved ? 'Remove from bookmarks' : 'Save to bookmarks';

  return (
    <Tooltip title={label}>
      <IconButton
        aria-label={label}
        aria-pressed={saved}
        color={saved ? 'primary' : 'default'}
        onClick={() => toggle(bookmark)}
      >
        {saved ? <BookmarkIcon /> : <BookmarkBorderIcon />}
      </IconButton>
    </Tooltip>
  );
};

export default BookmarkButton;
