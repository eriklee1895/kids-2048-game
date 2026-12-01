import { getAnchorCoord, getEmptyCells, getMaxTileValue } from './board';
import type { DojoGoal, DojoPuzzle, MoveSimulation, Tile } from './types';

export const DOJO_PUZZLES: readonly DojoPuzzle[] = [
  // ==================== 入门段 · 懂规则（1–4 关，3×3） ====================
  {
    id: 'dojo-01',
    number: 1,
    belt: 'beginner',
    beltName: '入门段 · 懂规则',
    title: '第一次合体',
    subtitle: '感受整个烤盘一起滑动，烤出第一块黄油小曲奇',
    goalText: '1 步内合成 4（黄油小曲奇）',
    size: 3,
    maxMoves: 1,
    anchorCorner: 'bottom-left',
    initialGrid: [
      [0, 0, 0],
      [2, 0, 2],
      [0, 0, 0],
    ],
    goal: { kind: 'reach-tile', targetValue: 4 },
    tip: '向左或向右滑，两颗牛奶糖豆会顺着烤盘滑到一起变成 2 + 2 = 4！',
    lessonId: 'rule-gravity',
    solution: ['left'],
  },
  {
    id: 'dojo-02',
    number: 2,
    belt: 'beginner',
    beltName: '入门段 · 懂规则',
    title: '一次只合一对',
    subtitle: '亲眼验证为什么 [2, 2, 4] 不会一步直接变成 8',
    goalText: '2 步内合成 8（蜜桃马卡龙）',
    size: 3,
    maxMoves: 2,
    anchorCorner: 'bottom-left',
    initialGrid: [
      [0, 0, 0],
      [0, 0, 0],
      [2, 2, 4],
    ],
    goal: { kind: 'reach-tile', targetValue: 8 },
    tip: '每块甜点一回合只能合体一次！先左滑变成 [4, 4]，再左滑一次就能烤出 8！',
    lessonId: 'rule-one-merge',
    solution: ['left', 'left'],
  },
  {
    id: 'dojo-03',
    number: 3,
    belt: 'beginner',
    beltName: '入门段 · 懂规则',
    title: '选对方向双丰收',
    subtitle: '先观察全盘，找出能同时合并两组的聪明方向',
    goalText: '1 步内同时合并 2 组甜点',
    size: 3,
    maxMoves: 1,
    anchorCorner: 'bottom-left',
    initialGrid: [
      [4, 0, 4],
      [0, 8, 0],
      [2, 0, 2],
    ],
    goal: { kind: 'merge-pairs-in-one', minMerges: 2 },
    tip: '上下滑谁也碰不到，试试左右方向，看看是不是 4+4 和 2+2 一起合体？',
    lessonId: 'rule-gravity',
    solution: ['left'],
  },
  {
    id: 'dojo-04',
    number: 4,
    belt: 'beginner',
    beltName: '入门段 · 懂规则',
    title: '三步烤出甜甜圈',
    subtitle: '连贯体验 2 → 4 → 8 → 16 的奇妙倍增之旅',
    goalText: '3 步内合成 16（橘子甜甜圈）',
    size: 3,
    maxMoves: 3,
    anchorCorner: 'bottom-right',
    initialGrid: [
      [0, 0, 8],
      [0, 4, 0],
      [2, 2, 0],
    ],
    goal: { kind: 'reach-tile', targetValue: 16 },
    tip: '先把下面的 2+2 往右滑对齐最右边那一列，再连续向下滑两次！',
    lessonId: 'rule-space',
    solution: ['right', 'down', 'down'],
  },

  // ==================== 进阶段 · 学排兵（5–8 关，4×4） ====================
  {
    id: 'dojo-05',
    number: 5,
    belt: 'intermediate',
    beltName: '进阶段 · 学排兵',
    title: '大蛋糕坐上王座',
    subtitle: '把最大甜点合体并稳稳请进左下角王座',
    goalText: '2 步内合成 64 并坐上左下角王座',
    size: 4,
    maxMoves: 2,
    anchorCorner: 'bottom-left',
    initialGrid: [
      [0, 0, 0, 0],
      [0, 32, 0, 0],
      [0, 16, 16, 0],
      [0, 0, 0, 0],
    ],
    goal: { kind: 'reach-tile-and-anchor', targetValue: 64, anchorCorner: 'bottom-left' },
    tip: '先向左滑合出第二块 32 并贴紧左墙，再向下滑让 64 稳坐左下王座！',
    lessonId: 'strategy-throne',
    solution: ['left', 'down'],
  },
  {
    id: 'dojo-06',
    number: 6,
    belt: 'intermediate',
    beltName: '进阶段 · 学排兵',
    title: '别让小糖豆偷家',
    subtitle: '千万别把大蛋糕滑离左下王座，否则新糖豆会占角！',
    goalText: '2 步内合成 16 且 64 始终稳守左下角',
    size: 4,
    maxMoves: 2,
    anchorCorner: 'bottom-left',
    initialGrid: [
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [4, 4, 8, 0],
      [64, 4, 2, 0],
    ],
    spawnScript: [
      { row: 3, col: 0, value: 2 },
      { row: 3, col: 0, value: 2 },
    ],
    goal: {
      kind: 'keep-anchor-and-reach',
      anchorValue: 64,
      anchorCorner: 'bottom-left',
      targetValue: 16,
    },
    tip: '如果向上或向右滑，64 就会离开左下角被小糖豆偷家！连续向左滑就能安全合出 16！',
    lessonId: 'strategy-throne',
    solution: ['left', 'left'],
  },
  {
    id: 'dojo-07',
    number: 7,
    belt: 'intermediate',
    beltName: '进阶段 · 学排兵',
    title: '多米诺连环烘焙',
    subtitle: '沿着 32-16-8-4-4 阶梯滚雪球，体验超爽连消！',
    goalText: '4 步内一路连消合成 64（覆盆子圣代）',
    size: 4,
    maxMoves: 4,
    anchorCorner: 'bottom-left',
    initialGrid: [
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 4],
      [32, 16, 8, 4],
    ],
    goal: { kind: 'reach-tile', targetValue: 64 },
    tip: '先向下滑点燃第一张多米诺（4+4=8），然后一路向左连环合体！',
    lessonId: 'strategy-snake',
    solution: ['down', 'left', 'left', 'left'],
  },
  {
    id: 'dojo-08',
    number: 8,
    belt: 'intermediate',
    beltName: '进阶段 · 学排兵',
    title: '解救夹缝小糖豆',
    subtitle: '两块 16 中间卡了一颗小糖豆，想办法把它救出来！',
    goalText: '2 步内消除所有 2 并合成 32',
    size: 4,
    maxMoves: 2,
    anchorCorner: 'top-left',
    initialGrid: [
      [4, 0, 8, 0],
      [0, 0, 0, 0],
      [0, 2, 0, 0],
      [16, 2, 16, 0],
    ],
    goal: { kind: 'clear-value-and-reach', clearValue: 2, targetValue: 32 },
    tip: '先向上滑！上面的 4 和 8 会拦住 16，而两颗 2 会合体冲到最顶层，让两块 16 面对面！',
    lessonId: 'strategy-lookahead',
    solution: ['up', 'left'],
  },

  // ==================== 高手段 · 练前瞻（9–12 关，4×4） ====================
  {
    id: 'dojo-09',
    number: 9,
    belt: 'master',
    beltName: '高手段 · 练前瞻',
    title: '先排队，再合体',
    subtitle: '忍住随手乱合 2+2 的冲动，先对齐两块大蛋糕！',
    goalText: '2 步内合成 64（覆盆子圣代）',
    size: 4,
    maxMoves: 2,
    anchorCorner: 'bottom-left',
    initialGrid: [
      [0, 0, 0, 32],
      [2, 2, 0, 0],
      [0, 0, 0, 0],
      [0, 32, 0, 0],
    ],
    goal: { kind: 'reach-tile', targetValue: 64 },
    tip: '如果先向左或向右合 2+2，合出的 4 会卡在两块 32 中间！先向下滑把两块 32 排到同一行！',
    lessonId: 'strategy-lookahead',
    solution: ['down', 'left'],
  },
  {
    id: 'dojo-10',
    number: 10,
    belt: 'master',
    beltName: '高手段 · 练前瞻',
    title: '满盘大营救',
    subtitle: '烤盘只剩 1 个空位了，找出唯一能大腾空的保命方向！',
    goalText: '1 步内把空位腾出到至少 4 格',
    size: 4,
    maxMoves: 1,
    anchorCorner: 'bottom-left',
    initialGrid: [
      [2, 4, 8, 0],
      [4, 8, 16, 32],
      [2, 2, 4, 4],
      [8, 8, 16, 64],
    ],
    goal: { kind: 'free-empty-cells', minEmpty: 4 },
    tip: '先用「先看再滑」对比四个方向：哪个方向能同时触发 3 组合并，瞬间多出 3 个空盘子？',
    lessonId: 'rule-space',
    solution: ['left'],
  },
  {
    id: 'dojo-11',
    number: 11,
    belt: 'master',
    beltName: '高手段 · 练前瞻',
    title: '三步烤出布丁塔',
    subtitle: '综合运用队列对齐与连续倍增，烤出 128 焦糖布丁塔！',
    goalText: '3 步内合成 128（焦糖布丁塔）',
    size: 4,
    maxMoves: 3,
    anchorCorner: 'bottom-left',
    initialGrid: [
      [0, 0, 0, 0],
      [0, 0, 32, 0],
      [0, 16, 16, 0],
      [64, 0, 0, 0],
    ],
    goal: { kind: 'reach-tile', targetValue: 128 },
    tip: '先向左滑把两块 32 和 64 全部排到最左一列，再连续向下滑两次！',
    lessonId: 'strategy-snake',
    solution: ['left', 'down', 'down'],
  },
  {
    id: 'dojo-12',
    number: 12,
    belt: 'master',
    beltName: '高手段 · 练前瞻',
    title: '魔法烘焙师终极试炼',
    subtitle: '守住左下王座，四步滚雪球烤出 256 抹茶千层！',
    goalText: '4 步内合成 256 并稳坐左下角王座',
    size: 4,
    maxMoves: 4,
    anchorCorner: 'bottom-left',
    initialGrid: [
      [0, 0, 0, 16],
      [0, 0, 0, 16],
      [0, 0, 32, 0],
      [128, 64, 0, 0],
    ],
    goal: { kind: 'reach-tile-and-anchor', targetValue: 256, anchorCorner: 'bottom-left' },
    tip: '第 1 步先向下滑把底行排成 [128, 64, 32, 32] 完美阶梯，接着连续向左滑三次完成大满贯！',
    lessonId: 'strategy-snake',
    solution: ['down', 'left', 'left', 'left'],
  },
];

export function getDojoPuzzleById(id: string): DojoPuzzle | undefined {
  return DOJO_PUZZLES.find((p) => p.id === id);
}

export function isDojoGoalMet(
  goal: DojoGoal,
  tiles: readonly Tile[],
  size: number,
  lastSim: MoveSimulation | null,
): boolean {
  switch (goal.kind) {
    case 'reach-tile':
      return getMaxTileValue(tiles) >= goal.targetValue;
    case 'reach-tile-and-anchor': {
      const anchor = getAnchorCoord(size, goal.anchorCorner);
      return tiles.some(
        (t) => t.row === anchor.row && t.col === anchor.col && t.value >= goal.targetValue,
      );
    }
    case 'keep-anchor-and-reach': {
      const anchor = getAnchorCoord(size, goal.anchorCorner);
      const anchorOk = tiles.some(
        (t) => t.row === anchor.row && t.col === anchor.col && t.value >= goal.anchorValue,
      );
      const targetOk = tiles.some(
        (t) => (t.row !== anchor.row || t.col !== anchor.col) && t.value >= goal.targetValue,
      );
      return anchorOk && targetOk;
    }
    case 'merge-pairs-in-one':
      return (lastSim?.merges.length ?? 0) >= goal.minMerges;
    case 'free-empty-cells':
      return getEmptyCells(tiles, size).length >= goal.minEmpty;
    case 'clear-value-and-reach': {
      const hasClearedVal = tiles.some((t) => t.value === goal.clearValue);
      const hasTarget = getMaxTileValue(tiles) >= goal.targetValue;
      return !hasClearedVal && hasTarget;
    }
  }
}
