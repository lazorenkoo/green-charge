import { useState } from 'react';
import { loadChargingWindow } from './api';

export function ChargingPlanner() {
  const [hours, setHours] = useState(2);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const format = new Intl.DateTimeFormat('en-GB', {
    dateStyle: 'medium', timeStyle: 'short', timeZone: 'Europe/London',
  });

  async function find() {
    setBusy(true);
    setMessage('');
    try {
      const { from, to, cleanShare } = await loadChargingWindow(hours);
      setMessage(format.formatRange(new Date(from), new Date(to)) + ' UK time: ' + cleanShare.toFixed(1) + '% clean');
    } catch {
      setMessage('Could not find a charging window. Try a shorter duration or try again later.');
    } finally {
      setBusy(false);
    }
  }

  return <section>
    <h2>Best charging time</h2>
    <label>Hours <input type="number" min="1" max="6" value={hours || ''} onChange={event => setHours(event.target.valueAsNumber || 0)} /></label>
    <button disabled={busy || !Number.isInteger(hours) || hours < 1 || hours > 6} onClick={find}>{busy ? 'Searching...' : 'Find window'}</button>
    <p role="status">{message}</p>
  </section>;
}
