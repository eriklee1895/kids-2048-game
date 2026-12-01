import { describe, expect, test } from 'bun:test';
import { gridToTiles, simulateMove, spawnDeterministicTile } from '../board';
import { DOJO_PUZZLES, isDojoGoalMet } from '../puzzles';

describe('Bakery Dojo 12 handcrafted puzzles', () => {
  test('all 12 puzzles have valid initial grids and solve deterministically within maxMoves', () => {
    expect(DOJO_PUZZLES).toHaveLength(12);

    for (const puzzle of DOJO_PUZZLES) {
      expect(puzzle.initialGrid).toHaveLength(puzzle.size);
      for (const row of puzzle.initialGrid) {
        expect(row).toHaveLength(puzzle.size);
      }

      let { tiles, nextId } = gridToTiles(puzzle.initialGrid, 1);
      // Should not already be solved before moving
      expect(isDojoGoalMet(puzzle.goal, tiles, puzzle.size, null)).toBe(false);
      expect(puzzle.solution.length).toBeLessThanOrEqual(puzzle.maxMoves);

      let solved = false;
      for (let i = 0; i < puzzle.solution.length; i++) {
        const dir = puzzle.solution[i];
        const sim = simulateMove(tiles, puzzle.size, dir, puzzle.anchorCorner, nextId);
        expect(sim.changed).toBe(true);
        tiles = sim.nextTiles;
        nextId += 10;

        if (puzzle.spawnScript?.[i]) {
          const spawned = spawnDeterministicTile(tiles, puzzle.size, puzzle.spawnScript[i], nextId);
          if (spawned) {
            tiles = spawned.tiles;
            nextId = spawned.nextId;
          }
        }

        if (isDojoGoalMet(puzzle.goal, tiles, puzzle.size, sim)) {
          solved = true;
        }
      }

      expect(solved).toBe(true);
    }
  });

  test('Dojo puzzle 6 traps player if they leave the bottom-left anchor corner', () => {
    const p6 = DOJO_PUZZLES.find((p) => p.id === 'dojo-06');
    expect(p6).not.toBeNull();
    if (!p6) return;
    let { tiles, nextId } = gridToTiles(p6.initialGrid, 1);
    const simUp = simulateMove(tiles, p6.size, 'up', p6.anchorCorner, nextId);
    expect(simUp.leavesAnchorCorner).toBe(true);
    tiles = simUp.nextTiles;
    const spawned = spawnDeterministicTile(tiles, p6.size, p6.spawnScript?.[0], nextId + 10);
    // Sugar drop 2 sneaks right into the bottom-left corner (3, 0)!
    expect(spawned?.tile.row).toBe(3);
    expect(spawned?.tile.col).toBe(0);
    expect(spawned?.tile.value).toBe(2);
  });
});
