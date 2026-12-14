export interface MarioGlyphDef {
  outer: Array<[number, number]>;
  hole?: Array<[number, number]>;
  advance: number; // width units in 0..100 coordinate space
}

// Chunky faceted Super Mario 256-inspired vector glyph definitions (0..100 box)
export const MARIO_GLYPHS: Record<string, MarioGlyphDef> = {
  A: {
    advance: 92,
    outer: [
      [33, 5],
      [67, 5],
      [96, 95],
      [66, 95],
      [60, 74],
      [40, 74],
      [34, 95],
      [4, 95],
    ],
    hole: [
      [50, 27],
      [41, 53],
      [59, 53],
    ],
  },
  E: {
    advance: 84,
    outer: [
      [12, 6],
      [88, 6],
      [85, 29],
      [43, 29],
      [43, 39],
      [78, 39],
      [76, 61],
      [43, 61],
      [43, 72],
      [88, 72],
      [85, 95],
      [12, 95],
    ],
  },
  T: {
    advance: 88,
    outer: [
      [5, 6],
      [95, 6],
      [90, 32],
      [64, 32],
      [64, 95],
      [36, 95],
      [36, 32],
      [10, 32],
    ],
  },
  O: {
    advance: 92,
    outer: [
      [28, 6],
      [72, 6],
      [95, 30],
      [95, 70],
      [72, 95],
      [28, 95],
      [5, 70],
      [5, 30],
    ],
    hole: [
      [42, 34],
      [35, 42],
      [35, 58],
      [42, 66],
      [58, 66],
      [65, 58],
      [65, 42],
      [58, 34],
    ],
  },
  C: {
    advance: 86,
    outer: [
      [30, 6],
      [77, 6],
      [92, 24],
      [70, 39],
      [61, 30],
      [39, 30],
      [32, 38],
      [32, 62],
      [39, 70],
      [61, 70],
      [70, 61],
      [92, 76],
      [77, 95],
      [30, 95],
      [6, 70],
      [6, 30],
    ],
  },
};

export type LetterArtVariant = 'none' | 'tomato-leaf' | 'cat-ears';

export interface PlacedMarioLetter {
  ch: string;
  cx: number;
  cy: number;
  rotDeg: number;
  color: string;
  scale: number;
  art?: LetterArtVariant;
}

// Polygons in glyph-centered [-50..+50] coordinates
export const TOMATO_LEAF_POLY: Array<[number, number]> = [
  [-5, -45],
  [-9, -69],
  [5, -73],
  [6, -48],
  [27, -58],
  [18, -42],
  [26, -34],
  [9, -37],
  [0, -29],
  [-9, -37],
  [-26, -34],
  [-18, -42],
  [-27, -58],
];

export const CAT_EAR_LEFT_POLY: Array<[number, number]> = [
  [-42, -16],
  [-45, -63],
  [-13, -43],
];

export const CAT_EAR_RIGHT_POLY: Array<[number, number]> = [
  [13, -43],
  [45, -63],
  [42, -16],
];

export const CAT_INNER_EAR_LEFT_POLY: Array<[number, number]> = [
  [-36, -26],
  [-38, -50],
  [-20, -39],
];

export const CAT_INNER_EAR_RIGHT_POLY: Array<[number, number]> = [
  [20, -39],
  [38, -50],
  [36, -26],
];

const ROW_TOP_COLORS = ['#049CD8', '#FBD000']; // A (Blue), E (Yellow) — bold dominant AE
const ROW_BOT_COLORS = [
  '#43B047', // T (Green)
  '#E52521', // O (Tomato Red + green leaf)
  '#FBD000', // C (Yellow)
  '#049CD8', // A (Blue)
  '#43B047', // T (Green)
  '#FBD000', // T (Yellow)
  '#E52521', // O (Cat Red + cat ears)
];

const ROW_TOP_TILTS = [-5.0, 4.0];
const ROW_BOT_TILTS = [-4.0, 2.0, -4.5, 2.5, -3.5, 4.0, -2.5];

function layoutWordRow(
  word: string,
  centerY: number,
  scale: number,
  colors: string[],
  tilts: number[],
  tightness = 0.85,
  artMap: Record<number, LetterArtVariant> = {}
): PlacedMarioLetter[] {
  const chars = word.split('');
  const widths = chars.map((ch) => (MARIO_GLYPHS[ch]?.advance ?? 75) * scale * tightness);
  const totalW = widths.reduce((sum, w) => sum + w, 0);
  let cursor = -totalW / 2;

  return chars.map((ch, idx) => {
    const w = widths[idx];
    const cx = cursor + w / 2;
    cursor += w;
    const bounceY = (idx % 2 === 0 ? -1.4 : 1.4) * scale;
    return {
      ch,
      cx,
      cy: centerY + bounceY,
      rotDeg: tilts[idx % tilts.length],
      color: colors[idx % colors.length],
      scale,
      art: artMap[idx] ?? 'none',
    };
  });
}

export function buildStackedMarioLogoLayout(letterSizePx: number): PlacedMarioLetter[] {
  // Designer typographic hierarchy: AE is hero-large (1.16x) above tighter TOCATTO (0.86x)
  const sTop = (letterSizePx * 1.16) / 100;
  const sBot = (letterSizePx * 0.86) / 100;
  const topLetters = layoutWordRow('AE', -letterSizePx * 0.56, sTop, ROW_TOP_COLORS, ROW_TOP_TILTS, 0.86);
  const botLetters = layoutWordRow(
    'TOCATTO',
    letterSizePx * 0.34,
    sBot,
    ROW_BOT_COLORS,
    ROW_BOT_TILTS,
    0.84,
    { 1: 'tomato-leaf', 6: 'cat-ears' }
  );
  return [...topLetters, ...botLetters];
}

export function buildInlineMarioLogoLayout(): {
  letters: PlacedMarioLetter[];
  viewBoxW: number;
  viewBoxH: number;
} {
  const sAe = 0.35; // Larger AE for clear hierarchy even in compact header
  const sWord = 0.285;
  const chars = 'AE TOCATTO'.split('');
  const colors = [
    '#049CD8',
    '#FBD000',
    '#FFFFFF',
    '#43B047',
    '#E52521',
    '#FBD000',
    '#049CD8',
    '#43B047',
    '#FBD000',
    '#E52521',
  ];
  const tilts = [-4.5, 3.8, 0, -4.0, 2.0, -4.5, 2.5, -3.5, 3.8, -2.5];

  let cursor = 10;
  const letters: PlacedMarioLetter[] = [];
  chars.forEach((ch, idx) => {
    if (ch === ' ') {
      cursor += 12;
      return;
    }
    const sc = idx < 2 ? sAe : sWord;
    const adv = (MARIO_GLYPHS[ch]?.advance ?? 75) * sc * 0.85;
    let art: LetterArtVariant = 'none';
    if (idx === 4) art = 'tomato-leaf';
    if (idx === 9) art = 'cat-ears';

    letters.push({
      ch,
      cx: cursor + adv / 2,
      cy: idx < 2 ? 25 + (idx % 2 === 0 ? -0.7 : 0.7) : 27 + (idx % 2 === 0 ? -0.6 : 0.6),
      rotDeg: tilts[idx % tilts.length],
      color: colors[idx % colors.length],
      scale: sc,
      art,
    });
    cursor += adv;
  });

  return {
    letters,
    viewBoxW: Math.ceil(cursor + 12),
    viewBoxH: 50,
  };
}

export function polyToSvgPath(pts: Array<[number, number]>): string {
  return (
    pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x} ${y}`).join(' ') + ' Z'
  );
}

export function glyphToSvgPath(def: MarioGlyphDef): string {
  const ptsToCmds = (pts: Array<[number, number]>) =>
    pts
      .map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x - 50} ${y - 50}`)
      .join(' ') + ' Z';
  let d = ptsToCmds(def.outer);
  if (def.hole) {
    d += ' ' + ptsToCmds(def.hole);
  }
  return d;
}

function tracePolyToCanvas(ctx: CanvasRenderingContext2D, pts: Array<[number, number]>): void {
  ctx.beginPath();
  pts.forEach(([x, y], idx) => {
    if (idx === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.closePath();
}

function traceGlyphToCanvas(ctx: CanvasRenderingContext2D, def: MarioGlyphDef): void {
  ctx.beginPath();
  def.outer.forEach(([x, y], idx) => {
    if (idx === 0) ctx.moveTo(x - 50, y - 50);
    else ctx.lineTo(x - 50, y - 50);
  });
  ctx.closePath();
  if (def.hole) {
    def.hole.forEach(([x, y], idx) => {
      if (idx === 0) ctx.moveTo(x - 50, y - 50);
      else ctx.lineTo(x - 50, y - 50);
    });
    ctx.closePath();
  }
}

function strokeAndFillOrnamentShadowOrOutline(
  ctx: CanvasRenderingContext2D,
  item: PlacedMarioLetter,
  strokeColor: string,
  fillToo: boolean,
  outlineWidth: number
): void {
  if (item.art === 'cat-ears') {
    [CAT_EAR_LEFT_POLY, CAT_EAR_RIGHT_POLY].forEach((poly) => {
      tracePolyToCanvas(ctx, poly);
      ctx.lineWidth = outlineWidth;
      ctx.strokeStyle = strokeColor;
      ctx.stroke();
      if (fillToo) {
        ctx.fillStyle = strokeColor;
        ctx.fill();
      }
    });
  } else if (item.art === 'tomato-leaf') {
    tracePolyToCanvas(ctx, TOMATO_LEAF_POLY);
    ctx.lineWidth = outlineWidth;
    ctx.strokeStyle = strokeColor;
    ctx.stroke();
    if (fillToo) {
      ctx.fillStyle = strokeColor;
      ctx.fill();
    }
  }
}

export function drawStackedMarioLogoCanvas(
  ctx: CanvasRenderingContext2D,
  letterSizePx: number
): { bottomEdgeY: number } {
  const letters = buildStackedMarioLogoLayout(letterSizePx);
  const shadowOffX = Math.max(3, letterSizePx * 0.08);
  const shadowOffY = Math.max(4, letterSizePx * 0.105);
  const outlineWidth = 18; // in 0..100 glyph space

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Pass 1: Unified solid black 3D drop shadow behind entire wordmark + O ornaments
  letters.forEach((item) => {
    const def = MARIO_GLYPHS[item.ch];
    if (!def) return;
    ctx.save();
    ctx.translate(item.cx + shadowOffX, item.cy + shadowOffY);
    ctx.rotate((item.rotDeg * Math.PI) / 180);
    ctx.scale(item.scale, item.scale);
    strokeAndFillOrnamentShadowOrOutline(ctx, item, '#0D1017', true, outlineWidth);
    traceGlyphToCanvas(ctx, def);
    ctx.lineWidth = outlineWidth;
    ctx.strokeStyle = '#0D1017';
    ctx.stroke();
    ctx.fillStyle = '#0D1017';
    ctx.fill('evenodd');
    ctx.restore();
  });

  // Pass 2: Merged crisp black outlines
  letters.forEach((item) => {
    const def = MARIO_GLYPHS[item.ch];
    if (!def) return;
    ctx.save();
    ctx.translate(item.cx, item.cy);
    ctx.rotate((item.rotDeg * Math.PI) / 180);
    ctx.scale(item.scale, item.scale);
    strokeAndFillOrnamentShadowOrOutline(ctx, item, '#11141C', false, outlineWidth);
    traceGlyphToCanvas(ctx, def);
    ctx.lineWidth = outlineWidth;
    ctx.strokeStyle = '#11141C';
    ctx.stroke();
    ctx.restore();
  });

  // Pass 3: Vibrant Mario primary fills + Tomato Leaf & Cat Ears art on the two O's
  letters.forEach((item) => {
    const def = MARIO_GLYPHS[item.ch];
    if (!def) return;
    ctx.save();
    ctx.translate(item.cx, item.cy);
    ctx.rotate((item.rotDeg * Math.PI) / 180);
    ctx.scale(item.scale, item.scale);

    // Draw cat ears behind the O body so they blend seamlessly into the top facets
    if (item.art === 'cat-ears') {
      [CAT_EAR_LEFT_POLY, CAT_EAR_RIGHT_POLY].forEach((poly) => {
        tracePolyToCanvas(ctx, poly);
        ctx.fillStyle = item.color;
        ctx.fill();
      });
      [CAT_INNER_EAR_LEFT_POLY, CAT_INNER_EAR_RIGHT_POLY].forEach((poly) => {
        tracePolyToCanvas(ctx, poly);
        ctx.fillStyle = '#F7A8B8';
        ctx.fill();
      });
    }

    traceGlyphToCanvas(ctx, def);
    ctx.fillStyle = item.color;
    ctx.fill('evenodd');

    // Draw green tomato calyx/leaf crown cleanly sitting on top of the Tomato O
    if (item.art === 'tomato-leaf') {
      tracePolyToCanvas(ctx, TOMATO_LEAF_POLY);
      ctx.lineWidth = 10;
      ctx.strokeStyle = '#11141C';
      ctx.stroke();
      ctx.fillStyle = '#43B047';
      ctx.fill();
    }

    ctx.restore();
  });

  ctx.restore();

  return {
    bottomEdgeY: letterSizePx * 0.34 + letterSizePx * 0.86 * 0.5 + shadowOffY,
  };
}
