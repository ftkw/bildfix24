/**
 * Wann eine Seite zuletzt inhaltlich geändert wurde – und was sich geändert hat.
 *
 * Bewusst eine zentrale Tabelle statt eines Feldes im Frontmatter jeder Seite:
 * Ein Datum, das man in 35 Dateien einzeln nachziehen muss, wird irgendwann
 * falsch. Hier gibt es genau eine Stelle, und eine Seite ohne Eintrag zeigt
 * schlicht keine Zeile – lieber kein Datum als ein erfundones.
 *
 * Nur eintragen, wenn sich der Inhalt geändert hat. Ein Datum, das bei jedem
 * Deployment mitwandert, ist als Frische-Signal wertlos und für Leser irreführend.
 *
 * `note` wird hinter dem Datum angezeigt und sollte konkret benennen, was anders
 * ist – nicht „Verbesserungen an der Seite“.
 */
export interface PageUpdate {
  /** ISO-Datum, JJJJ-MM-TT */
  date: string;
  note: string;
}

export const updates: Record<string, PageUpdate> = {
  '/': {
    date: '2026-12-11',
    note: 'Wer die Seite betreibt, woher die Messwerte kommen und was sie nicht leistet.'
  },
  '/bildschutz/bilder-vor-diebstahl-schuetzen/': {
    date: '2026-12-11',
    note: 'Was nach einem Diebstahl zu tun ist, und welche Wasserzeichen-Werte tatsächlich wirken.'
  },
  '/kontakt/': {
    date: '2026-12-09',
    note: 'Warum es kein Kontaktformular gibt, und wobei wir nicht helfen können.'
  },
  '/werkzeuge/': {
    date: '2026-12-09',
    note: 'Auswahlhilfe nach Aufgabe statt nach Werkzeugnamen.'
  },
  '/bildschutz/': {
    date: '2026-12-09',
    note: 'Warum Rechtsklick-Sperren und Metadaten nicht schützen, und was stattdessen wirkt.'
  },
  '/bild-auf-1-mb-verkleinern/': {
    date: '2026-12-09',
    note: 'Abschnittsfragen statt Stichworte, plus Erklärung, warum Windows mehr Bytes anzeigt.'
  },
  '/bild-auf-500-kb-verkleinern/': {
    date: '2026-12-09',
    note: 'Der Unterschied zu 1 MB steht jetzt am Anfang – dort entscheidet öfter die Auflösung.'
  },
  '/bild-auf-100-kb-verkleinern/': {
    date: '2026-12-09',
    note: 'Warum das Foto bei 100 KB matschig wird, steht jetzt als Frage und Antwort oben.'
  },
  '/bild-fuer-e-mail-verkleinern/': {
    date: '2026-12-09',
    note: 'Abschnittsfragen, und warum der Anhang zu groß ist, obwohl jedes Foto passt.'
  },
  '/passfoto-zuschneiden/': {
    date: '2026-12-09',
    note: 'Abschnittsfragen, und was ein gutes Passfoto von der Aufnahme her ausmacht.'
  },
  '/kleinanzeigen-bilder-verkleinern/': {
    date: '2026-12-09',
    note: 'Abschnittsfragen, und ob mehr Fotos wirklich mehr Anfragen bringen.'
  },
  '/ueber-uns/': {
    date: '2026-12-09',
    note: 'Wie die Messwerte in den Ratgebern entstehen, und eine korrigierte Angabe.'
  },
  '/bild-konvertieren/png-in-jpg/': {
    date: '2026-12-09',
    note: 'Warum Schrift in JPG unscharf wird, und der Unterschied zwischen Format und Pixelmaß.'
  },
  '/bild-konvertieren/jpg-in-png/': {
    date: '2026-12-07',
    note: 'Gemessene Dateigrößen und die Antwort auf „transparent umwandeln“.'
  },
  '/bild-konvertieren/jpg-in-webp/': {
    date: '2026-12-09',
    note: 'Warum die Qualitätsstufen von JPG und WebP nicht vergleichbar sind.'
  },
  '/bild-konvertieren/webp-in-jpg/': {
    date: '2026-12-09',
    note: 'Verlustfreies und verlustbehaftetes WebP unterscheiden, Animationen.'
  },
  '/bild-konvertieren/webp-in-png/': {
    date: '2026-12-09',
    note: 'Was PNG nicht reparieren kann, und welche Metadaten verloren gehen.'
  }
};

const MONTHS = [
  'Januar',
  'Februar',
  'März',
  'April',
  'Mai',
  'Juni',
  'Juli',
  'August',
  'September',
  'Oktober',
  'November',
  'Dezember'
];

export function formatUpdateDate(iso: string): string {
  const [year, month, day] = iso.split('-').map(Number);
  return `${day}. ${MONTHS[month - 1]} ${year}`;
}
