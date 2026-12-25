import { describe, expect, it } from 'vitest';
import { istDabei, moeglicheGeber, neuesSchocken, rueckgaengig, verlieren } from './schocken';

const spiel = () => neuesSchocken(['Anna', 'Ben']);

describe('Schocken – erste Hälfte', () => {
  it('Deckel kommen aus der Mitte zum Verlierer', () => {
    const s = verlieren(spiel(), 0, 3);
    expect(s.z).toMatchObject({ vorrat: 10, deckel: [3, 0], phase: 'haelfte1' });
  });

  it('nimmt nie mehr, als in der Mitte liegt – danach holt der Verlierer beim anderen', () => {
    let s = verlieren(spiel(), 0, 6);
    s = verlieren(s, 1, 6); // vorrat 1
    s = verlieren(s, 1, 4); // nimmt nur 1 aus der Mitte
    expect(s.z).toMatchObject({ vorrat: 0, deckel: [6, 7] });
    s = verlieren(s, 0, 2); // Mitte leer: 2 von Ben
    expect(s.z).toMatchObject({ deckel: [8, 5] });
  });

  it('Hälfte endet bei 13 Deckeln, die zweite beginnt mit frischem Vorrat', () => {
    let s = verlieren(spiel(), 0, 6);
    s = verlieren(s, 1, 6);
    s = verlieren(s, 0, 1); // Anna 7, Ben 6, Vorrat 0
    s = verlieren(s, 0, 6); // holt 6 von Ben -> 13
    expect(s.z).toMatchObject({ phase: 'haelfte2', vorrat: 13, deckel: [0, 0], verloren: [1, 0] });
    expect(s.z.meldung).toContain('1. Hälfte');
  });

  it('Schock Out: sofort alle 13, Hälfte verloren', () => {
    const s = verlieren(spiel(), 1, 1, true);
    expect(s.z).toMatchObject({ phase: 'haelfte2', verloren: [0, 1] });
  });
});

describe('Schocken – Ende', () => {
  const haelfteVerlieren = (s: ReturnType<typeof spiel>, wer: 0 | 1) => verlieren(s, wer, 1, true);

  it('beide Hälften verloren = Spiel verloren', () => {
    const s = haelfteVerlieren(haelfteVerlieren(spiel(), 0), 0);
    expect(s.z).toMatchObject({ phase: 'ende', verlierer: 0 });
  });

  it('je eine Hälfte verloren = Finale mit 13 frischen Deckeln', () => {
    const s = haelfteVerlieren(haelfteVerlieren(spiel(), 0), 1);
    expect(s.z).toMatchObject({ phase: 'finale', vorrat: 13, deckel: [0, 0], verloren: [1, 1] });
  });

  it('Finale ist eine ganze Hälfte: Deckel zählen, bei 13 hat der Spieler das Spiel verloren', () => {
    let s = haelfteVerlieren(haelfteVerlieren(spiel(), 0), 1);
    s = verlieren(s, 1, 6);
    s = verlieren(s, 0, 6);
    expect(s.z).toMatchObject({ phase: 'finale', vorrat: 1, deckel: [6, 6] }); // noch nicht entschieden
    s = verlieren(s, 1, 6); // nimmt nur 1 aus der Mitte -> 7
    s = verlieren(s, 1, 6); // Mitte leer: holt 6 von Anna -> 13
    expect(s.z).toMatchObject({ phase: 'ende', verlierer: 1 });
    expect(s.z.meldung).toContain('Finale');
    expect(verlieren(s, 0, 1)).toBe(s); // nach dem Ende nichts mehr
  });

  it('Schock Out im Finale beendet das Spiel sofort', () => {
    const s = verlieren(haelfteVerlieren(haelfteVerlieren(spiel(), 0), 1), 0, 1, true);
    expect(s.z).toMatchObject({ phase: 'ende', verlierer: 0 });
  });

  it('Rückgängig stellt den Zustand davor her, auch über die Hälfte hinweg', () => {
    const s0 = spiel();
    const s1 = haelfteVerlieren(s0, 0);
    expect(rueckgaengig(s1).z).toEqual(s0.z);
    expect(rueckgaengig(s0)).toBe(s0);
  });
});

describe('Schocken – mehr als zwei Spieler', () => {
  const vier = () => neuesSchocken(['A', 'B', 'C', 'D']);
  /** Mitte leer: A 6, B 6, C 1, D 0. */
  const leereMitte = () => verlieren(verlieren(verlieren(vier(), 0, 6), 1, 6), 2, 1);

  it('zehn Spieler starten mit je 0 Deckeln', () => {
    const s = neuesSchocken(Array(10).fill(''));
    expect(s.namen[9]).toBe('Spieler 10');
    expect(s.z.deckel).toEqual(Array(10).fill(0));
  });

  it('ist die Mitte leer, sind Spieler ohne Deckel raus', () => {
    const s = leereMitte();
    expect(s.z).toMatchObject({ vorrat: 0, deckel: [6, 6, 1, 0] });
    expect(istDabei(s.z, 3)).toBe(false);
    expect(moeglicheGeber(s.z, 0)).toEqual([1, 2]);
    expect(verlieren(s, 3, 2, false, 0)).toBe(s);
  });

  it('Deckel kommen vom gewählten Geber, höchstens so viele, wie er hat', () => {
    const s = leereMitte();
    expect(verlieren(s, 0, 2, false, 1).z.deckel).toEqual([8, 4, 1, 0]);
    const t = verlieren(s, 0, 4, false, 2);
    expect(t.z.deckel).toEqual([7, 6, 0, 0]);
    expect(t.z.meldung).toContain('C ist in dieser Hälfte raus');
  });

  it('ohne oder mit unmöglichem Geber passiert nichts', () => {
    const s = leereMitte();
    expect(verlieren(s, 0, 2)).toBe(s);
    expect(verlieren(s, 0, 2, false, 3)).toBe(s);
    expect(verlieren(s, 0, 2, false, 0)).toBe(s);
  });

  it('im Finale spielen nur die Verlierer der beiden Hälften', () => {
    const s = verlieren(verlieren(vier(), 1, 1, true), 3, 1, true);
    expect(s.z).toMatchObject({ phase: 'finale', vorrat: 13, verloren: [0, 1, 0, 1] });
    expect([0, 1, 2, 3].map(i => istDabei(s.z, i))).toEqual([false, true, false, true]);
    expect(verlieren(s, 0, 3)).toBe(s);
    expect(verlieren(s, 3, 1, true).z).toMatchObject({ phase: 'ende', verlierer: 3, deckel: [0, 0, 0, 13] });
  });

  it('es bleiben immer 13 Deckel im Spiel', () => {
    let s = neuesSchocken(Array(10).fill(''));
    for (let k = 0; k < 500 && s.z.phase !== 'ende'; k++) {
      const wer = [...s.namen.keys()].filter(i => istDabei(s.z, i));
      const w = wer[(k * 7) % wer.length];
      const g = moeglicheGeber(s.z, w);
      s = verlieren(s, w, 1 + (k % 6), false, g[k % (g.length || 1)]);
      expect(s.z.vorrat + s.z.deckel.reduce((a, b) => a + b, 0)).toBe(13);
    }
  });
});
