import type {
  Advisory,
  BootstrapResponse,
  CommunityReport,
  Portal,
  Status,
  Trip,
  WeatherData,
} from '../types';

const API_BASE = `${(import.meta.env.VITE_API_URL || '').replace(/\/$/, '')}/api`;

const VALID_STATUSES: Status[] = [
  'Boarding',
  'Loading cargo',
  'On time',
  'PCG gale hold',
  'Suspended',
  'Departed',
];

function normalizeStatus(raw: unknown): Status {
  if (typeof raw === 'string' && VALID_STATUSES.includes(raw as Status)) {
    return raw as Status;
  }
  return 'On time';
}

function normalizeTrip(raw: Record<string, unknown>): Trip {
  return {
    id: String(raw.id || ''),
    operator: String(raw.operator || 'Unknown operator'),
    vessel: String(raw.vessel || 'Vessel TBA'),
    destination: String(raw.destination || 'Isabela'),
    time: String(raw.time || '00:00'),
    duration: String(raw.duration || 'TBA'),
    type: String(raw.type || 'RoRo'),
    fare: Number(raw.fare || 0),
    gate: String(raw.gate || '01'),
    status: normalizeStatus(raw.status),
    delay: Number(raw.delay || 0),
    updated: String(raw.updated || raw.updatedAt || 'Just now'),
    source: raw.source ? String(raw.source) : undefined,
    notes: raw.notes ? String(raw.notes) : undefined,
  };
}

function normalizeAdvisory(raw: Record<string, unknown>): Advisory {
  return {
    id: String(raw.id || `ADV-${Date.now()}`),
    title: String(raw.title || 'Service Advisory'),
    summary: String(raw.summary || ''),
    category: String(raw.category || 'Operator Notice'),
    severity: String(raw.severity || 'info'),
    affectedDestinations: Array.isArray(raw.affectedDestinations)
      ? raw.affectedDestinations.map(String)
      : [],
    affectedOperators: Array.isArray(raw.affectedOperators)
      ? raw.affectedOperators.map(String)
      : [],
    source: String(raw.source || 'VintaPort Hub'),
    sourceUrl: raw.sourceUrl ? String(raw.sourceUrl) : undefined,
    timestamp: String(raw.timestamp || raw.createdAt || 'Just now'),
  };
}

function normalizeReport(raw: Record<string, unknown>): CommunityReport {
  return {
    id: String(raw.id || `REP-${Date.now()}`),
    tripId: String(raw.tripId || ''),
    reporterRole: String(raw.reporterRole || 'Passenger'),
    observedStatus: normalizeStatus(raw.observedStatus),
    delay: Number(raw.delay || 0),
    note: String(raw.note || ''),
    confirmations: Number(raw.confirmations || 1),
    status:
      raw.status === 'verified' || raw.status === 'dismissed'
        ? raw.status
        : 'pending',
    createdAt: String(raw.createdAt || 'Just now'),
    tripLabel: raw.tripLabel ? String(raw.tripLabel) : undefined,
  };
}

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...(init?.headers || {}),
      },
      signal: controller.signal,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const msg =
        (data && (data.error || data.message)) ||
        `Request failed (${res.status})`;
      throw new Error(String(msg));
    }
    return data as T;
  } finally {
    window.clearTimeout(timer);
  }
}

export async function fetchBootstrap(): Promise<BootstrapResponse> {
  const data = await requestJson<{
    trips?: Record<string, unknown>[];
    advisories?: Record<string, unknown>[];
    portals?: Portal[];
    reports?: Record<string, unknown>[];
    meta?: BootstrapResponse['meta'];
    weather?: WeatherData;
  }>('/bootstrap');

  return {
    trips: Array.isArray(data.trips) ? data.trips.map(normalizeTrip) : [],
    advisories: Array.isArray(data.advisories)
      ? data.advisories.map(normalizeAdvisory)
      : [],
    portals: Array.isArray(data.portals) ? data.portals : [],
    reports: Array.isArray(data.reports)
      ? data.reports.map(normalizeReport)
      : [],
    meta: data.meta || {
      lastSynced: new Date().toLocaleString(),
    },
    weather: data.weather,
  };
}

export async function fetchWeather(): Promise<WeatherData> {
  return requestJson<WeatherData>('/weather');
}

export async function patchTrip(
  id: string,
  payload: {
    status: Status;
    delay?: number;
    gate?: string;
    notes?: string;
    staffPin: string;
  },
): Promise<{ trip: Trip }> {
  const data = await requestJson<{ trip: Record<string, unknown> }>(
    `/trips/${encodeURIComponent(id)}`,
    {
      method: 'PATCH',
      body: JSON.stringify(payload),
    },
  );
  return { trip: normalizeTrip(data.trip) };
}

export async function postAdvisory(payload: {
  title: string;
  summary: string;
  category: string;
  severity: string;
  affectedDestinations: string[];
  affectedOperators: string[];
  source: string;
  sourceUrl?: string;
  staffPin: string;
}): Promise<{ advisory: Advisory }> {
  const data = await requestJson<{ advisory: Record<string, unknown> }>(
    '/advisories',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
  );
  return { advisory: normalizeAdvisory(data.advisory) };
}

export async function postReport(payload: {
  tripId: string;
  reporterRole: string;
  observedStatus: Status;
  delay: number;
  note: string;
  applyToBoard?: boolean;
}): Promise<{ report: CommunityReport; trip?: Trip }> {
  const data = await requestJson<{
    report: Record<string, unknown>;
    trip?: Record<string, unknown>;
  }>('/reports', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return {
    report: normalizeReport(data.report),
    trip: data.trip ? normalizeTrip(data.trip) : undefined,
  };
}

export async function patchReport(
  id: string,
  action: 'confirm' | 'verify' | 'dismiss',
): Promise<{ report: CommunityReport }> {
  const data = await requestJson<{ report: Record<string, unknown> }>(
    `/reports/${encodeURIComponent(id)}`,
    {
      method: 'PATCH',
      body: JSON.stringify({ action }),
    },
  );
  return { report: normalizeReport(data.report) };
}

export async function postReset(): Promise<BootstrapResponse> {
  const data = await requestJson<{
    trips?: Record<string, unknown>[];
    advisories?: Record<string, unknown>[];
    portals?: Portal[];
    reports?: Record<string, unknown>[];
    meta?: BootstrapResponse['meta'];
  }>('/reset', { method: 'POST', body: JSON.stringify({}) });

  return {
    trips: Array.isArray(data.trips) ? data.trips.map(normalizeTrip) : [],
    advisories: Array.isArray(data.advisories)
      ? data.advisories.map(normalizeAdvisory)
      : [],
    portals: Array.isArray(data.portals) ? data.portals : [],
    reports: Array.isArray(data.reports)
      ? data.reports.map(normalizeReport)
      : [],
    meta: data.meta || {
      lastSynced: new Date().toLocaleString(),
    },
  };
}
