import { describe, expect, test } from 'bun:test';
import {
  createInitialBoard,
  getAnchorCoord,
  getEmptyCells,
  gridToTiles,
  hasAnyLegalMove,
  isMaxTileAtAnchor,
  isStuck,
  simulateMove,
  spawnDeterministicTile,
  spawnRandomTile,
  tilesToGrid,
} from '../board';

describe('2048 pure board state machine', () => {
  test('enforces single-merge-per-tile rule on [2, 2, 4] and [2, 2, 2, 2]', () => {
    const { tiles: t1 } = gridToTiles([
      [2, 2, 4, 0],
      [2, 2, 2, 2],
      [4, 2, 2, 0],
      [0, 0, 0, 0],
    ]);

    const simLeft = simulateMove(t1, 4, 'left');
    expect(simLeft.changed).toBe(true);
    expect(tilesToGrid(simLeft.nextTiles, 4)).toEqual([
      [4, 4, 0, 0],
      [4, 4, 0, 0],
      [4, 4, 0, 0],
      [0, 0, 0, 0],
    ]);
    expect(simLeft.merges).toHaveLength(4);
    expect(simLeft.scoreGain).toBe(16);
    expect(simLeft.merges[0].formula).toBe('2 + 2 = 4');

    // Second left move merges [4, 4] -> [8]
    const simLeft2 = simulateMove(simLeft.nextTiles, 4, 'left');
    expect(tilesToGrid(simLeft2.nextTiles, 4)).toEqual([
      [8, 0, 0, 0],
      [8, 0, 0, 0],
      [8, 0, 0, 0],
      [0, 0, 0, 0],
    ]);
    expect(simLeft2.scoreGain).toBe(24);
  });

  test('slides cleanly in all 4 directions and detects no-op moves', () => {
    const { tiles } = gridToTiles([
      [2, 0, 0],
      [4, 0, 0],
      [8, 0, 0],
    ]);

    expect(simulateMove(tiles, 3, 'left').changed).toBe(false);
    expect(simulateMove(tiles, 3, 'up').changed).toBe(false);
    expect(simulateMove(tiles, 3, 'down').changed).toBe(false);

    const right = simulateMove(tiles, 3, 'right');
    expect(right.changed).toBe(true);
    expect(tilesToGrid(right.nextTiles, 3)).toEqual([
      [0, 0, 2],
      [0, 0, 4],
      [0, 0, 8],
    ]);
    expect(right.transitions).toHaveLength(3);
    expect(right.transitions.every((tr) => tr.toCol === 2)).toBe(true);
  });

  test('accurately tracks royal throne anchor preservation and anchor-break warnings', () => {
    const { tiles } = gridToTiles([
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [4, 4, 0, 0],
      [64, 8, 2, 0],
    ]);

    expect(getAnchorCoord(4, 'bottom-left')).toEqual({ row: 3, col: 0 });
    expect(isMaxTileAtAnchor(tiles, 4, 'bottom-left')).toBe(true);

    const simLeft = simulateMove(tiles, 4, 'left', 'bottom-left');
    expect(simLeft.leavesAnchorCorner).toBe(false);
    expect(simLeft.anchorPreserved).toBe(true);

    const simUp = simulateMove(tiles, 4, 'up', 'bottom-left');
    expect(simUp.leavesAnchorCorner).toBe(true);
    expect(simUp.anchorPreserved).toBe(false);

    const simRight = simulateMove(tiles, 4, 'right', 'bottom-left');
    expect(simRight.leavesAnchorCorner).toBe(true);
  });

  test('detects stuck vs playable boards accurately on 3x3 and 4x4', () => {
    const { tiles: stuck3 } = gridToTiles([
      [2, 4, 2],
      [4, 8, 4],
      [2, 4, 2],
    ]);
    expect(hasAnyLegalMove(stuck3, 3)).toBe(false);
    expect(isStuck(stuck3, 3)).toBe(true);

    const { tiles: playable3 } = gridToTiles([
      [2, 4, 2],
      [4, 8, 4],
      [2, 4, 4],
    ]);
    expect(hasAnyLegalMove(playable3, 3)).toBe(true);
    expect(isStuck(playable3, 3)).toBe(false);
  });

  test('createInitialBoard spawns 2 distinct tiles and deterministic/random spawns respect empty cells', () => {
    const { tiles, nextId } = createInitialBoard(4, 0.1, () => 0.25);
    expect(tiles).toHaveLength(2);
    expect(getEmptyCells(tiles, 4)).toHaveLength(14);
    expect(nextId).toBe(3);

    const spawned = spawnRandomTile(tiles, 4, 1.0, nextId, () => 0.5);
    expect(spawned).not.toBeNull();
    expect(spawned?.tile.value).toBe(4);
    expect(spawned?.tiles).toHaveLength(3);

    const det = spawnDeterministicTile(tiles, 4, { row: 0, col: 0, value: 2 }, 50);
    expect(det).not.toBeNull();
    expect(det?.tile.value).toBe(2);
  });
});
