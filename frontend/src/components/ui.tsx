import { useEffect } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Ban,
  Building2,
  CheckCircle2,
  CloudSun,
  Compass,
  ExternalLink,
  ShieldCheck,
  Ship,
  Thermometer,
  Truck,
  Waves,
  Wind,
  X,
} from 'lucide-react';
import type { Portal, Status, Trip, WeatherData } from '../types';

export const button =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition hover:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2';

export const field =
  'min-h-12 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-base focus:outline-none focus:ring-2 focus:ring-teal-700';

export const panel = 'rounded-xl border border-[#e0e7e4] bg-white';

export const ALL_STATUSES: Status[] = [
  'Boarding',
  'Loading cargo',
  'On time',
  'PCG gale hold',
  'Suspended',
  'Departed',
];

export const DISRUPTED_STATUSES: Status[] = ['PCG gale hold', 'Suspended'];

export function isDisrupted(status: Status): boolean {
  return DISRUPTED_STATUSES.includes(status);
}

const statusStyles: Record<Status, { color: string }> = {
  Boarding: { color: 'bg-emerald-50 text-emerald-800 border border-emerald-200/70' },
  'Loading cargo': { color: 'bg-amber-50 text-amber-900 border border-amber-200/70' },
  'On time': { color: 'bg-slate-100 text-slate-700 border border-slate-200/70' },
  'PCG gale hold': { color: 'bg-red-50 text-red-800 border border-red-200/80' },
  Suspended: { color: 'bg-rose-100 text-rose-900 border border-rose-200' },
  Departed: { color: 'bg-blue-50 text-blue-800 border border-blue-200/70' },
};

export function StatusIcon({
  status,
  className = 'h-3.5 w-3.5 shrink-0',
}: {
  status: Status;
  className?: string;
}) {
  switch (status) {
    case 'Boarding':
      return <Ship className={className} aria-hidden="true" />;
    case 'Loading cargo':
      return <Truck className={className} aria-hidden="true" />;
    case 'On time':
      return <CheckCircle2 className={className} aria-hidden="true" />;
    case 'PCG gale hold':
      return <Waves className={className} aria-hidden="true" />;
    case 'Suspended':
      return <Ban className={className} aria-hidden="true" />;
    case 'Departed':
      return <ArrowRight className={className} aria-hidden="true" />;
  }
}

export function Badge({ status }: { status: Status }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles[status].color}`}
    >
      <StatusIcon status={status} />
      {status}
    </span>
  );
}

export function Brand() {
  return (
    <span className="flex items-center gap-2">
      <svg viewBox="0 0 40 40" className="h-10 w-10 shrink-0" aria-hidden="true">
        <path d="M19 3v26H4Z" fill="#ed996a" />
        <path d="m23 7 14 22H23Z" fill="#447a6e" />
        <path d="M3 32h34l-7 6H10Z" fill="#244c43" />
        <path d="m13 11 6 7v8-10" fill="#f5cb8d" />
      </svg>
      <span className="text-2xl font-extrabold tracking-[-1px] text-[#254b40]">
        VintaPort<span className="text-[#b66c46]">.</span>
      </span>
    </span>
  );
}

export function providerUrl(p: Portal, operator?: string): string {
  if (operator === 'Weesam Express' && p.name === 'BusTickets.ph') {
    return 'https://bustickets.ph/?p=1797';
  }
  if (operator === 'Aleson Shipping' && p.name === 'PHBus') {
    return 'https://phbus.com';
  }
  return p.url;
}

export function sortPortalsOfficialFirst(portals: Portal[]): Portal[] {
  const rank: Record<Portal['kind'], number> = {
    'Operator website': 0,
    'Walk-in office': 1,
    'Third-party portal': 2,
    'Information only': 3,
  };
  return [...portals].sort((a, b) => rank[a.kind] - rank[b.kind]);
}

export function AlternativesPanel({
  destination,
  trips,
  excludeTripId,
  title = 'Alternative sailings on this route',
  onViewTrip,
}: {
  destination: string;
  trips: Trip[];
  excludeTripId?: string;
  title?: string;
  onViewTrip: (trip: Trip) => void;
}) {
  const alternatives = trips.filter(
    (t) =>
      t.destination === destination &&
      t.id !== excludeTripId &&
      !isDisrupted(t.status) &&
      t.status !== 'Departed',
  );

  return (
    <section
      aria-label={`Alternative sailings to ${destination}`}
      className="rounded-xl border border-[#e8dfc9] bg-[#fbf6e9] p-4 md:p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <Compass className="mt-0.5 h-5 w-5 shrink-0 text-[#b66c46]" aria-hidden="true" />
          <div>
            <h3 className="text-sm font-bold text-[#254b40]">
              {title} · Zamboanga → {destination}
            </h3>
            <p className="mt-0.5 text-xs leading-5 text-[#765b32]">
              {alternatives.length > 0
                ? 'Active alternative operators serving this destination today. Confirm clearance at the terminal before boarding.'
                : 'No other active sailings are currently scheduled for this route today. Check Coast Guard advisories for updates.'}
            </p>
          </div>
        </div>
      </div>
      {alternatives.length > 0 && (
        <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {alternatives.map((alt) => (
            <div
              key={alt.id}
              className="flex items-center justify-between gap-3 rounded-lg border border-[#e0e7e4] bg-white px-3.5 py-2.5"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-[#293e35]">
                  {alt.time} · {alt.operator}
                </p>
                <p className="truncate text-xs text-slate-600">
                  {alt.type} · Gate {alt.gate} · ₱{alt.fare.toLocaleString()}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onViewTrip(alt)}
                className="inline-flex min-h-9 shrink-0 items-center gap-1 rounded-md border border-[#cfdbcc] bg-[#edf3e8] px-2.5 py-1.5 text-xs font-semibold text-[#315c43] hover:brightness-95"
              >
                View trip
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function operatorMatchesPortal(portalOperator: string, tripOperator: string): boolean {
  const a = portalOperator.toLowerCase();
  const b = tripOperator.toLowerCase();
  if (a === b) return true;
  if (a.startsWith('ibnerizam') && b.startsWith('ibnerizam')) return true;
  if (a.startsWith('aleson') && b.startsWith('aleson')) return true;
  if (a.startsWith('ever') && b.startsWith('ever')) return true;
  return false;
}

export function BookingOptions({
  trip,
  portals,
  onClose,
  onGoToBook,
  showClose = true,
}: {
  trip: Trip;
  portals: Portal[];
  onClose?: () => void;
  onGoToBook: () => void;
  showClose?: boolean;
}) {
  const options = sortPortalsOfficialFirst(
    portals.filter(
      (p) =>
        p.kind !== 'Information only' &&
        p.operators.some((op) => operatorMatchesPortal(op, trip.operator)),
    ),
  );

  return (
    <section
      aria-label={`Booking options for ${trip.operator}`}
      className="border-t border-[#dbe7df] bg-[#f2f7f2] p-5 md:px-6"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-bold text-[#254b40]">Continue with a provider</h3>
          <p className="mt-1 text-sm leading-6 text-slate-600">
            For {trip.operator} · Zamboanga → {trip.destination}. Confirm this sailing on the
            provider’s site or at the terminal counter.
          </p>
        </div>
        {showClose && onClose && (
          <button
            type="button"
            aria-label="Close booking options"
            onClick={onClose}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full hover:bg-white"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        )}
      </div>

      {isDisrupted(trip.status) && (
        <div className="mt-3 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-900">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            This sailing is currently marked <strong>{trip.status}</strong>. Check the Coast Guard
            advisory and alternative operators before purchasing a ticket.
          </span>
        </div>
      )}

      <div className="mt-4 flex flex-wrap gap-3">
        {options.map((p) => {
          const isOfficial = p.kind === 'Operator website' || p.kind === 'Walk-in office';
          return (
            <a
              key={p.id || p.name}
              href={providerUrl(p, trip.operator)}
              target="_blank"
              rel="noopener noreferrer"
              className={`${button} ${
                p.kind === 'Operator website'
                  ? 'bg-[#386751] text-white'
                  : p.kind === 'Walk-in office'
                    ? 'border border-[#b9cbbd] bg-white text-[#254b40]'
                    : 'border border-[#ccd9d0] bg-white text-[#315c47]'
              }`}
              aria-label={`Visit ${p.name}, ${p.kind}, opens a new tab`}
            >
              {p.kind === 'Walk-in office' ? (
                <Building2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              ) : isOfficial ? (
                <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
              ) : null}
              <span>{p.name}</span>
              <span className="text-xs font-normal opacity-85">· {p.kind}</span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </a>
          );
        })}
      </div>

      {!options.length && (
        <p className="mt-3 text-sm leading-6 text-slate-600">
          No online booking portal is confirmed for {trip.operator}. Purchase directly at the
          authorized terminal counter inside Port of Zamboanga (Gate {trip.gate}).
        </p>
      )}

      <p className="mt-4 text-xs leading-5 text-slate-600">
        Unverified links · Opens a new tab · Availability and fees may vary. No payment is
        collected by VintaPort.
      </p>
      <button
        type="button"
        onClick={onGoToBook}
        className="mt-1 min-h-11 text-sm font-semibold text-[#35644d] underline underline-offset-4"
      >
        View all booking channels
      </button>
    </section>
  );
}

export function BookingModal({
  trip,
  trips,
  portals,
  onClose,
  onGoToBook,
  onViewTrip,
}: {
  trip: Trip;
  trips: Trip[];
  portals: Portal[];
  onClose: () => void;
  onGoToBook: () => void;
  onViewTrip: (trip: Trip) => void;
}) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1c2d26]/55 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#dbe7df] bg-white shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-[#e0e7e4] px-5 py-4 md:px-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#64765c]">
              Where to book · {trip.id}
            </p>
            <h2 id="booking-modal-title" className="mt-1 text-xl font-bold text-[#254b40]">
              {trip.operator} · Zamboanga → {trip.destination}
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              {trip.time} · {trip.vessel} · {trip.type} · Gate {trip.gate} · ₱
              {trip.fare.toLocaleString()}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close booking modal"
            onClick={onClose}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#e0e7e4] bg-[#fafbf8] text-[#293e35] hover:bg-[#eff3ea]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {isDisrupted(trip.status) && (
          <div className="border-b border-[#e8dfc9] bg-[#fbf6e9] p-5 md:px-6">
            <AlternativesPanel
              destination={trip.destination}
              trips={trips}
              excludeTripId={trip.id}
              onViewTrip={(alt) => {
                onClose();
                onViewTrip(alt);
              }}
            />
          </div>
        )}

        <BookingOptions
          trip={trip}
          portals={portals}
          showClose={false}
          onGoToBook={() => {
            onClose();
            onGoToBook();
          }}
        />
      </div>
    </div>
  );
}

export function WeatherStrip({
  weather,
  onOpenAdvisories,
}: {
  weather?: WeatherData;
  onOpenAdvisories: () => void;
}) {
  if (!weather || !weather.available) return null;
  return (
    <button
      type="button"
      onClick={onOpenAdvisories}
      className="mb-4 flex w-full flex-wrap items-center justify-between gap-3 rounded-xl border border-[#dbe7df] bg-[#f2f7f2] px-4 py-2.5 text-left text-xs text-[#254b40] transition hover:brightness-[0.98]"
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        <span className="inline-flex items-center gap-1.5 font-bold">
          <CloudSun className="h-4 w-4 text-[#386751]" aria-hidden="true" />
          Zamboanga Strait (Live Open-Meteo):
        </span>
        <span className="inline-flex items-center gap-1">
          <Thermometer className="h-3.5 w-3.5 text-[#568268]" aria-hidden="true" />
          {weather.temperatureC}°C · {weather.conditionLabel}
        </span>
        <span className="inline-flex items-center gap-1">
          <Wind className="h-3.5 w-3.5 text-[#568268]" aria-hidden="true" />
          Wind {weather.windSpeedKmh} km/h
          {weather.windGustsKmh !== undefined ? ` (gusts ${weather.windGustsKmh} km/h)` : ''}
        </span>
        {weather.waveHeightM !== undefined && (
          <span className="inline-flex items-center gap-1">
            <Waves className="h-3.5 w-3.5 text-[#568268]" aria-hidden="true" />
            Waves {weather.waveHeightM}m ({weather.seaStateLabel})
          </span>
        )}
      </div>
      <span className="font-semibold text-[#386751] underline underline-offset-4">
        Sea conditions →
      </span>
    </button>
  );
}

export function WeatherCard({ weather }: { weather?: WeatherData }) {
  if (!weather) return null;

  if (!weather.available) {
    return (
      <section className={`${panel} mb-6 p-5`}>
        <div className="flex items-start gap-3">
          <CloudSun className="mt-0.5 h-5 w-5 shrink-0 text-slate-500" aria-hidden="true" />
          <div>
            <h2 className="text-base font-bold text-[#254b40]">
              Live Zamboanga Strait Weather &amp; Sea Conditions
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Live marine telemetry from {weather.source || 'Open-Meteo'} is currently unavailable.
              Confirm sea conditions directly with the Philippine Coast Guard before sailing.
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-label="Live Zamboanga Strait Weather and Sea Conditions"
      className="mb-6 rounded-xl border border-[#dbe7df] bg-[#f2f7f2] p-5 md:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#386751]">
            <CloudSun className="h-4 w-4" aria-hidden="true" />
            Live Open-Meteo · {weather.location || 'Zamboanga Strait'}
          </p>
          <h2 className="mt-1.5 text-xl font-bold text-[#254b40]">
            Live Zamboanga Strait Weather &amp; Sea Conditions
          </h2>
        </div>
        {weather.observedAt && (
          <span className="rounded-full border border-[#cfdbcc] bg-white px-3 py-1 text-xs font-medium text-[#254b40]">
            Observed: {weather.observedAt}
          </span>
        )}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-lg border border-[#e0e7e4] bg-white p-3.5">
          <p className="flex items-center gap-1 text-xs text-slate-600">
            <Thermometer className="h-3.5 w-3.5 text-[#568268]" aria-hidden="true" />
            Temperature
          </p>
          <p className="mt-1 text-lg font-bold text-[#254b40]">{weather.temperatureC}°C</p>
          <p className="text-xs text-slate-600">{weather.conditionLabel}</p>
        </div>

        <div className="rounded-lg border border-[#e0e7e4] bg-white p-3.5">
          <p className="flex items-center gap-1 text-xs text-slate-600">
            <Wind className="h-3.5 w-3.5 text-[#568268]" aria-hidden="true" />
            Wind
          </p>
          <p className="mt-1 text-lg font-bold text-[#254b40]">{weather.windSpeedKmh} km/h</p>
          <p className="text-xs text-slate-600">
            {weather.windGustsKmh !== undefined
              ? `Gusts up to ${weather.windGustsKmh} km/h`
              : 'Surface wind'}
          </p>
        </div>

        <div className="rounded-lg border border-[#e0e7e4] bg-white p-3.5">
          <p className="flex items-center gap-1 text-xs text-slate-600">
            <Waves className="h-3.5 w-3.5 text-[#568268]" aria-hidden="true" />
            Wave Height
          </p>
          <p className="mt-1 text-lg font-bold text-[#254b40]">
            {weather.waveHeightM !== undefined ? `${weather.waveHeightM} m` : 'N/A'}
          </p>
          <p className="text-xs text-slate-600">{weather.seaStateLabel || 'Marine forecast'}</p>
        </div>

        <div className="rounded-lg border border-[#e0e7e4] bg-white p-3.5">
          <p className="text-xs text-slate-600">Wave Period</p>
          <p className="mt-1 text-lg font-bold text-[#254b40]">
            {weather.wavePeriodS !== undefined ? `${weather.wavePeriodS} s` : 'N/A'}
          </p>
          <p className="text-xs text-slate-600">Source: {weather.source}</p>
        </div>
      </div>

      <p className="mt-3 text-xs leading-5 text-slate-600">
        Attribution: {weather.source}. Weather telemetry does not replace Philippine Coast Guard
        departure clearance.
      </p>
    </section>
  );
}
