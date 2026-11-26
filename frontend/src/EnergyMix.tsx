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

  const cleanest = days.reduce<DailyMix | undefined>((best, day) => {
    if (day.cleanShare === null || day.availableSlots < day.expectedSlots) return best;
    return !best || day.cleanShare > (best.cleanShare ?? 0) ? day : best;
  }, undefined);

  return (
    <section aria-label="Energy forecast">
      <h2>UK energy forecast</h2>
      <ul>{days.map(day => (
        <li key={day.date}>
          {day.date}: {day.cleanShare === null ? 'No data' : day.cleanShare.toFixed(1) + '% clean'}
          {day.availableSlots < day.expectedSlots && ' (partial forecast)'}
          {day.date === cleanest?.date && <strong> Cleanest full day</strong>}
          {Object.keys(day.shares).length > 0 && (
            <details>
              <summary>Energy sources</summary>
              <dl>{Object.entries(day.shares)
                .sort(([, left], [, right]) => right - left)
                .map(([fuel, share]) => (
                  <div key={fuel}>
                    <dt>{fuel}</dt>
                    <dd>{share.toFixed(1)}%</dd>
                  </div>
                ))}</dl>
            </details>
          )}
        </li>
      ))}</ul>
    </section>
  );
}
