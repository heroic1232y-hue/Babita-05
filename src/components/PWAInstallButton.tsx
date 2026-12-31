import React, { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from './usePWAInstall';

export const PWAInstallButton: React.FC<{ className?: string }> = ({ className = '' }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) return null;

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={`inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-slate-800/90 hover:bg-slate-700/90 border border-white/15 text-sm font-semibold text-white transition active:scale-[0.97] whitespace-nowrap shrink-0 cursor-pointer ${className}`}
      >
        <Download className="w-4 h-4 text-amber-400" />
        <span>Install App</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-[#101e31] border border-white/15 p-6 text-white shadow-2xl animate-pop-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center text-amber-400">
                  <Smartphone className="w-5 h-5" />
                </div>
                <h3 className="font-display text-lg font-bold leading-tight">
                  Install on Your Phone
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setShowGuide(false)}
                className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {isIOS ? (
              <ol className="mt-4 space-y-2.5 text-sm text-slate-200 leading-relaxed">
                <li>1. Tap the <strong className="text-white">Share</strong> button in Safari.</li>
                <li>2. Scroll down and tap <strong className="text-white">Add to Home Screen</strong>.</li>
                <li>3. Open <strong className="text-amber-300">BabitaGynu</strong> fullscreen like a native game!</li>
              </ol>
            ) : (
              <ol className="mt-4 space-y-2.5 text-sm text-slate-200 leading-relaxed">
                <li>1. Open this game in <strong className="text-white">Chrome</strong> on Android.</li>
                <li>2. Tap the menu (<strong className="text-white">⋮</strong>) in the top right.</li>
                <li>3. Tap <strong className="text-amber-300">Install app</strong> or <strong className="text-amber-300">Add to Home screen</strong>.</li>
                <li className="text-xs text-slate-400 pt-1">
                  It plays offline and launches fullscreen directly from your home screen.
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 w-full min-h-[44px] rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm transition cursor-pointer"
            >
              Got It
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;
  return (
    <div className="fixed bottom-4 left-4 z-50 rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-semibold text-slate-950 shadow-lg">
      Offline mode — playable from device cache
    </div>
  );
};
