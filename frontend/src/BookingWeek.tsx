import './bookingWeek.css';
import { useState } from 'react';
import { bookingDay, groupBookings } from './bookingCalendar';
import type { Charger, Reservation } from './bookingApi';


import { useLanguage } from './language';

export function BookingCalendar({ chargers, reservations }: { chargers: Charger[]; reservations: Reservation[] }) {
  const pl = useLanguage().language === 'pl';
  const locale = pl ? 'pl-PL' : 'en-GB';
  const dayLabel = new Intl.DateTimeFormat(locale, { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
  const timeLabel = new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/London' });
  const [week, setWeek] = useState(0);
  const today = new Date(bookingDay(new Date()) + 'T00:00:00Z');
  const monday = today.getUTCDate() - (today.getUTCDay() + 6) % 7 + week * 7;
  const bookings = groupBookings(reservations);

  return <section aria-labelledby="booking-calendar-title">
    <h2 id='booking-calendar-title'>{pl ? 'Kalendarz rezerwacji' : 'Booking calendar'}</h2>
    <button onClick={() => setWeek(week - 1)}>{pl ? 'Poprzedni tydzień' : 'Previous week'}</button>
    <button onClick={() => setWeek(week + 1)}>{pl ? 'Następny tydzień' : 'Next week'}</button>
    <ol className="booking-week" aria-label={pl ? 'Tydzień w czasie brytyjskim' : 'Week in UK time'}>{Array.from({ length: 7 }, (_, offset) => {
      const date = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), monday + offset));
      const day = date.toISOString().slice(0, 10);
      return <li key={day}><h3>{dayLabel.format(date)}</h3>
        <ul>{(bookings[day] ?? []).map(booking => <li key={booking.id}>
          {chargers.find(charger => charger.id === booking.chargerId)?.name ?? (pl ? 'Ładowarka ' : 'Charger ') + booking.chargerId}
          {' '}{timeLabel.formatRange(new Date(booking.startsAt), new Date(booking.endsAt))}
        </li>)}</ul>
      </li>;
    })}</ol>
  </section>;
}
