import React from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Coins,
  Flame,
  Footprints,
  Magnet,
  Package,
  Pause,
  Shield,
  Star,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  HARD_MODE_SCORE,
  HudSnapshot,
  MAX_MYSTERY_BOXES_PER_RUN,
  PowerUpType,
} from '../game/types';

interface GameHudProps {
  hud: HudSnapshot;
  muted: boolean;
  showTouchButtons: boolean;
  onToggleMute: () => void;
  onPause: () => void;
  onAction: (action: 'left' | 'right' | 'jump' | 'slide') => void;
}

const POWERUP_META: Record<PowerUpType, { label: string; color: string; Icon: React.FC<{ className?: string }> }> = {
  magnet: { label: 'Magnet', color: '#ef4444', Icon: Magnet },
  jetpack: { label: 'Jetpack', color: '#f97316', Icon: Flame },
  sneakers: { label: 'Sneakers', color: '#22c55e', Icon: Footprints },
  multiplier: { label: '2X', color: '#eab308', Icon: Star },
  shield: { label: 'Shield', color: '#38bdf8', Icon: Shield },
};

export const GameHud: React.FC<GameHudProps> = ({
  hud,
  muted,
  showTouchButtons,
  onToggleMute,
  onPause,
  onAction,
}) => {
  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between">
      {/* Top compact HUD bar */}
      <div className="flex items-start justify-between gap-3 px-4 pt-safe">
        {/* Left: Pause & Mute buttons */}
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            aria-label="Pause game"
            onClick={onPause}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-[#080d18]/80 hover:bg-[#080d18]/95 border border-white/15 text-white transition active:scale-95 cursor-pointer"
          >
            <Pause className="w-5 h-5" />
          </button>
          <button
            type="button"
            aria-label={muted ? 'Unmute sound' : 'Mute sound'}
            onClick={onToggleMute}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-[#080d18]/80 hover:bg-[#080d18]/95 border border-white/15 text-white transition active:scale-95 cursor-pointer"
          >
            {muted ? <VolumeX className="w-5 h-5 text-slate-300" /> : <Volume2 className="w-5 h-5 text-amber-300" />}
          </button>
        </div>

        {/* Right: Clean Score & Coin figures */}
        <div className="text-right drop-shadow-[0_2px_6px_rgba(0,0,0,0.65)]">
          <div className="flex items-baseline justify-end gap-2">
            {hud.score >= HARD_MODE_SCORE && (
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-rose-400">
                HARD
              </span>
            )}
            {hud.multiplier > 1 && (
              <span className="text-sm font-extrabold text-yellow-300 tabular-nums">
                {hud.multiplier}×
              </span>
            )}
            <span className="font-display text-3xl sm:text-4xl font-extrabold text-white leading-none tabular-nums">
              {hud.score.toLocaleString()}
            </span>
          </div>
          <div className="mt-1 flex items-center justify-end gap-3 text-xs font-bold text-amber-300 tabular-nums">
            <span>{hud.distance}m</span>
            <span aria-hidden="true" className="text-white/40">·</span>
            <span className="inline-flex items-center gap-1">
              <Coins className="w-3.5 h-3.5" />
              Coins: {hud.coins}
            </span>
            {hud.mysteryBoxes > 0 && (
              <>
                <span aria-hidden="true" className="text-white/40">·</span>
                <span className="inline-flex items-center gap-1 text-sky-300">
                  <Package className="w-3.5 h-3.5" />
                  {hud.mysteryBoxes}/{MAX_MYSTERY_BOXES_PER_RUN}
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Active Power-Up bars (left side stack) */}
      {hud.activePowerUps.length > 0 && (
        <div className="px-4 mt-2 flex flex-col gap-2 w-40">
          {hud.activePowerUps.map((p) => {
            const meta = POWERUP_META[p.type];
            const pct = Math.max(0, Math.min(100, (p.remaining / p.duration) * 100));
            return (
              <div
                key={p.type}
                className="flex items-center gap-2 rounded-lg bg-[#080d18]/82 px-2 py-1.5 border border-white/15"
              >
                <meta.Icon className="w-3.5 h-3.5 shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between text-[10px] font-bold text-white leading-none mb-1">
                    <span>{meta.label}</span>
                    <span className="tabular-nums">{Math.ceil(p.remaining)}s</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-white/15 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-[width] duration-75"
                      style={{ width: `${pct}%`, backgroundColor: meta.color }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Bottom area: Police warning + optional thumb controls */}
      <div className="mt-auto px-4 pb-safe pb-3 flex flex-col gap-2">
        {hud.policeAlert > 0.65 && (
          <div className="mx-auto text-center text-xs font-extrabold tracking-wide text-red-100 drop-shadow-[0_2px_6px_rgba(0,0,0,0.85)]">
            Officer is right behind you — stay sharp!
          </div>
        )}

        {showTouchButtons && (
          <div className="pointer-events-auto flex items-center justify-between gap-4 max-w-md mx-auto w-full pb-1">
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Move left"
                onPointerDown={(e) => {
                  e.preventDefault();
                  onAction('left');
                }}
                className="w-14 h-14 rounded-2xl bg-[#080d18]/72 active:bg-amber-500/90 border border-white/25 text-white flex items-center justify-center transition active:scale-95 cursor-pointer"
              >
                <ArrowLeft className="w-6 h-6" />
              </button>
              <button
                type="button"
                aria-label="Move right"
                onPointerDown={(e) => {
                  e.preventDefault();
                  onAction('right');
                }}
                className="w-14 h-14 rounded-2xl bg-[#080d18]/72 active:bg-amber-500/90 border border-white/25 text-white flex items-center justify-center transition active:scale-95 cursor-pointer"
              >
                <ArrowRight className="w-6 h-6" />
              </button>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Slide"
                onPointerDown={(e) => {
                  e.preventDefault();
                  onAction('slide');
                }}
                className="w-14 h-14 rounded-2xl bg-[#080d18]/72 active:bg-amber-500/90 border border-white/25 text-white flex items-center justify-center transition active:scale-95 cursor-pointer"
              >
                <ArrowDown className="w-6 h-6" />
              </button>
              <button
                type="button"
                aria-label="Jump"
                onPointerDown={(e) => {
                  e.preventDefault();
                  onAction('jump');
                }}
                className="w-14 h-14 rounded-2xl bg-[#080d18]/72 active:bg-amber-500/90 border border-white/25 text-white flex items-center justify-center transition active:scale-95 cursor-pointer"
              >
                <ArrowUp className="w-6 h-6" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
