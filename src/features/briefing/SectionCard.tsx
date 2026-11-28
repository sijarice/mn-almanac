import type { ReactNode } from 'react';
import { Alert, CircularProgress, Paper, Stack, Typography } from '@mui/material';
import type { UseQueryResult } from '@tanstack/react-query';

interface SectionCardProps<T> {
  title: string;
  query: UseQueryResult<T | null>;
  /** Message shown when the query succeeds with `null` (the source has nothing for this date). */
  emptyMessage?: string;
  children: (data: T) => ReactNode;
}

/** Card shell for one data source: handles loading / error / no data, renders the data via `children`. */
function SectionCard<T>({
  title,
  query,
  emptyMessage = 'No data for this date.',
  children,
}: SectionCardProps<T>) {
  let content: ReactNode;
  if (query.isPending) {
    content = (
      <Stack direction="row" spacing={1} sx={{ alignItems: 'center', color: 'text.secondary' }}>
        <CircularProgress size={20} />
        <Typography>Loading…</Typography>
      </Stack>
    );
  } else if (query.isError) {
    content = <Alert severity="error">Could not load: {query.error.message}</Alert>;
  } else if (query.data === null) {
    content = <Typography color="text.secondary">{emptyMessage}</Typography>;
  } else {
    content = children(query.data);
  }

  return (
    <Paper component="section" variant="outlined" sx={{ p: { xs: 2, sm: 3 } }}>
      <Typography variant="h6" component="h2" gutterBottom>
        {title}
      </Typography>
      {content}
    </Paper>
  );
}

export default SectionCard;
