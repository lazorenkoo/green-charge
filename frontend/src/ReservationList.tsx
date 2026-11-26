import type { Charger, Reservation } from './bookingApi';

const ukTime = new Intl.DateTimeFormat('en-GB', {
  dateStyle: 'medium', timeStyle: 'short', timeZone: 'Europe/London',
});

type Props = {
  chargers: Charger[];
  reservations: Reservation[];
  cancelling: string | null;
  onCancel: (id: string) => void;
};

export function ReservationList({ chargers, reservations, cancelling, onCancel }: Props) {
  return <section>
    <h2>Your bookings</h2>
    {reservations.length === 0 ? <p>No bookings yet.</p> : <ul>
      {reservations.map(booking => (
        <li key={booking.id}>
          <strong>{chargers.find(charger => charger.id === booking.chargerId)?.name ?? 'Charger ' + booking.chargerId}</strong>
          <p>{ukTime.formatRange(new Date(booking.startsAt), new Date(booking.endsAt))} UK time</p>
          <button disabled={cancelling !== null} onClick={() => onCancel(booking.id)}>
            {cancelling === booking.id ? 'Cancelling...' : 'Cancel booking'}
          </button>
        </li>
      ))}
    </ul>}
  </section>;
}
