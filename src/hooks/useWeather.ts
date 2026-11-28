import { skipToken, useQuery } from '@tanstack/react-query';
import { fetchWeather } from '../api/weather';
import { todayIso } from '../utils/date';
import type { Coordinates } from '../utils/geolocation';

/**
 * Daily weather for `date` (`YYYY-MM-DD`) at `coordinates`.
 * Stays pending while `coordinates` is `null` (location not known yet).
 * `data` is `null` when the forecast API has no data for that date.
 */
export function useWeather(date: string, coordinates: Coordinates | null) {
  // Part of the key: whether a date is in range depends on today, so a new day means a new entry.
  const today = todayIso();

  return useQuery({
    queryKey: ['weather', date, today, coordinates],
    queryFn: coordinates
      ? ({ signal }) => fetchWeather(date, today, coordinates, signal)
      : skipToken,
  });
}
