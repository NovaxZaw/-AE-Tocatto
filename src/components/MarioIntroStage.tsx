import React, { useEffect, useRef, useState } from 'react';
import { Play, Volume2, VolumeX } from 'lucide-react';
import { marioSfx } from '../utils/marioSfx';
import { clamp, evaluateIntroCameraTilt, evaluateIntroLoopScene } from '../utils/motionMath';
import { drawStackedMarioLogoCanvas } from '../utils/marioLogoFont';
import {
  drawExactTomatoCat,
  drawForegroundBush,
  drawHandDrawnCloud,
  drawHandDrawnHills,
  drawMarioCoin,
  drawMarioGroundPlatform,
  drawMarioPipe,
  drawMarioPipeLip,
  drawMarioQuestionBlock,
  drawSkyBackdrop,
  drawTomatoShadow,
  onExactTomatoCatReady,
} from '../utils/tomatoPsdAssets';

interface MarioIntroStageProps {
  onEnterApp: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
}

export const MarioIntroStage: React.FC<MarioIntroStageProps> = ({
  onEnterApp,
  isMuted,
  onToggleMute,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [audioUnlocked, setAudioUnlocked] = useState(false);
  const manualJumpRef = useRef<{ activeAt: number } | null>(null);
  const isMutedRef = useRef(isMuted);
  isMutedRef.current = isMuted;

  // Always keep Mario theme playing on the intro stage (with instant gesture fallback if autoplay is suspended)
  useEffect(() => {
    const tryStartTheme = () => {
      if (isMutedRef.current) return;
      marioSfx.unlock();
      const started = marioSfx.playIntroTheme(true);
      if (started || marioSfx.isAudioRunning()) {
        setAudioUnlocked(true);
      }
    };

    if (!isMuted) {
      tryStartTheme();
    } else {
      marioSfx.stopIntroTheme();
    }

    const onGesture = () => {
      if (isMutedRef.current) return;
      tryStartTheme();
    };

    window.addEventListener('pointerdown', onGesture, { passive: true });
    window.addEventListener('click', onGesture, { passive: true });
    window.addEventListener('keydown', onGesture);
    window.addEventListener('touchstart', onGesture, { passive: true });

    const syncTimer = window.setInterval(() => {
      if (!isMutedRef.current && marioSfx.isAudioRunning()) {
        setAudioUnlocked(true);
        if (!marioSfx.isThemeActive()) {
          marioSfx.playIntroTheme(true);
        }
      }
    }, 350);

    return () => {
      window.clearInterval(syncTimer);
      window.removeEventListener('pointerdown', onGesture);
      window.removeEventListener('click', onGesture);
      window.removeEventListener('keydown', onGesture);
      window.removeEventListener('touchstart', onGesture);
    };
  }, [isMuted]);

  useEffect(() => {
    return () => {
      marioSfx.stopIntroTheme();
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const startTs = performance.now();
    let reducedMotion = false;
    if (typeof window !== 'undefined') {
      reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }

    const syncCanvasSize = () => {
      const rect = container.getBoundingClientRect();
      const cssW = Math.max(320, Math.round(rect.width || window.innerWidth));
      const cssH = Math.max(360, Math.round(rect.height || window.innerHeight));
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const targetW = Math.round(cssW * dpr);
      const targetH = Math.round(cssH * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      return { W: cssW, H: cssH, dpr };
    };

    const renderScene = (now: number) => {
      const { W, H, dpr } = syncCanvasSize();
      const elapsed = reducedMotion ? 3.2 : Math.max(0, now - startTs) / 1000;
      const tilt = evaluateIntroCameraTilt(elapsed);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      // 1. Evaluate pose early so background mountains & hills can respond with ultra-subtle parallax
      const groundH = clamp(Math.round(H * 0.165), 98, 134);
      const groundY = H - groundH;
      const isCompact = W < 640;
      const blockX = clamp(W * 0.27, 74, W * 0.34);
      const blockSize = isCompact ? 38 : 48;
      const blockY = groundY - clamp(H * 0.23, 128, 168);
      const pipeX = clamp(W * 0.82, W - 180, W - (isCompact ? 56 : 112));
      const pipeH = isCompact ? 80 : 100;
      const startHopX = Math.max(36, blockX - clamp(W * 0.105, 64, 145));

      let manualBoost = 0;
      if (manualJumpRef.current) {
        const dtClick = (now - manualJumpRef.current.activeAt) / 1000;
        if (dtClick < 0.55) {
          manualBoost = Math.sin((dtClick / 0.55) * Math.PI) * 95;
        } else {
          manualJumpRef.current = null;
        }
      }

      const radius = clamp(Math.round(Math.min(W, H) * 0.036), 17, 25);
      const entryStartX = -radius * 3.0;
      const bonkLift = Math.max(46, groundY - (blockY + blockSize / 2) - radius * 2.08);

      let catX = entryStartX;
      let catYOffset = 0;
      let catRot = 0;
      let catScaleX = 1;
      let catScaleY = 1;
      let catOpacity = 0;
      let isEnteringPipe = false;
      let blockBounce = 0;
      let blockOpacity = 1;
      let blockScale = 1;
      let blockPoofProgress = -1;
      let slideDustProgress = -1;
      let coinProgress = -1;

      if (tilt.loopElapsedSec <= 0) {
        catX = entryStartX;
        catYOffset = -manualBoost;
        catOpacity = 0;
      } else {
        const pose = evaluateIntroLoopScene(tilt.loopElapsedSec, {
          entryStartX,
          startHopX,
          blockX,
          pipeX,
          bonkLift,
          jumpArcHeight: clamp(H * 0.21, 105, 146),
          pipeH,
        });
        catX = pose.catX;
        catYOffset = pose.catYOffset - manualBoost;
        catRot = pose.catRot;
        catScaleX = pose.catScaleX;
        catScaleY = pose.catScaleY;
        catOpacity = pose.catOpacity;
        isEnteringPipe = pose.isEnteringPipe;
        blockBounce = pose.blockBounce;
        blockOpacity = pose.blockOpacity;
        blockScale = pose.blockScale;
        blockPoofProgress = pose.blockPoofProgress;
        slideDustProgress = pose.slideDustProgress;
        coinProgress = pose.coinProgress;
      }

      // Vertical camera pan: starts high in the sky (+0.74 * H) and smoothly tilts down onto the Mario ground
      const worldPanY = (1 - tilt.tiltProgress) * H * 0.74;

      // 1. Fullscreen Sunny Sky Backdrop (mountains pan vertically during initial sky tilt, zero horizontal loop jitter)
      drawSkyBackdrop(ctx, W, H, 0, worldPanY * 0.62);
      const cloudSpan = W + 240;
      const cloudDrift = (elapsed * 11) % cloudSpan;

      // Two clouds sharing exact speed + 0.54 * span separation & distinct lanes -> never overlap, one noticeably smaller
      ctx.save();
      ctx.translate(0, worldPanY * 0.38);
      const cloud1X = ((W * 0.16 + cloudDrift) % cloudSpan) - 120;
      const cloud2X = ((W * 0.16 + cloudSpan * 0.54 + cloudDrift) % cloudSpan) - 120;
      const highCloudX = ((W * 0.48 + (elapsed * 8)) % cloudSpan) - 120;
      drawHandDrawnCloud(ctx, cloud1X, H * 0.13, clamp(W / 940, 0.72, 1.02));
      drawHandDrawnCloud(ctx, cloud2X, H * 0.24, clamp(W / 1480, 0.46, 0.64));
      drawHandDrawnCloud(ctx, highCloudX, -H * 0.15, clamp(W / 1020, 0.64, 0.94));
      ctx.restore();

      ctx.save();
      ctx.translate(0, worldPanY);

      drawHandDrawnHills(ctx, W, groundY);
      drawForegroundBush(ctx, clamp(W * 0.13, 56, 150), groundY, isCompact ? 0.72 : 1.0);
      drawForegroundBush(ctx, pipeX - (isCompact ? 76 : 112), groundY, isCompact ? 0.62 : 0.84);
      // Extend dirt platform smoothly past bottom edge during pan
      drawMarioGroundPlatform(ctx, 0, groundY, W, groundH + 120);

      // Draw pipe shaft behind Tocatto when sinking inside the pipe
      if (isEnteringPipe) {
        drawMarioPipe(ctx, pipeX, groundY, pipeH);
      }

      if (coinProgress >= 0 && coinProgress <= 1.25) {
        const coinArc = Math.sin(Math.min(1, coinProgress) * Math.PI);
        const coinY = blockY - blockSize * 0.55 - coinArc * 68;
        const coinAlpha = coinProgress > 0.88 ? Math.max(0, 1 - (coinProgress - 0.88) / 0.37) : 1;
        ctx.save();
        ctx.globalAlpha = coinAlpha;
        drawMarioCoin(ctx, blockX, coinY, isCompact ? 10 : 13, Math.cos(elapsed * 14));
        ctx.restore();
      }

      if (blockOpacity > 0.01 && blockScale > 0.01) {
        ctx.save();
        ctx.globalAlpha = blockOpacity;
        ctx.translate(blockX, blockY + blockBounce);
        ctx.scale(blockScale, blockScale);
        drawMarioQuestionBlock(ctx, 0, 0, blockSize, 0);
        ctx.restore();
      }

      if (blockPoofProgress >= 0 && blockPoofProgress < 1) {
        ctx.save();
        const poofAlpha = Math.max(0, 1 - blockPoofProgress);
        ctx.globalAlpha = poofAlpha * 0.85;
        for (let i = 0; i < 6; i++) {
          const ang = (i / 6) * Math.PI * 2 + 0.3;
          const dist = 10 + blockPoofProgress * 28;
          const px = blockX + Math.cos(ang) * dist;
          const py = blockY - 12 + Math.sin(ang) * dist;
          const pr = Math.max(2, (1 - blockPoofProgress) * 7.5);
          ctx.fillStyle = i % 2 === 0 ? '#FFFDF5' : '#FDE68A';
          ctx.beginPath();
          ctx.arc(px, py, pr, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Skid dust puffs when Catto lands & glides in from the left (single smooth dissipate, zero wrap pop)
      if (slideDustProgress >= 0 && slideDustProgress < 1 && catOpacity > 0.05) {
        ctx.save();
        for (let i = 0; i < 3; i++) {
          const puffAge = clamp((slideDustProgress - i * 0.12) / 0.76, 0, 1);
          if (puffAge <= 0 || puffAge >= 1) continue;
          const puffAlpha = Math.sin(puffAge * Math.PI) * 0.62;
          ctx.globalAlpha = puffAlpha;
          const px = catX - 8 - i * 10 - puffAge * 14;
          const py = groundY - 3 - puffAge * 9;
          const pr = Math.max(2, (1 - puffAge * 0.45) * 5.0);
          ctx.fillStyle = '#FFFDF5';
          ctx.beginPath();
          ctx.arc(px, py, pr, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Shadow + Hand-drawn Tocatto character (shadow gently fades near the pipe rim)
      const restCenterY = groundY - radius * 0.94;
      const pipeEdgeFade = clamp((pipeX - 42 - catX) / 48, 0, 1);
      if (!isEnteringPipe && catOpacity > 0.05 && pipeEdgeFade > 0.02) {
        const shadowRatio = Math.min(1, Math.abs(catYOffset) / 130);
        drawTomatoShadow(
          ctx,
          catX,
          groundY + 2,
          radius * (1 - 0.45 * shadowRatio),
          0.28 * (1 - 0.5 * shadowRatio) * catOpacity * pipeEdgeFade
        );
      }

      if (catOpacity > 0.01) {
        ctx.save();
        if (isEnteringPipe) {
          ctx.beginPath();
          ctx.rect(0, -H, W, H + groundY - pipeH + 4);
          ctx.clip();
        }
        ctx.globalAlpha = catOpacity;
        // Anchor squash at feet on ground/pipe, blend smoothly to center-of-mass during airborne 360° flips
        const airborneSpinBlend = isEnteringPipe ? 0 : clamp(-catYOffset / (radius * 1.35), 0, 1);
        const pivotY = -radius * 0.94 * airborneSpinBlend;
        ctx.translate(catX, restCenterY + radius * 0.94 + catYOffset + pivotY);
        ctx.rotate((catRot * Math.PI) / 180);
        ctx.scale(catScaleX, catScaleY);
        drawExactTomatoCat(ctx, 0, -radius * 0.94 - pivotY, radius);
        ctx.restore();
      }

      // Draw foreground pipe (exact matching pipe lip cap over sinking Tocatto so zero shading flash)
      if (!isEnteringPipe) {
        drawMarioPipe(ctx, pipeX, groundY, pipeH);
      } else {
        drawMarioPipeLip(ctx, pipeX, groundY, pipeH);
      }

      ctx.restore();

      // 3. Super Mario stacked "AE / TOCATTO" logo + low-contrast "by Novax Zaw"
      if (tilt.titleOpacity > 0.01) {
        ctx.save();
        const titleX = W * 0.5;
        const startSkyY = H * 0.40;
        const finalSkyY = clamp(H * 0.20, 98, 174);
        const floatY = Math.sin(elapsed * 2.2) * 3.0;
        const titleY = startSkyY + (finalSkyY - startSkyY) * tilt.tiltProgress + floatY;

        ctx.translate(titleX, titleY);
        ctx.scale(tilt.titleScale, tilt.titleScale);
        ctx.globalAlpha = tilt.titleOpacity;

        const letterSize = clamp(Math.round(W * 0.056), 34, 62);
        const { bottomEdgeY } = drawStackedMarioLogoCanvas(ctx, letterSize);

        // "by Novax Zaw" tightly aligned underneath AE / TOCATTO
        if (tilt.bylineOpacity > 0.01) {
          ctx.save();
          ctx.globalAlpha = tilt.titleOpacity * tilt.bylineOpacity;
          const byFontSize = clamp(Math.round(letterSize * 0.27), 12, 16);
          const byOffsetY = Math.round(bottomEdgeY + letterSize * 0.24);
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.font = `600 ${byFontSize}px "Plus Jakarta Sans", "DM Sans", sans-serif`;
          ctx.fillStyle = 'rgba(36, 63, 94, 0.52)';
          ctx.fillText('by Novax Zaw', 0, byOffsetY);
          ctx.restore();
        }

        ctx.restore();
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(renderScene);
      }
    };

    let cancelled = false;
    const unsub = onExactTomatoCatReady(() => {
      if (!cancelled) renderScene(performance.now());
    });
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) renderScene(performance.now());
      });
    }

    const resizeObserver = new ResizeObserver(() => {
      if (!cancelled) renderScene(performance.now());
    });
    resizeObserver.observe(container);
    rafId = requestAnimationFrame(renderScene);

    return () => {
      cancelled = true;
      unsub();
      resizeObserver.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  const handleCanvasInteract = () => {
    marioSfx.unlock();
    manualJumpRef.current = { activeAt: performance.now() };
    if (!isMuted) {
      marioSfx.playJump();
      window.setTimeout(() => marioSfx.playCoin(), 120);
      const started = marioSfx.playIntroTheme(true);
      if (started || marioSfx.isAudioRunning()) {
        setAudioUnlocked(true);
      }
    }
  };

  const handleEnter = () => {
    marioSfx.unlock();
    marioSfx.stopIntroTheme();
    onEnterApp();
  };

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 w-screen h-dvh overflow-hidden bg-[#A9CEF4] select-none animate-intro-fade"
      data-testid="mario-intro-screen"
    >
      {/* Fullscreen Interactive Hand-Drawn Mario Stage */}
      <button
        type="button"
        onClick={handleCanvasInteract}
        aria-label="Fullscreen AE Tocatto opening animation — click anywhere to jump"
        className="block w-full h-full cursor-pointer focus:outline-none"
      >
        <canvas
          ref={canvasRef}
          data-testid="intro-mario-canvas"
          className="w-full h-full block"
        />
      </button>

      {/* Top Floating HUD: Music/SFX Toggle */}
      <div className="pointer-events-none fixed top-4 inset-x-4 sm:top-5 sm:inset-x-6 flex items-center justify-end gap-3 z-20">

        <button
          type="button"
          onClick={() => {
            marioSfx.unlock();
            if (isMuted) {
              marioSfx.setMuted(false);
              onToggleMute();
              marioSfx.playCoin();
              window.setTimeout(() => {
                marioSfx.playIntroTheme(true);
                setAudioUnlocked(true);
              }, 140);
            } else if (!audioUnlocked && !marioSfx.isThemeActive()) {
              const started = marioSfx.playIntroTheme(true);
              if (started || marioSfx.isAudioRunning()) {
                setAudioUnlocked(true);
              }
            } else {
              onToggleMute();
            }
          }}
          aria-label={isMuted ? 'Unmute Mario Music & SFX' : 'Mute Mario Music & SFX'}
          className="pointer-events-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#181C24]/85 border border-[#2D323E] text-slate-100 text-xs font-semibold hover:bg-[#232834] transition-colors cursor-pointer whitespace-nowrap shadow-md"
        >
          {isMuted ? (
            <>
              <VolumeX className="w-3.5 h-3.5 text-slate-400" />
              <span>Music Muted</span>
            </>
          ) : (
            <>
              <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>{audioUnlocked ? 'Music On' : 'Tap for Music'}</span>
            </>
          )}
        </button>
      </div>

      {/* Bottom Center Primary CTA: Animated Let's Jump!! */}
      <div className="pointer-events-none fixed bottom-4 sm:bottom-6 inset-x-0 flex justify-center px-4 z-20">
        <button
          type="button"
          onClick={handleEnter}
          data-testid="enter-app-btn"
          className="group pointer-events-auto relative overflow-hidden inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-mario text-lg sm:text-xl tracking-wide border-2 border-[#181C24] shadow-[0_5px_0_#181C24] active:shadow-[0_1px_0_#181C24] transition-shadow cursor-pointer whitespace-nowrap animate-mario-cta"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/45 to-transparent animate-mario-cta-sheen"
          />
          <Play className="relative z-10 w-5 h-5 fill-white transition-transform duration-200 group-hover:translate-x-0.5 group-hover:scale-110" />
          <span className="relative z-10">Let&apos;s Jump!!</span>
        </button>
      </div>
    </div>
  );
};
