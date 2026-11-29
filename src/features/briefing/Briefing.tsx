import { Stack } from '@mui/material';
import { useApod } from '../../hooks/useApod';
import { useOnThisDay } from '../../hooks/useOnThisDay';
import { useUserLocation } from '../../hooks/useUserLocation';
import { useWeather } from '../../hooks/useWeather';
import ApodContent from './ApodContent';
import OnThisDayContent from './OnThisDayContent';
import SectionCard from './SectionCard';
import WeatherContent from './WeatherContent';

interface BriefingProps {
  date: string;
}

const Briefing = ({ date }: BriefingProps) => {
  const onThisDay = useOnThisDay(date);
  const location = useUserLocation();
  const weather = useWeather(date, location.coordinates);
  const apod = useApod(date);

  return (
    <Stack spacing={2}>
      <SectionCard title="Weather" query={weather}>
        {(day) => <WeatherContent day={day} location={location} />}
      </SectionCard>
      <SectionCard
        title="Astronomy Picture of the Day"
        query={apod}
        emptyMessage="No astronomy picture available for this date."
      >
        {(picture) => <ApodContent picture={picture} />}
      </SectionCard>
      <SectionCard title="On this day" query={onThisDay}>
        {(feed) => <OnThisDayContent feed={feed} date={date} />}
      </SectionCard>
    </Stack>
  );
};

export default Briefing;
