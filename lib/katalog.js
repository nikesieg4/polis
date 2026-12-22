/*
 * Strafkatalog Neustadt Roleplay: Strafgesetzbuch der Polizei, § 1 bis § 35 (Dezember 2026).
 * Einzige Quelle für Server und Seite: die Seite lädt ihn über GET /api/katalog.
 *
 * nr     eindeutige Nummer im Strafregister: 100 + Paragraph. Die Nummern 1 bis 52 gehörten zum alten
 *        Katalog und dürfen nicht neu vergeben werden, sonst zeigen alte Einträge auf neue Strafen.
 * geld   feste Geldstrafe in €
 * haft   true = Person kommt ins Gefängnis (Notruf Hamburg), ohne feste Dauer. Das aktuelle Gesetz sieht keine Haft vor.
 * text   Erklärung laut Gesetz
 * Optional: zusatz (z. B. „Diebesgut einziehen“) und hinweis (z. B. „für Polizisten“)
 */

const GESETZ = [
  // Straftaten gegen Personen
  { para: 1, gruppe: 'Straftaten gegen Personen', name: 'Beleidigung', geld: 1000,
    text: 'Wer eine andere Person gezielt durch Worte, Gesten oder Nachrichten herabwürdigt oder beschimpft, begeht eine Beleidigung. Sachliche Kritik allein ist keine Beleidigung.' },
  { para: 2, gruppe: 'Straftaten gegen Personen', name: 'Bedrohung', geld: 2000,
    text: 'Wer einer Person die Begehung einer schweren rechtswidrigen Tat gegen sie oder eine nahestehende Person androht und dadurch Angst erzeugt, handelt strafbar.' },
  { para: 3, gruppe: 'Straftaten gegen Personen', name: 'Nötigung', geld: 2500,
    text: 'Wer einen anderen Menschen durch Gewalt oder eine ernsthafte Drohung zu einem Verhalten, Unterlassen oder Dulden zwingt, begeht Nötigung.' },
  { para: 4, gruppe: 'Straftaten gegen Personen', name: 'Körperverletzung', geld: 3000,
    text: 'Wer eine andere Person körperlich misshandelt oder an der Gesundheit schädigt, begeht Körperverletzung. Dazu zählen beispielsweise Schläge und vorsätzliche Verletzungen.' },
  { para: 5, gruppe: 'Straftaten gegen Personen', name: 'Gefährliche Körperverletzung', geld: 5000,
    text: 'Eine Körperverletzung ist besonders schwerwiegend, wenn etwa eine Waffe, ein gefährlicher Gegenstand oder ein gemeinschaftlicher Angriff eingesetzt wird.' },
  { para: 6, gruppe: 'Straftaten gegen Personen', name: 'Schwere Körperverletzung', geld: 6500,
    text: 'Verursacht die Tat besonders gravierende und dauerhafte Folgen, etwa den Verlust wichtiger körperlicher Funktionen, liegt eine schwere Körperverletzung vor.' },
  { para: 7, gruppe: 'Straftaten gegen Personen', name: 'Freiheitsberaubung', geld: 3500,
    text: 'Wer eine Person einsperrt oder ihr auf andere Weise unrechtmäßig die Bewegungsfreiheit nimmt, begeht Freiheitsberaubung.' },
  { para: 8, gruppe: 'Straftaten gegen Personen', name: 'Totschlag', geld: 7500,
    text: 'Wer einen anderen Menschen vorsätzlich tötet, ohne dass die besonderen Mordmerkmale vorliegen, begeht Totschlag.' },
  { para: 9, gruppe: 'Straftaten gegen Personen', name: 'Mord', geld: 8000,
    text: 'Wer einen Menschen unter Vorliegen gesetzlicher Mordmerkmale vorsätzlich tötet, beispielsweise aus Habgier oder heimtückisch, begeht Mord.' },
  // Eigentums- und Vermögensdelikte
  { para: 10, gruppe: 'Eigentums- und Vermögensdelikte', name: 'Diebstahl', geld: 2000,
    text: 'Wer eine fremde bewegliche Sache wegnimmt, um sie sich oder einer anderen Person rechtswidrig zuzueignen, begeht Diebstahl.' },
  { para: 11, gruppe: 'Eigentums- und Vermögensdelikte', name: 'Besonders schwerer Fall des Diebstahls', geld: 4000,
    text: 'Ein Diebstahl kann besonders schwer wiegen, wenn etwa in ein Gebäude eingebrochen oder eine besondere Sicherung überwunden wird.' },
  { para: 12, gruppe: 'Eigentums- und Vermögensdelikte', name: 'Diebstahl mit Waffen / Wohnungseinbruch', geld: 5500,
    text: 'Wer bei einem Diebstahl eine Waffe oder ein gefährliches Werkzeug bei sich führt oder bestimmte geschützte Räume aufbricht, verwirklicht einen qualifizierten Diebstahl.' },
  { para: 13, gruppe: 'Eigentums- und Vermögensdelikte', name: 'Raub', geld: 6000,
    text: 'Wer unter Einsatz von Gewalt gegen eine Person oder Drohung mit gegenwärtiger Gefahr für Leib oder Leben eine fremde Sache wegnimmt, begeht Raub.' },
  { para: 14, gruppe: 'Eigentums- und Vermögensdelikte', name: 'Schwerer Raub', geld: 7500,
    text: 'Ein Raub ist besonders schwer, wenn beispielsweise eine Waffe verwendet wird oder eine Person durch die Tat schwer gefährdet wird.' },
  { para: 15, gruppe: 'Eigentums- und Vermögensdelikte', name: 'Räuberischer Diebstahl', geld: 6500,
    text: 'Wer bei einem Diebstahl auf frischer Tat betroffen wird und Gewalt oder eine qualifizierte Drohung einsetzt, um die Beute zu behalten, begeht räuberischen Diebstahl.' },
  { para: 16, gruppe: 'Eigentums- und Vermögensdelikte', name: 'Betrug', geld: 3500,
    text: 'Wer durch Täuschung einen Irrtum hervorruft und dadurch einen Vermögensschaden verursacht, um sich rechtswidrig zu bereichern, begeht Betrug.' },
  { para: 17, gruppe: 'Eigentums- und Vermögensdelikte', name: 'Sachbeschädigung', geld: 2000,
    text: 'Wer fremde Sachen vorsätzlich beschädigt oder zerstört, begeht Sachbeschädigung. Auch erhebliche Veränderungen des Erscheinungsbilds können erfasst sein.' },
  { para: 18, gruppe: 'Eigentums- und Vermögensdelikte', name: 'Brandstiftung', geld: 7000,
    text: 'Wer bestimmte fremde Gebäude oder andere gesetzlich geschützte Sachen in Brand setzt oder durch Brandlegung zerstört, begeht Brandstiftung.' },
  // Öffentliche Ordnung und Polizei
  { para: 19, gruppe: 'Öffentliche Ordnung und Polizei', name: 'Hausfriedensbruch', geld: 1500,
    text: 'Wer widerrechtlich in geschützte Räume oder befriedetes Besitztum eindringt oder trotz Aufforderung nicht geht, kann Hausfriedensbruch begehen.' },
  { para: 20, gruppe: 'Öffentliche Ordnung und Polizei', name: 'Widerstand gegen Vollstreckungsbeamte', geld: 4000,
    text: 'Wer einem zur Vollstreckung berufenen Amtsträger bei einer rechtmäßigen Diensthandlung mit Gewalt oder Gewaltandrohung Widerstand leistet, macht sich strafbar.' },
  { para: 21, gruppe: 'Öffentliche Ordnung und Polizei', name: 'Tätlicher Angriff auf Vollstreckungsbeamte', geld: 5500,
    text: 'Wer einen Vollstreckungsbeamten bei einer Diensthandlung körperlich angreift, verwirklicht einen eigenständigen Straftatbestand.' },
  { para: 22, gruppe: 'Öffentliche Ordnung und Polizei', name: 'Vortäuschen einer Straftat', geld: 2500,
    text: 'Wer einer Behörde wider besseres Wissen eine rechtswidrige Tat vortäuscht oder sie über Beteiligte täuscht, begeht eine Straftat.' },
  { para: 23, gruppe: 'Öffentliche Ordnung und Polizei', name: 'Falsche Verdächtigung', geld: 3000,
    text: 'Wer einen anderen wider besseres Wissen bei einer zuständigen Stelle einer rechtswidrigen Tat oder Dienstpflichtverletzung verdächtigt, macht sich strafbar.' },
  { para: 24, gruppe: 'Öffentliche Ordnung und Polizei', name: 'Amtsanmaßung', geld: 3500,
    text: 'Wer unbefugt ein öffentliches Amt ausübt oder eine nur kraft öffentlichen Amtes zulässige Handlung vornimmt, begeht Amtsanmaßung.' },
  { para: 25, gruppe: 'Öffentliche Ordnung und Polizei', name: 'Urkundenfälschung', geld: 4000,
    text: 'Wer eine unechte Urkunde herstellt, eine echte verfälscht oder eine solche zur Täuschung gebraucht, begeht Urkundenfälschung.' },
  { para: 26, gruppe: 'Öffentliche Ordnung und Polizei', name: 'Gefährlicher Eingriff in den Straßenverkehr', geld: 6000,
    text: 'Wer die Sicherheit des Straßenverkehrs durch bestimmte gefährliche Eingriffe beeinträchtigt und dadurch Menschen oder bedeutende fremde Sachen konkret gefährdet, begeht eine Straftat.' },
  // Verkehrsdelikte
  { para: 27, gruppe: 'Verkehrsdelikte', name: 'Gefährdung des Straßenverkehrs', geld: 5000,
    text: 'Wer beispielsweise grob verkehrswidrig und rücksichtslos bestimmte schwere Verkehrsverstöße begeht und dadurch Menschen oder bedeutende fremde Sachen konkret gefährdet, macht sich strafbar.' },
  { para: 28, gruppe: 'Verkehrsdelikte', name: 'Trunkenheit im Verkehr', geld: 3500,
    text: 'Wer ein Fahrzeug führt, obwohl er infolge Alkohol oder anderer berauschender Mittel nicht mehr sicher fahren kann, macht sich strafbar.' },
  { para: 29, gruppe: 'Verkehrsdelikte', name: 'Unerlaubtes Entfernen vom Unfallort', geld: 3000,
    text: 'Wer sich als Unfallbeteiligter entfernt, bevor die erforderlichen Feststellungen ermöglicht wurden, kann Fahrerflucht begehen.' },
  { para: 30, gruppe: 'Verkehrsdelikte', name: 'Verbotene Kraftfahrzeugrennen', geld: 6000,
    text: 'Wer ein verbotenes Kraftfahrzeugrennen ausrichtet, daran teilnimmt oder sich als Fahrer mit nicht angepasster Geschwindigkeit rücksichtslos fortbewegt, um eine höchstmögliche Geschwindigkeit zu erreichen, macht sich strafbar.' },
  { para: 31, gruppe: 'Verkehrsdelikte', name: 'Unterlassene Hilfeleistung', geld: 2500,
    text: 'Wer bei Unglücksfällen oder gemeiner Gefahr nicht hilft, obwohl Hilfe erforderlich und zumutbar wäre, kann sich strafbar machen.' },
  // Weitere relevante Straftaten
  { para: 32, gruppe: 'Weitere relevante Straftaten', name: 'Erpressung', geld: 5000,
    text: 'Wer einen Menschen durch Gewalt oder Drohung zu einem Verhalten nötigt und dadurch einen Vermögensnachteil herbeiführt, um sich rechtswidrig zu bereichern, begeht Erpressung.' },
  { para: 33, gruppe: 'Weitere relevante Straftaten', name: 'Räuberische Erpressung', geld: 7000,
    text: 'Wer eine Erpressung mit Gewalt gegen eine Person oder Drohung mit gegenwärtiger Gefahr für Leib oder Leben begeht, wird besonders schwer bestraft.' },
  { para: 34, gruppe: 'Weitere relevante Straftaten', name: 'Hehlerei', geld: 3500,
    text: 'Wer eine durch eine fremde Vermögensstraftat erlangte Sache ankauft, sich verschafft, absetzt oder beim Absatz hilft, um sich oder einen Dritten zu bereichern, begeht Hehlerei.' },
  { para: 35, gruppe: 'Weitere relevante Straftaten', name: 'Vollrausch', geld: 3000,
    text: 'Wer sich vorsätzlich oder fahrlässig berauscht und in diesem Zustand eine rechtswidrige Tat begeht, kann unter den gesetzlichen Voraussetzungen wegen Vollrauschs bestraft werden.' }
];
export const KATALOG = GESETZ.map((g) => ({ ...g, nr: 100 + g.para, para: '§ ' + g.para, haft: !!g.haft }));

export const KATALOG_BY_NR = Object.fromEntries(KATALOG.map((k) => [k.nr, k]));
export const label = (k) => k.para + ' ' + k.name;
