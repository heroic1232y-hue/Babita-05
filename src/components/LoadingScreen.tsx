import React, { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import splashArt from '../assets/images/babita_gynu_splash_1798453976137.jpg';
import logoArt from '../assets/images/babita_gynu_logo_clean.jpg';

interface LoadingScreenProps {
  onComplete: () => void;
}

const LOADING_MESSAGES = [
  'Preparing HD tracks & trains...',
  'Warming up tunnel lanterns...',
  'Packing mystery boxes...',
  'Ready to run!',
];

export const LoadingScreen: React.FC<LoadingScreenProps> = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const duration = 2300;
    const start = performance.now();
    let raf = 0;
    let finishTimer = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      // Smooth eased loading curve that feels snappy and alive
      const t = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - t, 2.2);
      const pct = Math.round(eased * 100);
      setProgress(pct);

      if (t < 1) {
        raf = window.requestAnimationFrame(tick);
      } else {
        setDone(true);
        finishTimer = window.setTimeout(() => {
          onComplete();
        }, 380);
      }
    };

    raf = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(finishTimer);
    };
  }, [onComplete]);

  const msgIndex =
    progress < 30 ? 0 : progress < 65 ? 1 : progress < 95 ? 2 : 3;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col justify-between overflow-hidden bg-[#06132b] select-none"
      onClick={done ? onComplete : undefined}
    >
      {/* Full-bleed HD splash artwork */}
      <img
        src={splashArt}
        alt="Babita and Gynu chased by the police officer along glowing subway tracks"
        className="absolute inset-0 w-full h-full object-cover object-center"
      />

      {/* Top & bottom gradient scrims for crisp contrast */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[40%] bg-gradient-to-b from-[#040d24]/82 via-[#040d24]/30 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[36%] bg-gradient-to-t from-[#040d24]/92 via-[#040d24]/55 to-transparent"
      />

      {/* Top Bar: Skip + Stylized Graffiti-Inspired Game Logo */}
      <div className="relative z-10 flex flex-col items-center pt-safe px-5">
        <div className="w-full flex justify-end mb-2">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onComplete();
            }}
            className="min-h-[36px] px-3.5 rounded-full bg-slate-950/60 hover:bg-slate-950/80 border border-white/20 text-xs font-bold tracking-wide text-white/90 transition cursor-pointer"
          >
            Skip
          </button>
        </div>

        {/* Bold stylized game title lockup with new app logo */}
        <div className="flex flex-col items-center text-center -mt-1 animate-pop-in">
          <img
            src={logoArt}
            alt="Babita & Gynu: Subway Run logo"
            className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl border-2 border-amber-300 shadow-[0_8px_24px_rgba(0,0,0,0.65)] object-cover mb-2.5"
          />
          <h1
            className="font-display text-4xl sm:text-6xl font-black uppercase tracking-tight leading-[0.95] -rotate-2"
            style={{
              backgroundImage: 'linear-gradient(180deg, #fff7a8 0%, #facc15 42%, #f97316 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              filter: 'drop-shadow(0 5px 0 #1e1b4b) drop-shadow(0 10px 18px rgba(0,0,0,0.65))',
            }}
          >
            Babita &amp; Gynu
          </h1>
          <div className="mt-2 inline-flex items-center gap-1.5 px-4 py-1 rounded-full bg-gradient-to-r from-cyan-500 via-sky-500 to-blue-600 border-2 border-amber-300 shadow-[0_6px_16px_rgba(0,0,0,0.5)]">
            <Sparkles className="w-3.5 h-3.5 text-amber-200" />
            <span className="font-display text-xs sm:text-sm font-extrabold uppercase tracking-[0.26em] text-white">
              Subway Run
            </span>
          </div>
        </div>
      </div>

      {/* Bottom Loading Progress Panel */}
      <div className="relative z-10 w-full max-w-md mx-auto px-6 pb-safe pb-6">
        <div className="flex items-center justify-between text-xs font-bold text-sky-100 mb-2 drop-shadow">
          <span>{LOADING_MESSAGES[msgIndex]}</span>
          <span className="font-display text-sm font-extrabold text-amber-300 tabular-nums">
            {progress}%
          </span>
        </div>

        {/* Glowing HD progress track */}
        <div className="w-full h-4 rounded-full bg-[#08152e]/85 border-2 border-sky-300/45 p-0.5 shadow-xl overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-amber-300 to-orange-500 transition-[width] duration-75 relative overflow-hidden"
            style={{ width: `${progress}%` }}
          >
            <div className="absolute inset-0 bg-gradient-to-b from-white/45 to-transparent h-1/2" />
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between text-[11px] font-bold text-white/75 tracking-wide">
          <span>HD 3D Engine</span>
          <span className="tabular-nums">v2.0 HD</span>
        </div>
      </div>
    </div>
  );
};
