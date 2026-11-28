import './styles.css';
import { LanguageProvider } from './language';
import { LanguageSwitch } from './LanguageSwitch';
import { ThemeSwitch } from './ThemeSwitch';
import { useState } from 'react';
import { Bookings } from './Bookings';
import type { BookingDraft } from './BookingForm';
import { ChargingPlanner } from './ChargingPlanner';
import { EnergyMix } from './EnergyMix';
import type { ChargingWindow } from './api';
import { createRoot } from 'react-dom/client';

function App() {
  const [draft, setDraft] = useState<BookingDraft & { version: number }>();

  function bookWindow({ from, to }: ChargingWindow, chargerId?: number) {
    const hours = (Date.parse(to) - Date.parse(from)) / 3_600_000;
    setDraft(previous => ({ start: from, hours, chargerId, version: (previous?.version ?? 0) + 1 }));
  }

  return <main>
    <header className="app-header">
      <h1>Green Charge</h1>
      <div className="app-settings">
        <LanguageSwitch />
        <ThemeSwitch />
      </div>
    </header>
    <div className="charging-overview">
      <EnergyMix />
      <ChargingPlanner onBook={bookWindow} />
    </div>
    <Bookings draft={draft} />
  </main>;
}

createRoot(document.getElementById('root')!).render(<LanguageProvider><App /></LanguageProvider>);
