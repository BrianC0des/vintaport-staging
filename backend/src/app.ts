import cors from 'cors';
import express, { Request, Response } from 'express';
import { getStorePath, readStore, resetStore, writeStore } from './store';
import { formatPhtNow } from './time';
import {
  Advisory,
  AdvisoryCategory,
  AdvisorySeverity,
  CommunityReport,
  ReporterRole,
  Trip,
  TripStatus,
  VALID_TRIP_STATUSES,
} from './types';

export const app = express();

const corsOrigin = process.env.CORS_ORIGIN || '*';
app.use(cors({ origin: corsOrigin }));
app.use(express.json());

const STAFF_PIN = 'ZAMBO2026';

function isValidTripStatus(value: unknown): value is TripStatus {
  return typeof value === 'string' && VALID_TRIP_STATUSES.includes(value as TripStatus);
}

function computeBootstrapMeta(store: ReturnType<typeof readStore>) {
  const destinations = Array.from(new Set(store.trips.map((t) => t.destination)));
  const totalRoutesCount = destinations.length;

  const verifiedChannels = new Set(
    store.portals
      .filter(
        (p) =>
          p.verifiedStatus === 'Official channel' || p.verifiedStatus === 'Authorized counter'
      )
      .flatMap((p) => p.operators)
  );

  const verifiedRoutesCount = destinations.filter((dest) => {
    const routeTrips = store.trips.filter((t) => t.destination === dest);
    const hasStatus = routeTrips.some((t) => Boolean(t.verifiedAt && t.status));
    const hasOfficialChannel = routeTrips.some((t) => verifiedChannels.has(t.operator));
    return hasStatus && hasOfficialChannel;
  }).length;

  const sdgCoveragePct =
    totalRoutesCount > 0 ? Math.round((verifiedRoutesCount / totalRoutesCount) * 100) : 0;

  return {
    lastSynced: store.lastSynced,
    sdgCoveragePct,
    verifiedRoutesCount,
    totalRoutesCount,
  };
}

app.get('/api/health', (_req: Request, res: Response) => {
  const store = readStore();
  res.json({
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
});

app.get('/api/bootstrap', (_req: Request, res: Response) => {
  const store = readStore();
  res.json({
    trips: store.trips,
    advisories: store.advisories,
    portals: store.portals,
    reports: store.reports,
    meta: computeBootstrapMeta(store),
  });
});

app.get('/api/trips', (req: Request, res: Response) => {
  const store = readStore();
  const destination =
    typeof req.query.destination === 'string' ? req.query.destination.trim() : '';
  const operator =
    typeof req.query.operator === 'string' ? req.query.operator.trim() : '';
  const type = typeof req.query.type === 'string' ? req.query.type.trim() : '';

  const filtered = store.trips.filter((trip) => {
    if (
      destination &&
      destination.toLowerCase() !== 'all destinations' &&
      trip.destination.toLowerCase() !== destination.toLowerCase()
    ) {
      return false;
    }
    if (
      operator &&
      operator.toLowerCase() !== 'all operators' &&
      trip.operator.toLowerCase() !== operator.toLowerCase()
    ) {
      return false;
    }
    if (
      type &&
      type.toLowerCase() !== 'all vessels' &&
      trip.type.toLowerCase() !== type.toLowerCase()
    ) {
      return false;
    }
    return true;
  });

  res.json(filtered);
});

app.patch('/api/trips/:id', (req: Request, res: Response) => {
  const store = readStore();
  const idx = store.trips.findIndex((t) => t.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: `Trip ${req.params.id} not found` });
    return;
  }

  const body = (req.body ?? {}) as Record<string, unknown>;
  const existing = store.trips[idx];

  if (body.status !== undefined && !isValidTripStatus(body.status)) {
    res.status(400).json({ error: 'Invalid trip status' });
    return;
  }

  const rawPin = typeof body.staffPin === 'string' ? body.staffPin.trim() : '';
  if (rawPin && rawPin !== STAFF_PIN) {
    res.status(403).json({ error: 'Invalid staff PIN' });
    return;
  }

  const verifiedAt = formatPhtNow();
  const nextStatus: TripStatus = isValidTripStatus(body.status)
    ? body.status
    : existing.status;

  let nextDelay = existing.delay;
  if (typeof body.delay === 'number' && Number.isFinite(body.delay)) {
    nextDelay = Math.max(0, Math.round(body.delay));
  } else if (body.status !== undefined && nextStatus !== 'Loading cargo') {
    nextDelay = 0;
  }

  const resolvedSource =
    typeof body.source === 'string' && body.source.trim()
      ? body.source.trim()
      : rawPin === STAFF_PIN
        ? 'Verified operator / port staff'
        : 'Demo operator update';

  const updated: Trip = {
    ...existing,
    status: nextStatus,
    delay: nextDelay,
    gate:
      typeof body.gate === 'string' && body.gate.trim()
        ? body.gate.trim()
        : existing.gate,
    time:
      typeof body.time === 'string' && body.time.trim()
        ? body.time.trim()
        : existing.time,
    fare:
      typeof body.fare === 'number' && Number.isFinite(body.fare) && body.fare >= 0
        ? Math.round(body.fare)
        : existing.fare,
    notes:
      typeof body.notes === 'string'
        ? body.notes.trim() || undefined
        : existing.notes,
    source: resolvedSource,
    verifiedAt,
  };

  store.trips[idx] = updated;
  store.lastSynced = verifiedAt;
  writeStore(store);

  res.json({ trip: updated });
});

app.get('/api/advisories', (_req: Request, res: Response) => {
  const store = readStore();
  res.json(store.advisories);
});

app.post('/api/advisories', (req: Request, res: Response) => {
  const body = (req.body ?? {}) as Record<string, unknown>;
  const title = typeof body.title === 'string' ? body.title.trim() : '';
  const summary = typeof body.summary === 'string' ? body.summary.trim() : '';

  if (!title || !summary) {
    res.status(400).json({ error: 'Both title and summary are required' });
    return;
  }

  const validCategories: AdvisoryCategory[] = [
    'Coast Guard',
    'DOTr / MARINA',
    'Operator Notice',
    'Port Operations',
  ];
  const validSeverities: AdvisorySeverity[] = ['critical', 'warning', 'info'];

  const category: AdvisoryCategory = validCategories.includes(
    body.category as AdvisoryCategory
  )
    ? (body.category as AdvisoryCategory)
    : 'Port Operations';

  const severity: AdvisorySeverity = validSeverities.includes(
    body.severity as AdvisorySeverity
  )
    ? (body.severity as AdvisorySeverity)
    : 'info';

  const affectedDestinations = Array.isArray(body.affectedDestinations)
    ? body.affectedDestinations.filter((d): d is string => typeof d === 'string' && d.trim().length > 0)
    : [];

  const affectedOperators = Array.isArray(body.affectedOperators)
    ? body.affectedOperators.filter((o): o is string => typeof o === 'string' && o.trim().length > 0)
    : [];

  const nowPht = formatPhtNow();
  const store = readStore();

  const advisory: Advisory = {
    id: `ADV-${String(store.advisories.length + 1).padStart(2, '0')}-${Date.now().toString().slice(-4)}`,
    title,
    summary,
    category,
    severity,
    affectedDestinations,
    affectedOperators,
    source:
      typeof body.source === 'string' && body.source.trim()
        ? body.source.trim()
        : 'VintaPort Staff Advisory',
    sourceUrl:
      typeof body.sourceUrl === 'string' && body.sourceUrl.trim()
        ? body.sourceUrl.trim()
        : undefined,
    publishedAt: nowPht,
    active: typeof body.active === 'boolean' ? body.active : true,
  };

  store.advisories.unshift(advisory);
  store.lastSynced = nowPht;
  writeStore(store);

  res.status(201).json({ advisory });
});

app.get('/api/portals', (_req: Request, res: Response) => {
  const store = readStore();
  res.json(store.portals);
});

app.get('/api/reports', (_req: Request, res: Response) => {
  const store = readStore();
  res.json(store.reports);
});

app.post('/api/reports', (req: Request, res: Response) => {
  const body = (req.body ?? {}) as Record<string, unknown>;
  const tripId = typeof body.tripId === 'string' ? body.tripId.trim() : '';
  const note = typeof body.note === 'string' ? body.note.trim() : '';

  if (!tripId || !note) {
    res.status(400).json({ error: 'tripId and note are required' });
    return;
  }

  if (!isValidTripStatus(body.observedStatus)) {
    res.status(400).json({ error: 'Valid observedStatus is required' });
    return;
  }

  const store = readStore();
  const tripIdx = store.trips.findIndex((t) => t.id === tripId);
  if (tripIdx === -1) {
    res.status(404).json({ error: `Trip ${tripId} not found` });
    return;
  }

  const validRoles: ReporterRole[] = ['Passenger', 'Port Staff', 'Operator Rep'];
  const reporterRole: ReporterRole = validRoles.includes(
    body.reporterRole as ReporterRole
  )
    ? (body.reporterRole as ReporterRole)
    : 'Passenger';

  const delay =
    body.observedStatus === 'Loading cargo' &&
    typeof body.delay === 'number' &&
    Number.isFinite(body.delay)
      ? Math.max(0, Math.round(body.delay))
      : body.observedStatus === 'Loading cargo' && typeof body.delay === 'string'
        ? Math.max(0, Math.round(Number(body.delay) || 0))
        : 0;

  const nowPht = formatPhtNow();
  const targetTrip = store.trips[tripIdx];

  const report: CommunityReport = {
    id: `REP-${String(store.reports.length + 1).padStart(2, '0')}-${Date.now().toString().slice(-4)}`,
    tripId: targetTrip.id,
    routeLabel: `${targetTrip.origin} → ${targetTrip.destination} (${targetTrip.operator})`,
    reporterRole,
    observedStatus: body.observedStatus,
    delay,
    note,
    moderationStatus:
      reporterRole === 'Port Staff' || reporterRole === 'Operator Rep'
        ? 'verified'
        : 'pending',
    confirmations: 1,
    createdAt: nowPht,
  };

  store.reports.unshift(report);

  let updatedTrip: Trip | undefined;
  if (body.applyToBoard !== false) {
    updatedTrip = {
      ...targetTrip,
      status: body.observedStatus,
      delay: body.observedStatus === 'Loading cargo' ? delay : 0,
      source:
        reporterRole === 'Passenger'
          ? 'Community passenger report'
          : `${reporterRole} report`,
      verifiedAt: nowPht,
    };
    store.trips[tripIdx] = updatedTrip;
  }

  store.lastSynced = nowPht;
  writeStore(store);

  res.status(201).json(updatedTrip ? { report, trip: updatedTrip } : { report });
});

app.patch('/api/reports/:id', (req: Request, res: Response) => {
  const body = (req.body ?? {}) as Record<string, unknown>;
  const action = body.action;

  if (action !== 'confirm' && action !== 'verify' && action !== 'dismiss') {
    res.status(400).json({ error: "action must be 'confirm', 'verify', or 'dismiss'" });
    return;
  }

  const store = readStore();
  const idx = store.reports.findIndex((r) => r.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: `Report ${req.params.id} not found` });
    return;
  }

  const existing = store.reports[idx];
  const updated: CommunityReport = { ...existing };

  if (action === 'confirm') {
    updated.confirmations += 1;
    if (updated.confirmations >= 3 && updated.moderationStatus === 'pending') {
      updated.moderationStatus = 'verified';
    }
  } else if (action === 'verify') {
    updated.moderationStatus = 'verified';
  } else if (action === 'dismiss') {
    updated.moderationStatus = 'dismissed';
  }

  store.reports[idx] = updated;
  store.lastSynced = formatPhtNow();
  writeStore(store);

  res.json({ report: updated });
});

app.post('/api/reset', (_req: Request, res: Response) => {
  const store = resetStore();
  res.json({
    ok: true,
    trips: store.trips,
    advisories: store.advisories,
    portals: store.portals,
    reports: store.reports,
  });
});

export { getStorePath };
