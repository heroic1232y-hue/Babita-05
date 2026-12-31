import React from 'react';
import { Coins, Magnet, Flame, Footprints, Star, Shield, X } from 'lucide-react';
import {
  UPGRADE_CONFIGS,
  UpgradeKey,
  getUpgradeCost,
  getUpgradeDuration,
} from '../game/types';

interface ShopModalProps {
  totalCoins: number;
  upgrades: Record<UpgradeKey, number>;
  onBuy: (key: UpgradeKey) => void;
  onClose: () => void;
}

const ICONS: Record<UpgradeKey, React.FC<{ className?: string }>> = {
  magnet: Magnet,
  jetpack: Flame,
  sneakers: Footprints,
  multiplier: Star,
  shield: Shield,
};

export const ShopModal: React.FC<ShopModalProps> = ({
  totalCoins,
  upgrades,
  onBuy,
  onClose,
}) => {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg max-h-[88vh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-[#0f1c2e] border border-white/15 text-white shadow-2xl overflow-hidden animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-5 border-b border-white/10">
          <div>
            <h2 className="font-display text-xl font-extrabold tracking-tight">
              Power-Up Upgrades
            </h2>
            <p className="text-xs text-slate-300 mt-0.5 tabular-nums flex items-center gap-1.5">
              <Coins className="w-3.5 h-3.5 text-amber-400" />
              <span>{totalCoins.toLocaleString()} coins available</span>
            </p>
          </div>
          <button
            type="button"
            aria-label="Close upgrades"
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-white/10 px-6">
          {UPGRADE_CONFIGS.map((cfg) => {
            const level = upgrades[cfg.key] || 0;
            const maxed = level >= cfg.maxLevel;
            const cost = getUpgradeCost(cfg.key, level);
            const canAfford = totalCoins >= cost && !maxed;
            const dur = getUpgradeDuration(cfg.key, level);
            const nextDur = getUpgradeDuration(cfg.key, Math.min(cfg.maxLevel, level + 1));
            const Icon = ICONS[cfg.key];

            return (
              <div key={cfg.key} className="py-4 flex items-center gap-4">
                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
                  style={{ backgroundColor: `${cfg.accent}24`, color: cfg.accent }}
                >
                  <Icon className="w-5 h-5" />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-sm font-bold text-white truncate">{cfg.label}</h3>
                    <span className="text-xs text-slate-300 tabular-nums whitespace-nowrap">
                      {dur}{cfg.unit}
                      {!maxed ? ` → ${nextDur}${cfg.unit}` : ' max'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5 line-clamp-1">{cfg.description}</p>
                  <div className="mt-2 flex items-center gap-1">
                    {Array.from({ length: cfg.maxLevel }).map((_, idx) => (
                      <span
                        key={idx}
                        className="h-1.5 flex-1 rounded-full transition-colors"
                        style={{
                          backgroundColor: idx < level ? cfg.accent : 'rgba(255,255,255,0.12)',
                        }}
                      />
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  disabled={!canAfford}
                  onClick={() => onBuy(cfg.key)}
                  className={`min-w-[88px] min-h-[44px] px-3 rounded-xl text-xs font-bold tabular-nums transition whitespace-nowrap shrink-0 cursor-pointer ${
                    maxed
                      ? 'bg-white/10 text-slate-400 cursor-default'
                      : canAfford
                      ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 active:scale-[0.97]'
                      : 'bg-white/10 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  {maxed ? 'MAXED' : `${cost} coins`}
                </button>
              </div>
            );
          })}
        </div>

        <div className="p-4 border-t border-white/10 pb-safe">
          <button
            type="button"
            onClick={onClose}
            className="w-full min-h-[48px] rounded-xl bg-white/10 hover:bg-white/15 text-sm font-bold text-white transition cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
