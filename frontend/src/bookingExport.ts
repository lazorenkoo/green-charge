import type { Charger, Reservation } from './bookingApi';

function calendarDate(value: string) {
  return new Date(value).toISOString().replace(/[-:]|\.\d{3}/g, '');
}

function calendarText(value: string) {
  return value.replace(/\\/g, '\\\\').replace(/\r\n|\n|\r/g, '\\n').replace(/([,;])/g, '\\$1');
}

export function calendarFile(bookings: Reservation[], chargers: Charger[], now = new Date()) {
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Green Charge//Bookings//EN'];
  for (const booking of bookings) {
    const charger = chargers.find(item => item.id === booking.chargerId);
    lines.push(
      'BEGIN:VEVENT',
      'UID:' + booking.id + '@green-charge',
      'DTSTAMP:' + calendarDate(now.toISOString()),
      'DTSTART:' + calendarDate(booking.startsAt),
      'DTEND:' + calendarDate(booking.endsAt),
      'SUMMARY:' + calendarText(charger?.name ?? 'Green Charge'),
      'LOCATION:' + calendarText(charger?.location ?? ''),
      'END:VEVENT',
    );
  }
  return [...lines, 'END:VCALENDAR', ''].join('\r\n');
}
