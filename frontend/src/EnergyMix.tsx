import './energyMix.css';
import { useEffect, useState } from 'react';
import { loadDailyMix, type DailyMix } from './api';

import { useLanguage } from './language';

const polishFuels: Record<string, string> = {
  biomass: 'Biomasa', coal: 'Węgiel', gas: 'Gaz', hydro: 'Energia wodna',
  imports: 'Import', nuclear: 'Energia jądrowa', other: 'Inne',
  solar: 'Słońce', wind: 'Wiatr',
};

export function EnergyMix() {
  const { language } = useLanguage();
  const pl = language === 'pl';
  const locale = pl ? 'pl-PL' : 'en-GB';
  const dateLabel = new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeZone: 'UTC' });
  const percent = new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 1 });
  const [days, setDays] = useState<DailyMix[]>();
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const request = new AbortController();
    loadDailyMix(request.signal).then(setDays).catch(() => {
      if (!request.signal.aborted) setFailed(true);
    });
    return () => request.abort();
  }, [attempt]);

  if (!days) return <section aria-labelledby="energy-title">
    <h2 id="energy-title">{pl ? 'Prognoza energii w Wielkiej Brytanii' : 'UK energy forecast'}</h2>
    <div className="forecast-status">
      {failed ? <>
        <p role="alert">{pl ? 'Prognoza jest niedostępna.' : 'Forecast unavailable.'}</p>
        <button type="button" onClick={() => { setFailed(false); setAttempt(attempt + 1); }}>
          {pl ? 'Spróbuj ponownie' : 'Retry'}
        </button>
      </> : <p role="status">{pl ? 'Wczytywanie prognozy…' : 'Loading forecast…'}</p>}
    </div>
  </section>;

  const cleanest = days.reduce<DailyMix | undefined>((best, day) => {
    if (day.cleanShare === null || day.availableSlots < day.expectedSlots) return best;
    return !best || day.cleanShare > (best.cleanShare ?? 0) ? day : best;
  }, undefined);

  return (
    <section aria-labelledby="energy-title">
      <h2 id="energy-title">{pl ? 'Prognoza energii w Wielkiej Brytanii' : 'UK energy forecast'}</h2>
      <ul className="forecast-days">{days.map(day => (
        <li key={day.date}>
          <div className="forecast-reading">
            <time dateTime={day.date}>{dateLabel.format(new Date(day.date))}</time>
            <strong>{day.cleanShare === null ? (pl ? 'Brak danych' : 'No data') : percent.format(day.cleanShare / 100)}</strong>
          </div>
          {day.cleanShare !== null && day.availableSlots < day.expectedSlots && <small>{pl ? 'Niepełna prognoza' : 'Partial forecast'}</small>}
          {day.date === cleanest?.date && <strong>{pl ? ' Najczystszy pełny dzień' : ' Cleanest full day'}</strong>}
          {day.cleanShare !== null && <meter min={0} max={100} value={day.cleanShare}
            className={day.availableSlots < day.expectedSlots ? 'forecast-partial' : undefined}
            aria-label={pl ? 'Udział czystej energii' : 'Clean energy share'} />}
          {Object.keys(day.shares).length > 0 && (
            <details>
              <summary>{pl ? 'Źródła energii' : 'Energy sources'}</summary>
              <dl>{Object.entries(day.shares)
                .sort(([, left], [, right]) => right - left)
                .map(([fuel, share]) => (
                  <div key={fuel}>
                    <dt>{pl ? polishFuels[fuel] ?? fuel : fuel}</dt>
                    <dd>{percent.format(share / 100)}</dd>
                  </div>
                ))}</dl>
            </details>
          )}
        </li>
      ))}</ul>
    </section>
  );
}
