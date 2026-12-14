import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, ChevronUp, Download, Heart, Layers } from 'lucide-react';
import {
  drawCinematicSkyBackdrop,
  drawHandDrawnCloud,
  drawHeroRidingCloud,
  drawMarioGroundPlatform,
  drawMistLayer,
  drawSeamlessMountainLoop,
  drawSkyBackdrop,
  drawTocattoPsdLayered,
  drawTomatoShadow,
  drawTrainCabinWindowWall,
  drawTrainForegroundSeatsAndStraps,
  onExactTomatoCatReady,
  PSD_KITS,
  triggerPsdDownload,
  type PsdKitSpec,
} from '../utils/tomatoPsdAssets';

interface PsdPracticeKitProps {
  onDownload?: (kitId: 'basic' | 'advanced') => void;
}

const PsdThumbnailPreview: React.FC<{ kitId: 'basic' | 'advanced' }> = ({
  kitId,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const renderThumb = () => {
      const W = canvas.width;
      const H = canvas.height;
      const groundY = H - 56;

      ctx.clearRect(0, 0, W, H);

      if (kitId === 'basic') {
        drawSkyBackdrop(ctx, W, H);
        drawHandDrawnCloud(ctx, 86, 52, 0.72);
        drawHandDrawnCloud(ctx, W - 86, 62, 0.65);
        drawMarioGroundPlatform(ctx, 0, groundY, W, H - groundY);
        drawTomatoShadow(ctx, W / 2, groundY + 2, 34, 0.28);
        drawTocattoPsdLayered(ctx, W / 2, groundY - 30, 34, true);
      } else {
        drawCinematicSkyBackdrop(ctx, W, H);
        drawSeamlessMountainLoop(ctx, W, H - 52, 0, 'far');
        drawMistLayer(ctx, W, H - 70, 0, 0.42, 0);
        drawSeamlessMountainLoop(ctx, W, H - 44, 0, 'mid');

        const cx = W * 0.5;
        const cy = H * 0.48;
        drawHeroRidingCloud(ctx, cx, cy + 28, 0.72);
        drawTocattoPsdLayered(ctx, cx, cy - 1, 30, true);

        drawMistLayer(ctx, W, H - 30, 1.4, 0.45, 0);
        drawSeamlessMountainLoop(ctx, W, H - 14, 0, 'fg');

        // Scale down slightly to frame full hand-drawn train cabin + seats
        ctx.save();
        ctx.translate(W / 2, H / 2);
        ctx.scale(0.84, 0.84);
        ctx.translate(-W / 2, -H / 2);
        drawTrainCabinWindowWall(ctx, W, H);
        ctx.restore();
        drawTrainForegroundSeatsAndStraps(ctx, W, H, 0);
      }
    };

    renderThumb();
    return onExactTomatoCatReady(renderThumb);
  }, [kitId]);

  return (
    <canvas
      ref={canvasRef}
      width={440}
      height={240}
      className="w-full h-auto block rounded border border-[#2D323E]"
      aria-label={`${kitId === 'basic' ? 'Basic' : 'Advanced'} AE Tocatto layered PSD preview`}
    />
  );
};

export const PsdPracticeKit: React.FC<PsdPracticeKitProps> = ({ onDownload }) => {
  const [expandedKit, setExpandedKit] = useState<'basic' | 'advanced' | null>(null);
  const [downloadStatus, setDownloadStatus] = useState<
    Record<string, { filename: string; kb: number }>
  >({});

  const handleDownload = (kit: PsdKitSpec) => {
    const result = triggerPsdDownload(kit.id);
    setDownloadStatus((prev) => ({
      ...prev,
      [kit.id]: {
        filename: result.filename,
        kb: Math.max(1, Math.round(result.byteLength / 1024)),
      },
    }));
    onDownload?.(kit.id);
  };

  return (
    <section
      id="practice-files"
      className="max-w-7xl mx-auto px-4 sm:px-6"
      aria-labelledby="psd-kit-heading"
    >
      <div className="mb-4">
        <h1
          id="psd-kit-heading"
          className="text-xl sm:text-2xl font-bold tracking-tight text-white"
        >
          Practice PSD Kit
        </h1>
      </div>

      {/* Symmetrical Two PSD Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-5 items-start">
        {PSD_KITS.map((kit) => {
          const isExpanded = expandedKit === kit.id;
          const status = downloadStatus[kit.id];

          return (
            <div
              key={kit.id}
              className="bg-[#1C1F26] border border-[#2D323E] rounded-lg p-4 flex flex-col justify-between"
            >
              <div>
                <div className="text-xs text-slate-400 mb-1">
                  {kit.resolution} · {kit.lessonLabel}
                </div>
                <h2 className="text-base font-bold text-white mb-1.5">
                  {kit.title}
                </h2>
                <p className="text-xs leading-relaxed text-slate-400 mb-3.5">
                  {kit.summary}
                </p>

                <div className="mb-3.5">
                  <PsdThumbnailPreview kitId={kit.id} />
                </div>

                <button
                  type="button"
                  onClick={() => setExpandedKit(isExpanded ? null : kit.id)}
                  aria-expanded={isExpanded}
                  className="w-full flex items-center justify-between px-3 py-2 rounded border border-[#2D323E] bg-[#14161B] text-xs font-semibold text-slate-200 hover:bg-[#242832] transition-colors cursor-pointer"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-blue-400" />
                    <span>Inspect {kit.layers.length} Included PSD Layers</span>
                  </span>
                  {isExpanded ? (
                    <ChevronUp className="w-4 h-4 text-slate-400" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400" />
                  )}
                </button>

                {isExpanded && (
                  <div className="mt-2.5 border border-[#2D323E] bg-[#14161B] rounded divide-y divide-[#252A34] max-h-56 overflow-y-auto">
                    {kit.layers.map((layer) => (
                      <div key={layer.name} className="px-3 py-2 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono font-semibold text-blue-300">
                            {layer.name}
                          </span>
                          <span className="text-slate-400">{layer.role}</span>
                        </div>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          {layer.aeTip}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-4 pt-3.5 border-t border-[#2D323E] flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs text-slate-400 font-mono truncate max-w-[250px]">
                  {status ? (
                    <span className="inline-flex items-center gap-1 text-emerald-400 font-sans font-medium">
                      <Check className="w-3.5 h-3.5" />
                      <span>Saved ({status.kb} KB)</span>
                    </span>
                  ) : (
                    <span>{kit.filename}</span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => handleDownload(kit)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>
                    Download {kit.id === 'basic' ? 'Basic' : '2.5D & Rig'} .PSD
                  </span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* 3-Step Import Bar */}
      <div className="bg-[#1C1F26] border border-[#2D323E] rounded-lg p-4">
        <h2 className="text-sm font-bold text-white mb-3">
          How to Import Your .PSD into After Effects
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="p-3 rounded bg-[#14161B] border border-[#2D323E]">
            <div className="font-semibold text-white mb-1">
              01. File → Import → File...
            </div>
            <p className="text-slate-400 leading-relaxed">
              Press <kbd className="font-mono bg-[#242832] text-slate-200 px-1 rounded">Cmd/Ctrl + I</kbd> and select your downloaded Tocatto <span className="font-mono">.psd</span> file.
            </p>
          </div>
          <div className="p-3 rounded bg-[#14161B] border border-[#2D323E]">
            <div className="font-semibold text-white mb-1">
              02. Retain Layer Sizes
            </div>
            <p className="text-slate-400 leading-relaxed">
              Set Import Kind to <strong className="text-slate-200">Composition - Retain Layer Sizes</strong> so Tocatto’s open/off eyes, closed mouth, stem, and body keep tight boxes.
            </p>
          </div>
          <div className="p-3 rounded bg-[#14161B] border border-[#2D323E]">
            <div className="font-semibold text-white mb-1">
              03. Press F9 for Smooth Bounce
            </div>
            <p className="text-slate-400 leading-relaxed">
              Select <span className="font-mono text-slate-200">Tocatto_Body_Red</span>, set <kbd className="font-mono bg-[#242832] text-slate-200 px-1 rounded">P</kbd> bounce keyframes, and press <kbd className="font-mono bg-[#242832] text-slate-200 px-1 rounded">F9</kbd> for smooth natural gravity!
            </p>
          </div>
        </div>
      </div>

      {/* End Credit Tribute & 2024 Original Video */}
      <footer
        aria-labelledby="end-credit-heading"
        className="mt-5 bg-[#1C1F26] border border-[#2D323E] rounded-lg p-4 sm:p-5"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          <div className="lg:col-span-6">
            <div className="rounded-md overflow-hidden border border-[#2D323E] bg-[#0F1116] shadow-md">
              <video
                src="/assets/aistudio/super_tomatox_b4b273b5.mp4"
                controls
                playsInline
                preload="metadata"
                className="w-full aspect-video block object-contain"
                aria-label="Original 2024 Super Tomato animation project video"
              />
            </div>
          </div>

          <div className="lg:col-span-6 space-y-2.5">
            <h2
              id="end-credit-heading"
              className="text-sm font-semibold text-rose-200 flex items-center gap-1.5"
            >
              <Heart className="w-3.5 h-3.5 text-rose-400 fill-rose-400/80 shrink-0" aria-hidden="true" />
              <span>In Loving Memory of Our 2024 Story</span>
            </h2>

            <div className="text-[11px] sm:text-xs leading-[1.65] text-slate-300/90 space-y-2.5">
              <p>
                What began as a simple classroom assignment, two hearts learning the art of motion has grown into this little world of pixels and play.
              </p>
              <p>
                Inspired by our 2024 documentary animation project, this web app is a tribute to the frames we built together, to a humble tomato, a drifting cloud, and the nostalgic magic of classic adventures.
              </p>
              <p>
                Created to honor a cherished memory, and dedicated to my beloved partner, my favorite co-creator, in animation and in life.
              </p>
              <p className="pt-1 font-semibold text-rose-200">
                Novax Zaw
              </p>
            </div>
          </div>
        </div>
      </footer>
    </section>
  );
};
