import type { Variante } from './kniffel';

export interface RegelAbschnitt { titel: string; absaetze?: string[]; liste?: string[] }

const GRUNDLAGEN: RegelAbschnitt[] = [
  {
    titel: 'Ziel',
    absaetze: ['Du füllst in 13 Runden alle 13 Felder deines Blocks aus. Wer am Ende die meisten Punkte hat, gewinnt.'],
  },
  {
    titel: 'Ablauf einer Runde',
    liste: [
      'Du würfelst mit fünf Würfeln, bis zu dreimal.',
      'Nach jedem Wurf legst du beliebige Würfel zur Seite und würfelst die übrigen neu. Auch zur Seite gelegte darfst du wieder mitnehmen.',
      'Danach musst du das Ergebnis in genau ein freies Feld eintragen. Passt es nirgends, streichst du ein Feld (0 Punkte).',
      'In der App: die fünf Augen antippen, dann das Feld wählen.',
    ],
  },
  {
    titel: 'Oberer Block',
    liste: [
      'Einser bis Sechser: Es zählt die Summe der Würfel mit dieser Augenzahl. Beispiel: 3-3-3-5-1 bei „Dreier“ = 9.',
      'Bonus: Ab 63 Punkten im oberen Block gibt es 35 Punkte extra. 63 sind genau drei Würfel pro Zahl.',
    ],
  },
  {
    titel: 'Unterer Block',
    liste: [
      'Dreierpasch: mindestens drei gleiche Würfel – alle Augen zählen.',
      'Viererpasch: mindestens vier gleiche Würfel – alle Augen zählen.',
      'Full House: drei gleiche und zwei gleiche Würfel – 25 Punkte.',
      'Kleine Straße: vier Würfel in Folge (z. B. 2-3-4-5) – 30 Punkte.',
      'Große Straße: fünf Würfel in Folge (1-2-3-4-5 oder 2-3-4-5-6) – 40 Punkte.',
      'Kniffel bzw. Yahtzee: fünf gleiche Würfel – 50 Punkte.',
      'Chance: beliebige Würfel – alle Augen zählen.',
    ],
  },
];

const KNIFFEL: RegelAbschnitt[] = [
  ...GRUNDLAGEN,
  {
    titel: 'Besonderheiten (Kniffel)',
    liste: [
      'Ein weiterer Kniffel bringt keine Extrapunkte. Du trägst ihn wie jeden anderen Wurf ein.',
      'Fünf Gleiche zählen in der App nicht als Full House.',
      'Fünf Gleiche zählen aber als Dreier- und Viererpasch.',
    ],
  },
];

const YAHTZEE: RegelAbschnitt[] = [
  ...GRUNDLAGEN,
  {
    titel: 'Weiterer Yahtzee: 100 Punkte Prämie',
    absaetze: [
      'Würfelst du einen Yahtzee, obwohl dein Yahtzee-Feld schon mit 50 gefüllt ist, bekommst du 100 Extrapunkte. Steht dort eine 0 (gestrichen), gibt es keine Prämie.',
    ],
  },
  {
    titel: 'Joker-Regel',
    absaetze: ['Bei einem weiteren Yahtzee (Yahtzee-Feld schon belegt, mit 50 oder 0) trägst du so ein:'],
    liste: [
      '1. Ist das passende obere Feld frei (bei fünf Vierern „Vierer“), musst du dort eintragen.',
      '2. Sonst wählst du ein freies Feld im unteren Block. Full House, Kleine und Große Straße zählen dann voll: 25, 30 bzw. 40 Punkte.',
      '3. Ist unten alles belegt, streichst du ein freies Feld oben (0 Punkte).',
      'Die App erlaubt nur die Felder, die nach dieser Regel möglich sind, und rechnet die Prämie automatisch dazu.',
    ],
  },
];

export const REGELN: Record<Variante, RegelAbschnitt[]> = { kniffel: KNIFFEL, yahtzee: YAHTZEE };

export const REGELN_SCHOCKEN: RegelAbschnitt[] = [
  {
    titel: 'Ziel',
    absaetze: [
      'Schocken wird mit drei Würfeln gespielt. Wer eine Runde verliert, bekommt Deckel (Untersetzer). Wer alle 13 Deckel hat, hat eine Hälfte verloren. Gespielt werden zwei Hälften.',
      'Die App würfelt nicht und wertet keine Würfe. Sie zählt nur die Deckel. Wer die Runde gewonnen hat, klärt ihr am Tisch.',
    ],
  },
  {
    titel: 'Eine Runde am Tisch',
    liste: [
      'Jeder würfelt mit drei Würfeln bis zu dreimal und legt Würfel zur Seite. Wer anfängt, bestimmt, wie oft maximal gewürfelt wird.',
      'Wer die schlechteste Hand hat, verliert die Runde und bekommt Deckel.',
      'In der App: „… hat verloren“ antippen und die Deckelzahl wählen.',
    ],
  },
  {
    titel: 'Wie viele Deckel?',
    liste: [
      'Einfache Zahl (z. B. 6-4-2): 1 Deckel.',
      'Straße (z. B. 4-5-6): 2 Deckel.',
      'Pasch (drei gleiche, z. B. 5-5-5, auch „Jennie“): 3 Deckel.',
      'Schock (zwei Einsen und eine weitere Zahl, 1-1-3 bis 1-1-6): so viele Deckel, wie die dritte Zahl zeigt.',
      'Schock Doof (1-1-2): meist 2 Deckel. Hier unterscheiden sich die Hausregeln, auch bei der Rangfolge.',
      'Schock Out (1-1-1): Die Hälfte ist sofort vorbei, der Verlierer der Runde bekommt alle 13 Deckel.',
      'Die Deckelzahl wählst du in der App selbst. So passt sie zu euren Hausregeln.',
    ],
  },
  {
    titel: 'Die zwei Hälften',
    liste: [
      '13 Deckel liegen zu Beginn in der Mitte. Der Verlierer einer Runde nimmt die Deckel von dort.',
      'Ist die Mitte leer, bekommt der Verlierer die Deckel vom Spieler mit der besten Hand. Ab drei Spielern fragt die App, wer das war.',
      'Wer keine Deckel hat, wenn die Mitte leer ist, ist in dieser Hälfte raus und kann sie nicht mehr verlieren.',
      'Es wird immer nur so viel genommen, wie noch da ist (z. B. bei 1 Deckel in der Mitte nur 1). Auch der Spieler mit der besten Hand gibt höchstens so viele ab, wie er hat.',
      'Hat jemand alle 13 Deckel, hat er die Hälfte verloren. Dann liegen wieder alle 13 in der Mitte und die zweite Hälfte beginnt.',
    ],
  },
  {
    titel: 'Spielende und Finale',
    liste: [
      'Wer beide Hälften verliert, hat das Spiel verloren.',
      'Haben zwei verschiedene Spieler je eine Hälfte verloren, spielen nur diese beiden das Finale: eine dritte Hälfte mit wieder 13 Deckeln in der Mitte. Wer sie verliert, verliert das Spiel.',
      'In der Rangliste bekommen alle außer dem Verlierer einen Sieg.',
      'Traditionell zahlt der Verlierer die nächste Runde.',
    ],
  },
];

export const REGELN_SCHACH: RegelAbschnitt[] = [
  {
    titel: 'So bedienst du das Brett',
    liste: [
      'Eigene Figur antippen: Die erlaubten Felder werden markiert. Dann das Zielfeld antippen.',
      'Anderen Zug überlegt? Eine andere eigene Figur antippen oder dieselbe nochmal.',
      'Bauer auf der letzten Reihe: Die App fragt, in welche Figur er sich verwandelt.',
      'Die App kennt die Bewegungen aller Figuren, auch Rochade und „en passant“. Sie warnt aber nicht vor Schach und zwingt dich zu nichts.',
      'Du darfst auch ziehen, wenn dein König bedroht ist. Passt du nicht auf, schlägt der Gegner ihn – dann ist die Partie verloren.',
      '↶ nimmt den letzten Zug zurück, ⇅ dreht das Brett für den Gegenüber.',
    ],
  },
  {
    titel: 'Ziel',
    absaetze: ['Du schlägst den gegnerischen König. Wie am echten Brett sagt dir niemand „Schach!“, du musst selbst aufpassen. Weiß beginnt, dann ziehen beide abwechselnd.'],
  },
  {
    titel: 'Wie die Figuren ziehen',
    liste: [
      'König: ein Feld in jede Richtung.',
      'Dame: beliebig weit gerade oder diagonal.',
      'Turm: beliebig weit gerade.',
      'Läufer: beliebig weit diagonal.',
      'Springer: zwei Felder gerade und eins zur Seite („L“), er darf über Figuren springen.',
      'Bauer: ein Feld vor, aus der Grundstellung auch zwei. Geschlagen wird diagonal vorwärts.',
    ],
  },
  {
    titel: 'Besondere Züge',
    liste: [
      'Rochade: König zwei Felder zum Turm, der Turm springt auf die andere Seite. Nur wenn beide noch nie gezogen haben, nichts dazwischen steht und der König nicht im Schach steht oder durch ein bedrohtes Feld zieht.',
      'En passant: Zieht ein Bauer zwei Felder und steht dann neben deinem Bauern, darfst du ihn im nächsten Zug im Vorbeigehen schlagen.',
      'Umwandlung: Ein Bauer auf der letzten Reihe wird zu Dame, Turm, Läufer oder Springer.',
    ],
  },
  {
    titel: 'Ende der Partie',
    liste: [
      'Die Partie endet, wenn ein König geschlagen wird. Die App meldet das.',
      'Beide einigen sich auf Remis („Remis“ im Menü), oder jemand gibt auf („Aufgeben“).',
      'Schachmatt, Patt und die Remis-Regeln (50 Züge, Stellungswiederholung) kennt die App nicht, das entscheidet ihr am Tisch.',
    ],
  },
];
