import { parseUkInput } from './ukTime';
import { DeadlineField } from './DeadlineField';
import { ChargingResults } from './ChargingResults';
import { useEffect, useState } from 'react';
import { loadChargingOptions, type ChargingWindow } from './api';

import { loadChargers, type Charger } from './bookingApi';

import { useLanguage } from './language';

export function ChargingPlanner({ onBook }: { onBook: (window: ChargingWindow, chargerId?: number) => void }) {
  const { language } = useLanguage();
  const pl = language === 'pl';
  const [hours, setHours] = useState(2);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<'invalid' | 'past' | 'empty' | 'error' | ''>('');
  const [finishBy, setFinishBy] = useState('');
  const [options, setOptions] = useState<ChargingWindow[]>([]);
  const [chargers, setChargers] = useState<Charger[]>([]);
  const [chargerId, setChargerId] = useState('');
  useEffect(() => {
    const request = new AbortController();
    loadChargers(request.signal).then(setChargers).catch(() => {});
    return () => request.abort();
  }, []);

  async function find() {
    const deadline = finishBy ? parseUkInput(finishBy) : null;
    setOptions([]);
    if (finishBy && !deadline) { setMessage('invalid'); return; }
    if (deadline && !(deadline.getTime() > Date.now())) {
      setMessage('past');
      return;
    }
    setBusy(true);
    setMessage('');
    try {
      const windows = await loadChargingOptions(hours, deadline?.toISOString(), chargerId ? Number(chargerId) : undefined);
      setOptions(windows);
      if (!windows.length) setMessage('empty');
    } catch {
      setMessage('error');
    } finally {
      setBusy(false);
    }
  }

  return <section>
    <h2>{pl ? 'Najlepszy czas ładowania' : 'Best charging time'}</h2>
    <form className="planner-fields" onSubmit={event => { event.preventDefault(); void find(); }}>
    <label>{pl ? 'Liczba godzin' : 'Hours'} <input type="number" min="1" max="6" disabled={busy} value={hours || ''} onChange={event => setHours(event.target.valueAsNumber || 0)} /></label>
    <DeadlineField value={finishBy} disabled={busy} onChange={setFinishBy} />
    {chargers.length > 0 && <label>{pl ? 'Ładowarka' : 'Charger'} <select value={chargerId} disabled={busy} onChange={event => {
      setChargerId(event.target.value);
      setOptions([]);
    }}>
      <option value="">{pl ? 'Bez sprawdzania dostępności' : 'Any charger'}</option>
      {chargers.map(charger => <option key={charger.id} value={charger.id}>{charger.name}, {charger.location}</option>)}
    </select></label>}
    <button disabled={busy || !Number.isInteger(hours) || hours < 1 || hours > 6} type="submit">{busy ? (pl ? 'Wyszukiwanie…' : 'Searching...') : (pl ? 'Znajdź termin' : 'Find window')}</button>
    </form>
    <div role="status">{
      message === 'invalid' ? (pl ? 'Ta godzina nie istnieje w czasie brytyjskim.' : 'That time does not exist in the UK.') :
      message === 'past' ? (pl ? 'Wybierz termin w przyszłości.' : 'Choose a deadline in the future.') :
      message === 'empty' ? (pl ? 'Brak pasującego terminu. Skróć ładowanie lub wybierz późniejszy termin.' : 'No full charging window fits. Try fewer hours or a later deadline.') :
      message === 'error' ? (pl ? 'Nie udało się wyszukać terminu. Spróbuj ponownie.' : 'Could not load charging windows. Try again.') : ''
    }</div>
    <ChargingResults windows={options} onBook={window => onBook(window, chargerId ? Number(chargerId) : undefined)} />
  </section>;
}
