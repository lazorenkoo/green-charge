import type { Charger, Reservation } from './bookingApi';
import { calendarFile, csvFile } from './bookingExport';
import { useLanguage } from './language';

function download(name: string, type: string, contents: string) {
  const link = document.createElement('a');
  const url = URL.createObjectURL(new Blob([contents], { type }));
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function BookingDownloads({ reservations, chargers }: { reservations: Reservation[]; chargers: Charger[] }) {
  const { language } = useLanguage();
  return <div>
    <button type="button" onClick={() => download('green-charge.ics', 'text/calendar;charset=utf-8', calendarFile(reservations, chargers))}>
      {language === 'pl' ? 'Pobierz kalendarz (.ics)' : 'Download calendar (.ics)'}
    </button>{' '}
    <button type="button" onClick={() => download('green-charge.csv', 'text/csv;charset=utf-8', csvFile(reservations, chargers, language))}>
      {language === 'pl' ? 'Pobierz CSV' : 'Download CSV'}
    </button>
  </div>;
}
