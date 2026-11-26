import type { FormEvent } from 'react';
import type { Charger } from './bookingApi';

type Props = {
  chargers: Charger[];
  saving: boolean;
  onBook: (booking: { chargerId: number; start: string; hours: number }) => void;
};

export function BookingForm({ chargers, saving, onBook }: Props) {
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const start = new Date(String(fields.get('start')));
    if (Number.isNaN(start.getTime())) return;
    onBook({ chargerId: Number(fields.get('charger')), start: start.toISOString(), hours: Number(fields.get('hours')) });
  }

  return <form onSubmit={submit}>
    <h2>Book a charger</h2>
    <label>Charger <select name="charger" required>
      <option value="">Choose a charger</option>
      {chargers.map(charger => <option key={charger.id} value={charger.id}>{charger.name}, {charger.location}</option>)}
    </select></label>
    <label>Start (your local time) <input type="datetime-local" name="start" required /></label>
    <label>Hours <input type="number" name="hours" min="1" max="6" defaultValue="1" required /></label>
    <button disabled={saving || chargers.length === 0}>{saving ? 'Booking...' : 'Book charger'}</button>
  </form>;
}
