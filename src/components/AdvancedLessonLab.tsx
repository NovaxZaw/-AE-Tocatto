import React, { useEffect, useRef, useState } from 'react';
import {
  Activity,
  Aperture,
  Box,
  Compass,
  Diamond,
  Eye,
  HelpCircle,
  Layers,
  Link2,
  Pause,
  Play,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Unlink2,
  Video,
  X,
} from 'lucide-react';
import {
  DEFAULT_PARALLAX_KEYFRAMES,
  evaluate25DKeyframedCamera,
  evaluateCameraDepthOfField,
  evaluateTomatoRig,
  project3DCameraLayer,
  type AnchorMode,
  type Camera3DRigInput,
  type ParallaxKeyframe,
} from '../utils/motionMath';
import { LESSON_CHECKS } from '../data/courseContent';
import { QuickMemoryCheck } from './QuickMemoryCheck';
import {
  drawCinematicSkyBackdrop,
  drawDriftingClouds,
  drawExactTomatoCat,
  drawHeroRidingCloud,
  drawMarioGroundPlatform,
  drawMarioPipe,
  drawMistLayer,
  drawSeamlessMountainLoop,
  drawSkyBackdrop,
  drawTomatoBody,
  drawTomatoEye,
  drawTomatoMouth,
  drawTomatoShadow,
  drawTomatoStem,
  drawTracksideSilhouettes,
  drawTrainCabinWindowWall,
  drawTrainForegroundSeatsAndStraps,
  onExactTomatoCatReady,
} from '../utils/tomatoPsdAssets';

interface AdvancedLessonLabProps {
  onInteract?: () => void;
  onGoToPsd?: () => void;
  isCompleted?: boolean;
}

type AdvancedModule = 'parallax' | 'rigging';
type CameraRigMode = 'push' | 'orbit' | 'pan' | 'manual';
type ParallaxDrawerId = 'camera' | 'depth' | 'check' | null;
type RigDrawerId = 'rig' | 'check' | null;

function drawAeDiamondIcon(highlighted = false) {
  return (
    <Diamond
      className={`w-3 h-3 ${
        highlighted
          ? 'fill-amber-400 text-amber-300'
          : 'fill-blue-400 text-blue-300'
      }`}
    />
  );
}

export const AdvancedLessonLab: React.FC<AdvancedLessonLabProps> = ({
  onInteract,
  onGoToPsd,
  isCompleted = false,
}) => {
  const [module, setModule] = useState<AdvancedModule>('parallax');

  // --- Part A: Japanese Train Interior -> Window Push-In 2.5D + Controllable Keyframes ---
  const [enable3DLayers, setEnable3DLayers] = useState<boolean>(true);
  const [enableDOF, setEnableDOF] = useState<boolean>(true);
  const [dofAperture, setDofAperture] = useState<number>(78);
  const [cameraMode, setCameraMode] = useState<CameraRigMode>('push');
  const [cameraPanX, setCameraPanX] = useState<number>(0);
  const [cameraPushZ, setCameraPushZ] = useState<number>(-195);
  const [cameraBoomY, setCameraBoomY] = useState<number>(6);
  const [autoGlide, setAutoGlide] = useState<boolean>(true);
  const [viewMode, setViewMode] = useState<'camera' | 'stage'>('camera');
  const [farMtnZ, setFarMtnZ] = useState<number>(920);
  const [midMtnZ, setMidMtnZ] = useState<number>(360);
  const [fgMtnZ, setFgMtnZ] = useState<number>(-140);
  const [parallaxDrawer, setParallaxDrawer] = useState<ParallaxDrawerId>('camera');
  const [parallaxLoopT, setParallaxLoopT] = useState<number>(0);
  const [keyframes, setKeyframes] = useState<ParallaxKeyframe[]>(DEFAULT_PARALLAX_KEYFRAMES);
  const [selectedKfId, setSelectedKfId] = useState<string>('kf-outside');
  const [kfEaseMode, setKfEaseMode] = useState<'easy-ease' | 'linear'>('easy-ease');

  // --- Part B: Rigging State ---
  const [isParented, setIsParented] = useState<boolean>(true);
  const [stemFollowThrough, setStemFollowThrough] = useState<number>(0.65);
  const [headTiltDeg, setHeadTiltDeg] = useState<number>(12);
  const [anchorMode, setAnchorMode] = useState<AnchorMode>('bottom');
  const [rigPlaying, setRigPlaying] = useState<boolean>(true);
  const [blinkPulse, setBlinkPulse] = useState<number>(0);
  const [rigDrawer, setRigDrawer] = useState<RigDrawerId>(null);
  const [rigTimeT, setRigTimeT] = useState<number>(0.2);

  const parallaxCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const dofScratchRef = useRef<HTMLCanvasElement | null>(null);
  const rigCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const parallaxLoopTRef = useRef<number>(parallaxLoopT);
  parallaxLoopTRef.current = parallaxLoopT;
  const rigTimeTRef = useRef<number>(rigTimeT);
  const drawParallaxNowRef = useRef<(() => void) | null>(null);
  const drawRigNowRef = useRef<(() => void) | null>(null);

  const parallaxStateRef = useRef({
    enable3DLayers,
    enableDOF,
    dofAperture,
    cameraMode,
    cameraPanX,
    cameraPushZ,
    cameraBoomY,
    autoGlide,
    viewMode,
    farMtnZ,
    midMtnZ,
    fgMtnZ,
    keyframes,
    kfEaseMode,
  });
  parallaxStateRef.current = {
    enable3DLayers,
    enableDOF,
    dofAperture,
    cameraMode,
    cameraPanX,
    cameraPushZ,
    cameraBoomY,
    autoGlide,
    viewMode,
    farMtnZ,
    midMtnZ,
    fgMtnZ,
    keyframes,
    kfEaseMode,
  };

  const rigStateRef = useRef({
    isParented,
    stemFollowThrough,
    headTiltDeg,
    anchorMode,
    rigPlaying,
    blinkPulse,
  });
  rigStateRef.current = {
    isParented,
    stemFollowThrough,
    headTiltDeg,
    anchorMode,
    rigPlaying,
    blinkPulse,
  };

  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setAutoGlide(false);
      setRigPlaying(false);
    }
  }, []);

  useEffect(() => {
    if (module !== 'parallax') return;
    const canvas = parallaxCanvasRef.current;
    if (!canvas) return;

    let rafId = 0;
    let scrollClock = 0;
    let lastTs = performance.now();
    let hudAccum = 0;
    let isVisible = true;

    const getDofScratch = (sw: number, sh: number): HTMLCanvasElement | null => {
      if (typeof document === 'undefined') return null;
      if (!dofScratchRef.current) {
        dofScratchRef.current = document.createElement('canvas');
      }
      const scratch = dofScratchRef.current;
      if (scratch.width !== sw || scratch.height !== sh) {
        scratch.width = sw;
        scratch.height = sh;
      }
      return scratch;
    };

    // High-speed optical Depth-of-Field helper via downsampled offscreen bokeh buffer
    const drawLayerWithDOF = (
      mainCtx: CanvasRenderingContext2D,
      W: number,
      H: number,
      blurPx: number,
      alpha: number,
      drawFn: (targetCtx: CanvasRenderingContext2D) => void
    ) => {
      if (alpha <= 0.01) return;

      if (blurPx < 0.45) {
        mainCtx.save();
        mainCtx.globalAlpha *= alpha;
        drawFn(mainCtx);
        mainCtx.restore();
        return;
      }

      const scale = Math.max(0.16, 1 / (1 + blurPx * 0.52));
      const sw = Math.max(24, Math.round(W * scale));
      const sh = Math.max(16, Math.round(H * scale));
      const scratch = getDofScratch(sw, sh);
      const sCtx = scratch?.getContext('2d');

      if (!scratch || !sCtx) {
        mainCtx.save();
        mainCtx.globalAlpha *= alpha;
        drawFn(mainCtx);
        mainCtx.restore();
        return;
      }

      sCtx.save();
      sCtx.setTransform(1, 0, 0, 1, 0, 0);
      sCtx.clearRect(0, 0, sw, sh);
      sCtx.scale(sw / W, sh / H);
      drawFn(sCtx);
      sCtx.restore();

      mainCtx.save();
      mainCtx.globalAlpha *= alpha;
      mainCtx.imageSmoothingEnabled = true;
      mainCtx.imageSmoothingQuality = 'high';
      mainCtx.drawImage(scratch, 0, 0, W, H);
      mainCtx.restore();
    };

    const renderParallaxFrame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      const st = parallaxStateRef.current;

      if (st.autoGlide) {
        scrollClock += dt;
        const nextT = (parallaxLoopTRef.current + dt / 9) % 1;
        parallaxLoopTRef.current = nextT;
        hudAccum += dt;
        if (hudAccum >= 0.06) {
          hudAccum = 0;
          setParallaxLoopT(nextT);
        }
      }

      const cycleU = parallaxLoopTRef.current;
      const clock = cycleU * 9;

      const kfEval = evaluate25DKeyframedCamera(cycleU, st.keyframes, st.kfEaseMode);
      let camRig: Camera3DRigInput = kfEval.camRig;
      let activeDofAperture = kfEval.dofAperture;

      if (st.cameraMode === 'manual') {
        camRig = {
          nullPanX: st.cameraPanX,
          nullBoomY: st.cameraBoomY,
          nullPushZ: st.cameraPushZ,
          nullTiltDeg: 0,
          focalLength: 600,
        };
        activeDofAperture = st.dofAperture;
      } else if (st.autoGlide && st.cameraMode === 'orbit') {
        camRig = {
          nullPanX: Math.sin(clock * 0.65) * 34,
          nullBoomY: Math.cos(clock * 0.65) * 8,
          nullPushZ: 20 + Math.sin(clock * 0.45) * 175,
          nullTiltDeg: Math.sin(clock * 0.65) * 0.65,
          focalLength: 600,
        };
      } else if (st.autoGlide && st.cameraMode === 'pan') {
        camRig = {
          nullPanX: Math.sin(clock * 0.72) * 56,
          nullBoomY: st.cameraBoomY,
          nullPushZ: -125,
          nullTiltDeg: Math.sin(clock * 0.72) * 0.4,
          focalLength: 600,
        };
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const W = canvas.width;
      const H = canvas.height;
      ctx.clearRect(0, 0, W, H);

      const zFarMtn = st.enable3DLayers ? st.farMtnZ : 0;
      const zMidMist = st.enable3DLayers ? Math.round((st.farMtnZ + st.midMtnZ) * 0.5) : 0;
      const zMidMtn = st.enable3DLayers ? st.midMtnZ : 0;
      const zClouds = st.enable3DLayers ? 220 : 0;
      const zFgMist = st.enable3DLayers ? -80 : 0;
      const zFgMtn = st.enable3DLayers ? st.fgMtnZ : 0;
      const zTrainWin = st.enable3DLayers ? -240 : 0;
      const zTrainSeats = st.enable3DLayers ? -380 : 0;

      const farMtnProj = project3DCameraLayer(camRig, { id: 'far-mtn', name: 'Far_Mountains', zDepth: zFarMtn }, st.enable3DLayers);
      const midMistProj = project3DCameraLayer(camRig, { id: 'mid-mist', name: 'Mid_Mist', zDepth: zMidMist }, st.enable3DLayers);
      const midMtnProj = project3DCameraLayer(camRig, { id: 'mid-mtn', name: 'Mid_Mountains', zDepth: zMidMtn }, st.enable3DLayers);
      const cloudsProj = project3DCameraLayer(camRig, { id: 'clouds', name: 'Far_Clouds', zDepth: zClouds }, st.enable3DLayers);
      const heroProj = project3DCameraLayer(camRig, { id: 'hero-cloud', name: 'Hero_Cloud_Tomato', zDepth: 0 }, st.enable3DLayers);
      const fgMistProj = project3DCameraLayer(camRig, { id: 'fg-mist', name: 'FG_Mist', zDepth: zFgMist }, st.enable3DLayers);
      const fgMtnProj = project3DCameraLayer(camRig, { id: 'fg-mtn', name: 'FG_Mountains', zDepth: zFgMtn }, st.enable3DLayers);
      const trainWinProj = project3DCameraLayer(camRig, { id: 'train-win', name: 'FG_Train_Window', zDepth: zTrainWin }, st.enable3DLayers);
      const trainSeatsProj = project3DCameraLayer(camRig, { id: 'train-seats', name: 'FG_Train_Seats_Straps', zDepth: zTrainSeats }, st.enable3DLayers);

      const dofArgs = {
        cameraPushZ: st.enable3DLayers ? camRig.nullPushZ : 0,
        focusPlaneZ: 0,
        focalLength: 600,
        aperture: activeDofAperture,
        enableDOF: st.enableDOF && st.enable3DLayers,
      };
      const dofFar = evaluateCameraDepthOfField({ ...dofArgs, layerZ: zFarMtn });
      const dofMidMist = evaluateCameraDepthOfField({ ...dofArgs, layerZ: zMidMist });
      const dofMid = evaluateCameraDepthOfField({ ...dofArgs, layerZ: zMidMtn });
      const dofClouds = evaluateCameraDepthOfField({ ...dofArgs, layerZ: zClouds });
      const dofFgMist = evaluateCameraDepthOfField({ ...dofArgs, layerZ: zFgMist });
      const dofFgMtn = evaluateCameraDepthOfField({ ...dofArgs, layerZ: zFgMtn });
      const dofTrainWin = evaluateCameraDepthOfField({ ...dofArgs, layerZ: zTrainWin });
      const dofTrainSeats = evaluateCameraDepthOfField({ ...dofArgs, layerZ: zTrainSeats });

      if (st.viewMode === 'camera') {
        drawCinematicSkyBackdrop(ctx, W, H);

        // Soft warm bokeh light orbs in distant sky when Depth of Field is active
        if (st.enableDOF && st.enable3DLayers && st.dofAperture > 15) {
          const orbAlpha = (st.dofAperture / 100) * 0.24;
          ctx.save();
          ctx.fillStyle = `rgba(255, 250, 224, ${orbAlpha.toFixed(2)})`;
          [
            { x: W * 0.72, y: H * 0.24, r: 22 },
            { x: W * 0.64, y: H * 0.31, r: 14 },
            { x: W * 0.81, y: H * 0.35, r: 18 },
            { x: W * 0.24, y: H * 0.28, r: 15 },
          ].forEach((orb) => {
            ctx.beginPath();
            ctx.arc(orb.x - camRig.nullPanX * 0.12, orb.y, orb.r, 0, Math.PI * 2);
            ctx.fill();
          });
          ctx.restore();
        }

        const focalHorizonY = H * 0.5;
        const applyCamTransform = (
          targetCtx: CanvasRenderingContext2D,
          proj: ReturnType<typeof project3DCameraLayer>,
          tiltWeight = 1
        ) => {
          targetCtx.translate(W / 2 + proj.screenOffsetX, focalHorizonY + proj.screenOffsetY);
          if (st.enable3DLayers && camRig.nullTiltDeg !== 0) {
            targetCtx.rotate(((camRig.nullTiltDeg * tiltWeight) * Math.PI) / 180);
          }
          targetCtx.scale(proj.zoomGrowthRatio, proj.zoomGrowthRatio);
          targetCtx.translate(-W / 2, -focalHorizonY);
        };

        // 1. Far alpine peaks (+920 Z — slowest loop + soft background DOF blur)
        drawLayerWithDOF(ctx, W, H, dofFar.blurPx, 1, (tCtx) => {
          tCtx.save();
          applyCamTransform(tCtx, farMtnProj, 0.22);
          drawSeamlessMountainLoop(tCtx, W, H * 0.68, scrollClock * 8, 'far');
          tCtx.restore();
        });

        // 2. High valley mist (+640 Z)
        ctx.save();
        applyCamTransform(ctx, midMistProj, 0.38);
        drawMistLayer(ctx, W, H * 0.64, scrollClock * 0.45, 0.42, 12);
        ctx.restore();

        // 3. Midground hand-drawn ridge (+360 Z + moderate background DOF blur)
        drawLayerWithDOF(ctx, W, H, dofMid.blurPx, 1, (tCtx) => {
          tCtx.save();
          applyCamTransform(tCtx, midMtnProj, 0.55);
          drawSeamlessMountainLoop(tCtx, W, H * 0.76, scrollClock * 22, 'mid');
          tCtx.restore();
        });

        // 4. Slow high drifting hand-drawn clouds (+220 Z)
        drawLayerWithDOF(ctx, W, H, dofClouds.blurPx, 1, (tCtx) => {
          tCtx.save();
          applyCamTransform(tCtx, cloudsProj, 0.65);
          drawDriftingClouds(tCtx, W + 160, scrollClock * 0.45, -80);
          tCtx.restore();
        });

        // 5. Hero Cloud + Exact Tomato-Cat Riding It (Z = 0 · Focus Plane — ALWAYS razor sharp!)
        const rideBobY = st.autoGlide ? Math.sin(clock * 1.35) * 6 : 0;
        const rideTiltDeg = st.autoGlide ? Math.sin(clock * 1.35 - 0.5) * 2.0 : 0;
        const heroX = W * 0.5;
        const heroCloudY = H * 0.5 + rideBobY;

        ctx.save();
        applyCamTransform(ctx, heroProj, 1);
        drawHeroRidingCloud(ctx, heroX, heroCloudY + 26, 0.94);

        ctx.save();
        ctx.translate(heroX, heroCloudY - 4);
        ctx.rotate((rideTiltDeg * Math.PI) / 180);
        drawExactTomatoCat(ctx, 0, 0, 25);
        ctx.restore();
        ctx.restore();

        // 6. Foreground valley mist (-80 Z)
        ctx.save();
        applyCamTransform(ctx, fgMistProj, 1.05);
        drawMistLayer(ctx, W, H - 56, scrollClock * 0.65, 0.46, 20);
        ctx.restore();

        // 7. Foreground dark peaks + hand-drawn poles & pines (-140 Z)
        drawLayerWithDOF(ctx, W, H, dofFgMtn.blurPx, 1, (tCtx) => {
          tCtx.save();
          applyCamTransform(tCtx, fgMtnProj, 1.12);
          drawSeamlessMountainLoop(tCtx, W, H - 36, scrollClock * 50, 'fg');
          drawTracksideSilhouettes(tCtx, W, H - 30, scrollClock * 76);
          tCtx.restore();
        });

        // 8. Train Cabin Wall & Window Frame (Z = -240) — smoothly opens & passes camera during push-in!
        const winDist = 600 + zTrainWin - (st.enable3DLayers ? camRig.nullPushZ : 0);
        const winFadeAlpha = !st.enable3DLayers
          ? 1
          : Math.min(1, Math.max(0, (winDist - 125) / 85));

        drawLayerWithDOF(ctx, W, H, dofTrainWin.blurPx, winFadeAlpha, (tCtx) => {
          tCtx.save();
          applyCamTransform(tCtx, trainWinProj, 1.15);
          drawTrainCabinWindowWall(tCtx, W, H);
          tCtx.restore();
        });

        // 9. Closest Train Interior Seats & Dangling Grab-Straps (Z = -380) — sweeps past lens first!
        const seatDist = 600 + zTrainSeats - (st.enable3DLayers ? camRig.nullPushZ : 0);
        const seatFadeAlpha = !st.enable3DLayers
          ? 1
          : Math.min(1, Math.max(0, (seatDist - 115) / 110));
        const strapSway = st.autoGlide ? Math.sin(clock * 1.8) * 0.06 : 0;

        drawLayerWithDOF(ctx, W, H, dofTrainSeats.blurPx, seatFadeAlpha, (tCtx) => {
          tCtx.save();
          // Scale reference cleanly so at cameraPushZ = -195 the seats frame the left/right edges inside the train
          applyCamTransform(tCtx, trainSeatsProj, 1.25);
          tCtx.translate(W / 2, H / 2);
          tCtx.scale(1.38, 1.38);
          tCtx.translate(-W / 2, -H / 2);
          drawTrainForegroundSeatsAndStraps(tCtx, W, H, strapSway);
          tCtx.restore();
        });

        // Compact Camera_Null + Focus status chip in top-left corner
        const stagePhase =
          camRig.nullPushZ < -60
            ? 'Inside Train'
            : camRig.nullPushZ < 110
            ? 'Passing Window'
            : 'Outside · Focus on Cat';
        const hudText = st.enable3DLayers
          ? `${stagePhase} · Z:${camRig.nullPushZ >= 0 ? '+' : ''}${Math.round(camRig.nullPushZ)} · DOF:${st.enableDOF ? `${dofFar.blurPx.toFixed(1)}px` : 'OFF'}`
          : `2D FLAT · Z:${Math.round(camRig.nullPushZ)}`;
        ctx.font = '600 11px "JetBrains Mono", monospace';
        const hudW = Math.ceil(ctx.measureText(hudText).width) + 18;
        ctx.fillStyle = 'rgba(13, 16, 23, 0.82)';
        ctx.fillRect(12, 12, hudW, 22);
        ctx.fillStyle = st.enable3DLayers ? '#FBBF24' : '#94A3B8';
        ctx.fillText(hudText, 21, 27);
      } else {
        // Z-Depth Top-Down Cutaway showing all 8 depth planes, Focus Plane (Z=0), & Camera travel!
        ctx.fillStyle = '#13151A';
        ctx.fillRect(0, 0, W, H);

        ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
        ctx.lineWidth = 1;
        for (let gx = 40; gx < W; gx += 40) {
          ctx.beginPath();
          ctx.moveTo(gx, 0);
          ctx.lineTo(gx, H);
          ctx.stroke();
        }
        for (let gy = 40; gy < H; gy += 40) {
          ctx.beginPath();
          ctx.moveTo(0, gy);
          ctx.lineTo(W, gy);
          ctx.stroke();
        }

        const cutawayCenterX = W / 2 - 74;
        const planes = [
          { label: 'Far_Mountains', z: zFarMtn, color: '#93C5FD', w: 235, dof: dofFar.blurPx },
          { label: 'Mid_Mist', z: zMidMist, color: '#CBD5E1', w: 215, dof: dofMidMist.blurPx },
          { label: 'Mid_Mountains', z: zMidMtn, color: '#5EEAD4', w: 195, dof: dofMid.blurPx },
          { label: 'Hero_Cloud + Cat', z: 0, color: '#F43F5E', w: 145, dof: 0 },
          { label: 'FG_Mist', z: zFgMist, color: '#E2E8F0', w: 220, dof: dofFgMist.blurPx },
          { label: 'FG_Mountains', z: zFgMtn, color: '#14B8A6', w: 245, dof: dofFgMtn.blurPx },
          { label: 'FG_Train_Window', z: zTrainWin, color: '#F59E0B', w: 270, dof: dofTrainWin.blurPx },
          { label: 'FG_Train_Seats', z: zTrainSeats, color: '#FB923C', w: 290, dof: dofTrainSeats.blurPx },
        ];

        const camX = cutawayCenterX + camRig.nullPanX * 0.45;
        const camY = 314 - (st.enable3DLayers ? (camRig.nullPushZ / 240) * 44 : 0);

        ctx.fillStyle = 'rgba(59, 130, 246, 0.1)';
        ctx.beginPath();
        ctx.moveTo(camX, camY);
        ctx.lineTo(camX - 195, 36);
        ctx.lineTo(camX + 195, 36);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = 'rgba(59, 130, 246, 0.55)';
        ctx.setLineDash([4, 4]);
        ctx.stroke();
        ctx.setLineDash([]);

        // Focus Plane green indicator line locked on Hero_Cloud + Cat (index 3 -> y = 139)
        if (st.enableDOF && st.enable3DLayers) {
          const focusY = 49 + 3 * 30;
          ctx.strokeStyle = 'rgba(52, 211, 153, 0.45)';
          ctx.lineWidth = 1.5;
          ctx.setLineDash([6, 4]);
          ctx.beginPath();
          ctx.moveTo(30, focusY);
          ctx.lineTo(W - 30, focusY);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        planes.forEach((plane, idx) => {
          const yPos = st.enable3DLayers
            ? 49 + idx * 30
            : 164;
          ctx.strokeStyle = plane.color;
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(cutawayCenterX - plane.w / 2, yPos);
          ctx.lineTo(cutawayCenterX + plane.w / 2, yPos);
          ctx.stroke();

          ctx.fillStyle = plane.z === 0 ? '#FDA4AF' : '#E2E8F0';
          ctx.font = '600 10.5px "JetBrains Mono", monospace';
          const dofTag =
            plane.z === 0
              ? 'FOCUS'
              : st.enableDOF && st.enable3DLayers
              ? `DOF ${plane.dof.toFixed(1)}px`
              : '';
          ctx.fillText(
            `${plane.label} (${plane.z >= 0 ? `+${plane.z}` : plane.z})${dofTag ? ` · ${dofTag}` : ''}`,
            cutawayCenterX + plane.w / 2 + 10,
            yPos + 4
          );
        });

        ctx.strokeStyle = '#F59E0B';
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 3]);
        ctx.strokeRect(camX - 14, camY - 14, 28, 28);
        ctx.setLineDash([]);

        ctx.fillStyle = '#3B82F6';
        ctx.beginPath();
        ctx.arc(camX, camY, 6, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#FBBF24';
        ctx.font = '600 11px "JetBrains Mono", monospace';
        ctx.fillText('3D_Camera ↳ Camera_Null', camX + 18, camY + 4);
      }
    };

    const loop = (now: number) => {
      if (!isVisible || !parallaxStateRef.current.autoGlide) {
        rafId = 0;
        return;
      }
      renderParallaxFrame(now);
      rafId = requestAnimationFrame(loop);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible) {
          renderParallaxFrame(performance.now());
          if (parallaxStateRef.current.autoGlide && !rafId) {
            lastTs = performance.now();
            rafId = requestAnimationFrame(loop);
          }
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(canvas);

    const unsubscribeReady = onExactTomatoCatReady(() => {
      if (isVisible) {
        renderParallaxFrame(performance.now());
      }
    });

    drawParallaxNowRef.current = () => renderParallaxFrame(performance.now());

    renderParallaxFrame(performance.now());
    if (autoGlide) {
      rafId = requestAnimationFrame(loop);
    }

    return () => {
      drawParallaxNowRef.current = null;
      unsubscribeReady();
      observer.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [
    module,
    enable3DLayers,
    enableDOF,
    dofAperture,
    cameraMode,
    cameraPanX,
    cameraPushZ,
    cameraBoomY,
    autoGlide,
    viewMode,
    farMtnZ,
    midMtnZ,
    fgMtnZ,
    keyframes,
    kfEaseMode,
  ]);

  useEffect(() => {
    if (!autoGlide && module === 'parallax') {
      drawParallaxNowRef.current?.();
    }
  }, [parallaxLoopT, keyframes, kfEaseMode, autoGlide, module]);

  useEffect(() => {
    if (module !== 'rigging') return;
    const canvas = rigCanvasRef.current;
    if (!canvas) return;

    let rafId = 0;
    let cloudClock = 0;
    let lastTs = performance.now();
    let hudAccum = 0;
    let isVisible = true;

    const renderRigFrame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      const st = rigStateRef.current;

      if (st.rigPlaying) {
        rigTimeTRef.current = (rigTimeTRef.current + dt * 0.85) % 1;
        cloudClock += dt * 0.55;
        hudAccum += dt;
        if (hudAccum >= 0.06) {
          hudAccum = 0;
          setRigTimeT(rigTimeTRef.current);
        }
      }
      const tClock = rigTimeTRef.current;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const W = canvas.width;
      const H = canvas.height;
      const groundY = H - 84;
      const baseX = W / 2;
      const r = 46;
      const rigSizeScale = 0.70;
      const restCenterY = groundY - r * rigSizeScale * 0.94;
      const anchorOffsetY = st.anchorMode === 'bottom' ? r * rigSizeScale * 0.94 : 0;

      ctx.clearRect(0, 0, W, H);
      drawSkyBackdrop(ctx, W, H);
      drawDriftingClouds(ctx, W, cloudClock);
      drawMarioPipe(ctx, W - 110, groundY, 86);
      drawMarioGroundPlatform(ctx, 0, groundY, W, H - groundY);

      const rig = evaluateTomatoRig({
        t: tClock,
        isParented: st.isParented,
        stemFollowThrough: st.stemFollowThrough,
        headTiltDeg: st.headTiltDeg,
        anchorMode: st.anchorMode,
      });

      const blinkActive = now - st.blinkPulse < 180;
      const eyeScaleY = blinkActive ? 0.12 : 1;

      drawTomatoShadow(
        ctx,
        baseX + rig.body.x,
        groundY + 2,
        r * rigSizeScale * (1 - Math.abs(rig.body.y) / 220),
        0.26
      );

      const drawWithPart = (
        part: typeof rig.body,
        drawFn: (localCenterY: number) => void
      ) => {
        ctx.save();
        ctx.translate(
          baseX + part.x,
          restCenterY + anchorOffsetY + part.y
        );
        ctx.rotate((part.rotationDeg * Math.PI) / 180);
        ctx.scale(part.scaleX * rigSizeScale, part.scaleY * rigSizeScale);
        drawFn(-anchorOffsetY / rigSizeScale);
        ctx.restore();
      };

      drawWithPart(rig.body, (cy) => drawTomatoBody(ctx, 0, cy, r));
      drawWithPart(rig.eyes, (cy) => {
        drawTomatoEye(ctx, -14, cy - 6, eyeScaleY, 'left');
        drawTomatoEye(ctx, 14, cy - 6, eyeScaleY, 'right');
      });
      drawWithPart(rig.mouth, (cy) => drawTomatoMouth(ctx, 0, cy + 12));
      drawWithPart(rig.stem, (cy) =>
        drawTomatoStem(ctx, 0, cy - r * 0.85)
      );

      if (!st.isParented) {
        ctx.fillStyle = 'rgba(225, 29, 72, 0.9)';
        ctx.fillRect(14, 14, 370, 28);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '600 12px "DM Sans", sans-serif';
        ctx.fillText(
          'Unparented! Kitty eyes & stem stay behind when body moves.',
          24,
          32
        );
      }
    };

    const loop = (now: number) => {
      if (!isVisible || !rigStateRef.current.rigPlaying) {
        rafId = 0;
        return;
      }
      renderRigFrame(now);
      rafId = requestAnimationFrame(loop);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible) {
          renderRigFrame(performance.now());
          if (rigStateRef.current.rigPlaying && !rafId) {
            lastTs = performance.now();
            rafId = requestAnimationFrame(loop);
          }
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(canvas);

    drawRigNowRef.current = () => renderRigFrame(performance.now());
    renderRigFrame(performance.now());
    if (rigPlaying) {
      rafId = requestAnimationFrame(loop);
    }

    return () => {
      drawRigNowRef.current = null;
      observer.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [module, isParented, stemFollowThrough, headTiltDeg, anchorMode, rigPlaying, blinkPulse]);

  useEffect(() => {
    if (!rigPlaying && module === 'rigging') {
      drawRigNowRef.current?.();
    }
  }, [rigTimeT, rigPlaying, module]);

  const handleRigScrub = (nextT: number) => {
    setRigPlaying(false);
    rigTimeTRef.current = nextT;
    setRigTimeT(nextT);
    onInteract?.();
  };

  const handleModuleSwitch = (next: AdvancedModule) => {
    setModule(next);
    onInteract?.();
  };

  const resetCameraRig = () => {
    setEnable3DLayers(true);
    setEnableDOF(true);
    setDofAperture(78);
    setCameraMode('push');
    setKeyframes(DEFAULT_PARALLAX_KEYFRAMES);
    setSelectedKfId('kf-outside');
    setKfEaseMode('easy-ease');
    setCameraPanX(0);
    setCameraPushZ(-195);
    setCameraBoomY(6);
    setFarMtnZ(920);
    setMidMtnZ(360);
    setFgMtnZ(-140);
    setParallaxLoopT(0);
    parallaxLoopTRef.current = 0;
    setAutoGlide(true);
  };

  const handleScrubParallax = (nextT: number) => {
    setAutoGlide(false);
    setCameraMode('push');
    parallaxLoopTRef.current = nextT;
    setParallaxLoopT(nextT);
    onInteract?.();
  };

  const handleSelectKeyframe = (kf: ParallaxKeyframe) => {
    setAutoGlide(false);
    setCameraMode('push');
    setSelectedKfId(kf.id);
    parallaxLoopTRef.current = kf.t;
    setParallaxLoopT(kf.t);
    setCameraPushZ(kf.pushZ);
    setCameraPanX(kf.panX);
    setCameraBoomY(kf.boomY);
    setDofAperture(kf.dofAperture);
    setParallaxDrawer('camera');
    onInteract?.();
  };

  const updateSelectedKeyframe = (
    field: 'pushZ' | 'panX' | 'boomY' | 'dofAperture' | 't',
    value: number
  ) => {
    setAutoGlide(false);
    setCameraMode('push');
    setKeyframes((prev) =>
      prev.map((kf) => (kf.id === selectedKfId ? { ...kf, [field]: value } : kf))
    );
    if (field === 't') {
      parallaxLoopTRef.current = value;
      setParallaxLoopT(value);
    } else {
      const target = keyframes.find((k) => k.id === selectedKfId);
      if (target) {
        parallaxLoopTRef.current = target.t;
        setParallaxLoopT(target.t);
      }
      if (field === 'pushZ') setCameraPushZ(value);
      if (field === 'panX') setCameraPanX(value);
      if (field === 'boomY') setCameraBoomY(value);
      if (field === 'dofAperture') {
        setEnableDOF(true);
        setDofAperture(value);
      }
    }
    onInteract?.();
  };

  const selectedKeyframe =
    keyframes.find((k) => k.id === selectedKfId) ?? keyframes[0];

  const parallaxDockButtons: Array<{
    id: Exclude<ParallaxDrawerId, null>;
    label: string;
    icon: React.ReactNode;
  }> = [
    { id: 'camera', label: 'Camera', icon: <Video className="w-4 h-4" /> },
    { id: 'depth', label: 'Depth', icon: <Layers className="w-4 h-4" /> },
    { id: 'check', label: 'Check', icon: <HelpCircle className="w-4 h-4" /> },
  ];

  const rigDockButtons: Array<{
    id: Exclude<RigDrawerId, null>;
    label: string;
    icon: React.ReactNode;
  }> = [
    { id: 'rig', label: 'Rig', icon: <SlidersHorizontal className="w-4 h-4" /> },
    { id: 'check', label: 'Check', icon: <HelpCircle className="w-4 h-4" /> },
  ];

  const parallaxFrameSec = (parallaxLoopT * 9).toFixed(1);
  const rigFrameNum = Math.round(rigTimeT * 30);

  return (
    <section
      id="advanced-lesson"
      className="max-w-7xl mx-auto px-4 sm:px-6"
      aria-labelledby="advanced-heading"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-4">
        <h1
          id="advanced-heading"
          className="text-xl sm:text-2xl font-bold tracking-tight text-white"
        >
          2.5D Train Push-In &amp; Pick Whip Rigging
        </h1>

        <div
          className="inline-flex items-center gap-1 p-1 bg-[#1C1F26] border border-[#2D323E] rounded-md self-start sm:self-auto"
          role="tablist"
          aria-label="Lesson 02 topic selector"
        >
          <button
            type="button"
            role="tab"
            aria-selected={module === 'parallax'}
            onClick={() => handleModuleSwitch('parallax')}
            className={`px-3 py-1.5 text-xs font-semibold rounded transition-colors cursor-pointer whitespace-nowrap ${
              module === 'parallax'
                ? 'bg-[#2A2F3B] text-white'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Part A: 2.5D Parallax
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={module === 'rigging'}
            onClick={() => handleModuleSwitch('rigging')}
            className={`px-3 py-1.5 text-xs font-semibold rounded transition-colors cursor-pointer whitespace-nowrap ${
              module === 'rigging'
                ? 'bg-[#2A2F3B] text-white'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Part B: Tomato Rigging
          </button>
        </div>
      </div>

      {module === 'parallax' ? (
        <div className="flex flex-col lg:flex-row gap-3 items-stretch">
          {/* Main AE Train Push-In 2.5D + Depth of Field Preview */}
          <div className="flex-1 min-w-0 bg-[#1C1F26] border border-[#2D323E] rounded-lg overflow-hidden flex flex-col">
            <div className="px-3.5 py-2 bg-[#21252E] border-b border-[#2D323E] flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs text-slate-300">
                <span className="font-semibold text-white">Comp: Train_Push_25D</span>
                <span aria-hidden="true" className="text-slate-500">·</span>
                <span className="font-mono text-amber-300">
                  3D_Camera ↳ Camera_Null
                </span>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setEnable3DLayers((v) => !v);
                    onInteract?.();
                  }}
                  aria-pressed={enable3DLayers}
                  aria-label="Toggle 3D Layer Switch"
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-medium border cursor-pointer whitespace-nowrap ${
                    enable3DLayers
                      ? 'bg-blue-600/20 text-blue-300 border-blue-500/50'
                      : 'bg-[#14161B] text-slate-400 border-[#2D323E] hover:text-white'
                  }`}
                >
                  <Box className="w-3.5 h-3.5" />
                  <span>{enable3DLayers ? '3D: ON' : '3D: OFF'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setEnableDOF((v) => !v);
                    onInteract?.();
                  }}
                  aria-pressed={enableDOF}
                  aria-label="Toggle Camera Depth of Field"
                  title="Camera Depth of Field (Blur)"
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-medium border cursor-pointer whitespace-nowrap ${
                    enableDOF
                      ? 'bg-purple-600/25 text-purple-200 border-purple-500/50'
                      : 'bg-[#14161B] text-slate-400 border-[#2D323E] hover:text-white'
                  }`}
                >
                  <Aperture className="w-3.5 h-3.5" />
                  <span>{enableDOF ? 'DOF: ON' : 'DOF: OFF'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setViewMode(viewMode === 'camera' ? 'stage' : 'camera')}
                  aria-label={viewMode === 'camera' ? 'Switch to Z-Depth Cutaway' : 'Switch to Camera View'}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-medium border cursor-pointer whitespace-nowrap ${
                    viewMode === 'stage'
                      ? 'bg-emerald-600/20 text-emerald-300 border-emerald-500/50'
                      : 'bg-[#14161B] text-slate-300 border-[#2D323E] hover:text-white'
                  }`}
                >
                  {viewMode === 'camera' ? (
                    <>
                      <Compass className="w-3.5 h-3.5" />
                      <span>Z-Depth Cutaway</span>
                    </>
                  ) : (
                    <>
                      <Eye className="w-3.5 h-3.5" />
                      <span>Camera View</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Dark AE Viewer Frame */}
            <div className="bg-[#0F1116] p-3 sm:p-5 flex flex-col items-center justify-center">
              <div className="w-full max-w-[760px] rounded overflow-hidden border border-[#2D323E] shadow-lg bg-[#141821]">
                <canvas
                  ref={parallaxCanvasRef}
                  width={680}
                  height={370}
                  data-testid="parallax-canvas"
                  className="w-full h-auto block"
                  aria-label="Interactive train interior push-in 2.5D parallax and depth of field stage"
                />
              </div>

              <div className="w-full max-w-[760px] mt-2 flex flex-col sm:flex-row sm:items-center justify-between text-[11px] font-mono text-slate-400 gap-1 sm:gap-3">
                <span className="whitespace-nowrap">100% · Active Camera · DOF {enableDOF ? 'On' : 'Off'}</span>
                <span className="text-slate-300 font-sans truncate">
                  Inside Japanese commuter train (seats &amp; straps) → pushes past straight catenary poles to Tocatto
                </span>
              </div>
            </div>

            {/* Neat AE Bottom Timeline with Controllable Keyframes */}
            <div className="bg-[#181B22] border-t border-[#2D323E] p-3 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setAutoGlide((v) => !v);
                      onInteract?.();
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 cursor-pointer whitespace-nowrap"
                  >
                    {autoGlide ? (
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
                    onClick={() => {
                      setKfEaseMode((m) => (m === 'easy-ease' ? 'linear' : 'easy-ease'));
                      onInteract?.();
                    }}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-medium border cursor-pointer whitespace-nowrap ${
                      kfEaseMode === 'easy-ease'
                        ? 'bg-amber-500/15 text-amber-300 border-amber-500/40'
                        : 'bg-[#14161B] text-slate-300 border-[#2D323E] hover:border-slate-500'
                    }`}
                  >
                    <Activity className="w-3.5 h-3.5" />
                    <span>{kfEaseMode === 'easy-ease' ? 'F9: Easy Ease' : 'Linear'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={resetCameraRig}
                    aria-label="Reset 3D Camera Rig"
                    title="Reset Camera"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-[#2D323E] bg-[#14161B] text-slate-200 text-xs font-medium hover:bg-[#242832] cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>

                <span className="text-xs font-mono text-blue-400 tabular-nums">
                  {parallaxFrameSec}s / 09.0s · {isCompleted ? 'Completed ✓' : 'Keyframed'}
                </span>
              </div>

              <div className="flex items-center gap-2.5">
                <label htmlFor="parallax-scrubber" className="sr-only">
                  Scrub 2.5D camera timeline
                </label>
                <input
                  id="parallax-scrubber"
                  type="range"
                  min={0}
                  max={1}
                  step={0.005}
                  value={parallaxLoopT}
                  onChange={(e) => handleScrubParallax(Number(e.target.value))}
                  className="w-full cursor-pointer"
                />
              </div>

              {/* AE Split Layer Stack | Controllable Keyframe Track */}
              <div className="border border-[#2D323E] rounded bg-[#14161B] overflow-hidden text-xs">
                <div className="grid grid-cols-12 border-b border-[#252A34] bg-[#1B1F27] text-[10px] font-mono text-slate-400">
                  <div className="col-span-6 sm:col-span-5 px-3 py-1 flex items-center justify-between border-r border-[#252A34]">
                    <span className="font-sans font-medium text-slate-300 text-[11px]">Layer Stack</span>
                    <span>Z-Depth / Focus</span>
                  </div>
                  <div className="col-span-6 sm:col-span-7 px-3 py-1 flex items-center justify-between">
                    <span>00s (Train)</span>
                    <span>04.5s (Outside)</span>
                    <span>09s</span>
                  </div>
                </div>

                <div className="divide-y divide-[#252A34]">
                  {[
                    {
                      name: '1. FG_JP_Train_Seats',
                      tagColor: 'bg-orange-400',
                      barColor: 'bg-orange-500/20 border-orange-500/40',
                      meta: `Z: ${enable3DLayers ? '-380' : '0'} · Blur`,
                      metaClass: 'text-orange-300',
                      hasKeys: false,
                    },
                    {
                      name: '2. FG_Train_Window',
                      tagColor: 'bg-indigo-400',
                      barColor: 'bg-indigo-500/20 border-indigo-500/40',
                      meta: `Z: ${enable3DLayers ? '-240' : '0'} · Blur`,
                      metaClass: 'text-indigo-300',
                      hasKeys: false,
                    },
                    {
                      name: '3. Camera_Null',
                      tagColor: 'bg-amber-400',
                      barColor: 'bg-amber-500/20 border-amber-500/40',
                      meta: cameraMode === 'manual' ? `Manual Z:${cameraPushZ}` : `KF: ${selectedKeyframe.label}`,
                      metaClass: 'text-amber-300',
                      hasKeys: true,
                    },
                    {
                      name: '4. 3D_Camera (DOF)',
                      tagColor: 'bg-blue-400',
                      barColor: 'bg-blue-500/20 border-blue-500/40',
                      meta: '↳ Camera_Null',
                      metaClass: 'text-emerald-400',
                      hasKeys: false,
                    },
                    {
                      name: '5. Hero_Cloud + Cat',
                      tagColor: 'bg-rose-500',
                      barColor: 'bg-rose-500/25 border-rose-500/40',
                      meta: 'Z: 0 · Sharp Focus',
                      metaClass: 'text-rose-300',
                      hasKeys: true,
                    },
                  ].map((row) => (
                    <div key={row.name} className="grid grid-cols-12 items-center">
                      <div className="col-span-6 sm:col-span-5 px-3 py-1.5 flex items-center justify-between gap-2 border-r border-[#252A34] font-mono">
                        <span className="inline-flex items-center gap-1.5 text-slate-200 truncate">
                          <Eye className="w-3 h-3 text-slate-500 shrink-0" />
                          <span className={`w-1.5 h-3 rounded-xs ${row.tagColor} shrink-0`} />
                          <span className="truncate">{row.name}</span>
                        </span>
                        <span className={`hidden sm:inline text-[10px] shrink-0 ${row.metaClass}`}>{row.meta}</span>
                      </div>

                      <div className="col-span-6 sm:col-span-7 relative h-7 px-3 flex items-center bg-[#101218]">
                        <div
                          className="absolute top-0 bottom-0 w-0.5 bg-blue-400/90 z-10 pointer-events-none"
                          style={{ left: `${(parallaxLoopT * 100).toFixed(1)}%` }}
                        />
                        <div className={`w-full h-3 rounded-xs border ${row.barColor}`} />
                        {row.hasKeys && (
                          <div className="absolute inset-x-3 inset-y-0 z-20 pointer-events-none">
                            {keyframes.map((kf) => {
                              const isNear = Math.abs(parallaxLoopT - kf.t) < 0.05;
                              const isSelected = selectedKfId === kf.id;
                              return (
                                <button
                                  key={`${row.name}-${kf.id}`}
                                  type="button"
                                  onClick={() => handleSelectKeyframe(kf)}
                                  aria-label={`Jump to keyframe ${kf.label} on ${row.name}`}
                                  title={`${kf.label} (${(kf.t * 9).toFixed(1)}s) · Z:${kf.pushZ}`}
                                  style={{ left: `${(kf.t * 100).toFixed(1)}%` }}
                                  className="pointer-events-auto absolute top-1/2 -translate-y-1/2 -translate-x-1/2 p-0.5 cursor-pointer hover:scale-125 transition-transform"
                                >
                                  {drawAeDiamondIcon(isSelected || isNear)}
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Expandable Hidden Drawer (Default null) */}
          {parallaxDrawer !== null && (
            <aside
              className="w-full lg:w-[350px] shrink-0 bg-[#1C1F26] border border-[#2D323E] rounded-lg p-4 flex flex-col justify-between gap-3"
              aria-label="Expanded 2.5D camera panel"
            >
              <div className="space-y-3.5">
                <div className="flex items-center justify-between pb-2 border-b border-[#2D323E]">
                  <span className="text-xs font-semibold text-white">
                    {parallaxDrawer === 'camera' && '3D Camera ↳ Camera_Null & DOF'}
                    {parallaxDrawer === 'depth' && 'Mountain Z-Depth Planes'}
                    {parallaxDrawer === 'check' && 'Memory Check & Next'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setParallaxDrawer(null)}
                    aria-label="Close 2.5D panel"
                    className="p-1 rounded text-slate-400 hover:text-white hover:bg-[#2A2F3B] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {parallaxDrawer === 'camera' && (
                  <div className="space-y-3">
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Click any <strong className="text-amber-300">keyframe diamond</strong> on the timeline or below to edit its exact <span className="font-mono text-slate-200">Z / X / Y / DOF</span> position inside the Japanese train or outside.
                    </p>

                    <div className="grid grid-cols-3 gap-1.5">
                      {[
                        { id: 'push', label: 'Train Push-In' },
                        { id: 'orbit', label: 'Orbit' },
                        { id: 'pan', label: 'Pan' },
                      ].map((preset) => {
                        const active = autoGlide && cameraMode === preset.id;
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() => {
                              setCameraMode(preset.id as CameraRigMode);
                              setAutoGlide(true);
                              onInteract?.();
                            }}
                            aria-pressed={active}
                            className={`px-2 py-1.5 rounded text-xs font-medium border cursor-pointer whitespace-nowrap ${
                              active
                                ? 'bg-blue-600 text-white border-blue-500'
                                : 'bg-[#14161B] text-slate-300 border-[#2D323E] hover:border-slate-500'
                            }`}
                          >
                            {preset.label}
                          </button>
                        );
                      })}
                    </div>

                    {/* Keyframe Selector Grid */}
                    <div>
                      <div className="flex items-center justify-between text-[11px] font-medium text-slate-300 mb-1.5">
                        <span>Controllable Keyframes</span>
                        <span className="font-mono text-amber-300 tabular-nums">
                          {(selectedKeyframe.t * 9).toFixed(1)}s
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-1.5" role="group" aria-label="Select 2.5D camera keyframe">
                        {keyframes.map((kf) => {
                          const isSelected = kf.id === selectedKfId;
                          return (
                            <button
                              key={kf.id}
                              type="button"
                              onClick={() => handleSelectKeyframe(kf)}
                              aria-pressed={isSelected}
                              className={`flex items-center justify-between gap-1.5 px-2.5 py-1.5 rounded text-xs font-medium border cursor-pointer whitespace-nowrap ${
                                isSelected
                                  ? 'bg-amber-500/20 text-amber-200 border-amber-400/60'
                                  : 'bg-[#14161B] text-slate-300 border-[#2D323E] hover:border-slate-500'
                              }`}
                            >
                              <span className="inline-flex items-center gap-1.5 truncate">
                                <Diamond className={`w-2.5 h-2.5 shrink-0 ${isSelected ? 'fill-amber-400 text-amber-300' : 'fill-blue-400 text-blue-300'}`} />
                                <span className="truncate">{kf.label}</span>
                              </span>
                              <span className="font-mono text-[10px] text-slate-400 tabular-nums">
                                {(kf.t * 9).toFixed(1)}s
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="space-y-2.5 bg-[#14161B] border border-[#2D323E] rounded-md p-3">
                      <div>
                        <div className="flex items-center justify-between text-xs mb-1">
                          <label htmlFor="slider-camera-push" className="font-medium text-slate-200">
                            Push-In Travel (Z)
                          </label>
                          <span className="font-mono text-amber-300 tabular-nums">
                            {selectedKeyframe.pushZ >= 0 ? `+${selectedKeyframe.pushZ}` : selectedKeyframe.pushZ} px
                          </span>
                        </div>
                        <input
                          id="slider-camera-push"
                          type="range"
                          min={-210}
                          max={250}
                          step={5}
                          value={selectedKeyframe.pushZ}
                          onChange={(e) => updateSelectedKeyframe('pushZ', Number(e.target.value))}
                          className="w-full cursor-pointer"
                        />
                      </div>

                      <div>
                        <div className="flex items-center justify-between text-xs mb-1">
                          <label htmlFor="slider-dof-aperture" className="font-medium text-slate-200">
                            DOF Aperture (Blur)
                          </label>
                          <span className="font-mono text-purple-300 tabular-nums">
                            {enableDOF ? `${selectedKeyframe.dofAperture}%` : 'OFF'}
                          </span>
                        </div>
                        <input
                          id="slider-dof-aperture"
                          type="range"
                          min={0}
                          max={100}
                          step={5}
                          value={selectedKeyframe.dofAperture}
                          onChange={(e) => updateSelectedKeyframe('dofAperture', Number(e.target.value))}
                          className="w-full cursor-pointer"
                        />
                      </div>

                      <div>
                        <div className="flex items-center justify-between text-xs mb-1">
                          <label htmlFor="slider-camera-pan" className="font-medium text-slate-200">
                            Camera Pan (X)
                          </label>
                          <span className="font-mono text-blue-400 tabular-nums">
                            {selectedKeyframe.panX} px
                          </span>
                        </div>
                        <input
                          id="slider-camera-pan"
                          type="range"
                          min={-120}
                          max={120}
                          step={5}
                          value={selectedKeyframe.panX}
                          onChange={(e) => updateSelectedKeyframe('panX', Number(e.target.value))}
                          className="w-full cursor-pointer"
                        />
                      </div>

                      <div>
                        <div className="flex items-center justify-between text-xs mb-1">
                          <label htmlFor="slider-camera-boom" className="font-medium text-slate-200">
                            Boom Lift (Y)
                          </label>
                          <span className="font-mono text-blue-400 tabular-nums">
                            {selectedKeyframe.boomY} px
                          </span>
                        </div>
                        <input
                          id="slider-camera-boom"
                          type="range"
                          min={-60}
                          max={60}
                          step={5}
                          value={selectedKeyframe.boomY}
                          onChange={(e) => updateSelectedKeyframe('boomY', Number(e.target.value))}
                          className="w-full cursor-pointer"
                        />
                      </div>

                      <div>
                        <div className="flex items-center justify-between text-xs mb-1">
                          <label htmlFor="slider-keyframe-time" className="font-medium text-slate-200">
                            Keyframe Time
                          </label>
                          <span className="font-mono text-emerald-400 tabular-nums">
                            {(selectedKeyframe.t * 9).toFixed(1)} s
                          </span>
                        </div>
                        <input
                          id="slider-keyframe-time"
                          type="range"
                          min={0}
                          max={9}
                          step={0.1}
                          value={Number((selectedKeyframe.t * 9).toFixed(1))}
                          onChange={(e) => updateSelectedKeyframe('t', Number(e.target.value) / 9)}
                          className="w-full cursor-pointer"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {parallaxDrawer === 'depth' && (
                  <div className="space-y-3">
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Adjust each mountain range’s Z-depth behind{' '}
                      <span className="font-mono text-slate-200">FG_Train_Window (-240)</span> and{' '}
                      <span className="font-mono text-slate-200">Hero_Cloud (0 · Focus)</span>.
                    </p>

                    <div className="space-y-3 bg-[#14161B] border border-[#2D323E] rounded-md p-3">
                      <div>
                        <div className="flex items-center justify-between text-xs mb-1">
                          <label htmlFor="slider-z-far" className="text-slate-200 font-medium">
                            Far_Mountains (+Z)
                          </label>
                          <span className="font-mono text-blue-400 tabular-nums">
                            +{farMtnZ} px
                          </span>
                        </div>
                        <input
                          id="slider-z-far"
                          type="range"
                          min={200}
                          max={1400}
                          step={50}
                          value={farMtnZ}
                          onChange={(e) => setFarMtnZ(Number(e.target.value))}
                          disabled={!enable3DLayers}
                          className="w-full cursor-pointer disabled:opacity-40"
                        />
                      </div>

                      <div>
                        <div className="flex items-center justify-between text-xs mb-1">
                          <label htmlFor="slider-z-mid" className="text-slate-200 font-medium">
                            Mid_Mountains (+Z)
                          </label>
                          <span className="font-mono text-teal-400 tabular-nums">
                            +{midMtnZ} px
                          </span>
                        </div>
                        <input
                          id="slider-z-mid"
                          type="range"
                          min={60}
                          max={700}
                          step={30}
                          value={midMtnZ}
                          onChange={(e) => setMidMtnZ(Number(e.target.value))}
                          disabled={!enable3DLayers}
                          className="w-full cursor-pointer disabled:opacity-40"
                        />
                      </div>

                      <div>
                        <div className="flex items-center justify-between text-xs mb-1">
                          <label htmlFor="slider-z-fg" className="text-slate-200 font-medium">
                            FG_Mountains (-Z)
                          </label>
                          <span className="font-mono text-amber-300 tabular-nums">
                            {fgMtnZ} px
                          </span>
                        </div>
                        <input
                          id="slider-z-fg"
                          type="range"
                          min={-210}
                          max={0}
                          step={15}
                          value={fgMtnZ}
                          onChange={(e) => setFgMtnZ(Number(e.target.value))}
                          disabled={!enable3DLayers}
                          className="w-full cursor-pointer disabled:opacity-40"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {parallaxDrawer === 'check' && (
                  <div className="space-y-3">
                    <QuickMemoryCheck question={LESSON_CHECKS.advanced} />
                    {onGoToPsd && (
                      <button
                        type="button"
                        onClick={onGoToPsd}
                        className="w-full px-3.5 py-2 rounded-md bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 transition-colors cursor-pointer"
                      >
                        Next: Get Practice PSDs →
                      </button>
                    )}
                  </div>
                )}
              </div>

              {parallaxDrawer !== 'check' && onGoToPsd && (
                <div className="pt-2 border-t border-[#2D323E] flex justify-end">
                  <button
                    type="button"
                    onClick={onGoToPsd}
                    className="px-3.5 py-2 rounded-md bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Next: Get Practice PSDs →
                  </button>
                </div>
              )}
            </aside>
          )}

          {/* Minimal Right-Edge AE Icon Dock */}
          <div
            className="grid grid-cols-3 lg:flex lg:flex-col gap-1.5 shrink-0 bg-[#1C1F26] border border-[#2D323E] rounded-lg p-1.5"
            aria-label="Expandable 2.5D tool panels"
          >
            {parallaxDockButtons.map((btn) => {
              const active = parallaxDrawer === btn.id;
              return (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() =>
                    setParallaxDrawer((prev) => (prev === btn.id ? null : btn.id))
                  }
                  aria-expanded={active}
                  className={`flex flex-col items-center justify-center gap-1 px-2 py-2.5 lg:w-16 rounded-md text-[11px] font-medium cursor-pointer whitespace-nowrap ${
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
      ) : (
        <div className="flex flex-col lg:flex-row gap-3 items-stretch">
          {/* Main AE Rigging Preview + Keyframe Timeline */}
          <div className="flex-1 min-w-0 bg-[#1C1F26] border border-[#2D323E] rounded-lg overflow-hidden flex flex-col">
            <div className="px-3.5 py-2 bg-[#21252E] border-b border-[#2D323E] flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs text-slate-300">
                <span className="font-semibold text-white">Comp: Tomato_Rig</span>
                <span aria-hidden="true" className="text-slate-500">·</span>
                <span className={isParented ? 'text-emerald-400 font-medium' : 'text-rose-400 font-medium'}>
                  {isParented ? '4 Children ↳ Tomato_Body' : 'Unlinked'}
                </span>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setIsParented((v) => !v);
                    onInteract?.();
                  }}
                  aria-pressed={isParented}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-medium border cursor-pointer whitespace-nowrap ${
                    isParented
                      ? 'bg-emerald-600/20 text-emerald-300 border-emerald-500/50'
                      : 'bg-rose-600/20 text-rose-300 border-rose-500/50'
                  }`}
                >
                  {isParented ? <Link2 className="w-3.5 h-3.5" /> : <Unlink2 className="w-3.5 h-3.5" />}
                  <span>{isParented ? 'Parented' : 'Unparented'}</span>
                </button>
              </div>
            </div>

            <div className="bg-[#0F1116] p-3 sm:p-5 flex flex-col items-center justify-center">
              <div className="w-full max-w-[760px] rounded overflow-hidden border border-[#2D323E] shadow-lg bg-[#EDF6FF]">
                <canvas
                  ref={rigCanvasRef}
                  width={680}
                  height={370}
                  data-testid="rigging-canvas"
                  className="w-full h-auto block"
                  aria-label="Interactive tomato character rigging stage"
                />
              </div>

              <div className="w-full max-w-[760px] mt-2 flex flex-col sm:flex-row sm:items-center justify-between text-[11px] font-mono text-slate-400 gap-1 sm:gap-3">
                <span className="whitespace-nowrap">100% · Active Camera · Pick Whip Rig</span>
                <span className="text-slate-300 font-sans truncate">
                  Toggle Parented vs Unparented to see eyes &amp; stem follow Tomato_Body
                </span>
              </div>
            </div>

            <div className="bg-[#181B22] border-t border-[#2D323E] p-3 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setRigPlaying((v) => !v)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 cursor-pointer whitespace-nowrap"
                  >
                    {rigPlaying ? (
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
                    onClick={() => setBlinkPulse(performance.now())}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded border border-[#2D323E] bg-[#14161B] text-slate-200 text-xs font-medium hover:bg-[#242832] cursor-pointer whitespace-nowrap"
                  >
                    <Eye className="w-3.5 h-3.5 text-rose-400" />
                    <span>Blink</span>
                  </button>
                </div>

                <span className="text-xs font-mono text-blue-400 tabular-nums">
                  00:{String(rigFrameNum).padStart(2, '0')}f / 00:30f · Wiggle {Math.round(stemFollowThrough * 100)}%
                </span>
              </div>

              <div className="flex items-center gap-2.5">
                <label htmlFor="rig-scrubber" className="sr-only">
                  Scrub rigging timeline
                </label>
                <input
                  id="rig-scrubber"
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={rigTimeT}
                  onChange={(e) => handleRigScrub(Number(e.target.value))}
                  className="w-full cursor-pointer"
                />
              </div>

              {/* AE Split Layer Stack | Rig Keyframe Track */}
              <div className="border border-[#2D323E] rounded bg-[#14161B] overflow-hidden text-xs">
                <div className="grid grid-cols-12 border-b border-[#252A34] bg-[#1B1F27] text-[10px] font-mono text-slate-400">
                  <div className="col-span-6 sm:col-span-5 px-3 py-1 flex items-center justify-between border-r border-[#252A34]">
                    <span className="font-sans font-medium text-slate-300 text-[11px]">Rig Hierarchy</span>
                    <span>Parent</span>
                  </div>
                  <div className="col-span-6 sm:col-span-7 px-3 py-1 flex items-center justify-between">
                    <span>00f</span>
                    <span>15f</span>
                    <span>30f</span>
                  </div>
                </div>

                <div className="divide-y divide-[#252A34] font-mono">
                  {[
                    { name: '1. Tomato_Stem', tag: 'bg-emerald-400', bar: 'bg-emerald-500/20 border-emerald-500/40', keyTrack: true },
                    { name: '2. Tomato_Left_Eye', tag: 'bg-sky-400', bar: 'bg-sky-500/20 border-sky-500/40', keyTrack: false },
                    { name: '3. Tomato_Right_Eye', tag: 'bg-sky-400', bar: 'bg-sky-500/20 border-sky-500/40', keyTrack: false },
                    { name: '4. Tomato_Mouth', tag: 'bg-pink-400', bar: 'bg-pink-500/20 border-pink-500/40', keyTrack: false },
                  ].map((layer) => (
                    <div key={layer.name} className="grid grid-cols-12 items-center">
                      <div className="col-span-6 sm:col-span-5 px-3 py-1.5 flex items-center justify-between gap-2 border-r border-[#252A34]">
                        <span className="inline-flex items-center gap-1.5 text-slate-200 truncate">
                          <Eye className="w-3 h-3 text-slate-500 shrink-0" />
                          <span className={`w-1.5 h-3 rounded-xs ${layer.tag} shrink-0`} />
                          <span className="truncate">{layer.name}</span>
                        </span>
                        <span className={`text-[11px] shrink-0 ${isParented ? 'text-emerald-400' : 'text-rose-400'}`}>
                          {isParented ? '↳ Body' : 'None'}
                        </span>
                      </div>
                      <div className="col-span-6 sm:col-span-7 relative h-7 px-3 flex items-center bg-[#101218]">
                        <div
                          className="absolute top-0 bottom-0 w-0.5 bg-blue-400/90 z-10 pointer-events-none"
                          style={{ left: `${(rigTimeT * 100).toFixed(1)}%` }}
                        />
                        <div className={`w-full h-3 rounded-xs border ${layer.bar}`} />
                        {layer.keyTrack && (
                          <div className="absolute inset-x-3 flex items-center justify-between pointer-events-none z-20">
                            {[0, 0.5, 1].map((kt) => (
                              <button
                                key={`${layer.name}-${kt}`}
                                type="button"
                                onClick={() => handleRigScrub(kt)}
                                aria-label={`Jump ${layer.name} to ${Math.round(kt * 30)}f`}
                                className="pointer-events-auto cursor-pointer p-0.5 hover:scale-125 transition-transform"
                              >
                                {drawAeDiamondIcon(Math.abs(rigTimeT - kt) < 0.08)}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}

                  {/* Master Parent Row */}
                  <div className="grid grid-cols-12 items-center bg-[#1C212C]">
                    <div className="col-span-6 sm:col-span-5 px-3 py-1.5 flex items-center justify-between gap-2 border-r border-[#252A34] text-white">
                      <span className="inline-flex items-center gap-1.5 truncate">
                        <Eye className="w-3 h-3 text-slate-300 shrink-0" />
                        <span className="w-1.5 h-3 rounded-xs bg-rose-500 shrink-0" />
                        <span className="truncate">5. Tomato_Body</span>
                      </span>
                      <span className="text-[11px] text-blue-400 shrink-0">Parent</span>
                    </div>
                    <div className="col-span-6 sm:col-span-7 relative h-7 px-3 flex items-center bg-[#141822]">
                      <div
                        className="absolute top-0 bottom-0 w-0.5 bg-blue-400/90 z-10 pointer-events-none"
                        style={{ left: `${(rigTimeT * 100).toFixed(1)}%` }}
                      />
                      <div className="w-full h-3 rounded-xs bg-rose-500/30 border border-rose-500/50" />
                      <div className="absolute inset-x-3 flex items-center justify-between pointer-events-none z-20">
                        {[0, 0.5, 1].map((kt) => (
                          <button
                            key={`body-${kt}`}
                            type="button"
                            onClick={() => handleRigScrub(kt)}
                            aria-label={`Jump Tomato_Body to ${Math.round(kt * 30)}f`}
                            className="pointer-events-auto cursor-pointer p-0.5 hover:scale-125 transition-transform"
                          >
                            {drawAeDiamondIcon(Math.abs(rigTimeT - kt) < 0.08)}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Expandable Rigging Drawer */}
          {rigDrawer !== null && (
            <aside
              className="w-full lg:w-[350px] shrink-0 bg-[#1C1F26] border border-[#2D323E] rounded-lg p-4 flex flex-col justify-between gap-3"
              aria-label="Expanded rigging control panel"
            >
              <div className="space-y-3.5">
                <div className="flex items-center justify-between pb-2 border-b border-[#2D323E]">
                  <span className="text-xs font-semibold text-white">
                    {rigDrawer === 'rig' && 'Rig & Secondary Motion'}
                    {rigDrawer === 'check' && 'Memory Check & Next'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setRigDrawer(null)}
                    aria-label="Close rigging panel"
                    className="p-1 rounded text-slate-400 hover:text-white hover:bg-[#2A2F3B] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {rigDrawer === 'rig' && (
                  <div className="space-y-3.5">
                    <p className="text-xs leading-relaxed text-slate-400">
                      Drag the <strong className="text-slate-200">Pick Whip (@)</strong> from the eyes, mouth, and stem onto{' '}
                      <span className="font-mono text-slate-200">Tomato_Body</span> so every part bounces together.
                    </p>

                    <div>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <label
                          htmlFor="slider-stem-follow"
                          className="font-medium text-slate-200 inline-flex items-center gap-1"
                        >
                          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                          <span>Stem Follow-Through</span>
                        </label>
                        <span className="font-mono text-blue-400 tabular-nums">
                          {Math.round(stemFollowThrough * 100)} %
                        </span>
                      </div>
                      <input
                        id="slider-stem-follow"
                        type="range"
                        min={0}
                        max={1}
                        step={0.05}
                        value={stemFollowThrough}
                        onChange={(e) => setStemFollowThrough(Number(e.target.value))}
                        disabled={!isParented}
                        className="w-full cursor-pointer disabled:opacity-40"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <label htmlFor="slider-head-tilt" className="font-medium text-slate-200">
                          Body Tilt Angle
                        </label>
                        <span className="font-mono text-blue-400 tabular-nums">
                          {headTiltDeg} °
                        </span>
                      </div>
                      <input
                        id="slider-head-tilt"
                        type="range"
                        min={0}
                        max={25}
                        step={1}
                        value={headTiltDeg}
                        onChange={(e) => setHeadTiltDeg(Number(e.target.value))}
                        className="w-full cursor-pointer"
                      />
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-[#2D323E]">
                      <span className="text-xs font-medium text-slate-200">
                        Body Anchor Point
                      </span>
                      <div className="flex items-center gap-1 p-0.5 bg-[#14161B] border border-[#2D323E] rounded">
                        {(['bottom', 'center'] as AnchorMode[]).map((mode) => (
                          <button
                            key={mode}
                            type="button"
                            onClick={() => setAnchorMode(mode)}
                            className={`px-2.5 py-1 text-xs font-medium rounded transition-colors cursor-pointer capitalize ${
                              anchorMode === mode
                                ? 'bg-[#2A2F3B] text-white'
                                : 'text-slate-400 hover:text-white'
                            }`}
                          >
                            {mode}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {rigDrawer === 'check' && (
                  <div className="space-y-3">
                    <QuickMemoryCheck question={LESSON_CHECKS.rigging} />
                    {onGoToPsd && (
                      <button
                        type="button"
                        onClick={onGoToPsd}
                        className="w-full px-3.5 py-2 rounded-md bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 transition-colors cursor-pointer"
                      >
                        Next: Get Practice PSDs →
                      </button>
                    )}
                  </div>
                )}
              </div>

              {rigDrawer !== 'check' && onGoToPsd && (
                <div className="pt-2 border-t border-[#2D323E] flex justify-end">
                  <button
                    type="button"
                    onClick={onGoToPsd}
                    className="px-3.5 py-2 rounded-md bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Next: Get Practice PSDs →
                  </button>
                </div>
              )}
            </aside>
          )}

          {/* Minimal Right-Edge AE Icon Dock */}
          <div
            className="grid grid-cols-2 lg:flex lg:flex-col gap-1.5 shrink-0 bg-[#1C1F26] border border-[#2D323E] rounded-lg p-1.5"
            aria-label="Expandable rigging tool panels"
          >
            {rigDockButtons.map((btn) => {
              const active = rigDrawer === btn.id;
              return (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() =>
                    setRigDrawer((prev) => (prev === btn.id ? null : btn.id))
                  }
                  aria-expanded={active}
                  className={`flex flex-col items-center justify-center gap-1 px-2 py-2.5 lg:w-16 rounded-md text-[11px] font-medium cursor-pointer whitespace-nowrap ${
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
      )}
    </section>
  );
};
