import {
  $,
  attachDownload,
  baseName,
  bindDrop,
  canvasOf,
  context2d,
  extFor,
  formatBytes,
  hideNotice,
  loadImage,
  must,
  revealNode,
  revokeDownload,
  showNotice,
  toBlob,
  type LoadedImage
} from './common';
import { createProgress, withProgress } from '../ui/progress';

const zone = must<HTMLElement>('#compress-zone');
const input = must<HTMLInputElement>('#compress-input');
const workspace = must<HTMLElement>('#compress-workspace');
const img = must<HTMLImageElement>('#compress-img');
const qualityInput = must<HTMLInputElement>('#compress-quality');
const qualityValue = must<HTMLElement>('#compress-quality-value');
const formatBar = must<HTMLElement>('#compress-format');
const applyBtn = must<HTMLButtonElement>('#compress-apply');
const resetBtn = must<HTMLButtonElement>('#compress-reset');
const downloadLink = $<HTMLAnchorElement>('#compress-download');
const actionRow = must<HTMLElement>('#compress-actions');
const stats = $('#compress-stats');
const notice = $('#compress-notice');
const qualityRow = $('#compress-quality-row');
/**
 * Zielgröße ist optional. Nur Seiten, die das Feld `#compress-target` einbinden
 * (die KB-/MB-Anleitungen), bekommen den Modus „automatisch unter die Grenze“.
 * Ohne das Feld verhält sich alles exakt wie vorher.
 */
const targetInput = $<HTMLInputElement>('#compress-target');
const targetUnitBar = $('#compress-target-unit');
const targetHint = $('#compress-target-hint');
let targetUnit = 1024;
// Die Vorauswahl steht im HTML (MB). Ohne dieses Auslesen würde die erste
// Eingabe gegen die falsche Einheit gerechnet – 1 MB wäre dann 1 KB.
if (targetUnitBar) {
  const active = targetUnitBar.querySelector<HTMLButtonElement>('button[aria-pressed="true"]');
  if (active?.dataset.unit) targetUnit = Number(active.dataset.unit) || 1024;
}

const progress = createProgress(actionRow, {
  label: 'Bild wird komprimiert …',
  doneLabel: 'Fertig'
});

let image: LoadedImage | null = null;
let format = 'image/jpeg';
let quality = 0.8;
let timer = 0;
let busy = false;
/**
 * Bei großen Dateien dauert die Vorschau nach dem Laden ein bis zwei Sekunden.
 * Ein Klick auf „Komprimieren“ in diesem Fenster darf nicht verpuffen – er wird
 * gemerkt und ausgeführt, sobald die laufende Berechnung fertig ist.
 */
let queued = false;

async function encodeScaled(scale: number, q: number): Promise<Blob> {
  if (!image) throw new Error('Kein Bild geladen.');
  const width = Math.max(1, Math.round(image.width * scale));
  const height = Math.max(1, Math.round(image.height * scale));
  const canvas = canvasOf(width, height);
  const ctx = context2d(canvas);
  if (format === 'image/jpeg') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
  }
  ctx.drawImage(image.bitmap, 0, 0, width, height);
  return toBlob(canvas, format, format === 'image/png' ? undefined : q);
}

async function encode(): Promise<Blob> {
  return encodeScaled(1, quality);
}

/** Zielgröße in Bytes – oder null, wenn keine sinnvolle Zahl eingetragen ist. */
function targetBytes(): number | null {
  if (!targetInput) return null;
  const value = Number(targetInput.value);
  if (!Number.isFinite(value) || value <= 0) return null;
  return Math.round(value * targetUnit);
}

const MIN_QUALITY = 0.28;
const MIN_SCALE = 0.12;

interface FitResult {
  blob: Blob;
  quality: number;
  scale: number;
  /** Die Ausgangsdatei lag schon unter der Grenze und wurde nicht neu gerechnet. */
  untouched: boolean;
}

/**
 * Sucht die größtmögliche Qualität, die noch unter `limit` bleibt.
 *
 * Reihenfolge ist bewusst: erst Qualität senken, erst wenn selbst die Untergrenze
 * nicht reicht, die Pixelzahl reduzieren. Ein Bild mit 1000 Pixeln und 60 Prozent
 * sieht besser aus als eines mit 4000 Pixeln und 15 Prozent – bei gleicher Dateigröße.
 */
async function fitToTarget(limit: number): Promise<FitResult> {
  if (!image) throw new Error('Kein Bild geladen.');
  const lossy = format !== 'image/png';

  if (image.bytes <= limit) {
    return { blob: await encode(), quality, scale: 1, untouched: true };
  }

  if (lossy) {
    const top = await encodeScaled(1, 0.95);
    if (top.size <= limit) return { blob: top, quality: 0.95, scale: 1, untouched: false };
  }

  let scale = 1;
  for (let round = 0; round < 5; round += 1) {
    if (lossy) {
      const floor = await encodeScaled(scale, MIN_QUALITY);
      if (floor.size <= limit) {
        let low = MIN_QUALITY;
        let high = 0.95;
        let best = floor;
        let bestQuality = MIN_QUALITY;
        for (let i = 0; i < 6; i += 1) {
          const mid = (low + high) / 2;
          const blob = await encodeScaled(scale, mid);
          if (blob.size <= limit) {
            best = blob;
            bestQuality = mid;
            low = mid;
          } else {
            high = mid;
          }
        }
        return { blob: best, quality: bestQuality, scale, untouched: false };
      }
      if (scale <= MIN_SCALE) {
        return { blob: floor, quality: MIN_QUALITY, scale, untouched: false };
      }
      const ratio = Math.sqrt(limit / floor.size) * 0.97;
      if (!Number.isFinite(ratio) || ratio >= 0.98) {
        return { blob: floor, quality: MIN_QUALITY, scale, untouched: false };
      }
      scale = Math.max(MIN_SCALE, scale * ratio);
      continue;
    }

    // PNG ist verlustfrei: dort hilft nur weniger Fläche.
    const blob = await encodeScaled(scale, quality);
    if (blob.size <= limit || scale <= MIN_SCALE) {
      return { blob, quality, scale, untouched: false };
    }
    const ratio = Math.sqrt(limit / blob.size) * 0.97;
    if (!Number.isFinite(ratio) || ratio >= 0.98) {
      return { blob, quality, scale, untouched: false };
    }
    scale = Math.max(MIN_SCALE, scale * ratio);
  }

  return { blob: await encodeScaled(scale, MIN_QUALITY), quality: MIN_QUALITY, scale, untouched: false };
}

function describeFit(fit: FitResult, limit: number): string {
  const size = formatBytes(fit.blob.size);
  if (fit.untouched) {
    return `Die Datei ist mit ${size} bereits kleiner als die Zielgröße ${formatBytes(limit)} – sie wurde nicht neu gerechnet.`;
  }
  if (fit.blob.size > limit) {
    return `Die Zielgröße ${formatBytes(limit)} war nicht erreichbar – kleinster Wert: ${size}. Nimm ein kleineres Ausgangsbild oder eine geringere Auflösung.`;
  }
  const parts = [`Ergebnis: ${size}`];
  if (format !== 'image/png') parts.push(`Qualität ${Math.round(fit.quality * 100)} %`);
  if (image && fit.scale < 0.995) {
    const w = Math.round(image.width * fit.scale);
    const h = Math.round(image.height * fit.scale);
    parts.push(`Auflösung auf ${w} × ${h} Pixel verkleinert`);
  }
  return `${parts.join(' · ')}. Du kannst das Bild jetzt herunterladen.`;
}

function syncTargetHint(): void {
  if (!targetHint) return;
  const limit = targetBytes();
  targetHint.textContent = limit
    ? `Das Werkzeug senkt Qualität und – falls nötig – die Auflösung so weit, dass die Datei unter ${formatBytes(limit)} bleibt.`
    : 'Ohne Eintrag arbeitet das Werkzeug mit der Qualitätsstufe oben.';
}

function updateStats(blob: Blob): void {
  if (!image || !stats) return;
  // Negative Werte bedeuten: die Datei ist größer geworden (z. B. WebP -> PNG).
  const saved = image.bytes - blob.size;
  const percent = image.bytes > 0 ? Math.round((Math.abs(saved) / image.bytes) * 100) : 0;
  const label = saved >= 0 ? 'Ersparnis' : 'Größer';
  const value = saved === 0 ? '0 %' : `${saved > 0 ? '' : '+'}${percent} %`;
  stats.hidden = false;
  stats.innerHTML = `
    <div class="stat"><span class="stat__label">Original</span><span class="stat__value">${formatBytes(image.bytes)}</span></div>
    <div class="stat"><span class="stat__label">Komprimiert</span><span class="stat__value">${formatBytes(blob.size)}</span></div>
    <div class="stat ${saved > 0 ? 'stat--good' : ''}">
      <span class="stat__label">${label}</span>
      <span class="stat__value">${value}</span>
    </div>
  `;
}

async function render(_download = false): Promise<void> {
  if (!image || busy) return;
  busy = true;
  try {
    const blob = await encode();
    updateStats(blob);
  } catch (error) {
    showNotice(notice, (error as Error).message, 'error');
  } finally {
    busy = false;
    drain();
  }
}

/** Holt einen gemerkten Klick nach, sobald nichts mehr läuft. */
function drain(): void {
  if (!queued || busy) return;
  queued = false;
  void process();
}

/** Dateinamenszusatz, damit mehrere Zielgrößen nebeneinander liegen können. */
function targetSuffix(limit: number): string {
  if (targetUnit === 1048576) {
    const value = Number(targetInput?.value ?? 0);
    return `-${String(value).replace('.', '-')}mb`;
  }
  return `-${Math.round(limit / 1024)}kb`;
}

/** Erzeugt das Ergebnis, ohne es automatisch zu speichern. */
async function process(): Promise<void> {
  if (!image) return;
  if (busy) {
    queued = true;
    return;
  }
  busy = true;
  applyBtn.disabled = true;
  const limit = targetBytes();
  try {
    if (limit) {
      const fit = await withProgress(progress, () => fitToTarget(limit), { minDuration: 720 });
      updateStats(fit.blob);
      attachDownload(downloadLink, fit.blob, `${baseName(image.name)}${targetSuffix(limit)}.${extFor(format)}`);
      showNotice(notice, describeFit(fit, limit), fit.blob.size <= limit ? 'ok' : 'error');
    } else {
      const blob = await withProgress(progress, () => encode(), { minDuration: 720 });
      updateStats(blob);
      attachDownload(downloadLink, blob, `${baseName(image.name)}-komprimiert.${extFor(format)}`);
      showNotice(
        notice,
        `Ergebnis bereit – ${formatBytes(blob.size)} (${extFor(format).toUpperCase()}). Du kannst das Bild jetzt herunterladen.`,
        'ok'
      );
    }
  } catch (error) {
    showNotice(notice, (error as Error).message, 'error');
  } finally {
    busy = false;
    applyBtn.disabled = false;
    drain();
  }
}

/** Einstellungen geändert: altes Ergebnis ist nicht mehr gültig. */
function invalidate(): void {
  revokeDownload(downloadLink);
}

function syncQualityRow(): void {
  const isPng = format === 'image/png';
  qualityInput.disabled = isPng;
  qualityRow?.classList.toggle('hidden', isPng);
  qualityValue.textContent = `${Math.round(quality * 100)} %`;
}

function syncFormatButtons(): void {
  formatBar.querySelectorAll<HTMLButtonElement>('button').forEach(button => {
    button.setAttribute('aria-pressed', button.dataset.format === format ? 'true' : 'false');
  });
}

async function onFile(file: File): Promise<void> {
  try {
    hideNotice(notice);
    invalidate();
    const loaded = await loadImage(file);
    image = loaded;
    img.src = loaded.url;
    zone.hidden = true;
    workspace.hidden = false;
    if (stats) stats.hidden = true;
    syncQualityRow();
    syncFormatButtons();
    await render(false);
  } catch (error) {
    showNotice(notice, (error as Error).message, 'error');
  }
}

bindDrop(zone, input, file => {
  void onFile(file);
});

qualityInput.addEventListener('input', () => {
  quality = Number(qualityInput.value) / 100;
  qualityValue.textContent = `${Math.round(quality * 100)} %`;
  invalidate();
  window.clearTimeout(timer);
  timer = window.setTimeout(() => void render(false), 260);
});

formatBar.addEventListener('click', event => {
  const button = (event.target as HTMLElement).closest<HTMLButtonElement>('button');
  if (!button?.dataset.format) return;
  format = button.dataset.format;
  syncFormatButtons();
  syncQualityRow();
  invalidate();
  void render(false);
});

applyBtn.addEventListener('click', () => {
  void process();
});

targetInput?.addEventListener('input', () => {
  syncTargetHint();
  invalidate();
});

targetUnitBar?.addEventListener('click', event => {
  const button = (event.target as HTMLElement).closest<HTMLButtonElement>('button');
  if (!button?.dataset.unit) return;
  targetUnit = Number(button.dataset.unit);
  targetUnitBar.querySelectorAll<HTMLButtonElement>('button').forEach(item => {
    item.setAttribute('aria-pressed', item.dataset.unit === button.dataset.unit ? 'true' : 'false');
  });
  syncTargetHint();
  invalidate();
});

resetBtn.addEventListener('click', () => {
  image = null;
  img.removeAttribute('src');
  workspace.hidden = true;
  zone.hidden = false;
  if (stats) stats.hidden = true;
  invalidate();
  progress.reset();
  hideNotice(notice);
  revealNode(zone);
});

syncQualityRow();
syncFormatButtons();
syncTargetHint();
