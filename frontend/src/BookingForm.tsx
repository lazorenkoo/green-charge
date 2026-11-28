import { useEffect, useRef, type FormEvent } from 'react';
import type { Charger } from './bookingApi';

import { useLanguage } from './language';

export type BookingDraft = { start: string; hours: number; chargerId?: number };

function localInputTime(value: string) {
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}

type Props = {
  draft?: BookingDraft;
  chargers: Charger[];
  saving: boolean;
  onBook: (booking: { chargerId: number; start: string; hours: number }) => void;
};

export function BookingForm({ chargers, saving, onBook, draft }: Props) {
  const pl = useLanguage().language === 'pl';
  const chargerSelect = useRef<HTMLSelectElement>(null);
  useEffect(() => {
    if (draft) chargerSelect.current?.focus();
  }, [draft]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const entered = String(fields.get('start'));
    const start = new Date(draft && entered === localInputTime(draft.start) ? draft.start : entered);
    if (Number.isNaN(start.getTime())) return;
    onBook({ chargerId: Number(fields.get('charger')), start: start.toISOString(), hours: Number(fields.get('hours')) });
  }

  return <form className="booking-form" onSubmit={submit}>
    <h2>{pl ? 'Zarezerwuj ładowarkę' : 'Book a charger'}</h2>
    <label>{pl ? 'Ładowarka' : 'Charger'} <select ref={chargerSelect} name="charger" defaultValue={draft?.chargerId ?? ""} required>
      <option value="">{pl ? 'Wybierz ładowarkę' : 'Choose a charger'}</option>
      {chargers.map(charger => <option key={charger.id} value={charger.id}>{charger.name}, {charger.location}</option>)}
    </select></label>
    <label>{pl ? 'Początek (czas lokalny)' : 'Start (your local time)'} <input type="datetime-local" name="start" defaultValue={draft && localInputTime(draft.start)} required /></label>
    <label>{pl ? 'Liczba godzin' : 'Hours'} <input type="number" name="hours" min="1" max="6" defaultValue={draft?.hours ?? 1} required /></label>
    <button disabled={saving || chargers.length === 0}>{saving ? (pl ? 'Rezerwowanie…' : 'Booking...') : (pl ? 'Zarezerwuj' : 'Book charger')}</button>
  </form>;
}
