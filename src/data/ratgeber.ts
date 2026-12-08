/**
 * Die Ratgeber-Seiten als Liste – eine Quelle für die Übersicht und alles,
 * was sonst auf sie verlinken soll.
 *
 * Aufnahmekriterium: Der Text muss eine Frage beantworten, die ein Werkzeug
 * allein nicht beantwortet. Eine Seite, die nur erklärt, wo man klickt, gehört
 * nicht hierher – dafür gibt es die Werkzeugseiten selbst.
 */
export interface Ratgeber {
  href: string;
  title: string;
  /** Kurzfassung für Karten, ein Satz. */
  desc: string;
  /** Themenfeld, wird als Etikett angezeigt. */
  topic: 'Formate' | 'Größe' | 'Druck' | 'Datenschutz' | 'Plattformen';
}

export const ratgeber: Ratgeber[] = [
  {
    href: '/ratgeber/bildformate-im-vergleich/',
    title: 'Bildformate im Vergleich',
    desc:
      'JPG, PNG, WebP, HEIC und AVIF gegenübergestellt – mit gemessenen Dateigrößen statt Herstellerangaben.',
    topic: 'Formate'
  },
  {
    href: '/ratgeber/bild-komprimieren-ohne-qualitaetsverlust/',
    title: 'Komprimieren ohne Qualitätsverlust',
    desc: 'Warum das bei JPG mathematisch nicht geht und welche drei Wege trotzdem zum unveränderten Ergebnis führen.',
    topic: 'Formate'
  },
  {
    href: '/ratgeber/bilddateigroesse-berechnen/',
    title: 'Wie eine Dateigröße entsteht',
    desc: 'Warum zwei Bilder mit gleichen Maßen zehnmal unterschiedlich groß sein können – und wie man die Größe vorher schätzt.',
    topic: 'Größe'
  },
  {
    href: '/ratgeber/dpi-und-pixel/',
    title: 'DPI und Pixel',
    desc: 'Was DPI wirklich aussagt, warum sie die Bildqualität nicht verbessern kann und welche Pixelzahl für welchen Druck reicht.',
    topic: 'Druck'
  },
  {
    href: '/ratgeber/bild-scharf-verkleinern/',
    title: 'Bilder scharf verkleinern',
    desc: 'Warum Verkleinern matschig wirkt, welchen Anteil die Interpolation hat und wie man Schärfe zurückholt.',
    topic: 'Größe'
  },
  {
    href: '/ratgeber/exif-metadaten-entfernen/',
    title: 'EXIF-Metadaten entfernen',
    desc: 'Was in einem Foto mitgespeichert wird, welche Angaben riskant sind und wo sie beim Teilen tatsächlich verschwinden.',
    topic: 'Datenschutz'
  },
  {
    href: '/ratgeber/heic-oder-jpg/',
    title: 'HEIC oder JPG',
    desc: 'Warum das iPhone anders speichert als die meisten anderen Geräte und wann sich das Umstellen lohnt.',
    topic: 'Formate'
  },
  {
    href: '/ratgeber/instagram-bildgroessen/',
    title: 'Instagram-Bildgrößen',
    desc: 'Die Maße für Beitrag, Hochformat, Story und Reel – und warum Instagram ohnehin neu komprimiert.',
    topic: 'Plattformen'
  }
];
