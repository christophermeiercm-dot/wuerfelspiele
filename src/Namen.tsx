import { NamenListe } from './Rangliste';

export const MAX_SPIELER = 10;

/** Namen einer beendeten Partie für die nächste übernehmen; automatisch vergebene „Spieler n“ bleiben leer. */
export const uebernimmNamen = (namen: string[]): string[] => namen.map((n, i) => (n === `Spieler ${i + 1}` ? '' : n));

/** Namensfelder mit „+ Spieler“ und „− Letzter“. */
export function NamenEingabe({ namen, setNamen, min }: { namen: string[]; setNamen: (n: string[]) => void; min: number }) {
  return (
    <>
      <NamenListe />
      <p className="neben anzahl">{namen.length} von maximal {MAX_SPIELER} Spielern</p>
      {namen.map((n, i) => (
        <label key={i} className="feld">
          Spieler {i + 1}
          <input value={n} placeholder={`Spieler ${i + 1}`} maxLength={16} list="bekannte-namen"
            onChange={e => setNamen(namen.map((x, k) => (k === i ? e.target.value : x)))} />
        </label>
      ))}
      <div className="zeile">
        {namen.length < MAX_SPIELER && <button className="knopf zweit" onClick={() => setNamen([...namen, ''])}>+ Spieler</button>}
        {namen.length > min && <button className="knopf zweit" onClick={() => setNamen(namen.slice(0, -1))}>− Letzter</button>}
      </div>
    </>
  );
}
