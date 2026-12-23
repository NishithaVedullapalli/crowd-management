import type { ConfirmedTicket } from '../types';
import type { NotificationStage } from './notifications';

const OFFLINE_PASS_MAP_KEY = 'ghatslot_offline_passes_v1';
const LAST_OFFLINE_PASS_KEY = 'ghatslot_last_offline_pass_v1';

export interface OfflineQrBundle {
  bookingId: string;
  qrToken: string;
  qrSource: 'backend' | 'local';
  savedAt: string;
  ticket: ConfirmedTicket;
  notifiedStages?: NotificationStage[];
}

function readPassMap(): Record<string, OfflineQrBundle> {
  try {
    const raw = localStorage.getItem(OFFLINE_PASS_MAP_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, OfflineQrBundle>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveOfflineQrBundle(bundle: OfflineQrBundle): void {
  try {
    const map = readPassMap();
    map[bundle.bookingId] = bundle;
    localStorage.setItem(OFFLINE_PASS_MAP_KEY, JSON.stringify(map));
    localStorage.setItem(LAST_OFFLINE_PASS_KEY, JSON.stringify(bundle));
  } catch {
    // ignore storage quota errors
  }
}

export function getOfflineQrBundle(bookingId?: string | null): OfflineQrBundle | null {
  try {
    const map = readPassMap();
    if (bookingId && map[bookingId]) return map[bookingId];
    const lastRaw = localStorage.getItem(LAST_OFFLINE_PASS_KEY);
    if (!lastRaw) return null;
    const parsed = JSON.parse(lastRaw) as OfflineQrBundle;
    return parsed?.ticket ? parsed : null;
  } catch {
    return null;
  }
}