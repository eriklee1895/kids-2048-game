import type { BadgeDefinition, BadgeId, BadgeProgress, GameStats } from './types';

export const BADGE_DEFINITIONS: readonly BadgeDefinition[] = [
  {
    id: 'apprentice',
    name: '甜点学徒',
    title: '魔法烘焙第一步',
    description: '完成任意 1 局达标胜利，或通关 1 道烘焙道馆关卡。',
    habitEncouraged: '迈出理解 2048 规则的第一步',
    assetPath: '/assets/badges/badge-apprentice.png',
  },
  {
    id: 'eagle-eye',
    name: '火眼金睛',
    title: '独立心算小天才',
    description: '关闭「先看再滑」预览、零提示、零撤回，独立达成任意难度目标。',
    habitEncouraged: '用大脑独立推演全局与走向',
    assetPath: '/assets/badges/badge-eagle-eye.png',
  },
  {
    id: 'domino-wizard',
    name: '多米诺魔法师',
    title: '连消烘焙大师',
    description: '单步同时合并至少 2 组甜点，或连续 3 步触发合并连击。',
    habitEncouraged: '排好阶梯队形触发连环合并',
    assetPath: '/assets/badges/badge-domino-wizard.png',
  },
  {
    id: 'throne-keeper',
    name: '王座守护者',
    title: '角落锚定专家',
    description: '单局 80% 以上步数将最大甜点守在王座角落，且本局合成 ≥ 128。',
    habitEncouraged: '养成稳守大蛋糕王座的战略意识',
    assetPath: '/assets/badges/badge-throne-keeper.png',
  },
  {
    id: 'dojo-master',
    name: '道馆小宗师',
    title: '残局破阵高手',
    description: '在「烘焙道馆」中成功通关至少 6 道精选残局。',
    habitEncouraged: '系统掌握核心 2048 思维定式',
    assetPath: '/assets/badges/badge-dojo-master.png',
  },
  {
    id: 'doubling-pro',
    name: '倍增数学家',
    title: '2 的幂探索者',
    description: '在甜点图鉴中解锁至 512 奶油水果塔或更高等级。',
    habitEncouraged: '感受指数倍增的数学魅力',
    assetPath: '/assets/badges/badge-doubling-pro.png',
  },
];

export interface BadgeEvaluationInput {
  stats: GameStats;
  unlockedTiers: readonly number[];
  completedPuzzles: readonly string[];
  alreadyUnlocked: readonly BadgeId[];
}

export function evaluateBadges(input: BadgeEvaluationInput): {
  unlockedIds: BadgeId[];
  newlyUnlocked: BadgeDefinition[];
  progressList: BadgeProgress[];
} {
  const { stats, unlockedTiers, completedPuzzles, alreadyUnlocked } = input;
  const totalWins = Object.values(stats.byDifficulty).reduce((sum, s) => sum + s.totalWins, 0);
  const highestTier = unlockedTiers.reduce((max, v) => Math.max(max, v), 0);
  const prevSet = new Set<BadgeId>(alreadyUnlocked);
  const unlockedSet = new Set<BadgeId>(alreadyUnlocked);
  const progressList: BadgeProgress[] = [];

  for (const def of BADGE_DEFINITIONS) {
    let met = false;
    let progressText = '';

    switch (def.id) {
      case 'apprentice': {
        const done = totalWins + completedPuzzles.length;
        met = done >= 1;
        progressText = met ? '已达成' : `${done} / 1 场胜利或道馆关卡`;
        break;
      }
      case 'eagle-eye': {
        met = stats.eagleEyeWins >= 1;
        progressText = met ? '已达成' : `${stats.eagleEyeWins} / 1 局关闭预览独立达标`;
        break;
      }
      case 'domino-wizard': {
        met = stats.maxMergesInOneMove >= 2 || stats.maxMergeStreak >= 3;
        progressText = met
          ? '已达成'
          : `单步最多 ${stats.maxMergesInOneMove}/2 组 · 连击 ${stats.maxMergeStreak}/3 步`;
        break;
      }
      case 'throne-keeper': {
        met = stats.throneKeeperWins >= 1;
        progressText = met ? '已达成' : `${stats.throneKeeperWins} / 1 局守王座 ≥ 80% 且合出 128`;
        break;
      }
      case 'dojo-master': {
        met = completedPuzzles.length >= 6;
        progressText = met
          ? `已通关 ${completedPuzzles.length} / 12 关`
          : `${completedPuzzles.length} / 6 关`;
        break;
      }
      case 'doubling-pro': {
        met = highestTier >= 512;
        progressText = met
          ? `最高已解锁 ${highestTier}`
          : `当前最高 ${highestTier || 2} / 目标 512`;
        break;
      }
    }

    const unlocked = prevSet.has(def.id) || met;
    if (unlocked) unlockedSet.add(def.id);
    progressList.push({
      definition: def,
      unlocked,
      progressText: unlocked ? '已点亮 ✨' : progressText,
    });
  }

  const newlyUnlocked = BADGE_DEFINITIONS.filter(
    (def) => unlockedSet.has(def.id) && !prevSet.has(def.id),
  );

  return {
    unlockedIds: Array.from(unlockedSet),
    newlyUnlocked,
    progressList,
  };
}
