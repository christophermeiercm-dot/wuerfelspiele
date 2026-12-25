import { neueId } from './rangliste';

/** Schocken für 2 bis 10 Spieler: nur der Deckelzähler, gewürfelt wird am Tisch. Reine Funktionen. */

export const DECKEL = 13;

export type Phase = 'haelfte1' | 'haelfte2' | 'finale' | 'ende';
/** Index eines Spielers. */
export type Platz = number;

export interface Zustand {
  /** Deckel, die noch in der Mitte liegen. */
  vorrat: number;
  /** Deckel vor jedem Spieler. */
  deckel: number[];
  /** Wie viele Hälften jeder verloren hat. */
  verloren: number[];
  phase: Phase;
  /** Wer das Spiel verloren hat (nur in Phase „ende“). */
  verlierer: Platz | null;
  /** Letztes Ereignis als Satz, für die Anzeige. */
  meldung: string;
}

export interface Schocken {
  /** Kennung der Partie für die Rangliste. */
  id: string;
  namen: string[];
  z: Zustand;
  /** Frühere Zustände für „Rückgängig“. */
  verlauf: Zustand[];
}

const anfang = (verloren: number[], phase: Phase = 'haelfte1', meldung = ''): Zustand => ({
  vorrat: DECKEL, deckel: verloren.map(() => 0), verloren, phase, verlierer: null, meldung,
});

export const neuesSchocken = (namen: string[]): Schocken => ({
  id: neueId(),
  namen: namen.map((n, i) => n.trim() || `Spieler ${i + 1}`),
  z: anfang(namen.map(() => 0)),
  verlauf: [],
});

/**
 * Wer kann gerade noch eine Runde verlieren? Im Finale nur die Verlierer der beiden Hälften;
 * ist die Mitte leer, nur noch, wer Deckel vor sich hat.
 */
export const istDabei = (z: Zustand, i: Platz): boolean =>
  z.phase !== 'ende' && (z.phase !== 'finale' || z.verloren[i] > 0) && (z.vorrat > 0 || z.deckel[i] > 0);

/** Von wem `wer` Deckel bekommen kann. Leer, solange noch Deckel in der Mitte liegen. */
export const moeglicheGeber = (z: Zustand, wer: Platz): Platz[] =>
  z.vorrat > 0 ? [] : z.deckel.map((_, i) => i).filter(i => i !== wer && istDabei(z, i));

/**
 * Eine Runde ist entschieden: `wer` hat verloren und bekommt `anzahl` Deckel.
 * `geber` ist der Spieler mit der besten Hand; er zählt nur, wenn die Mitte leer ist (bei nur einem möglichen steht er fest).
 * `schockOut` (1-1-1): Die Hälfte ist sofort verloren, `wer` bekommt alle 13.
 * Das Finale der beiden Hälften-Verlierer ist eine dritte Hälfte mit 13 Deckeln: Wer sie verliert, verliert das Spiel.
 */
export function verlieren(s: Schocken, wer: Platz, anzahl: number, schockOut = false, geber?: Platz): Schocken {
  const z = s.z;
  if (!istDabei(z, wer)) return s;
  const name = s.namen[wer];
  const neu = (n: Partial<Zustand>): Schocken => ({ ...s, z: { ...z, ...n }, verlauf: [...s.verlauf, z] });

  const deckel = [...z.deckel];
  let vorrat = z.vorrat;

  let meldung: string;
  if (schockOut) {
    deckel.fill(0);
    deckel[wer] = DECKEL;
    vorrat = 0;
    meldung = `Schock Out! ${name} bekommt alle ${DECKEL} Deckel.`;
  } else if (vorrat > 0) {
    const genommen = Math.min(anzahl, vorrat);
    vorrat -= genommen;
    deckel[wer] += genommen;
    meldung = `${name} nimmt ${genommen} Deckel aus der Mitte.`;
  } else {
    const moeglich = moeglicheGeber(z, wer);
    const von = moeglich.length === 1 ? moeglich[0] : geber;
    if (von === undefined || !moeglich.includes(von)) return s;
    const genommen = Math.min(anzahl, deckel[von]);
    deckel[von] -= genommen;
    deckel[wer] += genommen;
    meldung = `${name} bekommt ${genommen} Deckel von ${s.namen[von]}.`;
    if (deckel[von] === 0 && deckel[wer] < DECKEL) meldung += ` ${s.namen[von]} ist in dieser Hälfte raus.`;
  }

  if (deckel[wer] < DECKEL) return neu({ vorrat, deckel, meldung });

  // Finale verloren = Spiel verloren
  if (z.phase === 'finale') {
    return neu({ ...anfang(z.verloren, 'ende'), vorrat: 0, deckel, verlierer: wer, meldung: `${meldung} ${name} verliert das Finale und damit das Spiel.` });
  }

  // Hälfte verloren
  const verloren = [...z.verloren];
  verloren[wer] += 1;
  const halbText = `${meldung} ${name} hat die ${z.phase === 'haelfte1' ? '1.' : '2.'} Hälfte verloren.`;
  if (z.phase === 'haelfte1') {
    return neu({ ...anfang(verloren, 'haelfte2'), meldung: `${halbText} Die 2. Hälfte beginnt.` });
  }
  if (verloren[wer] === 2) {
    return neu({ ...anfang(verloren, 'ende'), vorrat: 0, deckel, verlierer: wer, meldung: `${halbText} Beide Hälften verloren – ${name} verliert das Spiel.` });
  }
  return neu({ ...anfang(verloren, 'finale'), meldung: `${halbText} Jetzt spielen ${s.namen.filter((_, i) => verloren[i] > 0).join(' und ')} das Finale, eine dritte Hälfte.` });
}

export function rueckgaengig(s: Schocken): Schocken {
  const z = s.verlauf[s.verlauf.length - 1];
  return z ? { ...s, z, verlauf: s.verlauf.slice(0, -1) } : s;
}

const KEY = 'wuerfelspiele.schocken.v1';

export function laden(): Schocken | null {
  try {
    const roh = localStorage.getItem(KEY);
    if (!roh) return null;
    const s = JSON.parse(roh) as Schocken;
    const zahl = (x: unknown) => typeof x === 'number' && Number.isFinite(x);
    const ok = Array.isArray(s.namen) && s.namen.length >= 2 && s.z && zahl(s.z.vorrat) &&
      Array.isArray(s.z.deckel) && s.z.deckel.length === s.namen.length && s.z.deckel.every(zahl) && Array.isArray(s.z.verloren) && s.z.verloren.length === s.namen.length && s.z.verloren.every(zahl) &&
      ['haelfte1', 'haelfte2', 'finale', 'ende'].includes(s.z.phase);
    return ok ? { ...s, id: typeof s.id === 'string' ? s.id : neueId(), verlauf: Array.isArray(s.verlauf) ? s.verlauf : [] } : null;
  } catch {
    return null;
  }
}
export const speichern = (s: Schocken | null): void => {
  try {
    if (s) localStorage.setItem(KEY, JSON.stringify(s));
    else localStorage.removeItem(KEY);
  } catch { /* Speicher gesperrt – das Spiel läuft trotzdem weiter */ }
};
