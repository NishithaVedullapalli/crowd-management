const metaEnv = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
const API_BASE =
  metaEnv?.VITE_API_BASE_URL?.replace(/\/+$/, '') ||
  'http://localhost:8000';

export interface BackendGhat {
  ghat_id: string;
  name?: string;
  zone?: string;
  capacity?: number;
  [key: string]: unknown;
}

export interface BackendSlot {
  ghat_id: string;
  date: string;
  slot_code: string;
  capacity: number;
  booked_count: number;
  [key: string]: unknown;
}

export interface BackendBooking {
  booking_id: string;
  ghat_id: string;
  date: string;
  slot_code: string;
  people_count: number;
  user_id?: string | null;
  status: string;
  created_at?: string;
  entry_gate?: string;
  exit_gate?: string;
}

export interface CrowdSnapshot {
  ghat_id: string;
  current_count?: number;
  capacity?: number;
  status?: string;
  updated_at?: string;
  [key: string]: unknown;
}

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers || {}),
    },
    ...init,
  });

  if (!res.ok) {
    let detail = `Request failed (${res.status})`;
    try {
      const data = await res.json();
      if (data?.detail) detail = typeof data.detail === 'string' ? data.detail : JSON.stringify(data.detail);
    } catch {
      // ignore non-JSON error body
    }
    throw new Error(detail);
  }

  return res.json() as Promise<T>;
}

// Health
export const checkHealthApi = () => requestJson<{ status: string; db: string }>('/health');

// Ghats & Slots
export const fetchGhatsApi = () => requestJson<{ ghats: BackendGhat[] }>('/ghats');

export const fetchGhatSlotsApi = (ghatId: string, date?: string) => {
  const q = date ? `?date=${encodeURIComponent(date)}` : '';
  return requestJson<{ ghat_id: string; slots: BackendSlot[] }>(
    `/ghats/${encodeURIComponent(ghatId)}/slots${q}`
  );
};

// Bookings
export const createBookingApi = (payload: {
  ghat_id: string;
  date: string;
  slot_code: string;
  people_count: number;
  user_id?: string | null;
}) =>
  requestJson<{ booking: BackendBooking }>('/bookings', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const fetchBookingApi = (bookingId: string) =>
  requestJson<{ booking: BackendBooking }>(`/bookings/${encodeURIComponent(bookingId)}`);

export const cancelBookingApi = (bookingId: string, reason?: string) => {
  const q = reason ? `?reason=${encodeURIComponent(reason)}` : '';
  return requestJson<{ booking: BackendBooking; reason?: string }>(
    `/bookings/${encodeURIComponent(bookingId)}/cancel${q}`,
    { method: 'POST' }
  );
};

// QR Issue & Verify
export const issueQrTokenApi = (bookingId: string) =>
  requestJson<{ booking_id: string; qr_token: string; payload: Record<string, unknown> }>(
    '/qr/issue',
    {
      method: 'POST',
      body: JSON.stringify({ booking_id: bookingId }),
    }
  );

export const verifyQrTokenApi = (token: string) =>
  requestJson<{ valid: boolean; status: string; payload: Record<string, unknown> }>(
    '/qr/verify',
    {
      method: 'POST',
      body: JSON.stringify({ token }),
    }
  );

// Gates
export const scanGatePassApi = (payload: {
  booking_id: string;
  gate_id: string;
  action: 'entry' | 'exit';
}) =>
  requestJson<{ status: string; booking_id: string; action: string; crowd: CrowdSnapshot }>(
    '/gates/scan',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    }
  );

// Crowd
export const fetchCrowdSnapshotApi = (ghatId: string, date?: string) => {
  const q = date ? `?date=${encodeURIComponent(date)}` : '';
  return requestJson<{ crowd: CrowdSnapshot }>(
    `/crowd/${encodeURIComponent(ghatId)}${q}`
  );
};

export const publishCrowdEventApi = (
  ghatId: string,
  payload: { delta: number; source?: string; date?: string | null }
) =>
  requestJson<{ crowd: CrowdSnapshot }>(`/crowd/${encodeURIComponent(ghatId)}/events`, {
    method: 'POST',
    body: JSON.stringify({
      delta: payload.delta,
      source: payload.source ?? 'dashboard',
      date: payload.date ?? null,
    }),
  });

export function connectCrowdWebSocket(
  ghatId: string,
  onMessage: (msg: { type: string; data?: CrowdSnapshot }) => void,
  onError?: (ev: Event) => void
): WebSocket {
  const wsBase = API_BASE.replace(/^http/i, 'ws');
  const ws = new WebSocket(`${wsBase}/crowd/ws/${encodeURIComponent(ghatId)}`);

  ws.onmessage = (event) => {
    try {
      const parsed = JSON.parse(event.data);
      onMessage(parsed);
    } catch {
      // ignore malformed frame
    }
  };

  if (onError) ws.onerror = onError;
  return ws;
}