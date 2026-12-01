import { DEFAULT_SETTINGS, DIFFICULTY_PRESETS, createDefaultStats } from '../engine/presets';
import type {
  BadgeId,
  DifficultyId,
  GameSettings,
  GameStats,
  PersistedData,
} from '../engine/types';

const STORAGE_KEY = 'bakery-2048:v1';

let memoryFallback: PersistedData | null = null;

function createDefaultPersistedData(): PersistedData {
  return {
    version: 1,
    settings: { ...DEFAULT_SETTINGS },
    stats: createDefaultStats(),
    unlockedTiers: [2, 4],
    completedPuzzles: [],
    unlockedBadges: [],
  };
}

function sanitizeSettings(raw: Partial<GameSettings> | undefined): GameSettings {
  const base = { ...DEFAULT_SETTINGS };
  if (!raw || typeof raw !== 'object') return base;

  if (raw.experienceMode === 'kids' || raw.experienceMode === 'standard') {
    base.experienceMode = raw.experienceMode;
  }
  if (raw.theme === 'light' || raw.theme === 'dark') {
    base.theme = raw.theme;
  }
  if (DIFFICULTY_PRESETS.some((p) => p.id === raw.difficulty)) {
    base.difficulty = raw.difficulty as DifficultyId;
  }
  if (
    raw.anchorCorner === 'bottom-left' ||
    raw.anchorCorner === 'bottom-right' ||
    raw.anchorCorner === 'top-left' ||
    raw.anchorCorner === 'top-right'
  ) {
    base.anchorCorner = raw.anchorCorner;
  }
  if (typeof raw.previewEnabled === 'boolean') base.previewEnabled = raw.previewEnabled;
  if (typeof raw.soundEnabled === 'boolean') base.soundEnabled = raw.soundEnabled;
  if (typeof raw.showFormulaBubbles === 'boolean') base.showFormulaBubbles = raw.showFormulaBubbles;
  if (typeof raw.showEvolutionLadder === 'boolean') {
    base.showEvolutionLadder = raw.showEvolutionLadder;
  }

  return base;
}

function sanitizeStats(raw: Partial<GameStats> | undefined): GameStats {
  const base = createDefaultStats();
  if (!raw || typeof raw !== 'object') return base;

  if (raw.byDifficulty && typeof raw.byDifficulty === 'object') {
    for (const preset of DIFFICULTY_PRESETS) {
      const entry = raw.byDifficulty[preset.id];
      if (entry && typeof entry === 'object') {
        base.byDifficulty[preset.id] = {
          gamesPlayed: Number(entry.gamesPlayed) || 0,
          totalWins: Number(entry.totalWins) || 0,
          independentWins: Number(entry.independentWins) || 0,
          bestScore: Number(entry.bestScore) || 0,
          bestIndependentScore: Number(entry.bestIndependentScore) || 0,
          highestTile: Number(entry.highestTile) || 0,
        };
      }
    }
  }

  base.totalMerges = Number(raw.totalMerges) || 0;
  base.maxMergesInOneMove = Number(raw.maxMergesInOneMove) || 0;
  base.maxMergeStreak = Number(raw.maxMergeStreak) || 0;
  base.throneKeeperWins = Number(raw.throneKeeperWins) || 0;
  base.eagleEyeWins = Number(raw.eagleEyeWins) || 0;
  return base;
}

export function loadPersistedData(): PersistedData {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return memoryFallback ?? createDefaultPersistedData();
    }
    const rawText = window.localStorage.getItem(STORAGE_KEY);
    if (!rawText) return createDefaultPersistedData();

    const parsed = JSON.parse(rawText) as Partial<PersistedData>;
    if (!parsed || typeof parsed !== 'object') return createDefaultPersistedData();

    const tiers = Array.isArray(parsed.unlockedTiers)
      ? Array.from(
          new Set([2, 4, ...parsed.unlockedTiers.filter((n) => typeof n === 'number' && n >= 2)]),
        ).sort((a, b) => a - b)
      : [2, 4];

    const puzzles = Array.isArray(parsed.completedPuzzles)
      ? Array.from(new Set(parsed.completedPuzzles.filter((id) => typeof id === 'string')))
      : [];

    const badges = Array.isArray(parsed.unlockedBadges)
      ? (Array.from(
          new Set(parsed.unlockedBadges.filter((id) => typeof id === 'string')),
        ) as BadgeId[])
      : [];

    return {
      version: 1,
      settings: sanitizeSettings(parsed.settings),
      stats: sanitizeStats(parsed.stats),
      unlockedTiers: tiers,
      completedPuzzles: puzzles,
      unlockedBadges: badges,
    };
  } catch {
    return memoryFallback ?? createDefaultPersistedData();
  }
}

export function savePersistedData(data: PersistedData): void {
  memoryFallback = data;
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    }
  } catch {
    // Gracefully fall back to in-memory persistence if storage is unavailable or full
  }
}

export function resetPersistedProgress(currentSettings: GameSettings): PersistedData {
  const fresh: PersistedData = {
    version: 1,
    settings: { ...currentSettings },
    stats: createDefaultStats(),
    unlockedTiers: [2, 4],
    completedPuzzles: [],
    unlockedBadges: [],
  };
  savePersistedData(fresh);
  return fresh;
}
