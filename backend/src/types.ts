export type VesselType = 'RoRo' | 'Fast craft';

export type TripStatus =
  | 'Boarding'
  | 'Loading cargo'
  | 'On time'
  | 'PCG gale hold'
  | 'Suspended'
  | 'Departed';

export interface Trip {
  id: string;
  operator: string;
  vessel: string;
  origin: string;
  destination: string;
  time: string;
  duration: string;
  type: VesselType;
  fare: number;
  gate: string;
  status: TripStatus;
  delay: number;
  source: string;
  verifiedAt: string;
  notes?: string;
}

export type AdvisoryCategory =
  | 'Coast Guard'
  | 'DOTr / MARINA'
  | 'Operator Notice'
  | 'Port Operations';

export type AdvisorySeverity = 'critical' | 'warning' | 'info';

export interface Advisory {
  id: string;
  title: string;
  summary: string;
  category: AdvisoryCategory;
  severity: AdvisorySeverity;
  affectedDestinations: string[];
  affectedOperators: string[];
  source: string;
  sourceUrl?: string;
  publishedAt: string;
  active: boolean;
}

export type PortalKind =
  | 'Operator website'
  | 'Walk-in office'
  | 'Third-party portal'
  | 'Information only';

export type PortalVerifiedStatus =
  | 'Official channel'
  | 'Authorized counter'
  | 'Third-party portal'
  | 'Information only';

export interface Portal {
  id: string;
  name: string;
  mark: string;
  kind: PortalKind;
  operators: string[];
  url?: string;
  domain: string;
  address?: string;
  color: string;
  verifiedStatus: PortalVerifiedStatus;
  note: string;
}

export type ReporterRole = 'Passenger' | 'Port Staff' | 'Operator Rep';
export type ModerationStatus = 'verified' | 'pending' | 'dismissed';

export interface CommunityReport {
  id: string;
  tripId: string;
  routeLabel: string;
  reporterRole: ReporterRole;
  observedStatus: TripStatus;
  delay: number;
  note: string;
  moderationStatus: ModerationStatus;
  confirmations: number;
  createdAt: string;
}

export interface StoreData {
  trips: Trip[];
  advisories: Advisory[];
  portals: Portal[];
  reports: CommunityReport[];
  lastSynced: string;
}

export const VALID_TRIP_STATUSES: TripStatus[] = [
  'Boarding',
  'Loading cargo',
  'On time',
  'PCG gale hold',
  'Suspended',
  'Departed',
];
