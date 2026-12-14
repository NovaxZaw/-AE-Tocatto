export type AnchorMode = 'bottom' | 'center';

export type EasePresetId = 'linear' | 'easy-ease' | 'snappy-bounce' | 'custom';

export interface BezierEaseHandles {
  outX: number; // 0.05..0.95 (first control handle X)
  outY: number; // 0..1.35 (first control handle Y)
  inX: number; // 0.05..0.95 (second control handle X)
  inY: number; // -0.35..1.2 (second control handle Y)
}

export interface BasicMotionParams {
  bounceHeight: number; // 0 to 160 px
  squashAmount: number; // 0 to 45 %
  rotationDeg: number; // -360 to 360 deg
  minOpacity: number; // 10 to 100 %
  posOffsetX: number; // -180 to 180 px
  arcCurveX: number; // -120 to 120 px (spatial Bezier handle bend at apex)
  anchorMode: AnchorMode;
  easeHandles: BezierEaseHandles;
  pipeWarp?: boolean; // Mario Pipe Warp combo at end of scene
  pipeX?: number; // Target X of Mario pipe on stage (default 175)
  pipeRimHeight?: number; // Height of Mario pipe rim above ground (default 86)
}

export interface EvaluatedTomatoFrame {
  x: number;
  yOffset: number; // negative = up in screen space
  scaleX: number; // percentage, e.g. 100
  scaleY: number; // percentage, e.g. 100
  rotationDeg: number;
  opacity: number; // 0 to 100
  phaseLabel: 'Contact' | 'Rising' | 'Apex' | 'Falling' | 'Pipe Warp';
  isEnteringPipe?: boolean;
}

export interface BasicMotionKeyframe {
  id: string;
  label: string;
  t: number; // 0..1 normalized position along the 3.5s timeline
  x: number; // horizontal offset in px from canvas center
  yOffset: number; // vertical offset in px (negative = up)
  scaleX: number; // percentage
  scaleY: number; // percentage
  rotationDeg: number; // degrees
  opacity: number; // 0..100 %
  isEnteringPipe?: boolean;
}

export const DEFAULT_PIPE_WARP_KEYFRAMES: BasicMotionKeyframe[] = [
  {
    id: 'kf-start',
    label: 'Start',
    t: 0.0,
    x: -165,
    yOffset: 0,
    scaleX: 112,
    scaleY: 89,
    rotationDeg: 0,
    opacity: 100,
  },
  {
    id: 'kf-jump-1',
    label: 'Jump 1',
    t: 0.195,
    x: -90,
    yOffset: -104,
    scaleX: 100,
    scaleY: 100,
    rotationDeg: 0,
    opacity: 100,
  },
  {
    id: 'kf-land-1',
    label: 'Hop Land',
    t: 0.39,
    x: -15,
    yOffset: 0,
    scaleX: 116,
    scaleY: 86,
    rotationDeg: 0,
    opacity: 100,
  },
  {
    id: 'kf-jump-2',
    label: 'Jump 2 Flip',
    t: 0.62,
    x: 102,
    yOffset: -148,
    scaleX: 100,
    scaleY: 100,
    rotationDeg: 220,
    opacity: 100,
  },
  {
    id: 'kf-pipe-rim',
    label: 'Pipe Rim',
    t: 0.765,
    x: 175,
    yOffset: -86,
    scaleX: 108,
    scaleY: 93,
    rotationDeg: 360,
    opacity: 100,
    isEnteringPipe: true,
  },
  {
    id: 'kf-pipe-warp',
    label: 'Pipe Warp',
    t: 0.95,
    x: 175,
    yOffset: -2,
    scaleX: 84,
    scaleY: 102,
    rotationDeg: 360,
    opacity: 0,
    isEnteringPipe: true,
  },
];

export const EASE_PRESETS: Record<Exclude<EasePresetId, 'custom'>, BezierEaseHandles> = {
  linear: { outX: 0.33, outY: 0.33, inX: 0.67, inY: 0.67 },
  'easy-ease': { outX: 0.33, outY: 0.0, inX: 0.67, inY: 1.0 },
  'snappy-bounce': { outX: 0.16, outY: 0.88, inX: 0.3, inY: 1.0 },
};

export function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function cubicBezierSample(p0: number, p1: number, p2: number, p3: number, u: number): number {
  const inv = 1 - u;
  return (
    inv * inv * inv * p0 +
    3 * inv * inv * u * p1 +
    3 * inv * u * u * p2 +
    u * u * u * p3
  );
}

/**
 * Evaluates a cubic Bezier easing curve matching After Effects' Graph Editor handles:
 * P0 = (0, 0), P1 = (outX, outY), P2 = (inX, inY), P3 = (1, 1).
 * Uses binary search to solve x(u) = t, then returns y(u).
 */
export function evaluateCubicBezierEase(tInput: number, handles: BezierEaseHandles): number {
  const t = clamp(tInput, 0, 1);
  if (t <= 0) return 0;
  if (t >= 1) return 1;

  const x1 = clamp(handles.outX, 0.01, 0.99);
  const x2 = clamp(handles.inX, 0.01, 0.99);
  const y1 = handles.outY;
  const y2 = handles.inY;

  let lo = 0;
  let hi = 1;
  let u = t;

  for (let i = 0; i < 16; i++) {
    u = (lo + hi) * 0.5;
    const x = cubicBezierSample(0, x1, x2, 1, u);
    if (Math.abs(x - t) < 1e-4) break;
    if (x < t) lo = u;
    else hi = u;
  }

  return cubicBezierSample(0, y1, y2, 1, u);
}

/**
 * Evaluates a user-editable keyframe track for Tocatto across normalized time t in [0, 1].
 * Applies animation principles: smooth parabolic gravity arcs, velocity-driven takeoff/fall
 * stretch (never snapping at the apex), and continuous angular momentum during mid-air flips.
 */
export function evaluateKeyframedTomatoMotion(
  tInput: number,
  keyframes: BasicMotionKeyframe[],
  easeHandles: BezierEaseHandles = EASE_PRESETS['easy-ease']
): EvaluatedTomatoFrame {
  const sorted = [...keyframes].sort((a, b) => a.t - b.t);
  if (sorted.length === 0) {
    return {
      x: 0,
      yOffset: 0,
      scaleX: 100,
      scaleY: 100,
      rotationDeg: 0,
      opacity: 100,
      phaseLabel: 'Contact',
      isEnteringPipe: false,
    };
  }

  const t = ((tInput % 1) + 1) % 1;
  const first = sorted[0];
  const last = sorted[sorted.length - 1];

  if (t <= first.t) {
    return {
      x: Number(first.x.toFixed(1)) || 0,
      yOffset: Number(first.yOffset.toFixed(1)) || 0,
      scaleX: Number(first.scaleX.toFixed(1)) || 0,
      scaleY: Number(first.scaleY.toFixed(1)) || 0,
      rotationDeg: Number(first.rotationDeg.toFixed(1)) || 0,
      opacity: Number(first.opacity.toFixed(1)) || 0,
      phaseLabel: Math.abs(first.yOffset) <= 4 ? 'Contact' : 'Apex',
      isEnteringPipe: Boolean(first.isEnteringPipe && sorted.length === 1),
    };
  }

  if (t >= last.t) {
    return {
      x: Number(last.x.toFixed(1)) || 0,
      yOffset: Number(last.yOffset.toFixed(1)) || 0,
      scaleX: Number(last.scaleX.toFixed(1)) || 0,
      scaleY: Number(last.scaleY.toFixed(1)) || 0,
      rotationDeg: Number(last.rotationDeg.toFixed(1)) || 0,
      opacity: Number(last.opacity.toFixed(1)) || 0,
      phaseLabel: last.isEnteringPipe
        ? 'Pipe Warp'
        : Math.abs(last.yOffset) <= 4
          ? 'Contact'
          : 'Apex',
      isEnteringPipe: Boolean(last.isEnteringPipe),
    };
  }

  let segIdx = 0;
  for (let i = 0; i < sorted.length - 1; i++) {
    if (t >= sorted[i].t && t <= sorted[i + 1].t) {
      segIdx = i;
      break;
    }
  }
  const k0 = sorted[segIdx];
  const k1 = sorted[segIdx + 1];
  const kPrev = segIdx > 0 ? sorted[segIdx - 1] : null;
  const kNext = segIdx + 2 < sorted.length ? sorted[segIdx + 2] : null;

  const span = Math.max(1e-4, k1.t - k0.t);
  const rawU = clamp((t - k0.t) / span, 0, 1);
  const isLinear =
    Math.abs(easeHandles.outX - easeHandles.outY) < 0.03 &&
    Math.abs(easeHandles.inX - easeHandles.inY) < 0.03;
  const easedU = isLinear ? rawU : evaluateCubicBezierEase(rawU, easeHandles);

  const enteringPipe = Boolean(k0.isEnteringPipe && k1.isEnteringPipe);
  const isRising = k1.yOffset < k0.yOffset - 6;
  const isFalling = k1.yOffset > k0.yOffset + 6 && !enteringPipe;

  // True quadratic gravity curve for vertical arcs (C1 zero-slope hang time at every apex)
  let yWeight = easedU;
  if (!isLinear && !enteringPipe) {
    if (isRising) {
      yWeight = 1 - Math.pow(1 - rawU, 2);
    } else if (isFalling) {
      yWeight = rawU * rawU;
    }
  }

  // Smooth horizontal carry across airborne arcs so curve jumps form clean, kink-free parabolas
  let xWeight = rawU;
  if (enteringPipe || (!isLinear && !isRising && !isFalling)) {
    xWeight = easedU;
  }
  const x = lerp(k0.x, k1.x, xWeight);
  const yOffset = lerp(k0.yOffset, k1.yOffset, yWeight);

  // Squash & Stretch following velocity:
  // Ground contact squash eases smoothly into velocity stretch mid-flight, then relaxes cleanly at apex!
  let baseScaleX = lerp(k0.scaleX, k1.scaleX, isLinear ? rawU : easedU);
  let baseScaleY = lerp(k0.scaleY, k1.scaleY, isLinear ? rawU : easedU);

  if (!isLinear && !enteringPipe && (isRising || isFalling)) {
    // Stretch gently near the fast takeoff / landing portion without distorting the weightless apex
    const velPulse = isRising
      ? Math.sin(rawU * Math.PI) * (1 - rawU * 0.45)
      : Math.sin(rawU * Math.PI) * (0.55 + rawU * 0.45);
    const jumpHeight = Math.abs(k1.yOffset - k0.yOffset);
    const stretchFactor = clamp((jumpHeight / 155) * 0.085, 0, 0.09) * velPulse;
    baseScaleY *= 1 + stretchFactor;
    baseScaleX *= 1 / (1 + stretchFactor);
  }

  // Continuous mid-air rotation: never stall angular momentum to 0°/s at an airborne flip peak!
  let rotWeight = easedU;
  if (!isLinear && !enteringPipe) {
    const continuesFromPrev =
      kPrev !== null &&
      k0.yOffset < -20 &&
      Math.sign(k0.rotationDeg - kPrev.rotationDeg) ===
        Math.sign(k1.rotationDeg - k0.rotationDeg) &&
      k1.rotationDeg !== k0.rotationDeg;
    const continuesToNext =
      kNext !== null &&
      k1.yOffset < -20 &&
      Math.sign(kNext.rotationDeg - k1.rotationDeg) ===
        Math.sign(k1.rotationDeg - k0.rotationDeg) &&
      k1.rotationDeg !== k0.rotationDeg;

    if (continuesFromPrev && continuesToNext) {
      rotWeight = rawU;
    } else if (continuesToNext) {
      // Ease out of takeoff into steady mid-air spin
      rotWeight = 1 - Math.cos(rawU * (Math.PI / 2));
    } else if (continuesFromPrev) {
      // Steady mid-air spin easing smoothly into landing
      rotWeight = Math.sin(rawU * (Math.PI / 2));
    }
  }

  const rotationDeg = lerp(k0.rotationDeg, k1.rotationDeg, rotWeight);
  const opacityWeight = enteringPipe ? Math.pow(easedU, 1.35) : easedU;
  const opacity = lerp(k0.opacity, k1.opacity, opacityWeight);

  let phaseLabel: EvaluatedTomatoFrame['phaseLabel'] = 'Contact';
  if (enteringPipe) {
    phaseLabel = 'Pipe Warp';
  } else if (Math.abs(yOffset) <= 4) {
    phaseLabel = 'Contact';
  } else if (isRising) {
    phaseLabel = rawU > 0.78 ? 'Apex' : 'Rising';
  } else if (isFalling) {
    phaseLabel = rawU < 0.22 ? 'Apex' : 'Falling';
  } else {
    phaseLabel = 'Apex';
  }

  return {
    x: Number(x.toFixed(1)) || 0,
    yOffset: Number(yOffset.toFixed(1)) || 0,
    scaleX: Number(baseScaleX.toFixed(1)) || 0,
    scaleY: Number(baseScaleY.toFixed(1)) || 0,
    rotationDeg: Number(rotationDeg.toFixed(1)) || 0,
    opacity: Number(opacity.toFixed(1)) || 0,
    phaseLabel,
    isEnteringPipe: enteringPipe,
  };
}

/**
 * Evaluates a beginner-friendly bouncing tomato loop at normalized time t in [0, 1].
 * - Standard mode: Uses After Effects Bezier Ease handles on rising/falling + Squash & Stretch.
 * - Mario Pipe Warp mode (`pipeWarp: true`): Two jumps across the stage (hop + flip jump)
 *   then disappears down into the Mario Pipe with Opacity (T).
 */
export function evaluateBasicTomatoMotion(
  tInput: number,
  params: BasicMotionParams
): EvaluatedTomatoFrame {
  const t = ((tInput % 1) + 1) % 1;
  const squashFactor = clamp(params.squashAmount, 0, 50) / 100;

  if (params.pipeWarp) {
    const startX = params.posOffsetX;
    const targetPipeX = params.pipeX ?? 175;
    const midX = lerp(startX, targetPipeX, 0.44);
    const pipeRimH = params.pipeRimHeight ?? 86;
    const hop1Peak = Math.max(70, params.bounceHeight * 0.76);
    const hop2Peak = Math.max(params.bounceHeight, pipeRimH + 58);

    const kfs: BasicMotionKeyframe[] = [
      {
        id: 'kf-start',
        label: 'Start',
        t: 0.0,
        x: startX,
        yOffset: 0,
        scaleX: Number(((100 * 100) / Math.max(45, 100 * (1 - squashFactor * 0.85))).toFixed(1)),
        scaleY: Number((100 * (1 - squashFactor * 0.85)).toFixed(1)),
        rotationDeg: 0,
        opacity: 100,
      },
      {
        id: 'kf-jump-1',
        label: 'Jump 1',
        t: 0.195,
        x: lerp(startX, midX, 0.5),
        yOffset: -hop1Peak,
        scaleX: Number(((100 * 100) / Math.max(58, 100 * (1 + squashFactor * 0.4))).toFixed(1)),
        scaleY: Number((100 * (1 + squashFactor * 0.4)).toFixed(1)),
        rotationDeg: 0,
        opacity: lerp(100, clamp(params.minOpacity, 10, 100), 0.5),
      },
      {
        id: 'kf-land-1',
        label: 'Hop Land',
        t: 0.39,
        x: midX,
        yOffset: 0,
        scaleX: Number(((100 * 100) / Math.max(45, 100 * (1 - squashFactor))).toFixed(1)),
        scaleY: Number((100 * (1 - squashFactor)).toFixed(1)),
        rotationDeg: 0,
        opacity: 100,
      },
      {
        id: 'kf-jump-2',
        label: 'Jump 2 Flip',
        t: 0.62,
        x: lerp(midX, targetPipeX, 0.613),
        yOffset: -hop2Peak,
        scaleX: Number(((100 * 100) / Math.max(58, 100 * (1 + squashFactor * 0.45))).toFixed(1)),
        scaleY: Number((100 * (1 + squashFactor * 0.45)).toFixed(1)),
        rotationDeg: params.rotationDeg * 0.613,
        opacity: clamp(params.minOpacity, 10, 100),
      },
      {
        id: 'kf-pipe-rim',
        label: 'Pipe Rim',
        t: 0.765,
        x: targetPipeX,
        yOffset: -pipeRimH,
        scaleX: Number(((100 * 100) / Math.max(50, 100 * (1 - squashFactor * 0.55))).toFixed(1)),
        scaleY: Number((100 * (1 - squashFactor * 0.55)).toFixed(1)),
        rotationDeg: params.rotationDeg,
        opacity: 100,
        isEnteringPipe: true,
      },
      {
        id: 'kf-pipe-warp',
        label: 'Pipe Warp',
        t: 0.95,
        x: targetPipeX,
        yOffset: -pipeRimH + 84,
        scaleX: 76,
        scaleY: 104,
        rotationDeg: params.rotationDeg,
        opacity: 0,
        isEnteringPipe: true,
      },
    ];

    return evaluateKeyframedTomatoMotion(t, kfs, params.easeHandles);
  }

  const contactWindow = 0.1;
  let arcT = 0;
  let verticalEase = 0;
  let velocityNorm = 0;

  if (t >= contactWindow && t <= 1 - contactWindow) {
    arcT = (t - contactWindow) / (1 - 2 * contactWindow); // 0..1

    if (arcT <= 0.5) {
      // Rising half: 0 -> 1 eased by user's Bezier handles
      const halfT = arcT * 2;
      const eased = evaluateCubicBezierEase(halfT, params.easeHandles);
      verticalEase = eased;
      const dtStep = 0.02;
      const easedNext = evaluateCubicBezierEase(Math.min(1, halfT + dtStep), params.easeHandles);
      velocityNorm = clamp(Math.abs(easedNext - eased) / dtStep / 1.8, 0, 1.4);
    } else {
      // Falling half: mirrored descent 1 -> 0
      const halfT = (1 - arcT) * 2;
      const eased = evaluateCubicBezierEase(halfT, params.easeHandles);
      verticalEase = eased;
      const dtStep = 0.02;
      const easedPrev = evaluateCubicBezierEase(Math.min(1, halfT + dtStep), params.easeHandles);
      velocityNorm = clamp(Math.abs(easedPrev - eased) / dtStep / 1.8, 0, 1.4);
    }
  }

  const yOffset = -params.bounceHeight * verticalEase;

  // Squash & Stretch (volume preservation: scaleX * scaleY ~ 10000)
  let scaleY = 100;
  let scaleX = 100;

  if (t < contactWindow || t > 1 - contactWindow) {
    const distFromEdge = t < contactWindow ? t / contactWindow : (1 - t) / contactWindow;
    const contactWeight = Math.cos(distFromEdge * (Math.PI / 2));
    scaleY = 100 * (1 - squashFactor * contactWeight);
    scaleX = (100 * 100) / Math.max(45, scaleY);
  } else {
    const stretchIntensity = squashFactor * 0.55 * velocityNorm;
    scaleY = 100 * (1 + stretchIntensity);
    scaleX = (100 * 100) / Math.max(55, scaleY);
  }

  const rotationDeg =
    t >= contactWindow && t <= 1 - contactWindow ? params.rotationDeg * arcT : 0;

  const opacity = lerp(100, clamp(params.minOpacity, 0, 100), clamp(verticalEase, 0, 1));

  // Spatial Motion Path Bezier curve bend: peaks smoothly at verticalEase
  const x = params.posOffsetX + (params.arcCurveX || 0) * clamp(verticalEase, 0, 1.2);

  let phaseLabel: EvaluatedTomatoFrame['phaseLabel'] = 'Contact';
  if (t >= contactWindow && t < 0.42) phaseLabel = 'Rising';
  else if (t >= 0.42 && t <= 0.58) phaseLabel = 'Apex';
  else if (t > 0.58 && t <= 1 - contactWindow) phaseLabel = 'Falling';

  return {
    x: Number(x.toFixed(1)),
    yOffset: Number(yOffset.toFixed(1)),
    scaleX: Number(scaleX.toFixed(1)),
    scaleY: Number(scaleY.toFixed(1)),
    rotationDeg: Number(rotationDeg.toFixed(1)),
    opacity: Number(opacity.toFixed(1)),
    phaseLabel,
    isEnteringPipe: false,
  };
}

export interface ParallaxLayerSpec {
  id: string;
  name: string;
  zDepth: number;
}

export interface ProjectedParallaxLayer {
  id: string;
  name: string;
  zDepth: number;
  screenOffsetX: number;
  scaleFactor: number;
  parallaxRatio: number;
}

export function projectParallaxLayer(
  cameraPanX: number,
  layer: ParallaxLayerSpec,
  focalLength = 600
): ProjectedParallaxLayer {
  const distance = Math.max(120, focalLength + layer.zDepth);
  const ratio = focalLength / distance;
  const screenOffsetX = -cameraPanX * ratio;

  return {
    id: layer.id,
    name: layer.name,
    zDepth: layer.zDepth,
    screenOffsetX: Number(screenOffsetX.toFixed(1)),
    scaleFactor: Number(ratio.toFixed(3)),
    parallaxRatio: Number(ratio.toFixed(2)),
  };
}

export interface NullControlInput {
  isLinked: boolean;
  nullX: number;
  nullY: number;
  nullScalePct: number;
}

export function applyNullObjectToFrame(
  frame: EvaluatedTomatoFrame,
  nullCtrl: NullControlInput
): EvaluatedTomatoFrame {
  if (!nullCtrl.isLinked) return frame;
  const s = clamp(nullCtrl.nullScalePct, 50, 160) / 100;
  return {
    ...frame,
    x: Number((nullCtrl.nullX + frame.x * s).toFixed(1)),
    yOffset: Number((nullCtrl.nullY + frame.yOffset * s).toFixed(1)),
    scaleX: Number((frame.scaleX * s).toFixed(1)),
    scaleY: Number((frame.scaleY * s).toFixed(1)),
  };
}

export interface Camera3DRigInput {
  nullPanX: number; // horizontal camera truck via Camera_Null
  nullBoomY: number; // vertical camera boom via Camera_Null
  nullPushZ: number; // +Z dolly push-in zoom toward Tomato-Cat
  nullTiltDeg: number; // slight Z camera roll via Camera_Null
  focalLength?: number;
}

export interface Projected3DCameraLayer {
  id: string;
  name: string;
  zDepth: number;
  screenOffsetX: number;
  screenOffsetY: number;
  perspectiveScale: number;
  baseScale: number;
  zoomGrowthRatio: number;
  blurPx: number;
}

/**
 * Evaluates an After Effects 3D Camera parented to a 3D Null Object (Camera_Null).
 * Pushing forward (+nullPushZ) zooms close objects MUCH faster than far clouds!
 */
export function project3DCameraLayer(
  cam: Camera3DRigInput,
  layer: ParallaxLayerSpec,
  enable3D = true
): Projected3DCameraLayer {
  const focal = cam.focalLength ?? 600;
  const effectiveZ = enable3D ? layer.zDepth : 0;
  const baseDistance = Math.max(110, focal + effectiveZ);
  const currentDistance = Math.max(110, baseDistance - (enable3D ? cam.nullPushZ : 0));

  const baseScale = focal / baseDistance;
  const perspectiveScale = focal / currentDistance;
  // Relative size multiplier compared to neutral Z=0 push
  const zoomGrowthRatio = enable3D
    ? perspectiveScale / baseScale
    : Math.max(0.45, 1 + cam.nullPushZ / focal);

  const screenOffsetX = -cam.nullPanX * perspectiveScale;
  const screenOffsetY = -cam.nullBoomY * perspectiveScale;
  const blurPx = enable3D
    ? clamp((Math.abs(effectiveZ) / 900) * 1.6, 0, 2.2)
    : 0;

  return {
    id: layer.id,
    name: layer.name,
    zDepth: effectiveZ,
    screenOffsetX: Number(screenOffsetX.toFixed(1)),
    screenOffsetY: Number(screenOffsetY.toFixed(1)),
    perspectiveScale: Number(perspectiveScale.toFixed(3)),
    baseScale: Number(baseScale.toFixed(3)),
    zoomGrowthRatio: Number(zoomGrowthRatio.toFixed(3)),
    blurPx: Number(blurPx.toFixed(2)),
  };
}

export interface CameraDOFInput {
  layerZ: number;
  cameraPushZ: number;
  focusPlaneZ?: number;
  focalLength?: number;
  aperture?: number; // 0..100
  enableDOF?: boolean;
}

export interface EvaluatedCameraDOF {
  blurPx: number;
  focusDistance: number;
  layerDistance: number;
  isInFocus: boolean;
}

/**
 * Evaluates After Effects 3D Camera Depth of Field (DOF) optical blur radius.
 * Objects sitting on focusPlaneZ (Hero_Cloud + Tomato-Cat at Z = 0) stay sharp (0px blur),
 * while foreground train elements and distant mountains defocus smoothly as aperture increases
 * or as the camera pushes closer to the focal subject.
 */
export function evaluateCameraDepthOfField(input: CameraDOFInput): EvaluatedCameraDOF {
  const focal = input.focalLength ?? 600;
  const focusZ = input.focusPlaneZ ?? 0;
  const aperture = clamp(input.aperture ?? 70, 0, 100);
  const enableDOF = input.enableDOF ?? true;

  const focusDistance = Math.max(120, focal + focusZ - input.cameraPushZ);
  const layerDistance = Math.max(55, focal + input.layerZ - input.cameraPushZ);

  if (!enableDOF || aperture <= 0) {
    return {
      blurPx: 0,
      focusDistance: Number(focusDistance.toFixed(1)),
      layerDistance: Number(layerDistance.toFixed(1)),
      isInFocus: true,
    };
  }

  const ratioDiff = Math.abs(layerDistance - focusDistance) / focusDistance;
  const rawBlur = ratioDiff * (aperture / 100) * 6.8;
  const blurPx = Number(clamp(rawBlur, 0, 12).toFixed(2));

  return {
    blurPx,
    focusDistance: Number(focusDistance.toFixed(1)),
    layerDistance: Number(layerDistance.toFixed(1)),
    isInFocus: blurPx < 0.35,
  };
}

export interface RigStateInput {
  t: number;
  isParented: boolean;
  stemFollowThrough: number;
  headTiltDeg: number;
  anchorMode: AnchorMode;
}

export interface RigPartTransform {
  x: number;
  y: number;
  scaleX: number;
  scaleY: number;
  rotationDeg: number;
}

export interface EvaluatedTomatoRig {
  body: RigPartTransform;
  eyes: RigPartTransform;
  mouth: RigPartTransform;
  stem: RigPartTransform;
}

export function evaluateTomatoRig(input: RigStateInput): EvaluatedTomatoRig {
  const frame = evaluateBasicTomatoMotion(input.t, {
    bounceHeight: 96,
    squashAmount: 24,
    rotationDeg: 0,
    minOpacity: 100,
    posOffsetX: 0,
    arcCurveX: 0,
    anchorMode: input.anchorMode,
    easeHandles: EASE_PRESETS['easy-ease'],
  });

  const bodyTilt = Math.sin(input.t * Math.PI * 2) * input.headTiltDeg * 0.4;
  const body: RigPartTransform = {
    x: frame.x,
    y: frame.yOffset,
    scaleX: frame.scaleX / 100,
    scaleY: frame.scaleY / 100,
    rotationDeg: Number(bodyTilt.toFixed(1)),
  };

  if (!input.isParented) {
    return {
      body,
      eyes: { x: 0, y: 0, scaleX: 1, scaleY: 1, rotationDeg: 0 },
      mouth: { x: 0, y: 0, scaleX: 1, scaleY: 1, rotationDeg: 0 },
      stem: { x: 0, y: 0, scaleX: 1, scaleY: 1, rotationDeg: 0 },
    };
  }

  const delayedT = input.t - 0.06 * clamp(input.stemFollowThrough, 0, 1);
  const stemLagFrame = evaluateBasicTomatoMotion(delayedT, {
    bounceHeight: 96,
    squashAmount: 24,
    rotationDeg: 0,
    minOpacity: 100,
    posOffsetX: 0,
    arcCurveX: 0,
    anchorMode: input.anchorMode,
    easeHandles: EASE_PRESETS['easy-ease'],
  });

  const stemLagY = (stemLagFrame.yOffset - frame.yOffset) * 0.35 * input.stemFollowThrough;
  const stemWiggle =
    Math.sin((input.t - 0.1) * Math.PI * 2) * 14 * input.stemFollowThrough + bodyTilt * 1.4;

  return {
    body,
    eyes: {
      x: body.x,
      y: body.y,
      scaleX: body.scaleX,
      scaleY: body.scaleY,
      rotationDeg: body.rotationDeg,
    },
    mouth: {
      x: body.x,
      y: body.y,
      scaleX: body.scaleX,
      scaleY: body.scaleY,
      rotationDeg: body.rotationDeg,
    },
    stem: {
      x: body.x,
      y: Number((body.y + stemLagY).toFixed(1)),
      scaleX: body.scaleX,
      scaleY: body.scaleY,
      rotationDeg: Number(stemWiggle.toFixed(1)),
    },
  };
}

export interface ParallaxKeyframe {
  id: string;
  label: string;
  t: number; // normalized 0..1 across 9s timeline
  pushZ: number;
  panX: number;
  boomY: number;
  tiltDeg: number;
  dofAperture: number;
}

export const DEFAULT_PARALLAX_KEYFRAMES: ParallaxKeyframe[] = [
  {
    id: 'kf-train',
    label: 'Train Car',
    t: 0,
    pushZ: -195,
    panX: 0,
    boomY: 6,
    tiltDeg: 0,
    dofAperture: 78,
  },
  {
    id: 'kf-window',
    label: 'Window',
    t: 0.34,
    pushZ: -15,
    panX: 12,
    boomY: 3,
    tiltDeg: 0.4,
    dofAperture: 78,
  },
  {
    id: 'kf-outside',
    label: 'Outside',
    t: 0.62,
    pushZ: 240,
    panX: 0,
    boomY: 0,
    tiltDeg: 0,
    dofAperture: 85,
  },
  {
    id: 'kf-return',
    label: 'Return',
    t: 1,
    pushZ: -195,
    panX: 0,
    boomY: 6,
    tiltDeg: 0,
    dofAperture: 78,
  },
];

export function evaluate25DKeyframedCamera(
  tInput: number,
  keyframes: ParallaxKeyframe[],
  easeMode: 'easy-ease' | 'linear' = 'easy-ease'
): {
  camRig: Camera3DRigInput;
  dofAperture: number;
  activeSegmentIndex: number;
} {
  const sorted = [...keyframes].sort((a, b) => a.t - b.t);
  if (sorted.length === 0) {
    return {
      camRig: {
        nullPanX: 0,
        nullBoomY: 0,
        nullPushZ: -195,
        nullTiltDeg: 0,
        focalLength: 600,
      },
      dofAperture: 78,
      activeSegmentIndex: 0,
    };
  }

  const t = clamp(tInput, 0, 1);
  if (t <= sorted[0].t || sorted.length === 1) {
    const first = sorted[0];
    return {
      camRig: {
        nullPanX: first.panX,
        nullBoomY: first.boomY,
        nullPushZ: first.pushZ,
        nullTiltDeg: first.tiltDeg,
        focalLength: 600,
      },
      dofAperture: first.dofAperture,
      activeSegmentIndex: 0,
    };
  }

  const last = sorted[sorted.length - 1];
  if (t >= last.t) {
    return {
      camRig: {
        nullPanX: last.panX,
        nullBoomY: last.boomY,
        nullPushZ: last.pushZ,
        nullTiltDeg: last.tiltDeg,
        focalLength: 600,
      },
      dofAperture: last.dofAperture,
      activeSegmentIndex: sorted.length - 1,
    };
  }

  let segIdx = 0;
  for (let i = 0; i < sorted.length - 1; i++) {
    if (t >= sorted[i].t && t <= sorted[i + 1].t) {
      segIdx = i;
      break;
    }
  }

  const kfA = sorted[segIdx];
  const kfB = sorted[segIdx + 1];
  const span = Math.max(0.0001, kfB.t - kfA.t);
  const rawU = clamp((t - kfA.t) / span, 0, 1);
  const easedU =
    easeMode === 'linear'
      ? rawU
      : evaluateCubicBezierEase(rawU, EASE_PRESETS['easy-ease']);

  return {
    camRig: {
      nullPanX: Number(lerp(kfA.panX, kfB.panX, easedU).toFixed(1)),
      nullBoomY: Number(lerp(kfA.boomY, kfB.boomY, easedU).toFixed(1)),
      nullPushZ: Number(lerp(kfA.pushZ, kfB.pushZ, easedU).toFixed(1)),
      nullTiltDeg: Number(lerp(kfA.tiltDeg, kfB.tiltDeg, easedU).toFixed(2)),
      focalLength: 600,
    },
    dofAperture: Math.round(lerp(kfA.dofAperture, kfB.dofAperture, easedU)),
    activeSegmentIndex: segIdx,
  };
}

export interface IntroCameraTiltState {
  tiltProgress: number;
  titleOpacity: number;
  titleScale: number;
  bylineOpacity: number;
  loopElapsedSec: number;
}

export function evaluateIntroCameraTilt(elapsedSec: number): IntroCameraTiltState {
  const safeT = Math.max(0, elapsedSec);
  const panDelay = 0.28;
  const panDuration = 1.92;
  const u = clamp((safeT - panDelay) / panDuration, 0, 1);
  // Smooth ease-in-out cubic camera pan from high sky down to Mario ground
  const tiltProgress =
    u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;

  const titleU = clamp((safeT - 0.08) / 0.52, 0, 1);
  const titleEase = 1 - Math.pow(1 - titleU, 3);
  const bylineU = clamp((safeT - 0.42) / 0.52, 0, 1);
  const bylineEase = 1 - Math.pow(1 - bylineU, 3);

  return {
    tiltProgress,
    titleOpacity: titleEase,
    titleScale: 0.86 + 0.14 * titleEase,
    bylineOpacity: bylineEase,
    loopElapsedSec: Math.max(0, safeT - 1.95),
  };
}

export interface IntroLoopMetrics {
  entryStartX?: number;
  startHopX: number;
  blockX: number;
  pipeX: number;
  bonkLift: number;
  jumpArcHeight: number;
  pipeH: number;
}

export interface IntroLoopPose {
  cycleT: number;
  catX: number;
  catYOffset: number;
  catRot: number;
  catScaleX: number;
  catScaleY: number;
  catOpacity: number;
  isEnteringPipe: boolean;
  blockBounce: number;
  blockOpacity: number;
  blockScale: number;
  blockPoofProgress: number; // -1 when inactive, 0..1 right as the box disappears
  slideDustProgress: number; // -1 when inactive, 0..1 while slipping/sliding in from left
  coinProgress: number; // -1 when hidden before box impact, 0..1+ while popping above box
}

function easeOutBack(u: number): number {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  const x = clamp(u, 0, 1) - 1;
  return 1 + c3 * x * x * x + c1 * x * x;
}

function smoothStep(u: number): number {
  const t = clamp(u, 0, 1);
  return t * t * (3 - 2 * t);
}

function smootherStep(u: number): number {
  const t = clamp(u, 0, 1);
  return t * t * t * (t * (t * 6 - 15) + 10);
}

export const INTRO_LOOP_DURATION_SEC = 7.2;

export function evaluateIntroLoopScene(
  loopElapsedSec: number,
  metrics: IntroLoopMetrics
): IntroLoopPose {
  const loopDuration = INTRO_LOOP_DURATION_SEC;
  const cycleT = (((loopElapsedSec % loopDuration) + loopDuration) % loopDuration) / loopDuration;
  const { startHopX, blockX, pipeX, bonkLift, jumpArcHeight, pipeH } = metrics;
  const entryStartX = metrics.entryStartX ?? -64;

  const postBlockX = lerp(blockX, pipeX, 0.24);
  const prePipeX = lerp(blockX, pipeX, 0.65);

  let catX = entryStartX;
  let catYOffset = 0;
  let catRot = 0;
  let catScaleX = 1;
  let catScaleY = 1;
  let catOpacity = 1;
  let isEnteringPipe = false;
  let blockBounce = 0;
  let blockOpacity = 1;
  let blockScale = 1;
  let blockPoofProgress = -1;
  let slideDustProgress = -1;
  let coinProgress = -1;

  // Smooth C∞ impact cushion centered right on the ?-box bonk (cycleT = 0.34)
  const bonkSquash = Math.exp(-Math.pow((cycleT - 0.34) / 0.014, 2)) * 0.065;

  if (cycleT < 0.14) {
    // 0a. Beat 1: Enter from off-screen left with a smooth 360° flip jump landing further back at startHopX
    const u = cycleT / 0.14;
    catX = lerp(entryStartX, startHopX, 1 - Math.pow(1 - u, 1.24));
    const entryArcH = Math.max(82, jumpArcHeight * 0.78);
    const arc = 0.55 * Math.sin(u * Math.PI) + 0.45 * (4 * u * (1 - u));
    catYOffset = -entryArcH * arc;
    const spinU = clamp((u - 0.05) / 0.86, 0, 1);
    catRot = smootherStep(spinU) * 360;
    const stretchAmp = Math.sin(u * Math.PI) * Math.abs(Math.cos(u * Math.PI)) * 2;
    const midTuck = Math.pow(Math.sin(spinU * Math.PI), 2) * 0.045;
    catScaleY = 1 + 0.09 * stretchAmp - midTuck;
    catScaleX = 1 / catScaleY;
    catOpacity = 1;
  } else if (cycleT < 0.225) {
    // 0b. Beat 2: Plush landing skid -> snappy rhythmic anticipation coil
    const u = (cycleT - 0.14) / 0.085;
    const skidU = clamp(u / 0.56, 0, 1);
    catX = startHopX + (1 - Math.pow(1 - skidU, 2.3)) * 10;
    catYOffset = 0;
    const down = smootherStep(clamp(u / 0.35, 0, 1));
    const up = smootherStep(clamp((u - 0.66) / 0.34, 0, 1));
    const coil =
      down * (1 - up) * (0.145 + 0.025 * Math.sin(clamp((u - 0.24) / 0.5, 0, 1) * Math.PI));
    catScaleY = 1 - coil;
    catScaleX = 1 / catScaleY;
    catRot = 360 - 5.5 * (coil / 0.17);
    slideDustProgress = u <= 0.65 ? u / 0.65 : -1;
  } else if (cycleT < 0.455) {
    // 1. Beat 3: ONE continuous second jump + 360° flip process (360° -> 720°) from ground takeoff through ?-box bonk (p=0.50 at 0.34) to hitting the ground
    const p = (cycleT - 0.225) / 0.23;
    const jumpStartX = startHopX + 10;
    const totalDx = Math.max(1, postBlockX - jumpStartX);
    const fHit = clamp((blockX - jumpStartX) / totalDx, 0.22, 0.78);
    const xProgress = (p * fHit) / (p * fHit + (1 - p) * (1 - fHit));
    catX = lerp(jumpStartX, postBlockX, xProgress);
    const arc = 0.55 * Math.sin(p * Math.PI) + 0.45 * (4 * p * (1 - p));
    catYOffset = -bonkLift * arc;
    const spinU = clamp((p - 0.04) / 0.9, 0, 1);
    catRot = 360 + smootherStep(spinU) * 360;
    const stretchAmp = Math.sin(p * Math.PI) * Math.abs(Math.cos(p * Math.PI)) * 2;
    const midTuck = Math.pow(Math.sin(spinU * Math.PI), 2) * 0.045;
    catScaleY = 1 + 0.095 * stretchAmp - midTuck - bonkSquash;
    catScaleX = 1 / catScaleY;
  } else if (cycleT < 0.52) {
    // 1c. Beat 4: Crisp rhythmic bounce-coil (0.47s) before hero flip
    const u = (cycleT - 0.455) / 0.065;
    const squash = Math.sin(u * Math.PI);
    catX = lerp(postBlockX, postBlockX + 6, smoothStep(u) * 0.35 + u * 0.65);
    catYOffset = 0;
    catScaleY = 1 - 0.145 * squash;
    catScaleX = 1 / catScaleY;
    catRot = 720 - 4.5 * squash;
  } else if (cycleT < 0.695) {
    // 2a. Beat 5: Hero parabolic 360° rotate flip jump (720° -> 1080°)
    const u = (cycleT - 0.52) / 0.175;
    catX = lerp(postBlockX + 6, prePipeX, smoothStep(u) * 0.14 + u * 0.86);
    const arc = 0.55 * Math.sin(u * Math.PI) + 0.45 * (4 * u * (1 - u));
    catYOffset = -jumpArcHeight * arc;
    const spinU = clamp((u - 0.05) / 0.86, 0, 1);
    catRot = 720 + smootherStep(spinU) * 360;
    const stretchAmp = Math.sin(u * Math.PI) * Math.abs(Math.cos(u * Math.PI)) * 2;
    const midTuck = Math.pow(Math.sin(spinU * Math.PI), 2) * 0.045;
    catScaleY = 1 + 0.09 * stretchAmp - midTuck;
    catScaleX = 1 / catScaleY;
  } else if (cycleT < 0.755) {
    // 2b. Beat 6: Matching rhythmic bounce-coil (0.43s) before final pipe flip jump
    const u = (cycleT - 0.695) / 0.06;
    const squash = Math.sin(u * Math.PI);
    catX = lerp(prePipeX, prePipeX + 5, smoothStep(u) * 0.35 + u * 0.65);
    catYOffset = 0;
    catRot = 1080 - 4.5 * squash;
    catScaleY = 1 - 0.145 * squash;
    catScaleX = 1 / catScaleY;
  } else if (cycleT < 0.885) {
    // 3. Beat 7: Final jump onto the green pipe rim with a matching silky 360° flip (1080° -> 1440°)
    const u = (cycleT - 0.755) / 0.13;
    catX = lerp(prePipeX + 5, pipeX, smoothStep(u) * 0.2 + u * 0.8);
    const baseRimY = lerp(0, -pipeH, Math.sin(u * Math.PI * 0.5));
    const extraArc = Math.sin(u * Math.PI) * Math.max(48, pipeH * 0.58);
    catYOffset = baseRimY - extraArc;
    const spinU = clamp((u - 0.04) / 0.88, 0, 1);
    catRot = 1080 + smootherStep(spinU) * 360;
    const stretchAmp = Math.sin(u * Math.PI) * Math.abs(Math.cos(u * Math.PI)) * 2;
    const midTuck = Math.pow(Math.sin(spinU * Math.PI), 2) * 0.045;
    catScaleY = 1 + 0.085 * stretchAmp - midTuck;
    catScaleX = 1 / catScaleY;
    isEnteringPipe = false;
  } else if (cycleT < 0.915) {
    // 4a. Calm rim settle at 1440° right before sliding down into the tunnel
    const u = (cycleT - 0.885) / 0.03;
    const squash = Math.sin(u * Math.PI);
    catX = pipeX;
    catYOffset = -pipeH + squash * 1.5;
    catRot = 1440;
    catScaleY = 1 - 0.085 * squash;
    catScaleX = 1 / catScaleY;
    isEnteringPipe = true;
  } else if (cycleT < 0.975) {
    // 4b. Silky glide down into the tunnel and fade out cleanly inside
    const u = (cycleT - 0.915) / 0.06;
    const easeGlide = smoothStep(u) * 0.65 + u * u * 0.35;
    catX = pipeX;
    catYOffset = lerp(-pipeH, -pipeH + 84, easeGlide);
    catRot = 1440;
    catScaleX = lerp(1.0, 0.82, easeGlide);
    catScaleY = lerp(1.0, 1.05, easeGlide);
    catOpacity = clamp(1 - smoothStep((u - 0.28) / 0.62), 0, 1);
    isEnteringPipe = true;
  } else {
    // 5. Hidden briefly inside tunnel while mystery box settles for the next loop
    catX = pipeX;
    catYOffset = -pipeH + 84;
    catRot = 1440;
    catOpacity = 0;
    isEnteringPipe = true;
  }

  // Mystery box lifecycle:
  // - 0.34..0.39: Bonk pop up
  // - 0.39..0.45: Shrink & vanish ("disappear") + continuous poof burst
  // - 0.45..0.915: Completely disappeared while Catto flips & enters tunnel
  // - 0.915..0.98: Pops smoothly back in ("appear again") ready for next loop!
  if (cycleT >= 0.34 && cycleT < 0.39) {
    const bu = (cycleT - 0.34) / 0.05;
    blockBounce = -Math.sin(bu * Math.PI * 0.5) * 13;
    blockScale = 1 + Math.sin(bu * Math.PI * 0.5) * 0.08;
    blockOpacity = 1;
  } else if (cycleT >= 0.39 && cycleT < 0.45) {
    const du = (cycleT - 0.39) / 0.06;
    const easeIn = du * du;
    blockBounce = lerp(-13, -19, easeIn);
    blockScale = lerp(1.08, 0.14, easeIn);
    blockOpacity = clamp(1 - easeIn, 0, 1);
  } else if (cycleT >= 0.45 && cycleT < 0.915) {
    blockOpacity = 0;
    blockScale = 0;
  } else if (cycleT >= 0.915) {
    const ru = clamp((cycleT - 0.915) / 0.065, 0, 1);
    blockOpacity = clamp(ru * 1.45, 0, 1);
    blockScale = lerp(0.25, 1, easeOutBack(ru));
    blockBounce = 0;
  }

  if (cycleT >= 0.39 && cycleT < 0.505) {
    blockPoofProgress = (cycleT - 0.39) / 0.115;
  }

  // Coin pops right at box impact (cycleT >= 0.34)
  if (cycleT >= 0.34 && cycleT <= 0.60) {
    coinProgress = (cycleT - 0.34) / 0.26;
  }

  return {
    cycleT: Number(cycleT.toFixed(4)),
    catX,
    catYOffset,
    catRot,
    catScaleX,
    catScaleY,
    catOpacity,
    isEnteringPipe,
    blockBounce,
    blockOpacity,
    blockScale,
    blockPoofProgress,
    slideDustProgress,
    coinProgress,
  };
}

export interface NullControlKeyframe {
  id: string;
  label: string;
  t: number;
  x: number;
  scalePct: number;
}

export const DEFAULT_NEUTRAL_NULL_KEYFRAMES: NullControlKeyframe[] = [
  { id: 'null-kf-1', label: 'Null Start', t: 0.0, x: 0, scalePct: 100 },
  { id: 'null-kf-2', label: 'Null End', t: 0.95, x: 0, scalePct: 100 },
];

export const DEFAULT_GLIDE_NULL_KEYFRAMES: NullControlKeyframe[] = [
  { id: 'null-kf-1', label: 'Null Left', t: 0.0, x: -75, scalePct: 90 },
  { id: 'null-kf-2', label: 'Null Boost', t: 0.48, x: 35, scalePct: 115 },
  { id: 'null-kf-3', label: 'Null Right', t: 0.92, x: 90, scalePct: 95 },
];

export function evaluateNullKeyframedMotion(
  tInput: number,
  keyframes: NullControlKeyframe[],
  easeHandles: BezierEaseHandles = EASE_PRESETS['easy-ease']
): { x: number; scalePct: number } {
  if (keyframes.length === 0) return { x: 0, scalePct: 100 };
  const sorted = [...keyframes].sort((a, b) => a.t - b.t);
  const t = clamp(tInput, 0, 1);

  if (t <= sorted[0].t) {
    return { x: sorted[0].x, scalePct: sorted[0].scalePct };
  }
  const last = sorted[sorted.length - 1];
  if (t >= last.t) {
    return { x: last.x, scalePct: last.scalePct };
  }

  let idx = 0;
  for (let i = 0; i < sorted.length - 1; i++) {
    if (t >= sorted[i].t && t <= sorted[i + 1].t) {
      idx = i;
      break;
    }
  }

  const k0 = sorted[idx];
  const k1 = sorted[idx + 1];
  const span = Math.max(0.0001, k1.t - k0.t);
  const rawU = clamp((t - k0.t) / span, 0, 1);
  const easedU = evaluateCubicBezierEase(rawU, easeHandles);

  return {
    x: Number(lerp(k0.x, k1.x, easedU).toFixed(1)) || 0,
    scalePct: Number(lerp(k0.scalePct, k1.scalePct, easedU).toFixed(1)),
  };
}

