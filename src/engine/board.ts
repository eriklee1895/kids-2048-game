import { ALL_DIRECTIONS } from './presets';
import type {
  CornerId,
  Direction,
  DojoSpawnStep,
  GridCoord,
  MergeEvent,
  MoveSimulation,
  MoveTransition,
  Tile,
} from './types';

export function getAnchorCoord(size: number, corner: CornerId): GridCoord {
  switch (corner) {
    case 'top-left':
      return { row: 0, col: 0 };
    case 'top-right':
      return { row: 0, col: size - 1 };
    case 'bottom-right':
      return { row: size - 1, col: size - 1 };
    default:
      return { row: size - 1, col: 0 };
  }
}

export function getMaxTile(tiles: readonly Tile[]): Tile | null {
  let best: Tile | null = null;
  for (const tile of tiles) {
    if (!best || tile.value > best.value) {
      best = tile;
    }
  }
  return best;
}

export function getMaxTileValue(tiles: readonly Tile[]): number {
  let maxVal = 0;
  for (const tile of tiles) {
    if (tile.value > maxVal) maxVal = tile.value;
  }
  return maxVal;
}

export function tilesToGrid(tiles: readonly Tile[], size: number): number[][] {
  const grid: number[][] = Array.from({ length: size }, () => Array<number>(size).fill(0));
  for (const tile of tiles) {
    if (tile.row >= 0 && tile.row < size && tile.col >= 0 && tile.col < size) {
      grid[tile.row][tile.col] = tile.value;
    }
  }
  return grid;
}

export function gridToTiles(
  grid: readonly (readonly number[])[],
  startId = 1,
): { tiles: Tile[]; nextId: number } {
  const tiles: Tile[] = [];
  let nextId = startId;
  for (let row = 0; row < grid.length; row++) {
    const line = grid[row];
    for (let col = 0; col < line.length; col++) {
      const value = line[col];
      if (value > 0) {
        tiles.push({ id: nextId++, value, row, col });
      }
    }
  }
  return { tiles, nextId };
}

export function getEmptyCells(tiles: readonly Tile[], size: number): GridCoord[] {
  const occupied = new Set<number>();
  for (const tile of tiles) {
    occupied.add(tile.row * size + tile.col);
  }
  const empty: GridCoord[] = [];
  for (let row = 0; row < size; row++) {
    for (let col = 0; col < size; col++) {
      if (!occupied.has(row * size + col)) {
        empty.push({ row, col });
      }
    }
  }
  return empty;
}

/**
 * Pure 2048 slide + single-merge-per-turn simulation.
 * Shared verbatim by both real moves and "Look Before You Swipe" Ghost Preview.
 */
export function simulateMove(
  tiles: readonly Tile[],
  size: number,
  direction: Direction,
  anchorCorner: CornerId = 'bottom-left',
  nextIdStart = 100_000,
): MoveSimulation {
  const cellGrid: (Tile | null)[][] = Array.from({ length: size }, () =>
    Array<Tile | null>(size).fill(null),
  );
  for (const tile of tiles) {
    cellGrid[tile.row][tile.col] = tile;
  }

  const anchor = getAnchorCoord(size, anchorCorner);
  const prevMaxValue = getMaxTileValue(tiles);
  const anchorTileBefore = cellGrid[anchor.row][anchor.col];
  const wasMaxAtAnchor = prevMaxValue >= 8 && anchorTileBefore?.value === prevMaxValue;

  const nextTiles: Tile[] = [];
  const transitions: MoveTransition[] = [];
  const merges: MergeEvent[] = [];
  let scoreGain = 0;
  let changed = false;
  let nextId = nextIdStart;

  const isHorizontal = direction === 'left' || direction === 'right';
  const isReverse = direction === 'right' || direction === 'down';

  for (let lineIndex = 0; lineIndex < size; lineIndex++) {
    // Collect ordered tiles along slide direction (index 0 = destination edge)
    const lineTiles: Tile[] = [];
    for (let step = 0; step < size; step++) {
      const pos = isReverse ? size - 1 - step : step;
      const r = isHorizontal ? lineIndex : pos;
      const c = isHorizontal ? pos : lineIndex;
      const t = cellGrid[r][c];
      if (t) lineTiles.push(t);
    }

    let writeSlot = 0;
    let i = 0;
    while (i < lineTiles.length) {
      const destPos = isReverse ? size - 1 - writeSlot : writeSlot;
      const toRow = isHorizontal ? lineIndex : destPos;
      const toCol = isHorizontal ? destPos : lineIndex;
      const current = lineTiles[i];
      const partner = i + 1 < lineTiles.length ? lineTiles[i + 1] : null;

      if (partner && current.value === partner.value) {
        const resultValue = current.value * 2;
        const newTileId = nextId++;
        scoreGain += resultValue;
        changed = true;

        transitions.push(
          {
            tileId: current.id,
            fromRow: current.row,
            fromCol: current.col,
            toRow,
            toCol,
            value: current.value,
            willMerge: true,
          },
          {
            tileId: partner.id,
            fromRow: partner.row,
            fromCol: partner.col,
            toRow,
            toCol,
            value: partner.value,
            willMerge: true,
          },
        );

        merges.push({
          row: toRow,
          col: toCol,
          sourceValue: current.value,
          resultValue,
          fromTileIds: [current.id, partner.id],
          newTileId,
          formula: `${current.value} + ${current.value} = ${resultValue}`,
        });

        nextTiles.push({
          id: newTileId,
          value: resultValue,
          row: toRow,
          col: toCol,
          mergedFrom: [current.id, partner.id],
        });

        writeSlot += 1;
        i += 2;
      } else {
        if (current.row !== toRow || current.col !== toCol) {
          changed = true;
        }
        transitions.push({
          tileId: current.id,
          fromRow: current.row,
          fromCol: current.col,
          toRow,
          toCol,
          value: current.value,
          willMerge: false,
        });
        nextTiles.push({
          id: current.id,
          value: current.value,
          row: toRow,
          col: toCol,
        });
        writeSlot += 1;
        i += 1;
      }
    }
  }

  const maxTileValue = getMaxTileValue(nextTiles);
  const anchorTileAfter = nextTiles.find((t) => t.row === anchor.row && t.col === anchor.col);
  const nowMaxAtAnchor = maxTileValue > 0 && anchorTileAfter?.value === maxTileValue;
  const leavesAnchorCorner = wasMaxAtAnchor && !nowMaxAtAnchor;
  const anchorPreserved =
    !leavesAnchorCorner && (maxTileValue < 8 || nowMaxAtAnchor || !wasMaxAtAnchor);

  return {
    direction,
    changed,
    nextTiles,
    transitions,
    merges,
    scoreGain,
    emptyCountAfter: size * size - nextTiles.length,
    maxTileValue,
    anchorPreserved,
    leavesAnchorCorner,
  };
}

export function spawnRandomTile(
  tiles: readonly Tile[],
  size: number,
  fourSpawnChance: number,
  nextId: number,
  rng: () => number = Math.random,
): { tile: Tile; tiles: Tile[]; nextId: number } | null {
  const empty = getEmptyCells(tiles, size);
  if (empty.length === 0) return null;
  const idx = Math.min(empty.length - 1, Math.floor(rng() * empty.length));
  const cell = empty[idx];
  const value = rng() < fourSpawnChance ? 4 : 2;
  const spawned: Tile = {
    id: nextId,
    value,
    row: cell.row,
    col: cell.col,
    isNew: true,
  };
  return {
    tile: spawned,
    tiles: [...tiles, spawned],
    nextId: nextId + 1,
  };
}

export function spawnDeterministicTile(
  tiles: readonly Tile[],
  size: number,
  step: DojoSpawnStep | undefined,
  nextId: number,
): { tile: Tile; tiles: Tile[]; nextId: number } | null {
  if (!step) return null;
  const empty = getEmptyCells(tiles, size);
  if (empty.length === 0) return null;
  const preferred = empty.find((c) => c.row === step.row && c.col === step.col) ?? empty[0];
  const spawned: Tile = {
    id: nextId,
    value: step.value,
    row: preferred.row,
    col: preferred.col,
    isNew: true,
  };
  return {
    tile: spawned,
    tiles: [...tiles, spawned],
    nextId: nextId + 1,
  };
}

export function createInitialBoard(
  size: 3 | 4,
  fourSpawnChance: number,
  rng: () => number = Math.random,
): { tiles: Tile[]; nextId: number } {
  let tiles: Tile[] = [];
  let nextId = 1;
  // First spawn is always 2 so the opening feels clean & inviting for kids
  const first = spawnRandomTile(tiles, size, 0, nextId, rng);
  if (first) {
    tiles = first.tiles;
    nextId = first.nextId;
  }
  const second = spawnRandomTile(tiles, size, fourSpawnChance, nextId, rng);
  if (second) {
    tiles = second.tiles;
    nextId = second.nextId;
  }
  return { tiles, nextId };
}

export function hasAnyLegalMove(tiles: readonly Tile[], size: number): boolean {
  if (tiles.length < size * size) return true;
  for (const dir of ALL_DIRECTIONS) {
    if (simulateMove(tiles, size, dir).changed) return true;
  }
  return false;
}

export function isStuck(tiles: readonly Tile[], size: number): boolean {
  return !hasAnyLegalMove(tiles, size);
}

export function isMaxTileAtAnchor(tiles: readonly Tile[], size: number, corner: CornerId): boolean {
  const maxVal = getMaxTileValue(tiles);
  if (maxVal < 8) return false;
  const anchor = getAnchorCoord(size, corner);
  return tiles.some((t) => t.row === anchor.row && t.col === anchor.col && t.value === maxVal);
}
