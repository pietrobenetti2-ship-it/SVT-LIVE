import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { toast } from 'sonner';
import type { LeaderEntry, Report, ReportType, UserState, View } from '@/types';
import { REPORT_EFFECT } from '@/engine/sim';

const LS_USER = 'vim.user.v1';
const LS_REPORTS = 'vim.reports.v1';

export const REPORT_LABEL: Record<ReportType, string> = {
  ritardo: 'Ritardo segnalato',
  anticipo: 'Anticipo segnalato',
  guasto: 'Guasto a bordo',
  affollato: 'Mezzo affollato',
  cancellato: 'Corsa cancellata',
};

export const RANKS = [
  { min: 0, name: 'Viaggiatore', icon: 'M4 10h16M6 6h12a2 2 0 012 2v8a2 2 0 01-2 2H6a2 2 0 01-2-2V8a2 2 0 012-2z' },
  { min: 60, name: 'Pendolare', icon: 'M5 17h14M7 17V9a5 5 0 0110 0v8M3 21h18' },
  { min: 160, name: 'Osservatore', icon: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7zM12 12m-3 0a3 3 0 106 0 3 3 0 10-6 0' },
  { min: 320, name: 'Informatore', icon: 'M12 3l2.5 5 5.5.8-4 3.9.9 5.5-4.9-2.6-4.9 2.6.9-5.5-4-3.9 5.5-.8z' },
  { min: 600, name: 'Guardiano della rete', icon: 'M12 2l8 4v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6z' },
];

const SEED_LEADER: LeaderEntry[] = [
  { name: 'elena.vic', points: 845, reports: 78 },
  { name: 'marco.schio', points: 720, reports: 66 },
  { name: 'giulia_bz', points: 615, reports: 54 },
  { name: 'thiene_runner', points: 480, reports: 43 },
  { name: 'valdagno_cycling', points: 395, reports: 35 },
  { name: 'bassano_lago', points: 310, reports: 27 },
  { name: 'asiago_altopiano', points: 240, reports: 21 },
  { name: 'creazzo_pendolare', points: 175, reports: 15 },
  { name: 'noventa_sud', points: 120, reports: 10 },
  { name: 'fimon_lake', points: 70, reports: 6 },
];

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? { ...fallback, ...JSON.parse(raw) } : fallback;
  } catch {
    return fallback;
  }
}

interface Ctx {
  user: UserState;
  reports: Report[];
  now: number;
  view: View;
  setView: (v: View) => void;
  selectedLine: string | null;
  selectedStop: string | null;
  dir: 0 | 1;
  selectLine: (id: string | null, dir?: 0 | 1) => void;
  selectStop: (name: string | null) => void;
  toggleFavLine: (id: string) => void;
  toggleFavStop: (name: string) => void;
  addReport: (lineId: string, type: ReportType, minutes: number) => void;
  toggleNotify: () => void;
  leaderboard: LeaderEntry[];
  rankOf: (points: number) => (typeof RANKS)[number];
}

const AppCtx = createContext<Ctx | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [now, setNow] = useState(() => Date.now());
  const [view, setView] = useState<View>('mappa');
  const [user, setUser] = useState<UserState>(() =>
    load<UserState>(LS_USER, {
      points: 0,
      reportsCount: 0,
      favoriteLines: [],
      favoriteStops: [],
      notify: false,
      name: 'Tu',
    })
  );
  const [reports, setReports] = useState<Report[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(LS_REPORTS) ?? '[]');
    } catch {
      return [];
    }
  });
  const [selectedLine, setSelectedLine] = useState<string | null>(null);
  const [selectedStop, setSelectedStop] = useState<string | null>(null);
  const [dir, setDir] = useState<0 | 1>(0);
  const notifiedRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    localStorage.setItem(LS_USER, JSON.stringify(user));
  }, [user]);

  useEffect(() => {
    localStorage.setItem(LS_REPORTS, JSON.stringify(reports));
  }, [reports]);

  const selectLine = useCallback((id: string | null, d?: 0 | 1) => {
    setSelectedLine(id);
    if (id) setSelectedStop(null);
    if (d !== undefined) setDir(d);
  }, []);
  const selectStop = useCallback((name: string | null) => {
    setSelectedStop(name);
    if (name) setSelectedLine(null);
  }, []);

  const toggleFavLine = useCallback((id: string) => {
    setUser((u) => ({
      ...u,
      favoriteLines: u.favoriteLines.includes(id)
        ? u.favoriteLines.filter((x) => x !== id)
        : [...u.favoriteLines, id],
    }));
  }, []);

  const toggleFavStop = useCallback((name: string) => {
    setUser((u) => ({
      ...u,
      favoriteStops: u.favoriteStops.includes(name)
        ? u.favoriteStops.filter((x) => x !== name)
        : [...u.favoriteStops, name],
    }));
  }, []);

  const addReport = useCallback(
    (lineId: string, type: ReportType, minutes: number) => {
      const r: Report = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        lineId,
        type,
        minutes,
        ts: Date.now(),
        author: 'Tu',
      };
      setReports((rs) => [r, ...rs].slice(0, 200));
      const firstToday = !reports.some(
        (x) => x.lineId === lineId && x.author === 'Tu' && Date.now() - x.ts < 86400000
      );
      const gain = 10 + (firstToday ? 5 : 0) + (type === 'guasto' || type === 'cancellato' ? 5 : 0);
      setUser((u) => ({ ...u, points: u.points + gain, reportsCount: u.reportsCount + 1 }));
      toast.success(`Segnalazione inviata · +${gain} punti`, {
        description: `${REPORT_LABEL[type]} — linea ${lineId}`,
      });
    },
    [reports]
  );

  const toggleNotify = useCallback(() => {
    setUser((u) => {
      const next = !u.notify;
      if (next && typeof Notification !== 'undefined' && Notification.permission === 'default') {
        Notification.requestPermission().then((p) => {
          if (p === 'granted')
            toast.success('Notifiche attivate', {
              description: 'Ti avviseremo quando i tuoi mezzi preferiti stanno arrivando.',
            });
          else toast.info('Permesso notifiche non concesso', { description: 'Useremo le notifiche interne del sito.' });
        });
      }
      return { ...u, notify: next };
    });
  }, []);

  // Notifiche push: mezzi preferiti in arrivo nelle fermate preferite
  useEffect(() => {
    if (!user.notify) return;
    const check = () => {
      import('@/engine/sim').then(({ arrivalsForStop, getLines }) => {
        const lines = getLines();
        for (const stop of user.favoriteStops) {
          const arr = arrivalsForStop(stop, Date.now(), reports, 4);
          for (const a of arr) {
            if (!user.favoriteLines.includes(a.lineId)) continue;
            if (a.etaMin <= 3 && a.etaMin > 0) {
              const key = `${a.vehicleId}|${stop}`;
              if (notifiedRef.current.has(key)) continue;
              notifiedRef.current.add(key);
              const line = lines.find((l) => l.id === a.lineId);
              const canPush =
                typeof Notification !== 'undefined' && Notification.permission === 'granted';
              const body = `Linea ${a.lineId} in arrivo a "${stop}" tra ${a.etaMin} min`;
              if (canPush) {
                try {
                  new Notification(`Vicenza in Movimento · ${a.lineId}`, { body });
                } catch {
                  toast.info(`Linea ${a.lineId} in arrivo`, { description: body });
                }
              } else {
                toast.info(`Linea ${a.lineId} in arrivo`, { description: body });
              }
            }
          }
        }
      });
    };
    check();
    const t = setInterval(check, 20000);
    return () => clearInterval(t);
  }, [user.notify, user.favoriteStops, user.favoriteLines, reports]);

  const leaderboard = useMemo<LeaderEntry[]>(() => {
    const all = [...SEED_LEADER, { name: 'Tu', points: user.points, reports: user.reportsCount, you: true }];
    return all.sort((a, b) => b.points - a.points);
  }, [user.points, user.reportsCount]);

  const rankOf = useCallback(
    (points: number) => [...RANKS].reverse().find((r) => points >= r.min) ?? RANKS[0],
    []
  );

  const value: Ctx = {
    user, reports, now, view, setView,
    selectedLine, selectedStop, dir,
    selectLine, selectStop,
    toggleFavLine, toggleFavStop, addReport, toggleNotify,
    leaderboard, rankOf,
  };
  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}

export function useApp(): Ctx {
  const ctx = useContext(AppCtx);
  if (!ctx) throw new Error('useApp fuori dal provider');
  return ctx;
}
