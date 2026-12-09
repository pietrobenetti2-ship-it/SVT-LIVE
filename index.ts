export interface LatLng {
  lat: number;
  lng: number;
}

export type LineCategory =
  | 'urbano'
  | 'bassano'
  | 'valdagno'
  | 'recoaro'
  | 'extraurbano'
  | 'speciale';

export interface Stop {
  id: string;
  name: string;
  pos: LatLng;
  town: string;
}

export interface Line {
  id: string;
  number: string;
  name: string;
  category: LineCategory;
  color: string;
  stops: Stop[];
  path: LatLng[];
  headwayMin: number;
  startHour: number;
  endHour: number;
  avgSpeed: number; // km/h
}

export type ReportType =
  | 'ritardo'
  | 'anticipo'
  | 'guasto'
  | 'affollato'
  | 'cancellato';

export interface Report {
  id: string;
  lineId: string;
  type: ReportType;
  minutes: number;
  ts: number;
  author: string;
}

export type DelayStatus = 'early' | 'ontime' | 'slight' | 'late' | 'severe';

export interface Vehicle {
  id: string;
  lineId: string;
  tripIndex: number;
  direction: 0 | 1;
  pos: LatLng;
  progress: number; // 0..1 lungo il path
  delayMin: number;
  status: DelayStatus;
  cancelled: boolean;
  nextStopIdx: number;
  etaNextStopMin: number;
}

export interface Arrival {
  lineId: string;
  direction: 0 | 1;
  etaMin: number;
  scheduledMin: number;
  delayMin: number;
  status: DelayStatus;
  cancelled: boolean;
  vehicleId?: string;
}

export interface UserState {
  points: number;
  reportsCount: number;
  favoriteLines: string[];
  favoriteStops: string[];
  notify: boolean;
  name: string;
}

export interface LeaderEntry {
  name: string;
  points: number;
  reports: number;
  you?: boolean;
}

export type View = 'mappa' | 'linee' | 'fermate' | 'classifica';
