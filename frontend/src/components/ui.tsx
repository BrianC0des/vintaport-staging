import {
  AlertTriangle,
  ArrowRight,
  Ban,
  Building2,
  CheckCircle2,
  Compass,
  ExternalLink,
  ShieldCheck,
  Ship,
  Truck,
  Waves,
  X,
} from 'lucide-react';
import type { Portal, Status, Trip } from '../types';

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
      (p) => p.kind !== 'Information only' && p.operators.includes(trip.operator),
    ),
  );

  return (
    <section
      aria-label={`Booking options for ${trip.operator}`}
      className="border-t border-[#dbe7df] bg-[#f2f7f2] p-5 md:px-6"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-bold text-[#254b40]">Continue with an official channel first</h3>
          <p className="mt-1 text-sm leading-6 text-slate-600">
            For {trip.operator} · Zamboanga → {trip.destination}. VintaPort links you directly to
            operators and authorized counters to help avoid fixers.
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
        External links open in a new tab · Availability and terminal fees may vary · VintaPort
        collects zero payments.
      </p>
      <button
        type="button"
        onClick={onGoToBook}
        className="mt-1 min-h-11 text-sm font-semibold text-[#35644d] underline underline-offset-4"
      >
        View full anti-fixer booking directory
      </button>
    </section>
  );
}
