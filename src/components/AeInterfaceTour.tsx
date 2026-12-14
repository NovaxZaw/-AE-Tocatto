import React, { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Crosshair,
  Diamond,
  Eye,
  FolderOpen,
  Layers,
  Lock,
  MousePointer2,
  Play,
  SlidersHorizontal,
} from 'lucide-react';
import { AE_PANELS, LESSON_CHECKS, type AePanelId } from '../data/courseContent';
import {
  getExactTomatoCatDataUrl,
  onExactTomatoCatReady,
} from '../utils/tomatoPsdAssets';
import { QuickMemoryCheck } from './QuickMemoryCheck';

interface AeInterfaceTourProps {
  onComplete?: () => void;
  onGoToBasicMotion?: () => void;
  isCompleted?: boolean;
}

export const AeInterfaceTour: React.FC<AeInterfaceTourProps> = ({
  onComplete,
  onGoToBasicMotion,
  isCompleted = false,
}) => {
  const [selectedPanel, setSelectedPanel] = useState<AePanelId>('toolbar');
  const [visitedPanels, setVisitedPanels] = useState<Set<AePanelId>>(
    () => new Set(['toolbar'])
  );
  const [catDataUrl, setCatDataUrl] = useState<string | null>(() =>
    getExactTomatoCatDataUrl()
  );

  useEffect(() => {
    return onExactTomatoCatReady(() => {
      setCatDataUrl(getExactTomatoCatDataUrl());
    });
  }, []);

  const activeInfo = AE_PANELS.find((p) => p.id === selectedPanel) ?? AE_PANELS[0];
  const activeIndex = AE_PANELS.findIndex((p) => p.id === selectedPanel);

  useEffect(() => {
    if (visitedPanels.size === AE_PANELS.length && !isCompleted) {
      onComplete?.();
    }
  }, [visitedPanels.size, isCompleted, onComplete]);

  const handleSelectPanel = (id: AePanelId) => {
    setSelectedPanel(id);
    setVisitedPanels((prev) => {
      if (prev.has(id)) return prev;
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  };

  const handleStep = (dir: -1 | 1) => {
    const nextIdx = (activeIndex + dir + AE_PANELS.length) % AE_PANELS.length;
    handleSelectPanel(AE_PANELS[nextIdx].id);
  };

  const panelHighlightClass = (id: AePanelId) =>
    selectedPanel === id
      ? 'ring-2 ring-blue-500 bg-[#232834] border-blue-500/70'
      : 'border-[#2D323E] bg-[#1C1F26] hover:border-slate-500';

  return (
    <section
      id="interface"
      className="max-w-7xl mx-auto px-4 sm:px-6"
      aria-labelledby="interface-heading"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-4">
        <h1
          id="interface-heading"
          className="text-xl sm:text-2xl font-bold tracking-tight text-white"
        >
          After Effects Workspace
        </h1>
        <div className="text-xs text-slate-400 tabular-nums">
          <span>
            Explored {visitedPanels.size} / {AE_PANELS.length} panels
          </span>
          {isCompleted && (
            <span className="font-medium text-emerald-400"> · Completed</span>
          )}
        </div>
      </div>

      {/* Neat AE Split Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Left Zone (68%): Simulated AE Workspace */}
        <div className="lg:col-span-8 rounded-lg bg-[#181B22] border border-[#2D323E] p-3 text-slate-200 flex flex-col gap-2">
          {/* Toolbar */}
          <button
            type="button"
            onClick={() => handleSelectPanel('toolbar')}
            className={`w-full text-left rounded-md border px-3 py-2 transition-colors flex items-center justify-between gap-3 cursor-pointer ${panelHighlightClass(
              'toolbar'
            )}`}
            aria-pressed={selectedPanel === 'toolbar'}
          >
            <div className="flex items-center gap-3">
              <span className="text-xs font-mono text-slate-400">Tools</span>
              <span className="inline-flex items-center gap-1.5 text-xs text-slate-100 bg-[#2A2F3B] px-2 py-1 rounded">
                <MousePointer2 className="w-3.5 h-3.5 text-blue-400" />
                <span>Selection (V)</span>
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs text-slate-200 bg-[#2A2F3B] px-2 py-1 rounded">
                <Crosshair className="w-3.5 h-3.5 text-amber-400" />
                <span>Anchor Point (Y)</span>
              </span>
            </div>
            <span className="text-[11px] text-slate-400 hidden sm:inline">
              Click to inspect
            </span>
          </button>

          {/* Middle Row: Project | Composition | Properties */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 min-h-[260px]">
            {/* Project Panel */}
            <button
              type="button"
              onClick={() => handleSelectPanel('project')}
              className={`sm:col-span-3 text-left rounded-md border p-3 transition-colors flex flex-col justify-between cursor-pointer ${panelHighlightClass(
                'project'
              )}`}
              aria-pressed={selectedPanel === 'project'}
            >
              <div>
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-200 mb-3">
                  <FolderOpen className="w-3.5 h-3.5 text-amber-400" />
                  <span>Project</span>
                </div>
                <div className="space-y-1.5 text-xs font-mono text-slate-300">
                  <div className="bg-[#2A2F3B] rounded px-2 py-1 truncate">
                    Tocatto_Comp
                  </div>
                  <div className="pl-2 text-slate-400 truncate">
                    ↳ Tocatto_Starter.psd
                  </div>
                  <div className="pl-4 text-slate-500 truncate">
                    Tocatto_Body
                  </div>
                  <div className="pl-4 text-slate-500 truncate">
                    Tocatto_Eyes_Open
                  </div>
                </div>
              </div>
              <span className="text-[11px] text-slate-400 mt-4">
                Asset Bin
              </span>
            </button>

            {/* Composition Viewport */}
            <button
              type="button"
              onClick={() => handleSelectPanel('composition')}
              className={`sm:col-span-6 text-left rounded-md border p-3 transition-colors flex flex-col justify-between cursor-pointer ${panelHighlightClass(
                'composition'
              )}`}
              aria-pressed={selectedPanel === 'composition'}
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-200">
                  Comp: World_1_1_Tocatto
                </span>
                <span className="font-mono text-slate-400">960×540</span>
              </div>

              <div className="my-2 rounded overflow-hidden border border-[#2D323E] bg-gradient-to-b from-[#A9CEF4] via-[#DCEEFF] to-[#FFF4E2] h-44 relative flex flex-col justify-end">
                {/* Catchy Mario-style Stage Title */}
                <div
                  className="absolute top-2.5 inset-x-0 text-center pointer-events-none select-none font-mario text-sm tracking-wide text-amber-300"
                  style={{
                    textShadow: '0 2px 0 #181C24, 1px 1px 0 #181C24, -1px -1px 0 #181C24',
                  }}
                >
                  WORLD 1-1 · TOCATTO
                </div>

                {/* Hand-drawn Textured Cloud SVG */}
                <svg
                  width="58"
                  height="32"
                  viewBox="0 0 64 34"
                  className="absolute top-6 left-3"
                  aria-hidden="true"
                >
                  <defs>
                    <pattern id="tour-cloud-grain" width="6" height="6" patternUnits="userSpaceOnUse">
                      <circle cx="2" cy="2" r="0.7" fill="#93C5FD" fillOpacity="0.28" />
                      <circle cx="5" cy="4.5" r="0.6" fill="#BAE6FD" fillOpacity="0.32" />
                    </pattern>
                  </defs>
                  <path
                    d="M12 27 C5 27 4 19 10 15 C11 9 20 8 24 12 C28 5 41 6 43 13 C51 12 56 18 54 24 C53 27 45 27 36 27 Z"
                    fill="#FFFDF9"
                    stroke="#4A627D"
                    strokeWidth="2.4"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M12 27 C5 27 4 19 10 15 C11 9 20 8 24 12 C28 5 41 6 43 13 C51 12 56 18 54 24 C53 27 45 27 36 27 Z"
                    fill="url(#tour-cloud-grain)"
                  />
                  <circle cx="27" cy="18" r="1.4" fill="#1E293B" />
                  <circle cx="36" cy="18" r="1.4" fill="#1E293B" />
                  <ellipse cx="22" cy="21" rx="2.6" ry="1.3" fill="#F48F9B" fillOpacity="0.55" />
                  <ellipse cx="41" cy="21" rx="2.6" ry="1.3" fill="#F48F9B" fillOpacity="0.55" />
                </svg>

                {/* Textured Mountain Hill SVG */}
                <svg
                  width="116"
                  height="48"
                  viewBox="0 0 116 48"
                  className="absolute bottom-8 right-2 opacity-85 pointer-events-none"
                  aria-hidden="true"
                >
                  <defs>
                    <pattern id="tour-hill-grain" width="12" height="12" patternUnits="userSpaceOnUse">
                      <circle cx="3" cy="3" r="0.8" fill="#2F5932" fillOpacity="0.22" />
                      <path d="M7 9 L9 5 L11 9" fill="none" stroke="#2F5932" strokeOpacity="0.2" strokeWidth="1" strokeLinecap="round" />
                    </pattern>
                  </defs>
                  <path
                    d="M4 48 Q58 -8 112 48 Z"
                    fill="#9FD89E"
                    stroke="#2F5932"
                    strokeWidth="2.2"
                  />
                  <path
                    d="M4 48 Q58 -8 112 48 Z"
                    fill="url(#tour-hill-grain)"
                  />
                </svg>

                {/* Motion Path + Smaller Hand-Drawn Tocatto */}
                <div className="relative mx-auto w-[64px] h-[74px] flex items-end justify-center">
                  <svg
                    width="24"
                    height="64"
                    viewBox="0 0 24 92"
                    className="absolute bottom-2 left-1/2 -translate-x-1/2 overflow-visible"
                    aria-hidden="true"
                  >
                    <path
                      d="M12 86 L12 8"
                      fill="none"
                      stroke="#60A5FA"
                      strokeWidth="1.8"
                      strokeDasharray="3 4"
                    />
                    <circle cx="12" cy="8" r="3.2" fill="#3B82F6" />
                  </svg>

                  {catDataUrl ? (
                    <img
                      src={catDataUrl}
                      alt="Tocatto character"
                      className="relative z-10 w-[42px] h-auto object-contain mb-0.5 select-none pointer-events-none"
                    />
                  ) : (
                    <div className="w-[42px] h-[42px]" aria-hidden="true" />
                  )}

                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 18 18"
                    className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 z-20"
                    aria-hidden="true"
                  >
                    <circle cx="9" cy="9" r="4.5" fill="none" stroke="#F43F5E" strokeWidth="1.6" />
                    <line x1="3" y1="9" x2="15" y2="9" stroke="#F43F5E" strokeWidth="1.4" />
                    <line x1="9" y1="3" x2="9" y2="15" stroke="#F43F5E" strokeWidth="1.4" />
                  </svg>
                </div>

                {/* Textured Grass & Earthy Dirt Road */}
                <div
                  className="h-3 bg-[#84C66B] border-t-2 border-[#2B4E20]"
                  style={{
                    backgroundImage:
                      'repeating-linear-gradient(90deg, rgba(160,218,133,0.45) 0 12px, transparent 12px 24px)',
                  }}
                />
                <div
                  className="h-5 bg-[#D9A773] border-t border-[#4E301E]/55"
                  style={{
                    backgroundImage:
                      'radial-gradient(rgba(110,64,30,0.28) 1.2px, transparent 1.2px), radial-gradient(rgba(253,234,208,0.34) 1px, transparent 1px)',
                    backgroundSize: '18px 14px, 13px 11px',
                    backgroundPosition: '0 2px, 7px 6px',
                  }}
                />
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono">
                <span>24 fps · 03.5s</span>
                <span className="text-amber-300 font-sans font-semibold">Level 1-1 Ready!</span>
              </div>
            </button>

            {/* Transform Properties */}
            <button
              type="button"
              onClick={() => handleSelectPanel('properties')}
              className={`sm:col-span-3 text-left rounded-md border p-3 transition-colors flex flex-col justify-between cursor-pointer ${panelHighlightClass(
                'properties'
              )}`}
              aria-pressed={selectedPanel === 'properties'}
            >
              <div>
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-200 mb-3">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-blue-400" />
                  <span>Transform</span>
                </div>
                <div className="space-y-2 text-xs font-mono tabular-nums">
                  <div className="flex justify-between text-slate-300">
                    <span>Anchor (A)</span>
                    <span className="text-blue-400">60, 112</span>
                  </div>
                  <div className="flex justify-between text-slate-300">
                    <span>Position (P)</span>
                    <span className="text-blue-400">480, 418</span>
                  </div>
                  <div className="flex justify-between text-slate-300">
                    <span>Scale (S)</span>
                    <span className="text-blue-400">100%</span>
                  </div>
                  <div className="flex justify-between text-slate-300">
                    <span>Rotation (R)</span>
                    <span className="text-blue-400">0°</span>
                  </div>
                  <div className="flex justify-between text-slate-300">
                    <span>Opacity (T)</span>
                    <span className="text-blue-400">100%</span>
                  </div>
                </div>
              </div>
              <span className="text-[11px] text-slate-400 mt-3">
                5 Core Shortcuts
              </span>
            </button>
          </div>

          {/* Bottom Row: Timeline & Graph Editor */}
          <button
            type="button"
            onClick={() => handleSelectPanel('timeline')}
            className={`w-full text-left rounded-md border p-3 transition-colors cursor-pointer ${panelHighlightClass(
              'timeline'
            )}`}
            aria-pressed={selectedPanel === 'timeline'}
          >
            <div className="flex items-center justify-between text-xs mb-2.5">
              <div className="flex items-center gap-2 font-semibold text-slate-200">
                <Layers className="w-3.5 h-3.5 text-emerald-400" />
                <span>Timeline · Layer Stack &amp; Keyframes</span>
              </div>
              <div className="flex items-center gap-2 font-mono text-[11px] text-slate-400 tabular-nums">
                <span>Start</span>
                <span className="text-slate-600">·</span>
                <span>3.5s Loop</span>
              </div>
            </div>

            <div className="space-y-1.5 text-xs font-mono">
              <div className="grid grid-cols-12 items-center gap-2 bg-[#232834] border border-amber-500/30 rounded px-2 py-1.5">
                <div className="col-span-5 flex items-center gap-2 text-amber-300 truncate">
                  <Crosshair className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span className="truncate">1. Null_Control</span>
                </div>
                <div className="col-span-7 flex items-center justify-between text-[10px] text-amber-300/80 bg-amber-500/10 rounded px-2 py-0.5">
                  <span>Invisible Remote</span>
                  <span>Ctrl+Alt+Shift+Y</span>
                </div>
              </div>

              <div className="grid grid-cols-12 items-center gap-2 bg-[#2A2F3B] rounded px-2 py-1.5">
                <div className="col-span-5 flex items-center gap-2 text-slate-100 truncate">
                  <Eye className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">2. Tocatto_Body ↳ Null</span>
                </div>
                <div className="col-span-7 flex items-center justify-between h-3 bg-rose-500/25 rounded px-2">
                  <Diamond className="w-3 h-3 text-blue-400 fill-blue-400" />
                  <Diamond className="w-3 h-3 text-blue-400 fill-blue-400" />
                  <Diamond className="w-3 h-3 text-blue-400 fill-blue-400" />
                </div>
              </div>

              <div className="grid grid-cols-12 items-center gap-2 bg-[#222630] rounded px-2 py-1.5">
                <div className="col-span-5 flex items-center gap-2 text-slate-400 truncate">
                  <Lock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                  <span className="truncate">3. Ground_Block</span>
                </div>
                <div className="col-span-7 h-2.5 bg-emerald-500/20 rounded" />
              </div>
            </div>
          </button>
        </div>

        {/* Right Zone (32%): Panel Inspector */}
        <div className="lg:col-span-4 rounded-lg border border-[#2D323E] bg-[#1C1F26] p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-xs text-slate-400">
                Panel {activeIndex + 1} of {AE_PANELS.length} · {activeInfo.metaphor}
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => handleStep(-1)}
                  aria-label="Previous panel"
                  className="p-1.5 rounded border border-[#2D323E] bg-[#242832] text-slate-300 hover:text-white cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleStep(1)}
                  aria-label="Next panel"
                  className="p-1.5 rounded border border-[#2D323E] bg-[#242832] text-slate-300 hover:text-white cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <h2 className="text-xl font-bold text-white">
              {activeInfo.title}
            </h2>
            <p className="text-sm font-medium text-blue-400 mb-3">
              {activeInfo.plainTitle}
            </p>
            <p className="text-sm leading-relaxed text-slate-300 mb-4">
              {activeInfo.description}
            </p>

            <div className="mb-5">
              <h3 className="text-xs font-semibold text-slate-300 mb-2">
                Essential Shortcuts
              </h3>
              <div className="space-y-2">
                {activeInfo.shortcuts.map((sc) => (
                  <div
                    key={sc.key}
                    className="flex items-center justify-between gap-3 bg-[#14161B] border border-[#2D323E] rounded-md px-3 py-2 text-xs"
                  >
                    <span className="text-slate-200">{sc.label}</span>
                    <kbd className="font-mono font-semibold text-white bg-[#2A2F3B] border border-[#3B4252] px-2 py-0.5 rounded shrink-0">
                      {sc.key}
                    </kbd>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <div className="rounded-md bg-[#14161B] border border-[#2D323E] p-3">
                <p className="text-xs font-semibold text-white mb-1">
                  Memory Hook · {activeInfo.memoryHook}
                </p>
                <p className="text-xs leading-relaxed text-slate-300">
                  {activeInfo.beginnerTip}
                </p>
              </div>

              <QuickMemoryCheck question={LESSON_CHECKS.interface} />
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-[#2D323E] flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={onGoToBasicMotion}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Open Basic Motion</span>
            </button>
            <button
              type="button"
              onClick={() => handleStep(1)}
              className="px-3 py-2 rounded-md border border-[#2D323E] bg-[#242832] text-xs font-medium text-slate-200 hover:bg-[#2E3340] transition-colors whitespace-nowrap cursor-pointer"
            >
              Next Panel
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
