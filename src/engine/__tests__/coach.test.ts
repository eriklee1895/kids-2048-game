import { describe, expect, test } from 'bun:test';
import { gridToTiles } from '../board';
import { generateCoachHint } from '../coach';

describe('Bear Pastry Chef 3-stage reasoning coach', () => {
  test('protects the bottom-left royal throne and picks an anchor-breaking distractor', () => {
    const { tiles } = gridToTiles([
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [8, 8, 0, 0],
      [64, 16, 4, 0],
    ]);

    const hint = generateCoachHint(tiles, 4, 'bottom-left');
    expect(hint).not.toBeNull();
    expect(hint?.bestDirection).toBe('left');
    expect(hint?.evaluations.left.leavesAnchor).toBe(false);
    expect(hint?.distractorDirection).not.toBeNull();
    expect(hint?.distractorDirection).not.toBe('left');
    expect(hint?.quizOptions).toContain('left');
    expect(hint?.focusCells.length).toBeGreaterThan(0);
    // Stage 1 spotlight prompt must not spoil the answer direction
    expect(hint?.spotlightPrompt.includes('向左滑')).toBe(false);
  });

  test('prioritizes freeing space when board is almost full', () => {
    const { tiles } = gridToTiles([
      [2, 4, 8, 0],
      [4, 8, 16, 32],
      [2, 2, 4, 4],
      [8, 8, 16, 64],
    ]);

    const hint = generateCoachHint(tiles, 4, 'bottom-right');
    expect(hint).not.toBeNull();
    if (!hint) return;
    expect(['left', 'right']).toContain(hint.bestDirection);
    expect(hint.strategyId).toBe('free-space');
    expect(hint.evaluations[hint.bestDirection].emptyAfter).toBe(4);
  });

  test('returns null cleanly on a completely stuck board', () => {
    const { tiles } = gridToTiles([
      [2, 4, 2],
      [4, 8, 4],
      [2, 4, 2],
    ]);

    expect(generateCoachHint(tiles, 3, 'bottom-left')).toBeNull();
  });
});
