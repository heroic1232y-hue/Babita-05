import { CharacterId, FREE_CHARACTERS, SaveData } from './types';

const STORAGE_KEY = 'babita_gynu_subway_run_v1';
const COINS_PREF_KEY = 'MyCoins';

const VALID_CHARACTERS: CharacterId[] = [
  'babita',
  'gynu',
  'princess',
  'kim',
  'snowman',
  'beanie_girl',
  'ninja',
  'alien',
];

export const DEFAULT_SAVE: SaveData = {
  highScore: 0,
  bestDistance: 0,
  totalCoins: 0,
  radios: 0,
  unlockedCharacters: [...FREE_CHARACTERS],
  selectedCharacter: 'babita',
  muted: false,
  showTouchButtons: true,
  showLoadingScreen: true,
  hasSeenIntro: false,
  upgrades: {
    magnet: 0,
    jetpack: 0,
    sneakers: 0,
    multiplier: 0,
    shield: 0,
  },
};

export function loadSaveData(): SaveData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const savedCoinsPref = parseInt(window.localStorage.getItem(COINS_PREF_KEY) || '', 10);
    if (!raw) {
      return {
        ...DEFAULT_SAVE,
        totalCoins: Number.isFinite(savedCoinsPref) ? Math.max(0, savedCoinsPref) : 0,
        upgrades: { ...DEFAULT_SAVE.upgrades },
      };
    }
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    const rawUnlocked = Array.isArray(parsed.unlockedCharacters) ? parsed.unlockedCharacters : [];
    const unlockedSet = new Set<CharacterId>([...FREE_CHARACTERS]);
    for (const id of rawUnlocked) {
      if (VALID_CHARACTERS.includes(id as CharacterId)) {
        unlockedSet.add(id as CharacterId);
      }
    }
    const unlockedCharacters = Array.from(unlockedSet);

    const rawChar = parsed.selectedCharacter as string | undefined;
    const candidateChar: CharacterId =
      rawChar && VALID_CHARACTERS.includes(rawChar as CharacterId)
        ? (rawChar as CharacterId)
        : 'babita';
    const selectedCharacter: CharacterId = unlockedSet.has(candidateChar) ? candidateChar : 'babita';

    const baseCoins = typeof parsed.totalCoins === 'number' ? parsed.totalCoins : 0;
    const totalCoins = Number.isFinite(savedCoinsPref) ? Math.max(baseCoins, savedCoinsPref) : baseCoins;
    return {
      ...DEFAULT_SAVE,
      ...parsed,
      totalCoins,
      radios: typeof parsed.radios === 'number' && Number.isFinite(parsed.radios) ? Math.max(0, parsed.radios) : 0,
      unlockedCharacters,
      selectedCharacter,
      upgrades: {
        ...DEFAULT_SAVE.upgrades,
        ...(parsed.upgrades || {}),
      },
    };
  } catch {
    return {
      ...DEFAULT_SAVE,
      unlockedCharacters: [...FREE_CHARACTERS],
      upgrades: { ...DEFAULT_SAVE.upgrades },
    };
  }
}

export function persistSaveData(data: SaveData): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    window.localStorage.setItem(COINS_PREF_KEY, String(Math.max(0, Math.floor(data.totalCoins))));
  } catch {
    // Ignore storage quota errors in restricted webviews.
  }
}
