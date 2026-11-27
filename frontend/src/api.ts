export type DailyMix = {
  date: string;
  shares: Record<string, number>;
  cleanShare: number | null;
  availableSlots: number;
  expectedSlots: number;
};

export class ApiError extends Error {
  constructor(readonly status: number) {
    super('Request failed (' + status + ')');
  }
}

export async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch('/api' + path, options);
  if (!response.ok) {
    throw new ApiError(response.status);
  }
  if (response.status === 204) {
    return undefined as T;
  }
  return response.json();
}

export function loadDailyMix(signal: AbortSignal) {
  return request<DailyMix[]>('/energy-mix', { signal });
}

export type ChargingWindow = { from: string; to: string; cleanShare: number };

export function loadChargingWindow(hours: number) {
  return request<ChargingWindow>('/charging-window?hours=' + hours);
}

export function loadChargingOptions(hours: number, finishBy?: string, chargerId?: number) {
  const params = new URLSearchParams({ hours: String(hours) });
  if (finishBy) params.set('finishBy', finishBy);
  if (chargerId !== undefined) params.set('chargerId', String(chargerId));
  return request<ChargingWindow[]>('/charging-windows?' + params);
}
