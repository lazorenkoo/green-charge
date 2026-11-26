import './styles.css';
import { Bookings } from './Bookings';
import { ChargingPlanner } from './ChargingPlanner';
import { EnergyMix } from './EnergyMix';
import { createRoot } from 'react-dom/client';

createRoot(document.getElementById('root')!).render(
  <main><h1>Green Charge</h1><EnergyMix /><ChargingPlanner /><Bookings /></main>,
);
