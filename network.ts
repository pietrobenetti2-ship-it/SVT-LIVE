import RAW from '@/data/lines';
import { GEO } from '@/data/geo';
import type { LatLng, Line, Stop } from '@/types';

// ── Distanza di Haversine (km) ───────────────────────────────────────
export function havKm(a: LatLng, b: LatLng): number {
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

const PALETTE = [
  '#22d3ee', '#34d399', '#fbbf24', '#f87171', '#e879f9', '#a78bfa',
  '#fb923c', '#4ade80', '#38bdf8', '#f472b6', '#2dd4bf', '#fde047',
  '#818cf8', '#fb7185', '#5eead4', '#c084fc', '#facc15', '#93c5fd',
];

const short = (n: string) => n.split(' ')[0].replace(/[’']/g, '');

// Genera fermate intermedie realistiche tra due waypoints
function midStops(a: string, b: string, cat: string): { name: string; pos: LatLng }[] {
  const A = GEO[a];
  const B = GEO[b];
  const d = havKm(A, B);
  const step = cat === 'extraurbano' ? 1.6 : 0.95;
  const n = Math.min(3, Math.max(d > step * 1.4 ? 1 : 0, Math.floor(d / step)));
  const out: { name: string; pos: LatLng }[] = [];
  for (let i = 1; i <= n; i++) {
    const t = i / (n + 1);
    // piccola deviazione perpendicolare per un percorso organico
    const dx = B.lng - A.lng;
    const dy = B.lat - A.lat;
    const off = Math.sin(t * Math.PI) * 0.25 * (i % 2 === 0 ? 1 : -1);
    out.push({
      name: `Loc. ${short(a)}–${short(b)}`,
      pos: {
        lat: A.lat + dy * t - dx * off * 0.6,
        lng: A.lng + dx * t + dy * off * 0.6,
      },
    });
  }
  return out;
}

// Densifica un segmento con curvatura leggera
function densify(a: LatLng, b: LatLng): LatLng[] {
  const pts: LatLng[] = [];
  const N = 10;
  const dx = b.lng - a.lng;
  const dy = b.lat - a.lat;
  for (let i = 1; i < N; i++) {
    const t = i / N;
    const off = Math.sin(t * Math.PI) * 0.12 * (dx * dx + dy * dy) ** 0.5 * 4;
    pts.push({
      lat: a.lat + dy * t - dx * off,
      lng: a.lng + dx * t + dy * off,
    });
  }
  return pts;
}

export interface BuiltLine extends Line {
  cum: number[]; // distanza cumulativa (km) per punto del path
  totalKm: number;
  durationMin: number;
}

let CACHE: BuiltLine[] | null = null;

export function getLines(): BuiltLine[] {
  if (CACHE) return CACHE;

  CACHE = RAW.map((raw, li) => {
    const wps = raw.wp.map((w) => {
      const g = GEO[w];
      if (!g) throw new Error(`Geo mancante: ${w}`);
      return { name: w, pos: g };
    });

    const stops: Stop[] = [];
    const pushStop = (name: string, pos: LatLng) => {
      const id = `${raw.n}#${stops.length}`;
      const town = name.startsWith('Loc.') ? name.split('–')[1] ?? name : name;
      stops.push({ id, name, pos, town });
    };

    const path: LatLng[] = [];
    wps.forEach((w, i) => {
      pushStop(w.name, w.pos);
      if (i < wps.length - 1) {
        for (const m of midStops(w.name, wps[i + 1].name, raw.cat)) {
          pushStop(m.name, m.pos);
          path.push(m.pos);
        }
        path.push(wps[i + 1].pos);
      }
    });
    // path completo: ricostruito come waypoint + densificazione
    const fullPath: LatLng[] = [];
    wps.forEach((w, i) => {
      if (i === 0) fullPath.push(w.pos);
      else {
        fullPath.push(...densify(wps[i - 1].pos, w.pos), w.pos);
      }
    });

    const cum: number[] = [0];
    for (let i = 1; i < fullPath.length; i++) {
      cum.push(cum[i - 1] + havKm(fullPath[i - 1], fullPath[i]));
    }
    const totalKm = cum[cum.length - 1];
    const avgSpeed = raw.speed ?? (raw.cat === 'extraurbano' ? 38 : raw.cat === 'urbano' ? 21 : 24);
    const durationMin = (totalKm / avgSpeed) * 60 + stops.length * 0.7;

    return {
      id: raw.n,
      number: raw.n,
      name: raw.name,
      category: raw.cat,
      color: raw.cat === 'speciale' ? '#f59e0b' : PALETTE[li % PALETTE.length],
      stops,
      path: fullPath,
      headwayMin: raw.headway ?? 30,
      startHour: raw.start ?? (raw.cat === 'extraurbano' ? 6 : 5.5),
      endHour: raw.end ?? (raw.cat === 'extraurbano' ? 20 : 20.5),
      avgSpeed,
      cum,
      totalKm,
      durationMin,
    };
  });

  return CACHE;
}

// Indice della prima fermata con distanza cumulata >= d
export function stopCumDistance(line: BuiltLine, stopIdx: number): number {
  // le fermate waypoints sono posizionate lungo il path: stimo la distanza
  // del waypoint corrispondente sommando i segmenti waypoint precedenti
  const wps = line.stops.filter((s) => !s.name.startsWith('Loc.'));
  let d = 0;
  for (let i = 1; i <= stopIdx && i < wps.length; i++) {
    d += havKm(wps[i - 1].pos, wps[i].pos);
  }
  return d;
}

export function pointAtKm(line: BuiltLine, d: number): LatLng {
  const { cum, path } = line;
  if (d <= 0) return path[0];
  if (d >= line.totalKm) return path[path.length - 1];
  let lo = 0;
  let hi = cum.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (cum[mid] < d) lo = mid + 1;
    else hi = mid;
  }
  const i = Math.max(1, lo);
  const seg = cum[i] - cum[i - 1] || 1e-9;
  const t = (d - cum[i - 1]) / seg;
  return {
    lat: path[i - 1].lat + (path[i].lat - path[i - 1].lat) * t,
    lng: path[i - 1].lng + (path[i].lng - path[i - 1].lng) * t,
  };
}
