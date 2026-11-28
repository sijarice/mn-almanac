import { Box, Chip, Stack, Typography } from '@mui/material';
import NavigationIcon from '@mui/icons-material/Navigation';
import PlaceIcon from '@mui/icons-material/Place';
import type { DailyWeather } from '../../api/weather';
import type { UserLocation } from '../../hooks/useUserLocation';
import { todayIso } from '../../utils/date';
import { describeWeatherCode, toCompass } from './weatherCodes';

/** `value` rounded with its unit, or a dash when the API has no value. */
function formatValue(value: number | null, unit: string, digits = 0): string {
  return value === null ? '—' : `${value.toFixed(digits)} ${unit}`;
}

interface WeatherContentProps {
  day: DailyWeather;
  location: UserLocation;
}

const WeatherContent = ({ day, location }: WeatherContentProps) => {
  const { label, Icon } = describeWeatherCode(day.weatherCode);
  const isForecast = day.date > todayIso();

  const stats = [
    {
      label: 'Precipitation',
      value: formatValue(day.precipitationSum, 'mm', 1),
      detail: day.precipitationHours ? `over ${day.precipitationHours} h` : undefined,
    },
    { label: 'Rain', value: formatValue(day.rainSum, 'mm', 1) },
    { label: 'Snowfall', value: formatValue(day.snowfallSum, 'cm', 1) },
    { label: 'Sunshine', value: formatValue(day.sunshineHours, 'h', 1) },
    { label: 'Wind', value: formatValue(day.windSpeedMax, 'km/h') },
    { label: 'Gusts', value: formatValue(day.windGustsMax, 'km/h') },
  ];

  return (
    <Stack spacing={2}>
      <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
        <Icon sx={{ fontSize: 56, color: 'primary.main' }} aria-hidden />
        <Box sx={{ flexGrow: 1 }}>
          <Typography variant="h5" component="p">
            {formatValue(day.temperatureMax, '°C')}
            <Typography component="span" color="text.secondary" sx={{ ml: 1 }}>
              / {formatValue(day.temperatureMin, '°C')}
            </Typography>
          </Typography>
          <Typography>{label}</Typography>
          <Stack
            direction="row"
            spacing={0.5}
            sx={{ alignItems: 'center', color: 'text.secondary' }}
          >
            <PlaceIcon sx={{ fontSize: 16 }} aria-hidden />
            <Typography variant="body2">
              {location.name}
              {location.isDefault && ' (default, location access is off)'}
            </Typography>
          </Stack>
        </Box>
        {isForecast && <Chip label="Forecast" size="small" color="primary" variant="outlined" />}
      </Stack>

      <Box
        component="dl"
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(3, 1fr)' },
          gap: 2,
          m: 0,
        }}
      >
        {stats.map((stat) => (
          <div key={stat.label}>
            <Typography component="dt" variant="body2" color="text.secondary">
              {stat.label}
            </Typography>
            <Typography component="dd" sx={{ m: 0 }}>
              {stat.value}
              {stat.detail && (
                <Typography component="span" variant="body2" color="text.secondary">
                  {' '}
                  {stat.detail}
                </Typography>
              )}
              {stat.label === 'Wind' && day.windDirection !== null && (
                <WindDirection degrees={day.windDirection} />
              )}
            </Typography>
          </div>
        ))}
      </Box>
    </Stack>
  );
};

/** Arrow pointing where the wind blows to (the API gives where it comes from) plus the compass point. */
const WindDirection = ({ degrees }: { degrees: number }) => (
  <Typography component="span" variant="body2" color="text.secondary" sx={{ ml: 0.5 }}>
    <NavigationIcon
      aria-hidden
      sx={{ fontSize: 14, verticalAlign: 'middle', transform: `rotate(${degrees + 180}deg)` }}
    />
    {toCompass(degrees)}
  </Typography>
);

export default WeatherContent;
