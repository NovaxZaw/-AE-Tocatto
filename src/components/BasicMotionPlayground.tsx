import React, { useEffect, useRef, useState } from 'react';
import {
  Activity,
  BoxSelect,
  Crosshair,
  Diamond,
  Eye,
  HelpCircle,
  Link2,
  Pause,
  Play,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Spline,
  Trash2,
  Unlink2,
  Wand2,
  X,
} from 'lucide-react';
import { LESSON_CHECKS, MOTION_PRESETS } from '../data/courseContent';
import {
  applyNullObjectToFrame,
  clamp,
  DEFAULT_GLIDE_NULL_KEYFRAMES,
  DEFAULT_NEUTRAL_NULL_KEYFRAMES,
  DEFAULT_PIPE_WARP_KEYFRAMES,
  EASE_PRESETS,
  evaluateKeyframedTomatoMotion,
  evaluateNullKeyframedMotion,
  type AnchorMode,
  type BasicMotionKeyframe,
  type BasicMotionParams,
  type EvaluatedTomatoFrame,
  type NullControlKeyframe,
} from '../utils/motionMath';
import {
  drawDriftingClouds,
  drawExactTomatoCat,
  drawForegroundBush,
  drawHandDrawnHills,
  drawMarioGroundPlatform,
  drawMarioPipe,
  drawMarioPipeLip,
  drawSkyBackdrop,
  drawTomatoShadow,
  onExactTomatoCatReady,
} from '../utils/tomatoPsdAssets';
import { marioSfx } from '../utils/marioSfx';
import { QuickMemoryCheck } from './QuickMemoryCheck';

interface BasicMotionPlaygroundProps {
  onPracticeInteract?: () => void;
  onGoToAdvanced?: () => void;
  isCompleted?: boolean;
}

type BasicDrawerId = 'presets' | 'transform' | 'null' | 'check' | null;

const LOOP_DURATION_SEC = 4.8;

const DEFAULT_PARAMS: BasicMotionParams = {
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
};

function drawAeKeyframeIcon(isEasyEase: boolean, isSelected: boolean) {
  if (!isEasyEase) {
    return (
      <Diamond
        className={`w-3.5 h-3.5 transition-transform ${
          isSelected
            ? 'fill-amber-400 text-amber-200 scale-125'
            : 'fill-blue-400 text-blue-200 hover:scale-110'
        }`}
      />
    );
  }
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 12 12"
      aria-hidden="true"
      className={`transition-transform ${isSelected ? 'scale-125' : 'hover:scale-110'}`}
    >
      <path
        d="M2 1 L10 1 L7 6 L10 11 L2 11 L5 6 Z"
        fill={isSelected ? '#FBBF24' : '#60A5FA'}
        stroke={isSelected ? '#FEF3C7' : '#93C5FD'}
        strokeWidth="0.9"
      />
    </svg>
  );
}

export const BasicMotionPlayground: React.FC<BasicMotionPlaygroundProps> = ({
  onPracticeInteract,
  onGoToAdvanced,
  isCompleted = false,
}) => {
  const [params, setParams] = useState<BasicMotionParams>(DEFAULT_PARAMS);
  const [keyframes, setKeyframes] = useState<BasicMotionKeyframe[]>(
    DEFAULT_PIPE_WARP_KEYFRAMES
  );
  const [nullKeyframes, setNullKeyframes] = useState<NullControlKeyframe[]>(
    DEFAULT_NEUTRAL_NULL_KEYFRAMES
  );
  const [selectedTarget, setSelectedTarget] = useState<{
    layer: 'cat' | 'null';
    id: string;
  }>({ layer: 'cat', id: 'kf-jump-1' });
  const [activePresetId, setActivePresetId] = useState<string>('combo-pipe');
  const [easeMode, setEaseMode] = useState<'easy-ease' | 'linear'>('easy-ease');
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [showBounceTrail, setShowBounceTrail] = useState<boolean>(true);
  const [showAnchorCrosshair, setShowAnchorCrosshair] = useState<boolean>(false);
  const [nullLinked, setNullLinked] = useState<boolean>(true);
  const [nullOffsetX, setNullOffsetX] = useState<number>(0);
  const [nullScalePct, setNullScalePct] = useState<number>(100);
  const [showNullOverlay, setShowNullOverlay] = useState<boolean>(false);
  const [openDrawer, setOpenDrawer] = useState<BasicDrawerId>('presets');
  const [timeT, setTimeT] = useState<number>(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rulerRef = useRef<HTMLDivElement | null>(null);
  const nullTrackRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const paramsRef = useRef(params);
  paramsRef.current = params;
  const keyframesRef = useRef(keyframes);
  keyframesRef.current = keyframes;
  const nullKeyframesRef = useRef(nullKeyframes);
  nullKeyframesRef.current = nullKeyframes;
  const isPlayingRef = useRef(isPlaying);
  isPlayingRef.current = isPlaying;
  const timeTRef = useRef(timeT);
  const cloudClockRef = useRef(0);
  const showTrailRef = useRef(showBounceTrail);
  showTrailRef.current = showBounceTrail;
  const showAnchorRef = useRef(showAnchorCrosshair);
  showAnchorRef.current = showAnchorCrosshair;
  const nullStateRef = useRef({
    nullLinked,
    nullOffsetX,
    nullScalePct,
    showNullOverlay,
  });
  nullStateRef.current = {
    nullLinked,
    nullOffsetX,
    nullScalePct,
    showNullOverlay,
  };

  const evaluateCombinedFrame = (
    tVal: number,
    p: BasicMotionParams,
    kfs: BasicMotionKeyframe[],
    nullKfs: NullControlKeyframe[] = nullKeyframesRef.current
  ) => {
    const raw = evaluateKeyframedTomatoMotion(tVal, kfs, p.easeHandles);
    const nullAnim = evaluateNullKeyframedMotion(tVal, nullKfs, p.easeHandles);
    return applyNullObjectToFrame(raw, {
      isLinked: nullStateRef.current.nullLinked,
      nullX: nullAnim.x + nullStateRef.current.nullOffsetX,
      nullY: 0,
      nullScalePct: clamp(
        (nullAnim.scalePct * nullStateRef.current.nullScalePct) / 100,
        50,
        160
      ),
    });
  };

  const [hudFrame, setHudFrame] = useState<EvaluatedTomatoFrame>(() =>
    evaluateKeyframedTomatoMotion(0, DEFAULT_PIPE_WARP_KEYFRAMES, EASE_PRESETS['easy-ease'])
  );

  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setIsPlaying(false);
    }
  }, []);

  const drawFrameToCanvas = (
    canvas: HTMLCanvasElement,
    tVal: number,
    p: BasicMotionParams,
    kfs: BasicMotionKeyframe[],
    nullKfs: NullControlKeyframe[] = nullKeyframesRef.current
  ) => {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    const groundY = H - 84;
    const nullSt = nullStateRef.current;
    const nullAnim = evaluateNullKeyframedMotion(tVal, nullKfs, p.easeHandles);
    const effectiveNullX = nullAnim.x + nullSt.nullOffsetX;
    const effectiveNullScalePct = clamp(
      (nullAnim.scalePct * nullSt.nullScalePct) / 100,
      50,
      160
    );
    const evalFrame = evaluateCombinedFrame(tVal, p, kfs, nullKfs);

    ctx.clearRect(0, 0, W, H);

    // 1. Clean Mario-themed hand-drawn sky, clouds, hills, bush, and grass ground
    drawSkyBackdrop(ctx, W, H);
    drawDriftingClouds(ctx, W, cloudClockRef.current);
    drawHandDrawnHills(ctx, W, groundY);
    drawForegroundBush(ctx, 96, groundY, 0.85);
    drawMarioGroundPlatform(ctx, 0, groundY, W, H - groundY);

    const pipeScreenX = W / 2 + (p.pipeX ?? 175);
    const pipeRimH = p.pipeRimHeight ?? 86;

    // Draw back of Mario pipe when Pipe Warp is active and Tocatto is entering it
    if (p.pipeWarp && evalFrame.isEnteringPipe) {
      drawMarioPipe(ctx, pipeScreenX, groundY, pipeRimH);
    }

    const tomatoRadius = 17;
    const restingCenterY = groundY - tomatoRadius * 0.94;

    // 2. Dotted motion path reflecting actual editable keyframes
    if (showTrailRef.current) {
      ctx.save();
      ctx.strokeStyle = 'rgba(59, 130, 246, 0.65)';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 5]);
      ctx.beginPath();
      const samples = 88;
      const maxSample = p.pipeWarp ? 0.765 : 0.96;
      for (let i = 0; i <= samples; i++) {
        const sampleT = (i / samples) * maxSample;
        const sf = evaluateCombinedFrame(sampleT, p, kfs, nullKfs);
        const sx = W / 2 + sf.x;
        const sy = restingCenterY + sf.yOffset;
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    // 3. Soft contact shadow (hides neatly once Tocatto enters the pipe)
    if (!evalFrame.isEnteringPipe) {
      const heightRatio =
        p.bounceHeight > 0
          ? Math.min(1, Math.abs(evalFrame.yOffset) / p.bounceHeight)
          : 0;
      const shadowScale =
        (1 - 0.5 * heightRatio) *
        (nullSt.nullLinked ? effectiveNullScalePct / 100 : 1);
      const shadowAlpha = 0.28 * (1 - 0.65 * heightRatio) * (evalFrame.opacity / 100);
      drawTomatoShadow(
        ctx,
        W / 2 + evalFrame.x,
        groundY + 2,
        tomatoRadius * shadowScale,
        shadowAlpha
      );
    }

    // 4. Null_Control animated wireframe
    const anchorOffsetY = p.anchorMode === 'bottom' ? tomatoRadius * 0.94 : 0;
    const pivotX = W / 2 + evalFrame.x;
    const pivotY = restingCenterY + anchorOffsetY + evalFrame.yOffset;

    if (nullSt.showNullOverlay) {
      const nullScreenX = W / 2 + effectiveNullX;
      const nullScreenY = restingCenterY + tomatoRadius * 0.94;
      const boxHalf = 18 * (effectiveNullScalePct / 100);

      ctx.save();
      if (nullSt.nullLinked) {
        ctx.strokeStyle = 'rgba(245, 158, 11, 0.78)';
        ctx.lineWidth = 1.6;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(nullScreenX, nullScreenY);
        ctx.lineTo(pivotX, pivotY);
        ctx.stroke();
      }

      ctx.strokeStyle = nullSt.nullLinked ? '#F59E0B' : '#94A3B8';
      ctx.lineWidth = 2.2;
      ctx.setLineDash([4, 3]);
      ctx.strokeRect(
        nullScreenX - boxHalf,
        nullScreenY - boxHalf,
        boxHalf * 2,
        boxHalf * 2
      );
      ctx.setLineDash([]);

      // Null anchor crosshair
      ctx.fillStyle = nullSt.nullLinked ? '#F59E0B' : '#94A3B8';
      ctx.beginPath();
      ctx.arc(nullScreenX, nullScreenY, 3, 0, Math.PI * 2);
      ctx.fill();

      const labelW = 86;
      const labelY = nullScreenY + boxHalf + 5;
      ctx.fillStyle = 'rgba(20, 22, 27, 0.9)';
      ctx.fillRect(nullScreenX - labelW / 2, labelY, labelW, 16);
      ctx.fillStyle = nullSt.nullLinked ? '#FBBF24' : '#CBD5E1';
      ctx.font = '600 10px "JetBrains Mono", monospace';
      ctx.fillText('Null_Control', nullScreenX - labelW / 2 + 7, labelY + 11.5);
      ctx.restore();
    }

    // 5. Tocatto Character (clips cleanly above pipe rim when sinking into the pipe)
    ctx.save();
    if (p.pipeWarp && evalFrame.isEnteringPipe) {
      ctx.beginPath();
      ctx.rect(0, 0, W, groundY - pipeRimH + 6);
      ctx.clip();
    }
    ctx.globalAlpha = evalFrame.opacity / 100;

    // Anchor squash on ground/pipe feet, then smoothly blend rotation pivot to center-of-mass mid-air
    const airborneSpinBlend = evalFrame.isEnteringPipe
      ? 0
      : clamp(-evalFrame.yOffset / (tomatoRadius * 1.35), 0, 1);
    const spinShiftY = -anchorOffsetY * airborneSpinBlend;

    ctx.translate(pivotX, pivotY + spinShiftY);
    ctx.rotate((evalFrame.rotationDeg * Math.PI) / 180);
    ctx.scale(evalFrame.scaleX / 100, evalFrame.scaleY / 100);

    const localCenterY = -anchorOffsetY - spinShiftY;
    drawExactTomatoCat(ctx, 0, localCenterY, tomatoRadius);

    if (showAnchorRef.current) {
      const anchorDrawY = -spinShiftY;
      ctx.strokeStyle = '#FFFDF9';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(0, anchorDrawY, 6.5, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = '#F43F5E';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, anchorDrawY, 5.5, 0, Math.PI * 2);
      ctx.moveTo(-10, anchorDrawY);
      ctx.lineTo(10, anchorDrawY);
      ctx.moveTo(0, anchorDrawY - 10);
      ctx.lineTo(0, anchorDrawY + 10);
      ctx.stroke();
    }

    ctx.restore();

    // 6. Mario Pipe in foreground when pipeWarp is enabled
    if (p.pipeWarp) {
      if (!evalFrame.isEnteringPipe) {
        drawMarioPipe(ctx, pipeScreenX, groundY, pipeRimH);
      } else {
        drawMarioPipeLip(ctx, pipeScreenX, groundY, pipeRimH);
      }
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let rafId = 0;
    let lastTs = performance.now();
    let hudSyncAccum = 0;
    let isVisible = true;

    const loop = (now: number) => {
      if (!isVisible || !isPlayingRef.current) {
        rafId = 0;
        return;
      }

      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      cloudClockRef.current += dt * 0.45;

      const prevT = timeTRef.current;
      const nextT = (prevT + dt / LOOP_DURATION_SEC) % 1;
      timeTRef.current = nextT;

      if (paramsRef.current.pipeWarp && !marioSfx.isMuted()) {
        if (prevT < 0.765 && nextT >= 0.765) marioSfx.playPipeWarp();
      }

      hudSyncAccum += dt;
      if (hudSyncAccum >= 0.04) {
        hudSyncAccum = 0;
        setTimeT(nextT);
        setHudFrame(
          evaluateCombinedFrame(
            nextT,
            paramsRef.current,
            keyframesRef.current,
            nullKeyframesRef.current
          )
        );
      }

      drawFrameToCanvas(
        canvas,
        timeTRef.current,
        paramsRef.current,
        keyframesRef.current,
        nullKeyframesRef.current
      );
      rafId = requestAnimationFrame(loop);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible) {
          drawFrameToCanvas(
            canvas,
            timeTRef.current,
            paramsRef.current,
            keyframesRef.current,
            nullKeyframesRef.current
          );
          if (isPlayingRef.current && !rafId) {
            lastTs = performance.now();
            rafId = requestAnimationFrame(loop);
          }
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(canvas);

    drawFrameToCanvas(
      canvas,
      timeTRef.current,
      paramsRef.current,
      keyframesRef.current,
      nullKeyframesRef.current
    );
    if (isPlaying) {
      rafId = requestAnimationFrame(loop);
    }

    const unsubscribeReady = onExactTomatoCatReady(() => {
      if (isVisible) {
        drawFrameToCanvas(
          canvas,
          timeTRef.current,
          paramsRef.current,
          keyframesRef.current,
          nullKeyframesRef.current
        );
      }
    });

    return () => {
      unsubscribeReady();
      observer.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [
    isPlaying,
    params,
    keyframes,
    nullKeyframes,
    showBounceTrail,
    showAnchorCrosshair,
    nullLinked,
    nullOffsetX,
    nullScalePct,
    showNullOverlay,
  ]);

  useEffect(() => {
    timeTRef.current = timeT;
    setHudFrame(evaluateCombinedFrame(timeT, params, keyframes, nullKeyframes));
    if (!isPlaying && canvasRef.current) {
      drawFrameToCanvas(canvasRef.current, timeT, params, keyframes, nullKeyframes);
    }
  }, [
    timeT,
    params,
    keyframes,
    nullKeyframes,
    isPlaying,
    showBounceTrail,
    showAnchorCrosshair,
    nullLinked,
    nullOffsetX,
    nullScalePct,
    showNullOverlay,
  ]);

  const applyEaseMode = (mode: 'easy-ease' | 'linear') => {
    setEaseMode(mode);
    setParams((prev) => ({ ...prev, easeHandles: EASE_PRESETS[mode] }));
    onPracticeInteract?.();
  };

  const applyPreset = (presetId: string) => {
    const found = MOTION_PRESETS.find((p) => p.id === presetId);
    if (!found) return;
    setActivePresetId(found.id);
    setParams(found.params);
    setKeyframes(found.keyframes);
    const nextNullKfs = found.nullKeyframes ?? DEFAULT_NEUTRAL_NULL_KEYFRAMES;
    setNullKeyframes(nextNullKfs);
    if (found.id === 'null-master') {
      setShowNullOverlay(true);
      setNullLinked(true);
      setNullOffsetX(0);
      setNullScalePct(100);
      setSelectedTarget({
        layer: 'null',
        id: nextNullKfs[1]?.id ?? nextNullKfs[0]?.id ?? '',
      });
    } else {
      setSelectedTarget({
        layer: 'cat',
        id: found.keyframes[1]?.id ?? found.keyframes[0]?.id ?? '',
      });
    }
    setEaseMode('easy-ease');
    setTimeT(0);
    timeTRef.current = 0;
    setIsPlaying(true);
    marioSfx.unlock();
    if (!marioSfx.isMuted()) {
      marioSfx.playJump();
    }
    onPracticeInteract?.();
  };

  const handleScrub = (val: number) => {
    const next = clamp(val, 0, 0.99);
    setIsPlaying(false);
    setTimeT(next);
    timeTRef.current = next;
    onPracticeInteract?.();
  };

  const handleReset = () => {
    setActivePresetId('combo-pipe');
    setEaseMode('easy-ease');
    setParams(DEFAULT_PARAMS);
    setKeyframes(DEFAULT_PIPE_WARP_KEYFRAMES);
    setNullKeyframes(DEFAULT_NEUTRAL_NULL_KEYFRAMES);
    setSelectedTarget({ layer: 'cat', id: 'kf-jump-1' });
    setNullLinked(true);
    setNullOffsetX(0);
    setNullScalePct(100);
    setShowNullOverlay(false);
    setTimeT(0);
    timeTRef.current = 0;
    setIsPlaying(true);
  };

  const selectedKeyframe =
    selectedTarget.layer === 'cat'
      ? keyframes.find((k) => k.id === selectedTarget.id) ?? keyframes[0]
      : null;

  const selectedNullKeyframe =
    selectedTarget.layer === 'null'
      ? nullKeyframes.find((k) => k.id === selectedTarget.id) ?? nullKeyframes[0]
      : null;

  const updateSelectedKeyframe = (
    updater: (kf: BasicMotionKeyframe) => BasicMotionKeyframe
  ) => {
    setActivePresetId('custom');
    setIsPlaying(false);
    setKeyframes((prev) =>
      prev.map((kf) => (kf.id === selectedKeyframe?.id ? updater(kf) : kf))
    );
    onPracticeInteract?.();
  };

  const updateSelectedNullKeyframe = (
    updater: (kf: NullControlKeyframe) => NullControlKeyframe
  ) => {
    setActivePresetId('custom');
    setIsPlaying(false);
    setShowNullOverlay(true);
    setNullKeyframes((prev) =>
      prev.map((kf) => (kf.id === selectedNullKeyframe?.id ? updater(kf) : kf))
    );
    onPracticeInteract?.();
  };

  const handleSelectKeyframe = (kf: BasicMotionKeyframe) => {
    setSelectedTarget({ layer: 'cat', id: kf.id });
    handleScrub(kf.t);
  };

  const handleSelectNullKeyframe = (nkf: NullControlKeyframe) => {
    setShowNullOverlay(true);
    setSelectedTarget({ layer: 'null', id: nkf.id });
    handleScrub(nkf.t);
  };

  const handleAddKeyframeAtPlayhead = () => {
    setIsPlaying(false);
    setActivePresetId('custom');
    if (selectedTarget.layer === 'null') {
      setShowNullOverlay(true);
      const sampledNull = evaluateNullKeyframedMotion(
        timeT,
        nullKeyframes,
        params.easeHandles
      );
      const newId = `null-kf-${Date.now()}`;
      const newNullKf: NullControlKeyframe = {
        id: newId,
        label: 'Null Pose',
        t: Number(clamp(timeT, 0.02, 0.98).toFixed(3)),
        x: sampledNull.x,
        scalePct: sampledNull.scalePct,
      };
      setNullKeyframes((prev) => [...prev, newNullKf].sort((a, b) => a.t - b.t));
      setSelectedTarget({ layer: 'null', id: newId });
      onPracticeInteract?.();
      return;
    }

    const sampled = evaluateKeyframedTomatoMotion(
      timeT,
      keyframes,
      params.easeHandles
    );
    const newId = `kf-custom-${Date.now()}`;
    const newKf: BasicMotionKeyframe = {
      id: newId,
      label: 'Custom Pose',
      t: Number(clamp(timeT, 0.02, 0.98).toFixed(3)),
      x: sampled.x,
      yOffset: sampled.yOffset,
      scaleX: sampled.scaleX,
      scaleY: sampled.scaleY,
      rotationDeg: sampled.rotationDeg,
      opacity: sampled.opacity,
      isEnteringPipe: sampled.isEnteringPipe,
    };
    setKeyframes((prev) => [...prev, newKf].sort((a, b) => a.t - b.t));
    setSelectedTarget({ layer: 'cat', id: newId });
    onPracticeInteract?.();
  };

  const handleDeleteSelectedKeyframe = () => {
    if (selectedTarget.layer === 'null') {
      if (nullKeyframes.length <= 2 || !selectedNullKeyframe) return;
      setIsPlaying(false);
      setActivePresetId('custom');
      const remaining = nullKeyframes.filter((k) => k.id !== selectedNullKeyframe.id);
      setNullKeyframes(remaining);
      setSelectedTarget({ layer: 'null', id: remaining[0]?.id ?? '' });
      onPracticeInteract?.();
      return;
    }

    if (keyframes.length <= 2 || !selectedKeyframe) return;
    setIsPlaying(false);
    setActivePresetId('custom');
    const remaining = keyframes.filter((k) => k.id !== selectedKeyframe.id);
    setKeyframes(remaining);
    setSelectedTarget({ layer: 'cat', id: remaining[0]?.id ?? '' });
    onPracticeInteract?.();
  };

  const handleKeyframePointerDown = (
    e: React.PointerEvent<HTMLButtonElement>,
    kf: BasicMotionKeyframe
  ) => {
    e.stopPropagation();
    e.preventDefault();
    handleSelectKeyframe(kf);

    const trackEl = trackRef.current;
    if (!trackEl) return;

    const onMove = (moveEvt: PointerEvent) => {
      const rect = trackEl.getBoundingClientRect();
      const usableW = Math.max(20, rect.width - 24);
      const nextT = clamp((moveEvt.clientX - rect.left - 12) / usableW, 0.0, 0.98);
      setActivePresetId('custom');
      setKeyframes((prev) =>
        prev.map((item) =>
          item.id === kf.id ? { ...item, t: Number(nextT.toFixed(3)) } : item
        )
      );
      setTimeT(nextT);
      timeTRef.current = nextT;
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      setKeyframes((prev) => [...prev].sort((a, b) => a.t - b.t));
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const handleNullKeyframePointerDown = (
    e: React.PointerEvent<HTMLButtonElement>,
    nkf: NullControlKeyframe
  ) => {
    e.stopPropagation();
    e.preventDefault();
    handleSelectNullKeyframe(nkf);

    const trackEl = nullTrackRef.current;
    if (!trackEl) return;

    const onMove = (moveEvt: PointerEvent) => {
      const rect = trackEl.getBoundingClientRect();
      const usableW = Math.max(20, rect.width - 24);
      const nextT = clamp((moveEvt.clientX - rect.left - 12) / usableW, 0.0, 0.98);
      setActivePresetId('custom');
      setNullKeyframes((prev) =>
        prev.map((item) =>
          item.id === nkf.id ? { ...item, t: Number(nextT.toFixed(3)) } : item
        )
      );
      setTimeT(nextT);
      timeTRef.current = nextT;
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      setNullKeyframes((prev) => [...prev].sort((a, b) => a.t - b.t));
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const handleTimelineScrubPointerDown = (
    e: React.PointerEvent<HTMLElement>,
    containerEl: HTMLElement | null
  ) => {
    e.stopPropagation();
    e.preventDefault();
    const targetEl = containerEl ?? rulerRef.current ?? trackRef.current;
    if (!targetEl) return;

    const computeNextT = (clientX: number) => {
      const rect = targetEl.getBoundingClientRect();
      const usableW = Math.max(20, rect.width - 24);
      return clamp((clientX - rect.left - 12) / usableW, 0, 0.99);
    };

    handleScrub(computeNextT(e.clientX));

    const onMove = (moveEvt: PointerEvent) => {
      handleScrub(computeNextT(moveEvt.clientX));
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const updateGlobalTransformParam = <K extends keyof BasicMotionParams>(
    key: K,
    value: BasicMotionParams[K]
  ) => {
    setActivePresetId('custom');
    const nextParams = { ...params, [key]: value };
    setParams(nextParams);
    if (key === 'bounceHeight' && typeof value === 'number') {
      setKeyframes((prev) =>
        prev.map((kf) => {
          if (kf.yOffset >= -6 || kf.isEnteringPipe) return kf;
          const isSecondJump = kf.t > 0.45;
          return {
            ...kf,
            yOffset: isSecondJump ? -value : -Math.round(value * 0.76),
          };
        })
      );
    }
    if (key === 'rotationDeg' && typeof value === 'number') {
      setKeyframes((prev) =>
        prev.map((kf) => {
          if (kf.t < 0.45) return kf;
          if (kf.t < 0.7) return { ...kf, rotationDeg: Math.round(value * 0.613) };
          return { ...kf, rotationDeg: value };
        })
      );
    }
    if (key === 'minOpacity' && typeof value === 'number') {
      setKeyframes((prev) =>
        prev.map((kf) => {
          if (kf.yOffset < -20 && !kf.isEnteringPipe) {
            return { ...kf, opacity: value };
          }
          return kf;
        })
      );
    }
    if (key === 'squashAmount' && typeof value === 'number') {
      const sq = value / 100;
      setKeyframes((prev) =>
        prev.map((kf) => {
          if (kf.isEnteringPipe) return kf;
          if (Math.abs(kf.yOffset) <= 4) {
            const sy = Number((100 * (1 - sq)).toFixed(1));
            const sx = Number(((100 * 100) / Math.max(45, sy)).toFixed(1));
            return { ...kf, scaleX: sx, scaleY: sy };
          }
          // Keep mid-air apex relaxed for smooth weightless hang time without snap
          return { ...kf, scaleX: 100, scaleY: 100 };
        })
      );
    }
    onPracticeInteract?.();
  };

  const toggleDrawer = (id: Exclude<BasicDrawerId, null>) => {
    setOpenDrawer((prev) => {
      const next = prev === id ? null : id;
      if (next === 'null') {
        setShowNullOverlay(true);
      }
      return next;
    });
  };

  const isEasyEaseActive = easeMode === 'easy-ease';

  const drawerButtons: Array<{
    id: Exclude<BasicDrawerId, null>;
    label: string;
    icon: React.ReactNode;
  }> = [
    { id: 'presets', label: 'Actions', icon: <Wand2 className="w-4 h-4" /> },
    { id: 'transform', label: 'Transform', icon: <SlidersHorizontal className="w-4 h-4" /> },
    { id: 'null', label: 'Null', icon: <BoxSelect className="w-4 h-4" /> },
    { id: 'check', label: 'Check', icon: <HelpCircle className="w-4 h-4" /> },
  ];

  const sortedKeyframes = [...keyframes].sort((a, b) => a.t - b.t);
  const sortedNullKeyframes = [...nullKeyframes].sort((a, b) => a.t - b.t);
  const selectedSquashPct = selectedKeyframe
    ? Math.round(100 - selectedKeyframe.scaleY)
    : 0;
  const playheadLeftExpr = `calc(12px + (100% - 24px) * ${timeT.toFixed(4)})`;

  return (
    <section
      id="basic-motion"
      className="max-w-7xl mx-auto px-4 sm:px-6"
      aria-labelledby="basic-motion-heading"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-4">
        <h1
          id="basic-motion-heading"
          className="text-xl sm:text-2xl font-bold tracking-tight text-white"
        >
          Basic Motion · Tocatto
        </h1>
        {isCompleted && (
          <span className="text-xs font-medium text-emerald-400">
            Basic Motion explored ✓
          </span>
        )}
      </div>

      {/* Main Simplified AE Workspace */}
      <div className="flex flex-col lg:flex-row gap-3 items-stretch">
        <div
          className="flex-1 min-w-0 bg-[#1C1F26] border border-[#2D323E] rounded-lg overflow-hidden flex flex-col"
          data-playing={isPlaying ? 'true' : 'false'}
          data-phase={hudFrame.phaseLabel}
          data-time-t={timeT.toFixed(3)}
        >
          {/* Comp Panel Header (no cluttered frame counters) */}
          <div className="px-3.5 py-2 bg-[#21252E] border-b border-[#2D323E] flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <span className="font-semibold text-white">Comp: World_1_1_Tocatto</span>
              <span aria-hidden="true" className="text-slate-500">·</span>
              <span className="text-blue-400 font-medium">{hudFrame.phaseLabel}</span>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setShowBounceTrail((v) => !v)}
                aria-label="Toggle Motion Path"
                aria-pressed={showBounceTrail}
                title="Motion Path"
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                  showBounceTrail
                    ? 'bg-blue-600/20 text-blue-300 border-blue-500/50'
                    : 'bg-[#14161B] text-slate-400 border-[#2D323E] hover:text-white'
                }`}
              >
                <Spline className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Path</span>
              </button>
              <button
                type="button"
                onClick={() => setShowAnchorCrosshair((v) => !v)}
                aria-label="Toggle Anchor Point"
                aria-pressed={showAnchorCrosshair}
                title="Anchor Point (Y)"
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                  showAnchorCrosshair
                    ? 'bg-rose-600/20 text-rose-300 border-rose-500/50'
                    : 'bg-[#14161B] text-slate-400 border-[#2D323E] hover:text-white'
                }`}
              >
                <Crosshair className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Anchor</span>
              </button>
              <button
                type="button"
                onClick={() => setShowNullOverlay((v) => !v)}
                aria-label="Toggle Null Object Box"
                aria-pressed={showNullOverlay}
                title="Null Object Box"
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                  showNullOverlay
                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/50'
                    : 'bg-[#14161B] text-slate-400 border-[#2D323E] hover:text-white'
                }`}
              >
                <BoxSelect className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Null</span>
              </button>
            </div>
          </div>

          {/* Stage Canvas */}
          <div className="bg-[#0F1116] p-3 sm:p-5 flex flex-col items-center justify-center">
            <div className="w-full max-w-[760px] rounded overflow-hidden border border-[#2D323E] shadow-lg bg-[#EDF6FF]">
              <canvas
                ref={canvasRef}
                width={680}
                height={370}
                data-testid="basic-tomato-canvas"
                className="w-full h-auto block"
                aria-label="After Effects Tomato-Cat composition stage"
              />
            </div>

            <div className="w-full max-w-[760px] mt-2 flex items-center justify-between text-[11px] font-mono text-slate-400 gap-3">
              <span className="whitespace-nowrap">Active Camera · 960×540</span>
              <span className="text-amber-300 whitespace-nowrap">4.8s Loop</span>
            </div>
          </div>

          {/* Clean After Effects Editable Keyframe Timeline (No Frame Numbers) */}
          <div className="bg-[#181B22] border-t border-[#2D323E] p-3 space-y-2.5">
            {/* Transport Controls */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setIsPlaying((p) => !p)}
                  aria-label={isPlaying ? 'Pause' : 'Play'}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors cursor-pointer whitespace-nowrap"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="w-3.5 h-3.5" />
                      <span>Pause</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5" />
                      <span>Play</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleReset}
                  aria-label="Reset Composition"
                  title="Reset Keyframes"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-[#2D323E] bg-[#14161B] text-slate-200 text-xs font-medium hover:bg-[#242832] transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() => applyEaseMode(isEasyEaseActive ? 'linear' : 'easy-ease')}
                  aria-label="Toggle F9 Easy Ease"
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    isEasyEaseActive
                      ? 'bg-blue-600/20 border-blue-500/50 text-blue-300'
                      : 'bg-[#14161B] border-[#2D323E] text-slate-300'
                  }`}
                >
                  <Activity className="w-3.5 h-3.5" />
                  <span>{isEasyEaseActive ? 'F9 Smooth' : 'Linear'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleAddKeyframeAtPlayhead}
                  aria-label="Add Keyframe at Playhead"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-[#2D323E] bg-[#14161B] text-slate-200 text-xs font-medium hover:bg-[#242832] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Add Key</span>
                </button>
              </div>

              <span className="text-[11px] text-slate-400">
                Drag blue playhead or ◆ keyframes · Click to edit
              </span>
            </div>

            {/* AE Split Layer Stack + Keyframe-Only Timeline Track */}
            <div className="border border-[#2D323E] rounded bg-[#14161B] overflow-hidden text-xs">
              {/* Interactive Visual Time Ruler + Draggable Playhead Cap */}
              <div className="grid grid-cols-12 border-b border-[#252A34] bg-[#1B1F27] text-[11px] text-slate-400">
                <div className="col-span-5 sm:col-span-4 px-3 py-2 flex items-center justify-between border-r border-[#252A34]">
                  <span className="font-medium text-slate-300">Layer</span>
                  <span className="text-[10px] text-slate-500">Pick Whip &amp; Keys</span>
                </div>
                <div
                  ref={rulerRef}
                  onPointerDown={(e) => handleTimelineScrubPointerDown(e, rulerRef.current)}
                  data-testid="timeline-ruler"
                  className="col-span-7 sm:col-span-8 relative px-3 py-2 flex items-center cursor-ew-resize select-none"
                >
                  <div
                    className="w-full flex items-center justify-between opacity-35 pointer-events-none"
                    aria-hidden="true"
                  >
                    {Array.from({ length: 13 }).map((_, idx) => (
                      <span
                        key={idx}
                        className={`w-px bg-slate-400 ${idx % 4 === 0 ? 'h-2.5' : 'h-1.5'}`}
                      />
                    ))}
                  </div>

                  {/* Draggable AE Blue Playhead Cap */}
                  <button
                    type="button"
                    data-testid="timeline-playhead-handle"
                    aria-label="Drag timeline playhead"
                    title="Drag playhead left or right"
                    onPointerDown={(e) =>
                      handleTimelineScrubPointerDown(e, rulerRef.current)
                    }
                    onKeyDown={(e) => {
                      if (e.key === 'ArrowLeft') {
                        e.preventDefault();
                        handleScrub(timeT - 0.04);
                      } else if (e.key === 'ArrowRight') {
                        e.preventDefault();
                        handleScrub(timeT + 0.04);
                      }
                    }}
                    className="absolute top-0.5 bottom-0 -translate-x-1/2 w-5 flex flex-col items-center justify-end cursor-ew-resize z-30 group focus:outline-none"
                    style={{ left: playheadLeftExpr }}
                  >
                    <span className="w-3.5 h-3.5 rounded-t-sm bg-blue-500 border border-blue-200 shadow-sm group-hover:bg-blue-400 transition-colors rotate-45 -mb-1.5" />
                    <span className="w-0.5 h-2 bg-blue-400" />
                  </button>
                </div>
              </div>

              {/* Track Rows */}
              <div className="divide-y divide-[#252A34]">
                {/* Row 1: Null_Control + Editable Null Keyframes */}
                <div className="grid grid-cols-12 items-center">
                  <div className="col-span-5 sm:col-span-4 px-3 py-2 flex items-center justify-between gap-2 border-r border-[#252A34] font-mono">
                    <span className="inline-flex items-center gap-2 text-amber-300 truncate">
                      <span className="w-2 h-3 rounded-xs bg-amber-400 shrink-0" />
                      <span className="truncate">1. Null_Control</span>
                    </span>
                    <span className="text-[10px] text-amber-400/80 shrink-0">P · S</span>
                  </div>
                  <div
                    ref={nullTrackRef}
                    onPointerDown={(e) =>
                      handleTimelineScrubPointerDown(e, nullTrackRef.current)
                    }
                    data-testid="null-keyframe-track"
                    className="col-span-7 sm:col-span-8 relative h-10 px-3 flex items-center bg-[#101218] cursor-ew-resize select-none"
                  >
                    <div className="w-full h-2.5 rounded-xs bg-amber-500/20 border border-amber-500/35 pointer-events-none" />
                    <div
                      className="absolute top-0 bottom-0 w-0.5 bg-blue-400 z-10 pointer-events-none"
                      style={{ left: playheadLeftExpr }}
                    />

                    {/* Editable Null Object Keyframes */}
                    {sortedNullKeyframes.map((nkf) => {
                      const isSelected =
                        selectedTarget.layer === 'null' &&
                        selectedNullKeyframe?.id === nkf.id;
                      return (
                        <button
                          key={nkf.id}
                          type="button"
                          onPointerDown={(e) => handleNullKeyframePointerDown(e, nkf)}
                          aria-label={`${nkf.label} null keyframe`}
                          title={`${nkf.label} — Drag to re-time Null or click to edit`}
                          data-testid={`null-keyframe-${nkf.id}`}
                          className={`absolute top-1/2 -translate-y-1/2 -translate-x-1/2 p-1 rounded cursor-ew-resize z-20 transition-colors ${
                            isSelected
                              ? 'bg-amber-400/25 ring-1 ring-amber-300'
                              : 'hover:bg-amber-500/20'
                          }`}
                          style={{
                            left: `calc(12px + (100% - 24px) * ${nkf.t.toFixed(4)})`,
                          }}
                        >
                          <Diamond
                            className={`w-3.5 h-3.5 transition-transform ${
                              isSelected
                                ? 'fill-amber-300 text-amber-100 scale-125'
                                : 'fill-amber-400 text-amber-200 hover:scale-110'
                            }`}
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Row 2: Tocatto + Pick Whip Toggle + Editable Keyframe Track */}
                <div className="grid grid-cols-12 items-center">
                  <div className="col-span-5 sm:col-span-4 px-3 py-2.5 border-r border-[#252A34] space-y-1">
                    <div className="flex items-center justify-between gap-2 font-mono">
                      <span className="inline-flex items-center gap-2 text-white truncate">
                        <Eye className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="w-2 h-3 rounded-xs bg-rose-500 shrink-0" />
                        <span className="truncate">2. Tocatto</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setNullLinked((v) => !v);
                          setShowNullOverlay(true);
                          onPracticeInteract?.();
                        }}
                        aria-label="Toggle Pick Whip to Null_Control"
                        aria-pressed={nullLinked}
                        title="Click to toggle Pick Whip parent to 1. Null_Control"
                        className={`text-[11px] px-1.5 py-0.5 rounded border transition-colors cursor-pointer shrink-0 ${
                          nullLinked
                            ? 'text-emerald-300 border-emerald-500/40 bg-emerald-950/50 hover:bg-emerald-900/60'
                            : 'text-slate-400 border-[#2D323E] bg-[#14161B] hover:text-white'
                        }`}
                      >
                        {nullLinked ? '↳ Null' : 'Unlinked'}
                      </button>
                    </div>
                    <div className="pl-5 text-[11px] font-mono text-slate-400">
                      P · S · R · T
                    </div>
                  </div>

                  {/* Interactive Keyframe-Only Track */}
                  <div
                    ref={trackRef}
                    onPointerDown={(e) =>
                      handleTimelineScrubPointerDown(e, trackRef.current)
                    }
                    data-testid="editable-keyframe-track"
                    className="col-span-7 sm:col-span-8 relative h-14 px-3 flex items-center bg-[#101218] cursor-ew-resize select-none"
                  >
                    {/* Layer Span Bar */}
                    <div className="w-full h-3 rounded-xs bg-rose-500/20 border border-rose-500/35 pointer-events-none" />

                    {/* Live Blue Playhead synced to Tocatto motion */}
                    <div
                      className="absolute top-0 bottom-0 w-0.5 bg-blue-400 z-10 pointer-events-none"
                      style={{ left: playheadLeftExpr }}
                    />

                    {/* Editable Diamond Keyframes */}
                    {sortedKeyframes.map((kf) => {
                      const isSelected =
                        selectedTarget.layer === 'cat' &&
                        kf.id === selectedKeyframe?.id;
                      return (
                        <button
                          key={kf.id}
                          type="button"
                          onPointerDown={(e) => handleKeyframePointerDown(e, kf)}
                          aria-label={`${kf.label} keyframe`}
                          title={`${kf.label} — Drag to move timing or click to edit`}
                          data-testid={`keyframe-${kf.id}`}
                          className={`absolute top-1/2 -translate-y-1/2 -translate-x-1/2 p-1 rounded cursor-ew-resize z-20 transition-colors ${
                            isSelected
                              ? 'bg-amber-500/20 ring-1 ring-amber-400/70'
                              : 'hover:bg-blue-500/20'
                          }`}
                          style={{
                            left: `calc(12px + (100% - 24px) * ${kf.t.toFixed(4)})`,
                          }}
                        >
                          {drawAeKeyframeIcon(isEasyEaseActive, isSelected)}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Inline Selected Keyframe Editor (Supports both Null_Control and Tocatto keyframes) */}
            {selectedTarget.layer === 'null' && selectedNullKeyframe ? (
              <div
                className="rounded border border-amber-500/40 bg-[#14161B] px-3 py-2.5 space-y-2"
                data-testid="null-keyframe-editor"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Diamond className="w-3.5 h-3.5 fill-amber-400 text-amber-200" />
                    <span className="text-xs font-semibold text-amber-200">
                      Edit Null Keyframe: {selectedNullKeyframe.label}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleDeleteSelectedKeyframe}
                      disabled={nullKeyframes.length <= 2}
                      aria-label="Delete Selected Null Keyframe"
                      className="inline-flex items-center gap-1 px-2 py-1 rounded border border-[#2D323E] text-[11px] text-slate-300 hover:text-rose-300 hover:border-rose-500/50 disabled:opacity-40 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px]">
                  <label className="space-y-1">
                    <div className="flex items-center justify-between text-slate-300">
                      <span>Null Position X</span>
                      <span className="font-mono text-amber-300">
                        {Math.round(selectedNullKeyframe.x)} px
                      </span>
                    </div>
                    <input
                      type="range"
                      aria-label="Edit null keyframe X position"
                      min={-150}
                      max={150}
                      step={5}
                      value={Math.round(selectedNullKeyframe.x)}
                      onChange={(e) => {
                        const x = Number(e.target.value);
                        updateSelectedNullKeyframe((kf) => ({ ...kf, x }));
                      }}
                      className="w-full cursor-pointer accent-amber-500"
                    />
                  </label>

                  <label className="space-y-1">
                    <div className="flex items-center justify-between text-slate-300">
                      <span>Null Scale</span>
                      <span className="font-mono text-amber-300">
                        {Math.round(selectedNullKeyframe.scalePct)} %
                      </span>
                    </div>
                    <input
                      type="range"
                      aria-label="Edit null keyframe scale"
                      min={60}
                      max={150}
                      step={5}
                      value={Math.round(selectedNullKeyframe.scalePct)}
                      onChange={(e) => {
                        const scalePct = Number(e.target.value);
                        updateSelectedNullKeyframe((kf) => ({ ...kf, scalePct }));
                      }}
                      className="w-full cursor-pointer accent-amber-500"
                    />
                  </label>
                </div>
              </div>
            ) : selectedKeyframe ? (
              <div
                className="rounded border border-[#2D323E] bg-[#14161B] px-3 py-2.5 space-y-2"
                data-testid="keyframe-editor"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Diamond className="w-3.5 h-3.5 fill-amber-400 text-amber-300" />
                    <span className="text-xs font-semibold text-white">
                      Edit Keyframe: {selectedKeyframe.label}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleDeleteSelectedKeyframe}
                      disabled={keyframes.length <= 2}
                      aria-label="Delete Selected Keyframe"
                      className="inline-flex items-center gap-1 px-2 py-1 rounded border border-[#2D323E] text-[11px] text-slate-300 hover:text-rose-300 hover:border-rose-500/50 disabled:opacity-40 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-[11px]">
                  <label className="space-y-1">
                    <span className="block text-slate-400">Jump Height</span>
                    <input
                      type="range"
                      aria-label="Edit keyframe jump height"
                      min={0}
                      max={170}
                      step={4}
                      value={Math.max(0, Math.round(-selectedKeyframe.yOffset))}
                      onChange={(e) => {
                        const lift = Number(e.target.value);
                        updateSelectedKeyframe((kf) => ({
                          ...kf,
                          yOffset: -lift,
                        }));
                      }}
                      className="w-full cursor-pointer accent-blue-500"
                    />
                  </label>

                  <label className="space-y-1">
                    <span className="block text-slate-400">Left / Right</span>
                    <input
                      type="range"
                      aria-label="Edit keyframe horizontal position"
                      min={-185}
                      max={185}
                      step={5}
                      value={Math.round(selectedKeyframe.x)}
                      onChange={(e) => {
                        const x = Number(e.target.value);
                        updateSelectedKeyframe((kf) => ({ ...kf, x }));
                      }}
                      className="w-full cursor-pointer accent-blue-500"
                    />
                  </label>

                  <label className="space-y-1">
                    <span className="block text-slate-400">Squash / Stretch</span>
                    <input
                      type="range"
                      aria-label="Edit keyframe squash and stretch"
                      min={-25}
                      max={40}
                      step={2}
                      value={clamp(selectedSquashPct, -25, 40)}
                      onChange={(e) => {
                        const sq = Number(e.target.value);
                        const sy = clamp(100 - sq, 55, 130);
                        const sx = Number(((100 * 100) / sy).toFixed(1));
                        updateSelectedKeyframe((kf) => ({
                          ...kf,
                          scaleX: sx,
                          scaleY: sy,
                        }));
                      }}
                      className="w-full cursor-pointer accent-blue-500"
                    />
                  </label>

                  <label className="space-y-1">
                    <span className="block text-slate-400">Spin</span>
                    <input
                      type="range"
                      aria-label="Edit keyframe rotation"
                      min={-360}
                      max={720}
                      step={15}
                      value={Math.round(selectedKeyframe.rotationDeg)}
                      onChange={(e) => {
                        const rot = Number(e.target.value);
                        updateSelectedKeyframe((kf) => ({ ...kf, rotationDeg: rot }));
                      }}
                      className="w-full cursor-pointer accent-blue-500"
                    />
                  </label>

                  <label className="space-y-1">
                    <span className="block text-slate-400">Opacity</span>
                    <input
                      type="range"
                      aria-label="Edit keyframe opacity"
                      min={0}
                      max={100}
                      step={5}
                      value={Math.round(selectedKeyframe.opacity)}
                      onChange={(e) => {
                        const opacity = Number(e.target.value);
                        updateSelectedKeyframe((kf) => ({ ...kf, opacity }));
                      }}
                      className="w-full cursor-pointer accent-blue-500"
                    />
                  </label>
                </div>
              </div>
            ) : null}
          </div>
        </div>

        {/* Expandable Control Drawer */}
        {openDrawer !== null && (
          <aside
            className="w-full lg:w-[350px] shrink-0 bg-[#1C1F26] border border-[#2D323E] rounded-lg p-4 flex flex-col justify-between gap-3"
            aria-label="Expanded After Effects property panel"
          >
            <div className="space-y-3.5">
              <div className="flex items-center justify-between pb-2 border-b border-[#2D323E]">
                <span className="text-xs font-semibold text-white">
                  {openDrawer === 'presets' && 'Core Motion Actions'}
                  {openDrawer === 'transform' && 'Transform (P · S · R · T · A)'}
                  {openDrawer === 'null' && 'Null Object (Ctrl+Alt+Shift+Y)'}
                  {openDrawer === 'check' && 'Memory Check & Next'}
                </span>
                <button
                  type="button"
                  onClick={() => setOpenDrawer(null)}
                  aria-label="Close control panel"
                  className="p-1 rounded text-slate-400 hover:text-white hover:bg-[#2A2F3B] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {openDrawer === 'presets' && (
                <div className="space-y-2.5" data-testid="core-motion-actions">
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Master the <strong className="text-white">4 Core Actions (P · S · R · T)</strong> one by one, then run <strong className="text-emerald-300">All Combined</strong> to hop twice, flip, and warp down the Mario Pipe!
                  </p>
                  <div className="grid grid-cols-1 gap-2">
                    {MOTION_PRESETS.map((preset) => {
                      const active = activePresetId === preset.id;
                      const isCombo = preset.id === 'combo-pipe';
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => applyPreset(preset.id)}
                          aria-pressed={active}
                          className={`text-left rounded-md border px-3 py-2 transition-colors cursor-pointer ${
                            active
                              ? isCombo
                                ? 'border-emerald-500 bg-emerald-950/40 text-white'
                                : 'border-blue-500 bg-[#232834] text-white'
                              : 'border-[#2D323E] bg-[#14161B] text-slate-300 hover:border-slate-500'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 mb-0.5">
                            <span className="text-xs font-semibold">{preset.name}</span>
                            <kbd className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-[#2A2F3B] text-slate-200 shrink-0">
                              {preset.focusShortcut}
                            </kbd>
                          </div>
                          <p className="text-[11px] text-slate-300 leading-snug">
                            {preset.plainRule}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {openDrawer === 'transform' && (
                <div className="space-y-3" data-testid="basics-controls-panel">
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <label htmlFor="slider-bounce-height" className="font-medium text-slate-200">
                        Position (P) — Jump Height
                      </label>
                      <span className="font-mono text-blue-400 tabular-nums">
                        {params.bounceHeight} px
                      </span>
                    </div>
                    <input
                      id="slider-bounce-height"
                      type="range"
                      min={0}
                      max={160}
                      step={5}
                      value={params.bounceHeight}
                      onChange={(e) =>
                        updateGlobalTransformParam('bounceHeight', Number(e.target.value))
                      }
                      className="w-full cursor-pointer"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <label htmlFor="slider-squash" className="font-medium text-slate-200">
                        Scale (S) — Squash &amp; Stretch
                      </label>
                      <span className="font-mono text-blue-400 tabular-nums">
                        {params.squashAmount} %
                      </span>
                    </div>
                    <input
                      id="slider-squash"
                      type="range"
                      min={0}
                      max={45}
                      step={2}
                      value={params.squashAmount}
                      onChange={(e) =>
                        updateGlobalTransformParam('squashAmount', Number(e.target.value))
                      }
                      className="w-full cursor-pointer"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <label htmlFor="slider-rotation" className="font-medium text-slate-200">
                        Rotation (R) — Mid-Air Spin
                      </label>
                      <span className="font-mono text-blue-400 tabular-nums">
                        {params.rotationDeg} °
                      </span>
                    </div>
                    <input
                      id="slider-rotation"
                      type="range"
                      min={-360}
                      max={360}
                      step={15}
                      value={params.rotationDeg}
                      onChange={(e) =>
                        updateGlobalTransformParam('rotationDeg', Number(e.target.value))
                      }
                      className="w-full cursor-pointer"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <label htmlFor="slider-opacity" className="font-medium text-slate-200">
                        Opacity (T) — Ghost Fade
                      </label>
                      <span className="font-mono text-blue-400 tabular-nums">
                        {params.minOpacity} %
                      </span>
                    </div>
                    <input
                      id="slider-opacity"
                      type="range"
                      min={10}
                      max={100}
                      step={5}
                      value={params.minOpacity}
                      onChange={(e) =>
                        updateGlobalTransformParam('minOpacity', Number(e.target.value))
                      }
                      className="w-full cursor-pointer"
                    />
                  </div>

                  <div className="pt-2.5 border-t border-[#2D323E] flex items-center justify-between gap-2">
                    <div>
                      <span className="text-xs font-semibold text-white">Anchor (A / Y)</span>
                      <p className="text-[11px] text-slate-400">
                        {params.anchorMode === 'bottom' ? 'Feet pivot' : 'Center pivot'}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 p-0.5 bg-[#14161B] border border-[#2D323E] rounded">
                      {(['bottom', 'center'] as AnchorMode[]).map((mode) => (
                        <button
                          key={mode}
                          type="button"
                          onClick={() => updateGlobalTransformParam('anchorMode', mode)}
                          className={`px-2.5 py-1 text-xs font-medium rounded transition-colors cursor-pointer ${
                            params.anchorMode === mode
                              ? 'bg-[#2A2F3B] text-white'
                              : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          {mode === 'bottom' ? 'Feet' : 'Center'}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {openDrawer === 'null' && (
                <div className="space-y-3" data-testid="null-drawer-panel">
                  <p className="text-xs text-slate-400 leading-relaxed">
                    A <strong className="text-slate-200">Null Object</strong> is an invisible control box. Add <strong className="text-amber-300">◆ Keyframes</strong> on <code className="text-amber-200">1. Null_Control</code> and link <code className="text-white">2. Tocatto</code> with the Pick Whip to carry all hops together!
                  </p>

                  <div className="flex items-center justify-between gap-2 bg-[#14161B] border border-[#2D323E] rounded p-2.5">
                    <span className="text-xs font-mono text-slate-200">2. Tocatto</span>
                    <button
                      type="button"
                      onClick={() => {
                        setNullLinked((v) => !v);
                        setShowNullOverlay(true);
                        onPracticeInteract?.();
                      }}
                      aria-pressed={nullLinked}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-semibold transition-colors cursor-pointer ${
                        nullLinked
                          ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                          : 'bg-[#2A2F3B] text-slate-300 hover:text-white'
                      }`}
                    >
                      {nullLinked ? (
                        <>
                          <Link2 className="w-3.5 h-3.5" />
                          <span>↳ Null Linked</span>
                        </>
                      ) : (
                        <>
                          <Unlink2 className="w-3.5 h-3.5" />
                          <span>Unlinked</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setShowNullOverlay(true);
                        setNullKeyframes(DEFAULT_GLIDE_NULL_KEYFRAMES);
                        setSelectedTarget({
                          layer: 'null',
                          id: DEFAULT_GLIDE_NULL_KEYFRAMES[1].id,
                        });
                        setIsPlaying(true);
                        onPracticeInteract?.();
                      }}
                      className="px-2.5 py-1.5 rounded bg-amber-500/20 border border-amber-500/50 text-amber-200 text-xs font-semibold hover:bg-amber-500/30 transition-colors cursor-pointer"
                    >
                      Animate Null Keys
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setNullKeyframes(DEFAULT_NEUTRAL_NULL_KEYFRAMES);
                        setNullOffsetX(0);
                        setNullScalePct(100);
                        setSelectedTarget({
                          layer: 'null',
                          id: DEFAULT_NEUTRAL_NULL_KEYFRAMES[0].id,
                        });
                        onPracticeInteract?.();
                      }}
                      className="px-2.5 py-1.5 rounded bg-[#14161B] border border-[#2D323E] text-slate-300 text-xs font-medium hover:text-white transition-colors cursor-pointer"
                    >
                      Reset Null Keys
                    </button>
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <label htmlFor="slider-null-x" className="text-slate-200 font-medium">
                        Null Shift X (Base Offset)
                      </label>
                      <span className="font-mono text-amber-300 tabular-nums">
                        {nullOffsetX} px
                      </span>
                    </div>
                    <input
                      id="slider-null-x"
                      type="range"
                      min={-120}
                      max={120}
                      step={5}
                      value={nullOffsetX}
                      onChange={(e) => {
                        setShowNullOverlay(true);
                        setNullOffsetX(Number(e.target.value));
                        onPracticeInteract?.();
                      }}
                      className="w-full cursor-pointer"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <label htmlFor="slider-null-scale" className="text-slate-200 font-medium">
                        Null Scale (Base)
                      </label>
                      <span className="font-mono text-amber-300 tabular-nums">
                        {nullScalePct} %
                      </span>
                    </div>
                    <input
                      id="slider-null-scale"
                      type="range"
                      min={70}
                      max={130}
                      step={5}
                      value={nullScalePct}
                      onChange={(e) => {
                        setShowNullOverlay(true);
                        setNullScalePct(Number(e.target.value));
                        onPracticeInteract?.();
                      }}
                      className="w-full cursor-pointer"
                    />
                  </div>
                </div>
              )}

              {openDrawer === 'check' && (
                <div className="space-y-3">
                  <QuickMemoryCheck question={LESSON_CHECKS.basic} />
                  {onGoToAdvanced && (
                    <button
                      type="button"
                      onClick={onGoToAdvanced}
                      className="w-full px-3.5 py-2 rounded-md bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 transition-colors cursor-pointer"
                    >
                      Next: 2.5D &amp; Rigging →
                    </button>
                  )}
                </div>
              )}
            </div>

            {openDrawer !== 'check' && onGoToAdvanced && (
              <div className="pt-2 border-t border-[#2D323E] flex justify-end">
                <button
                  type="button"
                  onClick={onGoToAdvanced}
                  className="px-3.5 py-2 rounded-md bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 transition-colors cursor-pointer whitespace-nowrap"
                >
                  Next: 2.5D &amp; Rigging →
                </button>
              </div>
            )}
          </aside>
        )}

        {/* Minimal AE Right-Edge Icon Dock */}
        <div
          className="grid grid-cols-4 lg:flex lg:flex-col gap-1.5 shrink-0 bg-[#1C1F26] border border-[#2D323E] rounded-lg p-1.5"
          aria-label="Expandable tool panels"
        >
          {drawerButtons.map((btn) => {
            const active = openDrawer === btn.id;
            return (
              <button
                key={btn.id}
                type="button"
                onClick={() => toggleDrawer(btn.id)}
                aria-expanded={active}
                className={`flex flex-col items-center justify-center gap-1 px-2 py-2.5 lg:w-16 rounded-md text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-blue-600 text-white'
                    : 'bg-[#14161B] text-slate-400 hover:text-white hover:bg-[#242832]'
                }`}
              >
                {btn.icon}
                <span>{btn.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
