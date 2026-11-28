import { skipToken, useQuery } from '@tanstack/react-query';
import { fetchPlaceName } from '../api/reverseGeocode';
import { DEFAULT_LOCATION } from '../api/weather';
import { getCurrentCoordinates, type Coordinates } from '../utils/geolocation';

export interface UserLocation {
  /** `null` while waiting for the browser's answer. */
  coordinates: Coordinates | null;
  /** "City, Country", or a fallback while the name loads or if it's unknown. */
  name: string;
  /** True when the browser didn't share a position and the default location is used. */
  isDefault: boolean;
}

/**
 * The user's city, detected once per session and shared by every date.
 * The position is stored in React Query (not component state), so it survives `Briefing`
 * remounting on each date change and the permission prompt only appears once.
 */
export function useUserLocation(): UserLocation {
  const position = useQuery({
    queryKey: ['geolocation'],
    queryFn: getCurrentCoordinates,
    staleTime: Infinity,
    gcTime: Infinity,
  });
  const detected = position.data ?? null;

  const place = useQuery({
    queryKey: ['placeName', detected],
    // skipToken: don't run until there are coordinates to look up (and keeps the types non-null).
    queryFn: detected ? ({ signal }) => fetchPlaceName(detected, signal) : skipToken,
    staleTime: Infinity,
  });

  if (position.isPending) {
    return { coordinates: null, name: 'Locating…', isDefault: false };
  }
  if (!detected) {
    return { coordinates: DEFAULT_LOCATION, name: DEFAULT_LOCATION.name, isDefault: true };
  }
  return { coordinates: detected, name: place.data ?? 'Your location', isDefault: false };
}
