import { BookingCalendar } from './BookingWeek';
import { ApiError } from './api';
import { BookingForm, type BookingDraft } from './BookingForm';
import { useEffect, useState } from 'react';
import { cancelReservation, createReservation, loadChargers, loadReservations, type Charger, type Reservation } from './bookingApi';
import { ReservationList } from './ReservationList';

import { useLanguage } from './language';

const errors = {
  load: ['Could not load bookings.', 'Nie udało się wczytać rezerwacji.'],
  cancel: ['Could not cancel the booking. Try again.', 'Nie udało się anulować rezerwacji. Spróbuj ponownie.'],
  conflict: ['This charger is already booked at that time.', 'Ta ładowarka jest zajęta w wybranym terminie.'],
  invalid: ['Choose a future start and a duration of 1 to 6 hours.', 'Wybierz przyszły termin i od 1 do 6 godzin.'],
  missing: ['This charger is no longer available.', 'Ta ładowarka nie jest już dostępna.'],
  create: ['Could not create the booking. Try again.', 'Nie udało się utworzyć rezerwacji. Spróbuj ponownie.'],
};

export function Bookings({ draft }: { draft?: BookingDraft & { version: number } }) {
  const [data, setData] = useState<{ chargers: Charger[]; reservations: Reservation[] }>();
  const [error, setError] = useState<keyof typeof errors | ''>('');
  const pl = useLanguage().language === 'pl';
  const [saving, setSaving] = useState(false);
  const [cancelling, setCancelling] = useState<string | null>(null);

  useEffect(() => {
    const request = new AbortController();
    Promise.all([loadChargers(request.signal), loadReservations(request.signal)])
      .then(([chargers, reservations]) => setData({ chargers, reservations }))
      .catch(() => { if (!request.signal.aborted) setError('load'); });
    return () => request.abort();
  }, []);

  async function cancel(id: string) {
    setError('');
    setCancelling(id);
    try {
      await cancelReservation(id);
      setData(current => current && { ...current, reservations: current.reservations.filter(booking => booking.id !== id) });
    } catch {
      setError('cancel');
    } finally {
      setCancelling(null);
    }
  }

  async function book(input: Parameters<typeof createReservation>[0]) {
    setError('');
    setSaving(true);
    try {
      const booking = await createReservation(input);
      setData(current => current && { ...current, reservations: [...current.reservations, booking]
        .sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt)) });
    } catch (error) {
      const status = error instanceof ApiError ? error.status : 0;
      if (status === 409) setError('conflict');
      else if (status === 400) setError('invalid');
      else if (status === 404) setError('missing');
      else setError('create');
    } finally {
      setSaving(false);
    }
  }

  return <>
    {data && <BookingForm key={draft?.version} draft={draft} chargers={data.chargers} saving={saving} onBook={book} />}
    {data && <BookingCalendar {...data} />}
    {error && <p role="alert">{errors[error][pl ? 1 : 0]}</p>}
    {data ? <ReservationList {...data} cancelling={cancelling} onCancel={cancel} />
      : !error && <p role="status">{pl ? 'Wczytywanie rezerwacji…' : 'Loading bookings...'}</p>}
  </>;
}
