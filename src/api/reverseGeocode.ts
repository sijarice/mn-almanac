import type { Coordinates } from '../utils/geolocation';

/** BigDataCloud's free client-side endpoint: no key, CORS enabled, meant to be called from browsers. */
const REVERSE_GEOCODE_URL = 'https://api.bigdatacloud.net/data/reverse-geocode-client';

interface ReverseGeocodeResponse {
  city: string;
  locality: string;
  principalSubdivision: string;
  countryName: string;
}

export class ReverseGeocodeError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ReverseGeocodeError';
    this.status = status;
  }
}

/** "City, Country" for `coordinates`, or `null` if the API knows no place there. */
export async function fetchPlaceName(
  coordinates: Coordinates,
  signal?: AbortSignal,
): Promise<string | null> {
  const params = new URLSearchParams({
    latitude: String(coordinates.latitude),
    longitude: String(coordinates.longitude),
    localityLanguage: 'en',
  });
  const response = await fetch(`${REVERSE_GEOCODE_URL}?${params}`, { signal });

  if (!response.ok) {
    throw new ReverseGeocodeError(
      `Failed to look up location (${response.status}).`,
      response.status,
    );
  }

  const data = (await response.json()) as ReverseGeocodeResponse;
  // Empty strings mean "unknown", so `||` (not `??`) falls through to the next level.
  const place = data.city || data.locality || data.principalSubdivision;
  if (!place) return null;
  return data.countryName ? `${place}, ${data.countryName}` : place;
}
