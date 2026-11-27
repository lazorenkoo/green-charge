import { useState } from 'react';
import { loadChargingOptions, type ChargingWindow } from './api';

export function ChargingPlanner({ onBook }: { onBook: (window: ChargingWindow) => void }) {
  const [hours, setHours] = useState(2);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [finishBy, setFinishBy] = useState('');
  const [options, setOptions] = useState<ChargingWindow[]>([]);
  const format = new Intl.DateTimeFormat('en-GB', {
    dateStyle: 'medium', timeStyle: 'short', timeZone: 'Europe/London',
  });

  async function find() {
    const deadline = finishBy ? new Date(finishBy) : undefined;
    setOptions([]);
    if (deadline && !(deadline.getTime() > Date.now())) {
      setMessage('Choose a deadline in the future.');
      return;
    }
    setBusy(true);
    setMessage('');
    try {
      const windows = await loadChargingOptions(hours, deadline?.toISOString());
      setOptions(windows);
      if (!windows.length) setMessage('No full charging window fits. Try fewer hours or a later deadline.');
    } catch {
      setMessage('Could not find a charging window. Try a shorter duration or try again later.');
    } finally {
      setBusy(false);
    }
  }

  return <section>
    <h2>Best charging time</h2>
    <label>Hours <input type="number" min="1" max="6" value={hours || ''} onChange={event => setHours(event.target.valueAsNumber || 0)} /></label>
    <label>Finish by (optional, your local time) <input type="datetime-local" value={finishBy}
      disabled={busy} onChange={event => setFinishBy(event.target.value)} /></label>
    <button disabled={busy || !Number.isInteger(hours) || hours < 1 || hours > 6} onClick={find}>{busy ? 'Searching...' : 'Find window'}</button>
    <p role="status">{message}</p>
    {options.length > 0 && <ol>{options.map(({ from, to, cleanShare }) => (
      <li key={from}>{format.formatRange(new Date(from), new Date(to))} UK time: {cleanShare.toFixed(1)}% clean
        {' '}<button onClick={() => onBook({ from, to, cleanShare })}>Book this window</button>
      </li>
    ))}</ol>}
  </section>;
}
