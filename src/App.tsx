import { useEffect, useState } from 'react';
import { VARIANTEN, type Variante } from './kniffel';
import { REGELN, REGELN_SCHACH, REGELN_SCHOCKEN } from './regeln';
import { RegelnKnopf } from './RegelnKnopf';
import { RanglisteSeite } from './Rangliste';
import { ladePartien } from './rangliste';
import { SchachSeite } from './Schach';
import { laden as ladeSchach } from './schach';
import { SchockenSeite } from './Schocken';
import { laden as ladeSchocken } from './schocken';
import { Spielblock } from './Spielblock';
import { laden } from './spiel';
import { Wuerfel } from './Wuerfel';

type SpielId = Variante | 'schocken' | 'schach';

const SPIELE: { id: SpielId; titel: string; untertitel: string; augen: number; gold: boolean; symbol?: string }[] = [
  { id: 'kniffel', titel: VARIANTEN.kniffel.titel, untertitel: 'Der Klassiker mit 13 Feldern', augen: 5, gold: true },
  { id: 'yahtzee', titel: VARIANTEN.yahtzee.titel, untertitel: 'Mit Prämie für weitere Yahtzee und Joker-Regel', augen: 6, gold: false },
  { id: 'schocken', titel: 'Schocken', untertitel: '2 bis 10 Spieler: Deckel zählen, zwei Hälften', augen: 1, gold: false },
  { id: 'schach', titel: 'Schach', untertitel: 'Zu zweit an einem Gerät, mit allen Regeln', augen: 0, gold: false, symbol: '♞\uFE0E' },
];

export function App() {
  const [ansicht, setAnsicht] = useState<SpielId | 'rangliste' | 'start'>('start');
  const [anzahlPartien, setAnzahlPartien] = useState(0);
  const [laeuft, setLaeuft] = useState<Record<SpielId, boolean>>({ kniffel: false, yahtzee: false, schocken: false, schach: false });
  useEffect(() => {
    if (ansicht === 'start') {
      setAnzahlPartien(ladePartien().length);
      setLaeuft({ kniffel: laden('kniffel') !== null, yahtzee: laden('yahtzee') !== null, schocken: ladeSchocken() !== null, schach: (ladeSchach()?.zuege.length ?? 0) > 0 });
    }
  }, [ansicht]);

  if (ansicht === 'rangliste') return <RanglisteSeite zurueck={() => setAnsicht('start')} />;
  if (ansicht === 'schach') return <SchachSeite zurueck={() => setAnsicht('start')} />;
  if (ansicht === 'schocken') return <SchockenSeite zurueck={() => setAnsicht('start')} />;
  if (ansicht !== 'start') return <Spielblock key={ansicht} variante={ansicht} zurueck={() => setAnsicht('start')} />;
  return (
    <main className="seite">
      <header className="held">
        <div className="schwebend" aria-hidden>
          <span className="w1"><Wuerfel n={5} gold /></span>
          <span className="w2"><Wuerfel n={3} /></span>
          <span className="w3"><Wuerfel n={6} /></span>
        </div>
        <h1>Spielekiste</h1>
        <p>Würfel, Deckel und Schach für unterwegs – auch ohne Netz.</p>
      </header>
      <h2 className="wahl">Spiel auswählen</h2>
      {SPIELE.map((sp, i) => (
        <div key={sp.id} className={'karte spielkarte' + (i === 0 ? ' erste' : '')}>
          <button className="spielwahl" onClick={() => setAnsicht(sp.id)}>
            <span className="spielicon" aria-hidden>{sp.symbol ? <span className="schachicon">{sp.symbol}</span> : <Wuerfel n={sp.augen} klein gold={sp.gold} />}</span>
            <span>
              <strong>{sp.titel}</strong>
              <small>{laeuft[sp.id] ? 'Spiel läuft – weitermachen' : sp.untertitel}</small>
            </span>
            <span className="pfeil" aria-hidden>→</span>
          </button>
          <RegelnKnopf titel={sp.titel} abschnitte={sp.id === 'schocken' ? REGELN_SCHOCKEN : sp.id === 'schach' ? REGELN_SCHACH : REGELN[sp.id]} />
        </div>
      ))}
      <div className="karte spielkarte">
        <button className="spielwahl" onClick={() => setAnsicht('rangliste')}>
          <span className="spielicon" aria-hidden><span className="schachicon">🏆</span></span>
          <span>
            <strong>Rangliste</strong>
            <small>{anzahlPartien ? `${anzahlPartien} ${anzahlPartien === 1 ? 'Partie' : 'Partien'} gezählt` : 'Siege nach Namen, über alle Spiele'}</small>
          </span>
          <span className="pfeil" aria-hidden>→</span>
        </button>
      </div>
      <div className="karte hinweis">Würfel bringst du selbst mit – bei den Würfelspielen trägst du nur ein, was gefallen ist.</div>
    </main>
  );
}
