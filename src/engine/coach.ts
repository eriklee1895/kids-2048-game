import { getAnchorCoord, getEmptyCells, getMaxTile, simulateMove } from './board';
import { ALL_DIRECTIONS, CORNER_LABELS, DIRECTION_LABELS, getDessertTier } from './presets';
import type {
  CoachDirectionEval,
  CoachHint,
  CoachStrategyId,
  CornerId,
  Direction,
  GridCoord,
  MoveSimulation,
  Tile,
} from './types';

function getSnakeWeights(size: number, corner: CornerId): number[][] {
  const weights: number[][] = Array.from({ length: size }, () => Array<number>(size).fill(0));
  const topStart = corner === 'top-left' || corner === 'top-right';
  const leftStart = corner === 'top-left' || corner === 'bottom-left';

  let rank = size * size - 1;
  for (let rStep = 0; rStep < size; rStep++) {
    const row = topStart ? rStep : size - 1 - rStep;
    const goRight = rStep % 2 === 0 ? leftStart : !leftStart;
    for (let cStep = 0; cStep < size; cStep++) {
      const col = goRight ? cStep : size - 1 - cStep;
      weights[row][col] = 1.65 ** rank;
      rank -= 1;
    }
  }
  return weights;
}

function evaluateBoardHeuristic(tiles: readonly Tile[], size: number, corner: CornerId): number {
  const emptyCells = size * size - tiles.length;
  const grid: number[][] = Array.from({ length: size }, () => Array<number>(size).fill(0));
  let maxVal = 0;
  for (const t of tiles) {
    grid[t.row][t.col] = t.value;
    if (t.value > maxVal) maxVal = t.value;
  }

  const weights = getSnakeWeights(size, corner);
  const anchor = getAnchorCoord(size, corner);

  // 1. Snake positional score (encourages staircase order anchored to royal corner)
  let snakeScore = 0;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const v = grid[r][c];
      if (v > 0) {
        snakeScore += Math.log2(v) * weights[r][c];
      }
    }
  }

  // 2. Empty cells lifeline (extra critical when board is crowded)
  const emptyBonus = emptyCells <= 3 ? emptyCells * 320 : emptyCells * 190;

  // 3. Royal throne corner bonus / penalty
  let anchorScore = 0;
  if (maxVal >= 8) {
    const cornerVal = grid[anchor.row][anchor.col];
    if (cornerVal === maxVal) {
      anchorScore += 950 + Math.log2(maxVal) * 200;
    } else if (cornerVal > 0 && cornerVal <= 4 && maxVal >= 16) {
      // Small sugar drop stole the throne!
      anchorScore -= 850;
    } else {
      anchorScore -= 450;
    }
  }

  // 4. Smoothness & immediate merge adjacency
  let mergeAdjacency = 0;
  let roughnessPenalty = 0;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const v = grid[r][c];
      if (v === 0) continue;
      const lv = Math.log2(v);
      if (c + 1 < size && grid[r][c + 1] > 0) {
        const rv = grid[r][c + 1];
        if (rv === v) mergeAdjacency += lv * 55;
        else roughnessPenalty += Math.abs(lv - Math.log2(rv)) * 18;
      }
      if (r + 1 < size && grid[r + 1][c] > 0) {
        const dv = grid[r + 1][c];
        if (dv === v) mergeAdjacency += lv * 55;
        else roughnessPenalty += Math.abs(lv - Math.log2(dv)) * 18;
      }
    }
  }

  // 5. Anti-trap penalty: tiny tile sandwiched between two much bigger tiles
  let trapPenalty = 0;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const v = grid[r][c];
      if (v > 0 && v <= 4) {
        if (c > 0 && c < size - 1 && grid[r][c - 1] >= v * 4 && grid[r][c + 1] >= v * 4) {
          trapPenalty += 120;
        }
        if (r > 0 && r < size - 1 && grid[r - 1][c] >= v * 4 && grid[r + 1][c] >= v * 4) {
          trapPenalty += 120;
        }
      }
    }
  }

  return (
    snakeScore * 0.14 + emptyBonus + anchorScore + mergeAdjacency - roughnessPenalty - trapPenalty
  );
}

function lookAheadOnePly(
  tiles: readonly Tile[],
  size: number,
  corner: CornerId,
): { bestScore: number; bestNextMergeValue: number } {
  let bestScore = Number.NEGATIVE_INFINITY;
  let bestNextMergeValue = 0;
  let hasLegal = false;

  for (const dir of ALL_DIRECTIONS) {
    const sim = simulateMove(tiles, size, dir, corner);
    if (!sim.changed) continue;
    hasLegal = true;
    const mergeMax = sim.merges.reduce((acc, m) => Math.max(acc, m.resultValue), 0);
    if (mergeMax > bestNextMergeValue) bestNextMergeValue = mergeMax;
    const score =
      evaluateBoardHeuristic(sim.nextTiles, size, corner) +
      sim.scoreGain * 1.4 -
      (sim.leavesAnchorCorner ? 1400 : 0);
    if (score > bestScore) bestScore = score;
  }

  if (!hasLegal) {
    return { bestScore: -100_000, bestNextMergeValue: 0 };
  }
  return { bestScore, bestNextMergeValue };
}

function evaluateDirectionWithLookahead(
  tiles: readonly Tile[],
  size: number,
  direction: Direction,
  corner: CornerId,
): { evalData: CoachDirectionEval; sim: MoveSimulation } {
  const sim = simulateMove(tiles, size, direction, corner);
  if (!sim.changed) {
    return {
      sim,
      evalData: {
        direction,
        changed: false,
        totalScore: Number.NEGATIVE_INFINITY,
        immediateMerges: 0,
        scoreGain: 0,
        emptyAfter: size * size - tiles.length,
        anchorKept: true,
        leavesAnchor: false,
        twoStepBestMerge: 0,
        summaryText: `${DIRECTION_LABELS[direction]}滑不动啦，换个方向试试～`,
      },
    };
  }

  const baseHeuristic = evaluateBoardHeuristic(sim.nextTiles, size, corner);
  const anchorPenalty = sim.leavesAnchorCorner ? -1800 : 0;
  const immediateBonus = sim.scoreGain * 1.8 + sim.merges.length * 140;

  // Depth-2 Expectimax over up to 5 highest-impact empty cells (prioritizing anchor corner first)
  const emptyCells = getEmptyCells(sim.nextTiles, size);
  const anchor = getAnchorCoord(size, corner);
  let expectedFuture = baseHeuristic;
  let twoStepBestMerge = 0;

  if (emptyCells.length > 0) {
    const prioritized = [...emptyCells].sort((a, b) => {
      const aIsAnchor = a.row === anchor.row && a.col === anchor.col ? 0 : 1;
      const bIsAnchor = b.row === anchor.row && b.col === anchor.col ? 0 : 1;
      if (aIsAnchor !== bIsAnchor) return aIsAnchor - bIsAnchor;
      const aDist = Math.abs(a.row - anchor.row) + Math.abs(a.col - anchor.col);
      const bDist = Math.abs(b.row - anchor.row) + Math.abs(b.col - anchor.col);
      return aDist - bDist;
    });
    const sample = prioritized.slice(0, 5);
    let sumFuture = 0;
    for (const cell of sample) {
      const with2: Tile[] = [
        ...sim.nextTiles,
        { id: 999_991, value: 2, row: cell.row, col: cell.col },
      ];
      const with4: Tile[] = [
        ...sim.nextTiles,
        { id: 999_992, value: 4, row: cell.row, col: cell.col },
      ];
      const res2 = lookAheadOnePly(with2, size, corner);
      const res4 = lookAheadOnePly(with4, size, corner);
      sumFuture += 0.9 * res2.bestScore + 0.1 * res4.bestScore;
      twoStepBestMerge = Math.max(twoStepBestMerge, res2.bestNextMergeValue);
    }
    expectedFuture = sumFuture / sample.length;
  } else {
    const nextPly = lookAheadOnePly(sim.nextTiles, size, corner);
    expectedFuture = nextPly.bestScore;
    twoStepBestMerge = nextPly.bestNextMergeValue;
  }

  const totalScore = baseHeuristic * 0.45 + expectedFuture * 0.55 + immediateBonus + anchorPenalty;

  const summaryParts: string[] = [];
  if (sim.merges.length > 0) {
    const topMerge = sim.merges.reduce((a, b) => (b.resultValue > a.resultValue ? b : a));
    if (sim.merges.length === 1) {
      summaryParts.push(`合并 ${topMerge.formula}`);
    } else {
      summaryParts.push(`一次合并 ${sim.merges.length} 组（最大 ${topMerge.resultValue}）`);
    }
  } else {
    summaryParts.push('调整队形');
  }
  summaryParts.push(`剩 ${sim.emptyCountAfter} 空位`);
  if (sim.leavesAnchorCorner) {
    summaryParts.push('⚠️ 大蛋糕会离开王座');
  } else if (sim.maxTileValue >= 8 && sim.anchorPreserved) {
    summaryParts.push('王座稳稳的 ✓');
  }

  return {
    sim,
    evalData: {
      direction,
      changed: true,
      totalScore,
      immediateMerges: sim.merges.length,
      scoreGain: sim.scoreGain,
      emptyAfter: sim.emptyCountAfter,
      anchorKept: sim.anchorPreserved,
      leavesAnchor: sim.leavesAnchorCorner,
      twoStepBestMerge,
      summaryText: `${DIRECTION_LABELS[direction]}：${summaryParts.join(' · ')}`,
    },
  };
}

export function evaluateAllDirections(
  tiles: readonly Tile[],
  size: number,
  corner: CornerId,
): Record<Direction, { evalData: CoachDirectionEval; sim: MoveSimulation }> {
  const result = {} as Record<Direction, { evalData: CoachDirectionEval; sim: MoveSimulation }>;
  for (const dir of ALL_DIRECTIONS) {
    result[dir] = evaluateDirectionWithLookahead(tiles, size, dir, corner);
  }
  return result;
}

function dedupeCoords(coords: GridCoord[]): GridCoord[] {
  const seen = new Set<string>();
  const out: GridCoord[] = [];
  for (const c of coords) {
    const key = `${c.row},${c.col}`;
    if (!seen.has(key)) {
      seen.add(key);
      out.push(c);
    }
  }
  return out;
}

function pickStrategy(
  currentEmpty: number,
  best: CoachDirectionEval,
  bestSim: MoveSimulation,
  otherLegals: CoachDirectionEval[],
): { id: CoachStrategyId; name: string } {
  if (currentEmpty <= 2 && best.emptyAfter > currentEmpty) {
    return { id: 'free-space', name: '腾空救场' };
  }
  if (best.anchorKept && !best.leavesAnchor && otherLegals.some((e) => e.leavesAnchor)) {
    return { id: 'protect-corner', name: '守护王座角落' };
  }
  if (bestSim.merges.length >= 2) {
    return { id: 'chain-merge', name: '双喜多米诺连消' };
  }
  if (bestSim.merges.length === 0 && best.twoStepBestMerge >= 16) {
    return { id: 'setup-two-step', name: '先排队再合体' };
  }
  if (bestSim.merges.length >= 1) {
    return { id: 'double-merge', name: '双倍魔法烘焙' };
  }
  return { id: 'protect-corner', name: '整理甜点队形' };
}

function pickDistractor(
  best: CoachDirectionEval,
  otherLegals: CoachDirectionEval[],
): CoachDirectionEval | null {
  if (otherLegals.length === 0) return null;

  // Most educational distractor: breaks the royal corner while still looking tempting!
  const cornerBreakers = otherLegals.filter((e) => e.leavesAnchor);
  if (cornerBreakers.length > 0) {
    cornerBreakers.sort((a, b) => b.immediateMerges - a.immediateMerges);
    return cornerBreakers[0];
  }

  // Otherwise pick the legal move with clear contrast (lower score / fewer merges)
  const sorted = [...otherLegals].sort((a, b) => a.totalScore - b.totalScore);
  // Prefer one with different merge or empty outcome than best
  const clearContrast = sorted.find(
    (e) => e.immediateMerges < best.immediateMerges || e.emptyAfter < best.emptyAfter,
  );
  return clearContrast ?? sorted[0];
}

function buildDistractorReason(
  best: CoachDirectionEval,
  distractor: CoachDirectionEval | null,
  maxTile: Tile | null,
  corner: CornerId,
): string {
  if (!distractor) return '这一步已经是最稳妥的选择啦！';
  const cornerLabel = CORNER_LABELS[corner];
  const maxDessert = maxTile ? `${maxTile.value} ${getDessertTier(maxTile.value).name}` : '大蛋糕';

  if (distractor.leavesAnchor) {
    return `如果${DIRECTION_LABELS[distractor.direction]}，${maxDessert}就会滑离${cornerLabel}王座，小糖豆很容易钻进去捣乱哦！再想想另一个方向？`;
  }
  if (best.emptyAfter > distractor.emptyAfter) {
    return `如果${DIRECTION_LABELS[distractor.direction]}，腾出的空盘子比另一个方向少（只剩 ${distractor.emptyAfter} 个空位），烤盘会更挤哦！再试试另一个吧～`;
  }
  if (best.immediateMerges > distractor.immediateMerges) {
    return `${DIRECTION_LABELS[distractor.direction]}这一步没能把能合体的甜点凑一起，再看看另一个方向能不能顺手翻倍？`;
  }
  return `${DIRECTION_LABELS[distractor.direction]}会让队形变乱一点，再对比看看哪个方向能让大甜点排得更整齐！`;
}

/**
 * Generates a 3-stage spoiler-free Bear Coach hint for the current board.
 */
export function generateCoachHint(
  tiles: readonly Tile[],
  size: number,
  corner: CornerId,
): CoachHint | null {
  const all = evaluateAllDirections(tiles, size, corner);
  const legals = ALL_DIRECTIONS.map((d) => all[d]).filter((item) => item.evalData.changed);
  if (legals.length === 0) return null;

  legals.sort((a, b) => b.evalData.totalScore - a.evalData.totalScore);
  const bestEntry = legals[0];
  const best = bestEntry.evalData;
  const bestSim = bestEntry.sim;
  const otherLegals = legals.slice(1).map((item) => item.evalData);
  const distractor = pickDistractor(best, otherLegals);

  const currentEmpty = size * size - tiles.length;
  const strategy = pickStrategy(currentEmpty, best, bestSim, otherLegals);
  const maxTile = getMaxTile(tiles);
  const cornerLabel = CORNER_LABELS[corner];
  const anchorCoord = getAnchorCoord(size, corner);

  // Pick 1–3 focus cells for Stage 1 spotlight (without revealing direction!)
  const focusCoords: GridCoord[] = [];
  if (bestSim.merges.length > 0) {
    const topMerge = bestSim.merges.reduce((a, b) => (b.resultValue > a.resultValue ? b : a));
    for (const srcId of topMerge.fromTileIds) {
      const srcTile = tiles.find((t) => t.id === srcId);
      if (srcTile) focusCoords.push({ row: srcTile.row, col: srcTile.col });
    }
  }
  if (maxTile && maxTile.value >= 8) {
    focusCoords.push({ row: maxTile.row, col: maxTile.col });
  }
  if (focusCoords.length === 0) {
    focusCoords.push(anchorCoord);
  }
  const focusCells = dedupeCoords(focusCoords).slice(0, 3);

  const topMerge =
    bestSim.merges.length > 0
      ? bestSim.merges.reduce((a, b) => (b.resultValue > a.resultValue ? b : a))
      : null;
  const maxName = maxTile ? `${maxTile.value} ${getDessertTier(maxTile.value).name}` : '最大甜点';

  let spotlightPrompt = '';
  let revealExplanation = '';
  if (strategy.id === 'free-space') {
    spotlightPrompt = `烤盘只剩 ${currentEmpty} 个空位啦！快看看亮起金圈的同款甜点，往哪个方向滑能立刻合并并腾出最多空盘子？`;
    revealExplanation = `推荐${DIRECTION_LABELS[best.direction]}！这一步立刻腾出 ${best.emptyAfter} 个空位，救回呼吸空间${topMerge ? `，还顺手合出 ${topMerge.formula}` : ''}！`;
  } else if (strategy.id === 'protect-corner') {
    spotlightPrompt = `先盯住亮圈的 ${maxName} 和${cornerLabel}王座！想想看：往哪边滑既能让大蛋糕稳坐王座不跑掉，又能把旁边甜点理顺？`;
    revealExplanation = `推荐${DIRECTION_LABELS[best.direction]}！大蛋糕稳稳守在${cornerLabel}王座，绝不给小糖豆偷家的机会${topMerge ? `，同时完成 ${topMerge.formula}` : ''}！`;
  } else if (strategy.id === 'chain-merge' && topMerge) {
    spotlightPrompt = `哇，盘面上藏着“一箭双雕”的好机会！看看亮圈的甜点们，往哪边滑能一口气同时合并 ${bestSim.merges.length} 组？`;
    revealExplanation = `推荐${DIRECTION_LABELS[best.direction]}！一步同时触发 ${bestSim.merges.length} 组合并（最大 ${topMerge.formula}），既涨分又腾空！`;
  } else if (strategy.id === 'setup-two-step') {
    spotlightPrompt = `这一步先不急着乱滑哦！看看亮圈的大甜点，往哪个方向先排好队，下一步就能烤出 ${best.twoStepBestMerge} 大甜点？`;
    revealExplanation = `推荐${DIRECTION_LABELS[best.direction]}！这一步先把队形对齐，下一步就有机会合出 ${best.twoStepBestMerge} 啦，这就是“往前多想一步”！`;
  } else if (topMerge) {
    const tier = getDessertTier(topMerge.resultValue);
    spotlightPrompt = `瞧瞧亮起金圈的两块 ${topMerge.sourceValue}，往哪个方向滑能让它们碰头合体变成 ${topMerge.resultValue} ${tier.name}，还能保持好队形？`;
    revealExplanation = `推荐${DIRECTION_LABELS[best.direction]}！完成 ${topMerge.formula}，烤出香喷喷的 ${tier.name}，队形依然整齐！`;
  } else {
    spotlightPrompt = `看看亮起金圈的大甜点和${cornerLabel}方向，往哪边滑能让甜点们靠边排整齐？`;
    revealExplanation = `推荐${DIRECTION_LABELS[best.direction]}！把甜点顺着${cornerLabel}王座靠边排好队，下一步更容易连消！`;
  }

  // Deterministic ordering for 2-choice quiz options so React doesn't shuffle between renders
  const boardChecksum = tiles.reduce((sum, t) => sum + t.value * (t.row * 5 + t.col + 1), 0);
  const quizOptions: Direction[] = distractor
    ? boardChecksum % 2 === 0
      ? [best.direction, distractor.direction]
      : [distractor.direction, best.direction]
    : [best.direction];

  const quizQuestion = distractor
    ? `考考小烘焙师：对比「${DIRECTION_LABELS[quizOptions[0]]}」和「${DIRECTION_LABELS[quizOptions[1]]}」，哪一个更聪明？（看王座 → 算合并 → 留空位）`
    : `盘面现在只有「${DIRECTION_LABELS[best.direction]}」能滑动，大胆滑出这一步吧！`;

  const evaluations = Object.fromEntries(ALL_DIRECTIONS.map((d) => [d, all[d].evalData])) as Record<
    Direction,
    CoachDirectionEval
  >;

  return {
    bestDirection: best.direction,
    distractorDirection: distractor ? distractor.direction : null,
    strategyId: strategy.id,
    strategyName: strategy.name,
    focusCells,
    spotlightPrompt,
    quizQuestion,
    quizOptions,
    distractorReason: buildDistractorReason(best, distractor, maxTile, corner),
    revealExplanation,
    formulaHighlight: topMerge ? topMerge.formula : null,
    evaluations,
  };
}
