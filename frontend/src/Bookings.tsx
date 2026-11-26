import { useEffect, useState } from 'react';
import { cancelReservation, loadChargers, loadReservations, type Charger, type Reservation } from './bookingApi';
import { ReservationList } from './ReservationList';

export function Bookings() {
  const [data, setData] = useState<{ chargers: Charger[]; reservations: Reservation[] }>();
  const [error, setError] = useState('');
  const [cancelling, setCancelling] = useState<string | null>(null);

  useEffect(() => {
    const request = new AbortController();
    Promise.all([loadChargers(request.signal), loadReservations(request.signal)])
      .then(([chargers, reservations]) => setData({ chargers, reservations }))
      .catch(() => { if (!request.signal.aborted) setError('Could not load bookings.'); });
    return () => request.abort();
  }, []);

  async function cancel(id: string) {
    setError('');
    setCancelling(id);
    try {
      await cancelReservation(id);
      setData(current => current && { ...current, reservations: current.reservations.filter(booking => booking.id !== id) });
    } catch {
      setError('Could not cancel the booking. Try again.');
    } finally {
      setCancelling(null);
    }
  }

  return <>
    {error && <p role="alert">{error}</p>}
    {data ? <ReservationList {...data} cancelling={cancelling} onCancel={cancel} />
      : !error && <p role="status">Loading bookings...</p>}
  </>;
}
