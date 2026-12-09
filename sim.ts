import { getLines, pointAtKm, type BuiltLine } from './network';
import type { Arrival, DelayStatus, LatLng, Report, Vehicle } from '@/types';

// ── PRNG deterministico ────────────────────────────────────────────
function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
function rand01(seed: number): number {
  let t = (seed += 0x6d2b79f5);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export const dayStamp = () => {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
};

// Ritardo "di rete" di una corsa: variabilità giornaliera ±
export function baseDelay(lineId: string, tripIdx: number): number {
  const r = rand01(hash(`${lineId}|${tripIdx}|${dayStamp()}`));
  // distribuzione realistica: per lo più puntuali, coda verso ritardi
  return Math.round((r ** 2) * 9 - 2); // -2 .. +7
}

const REPORT_TTL = 30 * 60 * 1000; // una segnalazione influenza 30 min
export const REPORT_EFFECT: Record<string, number> = {
  ritardo: 1, // × minutes
  anticipo: -1,
  guasto: 12,
  affollato: 3,
  cancellato: 0,
};

export function activeReportsFor(lineId: string, reports: Report[], now: number): Report[] {
  return reports.filter(
    (r) => r.lineId === lineId && now - r.ts < REPORT_TTL
  );
}

function reportDelay(lineId: string, reports: Report[], now: number): number {
  let d = 0;
  for (const r of activeReportsFor(lineId, reports, now)) {
    if (r.type === 'cancellato') continue;
    d += REPORT_EFFECT[r.type] * r.minutes;
  }
  return Math.max(-6, Math.min(30, d));
}

export function statusOf(delay: number): DelayStatus {
  if (delay <= -1) return 'early';
  if (delay <= 1.5) return 'ontime';
  if (delay <= 6) return 'slight';
  if (delay <= 14) return 'late';
  return 'severe';
}

export const STATUS_LABEL: Record<DelayStatus, string> = {
  early: 'In anticipo',
  ontime: 'Puntuale',
  slight: 'Ritardo lieve',
  late: 'In ritardo',
  severe: 'Ritardo forte',
};

export const STATUS_COLOR: Record<DelayStatus, string> = {
  early: '#34d399',
  ontime: '#22d3ee',
  slight: '#fbbf24',
  late: '#fb923c',
  severe: '#f87171',
};

export function fmtDelay(min: number): string {
  if (min <= -1) return `${Math.abs(Math.round(min))}′ prima`;
  if (min <= 1.5) return 'puntuale';
  return `+${Math.round(min)}′`;
}

export function minutesOfDay(now: number): number {
  const d = new Date(now);
  return d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60;
}

// ── Veicoli attivi ───────────────────────────────────────────────────
export function vehiclesFor(
  line: BuiltLine,
  nowMin: number,
  nowMs: number,
  reports: Report[]
): Vehicle[] {
  const out: Vehicle[] = [];
  const startMin = line.startHour * 60;
  const endMin = line.endHour * 60;
  const rDelay = reportDelay(line.id, reports, nowMs);
  const cancelledTripIds = new Set(
    activeReportsFor(line.id, reports, nowMs)
      .filter((r) => r.type === 'cancellato')
      .map((r) => hash(`${r.id}`) % 97)
  );

  const tripCount = Math.ceil((endMin - startMin) / line.headwayMin) + 1;
  for (let k = 0; k < tripCount; k++) {
    const t0 = startMin + k * line.headwayMin;
    if (t0 + line.durationMin < startMin || t0 > endMin) continue;
    const t = nowMin - t0;
    if (t < 0 || t > line.durationMin) continue;

    const delay = baseDelay(line.id, k) + rDelay;
    const effT = t - delay; // il ritardo "consuma" percorso più lentamente
    const progress = Math.max(0, Math.min(1, effT / line.durationMin));
    const direction = (k % 2) as 0 | 1;
    const dist = progress * line.totalKm;

    // prossima fermata waypoint
    let nextStopIdx = 0;
    let acc = 0;
    const wps = line.stops.filter((s) => !s.name.startsWith('Loc.'));
    const wpsIdx: number[] = [];
    line.stops.forEach((s, i) => {
      if (!s.name.startsWith('Loc.')) wpsIdx.push(i);
    });
    for (let i = 0; i < wps.length; i++) {
      if (i > 0) acc += havKmQuick(wps[i - 1].pos, wps[i].pos);
      if (acc > dist) {
        nextStopIdx = i;
        break;
      }
      nextStopIdx = i;
    }
    const remainKm = Math.max(0, acc - dist);
    const etaNext = (remainKm / line.avgSpeed) * 60;

    out.push({
      id: `${line.id}:${k}`,
      lineId: line.id,
      tripIndex: k,
      direction,
      pos: pointAtKm(line, dist),
      progress,
      delayMin: delay,
      status: statusOf(delay),
      cancelled: cancelledTripIds.has(hash(`${line.id}|${k}`) % 97),
      nextStopIdx: wpsIdx[nextStopIdx] ?? 0,
      etaNextStopMin: Math.max(0, etaNext),
    });
  }
  return out;
}

function havKmQuick(a: LatLng, b: LatLng): number {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((a.lat * Math.PI) / 180) *
      Math.cos((b.lat * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}

export function allVehicles(now: number, reports: Report[]): Map<string, Vehicle[]> {
  const nowMin = minutesOfDay(now);
  const m = new Map<string, Vehicle[]>();
  for (const line of getLines()) {
    const vs = vehiclesFor(line, nowMin, now, reports);
    if (vs.length) m.set(line.id, vs);
  }
  return m;
}

// ── Prossimi arrivi a una fermata ──────────────────────────────────
export function arrivalsForStop(
  stopName: string,
  now: number,
  reports: Report[],
  limit = 4
): Arrival[] {
  const nowMin = minutesOfDay(now);
  const out: Arrival[] = [];
  for (const line of getLines()) {
    const wps = line.stops.filter((s) => !s.name.startsWith('Loc.'));
    const idx = wps.findIndex((s) => s.name === stopName);
    if (idx === -1) continue;
    let cumKm = 0;
    for (let i = 1; i <= idx; i++) cumKm += havKmQuick(wps[i - 1].pos, wps[i].pos);
    const schedAt = (k: number) =>
      line.startHour * 60 + k * line.headwayMin + (cumKm / line.avgSpeed) * 60;
    const rDelay = reportDelay(line.id, reports, now);

    const tripCount = Math.ceil((line.endHour * 60 - line.startHour * 60) / line.headwayMin);
    for (let k = 0; k <= tripCount; k++) {
      const sched = schedAt(k);
      const t = nowMin - (sched - cumKm / line.avgSpeed); // tempo da partenza
      const started = line.startHour * 60 + k * line.headwayMin;
      const done = sched + 3 < nowMin;
      if (done || started > nowMin + line.headwayMin) continue;
      const delay = baseDelay(line.id, k) + rDelay;
      const eta = sched + delay - nowMin;
      if (eta < -2 || eta > 90) continue;
      out.push({
        lineId: line.id,
        direction: (k % 2) as 0 | 1,
        etaMin: Math.max(0, Math.round(eta)),
        scheduledMin: Math.round(sched) % (24 * 60),
        delayMin: delay,
        status: statusOf(delay),
        cancelled: false,
        vehicleId: `${line.id}:${k}`,
      });
      if (out.length >= limit * 4) break;
    }
  }
  out.sort((a, b) => a.etaMin - b.etaMin);
  return out.slice(0, limit);
}

// ── Ricerca linee e fermate ──────────────────────────────────────────
export function searchStops(q: string): { name: string; lines: string[] }[] {
  const ql = q.toLowerCase().trim();
  if (!ql) return [];
  const map = new Map<string, Set<string>>();
  for (const line of getLines()) {
    for (const s of line.stops) {
      if (s.name.toLowerCase().includes(ql)) {
        if (!map.has(s.name)) map.set(s.name, new Set());
        map.get(s.name)!.add(line.id);
      }
    }
  }
  return [...map.entries()]
    .map(([name, lines]) => ({ name, lines: [...lines] }))
    .sort((a, b) => a.name.localeCompare(b.name))
    .slice(0, 12);
}

export function linesServingStop(stopName: string): BuiltLine[] {
  return getLines().filter((l) => l.stops.some((s) => s.name === stopName));
}

export function stopPosition(stopName: string): LatLng | null {
  for (const line of getLines()) {
    const s = line.stops.find((x) => x.name === stopName);
    if (s) return s.pos;
  }
  return null;
}
