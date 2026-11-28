import { useState } from 'react';
import { Box, Button, Link, Stack, Typography } from '@mui/material';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import type { ApodResponse } from '../../api/apod';
import BookmarkButton from '../bookmarks/BookmarkButton';

/** Lines of the explanation shown before "Read more". */
const COLLAPSED_LINES = 4;

interface ApodContentProps {
  picture: ApodResponse;
}

const ApodContent = ({ picture }: ApodContentProps) => {
  const [expanded, setExpanded] = useState(false);
  // NASA's copyright field sometimes contains line breaks and stray spaces.
  const copyright = picture.copyright?.replace(/\s+/g, ' ').trim();

  return (
    <Stack spacing={2}>
      <ApodMedia picture={picture} />

      <Stack direction="row" spacing={1} sx={{ alignItems: 'flex-start' }}>
        <Box sx={{ flexGrow: 1 }}>
          <Typography variant="subtitle1" component="h3" sx={{ fontWeight: 600 }}>
            {picture.title}
          </Typography>
          {copyright && (
            <Typography variant="body2" color="text.secondary">
              © {copyright}
            </Typography>
          )}
        </Box>
        <BookmarkButton
          bookmark={{
            id: `apod:${picture.date}`,
            kind: 'apod',
            date: picture.date,
            title: picture.title,
            description: picture.explanation,
            url: picture.hdurl ?? picture.url,
            imageUrl: picture.media_type === 'image' ? picture.url : picture.thumbnail_url,
          }}
        />
      </Stack>

      <Box>
        <Typography
          sx={
            expanded
              ? undefined
              : {
                  // Show the first few lines only; the full text stays in the DOM for screen readers.
                  display: '-webkit-box',
                  WebkitLineClamp: COLLAPSED_LINES,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                }
          }
        >
          {picture.explanation}
        </Typography>
        <Button size="small" onClick={() => setExpanded((value) => !value)} sx={{ px: 0 }}>
          {expanded ? 'Show less' : 'Read more'}
        </Button>
      </Box>

      {picture.hdurl && (
        <Link
          href={picture.hdurl}
          target="_blank"
          rel="noopener noreferrer"
          variant="body2"
          sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}
        >
          View full resolution <OpenInNewIcon sx={{ fontSize: 16 }} aria-hidden />
        </Link>
      )}
    </Stack>
  );
};

/** The picture itself: an image, an embedded video, or a link for anything else. */
const ApodMedia = ({ picture }: ApodContentProps) => {
  if (picture.media_type === 'image') {
    return (
      <Box
        component="img"
        src={picture.url}
        alt={picture.title}
        loading="lazy"
        // Capped height so a tall photo doesn't fill the screen; `contain` keeps the whole picture visible.
        sx={{
          display: 'block',
          width: '100%',
          maxHeight: { xs: 240, sm: 320 },
          objectFit: 'contain',
          borderRadius: 1,
        }}
      />
    );
  }

  if (picture.media_type === 'video') {
    return (
      <Box
        component="iframe"
        src={picture.url}
        title={picture.title}
        allowFullScreen
        sx={{ display: 'block', width: '100%', aspectRatio: '16 / 9', border: 0, borderRadius: 1 }}
      />
    );
  }

  return (
    <Link href={picture.url} target="_blank" rel="noopener noreferrer">
      Open today&apos;s media on NASA&apos;s site
    </Link>
  );
};

export default ApodContent;
