import { useState, type SyntheticEvent } from 'react';
import {
  Avatar,
  Box,
  Button,
  Link,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Tab,
  Tabs,
} from '@mui/material';
import type { OnThisDayItem, OnThisDayResponse } from '../../api/onThisDay';
import BookmarkButton from '../bookmarks/BookmarkButton';
import type { BookmarkKind } from '../bookmarks/types';

const INITIAL_COUNT = 10;

type Category = keyof OnThisDayResponse;

const CATEGORIES: { value: Category; label: string }[] = [
  { value: 'events', label: 'Events' },
  { value: 'births', label: 'Births' },
  { value: 'deaths', label: 'Deaths' },
];

/** Tab name (plural, from the API) to bookmark kind (singular). */
const CATEGORY_KIND: Record<Category, BookmarkKind> = {
  events: 'event',
  births: 'birth',
  deaths: 'death',
};

interface OnThisDayContentProps {
  feed: OnThisDayResponse;
  /** The briefing date (`YYYY-MM-DD`), stored with bookmarks so they can link back to it. */
  date: string;
}

interface OnThisDayRowProps {
  item: OnThisDayItem;
  kind: BookmarkKind;
  date: string;
}

const OnThisDayRow = ({ item, kind, date }: OnThisDayRowProps) => {
  const page = item.pages.at(0);
  const href = page?.content_urls?.desktop.page;

  return (
    <ListItem
      disableGutters
      alignItems="flex-start"
      secondaryAction={
        <BookmarkButton
          bookmark={{
            // Wikipedia items have no id; year + text is unique and the same on every load.
            id: `${kind}:${item.year}:${item.text}`,
            kind,
            date,
            year: item.year,
            title: item.text,
            description: page?.description,
            url: href,
            imageUrl: page?.thumbnail?.source,
          }}
        />
      }
    >
      <ListItemAvatar>
        <Avatar src={page?.thumbnail?.source} alt="" sx={{ fontSize: '0.75rem' }}>
          {item.year}
        </Avatar>
      </ListItemAvatar>
      <ListItemText
        primary={
          href ? (
            <Link href={href} target="_blank" rel="noopener noreferrer" underline="hover">
              {item.text}
            </Link>
          ) : (
            item.text
          )
        }
        secondary={item.year}
      />
    </ListItem>
  );
};

/** Events, births and deaths in tabs, newest first, with the first few shown until expanded. */
const OnThisDayContent = ({ feed, date }: OnThisDayContentProps) => {
  const [category, setCategory] = useState<Category>('events');
  const [showAll, setShowAll] = useState(false);

  const items = [...feed[category]].sort((a, b) => b.year - a.year);
  const visible = showAll ? items : items.slice(0, INITIAL_COUNT);

  const handleCategoryChange = (_event: SyntheticEvent, value: Category) => {
    setCategory(value);
    setShowAll(false);
  };

  return (
    <>
      <Tabs
        value={category}
        onChange={handleCategoryChange}
        variant="fullWidth"
        sx={{ borderBottom: 1, borderColor: 'divider' }}
      >
        {CATEGORIES.map(({ value, label }) => (
          <Tab key={value} value={value} label={`${label} (${feed[value].length})`} />
        ))}
      </Tabs>

      <List>
        {visible.map((item, index) => (
          <OnThisDayRow
            key={`${item.year}-${index}`}
            item={item}
            kind={CATEGORY_KIND[category]}
            date={date}
          />
        ))}
      </List>

      {items.length > INITIAL_COUNT && (
        <Box sx={{ textAlign: 'center' }}>
          <Button onClick={() => setShowAll((value) => !value)}>
            {showAll ? 'Show less' : `Show all ${items.length}`}
          </Button>
        </Box>
      )}
    </>
  );
};

export default OnThisDayContent;
