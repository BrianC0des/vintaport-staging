import { useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  ThumbsUp,
  Users,
  X,
} from 'lucide-react';
import type { CommunityReport, Status, Trip } from '../types';
import { ALL_STATUSES, Badge, button, field, panel } from './ui';

type UpdatePageProps = {
  trips: Trip[];
  reports: CommunityReport[];
  selectedTripId: string;
  title: string;
  subtitle: string;
  onSubmitReport: (payload: {
    tripId: string;
    reporterRole: string;
    observedStatus: Status;
    delay: number;
    note: string;
    applyToBoard: boolean;
  }) => Promise<void>;
  onModerateReport: (id: string, action: 'confirm' | 'verify' | 'dismiss') => Promise<void>;
  onStaffUpdateTrip: (
    id: string,
    payload: { status: Status; delay: number; gate: string; notes: string; staffPin: string },
  ) => Promise<void>;
  onStaffPostAdvisory: (payload: {
    title: string;
    summary: string;
    category: string;
    severity: string;
    affectedDestinations: string[];
    affectedOperators: string[];
    source: string;
    sourceUrl?: string;
    staffPin: string;
  }) => Promise<void>;
  onResetBoard: () => Promise<void>;
};

export function UpdatePage({
  trips,
  reports,
  selectedTripId,
  title,
  subtitle,
  onSubmitReport,
  onModerateReport,
  onStaffUpdateTrip,
  onStaffPostAdvisory,
  onResetBoard,
}: UpdatePageProps) {
  const [tab, setTab] = useState<'passenger' | 'staff'>('passenger');
  const [submitting, setSubmitting] = useState(false);

  // Passenger report state
  const [repTripId, setRepTripId] = useState(selectedTripId || trips[0]?.id || 'VP101');
  const [repRole, setRepRole] = useState('Passenger');
  const [repStatus, setRepStatus] = useState<Status>('Loading cargo');
  const [repDelay, setRepDelay] = useState(25);
  const [repNote, setRepNote] = useState('');
  const [applyToBoard, setApplyToBoard] = useState(false);

  // Staff trip update state
  const [staffPin, setStaffPin] = useState('');
  const [staffTripId, setStaffTripId] = useState(selectedTripId || trips[0]?.id || 'VP101');
  const currentStaffTrip = trips.find((t) => t.id === staffTripId) || trips[0];
  const [staffStatus, setStaffStatus] = useState<Status>(currentStaffTrip?.status || 'On time');
  const [staffGate, setStaffGate] = useState(currentStaffTrip?.gate || '02');
  const [staffDelay, setStaffDelay] = useState(currentStaffTrip?.delay || 0);
  const [staffNotes, setStaffNotes] = useState('');

  // Staff advisory state
  const [advTitle, setAdvTitle] = useState('');
  const [advSummary, setAdvSummary] = useState('');
  const [advCategory, setAdvCategory] = useState('Coast Guard');
  const [advSeverity, setAdvSeverity] = useState('high');
  const [advDest, setAdvDest] = useState('Jolo');
  const [advOp, setAdvOp] = useState('Weesam Express');
  const [advSource, setAdvSource] = useState('Philippine Coast Guard — Zamboanga');
  const [advSourceUrl, setAdvSourceUrl] = useState('https://coastguard.gov.ph');

  async function handlePassengerSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await onSubmitReport({
        tripId: repTripId,
        reporterRole: repRole,
        observedStatus: repStatus,
        delay: repStatus === 'Loading cargo' ? Number(repDelay) : 0,
        note: repNote.trim(),
        applyToBoard,
      });
      setRepNote('');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleStaffTripSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await onStaffUpdateTrip(staffTripId, {
        status: staffStatus,
        delay: staffStatus === 'Loading cargo' ? Number(staffDelay) : 0,
        gate: staffGate.trim() || '01',
        notes: staffNotes.trim(),
        staffPin: staffPin.trim(),
      });
      setStaffNotes('');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleStaffAdvisorySubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await onStaffPostAdvisory({
        title: advTitle.trim(),
        summary: advSummary.trim(),
        category: advCategory,
        severity: advSeverity,
        affectedDestinations: advDest ? [advDest] : [],
        affectedOperators: advOp ? [advOp] : [],
        source: advSource.trim() || 'Port of Zamboanga',
        sourceUrl: advSourceUrl.trim() || undefined,
        staffPin: staffPin.trim(),
      });
      setAdvTitle('');
      setAdvSummary('');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <h1 className="text-3xl font-bold tracking-tight text-[#254b40]">{title}</h1>
      <p className="mb-6 mt-3 max-w-2xl leading-7 text-slate-600">{subtitle}</p>

      <div className="mb-6 inline-flex rounded-xl border border-[#e0e7e4] bg-white p-1">
        <button
          type="button"
          onClick={() => setTab('passenger')}
          className={`inline-flex min-h-11 items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
            tab === 'passenger'
              ? 'bg-[#386751] text-white'
              : 'text-slate-600 hover:bg-[#f7f8f4]'
          }`}
        >
          <Users className="h-4 w-4" aria-hidden="true" />
          Passenger Report
        </button>
        <button
          type="button"
          onClick={() => setTab('staff')}
          className={`inline-flex min-h-11 items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
            tab === 'staff' ? 'bg-[#386751] text-white' : 'text-slate-600 hover:bg-[#f7f8f4]'
          }`}
        >
          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          Operator / Port Staff Update
        </button>
      </div>

      {tab === 'passenger' && (
        <div className="grid gap-6 lg:grid-cols-[1.05fr_1fr]">
          <form onSubmit={handlePassengerSubmit} className={`${panel} space-y-4 p-6`}>
            <h2 className="text-lg font-bold text-[#254b40]">Submit pier observation</h2>
            <p className="text-xs leading-5 text-slate-600">
              Help fellow travelers know if cargo loading is delaying boarding or if a gate moved.
              Avoid posting personal names or phone numbers.
            </p>

            <label className="block text-sm font-semibold">
              Trip
              <select
                value={repTripId}
                onChange={(e) => setRepTripId(e.target.value)}
                className={`${field} mt-1.5`}
              >
                {trips.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.time} · {t.operator} → {t.destination} (Gate {t.gate})
                  </option>
                ))}
              </select>
            </label>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-semibold">
                Your role
                <select
                  value={repRole}
                  onChange={(e) => setRepRole(e.target.value)}
                  className={`${field} mt-1.5`}
                >
                  <option>Passenger</option>
                  <option>Cargo shipper</option>
                  <option>Port observer</option>
                </select>
              </label>
              <label className="block text-sm font-semibold">
                Observed status
                <select
                  value={repStatus}
                  onChange={(e) => setRepStatus(e.target.value as Status)}
                  className={`${field} mt-1.5`}
                >
                  {ALL_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {repStatus === 'Loading cargo' && (
              <label className="block text-sm font-semibold">
                Estimated cargo delay (minutes)
                <input
                  type="number"
                  min={0}
                  max={720}
                  value={repDelay}
                  onChange={(e) => setRepDelay(Number(e.target.value))}
                  className={`${field} mt-1.5`}
                />
              </label>
            )}

            <label className="block text-sm font-semibold">
              What are you seeing at the pier?
              <textarea
                rows={3}
                minLength={8}
                maxLength={500}
                required
                value={repNote}
                onChange={(e) => setRepNote(e.target.value)}
                placeholder="e.g., RoRo ramp busy with trucks at Gate 04; passengers boarding upper deck."
                className={`${field} mt-1.5`}
              />
            </label>

            <label className="flex items-start gap-2.5 text-xs leading-5 text-slate-600">
              <input
                type="checkbox"
                checked={applyToBoard}
                onChange={(e) => setApplyToBoard(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#386751]"
              />
              <span>
                Flag this observation on the live board immediately (community-reported until
                staff-verified).
              </span>
            </label>

            <button
              type="submit"
              disabled={submitting}
              className={`${button} bg-[#386751] text-white disabled:opacity-60`}
            >
              {submitting ? 'Submitting…' : 'Post passenger report'}
            </button>
          </form>

          <section className={`${panel} p-6`}>
            <div className="mb-4 flex items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-[#254b40]">Recent community sightings</h2>
              <span className="text-xs text-slate-600">{reports.length} reports</span>
            </div>
            <div className="space-y-3">
              {reports.map((rep) => {
                const trip = trips.find((t) => t.id === rep.tripId);
                return (
                  <article
                    key={rep.id}
                    className="rounded-lg border border-[#e8ece5] bg-[#fafbf8] p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#254b40]">
                        {rep.tripLabel ||
                          (trip ? `${trip.time} · ${trip.operator} → ${trip.destination}` : rep.tripId)}
                      </span>
                      <Badge status={rep.observedStatus} />
                    </div>
                    <p className="mt-2 text-sm leading-6 text-slate-700">{rep.note}</p>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                      <span>
                        {rep.reporterRole} · {rep.createdAt} ·{' '}
                        <strong
                          className={
                            rep.status === 'verified'
                              ? 'text-emerald-700'
                              : rep.status === 'dismissed'
                                ? 'text-slate-500'
                                : 'text-amber-800'
                          }
                        >
                          {rep.status}
                        </strong>
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onModerateReport(rep.id, 'confirm')}
                          className="inline-flex min-h-8 items-center gap-1 rounded-md border border-[#cfdbcc] bg-white px-2.5 py-1 text-xs font-semibold text-[#315c43] hover:bg-[#edf3e8]"
                        >
                          <ThumbsUp className="h-3.5 w-3.5" aria-hidden="true" />
                          Confirm ({rep.confirmations})
                        </button>
                        {rep.status !== 'verified' && (
                          <button
                            type="button"
                            onClick={() => onModerateReport(rep.id, 'verify')}
                            title="Mark verified"
                            className="inline-flex min-h-8 items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-800"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            Verify
                          </button>
                        )}
                        {rep.status !== 'dismissed' && (
                          <button
                            type="button"
                            onClick={() => onModerateReport(rep.id, 'dismiss')}
                            title="Dismiss report"
                            className="inline-flex min-h-8 items-center rounded-md border border-slate-200 bg-white px-2 py-1 text-xs text-slate-500 hover:text-slate-800"
                          >
                            <X className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
              {!reports.length && (
                <p className="text-sm text-slate-600">No community reports yet.</p>
              )}
            </div>
          </section>
        </div>
      )}

      {tab === 'staff' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#e8dfc9] bg-[#fbf6e9] px-5 py-4 text-sm text-[#765b32]">
            <div className="flex items-start gap-2.5">
              <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#b66c46]" aria-hidden="true" />
              <div>
                <p className="font-bold">Authorized Staff / Operator Demo PIN: ZAMBO2026</p>
                <p className="mt-0.5 text-xs">
                  Enter the PIN below to publish live trip updates or Coast Guard / operator
                  advisories to the hub.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onResetBoard}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-[#dccda9] bg-white px-3.5 py-2 text-xs font-semibold text-[#254b40] hover:bg-[#f7f8f4]"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset demo board
            </button>
          </div>

          <div className={`${panel} p-5`}>
            <label className="block max-w-xs text-sm font-semibold">
              Staff PIN
              <input
                type="password"
                value={staffPin}
                onChange={(e) => setStaffPin(e.target.value)}
                placeholder="ZAMBO2026"
                className={`${field} mt-1.5`}
              />
            </label>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <form onSubmit={handleStaffTripSubmit} className={`${panel} space-y-4 p-6`}>
              <h2 className="text-lg font-bold text-[#254b40]">Update sailing status & gate</h2>
              <label className="block text-sm font-semibold">
                Select sailing
                <select
                  value={staffTripId}
                  onChange={(e) => {
                    const nextId = e.target.value;
                    setStaffTripId(nextId);
                    const found = trips.find((t) => t.id === nextId);
                    if (found) {
                      setStaffStatus(found.status);
                      setStaffGate(found.gate);
                      setStaffDelay(found.delay);
                    }
                  }}
                  className={`${field} mt-1.5`}
                >
                  {trips.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.id} · {t.time} · {t.operator} → {t.destination}
                    </option>
                  ))}
                </select>
              </label>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-sm font-semibold">
                  New status
                  <select
                    value={staffStatus}
                    onChange={(e) => setStaffStatus(e.target.value as Status)}
                    className={`${field} mt-1.5`}
                  >
                    {ALL_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block text-sm font-semibold">
                  Gate / Pier
                  <input
                    type="text"
                    value={staffGate}
                    onChange={(e) => setStaffGate(e.target.value)}
                    className={`${field} mt-1.5`}
                  />
                </label>
              </div>

              {staffStatus === 'Loading cargo' && (
                <label className="block text-sm font-semibold">
                  Delay (minutes)
                  <input
                    type="number"
                    min={0}
                    max={720}
                    value={staffDelay}
                    onChange={(e) => setStaffDelay(Number(e.target.value))}
                    className={`${field} mt-1.5`}
                  />
                </label>
              )}

              <label className="block text-sm font-semibold">
                Staff note (optional)
                <input
                  type="text"
                  value={staffNotes}
                  onChange={(e) => setStaffNotes(e.target.value)}
                  placeholder="e.g., Boarding moved to Gate 02"
                  className={`${field} mt-1.5`}
                />
              </label>

              <button
                type="submit"
                disabled={submitting}
                className={`${button} bg-[#386751] text-white disabled:opacity-60`}
              >
                Publish trip update
              </button>
            </form>

            <form onSubmit={handleStaffAdvisorySubmit} className={`${panel} space-y-4 p-6`}>
              <h2 className="text-lg font-bold text-[#254b40]">Publish sea or operator advisory</h2>
              <label className="block text-sm font-semibold">
                Advisory headline
                <input
                  type="text"
                  required
                  value={advTitle}
                  onChange={(e) => setAdvTitle(e.target.value)}
                  placeholder="e.g., PCG lifts weather hold for Sulu fast craft"
                  className={`${field} mt-1.5`}
                />
              </label>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-sm font-semibold">
                  Category
                  <select
                    value={advCategory}
                    onChange={(e) => setAdvCategory(e.target.value)}
                    className={`${field} mt-1.5`}
                  >
                    <option>Coast Guard</option>
                    <option>DOTr / MARINA</option>
                    <option>Operator Notice</option>
                  </select>
                </label>
                <label className="block text-sm font-semibold">
                  Severity
                  <select
                    value={advSeverity}
                    onChange={(e) => setAdvSeverity(e.target.value)}
                    className={`${field} mt-1.5`}
                  >
                    <option value="high">High (Hold / Suspension)</option>
                    <option value="medium">Medium (Delay / Caution)</option>
                    <option value="info">Info (Schedule Change)</option>
                  </select>
                </label>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-sm font-semibold">
                  Affected destination
                  <select
                    value={advDest}
                    onChange={(e) => setAdvDest(e.target.value)}
                    className={`${field} mt-1.5`}
                  >
                    <option>Isabela</option>
                    <option>Lamitan</option>
                    <option>Jolo</option>
                    <option>Bongao</option>
                    <option>Olutanga</option>
                  </select>
                </label>
                <label className="block text-sm font-semibold">
                  Affected operator
                  <input
                    type="text"
                    value={advOp}
                    onChange={(e) => setAdvOp(e.target.value)}
                    className={`${field} mt-1.5`}
                  />
                </label>
              </div>

              <label className="block text-sm font-semibold">
                Summary
                <textarea
                  rows={2}
                  required
                  value={advSummary}
                  onChange={(e) => setAdvSummary(e.target.value)}
                  placeholder="Official guidance, affected vessels, and alternative lines."
                  className={`${field} mt-1.5`}
                />
              </label>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-sm font-semibold">
                  Source name
                  <input
                    type="text"
                    required
                    value={advSource}
                    onChange={(e) => setAdvSource(e.target.value)}
                    className={`${field} mt-1.5`}
                  />
                </label>
                <label className="block text-sm font-semibold">
                  Source URL (optional)
                  <input
                    type="url"
                    value={advSourceUrl}
                    onChange={(e) => setAdvSourceUrl(e.target.value)}
                    className={`${field} mt-1.5`}
                  />
                </label>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className={`${button} bg-[#b66c46] text-white disabled:opacity-60`}
              >
                Publish advisory
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
