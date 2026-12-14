import { useEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { AeInterfaceTour } from './components/AeInterfaceTour';
import { BasicMotionPlayground } from './components/BasicMotionPlayground';
import { AdvancedLessonLab } from './components/AdvancedLessonLab';
import { PsdPracticeKit } from './components/PsdPracticeKit';
import { MarioIntroStage } from './components/MarioIntroStage';
import { MarioWordmark } from './components/MarioWordmark';
import { LevelUpTransition } from './components/LevelUpTransition';
import { triggerPsdDownload } from './utils/tomatoPsdAssets';
import { marioSfx } from './utils/marioSfx';

type WorkspaceTab = 'interface' | 'basic' | 'advanced' | 'psd';

interface CourseProgress {
  interfaceDone: boolean;
  basicDone: boolean;
  advancedDone: boolean;
  psdDownloaded: boolean;
}

const PROGRESS_STORAGE_KEY = 'tomato-motion-progress-v1';

const INITIAL_PROGRESS: CourseProgress = {
  interfaceDone: false,
  basicDone: false,
  advancedDone: false,
  psdDownloaded: false,
};

function loadProgress(): CourseProgress {
  try {
    const raw = localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return INITIAL_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<CourseProgress>;
    return {
      interfaceDone: Boolean(parsed.interfaceDone),
      basicDone: Boolean(parsed.basicDone),
      advancedDone: Boolean(parsed.advancedDone),
      psdDownloaded: Boolean(parsed.psdDownloaded),
    };
  } catch {
    return INITIAL_PROGRESS;
  }
}

export default function App() {
  const [showIntro, setShowIntro] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    const params = new URLSearchParams(window.location.search);
    return params.get('autostart') !== '1';
  });

  const [introResetKey, setIntroResetKey] = useState(0);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [psdFlashDone, setPsdFlashDone] = useState<boolean>(false);
  const psdFlashTimerRef = useRef<number | null>(null);
  const [levelUpState, setLevelUpState] = useState<{
    from: WorkspaceTab | 'intro';
    to: WorkspaceTab;
    id: number;
  } | null>(null);
  const levelUpTimerRef = useRef<number | null>(null);

  const [activeTab, setActiveTab] = useState<WorkspaceTab>(() => {
    if (typeof window === 'undefined') return 'interface';
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') return 'basic';
    return 'interface';
  });

  const [progress, setProgress] = useState<CourseProgress>(loadProgress);

  useEffect(() => {
    marioSfx.setMuted(isMuted);
  }, [isMuted]);

  useEffect(() => {
    return () => {
      if (psdFlashTimerRef.current) {
        window.clearTimeout(psdFlashTimerRef.current);
      }
      if (levelUpTimerRef.current) {
        window.clearTimeout(levelUpTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors
    }
  }, [progress]);

  const markDone = (key: keyof CourseProgress) => {
    setProgress((prev) => (prev[key] ? prev : { ...prev, [key]: true }));
  };

  const dismissLevelUp = () => {
    if (levelUpTimerRef.current) {
      window.clearTimeout(levelUpTimerRef.current);
      levelUpTimerRef.current = null;
    }
    marioSfx.stopLevelUp();
    setLevelUpState(null);
  };

  const navigateWithLevelUp = (nextTab: WorkspaceTab) => {
    if (nextTab === activeTab) return;

    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setActiveTab(nextTab);
      return;
    }

    if (levelUpTimerRef.current) {
      window.clearTimeout(levelUpTimerRef.current);
    }

    const fromStage = activeTab;
    setActiveTab(nextTab);
    setLevelUpState({ from: fromStage, to: nextTab, id: Date.now() });

    if (!isMuted) {
      marioSfx.playLevelUp();
    }

    levelUpTimerRef.current = window.setTimeout(() => {
      levelUpTimerRef.current = null;
      setLevelUpState(null);
    }, 4000);
  };

  const enterWorkspaceFromIntro = () => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }

    setShowIntro(false);
    setActiveTab('interface');

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) return;

    if (levelUpTimerRef.current) {
      window.clearTimeout(levelUpTimerRef.current);
    }

    setLevelUpState({ from: 'intro', to: 'interface', id: Date.now() });

    if (!isMuted) {
      marioSfx.playLevelUp();
    }

    levelUpTimerRef.current = window.setTimeout(() => {
      levelUpTimerRef.current = null;
      setLevelUpState(null);
    }, 4000);
  };

  const navItems: Array<{ id: WorkspaceTab; label: string }> = [
    { id: 'interface', label: 'Interface' },
    { id: 'basic', label: 'Basic Motion' },
    { id: 'advanced', label: '2.5D & Rigging' },
    { id: 'psd', label: 'Practice PSD' },
  ];

  if (showIntro) {
    return (
      <MarioIntroStage
        key={introResetKey}
        onEnterApp={enterWorkspaceFromIntro}
        isMuted={isMuted}
        onToggleMute={() => setIsMuted((m) => !m)}
      />
    );
  }

  const handleResetToLanding = () => {
    dismissLevelUp();
    marioSfx.stopIntroTheme();
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
    setActiveTab('interface');
    setIntroResetKey((k) => k + 1);
    setShowIntro(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#14161B] text-slate-100">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 bg-[#1B1E25] border-b border-[#2D323E]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={handleResetToLanding}
            aria-label="AE Tocatto — Return to landing page"
            title="Return to landing page"
            className="text-lg sm:text-xl whitespace-nowrap shrink-0 cursor-pointer leading-none"
          >
            <MarioWordmark />
          </button>

          {/* Zone 2: 4 clean single-line workspace links */}
          <nav
            aria-label="Lesson workspace navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium"
          >
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateWithLevelUp(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'border-blue-500 text-white font-semibold'
                      : 'border-transparent text-slate-400 hover:text-slate-100'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary CTA — Animated PSD tool icon button */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => {
                triggerPsdDownload(activeTab === 'advanced' ? 'advanced' : 'basic');
                markDone('psdDownloaded');
                setPsdFlashDone(true);
                if (psdFlashTimerRef.current) {
                  window.clearTimeout(psdFlashTimerRef.current);
                }
                psdFlashTimerRef.current = window.setTimeout(() => {
                  setPsdFlashDone(false);
                }, 1400);
              }}
              aria-label="Download Practice PSD"
              title="Download Practice PSD"
              className={`group inline-flex items-center justify-center w-11 h-10 rounded-lg border transition-all cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#31A8FF] active:translate-y-0.5 ${
                psdFlashDone
                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-400/50'
                  : 'bg-[#001E36] hover:bg-[#00294A] border-[#31A8FF]/70 shadow-sm'
              }`}
            >
              {psdFlashDone ? (
                <Check className="w-4 h-4 stroke-[2.5]" aria-hidden="true" />
              ) : (
                <svg
                  viewBox="0 0 28 28"
                  className="w-7 h-7 overflow-visible"
                  fill="none"
                  aria-hidden="true"
                >
                  {/* Folded-corner PSD document silhouette */}
                  <path
                    d="M5 3.5h11.5L21 8v16.5a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 24.5V5A1.5 1.5 0 0 1 5 3.5Z"
                    fill="#002642"
                    stroke="#31A8FF"
                    strokeWidth="1.6"
                    strokeLinejoin="round"
                  />
                  {/* Folded corner */}
                  <path
                    d="M16.5 3.5V8H21"
                    stroke="#31A8FF"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  {/* PSD tool badge label */}
                  <rect x="4.5" y="10.2" width="15.5" height="7.6" rx="1.6" fill="#31A8FF" />
                  <text
                    x="12.25"
                    y="15.9"
                    textAnchor="middle"
                    fill="#001E36"
                    fontSize="6.4"
                    fontWeight="800"
                    fontFamily="Plus Jakarta Sans, system-ui, sans-serif"
                    letterSpacing="0.02em"
                  >
                    PSD
                  </text>
                  {/* Animated download arrow tool badge */}
                  <g className="psd-download-arrow">
                    <circle cx="21.5" cy="21.5" r="5.2" fill="#E11D48" stroke="#001E36" strokeWidth="1.4" />
                    <path
                      d="M21.5 18.8v4.8m0 0-1.9-1.9m1.9 1.9 1.9-1.9"
                      stroke="#FFFFFF"
                      strokeWidth="1.65"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </g>
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Mobile compact switcher */}
        <div className="md:hidden border-t border-[#2D323E] px-3 py-1.5 flex items-center justify-between gap-1 overflow-x-auto">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateWithLevelUp(item.id)}
                className={`px-2.5 py-1.5 text-xs font-medium rounded whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#2A2F3B] text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Simplified AE Workspace */}
      <main id="top" className="flex-1 py-5">
        {activeTab === 'interface' && (
          <AeInterfaceTour
            onComplete={() => markDone('interfaceDone')}
            onGoToBasicMotion={() => navigateWithLevelUp('basic')}
            isCompleted={progress.interfaceDone}
          />
        )}

        {activeTab === 'basic' && (
          <BasicMotionPlayground
            onPracticeInteract={() => markDone('basicDone')}
            onGoToAdvanced={() => navigateWithLevelUp('advanced')}
            isCompleted={progress.basicDone}
          />
        )}

        {activeTab === 'advanced' && (
          <AdvancedLessonLab
            onInteract={() => markDone('advancedDone')}
            onGoToPsd={() => navigateWithLevelUp('psd')}
            isCompleted={progress.advancedDone}
          />
        )}

        {activeTab === 'psd' && (
          <PsdPracticeKit onDownload={() => markDone('psdDownloaded')} />
        )}
      </main>

      {levelUpState && (
        <LevelUpTransition
          key={levelUpState.id}
          fromStage={levelUpState.from}
          toStage={levelUpState.to}
          onDismiss={dismissLevelUp}
        />
      )}
    </div>
  );
}
