import fs from 'node:fs';
import path from 'node:path';

const STORE_PATH = '/tmp/vintaport-vercel-store.json';
const STAFF_PIN = process.env.STAFF_PIN || 'ZAMBO2026';

let memoryStore = null;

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

function createSeedData() {
  const verifiedAt = '14:00 PHT · 01 Dec 2026';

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
      source: 'Weesam Express timetable',
      verifiedAt,
      notes: 'Updated timetable effective Sep 9, 2026. Check-in closes 20 minutes before departure.',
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
      source: 'Port of Zamboanga dispatcher',
      verifiedAt,
      notes: 'Heavy cargo loading for Basilan supply trucks; passengers boarding on upper deck.',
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
      source: 'FastCat official counter',
      verifiedAt,
      notes: 'Air-conditioned tourist and economy cabins available; walk-in office at Cawa-Cawa.',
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
      source: 'MARINA / Aleson notice',
      verifiedAt,
      notes: 'Resumed operations late August 2026 on Zamboanga–Lamitan route following fleet clearance.',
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
      source: 'FastCat official counter',
      verifiedAt,
      notes: 'Alternative RoRo sailing to Lamitan with vehicle deck capacity.',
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
      source: 'PCG Zamboanga sea travel advisory',
      verifiedAt,
      notes: 'Fast craft held due to rough seas advisory in Sulu Sea. Larger RoRo vessels remain cleared.',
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
      source: 'DOTr / Montenegro dispatch',
      verifiedAt,
      notes: 'DOTr-listed alternative RoRo sailing for Zamboanga–Jolo overnight crossing.',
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
      source: 'DOTr alternative lines bulletin',
      verifiedAt,
      notes: 'DOTr-designated alternative shipping line on Zamboanga–Jolo; tickets sold at port office.',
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
      source: 'DOTr / MARINA fleet suspension',
      verifiedAt,
      notes: 'Suspended following Jan 2026 fleet grounding. Use Montenegro or Ibnerizam Shipping Lines.',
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
      source: 'Ever Shipping port counter',
      verifiedAt,
      notes: 'Primary overnight passenger and cargo link to Bongao, Tawi-Tawi.',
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
      source: 'MARINA suspension notice',
      verifiedAt,
      notes: 'Route suspended under fleet grounding; transfer to Ever Shipping Lines (MV Ever Queen).',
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
      source: 'Ever Shipping port counter',
      verifiedAt,
      notes: 'Direct Zamboanga to Olutanga, Zamboanga Sibugay crossing.',
    },
  ];

  const advisories = [
    {
      id: 'adv-pcg-sulu-gale',
      title: 'PCG Zamboanga: Fast craft gale hold for Sulu Sea (Jolo)',
      summary:
        'Philippine Coast Guard Station Zamboanga placed fast craft below 250 GT on temporary hold for Jolo due to gusty northeast winds. Larger RoRo vessels (Montenegro, Ibnerizam) remain cleared to sail.',
      category: 'Coast Guard',
      severity: 'critical',
      affectedDestinations: ['Jolo'],
      affectedOperators: ['Weesam Express'],
      source: 'PCG Zamboanga Sea Travel Advisory',
      sourceUrl: 'https://coastguard.gov.ph',
      publishedAt: '13:15 PHT · 01 Dec 2026',
      active: true,
    },
    {
      id: 'adv-dotr-aleson-suspension',
      title: 'DOTr / MARINA: Aleson fleet suspension & Lamitan partial resumption',
      summary:
        'Following the January 2026 fleet suspension, MV Ciara Joie 5 has resumed Zamboanga–Lamitan trips. Jolo and Bongao routes remain suspended; DOTr lists Montenegro, Ibnerizam, and Ever Shipping Lines as active alternatives.',
      category: 'DOTr / MARINA',
      severity: 'warning',
      affectedDestinations: ['Jolo', 'Bongao', 'Lamitan'],
      affectedOperators: ['Aleson Shipping', 'Montenegro', 'Ibnerizam Shipping Lines', 'Ever Shipping Lines'],
      source: 'DOTr / MARINA Maritime Bulletin',
      sourceUrl: 'https://dotr.gov.ph',
      publishedAt: '09:00 PHT · 01 Dec 2026',
      active: true,
    },
    {
      id: 'adv-weesam-timetable',
      title: 'Weesam Express: Updated Zamboanga–Isabela daily fast craft timetable',
      summary:
        'Effective September 9, 2026, Weesam Express runs daily fast craft departures from Zamboanga Pier 1 to Isabela City starting at 07:00 PHT. Passengers should arrive 30 minutes prior for baggage screening.',
      category: 'Operator Notice',
      severity: 'info',
      affectedDestinations: ['Isabela'],
      affectedOperators: ['Weesam Express'],
      source: 'Weesam Express Official Notice',
      sourceUrl: 'https://www.weesam.ph',
      publishedAt: '08:00 PHT · 01 Dec 2026',
      active: true,
    },
    {
      id: 'adv-montenegro-antifixer',
      title: 'Port Operations: Anti-fixer & authorized ticketing reminder',
      summary:
        'Buy tickets only at official operator booths inside Port of Zamboanga (R.T. Lim Blvd, Cawa-Cawa), KCC Mall de Zamboanga counters, or verified operator websites. Avoid sidewalk fixers charging markups.',
      category: 'Port Operations',
      severity: 'info',
      affectedDestinations: ['Isabela', 'Lamitan', 'Jolo', 'Bongao', 'Olutanga'],
      affectedOperators: ['Montenegro', 'FastCat', 'Weesam Express', 'Ever Shipping Lines', 'Ibnerizam Shipping Lines'],
      source: 'PPA Zamboanga & Montenegro Ticketing Notice',
      publishedAt: '07:30 PHT · 01 Dec 2026',
      active: true,
    },
  ];

  const portals = [
    {
      id: 'portal-weesam-web',
      name: 'Weesam Express Official',
      mark: 'WE',
      kind: 'Operator website',
      operators: ['Weesam Express'],
      url: 'https://www.weesam.ph',
      domain: 'weesam.ph',
      color: '#386751',
      verifiedStatus: 'Official channel',
      note: 'Primary operator website cited for Zamboanga–Isabela and Jolo fast craft schedules and bookings.',
    },
    {
      id: 'portal-fastcat-web',
      name: 'FastCat Online Ticketing',
      mark: 'FC',
      kind: 'Operator website',
      operators: ['FastCat'],
      url: 'https://fastcat.ph',
      domain: 'fastcat.ph',
      color: '#254b40',
      verifiedStatus: 'Official channel',
      note: 'Archipelago Philippine Ferries official site. Compare online convenience fees with walk-in counter rates.',
    },
    {
      id: 'portal-zambo-port-office',
      name: 'Port of Zamboanga Terminal Counters',
      mark: 'PZ',
      kind: 'Walk-in office',
      operators: ['Weesam Express', 'Montenegro', 'FastCat', 'Aleson Shipping', 'Ever Shipping Lines', 'Ibnerizam Shipping Lines'],
      domain: 'R.T. Lim Blvd, Cawa-Cawa',
      address: 'Port Area, R.T. Lim Boulevard, Cawa-Cawa, Zamboanga City',
      color: '#b66c46',
      verifiedStatus: 'Authorized counter',
      note: 'Official walk-in operator booths inside the port gate. Recommended for Ever, Ibnerizam, and same-day RoRo tickets without fixer markups.',
    },
    {
      id: 'portal-montenegro-kcc',
      name: 'Montenegro Satellite & KCC Counter',
      mark: 'MN',
      kind: 'Walk-in office',
      operators: ['Montenegro'],
      domain: 'KCC Mall / Alejo Alvarez St',
      address: 'KCC Mall de Zamboanga & Alejo Alvarez St, Zamboanga City',
      color: '#8c4f32',
      verifiedStatus: 'Authorized counter',
      note: 'Authorized satellite ticketing desks pledged by Montenegro to reduce port queues and fixer exposure.',
    },
    {
      id: 'portal-12go',
      name: '12Go Asia',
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
      note: 'Partner booking portal carrying Weesam Express and historical Aleson listings.',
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
      note: 'Third-party e-ticket reseller; verify active sailing status before paying during disruptions.',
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
      note: 'Schedule and fare reference guide; does not issue official port boarding passes.',
    },
  ];

  const reports = [
    {
      id: 'rep-1',
      tripId: 'trip-montenegro-isabela-1',
      routeLabel: 'Zamboanga → Isabela · Montenegro (08:30)',
      reporterRole: 'Port Staff',
      observedStatus: 'Loading cargo',
      delay: 35,
      note: 'Two delivery trucks still boarding at RoRo Ramp 2; departure pushed ~35 mins.',
      moderationStatus: 'verified',
      confirmations: 4,
      createdAt: '13:45 PHT · 01 Dec 2026',
    },
    {
      id: 'rep-2',
      tripId: 'trip-weesam-jolo-1',
      routeLabel: 'Zamboanga → Jolo · Weesam Express (08:00)',
      reporterRole: 'Passenger',
      observedStatus: 'PCG gale hold',
      delay: 0,
      note: 'PCG personnel advised fast craft passengers to rebook or take evening RoRo.',
      moderationStatus: 'verified',
      confirmations: 3,
      createdAt: '13:20 PHT · 01 Dec 2026',
    },
    {
      id: 'rep-3',
      tripId: 'trip-aleson-lamitan-1',
      routeLabel: 'Zamboanga → Lamitan · Aleson Shipping (09:15)',
      reporterRole: 'Operator Rep',
      observedStatus: 'On time',
      delay: 0,
      note: 'MV Ciara Joie 5 open for walk-in ticketing at Pier 2 Gate B.',
      moderationStatus: 'pending',
      confirmations: 2,
      createdAt: '12:50 PHT · 01 Dec 2026',
    },
  ];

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

function computeMeta(store) {
  const destinations = [...new Set(store.trips.map((t) => t.destination))];
  const verifiedDestinations = destinations.filter((dest) => {
    const destTrips = store.trips.filter((t) => t.destination === dest);
    const hasVerifiedTrip = destTrips.some((t) => Boolean(t.verifiedAt && t.source));
    const hasOfficialPortal = destTrips.some((t) =>
      store.portals.some(
        (p) =>
          (p.verifiedStatus === 'Official channel' || p.verifiedStatus === 'Authorized counter') &&
          p.operators.includes(t.operator)
      )
    );
    return hasVerifiedTrip && hasOfficialPortal;
  });

  const totalRoutesCount = destinations.length;
  const verifiedRoutesCount = verifiedDestinations.length;
  const sdgCoveragePct =
    totalRoutesCount > 0 ? Math.round((verifiedRoutesCount / totalRoutesCount) * 100) : 0;

  return {
    lastSynced: formatPhtTimestamp(),
    sdgCoveragePct,
    verifiedRoutesCount,
    totalRoutesCount,
  };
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

    // 2. GET /api/bootstrap
    if (method === 'GET' && pathname === '/api/bootstrap') {
      return sendJson(res, 200, {
        trips: store.trips,
        advisories: store.advisories,
        portals: store.portals,
        reports: store.reports,
        meta: computeMeta(store),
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
        trip.source = body.source || 'Verified operator / port staff';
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
        source: body.source || (body.staffPin === STAFF_PIN ? 'Verified Port / Operator Staff' : 'Demo Advisory Desk'),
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
