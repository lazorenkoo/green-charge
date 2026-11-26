import type { Reservation } from './bookingApi';

const ukDay = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/London', year: 'numeric', month: '2-digit', day: '2-digit',
});

export function bookingDay(date: Date) {
  const parts = ukDay.formatToParts(date);
  const part = (type: string) => parts.find(item => item.type === type)?.value;
  return [part('year'), part('month'), part('day')].join('-');
}

export function groupBookings(reservations: Reservation[]) {
  const days: Record<string, Reservation[]> = {};
  for (const booking of reservations) {
    const start = new Date(booking.startsAt);
    const last = bookingDay(new Date(Date.parse(booking.endsAt) - 1));
    const day = new Date(bookingDay(start) + 'T00:00:00Z');
    while (day.toISOString().slice(0, 10) <= last) {
      const key = day.toISOString().slice(0, 10);
      (days[key] ??= []).push(booking);
      day.setUTCDate(day.getUTCDate() + 1);
    }
  }
  return days;
}
