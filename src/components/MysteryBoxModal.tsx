import React, { useState } from 'react';
import { Radio, Sparkles } from 'lucide-react';
import { sound } from '../game/audio';

interface MysteryBoxModalProps {
  totalBoxesToOpen: number;
  currentIndex: number;
  totalRadios: number;
  onRadioEarned: () => void;
  onDone: () => void;
}

/**
 * Full-screen bright-blue sunburst Mystery Box reveal matching the classic
 * Tap-to-Open -> Red Retro Radio animation!
 */
export const MysteryBoxModal: React.FC<MysteryBoxModalProps> = ({
  totalBoxesToOpen,
  currentIndex,
  totalRadios,
  onRadioEarned,
  onDone,
}) => {
  const [stage, setStage] = useState<'SEALED' | 'OPENING' | 'REVEALED'>('SEALED');

  const handleOpen = () => {
    if (stage !== 'SEALED') return;
    sound.unlock();
    sound.playBoxOpen();
    setStage('OPENING');
    onRadioEarned();
    window.setTimeout(() => {
      setStage('REVEALED');
    }, 480);
  };

  const handleNext = () => {
    sound.playClick();
    if (currentIndex + 1 < totalBoxesToOpen) {
      setStage('SEALED');
      onDone();
    } else {
      onDone();
    }
  };

  const hasMore = currentIndex + 1 < totalBoxesToOpen;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-between overflow-hidden select-none text-white"
      style={{
        background: 'radial-gradient(circle at 50% 45%, #3ec3ff 0%, #0d92ea 48%, #0257b3 100%)',
      }}
      onClick={stage === 'SEALED' ? handleOpen : undefined}
    >
      {/* Rotating sunburst rays backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-[55%] opacity-25 animate-[spin_28s_linear_infinite]"
        style={{
          background:
            'repeating-conic-gradient(from 0deg, rgba(255,255,255,0.45) 0deg 9deg, transparent 9deg 18deg)',
        }}
      />

      {/* Top badge */}
      <div className="relative z-10 w-full flex items-center justify-between px-5 pt-safe">
        <div className="text-xs font-extrabold uppercase tracking-[0.18em] text-white/90 drop-shadow">
          Mystery Box {totalBoxesToOpen > 1 ? `${currentIndex + 1} / ${totalBoxesToOpen}` : ''}
        </div>
        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-200 tabular-nums drop-shadow">
          <Radio className="w-4 h-4" />
          <span>{totalRadios.toLocaleString()}</span>
        </div>
      </div>

      {/* Center Stage: Mystery Box -> Popped Red Retro Radio */}
      <div className="relative z-10 flex flex-col items-center justify-center flex-1 w-full px-6">
        {stage === 'SEALED' && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleOpen();
            }}
            aria-label="Tap to open mystery box"
            className="relative group cursor-pointer focus:outline-none"
          >
            {/* Soft golden burst glow behind box */}
            <div className="w-56 h-56 rounded-full bg-amber-300/35 blur-2xl absolute inset-0 m-auto pointer-events-none" />
            <svg
              viewBox="0 0 220 220"
              className="relative w-52 h-52 sm:w-64 sm:h-64 drop-shadow-[0_22px_32px_rgba(0,0,0,0.42)] animate-coin-bob group-active:scale-95 transition-transform"
            >
              {/* Top green ? face */}
              <polygon points="110,22 192,58 110,94 28,58" fill="#fbbf24" stroke="#b45309" strokeWidth="4" strokeLinejoin="round" />
              <polygon points="110,33 173,60 110,85 47,60" fill="#16a34a" />
              <ellipse cx="110" cy="59" rx="28" ry="13" fill="#ffffff" />
              <text x="110" y="65" textAnchor="middle" fill="#15803d" fontSize="26" fontWeight="900" fontFamily="Bricolage Grotesque, Arial, sans-serif">
                ?
              </text>

              {/* Left red ? face */}
              <polygon points="28,58 110,94 110,192 28,154" fill="#f59e0b" stroke="#b45309" strokeWidth="4" strokeLinejoin="round" />
              <polygon points="40,74 98,100 98,176 40,148" fill="#dc2626" />
              <ellipse cx="69" cy="124" rx="22" ry="30" fill="#ffffff" transform="rotate(-12 69 124)" />
              <text x="69" y="139" textAnchor="middle" fill="#b91c1c" fontSize="44" fontWeight="900" fontFamily="Bricolage Grotesque, Arial, sans-serif" transform="rotate(-10 69 124)">
                ?
              </text>

              {/* Right blue ? face */}
              <polygon points="110,94 192,58 192,154 110,192" fill="#facc15" stroke="#b45309" strokeWidth="4" strokeLinejoin="round" />
              <polygon points="122,100 180,74 180,148 122,176" fill="#1d6fd6" />
              <ellipse cx="151" cy="124" rx="22" ry="30" fill="#ffffff" transform="rotate(12 151 124)" />
              <text x="151" y="139" textAnchor="middle" fill="#0f56b8" fontSize="44" fontWeight="900" fontFamily="Bricolage Grotesque, Arial, sans-serif" transform="rotate(10 151 124)">
                ?
              </text>
            </svg>
          </button>
        )}

        {stage === 'OPENING' && (
          <div className="relative flex items-center justify-center">
            <div className="w-64 h-64 rounded-full bg-white/75 animate-ping" />
            <div className="absolute text-6xl font-extrabold text-amber-300">✦</div>
          </div>
        )}

        {stage === 'REVEALED' && (
          <div className="flex flex-col items-center animate-pop-in">
            {/* Falling red-and-gold lid accent at bottom */}
            <div className="relative mb-2">
              <div className="w-56 h-56 rounded-full bg-white/25 blur-2xl absolute inset-0 m-auto pointer-events-none" />
              {/* Custom illustrated Retro Red Radio matching screenshot 2 */}
              <svg
                viewBox="0 0 240 190"
                className="relative w-52 h-44 sm:w-60 sm:h-48 drop-shadow-[0_22px_30px_rgba(0,0,0,0.45)] animate-coin-bob"
              >
                {/* Carrying handle */}
                <path
                  d="M66 56 L66 30 Q66 22 76 22 L164 22 Q174 22 174 30 L174 56"
                  fill="none"
                  stroke="#1f2937"
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Slight 3D top deck */}
                <polygon points="44,58 176,58 196,46 66,46" fill="#facc15" stroke="#1e293b" strokeWidth="3" strokeLinejoin="round" />
                {/* Side metallic grey panel */}
                <polygon points="176,58 196,46 196,138 176,154" fill="#cbd5e1" stroke="#1e293b" strokeWidth="3" strokeLinejoin="round" />
                <rect x="181" y="76" width="10" height="44" rx="3" fill="#64748b" opacity="0.65" />

                {/* Main red radio body */}
                <rect x="44" y="58" width="132" height="96" rx="10" fill="#ef2323" stroke="#7f1d1d" strokeWidth="4" />
                <rect x="48" y="62" width="124" height="14" rx="6" fill="#ff5252" opacity="0.45" />

                {/* Vertical speaker grille slits on left */}
                {[58, 66, 74, 82, 90, 98, 106].map((x) => (
                  <rect key={x} x={x} y="78" width="4" height="58" rx="2" fill="#450a0a" />
                ))}

                {/* Preset buttons / indicator row top right */}
                <rect x="122" y="78" width="44" height="18" rx="4" fill="#1e293b" />
                <rect x="127" y="83" width="8" height="8" rx="1.5" fill="#ef4444" />
                <rect x="139" y="83" width="8" height="8" rx="1.5" fill="#facc15" />
                <rect x="151" y="83" width="10" height="8" rx="1.5" fill="#94a3b8" />

                {/* Metallic cassette / tuning bay bottom right */}
                <rect x="118" y="114" width="50" height="28" rx="4" fill="#475569" stroke="#1e293b" strokeWidth="2.5" />
                <rect x="124" y="121" width="38" height="10" rx="2" fill="#94a3b8" />
                <line x1="138" y1="120" x2="138" y2="132" stroke="#dc2626" strokeWidth="2.5" />

                {/* Sparkle stars */}
                <circle cx="32" cy="70" r="5" fill="#fde047" />
                <circle cx="206" cy="60" r="4" fill="#ffffff" />
                <circle cx="212" cy="118" r="5" fill="#fde047" />
              </svg>
            </div>

            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-[0.2em] text-amber-200 mt-1">
              <Sparkles className="w-4 h-4" />
              <span>Reward Unlocked</span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-white drop-shadow mt-1">
              Retro Radio!
            </h2>
            <p className="text-sm font-medium text-sky-100 mt-1.5">
              You now own <strong className="text-amber-200 tabular-nums">{totalRadios.toLocaleString()}</strong> {totalRadios === 1 ? 'Radio' : 'Radios'}
            </p>
          </div>
        )}
      </div>

      {/* Fallen box lid decoration peeking at bottom when revealed */}
      {stage === 'REVEALED' && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-10 left-1/2 -translate-x-1/2 rotate-[-10deg] w-44 h-24 rounded-md bg-red-600 border-[8px] border-amber-400 shadow-2xl opacity-90"
        />
      )}

      {/* Bottom Action Label / Button */}
      <div className="relative z-10 w-full max-w-xs px-5 pb-safe pb-8 text-center">
        {stage === 'SEALED' ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleOpen();
            }}
            className="font-display text-xl sm:text-2xl font-extrabold uppercase tracking-[0.14em] text-sky-100 drop-shadow-[0_2px_8px_rgba(0,0,0,0.4)] cursor-pointer hover:scale-105 transition-transform"
          >
            TAP TO OPEN
          </button>
        ) : stage === 'REVEALED' ? (
          <button
            type="button"
            onClick={handleNext}
            className="w-full min-h-[52px] rounded-2xl bg-amber-400 hover:bg-amber-300 active:scale-[0.98] text-slate-950 font-display text-base font-extrabold tracking-wide shadow-xl cursor-pointer transition"
          >
            {hasMore ? 'OPEN NEXT BOX' : 'COLLECT & CONTINUE'}
          </button>
        ) : null}
      </div>
    </div>
  );
};
