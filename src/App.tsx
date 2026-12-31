import { useEffect, useRef, useState } from 'react';
import {
  Coins,
  Crown,
  Play,
  Radio,
  RotateCcw,
  Settings,
  ShoppingBag,
  Sparkles,
  Trophy,
  BookOpen,
  Home,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { SubwayRunner3DEngine } from './game3d/engine3d';
import { loadSaveData, persistSaveData } from './game/storage';
import { sound } from './game/audio';
import { GAME_ICON_IMAGE } from './game/story';
import {
  AppPhase,
  CHARACTER_RADIO_PRICES,
  CharacterId,
  FREE_CHARACTERS,
  HudSnapshot,
  SaveData,
  UpgradeKey,
  getUpgradeCost,
  UPGRADE_CONFIGS,
} from './game/types';
import { StoryIntro } from './components/StoryIntro';
import { GameHud } from './components/GameHud';
import { ShopModal } from './components/ShopModal';
import { SettingsModal } from './components/SettingsModal';
import { MysteryBoxModal } from './components/MysteryBoxModal';
import { LoadingScreen } from './components/LoadingScreen';
import { CharacterAvatar, CharacterSelectModal } from './components/CharacterSelectModal';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallButton';

const INITIAL_HUD: HudSnapshot = {
  score: 0,
  distance: 0,
  coins: 0,
  mysteryBoxes: 0,
  multiplier: 1,
  speedKmh: 45,
  combo: 0,
  policeAlert: 0,
  hasShield: false,
  activePowerUps: [],
  gameOverReason: null,
  newBest: false,
  biomeName: 'Sunny Junction',
};

const CHARACTER_LABELS: Record<CharacterId, string> = {
  babita: 'Babita',
  gynu: 'Gynu',
  princess: 'Princess',
  kim: 'Kim',
  snowman: 'Snowman',
  beanie_girl: 'Beanie Girl',
  ninja: 'Ninja',
  alien: 'Alien',
};

export default function App() {
  const [save, setSave] = useState<SaveData>(() => loadSaveData());
  const [phase, setPhase] = useState<AppPhase>(() => {
    const loaded = loadSaveData();
    return loaded.showLoadingScreen ? 'LOADING' : loaded.hasSeenIntro ? 'HOME' : 'INTRO';
  });
  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [shopOpen, setShopOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [charSelectOpen, setCharSelectOpen] = useState(false);
  const [pendingBoxes, setPendingBoxes] = useState(0);
  const [openedBoxIndex, setOpenedBoxIndex] = useState(0);
  const [caughtStage, setCaughtStage] = useState<'fall' | 'catch' | 'scold' | null>(null);
  const [bonusClaimed, setBonusClaimed] = useState(false);
  const [iconError, setIconError] = useState(false);

  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<SubwayRunner3DEngine | null>(null);
  const saveRef = useRef<SaveData>(save);

  useEffect(() => {
    saveRef.current = save;
    sound.setMuted(save.muted);
    persistSaveData(save);
    if (engineRef.current) {
      engineRef.current.setConfig({
        character: save.selectedCharacter,
        upgrades: save.upgrades,
        highScore: save.highScore,
      });
    }
  }, [save]);

  // Mount 3D WebGL engine once
  useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;

    const engine = new SubwayRunner3DEngine(mount, {
      onHudUpdate: (snapshot) => {
        setHud(snapshot);
      },
      onCoinCollected: (amount) => {
        setSave((prev) => ({
          ...prev,
          totalCoins: prev.totalCoins + amount,
        }));
      },
      onCaughtSequence: (stage) => {
        setCaughtStage(stage);
        setPhase('CAUGHT');
      },
      onGameOver: (snapshot) => {
        setHud(snapshot);
        setCaughtStage(null);
        setBonusClaimed(false);
        setPhase('GAME_OVER');
        if (snapshot.mysteryBoxes > 0) {
          setPendingBoxes(snapshot.mysteryBoxes);
          setOpenedBoxIndex(0);
        } else {
          setPendingBoxes(0);
          setOpenedBoxIndex(0);
        }
        setSave((prev) => ({
          ...prev,
          highScore: Math.max(prev.highScore, snapshot.score),
          bestDistance: Math.max(prev.bestDistance, snapshot.distance),
        }));
      },
    });

    engine.setConfig({
      character: saveRef.current.selectedCharacter,
      upgrades: saveRef.current.upgrades,
      highScore: saveRef.current.highScore,
    });
    engine.enterDemoMode();
    engine.startLoop();
    engineRef.current = engine;

    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  // Global keyboard shortcuts for Pause / Resume
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
        if (shopOpen || settingsOpen || charSelectOpen) {
          setShopOpen(false);
          setSettingsOpen(false);
          setCharSelectOpen(false);
          return;
        }
        if (phase === 'PLAYING') {
          engineRef.current?.pauseGame();
          setPhase('PAUSED');
        } else if (phase === 'PAUSED') {
          engineRef.current?.resumeGame();
          setPhase('PLAYING');
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, shopOpen, settingsOpen, charSelectOpen]);

  // Pause safely when switching tabs or minimizing the phone app
  useEffect(() => {
    const onVis = () => {
      if (document.hidden && phase === 'PLAYING') {
        engineRef.current?.pauseGame();
        setPhase('PAUSED');
      }
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, [phase]);

  const startRun = () => {
    sound.unlock();
    sound.playClick();
    setShopOpen(false);
    setPendingBoxes(0);
    setOpenedBoxIndex(0);
    setCaughtStage(null);
    setBonusClaimed(false);
    setSave((prev) => ({ ...prev, hasSeenIntro: true }));
    setPhase('PLAYING');
    engineRef.current?.startGame();
  };

  const handleIntroComplete = () => {
    startRun();
  };

  const handlePause = () => {
    sound.playClick();
    engineRef.current?.pauseGame();
    setPhase('PAUSED');
  };

  const handleResume = () => {
    sound.playClick();
    engineRef.current?.resumeGame();
    setPhase('PLAYING');
  };

  const handleGoHome = () => {
    sound.playClick();
    setPendingBoxes(0);
    setOpenedBoxIndex(0);
    engineRef.current?.enterDemoMode();
    setPhase('HOME');
  };

  const handleReplayStory = () => {
    sound.playClick();
    engineRef.current?.enterDemoMode();
    setPhase('INTRO');
  };

  const handleToggleMute = () => {
    setSave((prev) => {
      const next = !prev.muted;
      sound.setMuted(next);
      if (!next && phase === 'PLAYING') {
        sound.unlock();
        sound.startMusic();
      }
      return { ...prev, muted: next };
    });
  };

  const handleSelectCharacter = (id: CharacterId) => {
    sound.unlock();
    sound.playClick();
    setSave((prev) => {
      const unlocked = FREE_CHARACTERS.includes(id) || prev.unlockedCharacters.includes(id);
      if (!unlocked) return prev;
      return { ...prev, selectedCharacter: id };
    });
  };

  const handleUnlockCharacter = (id: CharacterId) => {
    const cost = CHARACTER_RADIO_PRICES[id] || 0;
    setSave((prev) => {
      if (FREE_CHARACTERS.includes(id) || prev.unlockedCharacters.includes(id)) {
        return { ...prev, selectedCharacter: id };
      }
      if (prev.radios < cost) return prev;
      sound.unlock();
      sound.playPowerUp();
      return {
        ...prev,
        radios: prev.radios - cost,
        unlockedCharacters: [...prev.unlockedCharacters, id],
        selectedCharacter: id,
      };
    });
  };

  const handleToggleTouchButtons = () => {
    sound.unlock();
    sound.playClick();
    setSave((prev) => ({ ...prev, showTouchButtons: !prev.showTouchButtons }));
  };

  const handleToggleLoadingScreen = () => {
    sound.unlock();
    sound.playClick();
    setSave((prev) => ({ ...prev, showLoadingScreen: !prev.showLoadingScreen }));
  };

  const handleOpenLoadingScreen = () => {
    sound.unlock();
    sound.playClick();
    setSettingsOpen(false);
    engineRef.current?.enterDemoMode();
    setPhase('LOADING');
  };

  const handleLoadingComplete = () => {
    setPhase(saveRef.current.hasSeenIntro ? 'HOME' : 'INTRO');
  };

  const handleBuyUpgrade = (key: UpgradeKey) => {
    const cfg = UPGRADE_CONFIGS.find((c) => c.key === key);
    if (!cfg) return;
    setSave((prev) => {
      const level = prev.upgrades[key] || 0;
      if (level >= cfg.maxLevel) return prev;
      const cost = getUpgradeCost(key, level);
      if (prev.totalCoins < cost) return prev;
      sound.unlock();
      sound.playPowerUp();
      return {
        ...prev,
        totalCoins: prev.totalCoins - cost,
        upgrades: {
          ...prev.upgrades,
          [key]: level + 1,
        },
      };
    });
  };

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#080d18]">
      {/* Dedicated WebGL 3D mount container (never recreated by HUD updates) */}
      <div ref={canvasMountRef} className="absolute inset-0 w-full h-full" />

      {/* 0. HD Splash / Loading Screen */}
      {phase === 'LOADING' && <LoadingScreen onComplete={handleLoadingComplete} />}

      {/* 1. Interactive Story Cutscene Intro */}
      {phase === 'INTRO' && <StoryIntro onComplete={handleIntroComplete} />}

      {/* 2. Home / Character Select Overlay */}
      {phase === 'HOME' && (
        <div className="fixed inset-0 z-30 flex flex-col justify-between bg-gradient-to-b from-[#080d18]/75 via-[#080d18]/25 to-[#080d18]/90 px-4 sm:px-8 pt-safe pb-safe pb-6">
          {/* Top compact header */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 text-sm font-bold text-white tabular-nums">
              <span className="inline-flex items-center gap-1.5 text-amber-300">
                <Trophy className="w-4 h-4" />
                {save.highScore.toLocaleString()}
              </span>
              <span aria-hidden="true" className="text-white/30">·</span>
              <span className="inline-flex items-center gap-1.5 text-yellow-300">
                <Coins className="w-4 h-4" />
                {save.totalCoins.toLocaleString()}
              </span>
              <span aria-hidden="true" className="text-white/30">·</span>
              <span className="inline-flex items-center gap-1 text-red-300">
                <Radio className="w-4 h-4" />
                {save.radios.toLocaleString()}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <PWAInstallButton />
              <button
                type="button"
                aria-label={save.muted ? 'Unmute audio' : 'Mute audio'}
                onClick={handleToggleMute}
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-slate-800/90 hover:bg-slate-700/90 border border-white/15 text-white transition cursor-pointer"
              >
                {save.muted ? <VolumeX className="w-5 h-5 text-slate-300" /> : <Volume2 className="w-5 h-5 text-amber-300" />}
              </button>
            </div>
          </div>

          {/* Center-top title lockup */}
          <div className="flex flex-col items-center text-center my-auto pt-4">
            {!iconError && (
              <img
                src={GAME_ICON_IMAGE}
                alt="Babita & Gynu: Subway Run logo"
                referrerPolicy="no-referrer"
                onError={() => setIconError(true)}
                className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl shadow-2xl border-3 border-amber-300 mb-4 animate-coin-bob object-cover"
              />
            )}
            <h1 className="font-display text-4xl sm:text-6xl font-extrabold tracking-tight text-white drop-shadow-[0_4px_18px_rgba(0,0,0,0.65)] [text-wrap:balance]">
              Babita &amp; Gynu
            </h1>
            <p className="mt-1 text-sm sm:text-base font-bold uppercase tracking-[0.26em] text-amber-400 drop-shadow inline-flex items-center gap-1.5">
              {save.selectedCharacter === 'princess' && <Crown className="w-4 h-4 text-amber-300" />}
              <span>Subway Run</span>
            </p>
          </div>

          {/* Bottom thumb-friendly launch panel */}
          <div className="w-full max-w-md mx-auto flex flex-col gap-3">
            <div className="text-center text-xs font-semibold text-slate-200/90 tracking-wide">
              Runner: <span className="text-amber-300 font-bold">{CHARACTER_LABELS[save.selectedCharacter]}</span>
            </div>

            {/* Primary CTA */}
            <button
              type="button"
              onClick={startRun}
              className="w-full min-h-[56px] rounded-2xl bg-amber-500 hover:bg-amber-400 active:scale-[0.98] text-slate-950 font-display text-lg font-extrabold tracking-wide inline-flex items-center justify-center gap-2.5 shadow-xl shadow-amber-500/30 transition cursor-pointer"
            >
              <Play className="w-5 h-5 fill-slate-950" />
              <span>PLAY</span>
            </button>

            {/* Secondary action row with separate Characters button */}
            <div className="grid grid-cols-4 gap-2">
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setCharSelectOpen(true);
                }}
                className="min-h-[46px] rounded-xl bg-sky-500/25 hover:bg-sky-500/35 border border-sky-300/40 text-[11px] font-bold text-white inline-flex flex-col items-center justify-center gap-0.5 transition cursor-pointer"
              >
                <Users className="w-4 h-4 text-sky-300" />
                <span>Characters</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setShopOpen(true);
                }}
                className="min-h-[46px] rounded-xl bg-[#0f1c2e]/88 hover:bg-[#162740]/95 border border-white/15 text-[11px] font-semibold text-white inline-flex flex-col items-center justify-center gap-0.5 transition cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4 text-amber-300" />
                <span>Upgrades</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setSettingsOpen(true);
                }}
                className="min-h-[46px] rounded-xl bg-[#0f1c2e]/88 hover:bg-[#162740]/95 border border-white/15 text-[11px] font-semibold text-white inline-flex flex-col items-center justify-center gap-0.5 transition cursor-pointer"
              >
                <Settings className="w-4 h-4 text-amber-300" />
                <span>Settings</span>
              </button>
              <button
                type="button"
                onClick={handleReplayStory}
                className="min-h-[46px] rounded-xl bg-[#0f1c2e]/88 hover:bg-[#162740]/95 border border-white/15 text-[11px] font-semibold text-white inline-flex flex-col items-center justify-center gap-0.5 transition cursor-pointer"
              >
                <BookOpen className="w-4 h-4 text-sky-300" />
                <span>Story</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. Active Play HUD */}
      {phase === 'PLAYING' && (
        <GameHud
          hud={hud}
          muted={save.muted}
          showTouchButtons={save.showTouchButtons}
          onToggleMute={handleToggleMute}
          onPause={handlePause}
          onAction={(a) => engineRef.current?.triggerAction(a)}
        />
      )}

      {/* 4. Pause Overlay */}
      {phase === 'PAUSED' && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#080d18]/82 p-4">
          <div className="w-full max-w-xs rounded-3xl bg-[#101e31] border border-white/15 p-6 text-center text-white shadow-2xl animate-pop-in">
            <h2 className="font-display text-2xl font-extrabold">Paused</h2>
            <p className="mt-1 text-xs text-slate-300 tabular-nums">
              {hud.score.toLocaleString()} pts · {hud.distance}m · {hud.coins} coins
            </p>

            <div className="mt-5 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={handleResume}
                className="w-full min-h-[48px] rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm inline-flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <Play className="w-4 h-4 fill-slate-950" />
                Resume
              </button>
              <button
                type="button"
                onClick={startRun}
                className="w-full min-h-[46px] rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Restart
              </button>
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setSettingsOpen(true);
                }}
                className="w-full min-h-[46px] rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <Settings className="w-4 h-4 text-amber-300" />
                Settings
              </button>
              <button
                type="button"
                onClick={handleGoHome}
                className="w-full min-h-[46px] rounded-xl bg-white/5 hover:bg-white/10 text-slate-200 font-semibold text-sm inline-flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <Home className="w-4 h-4" />
                Home
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4b. Dramatic 3D PoliceCatch Cutscene Caption Overlay */}
      {phase === 'CAUGHT' && caughtStage && (
        <div className="pointer-events-none fixed inset-x-0 bottom-14 z-40 flex justify-center px-4">
          <div className="rounded-2xl bg-[#080d18]/88 border border-amber-400/50 px-5 py-3 text-center shadow-2xl animate-pop-in">
            <div className="font-display text-xl sm:text-2xl font-extrabold text-amber-300 tracking-wide">
              {caughtStage === 'fall'
                ? 'OOPS! Gir Gaye!'
                : caughtStage === 'catch'
                ? 'Police Pakad Rahi Hai!'
                : 'Pakde Gaye! Tracks Par Mat Bhaago!'}
            </div>
          </div>
        </div>
      )}

      {/* 5. Game Over Rewards Summary (GameOverRewards) */}
      {phase === 'GAME_OVER' && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#080d18]/86 p-4">
          <div className="w-full max-w-sm rounded-3xl bg-[#101e31] border border-white/15 p-6 text-center text-white shadow-2xl animate-pop-in">
            <div className="flex justify-center mb-2">
              <div className="rounded-full p-1 bg-gradient-to-br from-amber-300 via-yellow-400 to-orange-500 shadow-lg shadow-amber-500/30">
                <CharacterAvatar id={save.selectedCharacter} className="w-20 h-20 rounded-full" />
              </div>
            </div>
            {hud.newBest && (
              <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-amber-300 tracking-wide mb-1">
                <Sparkles className="w-4 h-4" />
                <span>New High Score!</span>
              </div>
            )}
            <h2 className="font-display text-3xl font-extrabold tracking-tight">Caught!</h2>
            <p className="mt-1 text-sm text-slate-300">
              {hud.gameOverReason || 'The chase ended — jump back in!'}
            </p>

            <div className="mt-4 grid grid-cols-3 gap-2 py-3.5 border-y border-white/10 tabular-nums">
              <div>
                <div className="text-[11px] font-medium text-slate-400">Score</div>
                <div className="font-display text-xl font-extrabold text-white mt-0.5">
                  {hud.score.toLocaleString()}
                </div>
              </div>
              <div>
                <div className="text-[11px] font-medium text-slate-400">Distance</div>
                <div className="font-display text-xl font-extrabold text-sky-300 mt-0.5">
                  {hud.distance.toLocaleString()} m
                </div>
              </div>
              <div>
                <div className="text-[11px] font-medium text-slate-400">Coins</div>
                <div className="font-display text-xl font-extrabold text-amber-300 mt-0.5">
                  +{(hud.coins + (bonusClaimed ? 500 : 0)).toLocaleString()}
                </div>
              </div>
            </div>

            <div className="mt-3 text-xs text-slate-400 tabular-nums">
              Best: {Math.max(save.highScore, hud.score).toLocaleString()} · Bank: {save.totalCoins.toLocaleString()} coins
              {hud.mysteryBoxes > 0 && (
                <span className="block mt-1 font-semibold text-red-300">
                  +{hud.mysteryBoxes} {hud.mysteryBoxes === 1 ? 'Retro Radio' : 'Retro Radios'} unlocked
                </span>
              )}
            </div>

            {/* +500 Bonus Coins Reward Button (GiveBonusCoins) */}
            <button
              type="button"
              disabled={bonusClaimed}
              onClick={() => {
                if (bonusClaimed) return;
                sound.unlock();
                sound.playPowerUp();
                setBonusClaimed(true);
                setSave((prev) => ({ ...prev, totalCoins: prev.totalCoins + 500 }));
              }}
              className={`mt-4 w-full min-h-[46px] rounded-2xl font-display text-sm font-extrabold inline-flex items-center justify-center gap-2 transition ${
                bonusClaimed
                  ? 'bg-emerald-900/60 border border-emerald-400/30 text-emerald-200 cursor-default'
                  : 'bg-emerald-500 hover:bg-emerald-400 active:scale-[0.98] text-slate-950 shadow-lg shadow-emerald-500/25 cursor-pointer'
              }`}
            >
              <Coins className="w-4 h-4" />
              {bonusClaimed ? 'Bonus Claimed: +500 Coins!' : 'Claim +500 Bonus Coins'}
            </button>

            <div className="mt-5 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={startRun}
                className="w-full min-h-[52px] rounded-2xl bg-amber-500 hover:bg-amber-400 active:scale-[0.98] text-slate-950 font-display text-base font-extrabold inline-flex items-center justify-center gap-2 shadow-lg shadow-amber-500/25 transition cursor-pointer"
              >
                <RotateCcw className="w-5 h-5" />
                Play Again
              </button>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setShopOpen(true);
                  }}
                  className="min-h-[46px] rounded-xl bg-white/10 hover:bg-white/15 text-sm font-semibold text-white inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4 text-amber-300" />
                  Upgrades
                </button>
                <button
                  type="button"
                  onClick={handleGoHome}
                  className="min-h-[46px] rounded-xl bg-white/10 hover:bg-white/15 text-sm font-semibold text-white inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
                >
                  <Home className="w-4 h-4" />
                  Home
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Upgrades Shop Drawer / Modal */}
      {shopOpen && (
        <ShopModal
          totalCoins={save.totalCoins}
          upgrades={save.upgrades}
          onBuy={handleBuyUpgrade}
          onClose={() => setShopOpen(false)}
        />
      )}

      {/* Dedicated Sky-Blue Character Selection Screen */}
      {charSelectOpen && (
        <CharacterSelectModal
          selectedCharacter={save.selectedCharacter}
          unlockedCharacters={save.unlockedCharacters}
          radios={save.radios}
          onSelect={handleSelectCharacter}
          onUnlock={handleUnlockCharacter}
          onClose={() => setCharSelectOpen(false)}
        />
      )}

      {/* Settings Modal (Sound, Loading Screen, Controls & Quick Link to Characters) */}
      {settingsOpen && (
        <SettingsModal
          selectedCharacter={save.selectedCharacter}
          muted={save.muted}
          showTouchButtons={save.showTouchButtons}
          showLoadingScreen={save.showLoadingScreen}
          onOpenCharacterSelect={() => {
            setSettingsOpen(false);
            setCharSelectOpen(true);
          }}
          onToggleMute={handleToggleMute}
          onToggleTouchButtons={handleToggleTouchButtons}
          onToggleLoadingScreen={handleToggleLoadingScreen}
          onOpenLoadingScreen={handleOpenLoadingScreen}
          onClose={() => setSettingsOpen(false)}
        />
      )}

      {/* Post-Run Mystery Box Reveal Modal (Tap to Open -> Retro Radio!) */}
      {phase === 'GAME_OVER' && pendingBoxes > 0 && (
        <MysteryBoxModal
          key={openedBoxIndex}
          totalBoxesToOpen={pendingBoxes}
          currentIndex={openedBoxIndex}
          totalRadios={save.radios}
          onRadioEarned={() => {
            setSave((prev) => ({ ...prev, radios: prev.radios + 1 }));
          }}
          onDone={() => {
            if (openedBoxIndex + 1 < pendingBoxes) {
              setOpenedBoxIndex((i) => i + 1);
            } else {
              setPendingBoxes(0);
              setOpenedBoxIndex(0);
            }
          }}
        />
      )}

      {/* Offline Status Toast */}
      <OfflineIndicator />
    </div>
  );
}
