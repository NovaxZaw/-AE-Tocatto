import React, { useEffect, useState } from 'react';
import { getExactTomatoCatDataUrl, onExactTomatoCatReady } from '../utils/tomatoPsdAssets';

export type LessonStageId = 'interface' | 'basic' | 'advanced' | 'psd';

interface StageMeta {
  world: string;
  title: string;
  subtitle: string;
  badgeColor: string;
}

const STAGE_META: Record<LessonStageId, StageMeta> = {
  interface: {
    world: 'WORLD 1-1',
    title: 'AE INTERFACE',
    subtitle: 'Project · Composition · Layer Timeline',
    badgeColor: '#60A5FA',
  },
  basic: {
    world: 'WORLD 1-2',
    title: 'BASIC MOTION',
    subtitle: 'Position · Scale · Rotation · Easy Ease',
    badgeColor: '#F43F5E',
  },
  advanced: {
    world: 'WORLD 1-3',
    title: '2.5D & RIGGING',
    subtitle: '3D Camera Parallax · Depth of Field · Pick Whip',
    badgeColor: '#F59E0B',
  },
  psd: {
    world: 'WORLD 1-4',
    title: 'PRACTICE PSD',
    subtitle: 'Layered Photoshop Assets Ready for AE',
    badgeColor: '#34D399',
  },
};

interface LevelUpTransitionProps {
  fromStage: LessonStageId | 'intro';
  toStage: LessonStageId;
  onDismiss: () => void;
}

export const LevelUpTransition: React.FC<LevelUpTransitionProps> = ({
  fromStage,
  toStage,
  onDismiss,
}) => {
  const [catDataUrl, setCatDataUrl] = useState<string | null>(() => getExactTomatoCatDataUrl());
  const isFromIntro = fromStage === 'intro';
  const fromMeta = isFromIntro ? null : STAGE_META[fromStage];
  const toMeta = STAGE_META[toStage];

  useEffect(() => {
    const unsub = onExactTomatoCatReady(() => {
      setCatDataUrl(getExactTomatoCatDataUrl());
    });
    return unsub;
  }, []);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        onDismiss();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onDismiss]);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={`Level up: Entering ${toMeta.world} ${toMeta.title}`}
      onClick={onDismiss}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E1118]/90 backdrop-blur-sm px-4 cursor-pointer select-none animate-levelup-backdrop"
      data-testid="level-up-transition"
    >
      {/* Main Mario Stage-Clear Card */}
      <div className="relative w-full max-w-md rounded-2xl border-2 border-amber-300/45 bg-gradient-to-b from-[#1C2333] via-[#161B27] to-[#11151E] shadow-2xl overflow-hidden animate-levelup-card">
        {/* Top Sunny Sky Preview Strip with Textured Cloud, Mountain Hill & Road */}
        <div className="relative h-40 bg-gradient-to-b from-[#9EC9F4] via-[#DCEEFF] to-[#FFF2DC] overflow-hidden flex flex-col justify-end">
          {/* Textured Cloud */}
          <svg
            width="64"
            height="34"
            viewBox="0 0 64 34"
            className="absolute top-9 left-5 opacity-95 pointer-events-none"
            aria-hidden="true"
          >
            <defs>
              <pattern id="lvl-cloud-grain" width="6" height="6" patternUnits="userSpaceOnUse">
                <circle cx="2" cy="2" r="0.7" fill="#93C5FD" fillOpacity="0.32" />
                <circle cx="5" cy="4.5" r="0.6" fill="#BAE6FD" fillOpacity="0.36" />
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
              fill="url(#lvl-cloud-grain)"
            />
          </svg>

          {/* Textured Mountain Hill */}
          <svg
            width="126"
            height="54"
            viewBox="0 0 126 54"
            className="absolute bottom-6 right-4 opacity-90 pointer-events-none"
            aria-hidden="true"
          >
            <defs>
              <pattern id="lvl-hill-grain" width="12" height="12" patternUnits="userSpaceOnUse">
                <circle cx="3" cy="3" r="0.9" fill="#2F5932" fillOpacity="0.24" />
                <path d="M7 9 L9 5 L11 9" fill="none" stroke="#2F5932" strokeOpacity="0.24" strokeWidth="1" strokeLinecap="round" />
              </pattern>
            </defs>
            <path
              d="M4 54 Q63 -10 122 54 Z"
              fill="#9FD89E"
              stroke="#2F5932"
              strokeWidth="2.4"
            />
            <path
              d="M4 54 Q63 -10 122 54 Z"
              fill="url(#lvl-hill-grain)"
            />
          </svg>

          {/* Top Left World Warp Badge */}
          <div className="absolute top-3 left-3.5 px-2.5 py-0.5 rounded bg-[#141923]/85 border border-white/15 text-[10px] font-mono font-semibold text-amber-300 tracking-wider">
            {isFromIntro || !fromMeta ? `START → ${toMeta.world}` : `${fromMeta.world} → ${toMeta.world}`}
          </div>

          {/* Spinning Gold Mario Coin Top Right */}
          <div className="absolute top-2.5 right-4 flex items-center gap-1.5">
            <span className="font-mario text-xs text-emerald-700 bg-white/90 px-1.5 py-0.5 rounded shadow-xs animate-levelup-1up">
              +1UP!
            </span>
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              className="animate-levelup-coin drop-shadow-sm"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="10" fill="#FACC15" stroke="#854D0E" strokeWidth="2.2" />
              <rect x="10.2" y="6.5" width="3.6" height="11" rx="1.6" fill="#FEF08A" />
            </svg>
          </div>

          {/* Jumping & Flipping Victory Tocatto */}
          <div className="relative z-10 flex flex-col items-center mb-0.5">
            {catDataUrl ? (
              <img
                src={catDataUrl}
                alt="Tocatto jumping for level up"
                className="w-14 h-auto object-contain animate-levelup-cat drop-shadow-md"
              />
            ) : (
              <div className="w-12 h-12 rounded-full bg-rose-500 animate-levelup-cat" />
            )}
          </div>

          {/* Textured Grass & Earthy Dirt Road */}
          <div
            className="h-2.5 bg-[#84C66B] border-t-2 border-[#2B4E20] relative z-10"
            style={{
              backgroundImage:
                'repeating-linear-gradient(90deg, rgba(160,218,133,0.48) 0 12px, transparent 12px 24px)',
            }}
          />
          <div
            className="h-4 bg-[#D9A773] border-t border-[#4E301E]/60 relative z-10"
            style={{
              backgroundImage:
                'radial-gradient(rgba(110,64,30,0.3) 1.2px, transparent 1.2px), radial-gradient(rgba(253,234,208,0.36) 1px, transparent 1px)',
              backgroundSize: '18px 14px, 13px 11px',
              backgroundPosition: '0 2px, 7px 6px',
            }}
          />
        </div>

        {/* Stage Clear Text Content */}
        <div className="px-6 py-5 text-center">
          <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-amber-300 font-semibold mb-1">
            {isFromIntro ? "Let's Jump · Level Up!" : 'Stage Clear · Level Up!'}
          </p>
          <h2
            className="font-mario text-2xl sm:text-3xl tracking-wide text-white mb-1.5"
            style={{
              textShadow: '0 3px 0 #0B0E14, 1px 1px 0 #0B0E14, -1px -1px 0 #0B0E14',
            }}
          >
            <span style={{ color: toMeta.badgeColor }}>{toMeta.world}</span>
            <span className="text-slate-400 mx-2 text-xl">·</span>
            <span>{toMeta.title}</span>
          </h2>
          <p className="text-xs text-slate-300/90 font-medium">{toMeta.subtitle}</p>

          {/* Animated Warp Progress Bar */}
          <div className="mt-4 h-1.5 w-full rounded-full bg-[#242B3A] overflow-hidden border border-white/10">
            <div className="h-full w-full rounded-full bg-gradient-to-r from-amber-400 via-rose-500 to-emerald-400 animate-levelup-progress" />
          </div>
          <p className="mt-2 text-[10px] text-slate-500">Click anywhere to skip</p>
        </div>
      </div>
    </div>
  );
};
