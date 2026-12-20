import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ChevronDown,
  ChevronUp,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import {
  createEntry3DScene,
  DotMotionMode,
  Entry3DController,
} from './Entry3DScene';

interface Entry3DSectionProps {
  onEnterSite: () => void;
  onBookClick: () => void;
}

const MODE_OPTIONS: { id: DotMotionMode; label: string }[] = [
  { id: 'flow', label: 'Drift' },
  { id: 'swirl', label: 'Swirl' },
  { id: 'form', label: 'Trace Text' },
];

export const Entry3DSection: React.FC<Entry3DSectionProps> = ({
  onEnterSite,
  onBookClick,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<Entry3DController | null>(null);

  const [mode, setMode] = useState<DotMotionMode>('flow');
  const [paused, setPaused] = useState(false);
  const [controlsOpen, setControlsOpen] = useState(true);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setPaused(true);
    }

    let cancelled = false;

    const initScene = () => {
      if (cancelled || !mountRef.current) return;
      controllerRef.current = createEntry3DScene({
        container: mountRef.current,
        reducedMotion: prefersReduced,
        onModeChange: (nextMode) => setMode(nextMode),
        onWebglError: () => setWebglFailed(true),
      });
    };

    // Give webfont a brief moment so 3D extruded typography uses Plus Jakarta Sans
    const fontReady =
      typeof document !== 'undefined' && 'fonts' in document
        ? document.fonts.ready.catch(() => undefined)
        : Promise.resolve();
    const timeout = new Promise<void>((resolve) => window.setTimeout(resolve, 180));

    Promise.race([fontReady, timeout]).then(() => {
      initScene();
    });

    return () => {
      cancelled = true;
      controllerRef.current?.dispose();
      controllerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (e.key === 'h' || e.key === 'H') {
        setControlsOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  const handleModeSelect = (nextMode: DotMotionMode) => {
    setMode(nextMode);
    controllerRef.current?.setMode(nextMode);
  };

  const handleTogglePause = () => {
    setPaused((prev) => {
      const next = !prev;
      controllerRef.current?.setPaused(next);
      return next;
    });
  };

  const handleBurst = () => {
    controllerRef.current?.triggerBurst();
  };

  const handleReplay = () => {
    if (paused) {
      setPaused(false);
      controllerRef.current?.setPaused(false);
    }
    controllerRef.current?.replayEntry();
  };

  return (
    <section
      aria-label="Reelmate 3D Entry"
      className="relative w-full h-[calc(100svh-4rem)] min-h-[540px] max-h-[960px] bg-zinc-950 overflow-hidden border-b border-zinc-900 select-none"
    >
      {/* Isolated WebGL canvas mount container (never mixed with React HUD siblings) */}
      <div
        ref={mountRef}
        className="absolute inset-0 w-full h-full cursor-crosshair"
        aria-hidden="true"
      />

      {/* Screen-reader accessible heading & subtle fallback if WebGL is unavailable */}
      {webglFailed ? (
        <div className="relative z-10 flex flex-col items-center justify-center h-full px-6 text-center bg-gradient-to-b from-zinc-950 via-zinc-900 to-zinc-950">
          <p className="text-xs font-medium tracking-[0.2em] uppercase text-amber-400 mb-4">
            Reelmate
          </p>
          <h1 className="text-5xl sm:text-7xl font-extrabold tracking-tight text-white text-balance">
            Your Memories
            <span className="block text-amber-400 mt-1">In Minutes</span>
          </h1>
          <p className="mt-5 text-sm sm:text-base text-zinc-400 max-w-md">
            Shot on iPhone &amp; Android Flagship — professional creators shoot, edit, and deliver reels before your event ends.
          </p>
        </div>
      ) : (
        <h1 className="sr-only">Your Memories In Minutes — Reelmate</h1>
      )}

      {/* Minimal top-left title cue (zero pill enclosures, zero backdrop-blur over WebGL) */}
      <div className="pointer-events-none relative z-10 flex items-start justify-between px-5 sm:px-8 pt-5 sm:pt-6">
        <div className="text-xs text-zinc-400 tracking-wide">
          <span className="font-semibold text-zinc-200">Reelmate</span>
          <span className="mx-2 text-zinc-700" aria-hidden="true">·</span>
          <span>Move cursor or tap to scatter dots</span>
        </div>
      </div>

      {/* Primary center-bottom action callout keeping the 3D center unobstructed */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex flex-col items-center px-4 pb-5 gap-3">
        {/* Primary entry actions sitting cleanly above the collapsible motion dock */}
        <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onEnterSite}
            className="flex items-center gap-2 px-6 py-2.5 text-sm font-bold text-zinc-950 bg-amber-400 hover:bg-amber-300 active:scale-[0.98] rounded-lg transition-colors shadow-lg shadow-black/40 cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>Enter Reelmate</span>
            <ArrowDown className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onBookClick}
            className="px-5 py-2.5 text-sm font-semibold text-zinc-100 bg-[rgba(24,24,27,0.88)] hover:bg-[rgba(39,39,42,0.95)] border border-zinc-700/80 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            Book Reel Creator
          </button>
        </div>

        {/* Collapsible bottom motion control dock (solid rgba surface, no backdrop-filter over WebGL) */}
        <div className="pointer-events-auto flex flex-col items-center max-w-[min(94vw,680px)]">
          <button
            type="button"
            onClick={() => setControlsOpen((prev) => !prev)}
            className="flex items-center gap-1.5 px-3 py-1 text-[11px] font-medium text-zinc-400 hover:text-zinc-100 bg-[rgba(24,24,27,0.88)] border border-zinc-800 rounded-t-lg border-b-0 transition-colors cursor-pointer whitespace-nowrap"
            aria-expanded={controlsOpen}
          >
            {controlsOpen ? (
              <>
                <ChevronDown className="h-3.5 w-3.5" />
                <span>Hide Controls</span>
              </>
            ) : (
              <>
                <ChevronUp className="h-3.5 w-3.5" />
                <span>Show Controls</span>
              </>
            )}
          </button>

          <div
            className={`overflow-hidden transition-all duration-200 ${
              controlsOpen ? 'max-h-24 opacity-100' : 'max-h-0 opacity-0 pointer-events-none'
            }`}
          >
            <div className="flex flex-wrap items-center justify-center gap-2 px-3 py-2 rounded-xl bg-[rgba(15,15,18,0.9)] border border-zinc-800 shadow-2xl">
              {/* Interactive motion mode segmented control */}
              <div
                className="flex items-center gap-1 p-1 rounded-lg bg-zinc-950 border border-zinc-800/80"
                role="tablist"
                aria-label="Dot motion mode"
              >
                {MODE_OPTIONS.map((opt) => {
                  const active = mode === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => handleModeSelect(opt.id)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-amber-400 text-zinc-950 font-semibold'
                          : 'text-zinc-400 hover:text-zinc-100'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              <div className="h-5 w-px bg-zinc-800 hidden sm:block" aria-hidden="true" />

              {/* Action buttons */}
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleBurst}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:text-white bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                  <span>Burst</span>
                </button>

                <button
                  type="button"
                  onClick={handleReplay}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:text-white bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  title="Replay 3D Entry"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Replay</span>
                </button>

                <button
                  type="button"
                  onClick={handleTogglePause}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:text-white bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  aria-label={paused ? 'Play animation' : 'Pause animation'}
                >
                  {paused ? (
                    <>
                      <Play className="h-3.5 w-3.5" />
                      <span>Play</span>
                    </>
                  ) : (
                    <>
                      <Pause className="h-3.5 w-3.5" />
                      <span>Pause</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
