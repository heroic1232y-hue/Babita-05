import React, { useState } from 'react';
import { Check, Lock, Radio, X } from 'lucide-react';
import { CHARACTER_RADIO_PRICES, CharacterId, FREE_CHARACTERS } from '../game/types';
import { sound } from '../game/audio';

interface CharacterSelectModalProps {
  selectedCharacter: CharacterId;
  unlockedCharacters: CharacterId[];
  radios: number;
  onSelect: (id: CharacterId) => void;
  onUnlock: (id: CharacterId) => void;
  onClose: () => void;
}

interface CharacterEntry {
  id: CharacterId;
  name: string;
  tag: string;
}

export const ALL_CHARACTERS: CharacterEntry[] = [
  { id: 'babita', name: 'Babita', tag: 'Yellow hoodie' },
  { id: 'gynu', name: 'Gynu', tag: 'Orange jacket' },
  { id: 'kim', name: 'Kim', tag: 'Scarfed sprinter' },
  { id: 'beanie_girl', name: 'Beanie Girl', tag: 'Cozy jumper' },
  { id: 'snowman', name: 'Snowman', tag: 'Frosty trail' },
  { id: 'princess', name: 'Princess', tag: 'Sparkle crown' },
  { id: 'ninja', name: 'Ninja', tag: 'Shadow trail' },
  { id: 'alien', name: 'Alien', tag: 'Cosmic glow' },
];

export const CharacterAvatar: React.FC<{ id: CharacterId; className?: string }> = ({
  id,
  className = 'w-20 h-20',
}) => {
  switch (id) {
    case 'kim':
      return (
        <svg viewBox="0 0 100 100" className={className}>
          <circle cx="50" cy="50" r="46" fill="#e0f2fe" />
          {/* Auburn ponytail & hair */}
          <ellipse cx="70" cy="40" rx="14" ry="18" fill="#d9480f" transform="rotate(20 70 40)" />
          <circle cx="50" cy="42" r="24" fill="#d9480f" />
          <circle cx="50" cy="45" r="19" fill="#f1c29b" />
          <path d="M30 40 Q50 18 70 40 Q56 32 30 40 Z" fill="#c2410c" />
          {/* Eyes & smile */}
          <circle cx="43" cy="45" r="3" fill="#0f172a" />
          <circle cx="57" cy="45" r="3" fill="#0f172a" />
          <path d="M44 53 Q50 58 56 53" stroke="#b91c1c" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          {/* Blue varsity jacket + red scarf */}
          <path d="M26 86 Q28 62 50 62 Q72 62 74 86 Z" fill="#0ea5e9" />
          <rect x="33" y="61" width="34" height="10" rx="5" fill="#f43f5e" />
          <rect x="36" y="70" width="10" height="16" rx="4" fill="#e11d48" />
        </svg>
      );
    case 'snowman':
      return (
        <svg viewBox="0 0 100 100" className={className}>
          <circle cx="50" cy="50" r="46" fill="#dbeafe" />
          {/* Body ball & buttons */}
          <circle cx="50" cy="74" r="22" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2" />
          <circle cx="50" cy="71" r="2.8" fill="#0f172a" />
          <circle cx="50" cy="80" r="2.8" fill="#0f172a" />
          {/* Head ball */}
          <circle cx="50" cy="46" r="18" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2" />
          {/* Eyes & carrot nose */}
          <circle cx="44" cy="43" r="2.8" fill="#0f172a" />
          <circle cx="56" cy="43" r="2.8" fill="#0f172a" />
          <polygon points="50,47 68,51 50,53" fill="#f97316" />
          {/* Red scarf */}
          <rect x="33" y="59" width="34" height="8" rx="4" fill="#ef4444" />
          <rect x="55" y="65" width="9" height="16" rx="3" fill="#dc2626" />
          {/* Top hat */}
          <rect x="28" y="27" width="44" height="6" rx="3" fill="#0f172a" />
          <rect x="36" y="10" width="28" height="20" rx="4" fill="#1e293b" />
          <rect x="36" y="23" width="28" height="5" fill="#ef4444" />
        </svg>
      );
    case 'beanie_girl':
      return (
        <svg viewBox="0 0 100 100" className={className}>
          <circle cx="50" cy="50" r="46" fill="#fae8ff" />
          {/* Sweater */}
          <path d="M26 86 Q28 63 50 63 Q72 63 74 86 Z" fill="#a855f7" />
          <rect x="30" y="72" width="40" height="6" fill="#f9a8d4" />
          {/* Brown hair & face */}
          <circle cx="50" cy="48" r="22" fill="#4a2c1d" />
          <circle cx="50" cy="49" r="18" fill="#f1c29b" />
          <circle cx="43" cy="49" r="3" fill="#0f172a" />
          <circle cx="57" cy="49" r="3" fill="#0f172a" />
          <path d="M44 57 Q50 61 56 57" stroke="#be123c" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          {/* Pink knitted beanie & fluffy pom-pom */}
          <path d="M29 40 Q50 12 71 40 Z" fill="#ec4899" />
          <rect x="26" y="34" width="48" height="10" rx="5" fill="#f9a8d4" />
          <circle cx="50" cy="14" r="7.5" fill="#ffffff" stroke="#e2e8f0" strokeWidth="1.5" />
        </svg>
      );
    case 'ninja':
      return (
        <svg viewBox="0 0 100 100" className={className}>
          <circle cx="50" cy="50" r="46" fill="#fee2e2" />
          {/* Katana hilt peeking behind shoulder */}
          <rect x="64" y="18" width="7" height="32" rx="2" fill="#facc15" transform="rotate(30 67 34)" />
          <rect x="24" y="62" width="52" height="24" rx="12" fill="#18181b" />
          <rect x="26" y="74" width="48" height="6" fill="#dc2626" />
          {/* Dark hood & glowing eyes */}
          <circle cx="50" cy="45" r="23" fill="#18181b" />
          <rect x="31" y="39" width="38" height="12" rx="6" fill="#d9a074" />
          <ellipse cx="42" cy="45" rx="4.5" ry="2.8" fill="#fef08a" />
          <ellipse cx="58" cy="45" rx="4.5" ry="2.8" fill="#fef08a" />
          {/* Crimson headband */}
          <rect x="27" y="29" width="46" height="8" rx="3" fill="#dc2626" />
          <path d="M71 33 L88 26 L84 36 Z" fill="#b91c1c" />
        </svg>
      );
    case 'alien':
      return (
        <svg viewBox="0 0 100 100" className={className}>
          <circle cx="50" cy="50" r="46" fill="#cffafe" />
          {/* Glowing antennae */}
          <line x1="39" y1="26" x2="31" y2="12" stroke="#22c55e" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="61" y1="26" x2="69" y2="12" stroke="#22c55e" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="31" cy="11" r="5" fill="#22d3ee" />
          <circle cx="69" cy="11" r="5" fill="#22d3ee" />
          {/* Metallic space suit */}
          <path d="M26 86 Q30 62 50 62 Q70 62 74 86 Z" fill="#4338ca" />
          <circle cx="50" cy="74" r="6" fill="#22d3ee" stroke="#cbd5e1" strokeWidth="2.5" />
          {/* Big alien head & cosmic eyes */}
          <ellipse cx="50" cy="44" rx="22" ry="24" fill="#4ade80" />
          <ellipse cx="40" cy="44" rx="6.5" ry="9" fill="#0f172a" transform="rotate(-14 40 44)" />
          <ellipse cx="60" cy="44" rx="6.5" ry="9" fill="#0f172a" transform="rotate(14 60 44)" />
          <circle cx="38" cy="40" r="2.2" fill="#e0f2fe" />
          <circle cx="58" cy="40" r="2.2" fill="#e0f2fe" />
          <path d="M46 57 Q50 59 54 57" stroke="#15803d" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        </svg>
      );
    case 'babita':
      return (
        <svg viewBox="0 0 100 100" className={className}>
          <circle cx="50" cy="50" r="46" fill="#fef9c3" />
          <ellipse cx="70" cy="36" rx="12" ry="15" fill="#1f1410" transform="rotate(24 70 36)" />
          <circle cx="60" cy="32" r="5" fill="#ef4444" />
          <path d="M25 86 Q28 62 50 62 Q72 62 75 86 Z" fill="#facc15" />
          <rect x="38" y="68" width="24" height="14" rx="4" fill="#eab308" />
          <circle cx="50" cy="44" r="21" fill="#1f1410" />
          <circle cx="50" cy="46" r="18" fill="#e3a878" />
          <path d="M31 41 Q50 20 69 41 Q52 34 31 41 Z" fill="#1f1410" />
          <circle cx="43" cy="46" r="3" fill="#0f172a" />
          <circle cx="57" cy="46" r="3" fill="#0f172a" />
          <path d="M44 54 Q50 59 56 54" stroke="#991b1b" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        </svg>
      );
    case 'gynu':
      return (
        <svg viewBox="0 0 100 100" className={className}>
          <circle cx="50" cy="50" r="46" fill="#ffedd5" />
          <path d="M25 86 Q28 62 50 62 Q72 62 75 86 Z" fill="#f97316" />
          <rect x="34" y="65" width="32" height="18" rx="4" fill="#0284c7" />
          <circle cx="50" cy="46" r="18.5" fill="#e3a878" />
          <circle cx="43" cy="47" r="3" fill="#0f172a" />
          <circle cx="57" cy="47" r="3" fill="#0f172a" />
          <path d="M44 55 Q50 59 56 55" stroke="#991b1b" strokeWidth="2.4" fill="none" strokeLinecap="round" />
          {/* Red cap + white brim */}
          <path d="M30 40 Q50 18 70 40 Z" fill="#ef4444" />
          <rect x="28" y="36" width="44" height="6" rx="3" fill="#f8fafc" />
          {/* Headphones */}
          <circle cx="30" cy="48" r="5" fill="#38bdf8" />
          <circle cx="70" cy="48" r="5" fill="#38bdf8" />
        </svg>
      );
    case 'princess':
    default:
      return (
        <svg viewBox="0 0 100 100" className={className}>
          <circle cx="50" cy="50" r="46" fill="#fce7f3" />
          <path d="M24 86 Q28 62 50 62 Q72 62 76 86 Z" fill="#f43f97" />
          <rect x="30" y="62" width="40" height="6" rx="3" fill="#facc15" />
          <circle cx="50" cy="48" r="22" fill="#2b1510" />
          <circle cx="50" cy="49" r="18" fill="#f2bf99" />
          <path d="M31 44 Q50 24 69 44 Q52 36 31 44 Z" fill="#2b1510" />
          <circle cx="43" cy="49" r="3" fill="#0f172a" />
          <circle cx="57" cy="49" r="3" fill="#0f172a" />
          <path d="M44 57 Q50 61 56 57" stroke="#be123c" strokeWidth="2.4" fill="none" strokeLinecap="round" />
          {/* Golden Royal Crown */}
          <polygon points="34,30 38,14 45,24 50,11 55,24 62,14 66,30" fill="#facc15" stroke="#b45309" strokeWidth="1.5" strokeLinejoin="round" />
          <circle cx="50" cy="24" r="3" fill="#38bdf8" />
        </svg>
      );
  }
};

/**
 * Bright sky-blue Character Selection Screen modeled directly on the user's
 * 2-column card layout with mint-glow selected state and bold green SELECT CTA.
 */
export const CharacterSelectModal: React.FC<CharacterSelectModalProps> = ({
  selectedCharacter,
  unlockedCharacters,
  radios,
  onSelect,
  onUnlock,
  onClose,
}) => {
  const [draft, setDraft] = useState<CharacterId>(selectedCharacter);
  const current = ALL_CHARACTERS.find((c) => c.id === draft) || ALL_CHARACTERS[0];
  const isUnlocked = (id: CharacterId) =>
    FREE_CHARACTERS.includes(id) || unlockedCharacters.includes(id);

  const draftUnlocked = isUnlocked(draft);
  const draftPrice = CHARACTER_RADIO_PRICES[draft] || 0;
  const canAffordDraft = radios >= draftPrice;

  const handleChoose = (id: CharacterId) => {
    sound.unlock();
    sound.playClick();
    setDraft(id);
  };

  const handlePrimaryAction = () => {
    sound.unlock();
    if (draftUnlocked) {
      sound.playPowerUp();
      onSelect(draft);
      onClose();
    } else if (canAffordDraft) {
      sound.playPowerUp();
      onUnlock(draft);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col justify-between overflow-hidden text-[#263b8c]"
      style={{
        background: 'linear-gradient(180deg, #b9e8ff 0%, #e9f8ff 100%)',
      }}
    >
      {/* Top Header with live Radio Balance */}
      <div className="relative flex flex-col items-center px-5 pt-safe pb-2 shrink-0">
        <button
          type="button"
          aria-label="Close character selection"
          onClick={onClose}
          className="absolute right-4 top-safe min-w-[44px] min-h-[44px] rounded-full bg-white/80 hover:bg-white border-2 border-[#9edfff] text-[#263b8c] flex items-center justify-center shadow cursor-pointer transition"
        >
          <X className="w-5 h-5" />
        </button>

        <h1 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-[#263b8c] mt-1">
          Choose Your Character
        </h1>
        <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#0284c7] mt-0.5">
          {current.name}
        </h2>

        <div className="mt-1.5 inline-flex items-center gap-1.5 text-sm font-extrabold text-rose-600 tabular-nums bg-white/85 px-3.5 py-1 rounded-full border-2 border-rose-200 shadow-sm">
          <Radio className="w-4 h-4 text-rose-500" />
          <span>{radios.toLocaleString()} Radios</span>
        </div>
      </div>

      {/* Scrollable 2-column grid of Free + Radio-purchasable character cards */}
      <div className="flex-1 overflow-y-auto px-5 py-3">
        <div className="max-w-md mx-auto grid grid-cols-2 gap-3.5 pb-4">
          {ALL_CHARACTERS.map((char) => {
            const isSelected = draft === char.id;
            const unlocked = isUnlocked(char.id);
            const price = CHARACTER_RADIO_PRICES[char.id] || 0;
            const isFree = FREE_CHARACTERS.includes(char.id);

            return (
              <button
                key={char.id}
                type="button"
                onClick={() => handleChoose(char.id)}
                className={`relative flex flex-col items-center justify-center rounded-[20px] px-2 py-3.5 transition-all cursor-pointer select-none ${
                  isSelected
                    ? unlocked
                      ? 'bg-[#d9fff0] border-[5px] border-[#00bfff] scale-[1.03] shadow-lg shadow-[#00bfff]/25'
                      : 'bg-amber-50 border-[5px] border-amber-400 scale-[1.03] shadow-lg shadow-amber-400/25'
                    : unlocked
                    ? 'bg-white border-4 border-[#9edfff] hover:border-[#38bdf8] shadow-sm'
                    : 'bg-slate-100/95 border-4 border-slate-300 hover:border-amber-300 shadow-sm'
                }`}
              >
                {unlocked && selectedCharacter === char.id ? (
                  <span className="absolute top-2 right-2 w-6 h-6 rounded-full bg-[#16c638] text-white flex items-center justify-center border-2 border-white shadow">
                    <Check className="w-3.5 h-3.5 stroke-[3.5]" />
                  </span>
                ) : !unlocked ? (
                  <span className="absolute top-2 right-2 w-6 h-6 rounded-full bg-slate-700 text-amber-300 flex items-center justify-center border-2 border-white shadow">
                    <Lock className="w-3.5 h-3.5" />
                  </span>
                ) : null}

                <div className={unlocked ? '' : 'opacity-80'}>
                  <CharacterAvatar id={char.id} className="w-20 h-20 sm:w-24 sm:h-24 mb-1" />
                </div>

                <div className="font-display text-base sm:text-lg font-extrabold text-[#263b8c] leading-tight">
                  {char.name}
                </div>

                {unlocked ? (
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-600 mt-1">
                    {isFree ? 'FREE' : 'OWNED'}
                  </div>
                ) : (
                  <div className="mt-1 inline-flex items-center gap-1 text-xs font-extrabold text-rose-600 tabular-nums">
                    <Radio className="w-3.5 h-3.5 text-rose-500" />
                    <span>{price.toLocaleString()}</span>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom Action Button: SELECT (if unlocked) or BUY with Radios (if locked) */}
      <div className="shrink-0 px-5 pt-2 pb-safe pb-6 text-center bg-gradient-to-t from-[#d6f3ff] via-[#e9f8ff]/95 to-transparent">
        {draftUnlocked ? (
          <button
            type="button"
            onClick={handlePrimaryAction}
            className="w-full max-w-xs mx-auto min-h-[54px] rounded-xl bg-[#16c638] hover:bg-[#14b032] active:scale-[0.97] border-[3px] border-white text-white font-display text-xl font-extrabold tracking-wide shadow-xl shadow-[#16c638]/35 transition cursor-pointer"
          >
            {selectedCharacter === draft ? 'SELECTED' : 'SELECT'}
          </button>
        ) : (
          <div className="flex flex-col items-center gap-1.5">
            <button
              type="button"
              disabled={!canAffordDraft}
              onClick={handlePrimaryAction}
              className={`w-full max-w-xs mx-auto min-h-[54px] rounded-xl border-[3px] border-white font-display text-lg font-extrabold tracking-wide inline-flex items-center justify-center gap-2 shadow-xl transition ${
                canAffordDraft
                  ? 'bg-amber-500 hover:bg-amber-400 active:scale-[0.97] text-slate-950 shadow-amber-500/35 cursor-pointer'
                  : 'bg-slate-400 text-white/95 shadow-none cursor-not-allowed'
              }`}
            >
              <Radio className="w-5 h-5" />
              <span>
                {canAffordDraft
                  ? `BUY • ${draftPrice.toLocaleString()}`
                  : `NEED ${draftPrice.toLocaleString()}`}
              </span>
            </button>
            {!canAffordDraft && (
              <p className="text-[11px] font-bold text-slate-600">
                Open Mystery Boxes to earn Radios
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
