export type DailyMix = {
  date: string;
  shares: Record<string, number>;
  cleanShare: number | null;
  availableSlots: number;
  expectedSlots: number;
};

export async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch('/api' + path, options);
  if (!response.ok) {
    throw new Error('Request failed (' + response.status + ')');
  }
  if (response.status === 204) {
    return undefined as T;
  }
  return response.json();
}

export function loadDailyMix(signal: AbortSignal) {
  return request<DailyMix[]>('/energy-mix', { signal });
}

type ChargingWindow = { from: string; to: string; cleanShare: number };

export function loadChargingWindow(hours: number) {
  return request<ChargingWindow>('/charging-window?hours=' + hours);
}
