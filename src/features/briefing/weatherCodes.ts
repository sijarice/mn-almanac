import type { SvgIconComponent } from '@mui/icons-material';
import AcUnitIcon from '@mui/icons-material/AcUnit';
import CloudIcon from '@mui/icons-material/Cloud';
import FilterDramaIcon from '@mui/icons-material/FilterDrama';
import FoggyIcon from '@mui/icons-material/Foggy';
import GrainIcon from '@mui/icons-material/Grain';
import ThunderstormIcon from '@mui/icons-material/Thunderstorm';
import UmbrellaIcon from '@mui/icons-material/Umbrella';
import WbSunnyIcon from '@mui/icons-material/WbSunny';

interface WeatherDescription {
  label: string;
  Icon: SvgIconComponent;
}

/** Weather code descriptions as JSON from Open Meteo */
const WEATHER_CODES: Record<number, WeatherDescription> = {
  0: { label: 'Clear sky', Icon: WbSunnyIcon },
  1: { label: 'Mainly clear', Icon: WbSunnyIcon },
  2: { label: 'Partly cloudy', Icon: FilterDramaIcon },
  3: { label: 'Overcast', Icon: CloudIcon },
  45: { label: 'Fog', Icon: FoggyIcon },
  48: { label: 'Depositing rime fog', Icon: FoggyIcon },
  51: { label: 'Light drizzle', Icon: GrainIcon },
  53: { label: 'Moderate drizzle', Icon: GrainIcon },
  55: { label: 'Dense drizzle', Icon: GrainIcon },
  56: { label: 'Light freezing drizzle', Icon: GrainIcon },
  57: { label: 'Dense freezing drizzle', Icon: GrainIcon },
  61: { label: 'Slight rain', Icon: UmbrellaIcon },
  63: { label: 'Moderate rain', Icon: UmbrellaIcon },
  65: { label: 'Heavy rain', Icon: UmbrellaIcon },
  66: { label: 'Light freezing rain', Icon: UmbrellaIcon },
  67: { label: 'Heavy freezing rain', Icon: UmbrellaIcon },
  71: { label: 'Slight snowfall', Icon: AcUnitIcon },
  73: { label: 'Moderate snowfall', Icon: AcUnitIcon },
  75: { label: 'Heavy snowfall', Icon: AcUnitIcon },
  77: { label: 'Snow grains', Icon: AcUnitIcon },
  80: { label: 'Slight rain showers', Icon: UmbrellaIcon },
  81: { label: 'Moderate rain showers', Icon: UmbrellaIcon },
  82: { label: 'Violent rain showers', Icon: UmbrellaIcon },
  85: { label: 'Slight snow showers', Icon: AcUnitIcon },
  86: { label: 'Heavy snow showers', Icon: AcUnitIcon },
  95: { label: 'Thunderstorm', Icon: ThunderstormIcon },
  96: { label: 'Thunderstorm with slight hail', Icon: ThunderstormIcon },
  97: { label: 'Heavy thunderstorm', Icon: ThunderstormIcon },
  99: { label: 'Thunderstorm with heavy hail', Icon: ThunderstormIcon },
};

const UNKNOWN: WeatherDescription = { label: 'Unknown conditions', Icon: CloudIcon };

export function describeWeatherCode(code: number | null): WeatherDescription {
  return (code !== null && WEATHER_CODES[code]) || UNKNOWN;
}

const COMPASS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];

/** Degrees (0 = north, clockwise) to the nearest of 8 compass points. */
export function toCompass(degrees: number): string {
  return COMPASS[Math.round(degrees / 45) % 8] ?? 'N';
}
