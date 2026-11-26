import { useEffect, useState } from 'react';
import { loadDailyMix, type DailyMix } from './api';

export function EnergyMix() {
  const [days, setDays] = useState<DailyMix[]>();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const request = new AbortController();
    loadDailyMix(request.signal).then(setDays).catch(() => {
      if (!request.signal.aborted) setFailed(true);
    });
    return () => request.abort();
  }, []);

  if (failed) return <p role="alert">Could not load the energy forecast.</p>;
  if (!days) return <p role="status">Loading energy forecast...</p>;

  return (
    <section aria-label="Energy forecast">
      <h2>UK energy forecast</h2>
      <ul>{days.map(day => (
        <li key={day.date}>
          {day.date}: {day.cleanShare === null ? 'No data' : day.cleanShare.toFixed(1) + '% clean'}
          {day.availableSlots < day.expectedSlots && ' (partial forecast)'}
        </li>
      ))}</ul>
    </section>
  );
}
