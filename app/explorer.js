import { explorerFrames } from './assets/explorer-frames.js';

// Key the plain atlas backdrop while decoding it for the game. The original
// generated artwork stays untouched, and all non-coat colours stay neutral.
export function prepareExplorerAtlas(image) {
  const canvas = document.createElement('canvas');
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  context.drawImage(image, 0, 0);
  const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
  const p = pixels.data;
  for (let i = 0; i < p.length; i += 4) {
    const r = p[i], g = p[i + 1], b = p[i + 2];
    const chroma = Math.max(r, g, b) - Math.min(r, g, b);
    const value = Math.max(r, g, b);
    const alpha = chroma > 18 || value < 205 ? 1 : Math.max(0, Math.min(1, (228 - value) / 23));
    p[i + 3] = Math.round(alpha * 255);
    if (!(r - g > 43 && r - b > 55)) {
      const grey = Math.round(r * 0.2126 + g * 0.7152 + b * 0.0722);
      p[i] = p[i + 1] = p[i + 2] = grey;
    }
  }
  context.putImageData(pixels, 0, 0);
  return canvas;
}

export function explorer(d, actor, { quiet = false, scale = 1.12 } = {}) {
  const image = d.images?.explorer;
  if (!image) return;
  const walking = !quiet && actor.stride > 0.15;
  const pose = walking ? [1, 0, 2, 0][Math.floor(actor.distance / 15.5) % 4] : 0;
  const frame = (explorerFrames[actor.dir] || explorerFrames.down)[pose];
  const ratio = 48 * scale / frame.h;
  const c = d.c;
  c.save();
  c.translate(actor.x, actor.y);
  c.globalAlpha = 0.1;
  c.beginPath();
  c.ellipse(0, 0.7, 6.3 * scale, 1.35 * scale, 0, 0, Math.PI * 2);
  c.fillStyle = '#252525';
  c.fill();
  c.globalAlpha = 1;
  c.imageSmoothingEnabled = true;
  c.imageSmoothingQuality = 'high';
  c.drawImage(image, frame.x, frame.y, frame.w, frame.h,
    (frame.x - frame.anchorX) * ratio, -frame.h * ratio,
    frame.w * ratio, frame.h * ratio);
  c.restore();
}
