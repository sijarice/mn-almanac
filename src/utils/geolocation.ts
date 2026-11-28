export interface Coordinates {
  latitude: number;
  longitude: number;
}

/** Stop waiting if the user neither allows nor blocks the permission prompt. */
const TIMEOUT_MS = 10_000;
/** A position up to an hour old is fine for daily weather. */
const MAX_AGE_MS = 60 * 60 * 1000;

/** Two decimals is about 1 km: enough for weather, keeps the exact position private and the cache key stable. */
const round = (value: number) => Math.round(value * 100) / 100;

/**
 * The user's approximate position from the browser, or `null` when it is unavailable,
 * blocked, or the prompt is ignored. Never rejects, so callers can fall back to a default.
 */
export function getCurrentCoordinates(): Promise<Coordinates | null> {
  return new Promise((resolve) => {
    if (!('geolocation' in navigator)) {
      resolve(null);
      return;
    }

    const timer = setTimeout(() => resolve(null), TIMEOUT_MS);

    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        clearTimeout(timer);
        resolve({ latitude: round(coords.latitude), longitude: round(coords.longitude) });
      },
      () => {
        clearTimeout(timer);
        resolve(null);
      },
      { maximumAge: MAX_AGE_MS, timeout: TIMEOUT_MS },
    );
  });
}
