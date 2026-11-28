import { BookingDownloads } from './BookingDownloads';
import type { Charger, Reservation } from './bookingApi';

import { useLanguage } from './language';
type Props = {
  chargers: Charger[];
  reservations: Reservation[];
  cancelling: string | null;
  onCancel: (id: string) => void;
};

export function ReservationList({ chargers, reservations, cancelling, onCancel }: Props) {
  const pl = useLanguage().language === 'pl';
  const ukTime = new Intl.DateTimeFormat(pl ? 'pl-PL' : 'en-GB', {
    dateStyle: 'medium', timeStyle: 'short', timeZone: 'Europe/London',
  });
  return <section>
    <h2>{pl ? 'Twoje rezerwacje' : 'Your bookings'}</h2>
    {reservations.length > 0 && <BookingDownloads reservations={reservations} chargers={chargers} />}
    {reservations.length === 0 ? <p>{pl ? 'Brak rezerwacji.' : 'No bookings yet.'}</p> : <ul>
      {reservations.map(booking => (
        <li key={booking.id}>
          <strong>{chargers.find(charger => charger.id === booking.chargerId)?.name ?? (pl ? 'Ładowarka ' : 'Charger ') + booking.chargerId}</strong>
          <p>{ukTime.formatRange(new Date(booking.startsAt), new Date(booking.endsAt))} {pl ? 'czasu brytyjskiego' : 'UK time'}</p>
          <button disabled={cancelling !== null} onClick={() => onCancel(booking.id)}>
            {cancelling === booking.id ? (pl ? 'Anulowanie…' : 'Cancelling...') : (pl ? 'Anuluj rezerwację' : 'Cancel booking')}
          </button>
        </li>
      ))}
    </ul>}
  </section>;
}
