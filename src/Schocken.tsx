import { useEffect, useState } from 'react';
import { RegelnKnopf } from './RegelnKnopf';
import { REGELN_SCHOCKEN } from './regeln';
import { DECKEL, istDabei, laden, moeglicheGeber, neuesSchocken, rueckgaengig, speichern, verlieren, type Schocken as Spiel, type Platz } from './schocken';
import { SPIELERFARBEN } from './Wuerfel';
import { entferneErgebnis, speichereErgebnis } from './rangliste';
import { NamenEingabe, uebernimmNamen } from './Namen';

const WERTE: { n: number; text: string }[] = [
  { n: 1, text: 'Zahl' },
  { n: 2, text: 'Straße · Doof' },
  { n: 3, text: 'Pasch · Schock 3' },
  { n: 4, text: 'Schock 4' },
  { n: 5, text: 'Schock 5' },
  { n: 6, text: 'Schock 6' },
];

const PHASE_NAME = { haelfte1: '1. Hälfte', haelfte2: '2. Hälfte', finale: 'Finale', ende: 'Spiel zu Ende' } as const;

export function SchockenSeite({ zurueck }: { zurueck: () => void }) {
  const [spiel, setSpiel] = useState<Spiel | null>(() => laden());
  useEffect(() => speichern(spiel), [spiel]);
  const [namen, setNamen] = useState(['', '']);
  const [wahl, setWahl] = useState<Platz | null>(null);
  /** Gewählte Deckelzahl, solange noch offen ist, von wem sie kommen. */
  const [offen, setOffen] = useState<number | null>(null);
  useEffect(() => {
    if (spiel && spiel.z.phase === 'ende' && spiel.z.verlierer !== null) {
      speichereErgebnis({ id: spiel.id, spiel: 'schocken', spieler: [...spiel.namen], sieger: spiel.namen.filter((_, i) => i !== spiel.z.verlierer) });
    } else if (spiel) entferneErgebnis(spiel.id);
  }, [spiel]);

  const kopf = (extra?: React.ReactNode) => (
    <div className="leiste">
      <button className="icon" onClick={zurueck} aria-label="Zur Spieleübersicht">←</button>
      <strong>Schocken</strong>
      <span className="platz" />
      <RegelnKnopf titel="Schocken" abschnitte={REGELN_SCHOCKEN} symbol />
      {extra}
    </div>
  );

  if (!spiel) {
    return (
      <main className="seite">
        {kopf()}
        <section className="karte">
          <h2>Wer spielt?</h2>
          <NamenEingabe namen={namen} setNamen={setNamen} min={2} />
          <p className="neben">Gewürfelt wird am Tisch, die App zählt die Deckel.</p>
          <button className="knopf haupt" onClick={() => setSpiel(neuesSchocken(namen))}>Spiel starten →</button>
          <div className="zeile"><RegelnKnopf titel="Schocken" abschnitte={REGELN_SCHOCKEN} /></div>
        </section>
      </main>
    );
  }

  const { z, namen: n } = spiel;
  const ende = z.phase === 'ende';
  const zu = () => { setWahl(null); setOffen(null); };
  const setze = (wer: Platz, anzahl: number, schockOut = false, geber?: Platz) => { setSpiel(verlieren(spiel, wer, anzahl, schockOut, geber)); zu(); };
  const waehle = (wer: Platz, anzahl: number) => (moeglicheGeber(z, wer).length > 1 ? setOffen(anzahl) : setze(wer, anzahl));
  const neu = () => { setNamen(uebernimmNamen(n)); setSpiel(null); };
  const farbe = (i: Platz) => ({ ['--farbe' as string]: SPIELERFARBEN[i % SPIELERFARBEN.length] });

  return (
    <main className="seite">
      {kopf(
        <>
          <button className="icon" disabled={!spiel.verlauf.length} onClick={() => setSpiel(rueckgaengig(spiel))} aria-label="Rückgängig">↶</button>
          <button className="icon" aria-label="Neues Spiel" onClick={() => { if (ende || confirm('Spiel beenden und neu beginnen?')) neu(); }}>⟲</button>
        </>,
      )}

      <section className="karte dran schock-phase">
        <span className="wer"><small>Gerade</small><strong>{PHASE_NAME[z.phase]}</strong></span>
        <span className="runde"><small>Hälften verloren</small>
          <b>{n.length === 2 ? `${n[0]} ${z.verloren[0]} : ${z.verloren[1]} ${n[1]}` : n.filter((_, i) => z.verloren[i] > 0).join(', ') || 'noch niemand'}</b></span>
      </section>

      {!ende && (
        <section className="karte mitte-vorrat">
          <small className="neben">In der Mitte</small>
          <div className="vorrat">{z.vorrat}</div>
          <Deckel anzahl={z.vorrat} />
        </section>
      )}

      {n.length === 2 ? (
        <div className="spieler2">
          {n.map((name, i) => (
            <section key={i} className={'karte sp' + (ende && z.verlierer === i ? ' verlierer' : '')} style={farbe(i)}>
              <span className="avatar">{name.slice(0, 1).toUpperCase()}</span>
              <strong>{name}</strong>
              <div className="vorrat klein">{z.deckel[i]}</div>
              <small className="neben">Deckel</small>
              {!ende && <button className="knopf haupt klein" onClick={() => setWahl(i)}>Hat verloren</button>}
            </section>
          ))}
        </div>
      ) : (
        <section className="karte">
          <h2>{ende ? 'Endstand' : 'Wer hat die Runde verloren?'}</h2>
          <ul className="spielerliste">
            {n.map((name, i) => {
              const dabei = istDabei(z, i);
              const status = [
                z.verloren[i] === 1 ? '1 Hälfte verloren' : z.verloren[i] > 1 ? `${z.verloren[i]} Hälften verloren` : '',
                ende || dabei ? '' : z.phase === 'finale' && !z.verloren[i] ? 'nicht im Finale' : 'raus',
              ].filter(Boolean).join(' · ');
              return (
                <li key={i} className={ende && z.verlierer === i ? 'verlierer' : ende || dabei ? '' : 'raus'} style={farbe(i)}>
                  <span className="avatar">{name.slice(0, 1).toUpperCase()}</span>
                  <span className="name"><strong>{name}</strong>{status && <small>{status}</small>}</span>
                  <span className="stand"><b>{z.deckel[i]}</b><small>Deckel</small></span>
                  {dabei && <button className="knopf haupt klein" aria-label={`${name} hat verloren`} onClick={() => setWahl(i)}>Verloren</button>}
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {z.meldung && <p className="joker">{z.meldung}</p>}
      {ende && z.verlierer !== null && (
        <section className="karte">
          <div className="pokal" aria-hidden>🍺</div>
          <h2 className="mitte">{n[z.verlierer]} hat verloren</h2>
          <p className="neben mitte">{n.length === 2 ? `${n[z.verlierer === 0 ? 1 : 0]} gewinnt` : 'Alle anderen gewinnen'} – und {n[z.verlierer]} zahlt die nächste Runde.</p>
          <button className="knopf haupt" onClick={neu}>Neues Spiel →</button>
        </section>
      )}

      {wahl !== null && (
        <div className="schleier" onClick={zu}>
          <div className="blatt" role="dialog" aria-modal onClick={e => e.stopPropagation()}>
            {offen === null ? (
              <>
                <h2>{n[wahl]} hat verloren – wie viele Deckel?</h2>
                <div className="werte">
                  {WERTE.map(w => (
                    <button key={w.n} className="knopf zweit wert-knopf" onClick={() => waehle(wahl, w.n)}>
                      <strong>{w.n}</strong><small>{w.text}</small>
                    </button>
                  ))}
                </div>
                <button className="knopf zweit" onClick={() => setze(wahl, DECKEL, true)}>Schock Out (1-1-1) · Hälfte verloren</button>
              </>
            ) : (
              <>
                <h2>Wer hatte die beste Hand?</h2>
                <p className="neben">Die Mitte ist leer. {n[wahl]} bekommt bis zu {offen} Deckel von:</p>
                <div className="geber">
                  {moeglicheGeber(z, wahl).map(i => (
                    <button key={i} className="knopf zweit" onClick={() => setze(wahl, offen, false, i)}>{n[i]} <small>({z.deckel[i]})</small></button>
                  ))}
                </div>
              </>
            )}
            <button className="knopf zweit" onClick={zu}>Abbrechen</button>
          </div>
        </div>
      )}
    </main>
  );
}

function Deckel({ anzahl }: { anzahl: number }) {
  return (
    <div className="deckelreihe" aria-hidden>
      {Array.from({ length: DECKEL }, (_, i) => <i key={i} className={i < anzahl ? 'da' : ''} />)}
    </div>
  );
}
