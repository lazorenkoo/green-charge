import { request } from './api';

export type Charger = { id: number; name: string; location: string };
export type Reservation = { id: string; chargerId: number; startsAt: string; endsAt: string };

const tokenKey = 'green-charge-booking-token';

function bookingHeaders() {
  let token = localStorage.getItem(tokenKey);
  if (!token) {
    token = crypto.randomUUID();
    localStorage.setItem(tokenKey, token);
  }
  return { 'X-Booking-Token': token };
}

export function loadChargers(signal?: AbortSignal) {
  return request<Charger[]>('/chargers', { signal });
}

export function loadReservations(signal?: AbortSignal) {
  return request<Reservation[]>('/reservations', { headers: bookingHeaders(), signal });
}
