export type ToolKey =
  | 'crop'
  | 'compress'
  | 'resize'
  | 'convert'
  | 'watermark'
  | 'pdf'
  | 'merge'
  | 'grayscale'
  | 'heic';

export interface Tool {
  key: ToolKey;
  href: string;
  name: string;
  short: string;
  icon: 'crop' | 'compress' | 'resize' | 'convert' | 'watermark' | 'pdf' | 'merge' | 'grayscale' | 'heic';
  keywords: string;
}

/**
 * Eine Quelle der Wahrheit für Marke und Host.
 *
 * `name`  = reine Wortmarke, so wie sie im Logo, im Fließtext und im <title> steht.
 * `url`   = die aktuell tatsächlich ausgelieferte Basis (canonical, og:url, sitemap).
 * `domain`= erst setzen, wenn die Domain wirklich auf den Host zeigt. Dann erscheint
 *           sie automatisch als gedämpfte Endung im Logo, und ein Domainwechsel
 *           bleibt eine Einzeiler-Änderung statt einer Suche-Ersetzen-Aktion.
 *
 * Der Host kommt aus PUBLIC_SITE_URL (siehe astro.config.mjs), damit Code und
 * Deployment-Adresse nicht auseinanderlaufen können.
 */
export const SITE = {
  name: 'bildfix24',
  domain: 'bildfix24.de' as string | null,
  url: import.meta.env.PUBLIC_SITE_URL ?? 'https://bildfix24.pages.dev',
  email: 'hallo@bildfix24.de',
  tagline: 'Bildwerkzeuge direkt im Browser',
  description:
    'Kostenlose Bildwerkzeuge für Deutschland: Bilder zuschneiden, komprimieren, Größe ändern, konvertieren, Wasserzeichen hinzufügen, als PDF speichern, zu einem Bild zusammenfügen oder in Graustufen umrechnen. Ohne Upload, ohne Anmeldung.'
} as const;

export const tools: Tool[] = [
  {
    key: 'crop',
    href: '/bild-zuschneiden/',
    name: 'Bild zuschneiden',
    short: 'Zuschneiden mit frei wählbarem Seitenverhältnis – direkt im Browser.',
    icon: 'crop',
    keywords: 'bild zuschneiden, foto zuschneiden, bild online zuschneiden'
  },
  {
    key: 'compress',
    href: '/bild-komprimieren/',
    name: 'Bild komprimieren',
    short: 'Dateigröße deutlich reduzieren, Qualität sichtbar vergleichen.',
    icon: 'compress',
    keywords: 'bild komprimieren, foto komprimieren, bild online komprimieren'
  },
  {
    key: 'resize',
    href: '/bildgroesse-aendern/',
    name: 'Bildgröße ändern',
    short: 'Breite und Höhe exakt anpassen – in Pixel, Zentimeter oder Zoll, Seitenverhältnis optional sperren.',
    icon: 'resize',
    keywords: 'bildgröße ändern, bild verkleinern, bild vergrößern, bildgröße cm, druckgröße'
  },
  {
    key: 'convert',
    href: '/bild-konvertieren/',
    name: 'Bild konvertieren',
    short: 'JPG, PNG und WebP ineinander umwandeln – verlustfrei oder komprimiert.',
    icon: 'convert',
    keywords: 'bild konvertieren, jpg in png, png in jpg'
  },
  {
    key: 'heic',
    href: '/heic-in-jpg/',
    name: 'HEIC in JPG umwandeln',
    short: 'iPhone-Fotos im HEIC-Format als JPG speichern – mehrere Dateien auf einmal, gebündelt als ZIP.',
    icon: 'heic',
    keywords: 'heic in jpg, heic umwandeln, heif in jpg, iphone fotos jpg'
  },
  {
    key: 'watermark',
    href: '/wasserzeichen-hinzufuegen/',
    name: 'Wasserzeichen hinzufügen',
    short: 'Text oder Logo als Wasserzeichen setzen – auch als Kachelmuster.',
    icon: 'watermark',
    keywords: 'wasserzeichen bild, wasserzeichen hinzufügen, bild schützen'
  },
  {
    key: 'pdf',
    href: '/bild-in-pdf/',
    name: 'Bild in PDF umwandeln',
    short: 'Mehrere Bilder als seitenfüllendes PDF speichern – ein Dokument, ein Download.',
    icon: 'pdf',
    keywords: 'bild in pdf umwandeln, jpg in pdf, fotos als pdf'
  },
  {
    key: 'merge',
    href: '/bilder-zusammenfuegen/',
    name: 'Bilder zusammenfügen',
    short: 'Mehrere Bilder nebeneinander oder untereinander zu einem Bild verbinden.',
    icon: 'merge',
    keywords: 'bilder zusammenfügen, bilder nebeneinander, fotos zusammenfügen'
  },
  {
    key: 'grayscale',
    href: '/bild-in-graustufen/',
    name: 'Bild in Graustufen',
    short: 'Farbe in 256 Graustufen umrechnen – mit Tonwertspreizung für flaue Scans.',
    icon: 'grayscale',
    keywords: 'bild in graustufen umwandeln, schwarzweiß bild, graustufen foto'
  }
];

export const guides = [
  {
    href: '/bildschutz/bilder-vor-diebstahl-schuetzen/',
    title: 'Bilder vor Diebstahl schützen',
    desc: 'Warum Bilder kopiert werden, welche Schutzmaßnahmen wirklich helfen und welche ein Mythos sind.'
  },
  {
    href: '/bildschutz/urheberrecht-bild/',
    title: 'Urheberrecht bei Bildern',
    desc: 'Die wichtigsten Grundlagen zum deutschen Urheberrecht – verständlich für Creator und Unternehmen.'
  }
];

export function getTool(key: ToolKey): Tool {
  const tool = tools.find(item => item.key === key);
  if (!tool) throw new Error(`Unbekanntes Werkzeug: ${key}`);
  return tool;
}
