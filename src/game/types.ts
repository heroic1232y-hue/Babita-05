export type AppPhase = 'LOADING' | 'INTRO' | 'HOME' | 'PLAYING' | 'PAUSED' | 'CAUGHT' | 'GAME_OVER';

export type CharacterId =
  | 'babita'
  | 'gynu'
  | 'princess'
  | 'kim'
  | 'snowman'
  | 'beanie_girl'
  | 'ninja'
  | 'alien';

export type PowerUpType = 'magnet' | 'jetpack' | 'sneakers' | 'multiplier' | 'shield';

export type UpgradeKey = 'magnet' | 'jetpack' | 'sneakers' | 'multiplier' | 'shield';

export type ObstacleKind =
  | 'train'
  | 'train_moving'
  | 'train_ramp'
  | 'barrier_low'
  | 'barrier_high'
  | 'barrier_full';

export type TrainStyle = 'blue' | 'yellow' | 'crimson' | 'metro';

export interface SaveData {
  highScore: number;
  bestDistance: number;
  totalCoins: number;
  radios: number;
  unlockedCharacters: CharacterId[];
  selectedCharacter: CharacterId;
  muted: boolean;
  showTouchButtons: boolean;
  showLoadingScreen: boolean;
  hasSeenIntro: boolean;
  upgrades: Record<UpgradeKey, number>;
}

export interface ActivePowerUpHUD {
  type: PowerUpType;
  remaining: number;
  duration: number;
}

export interface HudSnapshot {
  score: number;
  distance: number;
  coins: number;
  mysteryBoxes: number;
  multiplier: number;
  speedKmh: number;
  combo: number;
  policeAlert: number; // 0 (far) to 1 (right behind you)
  hasShield: boolean;
  activePowerUps: ActivePowerUpHUD[];
  gameOverReason: string | null;
  newBest: boolean;
  biomeName: string;
}

export const MAX_MYSTERY_BOXES_PER_RUN = 3;
export const HARD_MODE_SCORE = 100000;

export const FREE_CHARACTERS: CharacterId[] = ['babita', 'gynu'];

export const CHARACTER_RADIO_PRICES: Record<CharacterId, number> = {
  babita: 0,
  gynu: 0,
  kim: 100000,
  beanie_girl: 200000,
  snowman: 350000,
  princess: 500000,
  ninja: 750000,
  alien: 1000000,
};

export interface Obstacle {
  id: number;
  kind: ObstacleKind;
  lane: number; // 0, 1, 2
  z: number; // front edge (closest to player)
  length: number; // extends into +z (z..z+length)
  height: number; // logical height
  speed: number; // moving towards player if > 0
  style: TrainStyle;
  rampLength?: number;
  hornPlayed?: boolean;
  passed?: boolean;
  collided?: boolean;
}

export interface Coin {
  id: number;
  lane: number;
  z: number;
  y: number;
  collected: boolean;
  magnetized: boolean;
  worldX?: number;
  worldY?: number;
}

export interface PowerUpPickup {
  id: number;
  type: PowerUpType;
  lane: number;
  z: number;
  y: number;
  collected: boolean;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
  color: string;
  shape: 'circle' | 'spark' | 'ring';
}

export interface FloatingText {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
  scale: number;
}

export interface BiomePalette {
  name: string;
  skyTop: string;
  skyMid: string;
  skyHorizon: string;
  sunColor: string;
  sunGlow: string;
  cityFar: string;
  cityNear: string;
  groundLeft: string;
  groundRight: string;
  ballastDark: string;
  ballastLight: string;
  platformTop: string;
  platformSide: string;
  lampGlow: string;
  fogColor: string;
  starAlpha: number;
}

export interface UpgradeConfig {
  key: UpgradeKey;
  label: string;
  description: string;
  accent: string;
  baseCost: number;
  stepCost: number;
  maxLevel: number;
  baseDuration: number;
  perLevelDuration: number;
  unit: string;
}

export const UPGRADE_CONFIGS: UpgradeConfig[] = [
  {
    key: 'magnet',
    label: 'Coin Magnet',
    description: 'Pulls golden coins from all three tracks.',
    accent: '#ef4444',
    baseCost: 80,
    stepCost: 90,
    maxLevel: 5,
    baseDuration: 8,
    perLevelDuration: 2.5,
    unit: 's',
  },
  {
    key: 'jetpack',
    label: 'Sky Jetpack',
    description: 'Soar above trains through golden sky lanes.',
    accent: '#f97316',
    baseCost: 120,
    stepCost: 110,
    maxLevel: 5,
    baseDuration: 10,
    perLevelDuration: 2,
    unit: 's',
  },
  {
    key: 'sneakers',
    label: 'Super Sneakers',
    description: 'Jump straight onto express train roofs.',
    accent: '#22c55e',
    baseCost: 70,
    stepCost: 80,
    maxLevel: 5,
    baseDuration: 9,
    perLevelDuration: 2.5,
    unit: 's',
  },
  {
    key: 'multiplier',
    label: '2X Score Star',
    description: 'Doubles score speed for faster high scores.',
    accent: '#eab308',
    baseCost: 100,
    stepCost: 100,
    maxLevel: 5,
    baseDuration: 9,
    perLevelDuration: 2.5,
    unit: 's',
  },
  {
    key: 'shield',
    label: 'Whistle Shield',
    description: 'Blocks one direct hit from trains or barriers.',
    accent: '#38bdf8',
    baseCost: 90,
    stepCost: 95,
    maxLevel: 5,
    baseDuration: 10,
    perLevelDuration: 3,
    unit: 's',
  },
];

export function getUpgradeDuration(key: UpgradeKey, level: number): number {
  const cfg = UPGRADE_CONFIGS.find((c) => c.key === key);
  if (!cfg) return 8;
  return cfg.baseDuration + cfg.perLevelDuration * Math.max(0, level);
}

export function getUpgradeCost(key: UpgradeKey, currentLevel: number): number {
  const cfg = UPGRADE_CONFIGS.find((c) => c.key === key);
  if (!cfg) return 100;
  return cfg.baseCost + cfg.stepCost * currentLevel;
}
