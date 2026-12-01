import fs from 'node:fs';
import path from 'node:path';

const STORE_PATH = '/tmp/vintaport-vercel-store.json';
const STAFF_PIN = process.env.STAFF_PIN || 'ZAMBO2026';
const WEATHER_TTL_MS = 5 * 60 * 1000;

let memoryStore = null;
let weatherCache = { expiresAt: 0, data: null };

function formatPhtTimestamp(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Manila',
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour12: false,
  }).formatToParts(date);

  const get = (type) => parts.find((p) => p.type === type)?.value || '';
  return `${get('hour')}:${get('minute')} PHT · ${get('day')} ${get('month')} ${get('year')}`;
}

function wmoConditionLabel(code) {
  if (code === 0) return 'Clear sky';
  if (code <= 3) return 'Partly cloudy';
  if (code === 45 || code === 48) return 'Fog';
  if (code >= 51 && code <= 57) return 'Drizzle';
  if (code >= 61 && code <= 67) return 'Rain';
  if (code >= 80 && code <= 82) return 'Rain showers';
  if (code >= 95) return 'Thunderstorm';
  return 'Mixed conditions';
}

function seaStateLabel(waveHeightM) {
  if (waveHeightM == null || Number.isNaN(waveHeightM)) return 'Unknown';
  if (waveHeightM < 0.5) return 'Calm';
  if (waveHeightM < 1.25) return 'Slight';
  if (waveHeightM < 2.5) return 'Moderate';
  return 'Rough';
}

async function getLiveWeather() {
  const now = Date.now();
  if (weatherCache.data && now < weatherCache.expiresAt) {
    return weatherCache.data;
  }

  const forecastUrl =
    'https://api.open-meteo.com/v1/forecast?latitude=6.9214&longitude=122.0790&current=temperature_2m,wind_speed_10m,wind_gusts_10m,weather_code&timezone=Asia%2FManila';
  const marineUrl =
    'https://marine-api.open-meteo.com/v1/marine?latitude=6.9214&longitude=122.0790&current=wave_height,wave_period&timezone=Asia%2FManila';

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const [forecastRes, marineRes] = await Promise.all([
      fetch(forecastUrl, { signal: controller.signal }),
      fetch(marineUrl, { signal: controller.signal }),
    ]);
    clearTimeout(timer);

    if (!forecastRes.ok) {
      throw new Error(`Forecast HTTP ${forecastRes.status}`);
    }

    const forecastJson = await forecastRes.json();
    const current = forecastJson?.current;
    if (!current || current.temperature_2m === undefined) {
      throw new Error('Missing current forecast data');
    }

    let waveHeightM = null;
    let wavePeriodS = null;
    if (marineRes.ok) {
      const marineJson = await marineRes.json();
      if (marineJson?.current) {
        waveHeightM =
          marineJson.current.wave_height !== undefined ? Number(marineJson.current.wave_height) : null;
        wavePeriodS =
          marineJson.current.wave_period !== undefined ? Number(marineJson.current.wave_period) : null;
      }
    }

    const weatherCode = Number(current.weather_code ?? 0);
    const result = {
      available: true,
      location: 'Zamboanga Strait',
      temperatureC: Number(current.temperature_2m),
      windSpeedKmh: Number(current.wind_speed_10m ?? 0),
      windGustsKmh: Number(current.wind_gusts_10m ?? 0),
      weatherCode,
      conditionLabel: wmoConditionLabel(weatherCode),
      waveHeightM,
      wavePeriodS,
      seaStateLabel: seaStateLabel(waveHeightM),
      observedAt: current.time ? `${current.time} PHT` : formatPhtTimestamp(),
      source: 'Open-Meteo Weather & Marine API',
    };

    weatherCache = { expiresAt: now + WEATHER_TTL_MS, data: result };
    return result;
  } catch {
    return {
      available: false,
      source: 'Open-Meteo',
      error: 'Unavailable',
    };
  }
}

function createSeedData() {
  const verifiedAt = 'Sample timetable · Confirm with operator';

  const trips = [
    {
      id: 'trip-weesam-isabela-1',
      operator: 'Weesam Express',
      vessel: 'MV Weesam 8',
      origin: 'Zamboanga',
      destination: 'Isabela',
      time: '07:00',
      duration: '45m',
      type: 'Fast craft',
      fare: 260,
      gate: 'Pier 1 · Gate A',
      status: 'Boarding',
      delay: 0,
      source: 'Project brief / Pamasahe',
      verifiedAt,
      notes: 'Timetable changes reported in May, Aug, and Sep 2026; confirm departure at Pier 1.',
    },
    {
      id: 'trip-montenegro-isabela-1',
      operator: 'Montenegro',
      vessel: 'MV Reina Banderada',
      origin: 'Zamboanga',
      destination: 'Isabela',
      time: '08:30',
      duration: '1h 30m',
      type: 'RoRo',
      fare: 190,
      gate: 'RoRo Ramp 2',
      status: 'Loading cargo',
      delay: 35,
      source: 'Project brief / Pamasahe',
      verifiedAt,
      notes: 'RoRo crossing; cargo loading may push departure.',
    },
    {
      id: 'trip-fastcat-isabela-1',
      operator: 'FastCat',
      vessel: 'MV FastCat M11',
      origin: 'Zamboanga',
      destination: 'Isabela',
      time: '10:30',
      duration: '1h 05m',
      type: 'RoRo',
      fare: 240,
      gate: 'RoRo Ramp 1',
      status: 'On time',
      delay: 0,
      source: 'Project brief / 12Go',
      verifiedAt,
      notes: 'Walk-in office reported at Port Area, R.T. Lim Boulevard, Cawa-Cawa.',
    },
    {
      id: 'trip-aleson-lamitan-1',
      operator: 'Aleson Shipping',
      vessel: 'MV Ciara Joie 5',
      origin: 'Zamboanga',
      destination: 'Lamitan',
      time: '09:15',
      duration: '1h 15m',
      type: 'RoRo',
      fare: 210,
      gate: 'Pier 2 · Gate B',
      status: 'On time',
      delay: 0,
      source: 'Pamasahe (Aug 2026)',
      verifiedAt,
      notes: 'Reported partial resumption on Zamboanga–Lamitan route in late August 2026.',
    },
    {
      id: 'trip-fastcat-lamitan-1',
      operator: 'FastCat',
      vessel: 'MV FastCat M12',
      origin: 'Zamboanga',
      destination: 'Lamitan',
      time: '13:00',
      duration: '1h 00m',
      type: 'RoRo',
      fare: 250,
      gate: 'RoRo Ramp 1',
      status: 'On time',
      delay: 0,
      source: 'Project brief / Manila Times',
      verifiedAt,
      notes: 'Alternative RoRo sailing to Lamitan.',
    },
    {
      id: 'trip-weesam-jolo-1',
      operator: 'Weesam Express',
      vessel: 'MV Weesam 6',
      origin: 'Zamboanga',
      destination: 'Jolo',
      time: '08:00',
      duration: '3h 30m',
      type: 'Fast craft',
      fare: 850,
      gate: 'Pier 1 · Gate C',
      status: 'PCG gale hold',
      delay: 0,
      source: 'Project brief / PCG notice',
      verifiedAt,
      notes: 'Fast craft subject to PCG sea travel advisories in rough weather.',
    },
    {
      id: 'trip-montenegro-jolo-1',
      operator: 'Montenegro',
      vessel: 'MV Maria Rebecca',
      origin: 'Zamboanga',
      destination: 'Jolo',
      time: '19:30',
      duration: '6h 30m',
      type: 'RoRo',
      fare: 680,
      gate: 'RoRo Ramp 3',
      status: 'On time',
      delay: 0,
      source: 'DOTr / GMA News',
      verifiedAt,
      notes: 'Listed by DOTr as an alternative operator on Zamboanga–Jolo.',
    },
    {
      id: 'trip-ibnerizam-jolo-1',
      operator: 'Ibnerizam Shipping Lines',
      vessel: 'MV Ibnerizam 1',
      origin: 'Zamboanga',
      destination: 'Jolo',
      time: '20:00',
      duration: '7h 00m',
      type: 'RoRo',
      fare: 620,
      gate: 'Pier 3 · Gate A',
      status: 'On time',
      delay: 0,
      source: 'DOTr / GMA News',
      verifiedAt,
      notes: 'Named by DOTr as an alternate on Zamboanga–Jolo. Port-office ticketing unverified.',
    },
    {
      id: 'trip-aleson-jolo-1',
      operator: 'Aleson Shipping',
      vessel: 'MV Trisha / Fleet Route',
      origin: 'Zamboanga',
      destination: 'Jolo',
      time: '20:30',
      duration: '6h 45m',
      type: 'RoRo',
      fare: 650,
      gate: 'Pier 2 · Suspended',
      status: 'Suspended',
      delay: 0,
      source: 'MindaNews / DOTr (2026)',
      verifiedAt,
      notes: 'Fleet suspended since Jan 2026; check Montenegro or Ibnerizam for Jolo.',
    },
    {
      id: 'trip-ever-bongao-1',
      operator: 'Ever Shipping Lines',
      vessel: 'MV Ever Queen',
      origin: 'Zamboanga',
      destination: 'Bongao',
      time: '18:00',
      duration: '14h 00m',
      type: 'RoRo',
      fare: 1250,
      gate: 'Pier 3 · Gate B',
      status: 'On time',
      delay: 0,
      source: 'Project brief',
      verifiedAt,
      notes: 'Serves Zamboanga–Bongao; port-office purchase likely but unverified.',
    },
    {
      id: 'trip-aleson-bongao-1',
      operator: 'Aleson Shipping',
      vessel: 'MV Lady Mary Joy',
      origin: 'Zamboanga',
      destination: 'Bongao',
      time: '17:30',
      duration: '13h 30m',
      type: 'RoRo',
      fare: 1200,
      gate: 'Pier 2 · Suspended',
      status: 'Suspended',
      delay: 0,
      source: 'MindaNews (Apr 2026)',
      verifiedAt,
      notes: 'Fleet suspended since Jan 2026; check Ever Shipping Lines for Bongao.',
    },
    {
      id: 'trip-ever-olutanga-1',
      operator: 'Ever Shipping Lines',
      vessel: 'MV Ever Star',
      origin: 'Zamboanga',
      destination: 'Olutanga',
      time: '16:30',
      duration: '5h 30m',
      type: 'RoRo',
      fare: 540,
      gate: 'Pier 3 · Gate C',
      status: 'On time',
      delay: 0,
      source: 'Project brief',
      verifiedAt,
      notes: 'Zamboanga to Olutanga, Zamboanga Sibugay crossing.',
    },
  ];

  const advisories = [
    {
      id: 'adv-pcg-sulu-gale',
      title: 'PCG Zamboanga: Sea travel advisories for Sulu & Tawi-Tawi',
      summary:
        'Philippine Coast Guard in Zamboanga issues vessel suspensions separately from operator pages during rough weather (e.g., Sulu/Tawi-Tawi trips lifted July 9, 2026). Check Coast Guard notices before heading to the pier.',
      category: 'Coast Guard',
      severity: 'critical',
      affectedDestinations: ['Jolo', 'Bongao'],
      affectedOperators: ['Weesam Express'],
      source: 'SunStar Zamboanga / PCG',
      sourceUrl: 'https://www.sunstar.com.ph/zamboanga/boat-trips-suspension-from-zamboanga-to-sulu-tawi-tawi-lifted',
      publishedAt: 'Reference · Project brief',
      active: true,
    },
    {
      id: 'adv-dotr-aleson-suspension',
      title: 'DOTr / MindaNews: Aleson 2026 fleet suspension & Lamitan resumption',
      summary:
        'Aleson passenger and cargo fleet was suspended after January 2026, with MV Ciara Joie 5 resuming Zamboanga–Lamitan in late August 2026. DOTr listed Montenegro, Weesam, Ibnerizam, and Ever Lines as alternatives.',
      category: 'DOTr / MARINA',
      severity: 'warning',
      affectedDestinations: ['Jolo', 'Bongao', 'Lamitan'],
      affectedOperators: ['Aleson Shipping', 'Montenegro', 'Ibnerizam Shipping Lines', 'Ever Shipping Lines'],
      source: 'MindaNews / GMA News',
      sourceUrl: 'https://www.gmanetwork.com/news/topstories/nation/974637/dotr-releases-alternative-shipping-lines-to-routes-affected-by-aleson-suspension/story',
      publishedAt: 'Reference · Project brief',
      active: true,
    },
    {
      id: 'adv-weesam-timetable',
      title: 'Weesam Express: Frequent Zamboanga–Isabela timetable updates',
      summary:
        'Weesam Express announced timetable changes on May 2–3, August 24, and September 9, 2026. Confirm current sailing times before travel.',
      category: 'Operator Notice',
      severity: 'info',
      affectedDestinations: ['Isabela'],
      affectedOperators: ['Weesam Express'],
      source: 'Pamasahe',
      sourceUrl: 'https://pamasahe.com/posts/weesam-express-announces-updated-zamboanga-isabela-ferry-schedule-effective-august-24-2026',
      publishedAt: 'Reference · Project brief',
      active: true,
    },
    {
      id: 'adv-montenegro-antifixer',
      title: 'Port Operations: Ticketing delays & fixer warning',
      summary:
        'Basilan travelers have raised ticketing delays and fixers. Use operator booths inside the port or listed booking channels and confirm fares directly.',
      category: 'Port Operations',
      severity: 'info',
      affectedDestinations: ['Isabela', 'Lamitan', 'Jolo', 'Bongao', 'Olutanga'],
      affectedOperators: ['Montenegro', 'FastCat', 'Weesam Express', 'Ever Shipping Lines', 'Ibnerizam Shipping Lines'],
      source: 'Pamasahe / Project brief',
      publishedAt: 'Reference · Project brief',
      active: true,
    },
  ];

  const portals = [
    {
      id: 'portal-weesam-web',
      name: 'Weesam Express',
      mark: 'WE',
      kind: 'Operator website',
      operators: ['Weesam Express'],
      url: 'https://www.weesam.ph',
      domain: 'weesam.ph',
      color: '#386751',
      verifiedStatus: 'Unverified · Confirm with operator',
      note: 'Cited in secondhand reports as www.weesam.ph; not tested end-to-end.',
    },
    {
      id: 'portal-fastcat-web',
      name: 'FastCat',
      mark: 'FC',
      kind: 'Operator website',
      operators: ['FastCat'],
      url: 'https://fastcat.ph',
      domain: 'fastcat.ph',
      color: '#254b40',
      verifiedStatus: 'Unverified · Confirm with operator',
      note: 'Online ticketing appears to be fastcat.ph; compare rates with walk-in counter.',
    },
    {
      id: 'portal-zambo-port-office',
      name: 'Port Area Walk-in Offices',
      mark: 'PZ',
      kind: 'Walk-in office',
      operators: ['FastCat', 'Weesam Express', 'Montenegro', 'Aleson Shipping', 'Ever Shipping Lines', 'Ibnerizam Shipping Lines'],
      domain: 'R.T. Lim Blvd, Cawa-Cawa',
      address: 'Port Area, R.T. Lim Boulevard, Cawa-Cawa, Zamboanga City',
      color: '#b66c46',
      verifiedStatus: 'Unverified · Confirm at port',
      note: 'FastCat walk-in office reported at Cawa-Cawa; Ever and Ibnerizam likely sell at port booths (unverified).',
    },
    {
      id: 'portal-montenegro-kcc',
      name: 'Montenegro Satellite Desks',
      mark: 'MN',
      kind: 'Walk-in office',
      operators: ['Montenegro'],
      domain: 'KCC Mall / Alejo Alvarez St',
      address: 'KCC Mall de Zamboanga & Alejo Alvarez St, Zamboanga City',
      color: '#8c4f32',
      verifiedStatus: 'Unverified · Confirm with operator',
      note: 'Pledged online booking, KCC Mall, and Alejo Alvarez St desks; live status unconfirmed.',
    },
    {
      id: 'barkota',
      name: 'Barkota',
      mark: 'BK',
      kind: 'Third-party portal',
      operators: ['Montenegro', 'Ibnerizam Shipping Lines'],
      url: 'https://www.barkota.com',
      domain: 'barkota.com',
      color: '#3f6a58',
      verifiedStatus: 'Third-party portal',
      note: 'Third-party ferry booking platform; check route availability before paying.',
    },
    {
      id: 'portal-12go',
      name: '12Go',
      mark: '12',
      kind: 'Third-party portal',
      operators: ['FastCat', 'Weesam Express'],
      url: 'https://12go.asia/en/ferry/zamboanga/basilan',
      domain: '12go.asia',
      color: '#4c6b5d',
      verifiedStatus: 'Third-party portal',
      note: 'Third-party aggregator listing FastCat and Weesam crossings; service fees may apply.',
    },
    {
      id: 'portal-phbus',
      name: 'PHBus',
      mark: 'PB',
      kind: 'Third-party portal',
      operators: ['Weesam Express', 'Aleson Shipping'],
      url: 'https://phbus.com/weesam',
      domain: 'phbus.com',
      color: '#5a7468',
      verifiedStatus: 'Third-party portal',
      note: '12Go partner portal listing Weesam Express and Aleson.',
    },
    {
      id: 'portal-bustickets',
      name: 'BusTickets.ph',
      mark: 'BT',
      kind: 'Third-party portal',
      operators: ['Weesam Express', 'Aleson Shipping'],
      url: 'https://bustickets.ph',
      domain: 'bustickets.ph',
      color: '#637a6f',
      verifiedStatus: 'Third-party portal',
      note: 'Third-party portal; verify active sailing status before booking.',
    },
    {
      id: 'portal-pamasahe',
      name: 'Pamasahe & Direct Ferries',
      mark: 'PM',
      kind: 'Information only',
      operators: ['Weesam Express', 'Montenegro', 'Aleson Shipping'],
      url: 'https://pamasahe.com',
      domain: 'pamasahe.com',
      color: '#73857d',
      verifiedStatus: 'Information only',
      note: 'Schedule and fare reference only; does not issue boarding passes.',
    },
  ];

  const reports = [];

  return { trips, advisories, portals, reports };
}

function readStore() {
  if (memoryStore) return memoryStore;
  try {
    if (fs.existsSync(STORE_PATH)) {
      const raw = fs.readFileSync(STORE_PATH, 'utf8');
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.trips) && Array.isArray(parsed.advisories)) {
        memoryStore = parsed;
        return memoryStore;
      }
    }
  } catch {
    // Fall through to seed data
  }
  memoryStore = createSeedData();
  writeStore(memoryStore);
  return memoryStore;
}

function writeStore(store) {
  memoryStore = store;
  try {
    fs.mkdirSync(path.dirname(STORE_PATH), { recursive: true });
    fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2), 'utf8');
  } catch {
    // In-memory store remains active if /tmp is unavailable
  }
}

async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') {
    return req.body;
  }
  if (typeof req.body === 'string' && req.body.trim()) {
    return JSON.parse(req.body);
  }
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (!raw) return {};
  return JSON.parse(raw);
}

function sendJson(res, statusCode, payload) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

function setCorsHeaders(res) {
  res.setHeader('Access-Control-Allow-Origin', process.env.CORS_ORIGIN || '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
}

export default async function handler(req, res) {
  setCorsHeaders(res);

  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  const url = new URL(req.url || '/', 'http://localhost');
  const pathname = url.pathname.replace(/\/+$/, '') || '/';
  const method = (req.method || 'GET').toUpperCase();
  const store = readStore();

  try {
    // 1. GET /api/health
    if (method === 'GET' && pathname === '/api/health') {
      return sendJson(res, 200, {
        ok: true,
        service: 'vintaport-api',
        timestamp: new Date().toISOString(),
        stats: {
          trips: store.trips.length,
          advisories: store.advisories.length,
          portals: store.portals.length,
          reports: store.reports.length,
        },
      });
    }

    // GET /api/weather
    if (method === 'GET' && pathname === '/api/weather') {
      const weather = await getLiveWeather();
      return sendJson(res, 200, weather);
    }

    // 2. GET /api/bootstrap
    if (method === 'GET' && pathname === '/api/bootstrap') {
      const weather = await getLiveWeather();
      return sendJson(res, 200, {
        trips: store.trips,
        advisories: store.advisories,
        portals: store.portals,
        reports: store.reports,
        weather,
        meta: {
          lastSynced: formatPhtTimestamp(),
        },
      });
    }

    // 3. GET /api/trips
    if (method === 'GET' && pathname === '/api/trips') {
      const destination = url.searchParams.get('destination')?.toLowerCase();
      const operator = url.searchParams.get('operator')?.toLowerCase();
      const type = url.searchParams.get('type')?.toLowerCase();

      const filtered = store.trips.filter((trip) => {
        if (destination && destination !== 'all' && trip.destination.toLowerCase() !== destination) {
          return false;
        }
        if (operator && operator !== 'all' && trip.operator.toLowerCase() !== operator) {
          return false;
        }
        if (type && type !== 'all' && trip.type.toLowerCase() !== type) {
          return false;
        }
        return true;
      });

      return sendJson(res, 200, filtered);
    }

    // 4. PATCH /api/trips/:id
    const tripMatch = pathname.match(/^\/api\/trips\/([^/]+)$/);
    if (method === 'PATCH' && tripMatch) {
      const tripId = decodeURIComponent(tripMatch[1]);
      const trip = store.trips.find((t) => t.id === tripId);
      if (!trip) {
        return sendJson(res, 404, { error: 'Trip not found' });
      }

      const body = await readJsonBody(req);
      if (body.status !== undefined) trip.status = body.status;
      if (body.delay !== undefined) trip.delay = Number(body.delay) || 0;
      if (body.gate !== undefined) trip.gate = String(body.gate);
      if (body.time !== undefined) trip.time = String(body.time);
      if (body.fare !== undefined) trip.fare = Number(body.fare) || trip.fare;
      if (body.notes !== undefined) trip.notes = String(body.notes);

      if (body.staffPin && body.staffPin === STAFF_PIN) {
        trip.source = body.source || 'Operator / port staff update';
      } else if (body.source) {
        trip.source = String(body.source);
      } else {
        trip.source = 'Demo operator update';
      }

      trip.verifiedAt = formatPhtTimestamp();
      writeStore(store);
      return sendJson(res, 200, { trip });
    }

    // 5. GET /api/advisories
    if (method === 'GET' && pathname === '/api/advisories') {
      return sendJson(res, 200, store.advisories);
    }

    // 6. POST /api/advisories
    if (method === 'POST' && pathname === '/api/advisories') {
      const body = await readJsonBody(req);
      if (!body.title || !body.summary) {
        return sendJson(res, 400, { error: 'title and summary are required' });
      }

      const advisory = {
        id: `adv-${Date.now()}`,
        title: String(body.title),
        summary: String(body.summary),
        category: body.category || 'Port Operations',
        severity: body.severity || 'info',
        affectedDestinations: Array.isArray(body.affectedDestinations)
          ? body.affectedDestinations
          : [],
        affectedOperators: Array.isArray(body.affectedOperators)
          ? body.affectedOperators
          : [],
        source: body.source || (body.staffPin === STAFF_PIN ? 'Port / Operator Staff' : 'Demo Advisory Desk'),
        ...(body.sourceUrl ? { sourceUrl: String(body.sourceUrl) } : {}),
        publishedAt: formatPhtTimestamp(),
        active: body.active !== undefined ? Boolean(body.active) : true,
      };

      store.advisories.unshift(advisory);
      writeStore(store);
      return sendJson(res, 201, { advisory });
    }

    // 7. GET /api/portals
    if (method === 'GET' && pathname === '/api/portals') {
      return sendJson(res, 200, store.portals);
    }

    // 8. GET /api/reports
    if (method === 'GET' && pathname === '/api/reports') {
      return sendJson(res, 200, store.reports);
    }

    // 9. POST /api/reports
    if (method === 'POST' && pathname === '/api/reports') {
      const body = await readJsonBody(req);
      if (!body.tripId || !body.observedStatus || !body.note) {
        return sendJson(res, 400, { error: 'tripId, observedStatus, and note are required' });
      }

      const trip = store.trips.find((t) => t.id === body.tripId);
      const routeLabel = trip
        ? `${trip.origin} → ${trip.destination} · ${trip.operator} (${trip.time})`
        : String(body.routeLabel || body.tripId);

      const report = {
        id: `rep-${Date.now()}`,
        tripId: String(body.tripId),
        routeLabel,
        reporterRole: body.reporterRole || 'Passenger',
        observedStatus: body.observedStatus,
        delay: Number(body.delay) || 0,
        note: String(body.note),
        moderationStatus: body.reporterRole === 'Port Staff' || body.reporterRole === 'Operator Rep' ? 'verified' : 'pending',
        confirmations: 1,
        createdAt: formatPhtTimestamp(),
      };

      store.reports.unshift(report);

      let updatedTrip;
      if (trip && body.applyToBoard !== false) {
        trip.status = body.observedStatus;
        if (body.delay !== undefined) {
          trip.delay = Number(body.delay) || 0;
        } else if (body.observedStatus === 'Loading cargo' && trip.delay === 0) {
          trip.delay = 20;
        }
        trip.source = `Community report (${report.reporterRole})`;
        trip.verifiedAt = formatPhtTimestamp();
        updatedTrip = trip;
      }

      writeStore(store);
      return sendJson(res, 201, { report, ...(updatedTrip ? { trip: updatedTrip } : {}) });
    }

    // 10. PATCH /api/reports/:id
    const reportMatch = pathname.match(/^\/api\/reports\/([^/]+)$/);
    if (method === 'PATCH' && reportMatch) {
      const reportId = decodeURIComponent(reportMatch[1]);
      const report = store.reports.find((r) => r.id === reportId);
      if (!report) {
        return sendJson(res, 404, { error: 'Report not found' });
      }

      const body = await readJsonBody(req);
      const action = body.action;

      if (action === 'confirm') {
        report.confirmations += 1;
        if (report.confirmations >= 3) {
          report.moderationStatus = 'verified';
        }
      } else if (action === 'verify') {
        report.moderationStatus = 'verified';
      } else if (action === 'dismiss') {
        report.moderationStatus = 'dismissed';
      } else {
        return sendJson(res, 400, { error: 'Invalid action. Use confirm, verify, or dismiss.' });
      }

      writeStore(store);
      return sendJson(res, 200, { report });
    }

    // 11. POST /api/reset
    if (method === 'POST' && pathname === '/api/reset') {
      const fresh = createSeedData();
      writeStore(fresh);
      return sendJson(res, 200, {
        ok: true,
        trips: fresh.trips,
        advisories: fresh.advisories,
        portals: fresh.portals,
        reports: fresh.reports,
      });
    }

    return sendJson(res, 404, { error: `Route not found: ${method} ${pathname}` });
  } catch (err) {
    return sendJson(res, 500, {
      error: 'Internal server error',
      message: err instanceof Error ? err.message : String(err),
    });
  }
}
