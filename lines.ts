import { GEO } from './geo';
import type { LatLng, Line, LineCategory, Stop } from '@/types';

// ─────────────────────────────────────────────────────────────────────
// Rete SVT — Società Vicentina Trasporti
// Ogni linea è definita da una sequenza di località (chiavi di GEO);
// fermate e percorso vengono generati a runtime.
// ─────────────────────────────────────────────────────────────────────

interface RawLine {
  n: string;
  name: string;
  cat: LineCategory;
  wp: string[];
  headway?: number;
  start?: number;
  end?: number;
  speed?: number;
}

const U = 'urbano';
const B = 'bassano';
const V = 'valdagno';
const R = 'recoaro';
const E = 'extraurbano';
const S = 'speciale';

const RAW: RawLine[] = [
  // ══ URBANO VICENZA ══
  { n: '1', name: 'Zona Pomari — Centro — Lerino/Bertesina/Torri', cat: U, wp: ['Zona Pomari', 'Via Giaretta', 'Viale Milano', 'Autostazione SVT', 'Viale Roma', 'Piazza Castello', 'Viale d’Alviano', 'Lerino', 'Bertesina', 'Torri di Quartesolo'], headway: 15 },
  { n: '1 BIS', name: 'Vicenza — Torri/Lerino/Bertesina/Bertesinella', cat: U, wp: ['Autostazione SVT', 'Viale Roma', 'Viale d’Alviano', 'Lerino', 'Bertesinella', 'Bertesina', 'Torri di Quartesolo'], headway: 20 },
  { n: '2', name: 'Stazione FS — Lago di Fogliano — Polegge', cat: U, wp: ['Stazione FS', 'Viale Milano', 'Lago di Fogliano', 'Polegge'], headway: 15 },
  { n: '3', name: 'Parco Città — Cittadella Studi — Autostazione SVT', cat: U, wp: ['Parco Città', 'Valmarana', 'Via Giaretta', 'Viale Milano', 'Autostazione SVT', 'Viale Mazzini', 'Piazza Castello', 'Viale Venezia', 'Cittadella Studi'], headway: 12 },
  { n: '3 BIS', name: 'Autostazione SVT — Istituti Baden Powell', cat: U, wp: ['Autostazione SVT', 'Piazza Castello', 'Viale Venezia', 'Cittadella Studi', 'Istituti Baden Powell'], headway: 25 },
  { n: '4', name: 'Valmarana/Nogarazza — Centro — V.le Ferrarin', cat: U, wp: ['Nogarazza', 'Valmarana', 'Via Giaretta', 'Viale Milano', 'Autostazione SVT', 'Viale Roma', 'Monte Berico', 'Viale Ferrarin'], headway: 15 },
  { n: '4 BIS', name: 'Viale Roma — Nogarazza', cat: U, wp: ['Viale Roma', 'Viale Milano', 'Via Giaretta', 'Valmarana', 'Nogarazza'], headway: 25 },
  { n: '5', name: 'Bolzano V.no/Quinto/Lanzè — Ospedaletto — Villaggio del Sole', cat: U, wp: ['Lanzè', 'Lisiera', 'Bolzano Vicentino', 'Quinto Vicentino', 'Monticello Conte Otto', 'Via Giuriolo', 'Viale Milano', 'Ospedaletto', 'Ospedale San Bortolo', 'Villaggio del Sole'], headway: 15 },
  { n: '5 BIS', name: 'Vicenza — Lisiera/Lanzè/Bolzano V.no', cat: U, wp: ['Viale Milano', 'Via Giuriolo', 'Monticello Conte Otto', 'Quinto Vicentino', 'Bolzano Vicentino', 'Lisiera', 'Lanzè'], headway: 25 },
  { n: '6', name: 'V.le Roma — Costabissara — Motta di Costabissara', cat: U, wp: ['Viale Roma', 'Viale Milano', 'Cresole', 'Costabissara', 'Motta di Costabissara'], headway: 20 },
  { n: '6 BIS', name: 'Vicenza — Costabissara/Motta Costabissara', cat: U, wp: ['Autostazione SVT', 'Viale Milano', 'Costabissara', 'Motta di Costabissara'], headway: 30 },
  { n: '7', name: 'San Pio X — Centro — Via del Carso', cat: U, wp: ['San Pio X', 'Via Giuriolo', 'Viale Milano', 'Autostazione SVT', 'Viale Roma', 'Via Gallieno', 'Via del Carso'], headway: 20 },
  { n: '7 BIS', name: 'Via Gallieno — Stazione FS', cat: U, wp: ['Via Gallieno', 'Viale Roma', 'Stazione FS'], headway: 25 },
  { n: '8', name: 'V.le Roma — Debba — Lumignano', cat: U, wp: ['Viale Roma', 'Ospedale San Bortolo', 'Debba', 'Tormeno', 'Lumignano'], headway: 20 },
  { n: '8 BIS', name: 'Vicenza — Debba/Lumignano', cat: U, wp: ['Autostazione SVT', 'Ospedale San Bortolo', 'Debba', 'Lumignano'], headway: 30 },
  { n: '9', name: 'Caldogno — Cresole — Rettorgole — Via Giuriolo', cat: U, wp: ['Caldogno', 'Cresole', 'Rettorgole', 'Via Giuriolo', 'Viale Milano'], headway: 15 },
  { n: '9 BIS', name: 'Vicenza — Caldogno Nordest', cat: U, wp: ['Viale Milano', 'Via Giuriolo', 'Rettorgole', 'Caldogno Nordest', 'Caldogno'], headway: 30 },
  { n: '10', name: 'CentroBus Stadio', cat: U, wp: ['Viale Milano', 'Autostazione SVT', 'Viale Roma', 'Stadio Menti'], headway: 15, start: 8, end: 21 },
  { n: '11', name: 'Via Giuriolo — Cavazzale', cat: U, wp: ['Via Giuriolo', 'Cavazzale', 'Monticello Conte Otto'], headway: 20 },
  { n: '11 BIS', name: 'Vicenza — Cavazzale', cat: U, wp: ['Viale Milano', 'Via Giuriolo', 'Cavazzale'], headway: 30 },
  { n: '12', name: 'V.le Roma — Zona Industriale — Altavilla V.na', cat: U, wp: ['Viale Roma', 'Viale Venezia', 'Zona Industriale', 'Altavilla Vicentina'], headway: 20 },
  { n: '12/14', name: 'V.le Roma — Creazzo — Sovizzo — Altavilla V.na', cat: U, wp: ['Viale Roma', 'Creazzo', 'Sovizzo', 'Altavilla Vicentina'], headway: 12 },
  { n: '12 BIS', name: 'Vicenza — Altavilla', cat: U, wp: ['Autostazione SVT', 'Creazzo', 'Altavilla Vicentina'], headway: 30 },
  { n: '13', name: 'V.le Roma — Arcugnano — Fimon — Lago di Fimon', cat: U, wp: ['Viale Roma', 'Arcugnano', 'Pianezze', 'Fimon', 'Lago di Fimon'], headway: 30 },
  { n: '14', name: 'V.le Roma — Creazzo — Sovizzo', cat: U, wp: ['Viale Roma', 'Creazzo', 'Sovizzo'], headway: 15 },
  { n: '14 BIS', name: 'Vicenza — Sovizzo/Creazzo', cat: U, wp: ['Autostazione SVT', 'Creazzo', 'Sovizzo'], headway: 25 },
  { n: '16', name: 'Gambugliano — Monteviale — V.le Roma', cat: U, wp: ['Gambugliano', 'Monteviale', 'Via Giaretta', 'Viale Milano', 'Viale Roma'], headway: 30 },
  { n: '16 BIS', name: 'Vicenza — Monteviale', cat: U, wp: ['Viale Milano', 'Via Giaretta', 'Monteviale'], headway: 40 },
  { n: '17', name: 'Via Giuriolo — S. Pietro Intrigogna', cat: U, wp: ['Via Giuriolo', 'Monticello Conte Otto', 'S. Pietro Intrigogna'], headway: 25 },
  { n: '17 BIS', name: 'Vicenza — S. Pietro Intrigogna', cat: U, wp: ['Viale Milano', 'Via Giuriolo', 'S. Pietro Intrigogna'], headway: 35 },
  { n: '18', name: 'V.le Roma — Monte Berico', cat: U, wp: ['Viale Roma', 'Monte Berico', 'Viale Ferrarin'], headway: 15 },
  { n: '19', name: 'Autostazione SVT — Motorizzazione — Torri di Quartesolo', cat: U, wp: ['Autostazione SVT', 'Viale Venezia', 'Torri di Quartesolo'], headway: 20 },
  { n: '20', name: 'CentroBus Quasimodo', cat: U, wp: ['Viale Milano', 'Autostazione SVT', 'Ospedale San Bortolo', 'Villaggio del Sole'], headway: 20 },
  { n: '30', name: 'CentroBus Cricoli', cat: U, wp: ['Viale Milano', 'Via Cricoli', 'Via Giuriolo'], headway: 20 },

  // ══ URBANO BASSANO DEL GRAPPA ══
  { n: '201', name: 'Bassano — Pove/Marchesane', cat: B, wp: ['Bassano del Grappa', 'Pove del Grappa', 'Marchesane'], headway: 30 },
  { n: '202', name: 'Bassano — Romano/S. Michele', cat: B, wp: ['Bassano del Grappa', 'Romano d’Ezzelino', 'San Michele'], headway: 30 },
  { n: '203', name: 'Bassano — Cassola', cat: B, wp: ['Bassano del Grappa', 'Romano d’Ezzelino', 'Cassola'], headway: 35 },
  { n: '204', name: 'Bassano — Cassola (diretta)', cat: B, wp: ['Bassano del Grappa', 'San Michele', 'Cassola'], headway: 45 },
  { n: '205', name: 'Bassano — Ospedale', cat: B, wp: ['Bassano del Grappa', 'Ospedale Bassano'], headway: 25 },
  { n: '206', name: 'Bassano — Bus Navetta Centro', cat: B, wp: ['Bassano del Grappa', 'Ospedale Bassano', 'Bassano del Grappa', 'Romano d’Ezzelino'], headway: 15, speed: 16 },
  { n: '207', name: 'Bassano — Cartigliano', cat: B, wp: ['Bassano del Grappa', 'Cartigliano'], headway: 40 },
  { n: '208', name: 'Valrovina — Bassano', cat: B, wp: ['Valrovina', 'Bassano del Grappa'], headway: 40 },

  // ══ URBANO VALDAGNO ══
  { n: '300', name: 'Valdagno — Piana', cat: V, wp: ['Valdagno', 'Piana'], headway: 25, speed: 16 },
  { n: '300 BIS', name: 'Valdagno — Metro Valdagno', cat: V, wp: ['Valdagno', 'Metro Valdagno'], headway: 30, speed: 16 },
  { n: '303', name: 'Valdagno — Massignani', cat: V, wp: ['Valdagno', 'Massignani'], headway: 35 },
  { n: '305', name: 'Valdagno — Fornari', cat: V, wp: ['Valdagno', 'Fornari'], headway: 35 },
  { n: '306', name: 'Valdagno — Campotamaso', cat: V, wp: ['Valdagno', 'Campotamaso'], headway: 40 },

  // ══ URBANO RECOARO TERME ══
  { n: '401', name: 'Recoaro — Parlati', cat: R, wp: ['Recoaro Terme', 'Parlati'], headway: 40, speed: 18 },
  { n: '402', name: 'Recoaro — Branchi/Alpe', cat: R, wp: ['Recoaro Terme', 'Branchi', 'Alpe'], headway: 60, speed: 18 },

  // ══ STORICHE DI PEDEMONTANA (ex FTV) ══
  { n: '1115', name: 'Thiene — Montecchio Prec. — Dueville — Vicenza', cat: E, wp: ['Thiene', 'Montecchio Precalcino', 'Dueville', 'Cavazzale', 'Via Giuriolo', 'Viale Milano'], headway: 60 },
  { n: '1119', name: 'Thiene — Arsiero — Lastebasse', cat: E, wp: ['Thiene', 'Piovene Rocchette', 'Arsiero', 'Lastebasse'], headway: 120 },
  { n: '1122', name: 'Lusiana — Breganze — Thiene', cat: E, wp: ['Lusiana', 'Breganze', 'Thiene'], headway: 90 },
  { n: '1135', name: 'Villaga — Sossano — Campiglia — Noventa', cat: E, wp: ['Villaga', 'Sossano', 'Campiglia dei Berici', 'Noventa Vicentina'], headway: 120 },

  // ══ EXTRAURBANO ══
  { n: 'E01', name: 'Vicenza — Montecchio S. Vitale — Valdagno — Recoaro', cat: E, wp: ['Viale Milano', 'Creazzo', 'Montecchio Maggiore', 'Montecchio San Vitale', 'Trissino', 'Valdagno', 'Recoaro Terme'], headway: 60 },
  { n: 'E02', name: 'Vicenza — Montecchio S. Vitale — Chiampo — Ferrazza', cat: E, wp: ['Viale Milano', 'Montecchio Maggiore', 'Montecchio San Vitale', 'Chiampo', 'Ferrazza'], headway: 90 },
  { n: 'E03', name: 'Chiampo — S. Pietro Mussolino — Altissimo — Valdagno', cat: E, wp: ['Chiampo', 'San Pietro Mussolino', 'Altissimo', 'Valdagno'], headway: 120 },
  { n: 'E04', name: 'Vicenza — Noventa — Montagnana', cat: E, wp: ['Viale Milano', 'Agugliaro', 'Noventa Vicentina', 'Montagnana'], headway: 90 },
  { n: 'E05', name: 'Vicenza — Sandrigo — Marostica — Bassano', cat: E, wp: ['Via Giuriolo', 'Sandrigo', 'Marostica', 'Bassano del Grappa'], headway: 60 },
  { n: 'E06', name: 'Vicenza — Zovencedo — Barbarano', cat: E, wp: ['Villaggio del Sole', 'Zovencedo', 'Barbarano Vicentino'], headway: 90 },
  { n: 'E07', name: 'Ponte di Mossano — Mossano — Barbarano — Villaga', cat: E, wp: ['Ponte di Mossano', 'Mossano', 'Barbarano Vicentino', 'Villaga'], headway: 150 },
  { n: 'E08', name: 'Thiene — Malo — Valdagno', cat: E, wp: ['Thiene', 'Montecchio Precalcino', 'Malo', 'Valdagno'], headway: 90 },
  { n: 'E09', name: 'Noventa — Asigliano', cat: E, wp: ['Noventa Vicentina', 'Orgiano', 'Asigliano Veneto'], headway: 180 },
  { n: 'E10', name: 'Asiago — Passo Vezzena — Lavarone — Luserna', cat: E, wp: ['Asiago', 'Passo Vezzena', 'Lavarone', 'Luserna'], headway: 240, speed: 30 },
  { n: 'E12', name: 'Montecchio S. Vitale — Montorso — Selva di Montebello', cat: E, wp: ['Montecchio San Vitale', 'Montorso', 'Selva di Montebello'], headway: 120 },
  { n: 'E14', name: 'Schio — Valli del Pasubio — Recoaro', cat: E, wp: ['Schio', 'Valli del Pasubio', 'Recoaro Terme'], headway: 120, speed: 32 },
  { n: 'E15', name: 'Vicenza — Dueville — Montecchio Precalcino — Thiene', cat: E, wp: ['Viale Milano', 'Cavazzale', 'Dueville', 'Montecchio Precalcino', 'Thiene'], headway: 60 },
  { n: 'E17', name: 'Vicenza — Thiene — Cogollo', cat: E, wp: ['Via Giuriolo', 'Sandrigo', 'Thiene', 'Piovene Rocchette', 'Cogollo del Cengio'], headway: 120 },
  { n: 'E18', name: 'Thiene — Piovene Rocchette — Arsiero — Tonezza', cat: E, wp: ['Thiene', 'Piovene Rocchette', 'Arsiero', 'Tonezza del Cimone'], headway: 180, speed: 30 },
  { n: 'E19', name: 'Thiene — Piovene Rocchette — Arsiero — Lastebasse', cat: E, wp: ['Thiene', 'Piovene Rocchette', 'Arsiero', 'Lastebasse'], headway: 240, speed: 30 },
  { n: 'E20', name: 'Vicenza — Breganze — Lusiana', cat: E, wp: ['Via Giuriolo', 'Breganze', 'Lusiana'], headway: 120 },
  { n: 'E21', name: 'Vicenza — Breganze — Lusiana — Conco', cat: E, wp: ['Via Giuriolo', 'Breganze', 'Lusiana', 'Conco'], headway: 180 },
  { n: 'E22', name: 'Thiene — Breganze — Lusiana — S. Caterina', cat: E, wp: ['Thiene', 'Breganze', 'Lusiana', 'S. Caterina'], headway: 180 },
  { n: 'E23', name: 'Thiene — Mosson — Asiago — Gallio', cat: E, wp: ['Thiene', 'Mosson', 'Asiago', 'Gallio'], headway: 180, speed: 32 },
  { n: 'E26', name: 'Gallio — Asiago — Canove — Castelletto di Rotzo', cat: E, wp: ['Gallio', 'Asiago', 'Canove', 'Castelletto di Rotzo'], headway: 150 },
  { n: 'E27', name: 'Vicenza — Camisano — Piazzola sul Brenta', cat: E, wp: ['Viale Venezia', 'Torri di Quartesolo', 'Longare', 'Camisano Vicentino', 'Piazzola sul Brenta'], headway: 60 },
  { n: 'E28', name: 'Vicenza — Montegalda — Villaganzerla', cat: E, wp: ['Viale Venezia', 'Montegalda', 'Villaganzerla'], headway: 90 },
  { n: 'E29', name: 'Vicenza — Montebello — Gambellara — Brognoligo', cat: E, wp: ['Villaggio del Sole', 'Montebello Vicentino', 'Gambellara', 'Brognoligo'], headway: 120 },
  { n: 'E30', name: 'Selva di Montebello — Montorso — Arzignano', cat: E, wp: ['Selva di Montebello', 'Montorso', 'Arzignano'], headway: 120 },
  { n: 'E31', name: 'Vicenza — Lonigo — Orgiano — Sossano — Noventa', cat: E, wp: ['Villaggio del Sole', 'Lonigo', 'Orgiano', 'Sossano', 'Noventa Vicentina'], headway: 120 },
  { n: 'E32', name: 'Vicenza — Pederiva — Orgiano — Noventa', cat: E, wp: ['Villaggio del Sole', 'Pederiva', 'Orgiano', 'Noventa Vicentina'], headway: 150 },
  { n: 'E33', name: 'Vicenza — Ponte Botti — Albettone — Vo’ — Noventa', cat: E, wp: ['Viale Venezia', 'Ponte Botti', 'Albettone', 'Vo’', 'Noventa Vicentina'], headway: 120 },
  { n: 'E34', name: 'Lonigo — Almisano — Grancona — Toara', cat: E, wp: ['Lonigo', 'Almisano', 'Grancona', 'Toara'], headway: 180 },
  { n: 'E35', name: 'Vicenza — Villaga — Sossano — Campiglia — Noventa', cat: E, wp: ['Villaggio del Sole', 'Barbarano Vicentino', 'Villaga', 'Sossano', 'Campiglia dei Berici', 'Noventa Vicentina'], headway: 150 },
  { n: 'E36', name: 'Schio — Piovene Rocchette — Cogollo', cat: E, wp: ['Schio', 'Piovene Rocchette', 'Cogollo del Cengio'], headway: 180 },
  { n: 'E37', name: 'Schio — Piovene Rocchette — Arsiero', cat: E, wp: ['Schio', 'Piovene Rocchette', 'Arsiero'], headway: 180 },
  { n: 'E38', name: 'Valdagno — Passo Zovo — Schio', cat: E, wp: ['Valdagno', 'Passo Zovo', 'Schio'], headway: 90 },
  { n: 'E39', name: 'Priabona — Monte di Malo — Schio', cat: E, wp: ['Priabona', 'Monte di Malo', 'Schio'], headway: 120 },
  { n: 'E40', name: 'Priabona — Malo — Monte di Malo — Schio', cat: E, wp: ['Priabona', 'Malo', 'Monte di Malo', 'Schio'], headway: 150 },
  { n: 'E41', name: 'Asiago — Conco — Marostica — Bassano', cat: E, wp: ['Asiago', 'Conco', 'Marostica', 'Bassano del Grappa'], headway: 120, speed: 32 },
  { n: 'E42', name: 'Asiago — Conco — Marostica — Bassano (via Pradipaldo)', cat: E, wp: ['Asiago', 'Conco', 'Tortima', 'Marostica', 'Bassano del Grappa'], headway: 180, speed: 32 },
  { n: 'E43', name: 'Rubbio — Tortima — Marostica — Bassano', cat: E, wp: ['Rubbio', 'Tortima', 'Marostica', 'Bassano del Grappa'], headway: 180 },
  { n: 'E44', name: 'Schio — Thiene — Breganze — Marostica — Bassano', cat: E, wp: ['Schio', 'Thiene', 'Breganze', 'Marostica', 'Bassano del Grappa'], headway: 60 },
  { n: 'E45', name: 'Rossano — Tezze — Cartigliano — Nove — Marostica', cat: E, wp: ['Rossano Veneto', 'Tezze sul Brenta', 'Cartigliano', 'Nove', 'Marostica'], headway: 90 },
  { n: 'E46', name: 'Bassano — Rossano Veneto — Mottinello', cat: E, wp: ['Bassano del Grappa', 'Rossano Veneto', 'Mottinello'], headway: 90 },
  { n: 'E47', name: 'Vicenza — Tezze sul Brenta — Nove — Bassano', cat: E, wp: ['Viale Venezia', 'Torri di Quartesolo', 'Tezze sul Brenta', 'Nove', 'Bassano del Grappa'], headway: 60 },
  { n: 'E48', name: 'Bassano — Primolano — Enego', cat: E, wp: ['Bassano del Grappa', 'Valstagna', 'Primolano', 'Enego'], headway: 120, speed: 32 },
  { n: 'E49', name: 'Bassano — Valstagna — Collicello', cat: E, wp: ['Bassano del Grappa', 'Valstagna', 'Collicello'], headway: 180, speed: 28 },
  { n: 'E50', name: 'Vicenza — Gazzo — Grossa — Piazzola sul Brenta', cat: E, wp: ['Viale Venezia', 'Gazzo', 'Grossa', 'Piazzola sul Brenta'], headway: 90 },
  { n: 'E51', name: 'Servizio Comunale Arcugnano', cat: E, wp: ['Viale Roma', 'Arcugnano', 'Longare', 'Pianezze', 'Arcugnano'], headway: 120, speed: 20 },
  { n: 'E52', name: 'Valdagno — Traforo — Schio', cat: E, wp: ['Valdagno', 'Traforo', 'Schio'], headway: 90 },
  { n: 'E53', name: 'Bassano — Valstagna — Enego', cat: E, wp: ['Bassano del Grappa', 'Valstagna', 'Enego'], headway: 150, speed: 30 },

  // ══ LINEE MARE ══
  { n: 'E71', name: 'Vicenza — Sottomarina (Linea Mare)', cat: E, wp: ['Viale Milano', 'Grisignano di Zocco', 'Padova', 'Sottomarina'], headway: 240, speed: 50, start: 6, end: 20 },
  { n: 'E72', name: 'Vicenza — Jesolo Lido (Linea Mare)', cat: E, wp: ['Viale Milano', 'Grisignano di Zocco', 'Padova', 'Jesolo Lido'], headway: 240, speed: 52, start: 6, end: 20 },
  { n: 'E73', name: 'Bassano — Jesolo Lido (Linea Mare)', cat: E, wp: ['Bassano del Grappa', 'Marostica', 'Villaganzerla', 'Jesolo Lido'], headway: 240, speed: 52, start: 6, end: 20 },

  // ══ COLLEGAMENTI INTERURBANI ══
  { n: 'E80', name: 'Vicenza — Grisignano — Padova', cat: E, wp: ['Viale Venezia', 'Torri di Quartesolo', 'Grisignano di Zocco', 'Padova'], headway: 30, speed: 42 },
  { n: 'E81', name: 'Recoaro — Università Verona', cat: E, wp: ['Recoaro Terme', 'Valdagno', 'Montecchio Maggiore', 'Verona Porta Nuova', 'Università Verona'], headway: 120, speed: 42 },
  { n: 'E82', name: 'Recoaro — Università Padova', cat: E, wp: ['Recoaro Terme', 'Valdagno', 'Montecchio Maggiore', 'Creazzo', 'Grisignano di Zocco', 'Università Padova'], headway: 180, speed: 42 },
  { n: 'E84', name: 'Thiene — Ospedale Santorso — Thiene', cat: E, wp: ['Thiene', 'Santorso', 'Thiene'], headway: 90, speed: 25 },

  // ══ TRAMWAY TURISTICO ══
  { n: 'T1', name: 'Tramway Turistico Vicenza — Montecchio Maggiore', cat: S, wp: ['Piazza Castello', 'Viale Roma', 'Creazzo', 'Montecchio Maggiore'], headway: 90, start: 9, end: 19, speed: 16 },
];

export default RAW;
