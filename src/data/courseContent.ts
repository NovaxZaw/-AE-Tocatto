import {
  DEFAULT_GLIDE_NULL_KEYFRAMES,
  DEFAULT_PIPE_WARP_KEYFRAMES,
  EASE_PRESETS,
  type BasicMotionKeyframe,
  type BasicMotionParams,
  type NullControlKeyframe,
} from '../utils/motionMath';

export type AePanelId =
  | 'toolbar'
  | 'project'
  | 'composition'
  | 'timeline'
  | 'properties';

export interface AePanelInfo {
  id: AePanelId;
  title: string;
  plainTitle: string;
  metaphor: string;
  description: string;
  shortcuts: Array<{ key: string; label: string }>;
  beginnerTip: string;
  memoryHook: string;
}

export const AE_PANELS: AePanelInfo[] = [
  {
    id: 'toolbar',
    title: 'Tools Bar',
    plainTitle: 'Move & Pivot Tools',
    metaphor: 'Top bar',
    description:
      'Use Selection (V) to move Tocatto around, or Anchor Point (Y) to place the pivot crosshair right under its little paws.',
    shortcuts: [
      { key: 'V', label: 'Selection Tool (Move Layer)' },
      { key: 'Y', label: 'Pan Behind (Move Pivot Crosshair)' },
    ],
    beginnerTip:
      'Press Y and drag the crosshair down to the feet so Tocatto squashes flat against the grass instead of shrinking into mid-air.',
    memoryHook: 'Y = Your Pivot Point (drag it to the feet before you squash!).',
  },
  {
    id: 'project',
    title: 'Project Panel',
    plainTitle: 'Your Asset Shelf',
    metaphor: 'Left panel',
    description:
      'Think of this like a tidy folder inside After Effects. Your imported Photoshop (.psd) Tocatto layers and Compositions live here.',
    shortcuts: [
      { key: 'Cmd/Ctrl + I', label: 'Import Tocatto .PSD File' },
      { key: 'Double-Click', label: 'Open Composition Stage' },
    ],
    beginnerTip:
      'When importing our PSD, choose "Composition - Retain Layer Sizes" so the open eyes, off eyes, closed mouth, stem, and body stay separate.',
    memoryHook: 'Project = Pantry of files before you put them on stage.',
  },
  {
    id: 'composition',
    title: 'Composition Panel',
    plainTitle: 'The Audience Window',
    metaphor: 'Center stage',
    description:
      'Everything inside this frame is what your viewer sees. Keep the background calm so your eye goes straight to Tocatto!',
    shortcuts: [
      { key: 'Spacebar', label: 'Play or Pause Preview' },
      { key: 'Cmd/Ctrl + /', label: 'Fit Stage to Screen' },
    ],
    beginnerTip:
      'Notice how bright coral-red Tocatto stands out against the soft pastel sky—good contrast immediately guides viewer attention.',
    memoryHook: 'Composition = The camera lens your viewer looks through.',
  },
  {
    id: 'timeline',
    title: 'Timeline & Null Layers',
    plainTitle: 'Layers, Keyframes & Null Remote',
    metaphor: 'Bottom stack',
    description:
      'Layers stack from bottom to top like paper cutouts. Diamond keyframes mark poses along time, and a Null Object lets you steer linked layers together.',
    shortcuts: [
      { key: 'Cmd/Ctrl+Alt+Shift+Y', label: 'New Null Object (Invisible Remote)' },
      { key: 'F9', label: 'Easy Ease (Smooth Natural Bounce)' },
      { key: 'U', label: 'Show Only Animated Keyframes' },
    ],
    beginnerTip:
      'Link Tocatto to a Null_Control layer with the Pick Whip (@)—later in Lesson 02, you will use a Null to steer a 3D Camera smoothly!',
    memoryHook: 'Null = Invisible Remote Control (moves anything parented to it).',
  },
  {
    id: 'properties',
    title: 'Transform Properties',
    plainTitle: 'The 5 Core Shortcuts',
    metaphor: 'Layer controls',
    description:
      'Almost every beginner animation is built from just 5 simple shortcuts: Anchor Point, Position, Scale, Rotation, and Opacity.',
    shortcuts: [
      { key: 'A', label: 'Anchor Point (Pivot)' },
      { key: 'P', label: 'Position (Where)' },
      { key: 'S', label: 'Scale (Size & Squish)' },
      { key: 'R', label: 'Rotation (Spin)' },
      { key: 'T', label: 'Opacity (Transparency)' },
    ],
    beginnerTip:
      'Remember T for Transparency = Opacity! Hold Shift while pressing P, S, R, or T to view multiple controls at once.',
    memoryHook: 'A-P-S-R-T: Anchor, Place, Size, Rotate, Transparency.',
  },
];

export interface MotionPreset {
  id: string;
  name: string;
  focusShortcut: string;
  plainRule: string;
  watchCue: string;
  params: BasicMotionParams;
  keyframes: BasicMotionKeyframe[];
  nullKeyframes?: NullControlKeyframe[];
}

export const MOTION_PRESETS: MotionPreset[] = [
  {
    id: 'pos-jump',
    name: 'Position (P) — Double Jump',
    focusShortcut: 'P',
    plainRule: 'Position (P) moves X (left/right) and Y (up/down) across two clean hops.',
    watchCue: 'P lifts Tocatto across two smooth jump arcs.',
    params: {
      bounceHeight: 130,
      squashAmount: 0,
      rotationDeg: 0,
      minOpacity: 100,
      posOffsetX: -155,
      arcCurveX: 0,
      anchorMode: 'bottom',
      easeHandles: EASE_PRESETS['easy-ease'],
      pipeWarp: false,
    },
    keyframes: [
      { id: 'p-1', label: 'Start', t: 0.0, x: -155, yOffset: 0, scaleX: 100, scaleY: 100, rotationDeg: 0, opacity: 100 },
      { id: 'p-2', label: 'Jump 1', t: 0.24, x: -75, yOffset: -106, scaleX: 100, scaleY: 100, rotationDeg: 0, opacity: 100 },
      { id: 'p-3', label: 'Hop Land', t: 0.48, x: 0, yOffset: 0, scaleX: 100, scaleY: 100, rotationDeg: 0, opacity: 100 },
      { id: 'p-4', label: 'Jump 2', t: 0.72, x: 68, yOffset: -136, scaleX: 100, scaleY: 100, rotationDeg: 0, opacity: 100 },
      { id: 'p-5', label: 'Land', t: 0.95, x: 120, yOffset: 0, scaleX: 100, scaleY: 100, rotationDeg: 0, opacity: 100 },
    ],
  },
  {
    id: 'scale-squash',
    name: 'Scale (S) — Squash & Stretch',
    focusShortcut: 'S · A',
    plainRule: 'Scale (S) stretches tall in mid-air and squashes onto the feet Anchor.',
    watchCue: 'S squishes on every landing and stretches smoothly through takeoff.',
    params: {
      bounceHeight: 125,
      squashAmount: 36,
      rotationDeg: 0,
      minOpacity: 100,
      posOffsetX: -135,
      arcCurveX: 0,
      anchorMode: 'bottom',
      easeHandles: EASE_PRESETS['easy-ease'],
      pipeWarp: false,
    },
    keyframes: [
      { id: 's-1', label: 'Squash', t: 0.0, x: -135, yOffset: 0, scaleX: 134, scaleY: 72, rotationDeg: 0, opacity: 100 },
      { id: 's-2', label: 'Jump 1 Apex', t: 0.24, x: -65, yOffset: -102, scaleX: 98, scaleY: 102, rotationDeg: 0, opacity: 100 },
      { id: 's-3', label: 'Mid Squash', t: 0.48, x: 0, yOffset: 0, scaleX: 138, scaleY: 70, rotationDeg: 0, opacity: 100 },
      { id: 's-4', label: 'Jump 2 Apex', t: 0.72, x: 60, yOffset: -130, scaleX: 98, scaleY: 102, rotationDeg: 0, opacity: 100 },
      { id: 's-5', label: 'Land Squash', t: 0.95, x: 110, yOffset: 0, scaleX: 134, scaleY: 72, rotationDeg: 0, opacity: 100 },
    ],
  },
  {
    id: 'rotate-spin',
    name: 'Rotation (R) — Flip Jumps',
    focusShortcut: 'R · A',
    plainRule: 'Rotation (R) spins the layer in degrees around its Anchor Point (A).',
    watchCue: 'Anchor moves to center so R spins smoothly through both jumps.',
    params: {
      bounceHeight: 130,
      squashAmount: 18,
      rotationDeg: 360,
      minOpacity: 100,
      posOffsetX: -135,
      arcCurveX: 0,
      anchorMode: 'center',
      easeHandles: EASE_PRESETS['easy-ease'],
      pipeWarp: false,
    },
    keyframes: [
      { id: 'r-1', label: 'Start', t: 0.0, x: -135, yOffset: 0, scaleX: 114, scaleY: 88, rotationDeg: 0, opacity: 100 },
      { id: 'r-2', label: 'Jump 1 Spin', t: 0.24, x: -65, yOffset: -105, scaleX: 100, scaleY: 100, rotationDeg: 180, opacity: 100 },
      { id: 'r-3', label: 'Mid Land', t: 0.48, x: 0, yOffset: 0, scaleX: 116, scaleY: 86, rotationDeg: 360, opacity: 100 },
      { id: 'r-4', label: 'Jump 2 Spin', t: 0.72, x: 60, yOffset: -134, scaleX: 100, scaleY: 100, rotationDeg: 540, opacity: 100 },
      { id: 'r-5', label: 'Land', t: 0.95, x: 110, yOffset: 0, scaleX: 114, scaleY: 88, rotationDeg: 720, opacity: 100 },
    ],
  },
  {
    id: 'opacity-fade',
    name: 'Opacity (T) — Transparency',
    focusShortcut: 'T',
    plainRule: 'Opacity (T = Transparency) fades visibility from 100% down toward 0%.',
    watchCue: 'T fades Tocatto into a ghost mid-jump before returning solid.',
    params: {
      bounceHeight: 120,
      squashAmount: 16,
      rotationDeg: 0,
      minOpacity: 20,
      posOffsetX: -135,
      arcCurveX: 0,
      anchorMode: 'bottom',
      easeHandles: EASE_PRESETS['easy-ease'],
      pipeWarp: false,
    },
    keyframes: [
      { id: 't-1', label: 'Solid', t: 0.0, x: -135, yOffset: 0, scaleX: 114, scaleY: 88, rotationDeg: 0, opacity: 100 },
      { id: 't-2', label: 'Ghost Jump 1', t: 0.24, x: -65, yOffset: -100, scaleX: 100, scaleY: 100, rotationDeg: 0, opacity: 25 },
      { id: 't-3', label: 'Solid Land', t: 0.48, x: 0, yOffset: 0, scaleX: 116, scaleY: 86, rotationDeg: 0, opacity: 100 },
      { id: 't-4', label: 'Ghost Jump 2', t: 0.72, x: 60, yOffset: -128, scaleX: 100, scaleY: 100, rotationDeg: 0, opacity: 15 },
      { id: 't-5', label: 'Solid End', t: 0.95, x: 110, yOffset: 0, scaleX: 114, scaleY: 88, rotationDeg: 0, opacity: 100 },
    ],
  },
  {
    id: 'null-master',
    name: 'Null Object — Keyframed Master',
    focusShortcut: 'Null · @',
    plainRule:
      '1. Null_Control keyframes glide & scale horizontally while 2. Tocatto only hops up/down—Pick Whip links them together!',
    watchCue: 'Unlink ↳ Null to watch Null_Control move while Tocatto hops in place.',
    params: {
      bounceHeight: 115,
      squashAmount: 20,
      rotationDeg: 0,
      minOpacity: 100,
      posOffsetX: 0,
      arcCurveX: 0,
      anchorMode: 'bottom',
      easeHandles: EASE_PRESETS['easy-ease'],
      pipeWarp: false,
    },
    keyframes: [
      { id: 'n-1', label: 'Squash', t: 0.0, x: 0, yOffset: 0, scaleX: 116, scaleY: 86, rotationDeg: 0, opacity: 100 },
      { id: 'n-2', label: 'Hop 1', t: 0.24, x: 0, yOffset: -96, scaleX: 100, scaleY: 100, rotationDeg: 0, opacity: 100 },
      { id: 'n-3', label: 'Land', t: 0.48, x: 0, yOffset: 0, scaleX: 118, scaleY: 84, rotationDeg: 0, opacity: 100 },
      { id: 'n-4', label: 'Hop 2', t: 0.72, x: 0, yOffset: -116, scaleX: 100, scaleY: 100, rotationDeg: 0, opacity: 100 },
      { id: 'n-5', label: 'End Land', t: 0.94, x: 0, yOffset: 0, scaleX: 114, scaleY: 88, rotationDeg: 0, opacity: 100 },
    ],
    nullKeyframes: DEFAULT_GLIDE_NULL_KEYFRAMES,
  },
  {
    id: 'combo-pipe',
    name: 'All Combined — Mario Pipe Warp',
    focusShortcut: 'P+S+R+T',
    plainRule:
      'P hops twice with smooth arcs, S squashes & stretches with follow-through, R flips seamlessly, and T fades into the Mario Pipe!',
    watchCue: '4.8s · Jump 1 → Hop Land → Jump 2 Flip → Pipe Warp',
    params: {
      bounceHeight: 132,
      squashAmount: 28,
      rotationDeg: 360,
      minOpacity: 100,
      posOffsetX: -165,
      arcCurveX: 0,
      anchorMode: 'bottom',
      easeHandles: EASE_PRESETS['easy-ease'],
      pipeWarp: true,
      pipeX: 175,
      pipeRimHeight: 86,
    },
    keyframes: DEFAULT_PIPE_WARP_KEYFRAMES,
  },
];

export interface QuickCheckQuestion {
  prompt: string;
  options: Array<{ id: string; label: string; isCorrect: boolean }>;
  explanation: string;
}

export const LESSON_CHECKS: Record<
  'interface' | 'basic' | 'advanced' | 'rigging',
  QuickCheckQuestion
> = {
  interface: {
    prompt: 'Memory Check: Which tool shortcut moves Tocatto’s Anchor Point crosshair to its feet?',
    options: [
      { id: 'y', label: 'Y (Pan Behind)', isCorrect: true },
      { id: 'p', label: 'P (Position)', isCorrect: false },
      { id: 't', label: 'T (Opacity)', isCorrect: false },
    ],
    explanation:
      'Spot on! Y (Pan Behind) drags the Anchor Point crosshair to the feet so Tocatto squashes onto the grass.',
  },
  basic: {
    prompt: 'Deep-Focus Check: Where should the Anchor Point sit when squashing onto grass?',
    options: [
      { id: 'feet', label: 'At the bottom feet', isCorrect: true },
      { id: 'stem', label: 'At the top stem', isCorrect: false },
      { id: 'center', label: 'In the middle', isCorrect: false },
    ],
    explanation: 'Exactly! Putting the Anchor at the feet glues Tocatto to the ground while it squishes.',
  },
  advanced: {
    prompt: '3D Camera Check: When Camera_Null pushes forward (+Z) out of the Japanese train, which layer moves fastest?',
    options: [
      { id: 'fg', label: 'Train Seats & Poles (-Z close up)', isCorrect: true },
      { id: 'far', label: 'Far_Mountains (+Z distant)', isCorrect: false },
    ],
    explanation: 'Spot on! Foreground train seats & straight catenary poles sit closest to the lens so they rush past while distant peaks drift slowly.',
  },
  rigging: {
    prompt: 'Rigging Check: What happens if Kitty Eyes are NOT parented to Tocatto_Body?',
    options: [
      { id: 'behind', label: 'Eyes stay behind!', isCorrect: true },
      { id: 'follow', label: 'Eyes still follow', isCorrect: false },
    ],
    explanation: 'Correct! Without Pick Whip parenting, child layers ignore the parent body bounce.',
  },
};
