import React from 'react';
import { ChevronRight, Gamepad2, Loader2, Sparkles, Volume2, VolumeX, X } from 'lucide-react';
import { CharacterId } from '../game/types';
import { ALL_CHARACTERS, CharacterAvatar } from './CharacterSelectModal';

interface SettingsModalProps {
  selectedCharacter: CharacterId;
  muted: boolean;
  showTouchButtons: boolean;
  showLoadingScreen: boolean;
  onOpenCharacterSelect: () => void;
  onToggleMute: () => void;
  onToggleTouchButtons: () => void;
  onToggleLoadingScreen: () => void;
  onOpenLoadingScreen: () => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  selectedCharacter,
  muted,
  showTouchButtons,
  showLoadingScreen,
  onOpenCharacterSelect,
  onToggleMute,
  onToggleTouchButtons,
  onToggleLoadingScreen,
  onOpenLoadingScreen,
  onClose,
}) => {
  const currentChar = ALL_CHARACTERS.find((c) => c.id === selectedCharacter) || ALL_CHARACTERS[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#080d18]/80 p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-[#0f1c2e] border border-white/15 text-white shadow-2xl overflow-hidden animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-5 border-b border-white/10">
          <div>
            <h2 className="font-display text-xl font-extrabold tracking-tight">Settings</h2>
            <p className="text-xs text-slate-300 mt-0.5">Runner, audio, and display options</p>
          </div>
          <button
            type="button"
            aria-label="Close settings"
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 py-5 space-y-5">
          {/* Quick link to the dedicated sky-blue Character Select screen */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2.5">
              Active Runner
            </h3>
            <button
              type="button"
              onClick={onOpenCharacterSelect}
              className="w-full min-h-[68px] px-4 py-2.5 rounded-2xl bg-sky-500/12 hover:bg-sky-500/20 border border-sky-400/35 flex items-center gap-3.5 text-left transition cursor-pointer"
            >
              <CharacterAvatar id={currentChar.id} className="w-12 h-12 shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="text-sm font-extrabold text-white">{currentChar.name}</div>
                <div className="text-xs text-sky-200/90">Tap to choose from 8 characters</div>
              </div>
              <ChevronRight className="w-5 h-5 text-sky-300 shrink-0" />
            </button>
          </div>

          {/* Preferences */}
          <div className="pt-2 border-t border-white/10 space-y-2">
            <button
              type="button"
              onClick={onToggleMute}
              className="w-full min-h-[48px] px-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-between text-sm font-semibold text-white transition cursor-pointer"
            >
              <span className="inline-flex items-center gap-2.5">
                {muted ? <VolumeX className="w-4 h-4 text-slate-400" /> : <Volume2 className="w-4 h-4 text-amber-300" />}
                <span>Sound &amp; Music</span>
              </span>
              <span className={`text-xs font-bold ${muted ? 'text-slate-400' : 'text-amber-300'}`}>
                {muted ? 'Off' : 'On'}
              </span>
            </button>

            <button
              type="button"
              onClick={onToggleTouchButtons}
              className="w-full min-h-[48px] px-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-between text-sm font-semibold text-white transition cursor-pointer"
            >
              <span className="inline-flex items-center gap-2.5">
                <Gamepad2 className="w-4 h-4 text-sky-300" />
                <span>On-Screen Arrow Buttons</span>
              </span>
              <span className={`text-xs font-bold ${showTouchButtons ? 'text-sky-300' : 'text-slate-400'}`}>
                {showTouchButtons ? 'On' : 'Swipe Only'}
              </span>
            </button>

            <button
              type="button"
              onClick={onToggleLoadingScreen}
              className="w-full min-h-[48px] px-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-between text-sm font-semibold text-white transition cursor-pointer"
            >
              <span className="inline-flex items-center gap-2.5">
                <Loader2 className="w-4 h-4 text-cyan-300" />
                <span>Loading Screen</span>
              </span>
              <span className={`text-xs font-bold ${showLoadingScreen ? 'text-cyan-300' : 'text-slate-400'}`}>
                {showLoadingScreen ? 'On' : 'Off'}
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenLoadingScreen}
              className="w-full min-h-[44px] px-4 rounded-xl bg-cyan-500/12 hover:bg-cyan-500/20 border border-cyan-400/30 flex items-center justify-center gap-2 text-xs font-bold text-cyan-200 transition cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Preview Loading Screen</span>
            </button>
          </div>
        </div>

        <div className="p-4 border-t border-white/10 pb-safe">
          <button
            type="button"
            onClick={onClose}
            className="w-full min-h-[48px] rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm transition cursor-pointer"
          >
            Done
          </button>
          <div className="mt-2.5 flex justify-end">
            <span className="text-[11px] font-medium tracking-wide text-slate-400/90">
              made by Nihal Bajpai
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
