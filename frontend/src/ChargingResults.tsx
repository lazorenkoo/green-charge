import type { ChargingWindow } from './api';
import { useLanguage } from './language';
import './chargingResults.css';

type Props = {
  windows: ChargingWindow[];
  onBook: (window: ChargingWindow) => void;
};

export function ChargingResults({ windows, onBook }: Props) {
  const pl = useLanguage().language === 'pl';
  const locale = pl ? 'pl-PL' : 'en-GB';
  const timing = new Intl.DateTimeFormat(locale, {
    dateStyle: 'medium', timeStyle: 'short', timeZone: 'Europe/London',
  });
  const share = new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 1 });

  if (!windows.length) return null;
  return <div className="charging-results">
    <small>{pl ? 'Czas brytyjski' : 'UK time'}</small>
    <ul>{windows.map((window, index) => <li key={window.from} className={index === 0 ? "best-window" : undefined}>
      <div className="window-summary">
        <strong>{timing.formatRange(new Date(window.from), new Date(window.to))}</strong>
        <span>{share.format(window.cleanShare / 100)} {pl ? 'czystej energii' : 'clean energy'}</span>
      </div>
      <button type="button" onClick={() => onBook(window)}>{pl ? 'Zarezerwuj' : 'Book this window'}</button>
    </li>)}</ul>
  </div>;
}
