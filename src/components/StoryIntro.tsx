import React, { useEffect, useState } from 'react';
import { ChevronRight, Play, SkipForward } from 'lucide-react';
import { STORY_SCENES } from '../game/story';
import { sound } from '../game/audio';

interface StoryIntroProps {
  onComplete: () => void;
}

export const StoryIntro: React.FC<StoryIntroProps> = ({ onComplete }) => {
  const [sceneIndex, setSceneIndex] = useState(0);
  const [imgFailed, setImgFailed] = useState<Record<string, boolean>>({});
  const scene = STORY_SCENES[sceneIndex];
  const isLast = sceneIndex === STORY_SCENES.length - 1;

  const handleNext = () => {
    sound.unlock();
    sound.playClick();
    if (isLast) {
      onComplete();
    } else {
      setSceneIndex((prev) => prev + 1);
    }
  };

  const handleSkip = () => {
    sound.unlock();
    sound.playClick();
    onComplete();
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'Escape') {
        handleSkip();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  return (
    <div className="fixed inset-0 z-40 flex flex-col bg-gradient-to-b from-[#172d45] to-[#080d18] text-white overflow-hidden">
      {/* Top bar: Brand title & Skip */}
      <div className="relative z-20 flex items-center justify-between px-4 sm:px-8 pt-safe pb-2">
        <div className="min-w-0">
          <div className="font-display text-lg sm:text-xl font-extrabold tracking-tight text-white whitespace-nowrap">
            Babita &amp; Gynu
          </div>
          <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-amber-400">
            Subway Run
          </div>
        </div>

        <button
          type="button"
          onClick={handleSkip}
          className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-xl bg-white/10 hover:bg-white/20 backdrop-blur-md text-xs font-semibold text-white transition whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>Skip</span>
          <SkipForward className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Main artwork showcase */}
      <div className="relative flex-1 flex flex-col justify-end overflow-hidden">
        <div className="absolute inset-0">
          {!imgFailed[scene.id] ? (
            <img
              key={scene.id}
              src={scene.image}
              alt={scene.imageAlt}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed((prev) => ({ ...prev, [scene.id]: true }))}
              className="w-full h-full object-cover object-center animate-ken-burns"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-[#172d45] via-[#273859] to-[#080d18] flex items-center justify-center">
              <div className="text-7xl select-none" aria-hidden="true">
                {sceneIndex === 0 ? '👧🚆' : sceneIndex === 1 ? '👮🔦' : sceneIndex === 2 ? '👧💨' : sceneIndex === 3 ? '👦🎧' : '🏃🏃'}
              </div>
            </div>
          )}

          {/* Measured contrast scrim so Hinglish story text always hits WCAG AA+ */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#080d18] via-[#080d18]/70 to-[#080d18]/25" />
        </div>

        {/* Bottom story card anchored in comfortable thumb zone */}
        <div className="relative z-10 w-full max-w-2xl mx-auto px-5 sm:px-8 pb-safe pb-7 pt-6">
          {/* Scene progress bar */}
          <div className="flex items-center gap-1.5 mb-4" aria-label={`Scene ${sceneIndex + 1} of ${STORY_SCENES.length}`}>
            {STORY_SCENES.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                aria-label={`Jump to scene ${idx + 1}`}
                onClick={() => {
                  sound.playClick();
                  setSceneIndex(idx);
                }}
                className="flex-1 h-1.5 rounded-full overflow-hidden bg-white/20 cursor-pointer"
              >
                <span
                  className="block h-full rounded-full transition-all duration-300"
                  style={{
                    width: idx <= sceneIndex ? '100%' : '0%',
                    backgroundColor: idx <= sceneIndex ? scene.accent : 'transparent',
                  }}
                />
              </button>
            ))}
          </div>

          <div key={scene.id} className="animate-slide-up">
            <p className="text-xs font-medium text-amber-300/90 tracking-wide mb-1.5">
              {scene.badge}
            </p>
            <h1 className="font-display text-2xl sm:text-4xl font-extrabold leading-tight tracking-tight text-white [text-wrap:balance]">
              {scene.caption}
            </h1>
            <p className="mt-2 text-sm sm:text-base text-slate-200 leading-relaxed max-w-xl">
              {scene.subline}
            </p>
          </div>

          <div className="mt-6 flex items-center gap-3">
            <button
              type="button"
              onClick={handleNext}
              className="flex-1 sm:flex-none sm:min-w-[200px] min-h-[52px] px-7 rounded-2xl bg-amber-500 hover:bg-amber-400 active:scale-[0.98] text-slate-950 font-display text-base font-extrabold tracking-wide inline-flex items-center justify-center gap-2 shadow-lg shadow-amber-500/25 transition whitespace-nowrap cursor-pointer"
            >
              {isLast ? <Play className="w-5 h-5 fill-slate-950" /> : null}
              <span>{scene.ctaLabel}</span>
              {!isLast ? <ChevronRight className="w-5 h-5" /> : null}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
