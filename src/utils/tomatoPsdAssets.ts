import { encodePsd, type PsdLayerInput } from './psdEncoder';

export interface PsdLayerGuide {
  name: string;
  role: string;
  aeTip: string;
}

export interface PsdKitSpec {
  id: 'basic' | 'advanced';
  filename: string;
  title: string;
  resolution: string;
  lessonLabel: string;
  summary: string;
  importSetting: string;
  layers: PsdLayerGuide[];
}

export const PSD_KITS: PsdKitSpec[] = [
  {
    id: 'basic',
    filename: 'Lesson_01_Bouncing_Tocatto.psd',
    title: 'Lesson 01 — Bouncing Tocatto Starter',
    resolution: '960 × 540 px · 11 Layers',
    lessonLabel: 'Position · Scale · Rotation · Opacity',
    summary:
      'Hand-drawn Mario-style stage with separated red tomato base body, white cat head, open eyes, off/blink eyes (hidden), closed "w" mouth, leafy stem, shadow, and grass floor.',
    importSetting: 'Import As: Composition - Retain Layer Sizes',
    layers: [
      {
        name: 'Tocatto_Stem',
        role: 'Hand-drawn leafy green stem',
        aeTip: 'Parent to Tocatto_Body_Red for subtle Rotation (R) follow-through.',
      },
      {
        name: 'Tocatto_Eyes_Off',
        role: 'Off / closed blink kitty eyes (hidden by default)',
        aeTip: 'Toggle visibility (eye icon) with Tocatto_Eyes_Open to animate quick blinks.',
      },
      {
        name: 'Tocatto_Eyes_Open',
        role: 'Open shiny kitty eyes',
        aeTip: 'Parent to Tocatto_Cat_Head so the eyes ride with head motion.',
      },
      {
        name: 'Tocatto_Mouth_Closed',
        role: 'Closed kitty "w" smile mouth',
        aeTip: 'Parent to Tocatto_Cat_Head.',
      },
      {
        name: 'Tocatto_Cat_Head',
        role: 'White cat head, rosy cheeks & whiskers',
        aeTip: 'Parent to Tocatto_Body_Red for independent head tilt & squash.',
      },
      {
        name: 'Tocatto_Body_Red',
        role: 'Red tomato base shape, paws & feet',
        aeTip: 'Place Anchor Point (Y) at the bottom feet for Squash & Stretch.',
      },
      {
        name: 'Shadow_Ground',
        role: 'Soft painted ground shadow',
        aeTip: 'Animate Scale (S) and Opacity (T) opposite to the jump height.',
      },
      {
        name: 'Ground_Block',
        role: 'Hand-drawn grass & brick floor',
        aeTip: 'Keep locked while you animate Tocatto bouncing on top.',
      },
      {
        name: 'Cloud_Right',
        role: 'Hand-drawn right cloud',
        aeTip: 'Optional slow Position (P) drift across the sky.',
      },
      {
        name: 'Cloud_Left',
        role: 'Hand-drawn left cloud',
        aeTip: 'Optional slow Position (P) drift across the sky.',
      },
      {
        name: 'Sky_BG',
        role: 'Warm golden-hour pastel sky',
        aeTip: 'Lock this layer in the Timeline so you never drag it by mistake.',
      },
    ],
  },
  {
    id: 'advanced',
    filename: 'Lesson_02_Tocatto_25D_Rig.psd',
    title: 'Lesson 02 — Train Push-In 2.5D & Rig',
    resolution: '1280 × 720 px · 14 Layers',
    lessonLabel: 'Train Interior → Window Push-In · Depth of Field · Pick Whip Rig',
    summary:
      'Japanese train interior pushing out through the window to Tocatto (separated red tomato body base, white cat head, open eyes, off eyes, closed mouth & stem) riding a cloud across mountain layers.',
    importSetting: 'Import As: Composition - Retain Layer Sizes',
    layers: [
      {
        name: 'FG_Train_Seats_Straps',
        role: 'Closest hand-drawn train seats & straps (Z = -380)',
        aeTip: 'Place closest (-380 Z) with Camera Lens Blur so seats sweep past during push-in.',
      },
      {
        name: 'FG_Train_Window',
        role: 'Hand-drawn train cabin wall & window frame (Z = -240)',
        aeTip: 'Push Camera_Null forward (+Z) right through this window frame into the sky.',
      },
      {
        name: 'Tocatto_Stem',
        role: 'Rigged leafy cap & stem',
        aeTip: 'Anchor at bottom base, Parent to Tocatto_Body_Red, keyframe Rotation (R) lag.',
      },
      {
        name: 'Tocatto_Eyes_Off',
        role: 'Off / closed blink kitty eyes (hidden by default)',
        aeTip: 'Parent to Tocatto_Cat_Head and toggle opacity/visibility for blink frames.',
      },
      {
        name: 'Tocatto_Eyes_Open',
        role: 'Open shiny kitty eyes',
        aeTip: 'Parent to Tocatto_Cat_Head so open eyes ride along with head tilt.',
      },
      {
        name: 'Tocatto_Mouth_Closed',
        role: 'Closed kitty "w" smile mouth',
        aeTip: 'Parent to Tocatto_Cat_Head.',
      },
      {
        name: 'Tocatto_Cat_Head',
        role: 'White cat head, cheeks & whiskers (Z = 0)',
        aeTip: 'Parent to Tocatto_Body_Red for expressive head tilt during flight.',
      },
      {
        name: 'Tocatto_Body_Red',
        role: 'Red tomato base body master layer (Z = 0)',
        aeTip: 'Keep Camera Focus Distance locked at Z = 0 so Tocatto stays razor sharp.',
      },
      {
        name: 'Hero_Cloud',
        role: 'Hand-drawn riding cloud (Z = 0)',
        aeTip: 'Enable 3D Cube switch at Z = 0 as Tocatto’s floating stage.',
      },
      {
        name: 'FG_Mountains',
        role: 'Hand-drawn foreground ridge & poles (Z = -140)',
        aeTip: 'Pull closer (-Z) so foreground peaks & rail posts sweep past quickly.',
      },
      {
        name: 'FG_Mist',
        role: 'Drifting foreground valley mist (Z = -80)',
        aeTip: 'Animate slow Position X drift + lower Opacity (T) for atmospheric depth.',
      },
      {
        name: 'Mid_Mountains',
        role: 'Hand-drawn midground teal ridge (Z = +360)',
        aeTip: 'Push back to Z = +360 with mild Camera DOF blur.',
      },
      {
        name: 'Far_Mountains',
        role: 'Hand-drawn distant alpine peaks (Z = +920)',
        aeTip: 'Push far back (+920 Z) so distant peaks drift slowly and blur softly.',
      },
      {
        name: 'Far_Sky_BG',
        role: 'Warm sunlit sky backdrop (Z = +1400)',
        aeTip: 'Keep scaled large at back so edges never show during Push-In Zoom.',
      },
    ],
  },
];

// ============================================================================
// Exact Tomato-Cat Sprite Loader (Clean Edge-Only White Backdrop Cutout)
// Embeds /assets/aistudio/tomato_cat___didd_10edddb7.png across every lesson
// ============================================================================

const TOMATO_CAT_IMG_URL = '/assets/aistudio/tomato_cat___didd_10edddb7.png';

interface CachedTomatoSprite {
  canvas: HTMLCanvasElement;
  w: number;
  h: number;
}

let spriteLoadState: 'idle' | 'loading' | 'ready' | 'failed' = 'idle';
let cachedSprite: CachedTomatoSprite | null = null;
let cachedSpriteDataUrl: string | null = null;
const readyListeners = new Set<() => void>();

function notifySpriteReady(): void {
  readyListeners.forEach((cb) => {
    try {
      cb();
    } catch {
      // ignore listener errors
    }
  });
}

function buildCutoutTomatoSprite(img: HTMLImageElement): CachedTomatoSprite | null {
  if (typeof document === 'undefined' || !img.naturalWidth || !img.naturalHeight) {
    return null;
  }

  const w = img.naturalWidth;
  const h = img.naturalHeight;
  const rawCanvas = document.createElement('canvas');
  rawCanvas.width = w;
  rawCanvas.height = h;
  const rawCtx = rawCanvas.getContext('2d');
  if (!rawCtx) return null;

  rawCtx.drawImage(img, 0, 0);
  const imgData = rawCtx.getImageData(0, 0, w, h);
  const data = imgData.data;
  const total = w * h;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const isBgWhite = (idx4: number) => {
    const r = data[idx4];
    const g = data[idx4 + 1];
    const b = data[idx4 + 2];
    const minC = Math.min(r, g, b);
    const maxC = Math.max(r, g, b);
    return minC >= 232 && maxC - minC <= 24;
  };

  const pushSeed = (x: number, y: number) => {
    const p = y * w + x;
    if (!visited[p] && isBgWhite(p * 4)) {
      visited[p] = 1;
      queue[tail++] = p;
    }
  };

  for (let x = 0; x < w; x++) {
    pushSeed(x, 0);
    pushSeed(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    pushSeed(0, y);
    pushSeed(w - 1, y);
  }

  while (head < tail) {
    const p = queue[head++];
    const idx4 = p * 4;
    data[idx4 + 3] = 0;

    const px = p % w;
    const py = (p - px) / w;

    if (px > 0) {
      const np = p - 1;
      if (!visited[np] && isBgWhite(np * 4)) {
        visited[np] = 1;
        queue[tail++] = np;
      }
    }
    if (px < w - 1) {
      const np = p + 1;
      if (!visited[np] && isBgWhite(np * 4)) {
        visited[np] = 1;
        queue[tail++] = np;
      }
    }
    if (py > 0) {
      const np = p - w;
      if (!visited[np] && isBgWhite(np * 4)) {
        visited[np] = 1;
        queue[tail++] = np;
      }
    }
    if (py < h - 1) {
      const np = p + w;
      if (!visited[np] && isBgWhite(np * 4)) {
        visited[np] = 1;
        queue[tail++] = np;
      }
    }
  }

  // Softly feather immediate 1px outer border pixels so no jagged white halo remains
  for (let p = 0; p < total; p++) {
    if (visited[p]) continue;
    const idx4 = p * 4;
    const px = p % w;
    const py = (p - px) / w;
    const touchesCleared =
      (px > 0 && visited[p - 1]) ||
      (px < w - 1 && visited[p + 1]) ||
      (py > 0 && visited[p - w]) ||
      (py < h - 1 && visited[p + w]);
    if (touchesCleared) {
      const lum = (data[idx4] + data[idx4 + 1] + data[idx4 + 2]) / 3;
      if (lum > 195) {
        data[idx4 + 3] = Math.round(Math.max(0, 255 - (lum - 195) * 4.5));
      }
    }
  }

  rawCtx.putImageData(imgData, 0, 0);

  // Tight-crop bounding box so placement & feet alignment are exact
  let minX = w;
  let maxX = 0;
  let minY = h;
  let maxY = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] > 20) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX <= minX || maxY <= minY) return null;
  const cw = maxX - minX + 1;
  const ch = maxY - minY + 1;
  const cropped = document.createElement('canvas');
  cropped.width = cw;
  cropped.height = ch;
  const cCtx = cropped.getContext('2d');
  if (!cCtx) return null;

  cCtx.drawImage(rawCanvas, minX, minY, cw, ch, 0, 0, cw, ch);
  try {
    cachedSpriteDataUrl = cropped.toDataURL('image/png');
  } catch {
    cachedSpriteDataUrl = TOMATO_CAT_IMG_URL;
  }

  return { canvas: cropped, w: cw, h: ch };
}

function ensureSpriteLoading(): void {
  if (typeof window === 'undefined' || typeof Image === 'undefined') return;
  if (spriteLoadState !== 'idle') return;
  spriteLoadState = 'loading';

  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    const built = buildCutoutTomatoSprite(img);
    if (built) {
      cachedSprite = built;
      spriteLoadState = 'ready';
      notifySpriteReady();
    } else {
      spriteLoadState = 'failed';
    }
  };
  img.onerror = () => {
    spriteLoadState = 'failed';
  };
  img.src = TOMATO_CAT_IMG_URL;
}

export function onExactTomatoCatReady(cb: () => void): () => void {
  ensureSpriteLoading();
  if (cachedSprite) {
    cb();
  }
  readyListeners.add(cb);
  return () => {
    readyListeners.delete(cb);
  };
}

export function getExactTomatoCatDataUrl(): string | null {
  ensureSpriteLoading();
  return cachedSpriteDataUrl;
}

export function drawExactTomatoCat(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  bodyRadius = 42
): void {
  ensureSpriteLoading();
  if (cachedSprite) {
    // Aspect-matched sizing so the exact character feet & stem match the vector rig metrics
    const targetH = bodyRadius * 2.52;
    const targetW = targetH * (cachedSprite.w / cachedSprite.h);
    const offsetY = -bodyRadius * 0.24;
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(
      cachedSprite.canvas,
      cx - targetW / 2,
      cy + offsetY - targetH / 2,
      targetW,
      targetH
    );
    ctx.restore();
    return;
  }

  // Instant vector fallback for the first frame before image decode finishes
  drawTomatoBody(ctx, cx, cy, bodyRadius);
  drawTomatoEye(ctx, cx - bodyRadius * 0.3, cy - bodyRadius * 0.14, 1, 'left');
  drawTomatoEye(ctx, cx + bodyRadius * 0.3, cy - bodyRadius * 0.14, 1, 'right');
  drawTomatoMouth(ctx, cx, cy + bodyRadius * 0.28);
  drawTomatoStem(ctx, cx, cy - bodyRadius * 0.85);
}

// ============================================================================
// Hand-Drawn Textured Brush Stroke Primitives (Matching Tomato-Cat Doodle Style)
// ============================================================================

function strokeSoftGouacheEdge(
  ctx: CanvasRenderingContext2D,
  buildPath: () => void,
  color: string,
  lineWidth = 3.0
): void {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.beginPath();
  buildPath();
  ctx.stroke();

  // Subtle second textured pass for hand-drawn marker warmth
  ctx.globalAlpha *= 0.42;
  ctx.lineWidth = Math.max(1.2, lineWidth * 0.58);
  ctx.translate(0.7, 0.6);
  ctx.beginPath();
  buildPath();
  ctx.stroke();
  ctx.restore();
}

function drawHandDrawnPolyline(
  ctx: CanvasRenderingContext2D,
  points: Array<[number, number]>,
  closed: boolean,
  strokeColor: string,
  lineWidth = 3.2,
  fillStyle?: string | CanvasGradient,
  seed = 1,
  innerTextureFn?: (ctx: CanvasRenderingContext2D) => void
): void {
  if (points.length < 2) return;

  const subdivided: Array<[number, number]> = [];
  const count = closed ? points.length : points.length - 1;

  for (let i = 0; i < count; i++) {
    const [x1, y1] = points[i];
    const [x2, y2] = points[(i + 1) % points.length];
    const dist = Math.hypot(x2 - x1, y2 - y1);
    const steps = Math.max(1, Math.min(18, Math.round(dist / 16)));
    const nx = dist > 0 ? -(y2 - y1) / dist : 0;
    const ny = dist > 0 ? (x2 - x1) / dist : 0;

    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      const wobble =
        s === 0 ? 0 : Math.sin(i * 7.3 + s * 2.4 + seed * 3.1) * 1.45;
      subdivided.push([
        x1 + (x2 - x1) * t + nx * wobble,
        y1 + (y2 - y1) * t + ny * wobble,
      ]);
    }
  }
  if (!closed) {
    subdivided.push(points[points.length - 1]);
  }

  const trace = () => {
    ctx.moveTo(subdivided[0][0], subdivided[0][1]);
    for (let i = 1; i < subdivided.length; i++) {
      ctx.lineTo(subdivided[i][0], subdivided[i][1]);
    }
    if (closed) ctx.closePath();
  };

  if (fillStyle) {
    ctx.save();
    ctx.beginPath();
    trace();
    ctx.fillStyle = fillStyle;
    ctx.fill();
    if (innerTextureFn) {
      ctx.clip();
      innerTextureFn(ctx);
    }
    ctx.restore();
  }

  strokeSoftGouacheEdge(ctx, trace, strokeColor, lineWidth);
}

function drawHandDrawnRoundBox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fillStyle: string | CanvasGradient,
  strokeColor: string,
  lineWidth = 3.2
): void {
  const pathFn = () => {
    ctx.roundRect(x, y, w, h, r);
  };
  ctx.save();
  ctx.beginPath();
  pathFn();
  ctx.fillStyle = fillStyle;
  ctx.fill();
  ctx.restore();
  strokeSoftGouacheEdge(ctx, pathFn, strokeColor, lineWidth);
}

// ============================================================================
// Hand-Drawn Storybook Scene Primitives & Paper Texture (All Lessons + PSD)
// ============================================================================

let cachedPaperGrainCanvas: HTMLCanvasElement | null = null;

function getPaperGrainCanvas(): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  if (cachedPaperGrainCanvas) return cachedPaperGrainCanvas;

  const size = 128;
  const tile = document.createElement('canvas');
  tile.width = size;
  tile.height = size;
  const gCtx = tile.getContext('2d');
  if (!gCtx) return null;

  // Deterministic PRNG so canvas & exported PSD textures are silky and consistent
  let seed = 0x51a9d3;
  const nextRand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  // Cold-pressed watercolor paper speckles (light highlights + warm slate/sepia tooth)
  for (let i = 0; i < 420; i++) {
    const x = nextRand() * size;
    const y = nextRand() * size;
    const r = 0.55 + nextRand() * 1.15;
    const isHighlight = nextRand() > 0.52;
    const alpha = isHighlight ? 0.14 + nextRand() * 0.14 : 0.08 + nextRand() * 0.11;
    gCtx.fillStyle = isHighlight
      ? `rgba(255, 253, 245, ${alpha.toFixed(3)})`
      : `rgba(42, 54, 72, ${alpha.toFixed(3)})`;
    gCtx.beginPath();
    gCtx.arc(x, y, r, 0, Math.PI * 2);
    gCtx.fill();
  }

  // Soft cotton paper fibers
  gCtx.lineCap = 'round';
  for (let i = 0; i < 65; i++) {
    const x = nextRand() * size;
    const y = nextRand() * size;
    const angle = nextRand() * Math.PI * 2;
    const len = 3 + nextRand() * 6.5;
    const isLight = nextRand() > 0.45;
    gCtx.strokeStyle = isLight
      ? 'rgba(255, 252, 240, 0.14)'
      : 'rgba(65, 82, 102, 0.09)';
    gCtx.lineWidth = 0.65 + nextRand() * 0.45;
    gCtx.beginPath();
    gCtx.moveTo(x, y);
    gCtx.lineTo(x + Math.cos(angle) * len, y + Math.sin(angle) * len);
    gCtx.stroke();
  }

  cachedPaperGrainCanvas = tile;
  return tile;
}

export function drawPaperTextureOverlay(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  opacity = 0.25,
  offsetX = 0,
  offsetY = 0
): void {
  const tile = getPaperGrainCanvas();
  if (!tile) return;
  const pattern = ctx.createPattern(tile, 'repeat');
  if (!pattern) return;

  ctx.save();
  ctx.globalAlpha = opacity;
  if (offsetX !== 0 || offsetY !== 0) {
    ctx.translate(offsetX, offsetY);
    ctx.fillStyle = pattern;
    ctx.fillRect(-offsetX, -offsetY, w, h);
  } else {
    ctx.fillStyle = pattern;
    ctx.fillRect(0, 0, w, h);
  }
  ctx.restore();
}

export function drawSkyBackdrop(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  mountainOffsetX = 0,
  mountainOffsetY = 0
): void {
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#A9CEF4');
  grad.addColorStop(0.54, '#DCEEFF');
  grad.addColorStop(0.88, '#FFF4E2');
  grad.addColorStop(1, '#FFEAD2');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  const sunX = w * 0.72;
  const sunY = h * 0.28;
  const glow = ctx.createRadialGradient(sunX, sunY, 6, sunX, sunY, 210);
  glow.addColorStop(0, 'rgba(255, 251, 235, 0.92)');
  glow.addColorStop(0.35, 'rgba(255, 236, 198, 0.42)');
  glow.addColorStop(1, 'rgba(255, 236, 198, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  // Hand-drawn distant mountains with clipped alpine chalk grain & ridge hatch shading
  const horizonY = h - 82;
  ctx.save();
  ctx.translate(mountainOffsetX, mountainOffsetY);
  drawHandDrawnPolyline(
    ctx,
    [
      [-140, horizonY + 14],
      [-60, horizonY - 24],
      [w * 0.16, horizonY - 48],
      [w * 0.35, horizonY - 14],
      [w * 0.57, horizonY - 54],
      [w * 0.78, horizonY - 18],
      [w + 60, horizonY - 28],
      [w + 140, horizonY + 18],
      [-140, horizonY + 18],
    ],
    true,
    'rgba(118, 156, 191, 0.48)',
    2.2,
    'rgba(167, 200, 229, 0.48)',
    2,
    (mCtx) => {
      drawPaperTextureOverlay(mCtx, w + 280, 120, 0.42, -140, horizonY - 64);
      // Soft diagonal mountain slope shading strokes on right slopes
      mCtx.fillStyle = 'rgba(118, 156, 191, 0.22)';
      mCtx.beginPath();
      mCtx.moveTo(w * 0.16, horizonY - 48);
      mCtx.lineTo(w * 0.35, horizonY - 14);
      mCtx.lineTo(w * 0.16, horizonY + 18);
      mCtx.closePath();
      mCtx.fill();

      mCtx.beginPath();
      mCtx.moveTo(w * 0.57, horizonY - 54);
      mCtx.lineTo(w * 0.78, horizonY - 18);
      mCtx.lineTo(w * 0.57, horizonY + 18);
      mCtx.closePath();
      mCtx.fill();
    }
  );
  ctx.restore();
}

export function drawHandDrawnCloud(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale = 1
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  const cloudPath = () => {
    ctx.moveTo(-46, 14);
    ctx.bezierCurveTo(-60, 14, -59, -6, -42, -9);
    ctx.bezierCurveTo(-41, -26, -20, -28, -11, -18);
    ctx.bezierCurveTo(-2, -35, 22, -32, 27, -14);
    ctx.bezierCurveTo(46, -18, 58, -4, 54, 9);
    ctx.bezierCurveTo(52, 17, 36, 16, 18, 16);
    ctx.bezierCurveTo(-8, 18, -28, 16, -46, 14);
    ctx.closePath();
  };

  ctx.save();
  ctx.beginPath();
  cloudPath();
  ctx.fillStyle = '#FFFDF9';
  ctx.fill();
  ctx.clip();

  // Inner cotton puff watercolor texture & soft underside puff shading clipped strictly inside each cloud
  ctx.fillStyle = 'rgba(186, 214, 247, 0.48)';
  ctx.beginPath();
  ctx.ellipse(4, 14, 52, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(195, 221, 250, 0.34)';
  ctx.beginPath();
  ctx.arc(-28, 7, 13, 0, Math.PI * 2);
  ctx.arc(0, 9, 15, 0, Math.PI * 2);
  ctx.arc(28, 6, 12, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(165, 198, 236, 0.45)';
  ctx.lineWidth = 1.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(-22, -13, 9, Math.PI * 1.1, Math.PI * 1.85);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(8, -18, 11, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();

  drawPaperTextureOverlay(ctx, 136, 76, 0.36, -68, -42);
  ctx.restore();

  // Chunky cozy hand-drawn dark slate stroke matching Tomato-Cat line weight
  strokeSoftGouacheEdge(ctx, cloudPath, '#4A627D', 2.8);

  ctx.fillStyle = '#1E293B';
  ctx.beginPath();
  ctx.arc(-9, -2, 2.3, 0, Math.PI * 2);
  ctx.arc(6, -1.5, 2.3, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(244, 143, 155, 0.65)';
  ctx.beginPath();
  ctx.ellipse(-16, 3.5, 4.4, 2.4, 0, 0, Math.PI * 2);
  ctx.ellipse(13, 3.5, 4.4, 2.4, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function drawHandDrawnHills(
  ctx: CanvasRenderingContext2D,
  w: number,
  groundY: number,
  hillsOffsetX = 0
): void {
  ctx.save();
  ctx.translate(hillsOffsetX, 0);

  const leftHill = () => {
    ctx.moveTo(w * 0.03, groundY);
    ctx.quadraticCurveTo(w * 0.16, groundY - 184, w * 0.29, groundY);
    ctx.closePath();
  };
  ctx.save();
  ctx.beginPath();
  leftHill();
  ctx.fillStyle = '#9FD89E';
  ctx.fill();
  ctx.clip();
  ctx.fillStyle = '#7FC47F';
  ctx.beginPath();
  ctx.ellipse(w * 0.22, groundY - 40, w * 0.1, 72, -0.25, 0, Math.PI * 2);
  ctx.fill();
  // Textured hill blade tufts & storybook grain inside left mountain hill
  ctx.strokeStyle = 'rgba(47, 89, 50, 0.24)';
  ctx.lineWidth = 2.0;
  ctx.lineCap = 'round';
  [
    [w * 0.11, groundY - 34],
    [w * 0.15, groundY - 58],
    [w * 0.19, groundY - 26],
  ].forEach(([hx, hy]) => {
    ctx.beginPath();
    ctx.moveTo(hx - 5, hy);
    ctx.lineTo(hx, hy - 7);
    ctx.lineTo(hx + 5, hy - 1);
    ctx.stroke();
  });
  drawPaperTextureOverlay(ctx, w * 0.3, 120, 0.42, w * 0.02, groundY - 110);
  ctx.restore();
  strokeSoftGouacheEdge(ctx, leftHill, '#2F5932', 3.0);

  const rightHill = () => {
    ctx.moveTo(w * 0.63, groundY);
    ctx.quadraticCurveTo(w * 0.78, groundY - 140, w * 0.93, groundY);
    ctx.closePath();
  };
  ctx.save();
  ctx.beginPath();
  rightHill();
  ctx.fillStyle = '#8FD08E';
  ctx.fill();
  ctx.clip();
  ctx.fillStyle = '#6FB770';
  ctx.beginPath();
  ctx.ellipse(w * 0.84, groundY - 26, w * 0.11, 56, 0.2, 0, Math.PI * 2);
  ctx.fill();
  // Textured hill blade tufts & storybook grain inside right mountain hill
  ctx.strokeStyle = 'rgba(47, 89, 50, 0.24)';
  ctx.lineWidth = 2.0;
  ctx.lineCap = 'round';
  [
    [w * 0.73, groundY - 24],
    [w * 0.79, groundY - 44],
    [w * 0.85, groundY - 18],
  ].forEach(([hx, hy]) => {
    ctx.beginPath();
    ctx.moveTo(hx - 5, hy);
    ctx.lineTo(hx, hy - 7);
    ctx.lineTo(hx + 5, hy - 1);
    ctx.stroke();
  });
  drawPaperTextureOverlay(ctx, w * 0.34, 96, 0.42, w * 0.62, groundY - 88);
  ctx.restore();
  strokeSoftGouacheEdge(ctx, rightHill, '#2F5932', 3.0);

  ctx.restore();
}

export function drawMarioPipeLip(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  pipeHeight = 96
): void {
  const lipW = 76;
  const lipH = 26;
  const lipPath = () => {
    ctx.roundRect(x - lipW / 2, groundY - pipeHeight, lipW, lipH, 7);
  };
  ctx.save();
  ctx.beginPath();
  lipPath();
  ctx.fillStyle = '#73B356';
  ctx.fill();
  ctx.clip();
  ctx.fillStyle = '#9ED980';
  ctx.fillRect(x - lipW / 2 + 8, groundY - pipeHeight, 16, lipH);
  ctx.fillStyle = '#4B8235';
  ctx.fillRect(x + 12, groundY - pipeHeight, 26, lipH);
  ctx.restore();
  strokeSoftGouacheEdge(ctx, lipPath, '#214215', 3.2);
}

export function drawMarioPipe(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  pipeHeight = 96
): void {
  ctx.save();
  const bodyW = 62;
  const lipH = 26;

  const shaftPath = () => {
    ctx.moveTo(x - bodyW / 2 + 1, groundY - pipeHeight + lipH);
    ctx.lineTo(x + bodyW / 2, groundY - pipeHeight + lipH);
    ctx.lineTo(x + bodyW / 2 - 1, groundY);
    ctx.lineTo(x - bodyW / 2, groundY);
    ctx.closePath();
  };
  ctx.save();
  ctx.beginPath();
  shaftPath();
  ctx.fillStyle = '#6AA84F';
  ctx.fill();
  ctx.clip();
  ctx.fillStyle = '#8FCE6E';
  ctx.fillRect(x - bodyW / 2 + 7, groundY - pipeHeight + lipH, 14, pipeHeight - lipH);
  ctx.fillStyle = '#4B8235';
  ctx.fillRect(x + 8, groundY - pipeHeight + lipH, 24, pipeHeight - lipH);
  ctx.restore();
  strokeSoftGouacheEdge(ctx, shaftPath, '#214215', 3.2);

  drawMarioPipeLip(ctx, x, groundY, pipeHeight);

  ctx.restore();
}

export function drawMarioGroundPlatform(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number
): void {
  ctx.save();

  ctx.fillStyle = '#D9A773';
  ctx.fillRect(x, y + 18, w, h - 18);

  ctx.fillStyle = 'rgba(184, 120, 68, 0.25)';
  for (let bx = x + 10; bx < x + w; bx += 54) {
    ctx.beginPath();
    ctx.ellipse(bx + 18, y + 40, 20, 10, 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(bx + 36, y + 66, 18, 9, -0.1, 0, Math.PI * 2);
    ctx.fill();
  }

  // Rich earthy soil pebbles, sandstone speckles & grain clipped strictly to the road/ground platform
  for (let bx = x + 6; bx < x + w; bx += 34) {
    ctx.fillStyle = 'rgba(110, 64, 30, 0.28)';
    ctx.beginPath();
    ctx.ellipse(bx + 12, y + 32, 3.6, 2.1, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(bx + 26, y + 66, 2.8, 1.7, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(253, 234, 208, 0.34)';
    ctx.beginPath();
    ctx.ellipse(bx + 24, y + 45, 2.7, 1.6, -0.15, 0, Math.PI * 2);
    ctx.fill();
  }

  drawPaperTextureOverlay(ctx, w, Math.max(0, h - 18), 0.42, x, y + 18);

  ctx.strokeStyle = 'rgba(78, 48, 30, 0.58)';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  const blockW = 50;
  for (let bx = x + blockW; bx < x + w; bx += blockW) {
    ctx.beginPath();
    ctx.moveTo(bx, y + 22);
    ctx.quadraticCurveTo(bx + 2, y + h * 0.55, bx - 1.5, y + h);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(x, y + 54);
  ctx.quadraticCurveTo(x + w * 0.5, y + 56, x + w, y + 53);
  ctx.stroke();

  const grassPath = () => {
    ctx.moveTo(x, y);
    ctx.lineTo(x + w, y);
    ctx.lineTo(x + w, y + 21);
    ctx.quadraticCurveTo(x + w * 0.5, y + 25, x, y + 21);
    ctx.closePath();
  };
  ctx.save();
  ctx.beginPath();
  grassPath();
  ctx.fillStyle = '#84C66B';
  ctx.fill();
  ctx.clip();
  ctx.fillStyle = '#A0DA85';
  for (let gx = x; gx < x + w; gx += 48) {
    ctx.beginPath();
    ctx.ellipse(gx + 22, y + 7, 22, 7, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Textured individual grass blade strokes inside road top sod strip
  ctx.strokeStyle = 'rgba(43, 78, 32, 0.25)';
  ctx.lineWidth = 1.6;
  ctx.lineCap = 'round';
  for (let gx = x + 8; gx < x + w; gx += 22) {
    ctx.beginPath();
    ctx.moveTo(gx, y + 14);
    ctx.lineTo(gx + 2.5, y + 6);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(gx + 10, y + 17);
    ctx.lineTo(gx + 8, y + 9);
    ctx.stroke();
  }
  drawPaperTextureOverlay(ctx, w, 26, 0.36, x, y);
  ctx.restore();
  strokeSoftGouacheEdge(ctx, grassPath, '#2B4E20', 3.0);

  ctx.restore();
}

export function drawTomatoShadow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radiusX: number,
  opacity = 0.25
): void {
  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.fillStyle = '#5D4037';
  ctx.beginPath();
  ctx.ellipse(cx, cy, Math.max(10, radiusX), 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawDriftingClouds(
  ctx: CanvasRenderingContext2D,
  w: number,
  driftSeconds: number,
  parallaxOffsetX = 0
): void {
  const wrapWidth = w + 240;
  const clouds = [
    { baseX: 110, y: 74, scale: 0.9, speed: 5.5 },
    { baseX: 390, y: 108, scale: 0.76, speed: 3.8 },
    { baseX: 640, y: 68, scale: 0.94, speed: 6.4 },
  ];
  clouds.forEach((c) => {
    const rawX = c.baseX + driftSeconds * c.speed + parallaxOffsetX;
    const wrappedX = (((rawX + 120) % wrapWidth) + wrapWidth) % wrapWidth - 120;
    drawHandDrawnCloud(ctx, wrappedX, c.y, c.scale);
  });
}

export function drawForegroundBush(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  scale = 1
): void {
  ctx.save();
  ctx.translate(x, groundY);
  ctx.scale(scale, scale);

  const bushPath = () => {
    ctx.moveTo(-48, 0);
    ctx.bezierCurveTo(-52, -26, -26, -34, -18, -22);
    ctx.bezierCurveTo(-12, -44, 16, -44, 22, -20);
    ctx.bezierCurveTo(36, -30, 54, -18, 48, 0);
    ctx.closePath();
  };
  ctx.save();
  ctx.beginPath();
  bushPath();
  ctx.fillStyle = '#53A639';
  ctx.fill();
  ctx.clip();
  ctx.fillStyle = '#74C756';
  ctx.beginPath();
  ctx.ellipse(-6, -24, 24, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  drawPaperTextureOverlay(ctx, 112, 54, 0.34, -56, -48);
  ctx.restore();
  strokeSoftGouacheEdge(ctx, bushPath, '#1F4B14', 3.0);

  ctx.restore();
}

export function drawCinematicSkyBackdrop(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number
): void {
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#B2D5F8');
  grad.addColorStop(0.55, '#E4F1FF');
  grad.addColorStop(1, '#FFF4E2');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  const sunX = w * 0.72;
  const sunY = h * 0.25;
  const glow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 175);
  glow.addColorStop(0, 'rgba(255, 250, 232, 0.95)');
  glow.addColorStop(0.35, 'rgba(255, 240, 205, 0.45)');
  glow.addColorStop(1, 'rgba(255, 240, 205, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);
}

export function drawSeamlessMountainLoop(
  ctx: CanvasRenderingContext2D,
  w: number,
  baseY: number,
  scrollX: number,
  variant: 'far' | 'mid' | 'fg'
): void {
  const tileW = 720;
  const wrappedOffset = -(((scrollX % tileW) + tileW) % tileW);

  ctx.save();
  for (let startX = wrappedOffset - tileW; startX < w + tileW; startX += tileW) {
    ctx.save();
    ctx.translate(startX, 0);

    if (variant === 'far') {
      const grad = ctx.createLinearGradient(0, baseY - 200, 0, baseY + 40);
      grad.addColorStop(0, '#96B5D9');
      grad.addColorStop(0.75, '#BED3EC');
      grad.addColorStop(1, '#DFECF8');
      drawHandDrawnPolyline(
        ctx,
        [
          [0, baseY + 140],
          [0, baseY - 106],
          [135, baseY - 174],
          [270, baseY - 96],
          [435, baseY - 190],
          [580, baseY - 114],
          [720, baseY - 106],
          [720, baseY + 140],
        ],
        true,
        '#5C7A9E',
        2.6,
        grad,
        11,
        (mCtx) => {
          // Chalk rock texture & soft shaded facets clipped inside each far mountain
          mCtx.fillStyle = 'rgba(72, 104, 142, 0.16)';
          mCtx.beginPath();
          mCtx.moveTo(135, baseY - 174);
          mCtx.lineTo(270, baseY - 96);
          mCtx.lineTo(155, baseY + 40);
          mCtx.closePath();
          mCtx.fill();

          mCtx.beginPath();
          mCtx.moveTo(435, baseY - 190);
          mCtx.lineTo(580, baseY - 114);
          mCtx.lineTo(458, baseY + 40);
          mCtx.closePath();
          mCtx.fill();

          drawPaperTextureOverlay(mCtx, tileW, 340, 0.36, 0, baseY - 200);
        }
      );

      // Sketchy snow caps
      drawHandDrawnPolyline(
        ctx,
        [
          [94, baseY - 122],
          [135, baseY - 174],
          [178, baseY - 118],
          [138, baseY - 130],
        ],
        true,
        'rgba(92, 122, 158, 0.45)',
        1.8,
        'rgba(250, 253, 255, 0.6)',
        12
      );
      drawHandDrawnPolyline(
        ctx,
        [
          [385, baseY - 132],
          [435, baseY - 190],
          [486, baseY - 124],
          [438, baseY - 138],
        ],
        true,
        'rgba(92, 122, 158, 0.45)',
        1.8,
        'rgba(250, 253, 255, 0.6)',
        13
      );
    } else if (variant === 'mid') {
      const grad = ctx.createLinearGradient(0, baseY - 150, 0, baseY + 90);
      grad.addColorStop(0, '#559080');
      grad.addColorStop(0.7, '#73AC9B');
      grad.addColorStop(1, '#A4CCBF');
      drawHandDrawnPolyline(
        ctx,
        [
          [0, baseY + 150],
          [0, baseY - 68],
          [155, baseY - 142],
          [315, baseY - 78],
          [485, baseY - 136],
          [620, baseY - 72],
          [720, baseY - 68],
          [720, baseY + 150],
        ],
        true,
        '#2C5349',
        3.0,
        grad,
        21,
        (mCtx) => {
          // Painted cliff facet highlights + gouache grain inside mid mountains
          mCtx.fillStyle = 'rgba(218, 245, 232, 0.2)';
          mCtx.beginPath();
          mCtx.moveTo(155, baseY - 142);
          mCtx.lineTo(170, baseY - 82);
          mCtx.lineTo(82, baseY + 10);
          mCtx.closePath();
          mCtx.fill();

          mCtx.beginPath();
          mCtx.moveTo(485, baseY - 136);
          mCtx.lineTo(498, baseY - 78);
          mCtx.lineTo(405, baseY + 10);
          mCtx.closePath();
          mCtx.fill();

          drawPaperTextureOverlay(mCtx, tileW, 310, 0.42, 0, baseY - 160);
        }
      );

      // Sketchy hillside ridge marks
      drawHandDrawnPolyline(
        ctx,
        [
          [155, baseY - 142],
          [170, baseY - 82],
          [194, baseY - 38],
        ],
        false,
        'rgba(34, 68, 60, 0.48)',
        2.1,
        undefined,
        22
      );
      drawHandDrawnPolyline(
        ctx,
        [
          [485, baseY - 136],
          [498, baseY - 78],
          [518, baseY - 34],
        ],
        false,
        'rgba(34, 68, 60, 0.48)',
        2.1,
        undefined,
        23
      );
    } else {
      const grad = ctx.createLinearGradient(0, baseY - 100, 0, baseY + 120);
      grad.addColorStop(0, '#2F5955');
      grad.addColorStop(1, '#1A3533');
      drawHandDrawnPolyline(
        ctx,
        [
          [0, baseY + 170],
          [0, baseY - 46],
          [130, baseY - 90],
          [280, baseY - 24],
          [420, baseY - 74],
          [560, baseY - 26],
          [720, baseY - 46],
          [720, baseY + 170],
        ],
        true,
        '#132524',
        3.4,
        grad,
        31,
        (mCtx) => {
          // Deep rocky grain & cliff hatch strokes inside foreground mountains
          mCtx.strokeStyle = 'rgba(13, 28, 27, 0.45)';
          mCtx.lineWidth = 2.0;
          [
            [130, baseY - 90, 152, baseY - 20],
            [420, baseY - 74, 444, baseY - 8],
          ].forEach(([x1, y1, x2, y2]) => {
            mCtx.beginPath();
            mCtx.moveTo(x1, y1);
            mCtx.lineTo(x2, y2);
            mCtx.stroke();
          });
          drawPaperTextureOverlay(mCtx, tileW, 270, 0.44, 0, baseY - 100);
        }
      );
    }

    ctx.restore();
  }
  ctx.restore();
}

export function drawTracksideSilhouettes(
  ctx: CanvasRenderingContext2D,
  w: number,
  baseY: number,
  scrollX: number
): void {
  const tileW = 480;
  const wrappedOffset = -(((scrollX % tileW) + tileW) % tileW);

  ctx.save();
  for (let startX = wrappedOffset - tileW; startX < w + tileW; startX += tileW) {
    const poleX = Math.round(startX + 122);
    const poleTopY = baseY - 216;
    const poleBotY = baseY + 28;

    // Strictly straight vertical Japanese railway electric catenary stand
    ctx.strokeStyle = '#1E293B';
    ctx.lineCap = 'butt';
    ctx.lineJoin = 'miter';
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(poleX, poleTopY);
    ctx.lineTo(poleX, poleBotY);
    ctx.stroke();

    // Concrete foundation collar at base (straight vertical)
    ctx.fillStyle = '#475569';
    ctx.fillRect(poleX - 5, baseY - 24, 10, 52);

    // Straight horizontal catenary cantilever arm & upper steady bar
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.moveTo(poleX - 18, poleTopY + 14);
    ctx.lineTo(poleX + 36, poleTopY + 14);
    ctx.moveTo(poleX, poleTopY + 34);
    ctx.lineTo(poleX + 30, poleTopY + 14);
    ctx.stroke();

    // Ceramic insulators (straight vertical pegs on crossbar)
    ctx.fillStyle = '#E2E8F0';
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 1.6;
    [poleX - 12, poleX + 18, poleX + 32].forEach((ix) => {
      ctx.fillRect(ix - 2.5, poleTopY + 7, 5, 7);
      ctx.strokeRect(ix - 2.5, poleTopY + 7, 5, 7);
    });

    // Straight upper messenger wire + gentle catenary contact line
    ctx.strokeStyle = 'rgba(30, 41, 59, 0.62)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(poleX + 32, poleTopY + 7);
    ctx.lineTo(poleX + tileW + 32, poleTopY + 7);
    ctx.moveTo(poleX + 18, poleTopY + 14);
    ctx.quadraticCurveTo(poleX + tileW * 0.5, poleTopY + 26, poleX + tileW + 18, poleTopY + 14);
    ctx.stroke();

    // Hand-drawn sketchy pine trees
    [258, 298, 412].forEach((tx, idx) => {
      const th = idx === 1 ? 74 : 58;
      drawHandDrawnPolyline(
        ctx,
        [
          [startX + tx, baseY - th],
          [startX + tx - 20, baseY + 12],
          [startX + tx + 20, baseY + 12],
        ],
        true,
        '#122625',
        2.8,
        '#20423E',
        50 + idx
      );
    });
  }
  ctx.restore();
}

/**
 * Layer 1 of Train Interior (Z = -240):
 * Japanese commuter train interior wall (JR / Enoden style):
 * wide panoramic rounded-corner windows, rolled-up top sunshade, overhead stainless-steel
 * luggage rack with bag, vertical grab poles, and warm cream/slate cabin trim.
 */
export function drawTrainCabinWindowWall(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number
): void {
  ctx.save();
  const padX = 88;
  const padTop = 58;
  const padBottom = 108;
  const winW = w - padX * 2;
  const winH = h - padTop - padBottom;
  const radius = 20;

  // 1. Subtle glass shine + rolled-up Japanese train sunshade blind at top of window
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(padX, padTop, winW, winH, radius);
  ctx.clip();

  // Rolled-up cream blind bar at top of window
  ctx.fillStyle = '#EFE9DD';
  ctx.fillRect(padX, padTop, winW, 18);
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(padX, padTop + 18);
  ctx.lineTo(padX + winW, padTop + 18);
  ctx.stroke();

  // Glass highlight strokes
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.34)';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(padX + 54, padTop + 26);
  ctx.lineTo(padX + 24, padTop + 90);
  ctx.moveTo(padX + 82, padTop + 30);
  ctx.lineTo(padX + 64, padTop + 68);
  ctx.stroke();
  ctx.restore();

  // 2. Japanese commuter train cabin wall around the wide window opening (even-odd)
  ctx.beginPath();
  ctx.rect(-1400, -1000, w + 2800, h + 2000);
  ctx.roundRect(padX, padTop, winW, winH, radius);
  const wallGrad = ctx.createLinearGradient(0, 0, 0, h);
  wallGrad.addColorStop(0, '#F1EDE4'); // Soft Japanese train ceiling cream
  wallGrad.addColorStop(0.68, '#E4DFD4');
  wallGrad.addColorStop(0.685, '#B7C0C7'); // Brushed aluminum mid-rail
  wallGrad.addColorStop(1, '#7D8A94'); // Lower cabin panel
  ctx.fillStyle = wallGrad;
  ctx.fill('evenodd');

  // Straight vertical cabin wall ribs / door frame seams
  ctx.strokeStyle = 'rgba(51, 65, 85, 0.28)';
  ctx.lineWidth = 2.4;
  [-48, 36, w - 36, w + 48].forEach((rx) => {
    ctx.beginPath();
    ctx.moveTo(rx, -160);
    ctx.lineTo(rx, h + 160);
    ctx.stroke();
  });

  // 3. Overhead Japanese train wire luggage rack (網棚) + commuter bag
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(padX - 18, padTop - 16);
  ctx.lineTo(padX + winW + 18, padTop - 16);
  ctx.moveTo(padX - 10, padTop - 26);
  ctx.lineTo(padX + winW + 10, padTop - 26);
  ctx.stroke();
  // Rack support brackets
  [padX + 30, padX + winW * 0.5, padX + winW - 30].forEach((bx) => {
    ctx.beginPath();
    ctx.moveTo(bx, padTop - 16);
    ctx.lineTo(bx, padTop - 26);
    ctx.stroke();
  });
  drawHandDrawnRoundBox(
    ctx,
    padX + 26,
    padTop - 48,
    72,
    24,
    6,
    '#D58952',
    '#1E293B',
    2.6
  );

  // 4. Brushed aluminum Japanese train window frame
  strokeSoftGouacheEdge(
    ctx,
    () => {
      ctx.roundRect(padX, padTop, winW, winH, radius);
    },
    '#1E293B',
    4.6
  );
  strokeSoftGouacheEdge(
    ctx,
    () => {
      ctx.roundRect(padX - 5, padTop - 5, winW + 10, winH + 10, radius + 4);
    },
    '#94A3B8',
    2.8
  );

  // 5. Sleek stainless windowsill ledge + little matcha canned tea
  const sillY = padTop + winH + 2;
  drawHandDrawnRoundBox(
    ctx,
    padX - 12,
    sillY,
    winW + 24,
    12,
    4,
    '#CBD5E1',
    '#1E293B',
    2.8
  );
  drawHandDrawnRoundBox(
    ctx,
    padX + winW - 52,
    sillY - 19,
    15,
    19,
    3,
    '#5BA86F',
    '#1E293B',
    2.2
  );

  // 6. Slender vertical window divider bar on far edges (keeps center wide open for push-in)
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 4;
  [padX + 46, padX + winW - 46].forEach((mx) => {
    ctx.beginPath();
    ctx.moveTo(mx, padTop + 18);
    ctx.lineTo(mx, padTop + winH);
    ctx.stroke();
  });

  ctx.restore();
}

/**
 * Layer 2 of Train Interior (Z = -380 — closest to the camera):
 * Authentic Japanese commuter train inside view:
 * longitudinal emerald-teal moquette bench seats along the cabin sides, stainless steel
 * seat-end dividers/grab poles, and hanging white tsurikawa straps overhead.
 */
export function drawTrainForegroundSeatsAndStraps(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  swayRad = 0
): void {
  ctx.save();

  // Top stainless steel hand-strap rail
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 5.5;
  ctx.beginPath();
  ctx.moveTo(-80, 20);
  ctx.lineTo(w + 80, 20);
  ctx.stroke();
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-80, 19);
  ctx.lineTo(w + 80, 19);
  ctx.stroke();

  // Classic Japanese commuter hanging straps (吊り革 / tsurikawa)
  [w * 0.2, w * 0.34, w * 0.66, w * 0.8].forEach((sx, idx) => {
    ctx.save();
    ctx.translate(sx, 20);
    ctx.rotate(swayRad * (idx % 2 === 0 ? 1 : 0.82));

    // Leather/nylon strap
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 28);
    ctx.stroke();

    // White rounded-triangle or ring grip
    ctx.fillStyle = '#F8FAFC';
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    if (idx % 2 === 0) {
      ctx.moveTo(-10, 48);
      ctx.lineTo(10, 48);
      ctx.lineTo(4, 28);
      ctx.lineTo(-4, 28);
      ctx.closePath();
    } else {
      ctx.arc(0, 39, 11, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.stroke();

    // Inner cutout
    ctx.fillStyle = '#DCEEFF';
    ctx.beginPath();
    if (idx % 2 === 0) {
      ctx.moveTo(-5.5, 44);
      ctx.lineTo(5.5, 44);
      ctx.lineTo(2.5, 32);
      ctx.lineTo(-2.5, 32);
      ctx.closePath();
    } else {
      ctx.arc(0, 39, 6, 0, Math.PI * 2);
    }
    ctx.fill();

    ctx.restore();
  });

  // Left & Right Japanese train longitudinal bench seats (classic JR moss-green moquette)
  const seatTopY = h - 108;
  const drawJapanBenchSection = (sx: number, sw: number, poleSide: 'left' | 'right') => {
    // Plush backrest cushion (emerald-moss moquette)
    drawHandDrawnRoundBox(ctx, sx, seatTopY, sw, 52, 8, '#2F7D6D', '#1E293B', 3.2);
    // Subtle moquette seat division lines
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.25)';
    ctx.lineWidth = 2;
    for (let dx = sx + 54; dx < sx + sw - 20; dx += 54) {
      ctx.beginPath();
      ctx.moveTo(dx, seatTopY + 6);
      ctx.lineTo(dx, seatTopY + 48);
      ctx.stroke();
    }
    // Lower seat bench cushion protruding slightly forward
    drawHandDrawnRoundBox(ctx, sx - 6, seatTopY + 48, sw + 12, 48, 8, '#266A5C', '#1E293B', 3.4);
    // Highlight stripe on seat front lip
    ctx.fillStyle = 'rgba(167, 243, 208, 0.2)';
    ctx.fillRect(sx + 6, seatTopY + 52, sw - 12, 7);

    // Brushed metal seat-end partition & straight vertical grab pole
    const poleX = poleSide === 'right' ? sx + sw - 6 : sx + 6;
    drawHandDrawnRoundBox(
      ctx,
      poleX - 8,
      seatTopY + 8,
      16,
      78,
      6,
      '#CBD5E1',
      '#1E293B',
      2.6
    );
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(poleX, 20);
    ctx.lineTo(poleX, h);
    ctx.stroke();
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(poleX - 1, 20);
    ctx.lineTo(poleX - 1, h);
    ctx.stroke();
  };

  // Left bench + Right bench framing the wide train aisle & window view
  drawJapanBenchSection(-24, 198, 'right');
  drawJapanBenchSection(w - 174, 198, 'left');

  // Subtle Japanese train floor strip in the bottom center aisle
  ctx.fillStyle = '#94A3B8';
  ctx.fillRect(174, h - 18, w - 348, 22);
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(174, h - 18);
  ctx.lineTo(w - 174, h - 18);
  ctx.stroke();

  ctx.restore();
}

export function drawMarioQuestionBlock(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size = 44,
  bounceOffset = 0
): void {
  const half = size / 2;
  const y = cy + bounceOffset;
  ctx.save();
  drawHandDrawnRoundBox(
    ctx,
    cx - half,
    y - half,
    size,
    size,
    7,
    '#F5B82E',
    '#4A2906',
    3.2
  );
  // Corner rivets
  ctx.fillStyle = '#8A5109';
  const rOff = half - 7;
  [
    [-rOff, -rOff],
    [rOff, -rOff],
    [-rOff, rOff],
    [rOff, rOff],
  ].forEach(([rx, ry]) => {
    ctx.beginPath();
    ctx.arc(cx + rx, y + ry, 2, 0, Math.PI * 2);
    ctx.fill();
  });

  // "?" glyph
  ctx.fillStyle = '#FFFDF5';
  ctx.strokeStyle = '#4A2906';
  ctx.lineWidth = 3;
  ctx.font = `800 ${Math.round(size * 0.58)}px "Plus Jakarta Sans", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.strokeText('?', cx, y + 2);
  ctx.fillText('?', cx, y + 2);
  ctx.restore();
}

export function drawMarioCoin(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius = 13,
  spinCos = 1
): void {
  ctx.save();
  ctx.translate(cx, cy);
  const wScale = Math.max(0.22, Math.abs(spinCos));
  ctx.scale(wScale, 1);
  ctx.fillStyle = '#FACC15';
  ctx.strokeStyle = '#854D0E';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(-radius * 0.16, -radius * 0.48, radius * 0.32, radius * 0.96);
  ctx.restore();
}

export function drawTrainWindowFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number
): void {
  drawTrainCabinWindowWall(ctx, w, h);
}

export function drawMistLayer(
  ctx: CanvasRenderingContext2D,
  w: number,
  baseY: number,
  driftSeconds: number,
  opacity = 0.45,
  yJitter = 12
): void {
  const tileW = 420;
  const scrollX = driftSeconds * 16;
  const wrappedOffset = -(((scrollX % tileW) + tileW) % tileW);

  ctx.save();
  ctx.globalAlpha = opacity;

  const veil = ctx.createLinearGradient(0, baseY - 28, 0, baseY + 54);
  veil.addColorStop(0, 'rgba(255, 252, 246, 0)');
  veil.addColorStop(0.5, 'rgba(241, 248, 255, 0.72)');
  veil.addColorStop(1, 'rgba(232, 244, 252, 0)');
  ctx.fillStyle = veil;
  ctx.fillRect(-200, baseY - 28, w + 400, 82);

  ctx.fillStyle = 'rgba(255, 253, 249, 0.78)';
  for (let startX = wrappedOffset - tileW; startX < w + tileW; startX += tileW) {
    [
      { dx: 70, dy: -6, rx: 115, ry: 22 },
      { dx: 215, dy: 4, rx: 132, ry: 25 },
      { dx: 350, dy: -4, rx: 110, ry: 20 },
    ].forEach((puff, idx) => {
      const waveY = Math.sin(driftSeconds * 0.7 + idx * 1.4) * (yJitter * 0.2);
      ctx.beginPath();
      ctx.ellipse(startX + puff.dx, baseY + puff.dy + waveY, puff.rx, puff.ry, 0, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  ctx.restore();
}

export function drawHeroRidingCloud(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale = 1
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  const cloudPath = () => {
    ctx.moveTo(-88, 18);
    ctx.bezierCurveTo(-114, 18, -112, -12, -80, -16);
    ctx.bezierCurveTo(-78, -42, -40, -46, -24, -28);
    ctx.bezierCurveTo(-8, -52, 34, -48, 42, -24);
    ctx.bezierCurveTo(78, -32, 108, -10, 96, 14);
    ctx.bezierCurveTo(92, 26, 62, 26, 28, 26);
    ctx.bezierCurveTo(-22, 28, -58, 26, -88, 18);
    ctx.closePath();
  };

  ctx.save();
  ctx.beginPath();
  cloudPath();
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.clip();

  ctx.fillStyle = 'rgba(182, 212, 247, 0.55)';
  ctx.beginPath();
  ctx.ellipse(4, 22, 98, 18, 0, 0, Math.PI * 2);
  ctx.fill();

  // Inner cotton puff shading & watercolor texture clipped inside Hero_Cloud (live & PSD)
  ctx.fillStyle = 'rgba(195, 221, 250, 0.36)';
  ctx.beginPath();
  ctx.arc(-52, 8, 22, 0, Math.PI * 2);
  ctx.arc(-6, 10, 26, 0, Math.PI * 2);
  ctx.arc(46, 8, 21, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(165, 198, 236, 0.48)';
  ctx.lineWidth = 2.0;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(-44, -18, 14, Math.PI * 1.1, Math.PI * 1.85);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(10, -24, 18, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();

  drawPaperTextureOverlay(ctx, 240, 96, 0.36, -120, -56);
  ctx.restore();

  strokeSoftGouacheEdge(ctx, cloudPath, '#3C5470', 3.4);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.lineWidth = 3.0;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-124, -4);
  ctx.lineTo(-148, -4);
  ctx.moveTo(-116, 10);
  ctx.lineTo(-136, 10);
  ctx.stroke();

  ctx.restore();
}

// ============================================================================
// Separated Rig / PSD Character Primitives (Hand-Drawn Marker Strokes)
// ============================================================================

export function drawTomatoRedBody(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r = 46
): void {
  ctx.save();
  ctx.translate(cx, cy);

  const drawFoot = (fx: number, fy: number) => {
    const footPath = () => {
      ctx.ellipse(fx, fy, 0.16 * r, 0.15 * r, 0, 0, Math.PI * 2);
    };
    ctx.save();
    ctx.beginPath();
    footPath();
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.clip();
    ctx.fillStyle = 'rgba(203, 213, 225, 0.45)';
    ctx.beginPath();
    ctx.ellipse(fx - 0.04 * r, fy + 0.05 * r, 0.12 * r, 0.1 * r, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    strokeSoftGouacheEdge(ctx, footPath, '#141414', Math.max(2.8, r * 0.085));
  };
  drawFoot(-r * 0.56, r * 0.78);
  drawFoot(r * 0.5, r * 0.84);

  const drawSidePaw = (px: number, py: number) => {
    const pawPath = () => {
      ctx.ellipse(px, py, 0.16 * r, 0.15 * r, 0, 0, Math.PI * 2);
    };
    ctx.save();
    ctx.beginPath();
    pawPath();
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.restore();
    strokeSoftGouacheEdge(ctx, pawPath, '#141414', Math.max(2.8, r * 0.085));
  };
  drawSidePaw(-r * 1.04, r * 0.16);
  drawSidePaw(r * 1.01, r * 0.24);

  const suitPath = () => {
    ctx.moveTo(0, -r * 0.78);
    ctx.bezierCurveTo(r * 0.62, -r * 0.8, r * 1.08, -r * 0.42, r * 1.04, r * 0.12);
    ctx.bezierCurveTo(r * 1.0, r * 0.64, r * 0.56, r * 0.84, 0, r * 0.82);
    ctx.bezierCurveTo(-r * 0.56, r * 0.82, -r * 1.02, r * 0.62, -r * 1.04, r * 0.1);
    ctx.bezierCurveTo(-r * 1.06, -r * 0.42, -r * 0.6, -r * 0.8, 0, -r * 0.78);
    ctx.closePath();
  };

  ctx.save();
  ctx.beginPath();
  suitPath();
  ctx.fillStyle = '#DF372F';
  ctx.fill();
  ctx.restore();

  strokeSoftGouacheEdge(ctx, suitPath, '#A31010', Math.max(3.4, r * 0.1));

  ctx.strokeStyle = '#A31010';
  ctx.lineWidth = Math.max(2.8, r * 0.08);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(-r * 0.56, r * 0.72, r * 0.14, Math.PI * 1.1, Math.PI * 1.9);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(r * 0.5, r * 0.76, r * 0.14, Math.PI * 1.1, Math.PI * 1.9);
  ctx.stroke();

  ctx.restore();
}

export function drawTomatoCatHead(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r = 46
): void {
  ctx.save();
  ctx.translate(cx, cy);

  const catHeadPath = () => {
    ctx.moveTo(-r * 0.14, -r * 0.24);
    ctx.quadraticCurveTo(r * 0.02, -r * 0.22, r * 0.16, -r * 0.24);
    ctx.lineTo(r * 0.34, -r * 0.43);
    ctx.quadraticCurveTo(r * 0.54, -r * 0.33, r * 0.62, -r * 0.14);
    ctx.bezierCurveTo(r * 0.72, r * 0.05, r * 0.68, r * 0.28, r * 0.44, r * 0.34);
    ctx.quadraticCurveTo(0, r * 0.38, -r * 0.44, r * 0.32);
    ctx.bezierCurveTo(-r * 0.68, r * 0.26, -r * 0.7, r * 0.03, -r * 0.6, -r * 0.14);
    ctx.lineTo(-r * 0.42, -r * 0.43);
    ctx.quadraticCurveTo(-r * 0.26, -r * 0.33, -r * 0.14, -r * 0.24);
    ctx.closePath();
  };

  ctx.save();
  ctx.beginPath();
  catHeadPath();
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.clip();

  ctx.strokeStyle = '#C4C4C4';
  ctx.lineWidth = Math.max(2.8, r * 0.082);
  ctx.lineCap = 'round';
  [-0.14, -0.01, 0.12].forEach((sx) => {
    ctx.beginPath();
    ctx.moveTo(sx * r, -r * 0.25);
    ctx.lineTo((sx - 0.04) * r, -r * 0.1);
    ctx.stroke();
  });

  ctx.fillStyle = '#F7A2C4';
  ctx.beginPath();
  ctx.ellipse(-r * 0.49, r * 0.17, r * 0.125, r * 0.09, 0, 0, Math.PI * 2);
  ctx.ellipse(r * 0.49, r * 0.17, r * 0.125, r * 0.09, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  strokeSoftGouacheEdge(ctx, catHeadPath, '#141414', Math.max(3.2, r * 0.09));

  ctx.strokeStyle = '#A31010';
  ctx.lineWidth = Math.max(3.2, r * 0.088);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-r * 0.39, r * 0.33);
  ctx.quadraticCurveTo(0, r * 0.38, r * 0.39, r * 0.34);
  ctx.stroke();

  ctx.strokeStyle = '#141414';
  ctx.lineWidth = Math.max(2.6, r * 0.072);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-r * 0.58, -r * 0.02);
  ctx.lineTo(-r * 0.77, -r * 0.07);
  ctx.moveTo(-r * 0.6, r * 0.08);
  ctx.lineTo(-r * 0.78, r * 0.07);
  ctx.moveTo(r * 0.58, -r * 0.02);
  ctx.lineTo(r * 0.78, -r * 0.06);
  ctx.moveTo(r * 0.6, r * 0.08);
  ctx.lineTo(r * 0.78, r * 0.08);
  ctx.stroke();

  ctx.restore();
}

export function drawTomatoBody(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r = 46
): void {
  drawTomatoRedBody(ctx, cx, cy, r);
  drawTomatoCatHead(ctx, cx, cy, r);
}

export function drawTomatoEye(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  blinkScaleY = 1,
  side?: 'left' | 'right'
): void {
  const resolvedSide = side ?? (cx < 0 || cx === 21 ? 'left' : 'right');
  const outwardShift = resolvedSide === 'left' ? -2.2 : 2.2;
  ctx.save();
  ctx.translate(cx + outwardShift, cy + 7.5);
  ctx.scale(1 + (1 - blinkScaleY) * 0.12, Math.max(0.45, blinkScaleY));

  ctx.strokeStyle = '#141414';
  ctx.lineWidth = 4.0;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  if (resolvedSide === 'left') {
    ctx.moveTo(-4.8, -4.0);
    ctx.lineTo(3.6, 0.3);
    ctx.lineTo(-4.2, 4.0);
  } else {
    ctx.moveTo(4.8, -4.0);
    ctx.lineTo(-3.6, 0.3);
    ctx.lineTo(4.2, 4.0);
  }
  ctx.stroke();

  ctx.restore();
}

export function drawTomatoMouth(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number
): void {
  ctx.save();
  ctx.translate(cx, cy - 5.5);

  ctx.beginPath();
  ctx.moveTo(-4.6, 1.2);
  ctx.quadraticCurveTo(0, 13.6, 4.6, 1.2);
  ctx.closePath();
  ctx.fillStyle = '#F49BB2';
  ctx.fill();
  ctx.strokeStyle = '#141414';
  ctx.lineWidth = 3.2;
  ctx.lineJoin = 'round';
  ctx.stroke();

  ctx.strokeStyle = '#141414';
  ctx.lineWidth = 3.6;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-8.8, -2.0);
  ctx.quadraticCurveTo(-4.0, 3.0, 0, -1.8);
  ctx.quadraticCurveTo(4.0, 3.0, 8.8, -2.0);
  ctx.stroke();

  ctx.restore();
}

export function drawTomatoOpenEye(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  side: 'left' | 'right' = 'left',
  scale = 1
): void {
  const outwardShift = (side === 'left' ? -1.4 : 1.4) * scale;
  ctx.save();
  ctx.translate(cx + outwardShift, cy);

  // Cute hand-drawn round/oval open kitty eye
  ctx.fillStyle = '#141414';
  ctx.beginPath();
  ctx.ellipse(0, 0, 4.4 * scale, 5.4 * scale, 0, 0, Math.PI * 2);
  ctx.fill();

  // Crisp upper white catchlight sparkle
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(-1.3 * scale, -1.7 * scale, 1.55 * scale, 0, Math.PI * 2);
  ctx.fill();

  // Subtle lower secondary sparkle
  ctx.beginPath();
  ctx.arc(1.2 * scale, 1.8 * scale, 0.8 * scale, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function drawTomatoOffEye(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  side: 'left' | 'right' = 'left',
  scale = 1
): void {
  const outwardShift = (side === 'left' ? -1.4 : 1.4) * scale;
  ctx.save();
  ctx.translate(cx + outwardShift, cy + 0.8 * scale);

  // Clean closed / off blink eye arc
  ctx.strokeStyle = '#141414';
  ctx.lineWidth = 3.3 * scale;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-4.8 * scale, -0.8 * scale);
  ctx.quadraticCurveTo(0, 3.8 * scale, 4.8 * scale, -0.8 * scale);
  ctx.stroke();

  ctx.restore();
}

export function drawTomatoClosedMouth(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale = 1
): void {
  ctx.save();
  ctx.translate(cx, cy);

  // Clean closed kitty "w" smile line without open pink tongue
  ctx.strokeStyle = '#141414';
  ctx.lineWidth = 3.3 * scale;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-8.2 * scale, -1.4 * scale);
  ctx.quadraticCurveTo(-3.9 * scale, 3.1 * scale, 0, -1.3 * scale);
  ctx.quadraticCurveTo(3.9 * scale, 3.1 * scale, 8.2 * scale, -1.4 * scale);
  ctx.stroke();

  ctx.restore();
}

export function drawTocattoPsdLayered(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r = 46,
  eyesOpen = true
): void {
  const s = r / 46;
  drawTomatoBody(ctx, cx, cy, r);
  drawTomatoClosedMouth(ctx, cx, cy + 7.5 * s, s);
  if (eyesOpen) {
    drawTomatoOpenEye(ctx, cx - 15 * s, cy - 2.5 * s, 'left', s);
    drawTomatoOpenEye(ctx, cx + 15 * s, cy - 2.5 * s, 'right', s);
  } else {
    drawTomatoOffEye(ctx, cx - 15 * s, cy - 2.5 * s, 'left', s);
    drawTomatoOffEye(ctx, cx + 15 * s, cy - 2.5 * s, 'right', s);
  }
  drawTomatoStem(ctx, cx, cy - r * 0.85);
}

export function drawTomatoStem(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number
): void {
  ctx.save();
  ctx.translate(cx, cy);

  const leafCapPath = () => {
    ctx.moveTo(-5, -4);
    ctx.lineTo(-6, -23);
    ctx.quadraticCurveTo(2, -25, 10, -22);
    ctx.lineTo(4, -5);
    ctx.quadraticCurveTo(26, -2, 38, 13);
    ctx.quadraticCurveTo(24, 11, 14, 7);
    ctx.quadraticCurveTo(16, 17, 13, 21);
    ctx.quadraticCurveTo(4, 12, -1, 7);
    ctx.quadraticCurveTo(-5, 16, -9, 20);
    ctx.quadraticCurveTo(-13, 12, -16, 6);
    ctx.quadraticCurveTo(-28, 12, -39, 13);
    ctx.quadraticCurveTo(-24, -4, -5, -4);
    ctx.closePath();
  };

  ctx.save();
  ctx.beginPath();
  leafCapPath();
  ctx.fillStyle = '#429B2B';
  ctx.fill();
  ctx.restore();

  strokeSoftGouacheEdge(ctx, leafCapPath, '#1F5E14', 2.8);

  ctx.restore();
}

// ============================================================================
// Offscreen Canvas Layer Rasterizer -> Real Multi-Layer .PSD Export
// ============================================================================

function renderLayerCanvas(
  width: number,
  height: number,
  drawFn: (ctx: CanvasRenderingContext2D) => void
): Uint8ClampedArray {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return new Uint8ClampedArray(width * height * 4);
  }
  ctx.clearRect(0, 0, width, height);
  drawFn(ctx);
  return ctx.getImageData(0, 0, width, height).data;
}

export function buildBasicTomatoPsdBytes(): Uint8Array {
  const W = 960;
  const H = 540;
  const groundY = 418;
  const tomatoCenterX = 480;
  const tomatoCenterY = 372;

  const layers: PsdLayerInput[] = [
    {
      name: 'Sky_BG',
      left: 0,
      top: 0,
      width: W,
      height: H,
      rgba: renderLayerCanvas(W, H, (ctx) => drawSkyBackdrop(ctx, W, H)),
    },
    {
      name: 'Cloud_Left',
      left: 90,
      top: 60,
      width: 180,
      height: 110,
      rgba: renderLayerCanvas(180, 110, (ctx) => drawHandDrawnCloud(ctx, 90, 58, 1.15)),
    },
    {
      name: 'Cloud_Right',
      left: 680,
      top: 85,
      width: 180,
      height: 110,
      rgba: renderLayerCanvas(180, 110, (ctx) => drawHandDrawnCloud(ctx, 90, 58, 1.0)),
    },
    {
      name: 'Ground_Block',
      left: 0,
      top: groundY,
      width: W,
      height: H - groundY,
      rgba: renderLayerCanvas(W, H - groundY, (ctx) =>
        drawMarioGroundPlatform(ctx, 0, 0, W, H - groundY)
      ),
    },
    {
      name: 'Shadow_Ground',
      left: tomatoCenterX - 65,
      top: groundY - 14,
      width: 130,
      height: 28,
      rgba: renderLayerCanvas(130, 28, (ctx) => drawTomatoShadow(ctx, 65, 14, 46, 0.3)),
    },
    {
      name: 'Tocatto_Body_Red',
      left: tomatoCenterX - 72,
      top: tomatoCenterY - 62,
      width: 144,
      height: 124,
      rgba: renderLayerCanvas(144, 124, (ctx) => drawTomatoRedBody(ctx, 72, 62, 46)),
    },
    {
      name: 'Tocatto_Cat_Head',
      left: tomatoCenterX - 48,
      top: tomatoCenterY - 34,
      width: 96,
      height: 64,
      rgba: renderLayerCanvas(96, 64, (ctx) => drawTomatoCatHead(ctx, 48, 34, 46)),
    },
    {
      name: 'Tocatto_Mouth_Closed',
      left: tomatoCenterX - 24,
      top: tomatoCenterY - 4,
      width: 48,
      height: 24,
      rgba: renderLayerCanvas(48, 24, (ctx) => drawTomatoClosedMouth(ctx, 24, 11.5, 1)),
    },
    {
      name: 'Tocatto_Eyes_Open',
      left: tomatoCenterX - 36,
      top: tomatoCenterY - 22,
      width: 72,
      height: 36,
      visible: true,
      rgba: renderLayerCanvas(72, 36, (ctx) => {
        drawTomatoOpenEye(ctx, 21, 19.5, 'left', 1);
        drawTomatoOpenEye(ctx, 51, 19.5, 'right', 1);
      }),
    },
    {
      name: 'Tocatto_Eyes_Off',
      left: tomatoCenterX - 36,
      top: tomatoCenterY - 22,
      width: 72,
      height: 36,
      visible: false,
      rgba: renderLayerCanvas(72, 36, (ctx) => {
        drawTomatoOffEye(ctx, 21, 19.5, 'left', 1);
        drawTomatoOffEye(ctx, 51, 19.5, 'right', 1);
      }),
    },
    {
      name: 'Tocatto_Stem',
      left: tomatoCenterX - 56,
      top: tomatoCenterY - 82,
      width: 112,
      height: 66,
      rgba: renderLayerCanvas(112, 66, (ctx) => drawTomatoStem(ctx, 56, 40)),
    },
  ];

  return encodePsd({ width: W, height: H, layers });
}

export function buildAdvanced25DRigPsdBytes(): Uint8Array {
  const W = 1280;
  const H = 720;
  const horizonY = 530;
  const tomatoCenterX = 640;
  const tomatoCenterY = 390;

  const layers: PsdLayerInput[] = [
    {
      name: 'Far_Sky_BG',
      left: 0,
      top: 0,
      width: W,
      height: H,
      rgba: renderLayerCanvas(W, H, (ctx) => drawCinematicSkyBackdrop(ctx, W, H)),
    },
    {
      name: 'Far_Mountains',
      left: 0,
      top: horizonY - 220,
      width: W,
      height: 300,
      rgba: renderLayerCanvas(W, 300, (ctx) => drawSeamlessMountainLoop(ctx, W, 220, 0, 'far')),
    },
    {
      name: 'Mid_Mountains',
      left: 0,
      top: horizonY - 190,
      width: W,
      height: 310,
      rgba: renderLayerCanvas(W, 310, (ctx) => drawSeamlessMountainLoop(ctx, W, 190, 0, 'mid')),
    },
    {
      name: 'Hero_Cloud',
      left: tomatoCenterX - 160,
      top: tomatoCenterY + 26,
      width: 320,
      height: 110,
      rgba: renderLayerCanvas(320, 110, (ctx) => drawHeroRidingCloud(ctx, 160, 62, 1.2)),
    },
    {
      name: 'FG_Mist',
      left: 0,
      top: horizonY - 20,
      width: W,
      height: 160,
      rgba: renderLayerCanvas(W, 160, (ctx) => drawMistLayer(ctx, W, 76, 0, 0.52, 0)),
    },
    {
      name: 'FG_Mountains',
      left: 0,
      top: horizonY - 40,
      width: W,
      height: 230,
      rgba: renderLayerCanvas(W, 230, (ctx) => drawSeamlessMountainLoop(ctx, W, 140, 0, 'fg')),
    },
    {
      name: 'Tocatto_Body_Red',
      left: tomatoCenterX - 84,
      top: tomatoCenterY - 72,
      width: 168,
      height: 144,
      rgba: renderLayerCanvas(168, 144, (ctx) => drawTomatoRedBody(ctx, 84, 72, 54)),
    },
    {
      name: 'Tocatto_Cat_Head',
      left: tomatoCenterX - 56,
      top: tomatoCenterY - 40,
      width: 112,
      height: 76,
      rgba: renderLayerCanvas(112, 76, (ctx) => drawTomatoCatHead(ctx, 56, 40, 54)),
    },
    {
      name: 'Tocatto_Mouth_Closed',
      left: tomatoCenterX - 28,
      top: tomatoCenterY - 4,
      width: 56,
      height: 28,
      rgba: renderLayerCanvas(56, 28, (ctx) => drawTomatoClosedMouth(ctx, 28, 13, 1.17)),
    },
    {
      name: 'Tocatto_Eyes_Open',
      left: tomatoCenterX - 42,
      top: tomatoCenterY - 25,
      width: 84,
      height: 42,
      visible: true,
      rgba: renderLayerCanvas(84, 42, (ctx) => {
        drawTomatoOpenEye(ctx, 24, 22, 'left', 1.17);
        drawTomatoOpenEye(ctx, 60, 22, 'right', 1.17);
      }),
    },
    {
      name: 'Tocatto_Eyes_Off',
      left: tomatoCenterX - 42,
      top: tomatoCenterY - 25,
      width: 84,
      height: 42,
      visible: false,
      rgba: renderLayerCanvas(84, 42, (ctx) => {
        drawTomatoOffEye(ctx, 24, 22, 'left', 1.17);
        drawTomatoOffEye(ctx, 60, 22, 'right', 1.17);
      }),
    },
    {
      name: 'Tocatto_Stem',
      left: tomatoCenterX - 64,
      top: tomatoCenterY - 94,
      width: 128,
      height: 74,
      rgba: renderLayerCanvas(128, 74, (ctx) => drawTomatoStem(ctx, 64, 46)),
    },
    {
      name: 'FG_Train_Window',
      left: 0,
      top: 0,
      width: W,
      height: H,
      rgba: renderLayerCanvas(W, H, (ctx) => drawTrainCabinWindowWall(ctx, W, H)),
    },
    {
      name: 'FG_Train_Seats_Straps',
      left: 0,
      top: 0,
      width: W,
      height: H,
      rgba: renderLayerCanvas(W, H, (ctx) => drawTrainForegroundSeatsAndStraps(ctx, W, H, 0)),
    },
  ];

  return encodePsd({ width: W, height: H, layers });
}

export function triggerPsdDownload(kitId: 'basic' | 'advanced'): {
  filename: string;
  byteLength: number;
} {
  const spec = PSD_KITS.find((k) => k.id === kitId) ?? PSD_KITS[0];
  const bytes =
    kitId === 'basic' ? buildBasicTomatoPsdBytes() : buildAdvanced25DRigPsdBytes();

  const bufferCopy = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(bufferCopy).set(bytes);
  const blob = new Blob([bufferCopy], { type: 'image/vnd.adobe.photoshop' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = spec.filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 4000);

  return { filename: spec.filename, byteLength: bytes.byteLength };
}
