import { describe, expect, test } from 'bun:test';
import { evaluateBadges } from '../badges';
import { createDefaultStats } from '../presets';

describe('Bakery Detective 6 badges evaluator', () => {
  test('fresh player starts with 0 unlocked badges', () => {
    const res = evaluateBadges({
      stats: createDefaultStats(),
      unlockedTiers: [2, 4],
      completedPuzzles: [],
      alreadyUnlocked: [],
    });
    expect(res.unlockedIds).toHaveLength(0);
    expect(res.newlyUnlocked).toHaveLength(0);
    expect(res.progressList).toHaveLength(6);
  });

  test('unlocks all 6 badges accurately when criteria are satisfied', () => {
    const stats = createDefaultStats();
    stats.byDifficulty['starter-128'].totalWins = 1;
    stats.byDifficulty['starter-128'].independentWins = 1;
    stats.eagleEyeWins = 1;
    stats.maxMergesInOneMove = 2;
    stats.throneKeeperWins = 1;

    const res = evaluateBadges({
      stats,
      unlockedTiers: [2, 4, 8, 16, 32, 64, 128, 256, 512],
      completedPuzzles: ['dojo-01', 'dojo-02', 'dojo-03', 'dojo-04', 'dojo-05', 'dojo-06'],
      alreadyUnlocked: [],
    });

    expect(res.unlockedIds).toHaveLength(6);
    expect(res.newlyUnlocked).toHaveLength(6);
  });

  test('assisted wins unlock apprentice without unlocking eagle-eye', () => {
    const stats = createDefaultStats();
    stats.byDifficulty['starter-128'].totalWins = 2;
    stats.byDifficulty['starter-128'].independentWins = 0;
    stats.eagleEyeWins = 0;

    const res = evaluateBadges({
      stats,
      unlockedTiers: [2, 4, 8, 16, 32, 64, 128],
      completedPuzzles: [],
      alreadyUnlocked: [],
    });

    expect(res.unlockedIds).toContain('apprentice');
    expect(res.unlockedIds).not.toContain('eagle-eye');
  });
});
