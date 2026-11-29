# Almanac

** Almanac *, a date-driven discovery app. For any given date, the app assembles a multi-source briefing: what happened in history, what the sky looked like, what the weather was, who was born. The user can navigate across dates and save discoveries they find interesting.

## Running it

All you need is Docker or Podman. Node isn't required for this.

```bash
git clone https://github.com/sijarice/mn-almanac.git
cd mn-almanac
docker compose up        # or: podman compose up
```

Then open http://localhost:8080.

The NASA key is optional. Without one the app uses NASA's `DEMO_KEY`, which is rate limited to around 30 requests per hour. To use your own key, copy `.env.example` to `.env` and fill in `VITE_NASA_API_KEY` before starting. After changing code or the key, rebuild with `docker compose up --build`.

### Without Docker

You'll need Node 22 or newer.

```bash
npm ci
npm run dev            # http://localhost:5173
npm run lint
npm run format:check
npm run test:run       # or npm test for watch mode
npm run build
```

## Tests

Tests are written with Vitest and React Testing Library and live in `src/__tests__`. I focused on the parts where a bug would be easy to miss when clicking around: the date helpers (invalid dates, leap years, daylight saving changes) and bookmarks (saving and removing, staying in sync across buttons, surviving a reload, broken data in storage, filtering, clearing).

## Decisions

### APIs

I went with Wikipedia On This Day, Open-Meteo and NASA APOD. For weather I use the forecast API for the last week and up to 15 days ahead, and the archive API for anything older, back to 1940. I started with only the forecast API, but it only goes back about three months and its oldest days come back half empty, so older dates had no weather at all. The location comes from the browser and is rounded to roughly 1 km. I turn it into a city name with BigDataCloud's free endpoint, and if location access is blocked the app falls back to Sarajevo.

APOD gave me some trouble. Right now NASA's API returns a generic "NASA Science" entry with their logo for most dates instead of the actual picture. I detect that and show "no picture" rather than presenting the logo as the image of the day.

### Data fetching, loading and errors

Everything the app shows comes from public APIs and never changes on our side, so I used TanStack Query instead of fetching in effects. The query key holds everything a request depends on, so going back to a date you've already seen is instant. On This Day is cached by month and day only, since the feed is the same for March 15 in any year. Caching also helps a lot with the DEMO_KEY limit. Requests for a date you've already left are cancelled, so clicking through days quickly can't show stale data, and failed requests are retried once (but not 4xx errors).

Each section is wrapped in a `SectionCard` that handles loading, errors and "nothing for this date" the same way. If one API is down, the rest of the page still works.

### Routing and state

The date is part of the URL, so links can be shared and the back button works. Route loaders redirect invalid or out-of-range dates to today before anything renders. Bookmarks are the only state shared across pages, and a small `useSyncExternalStore` store on top of `localStorage` was enough, so I didn't bring in a state library.

### Styling

The briefing uses MUI. The bookmarks page is plain HTML styled with a CSS Module. I turned on MUI's CSS variables so the CSS Module uses the same theme colours and radius.

### Tradeoffs

The NASA key ends up in the JavaScript bundle, because Vite inlines env variables at build time. It stays out of Git, but anyone using the app could find it. Without a backend there's no way around that, and for a free key it's acceptable. Bookmarks only live in the browser they were saved in.

### With more time

- Wikipedia Page Summary previews for events and people, which would also cover for APOD being unreliable right now
- More tests, mainly for `SectionCard`, the date navigator and the weather API switch, plus a couple of end-to-end tests
- Cache past dates forever, since that data can't change
- Dark mode
