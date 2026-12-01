import type {
  CornerId,
  DessertTier,
  DifficultyId,
  DifficultyPreset,
  DifficultyStats,
  Direction,
  GameSettings,
  GameStats,
} from './types';

export const ALL_DIRECTIONS: readonly Direction[] = ['up', 'down', 'left', 'right'];

export const DIRECTION_LABELS: Record<Direction, string> = {
  up: '向上滑',
  down: '向下滑',
  left: '向左滑',
  right: '向右滑',
};

export const DIRECTION_ARROWS: Record<Direction, string> = {
  up: '↑',
  down: '↓',
  left: '←',
  right: '→',
};

export const CORNER_LABELS: Record<CornerId, string> = {
  'bottom-left': '左下角',
  'bottom-right': '右下角',
  'top-left': '左上角',
  'top-right': '右上角',
};

export const DIFFICULTY_PRESETS: readonly DifficultyPreset[] = [
  {
    id: 'starter-128',
    name: '甜蜜起步 3×3',
    shortName: '启蒙 128',
    size: 3,
    targetValue: 128,
    fourSpawnChance: 0.05,
    description: '3×3 小烤盘，2–3 分钟烤出 128 焦糖布丁塔，最适合刚上手！',
    recommendedForKids: true,
  },
  {
    id: 'starter-256',
    name: '进阶小盘 3×3',
    shortName: '小盘 256',
    size: 3,
    targetValue: 256,
    fourSpawnChance: 0.1,
    description: '3×3 空间更紧凑，锻炼角落锚定与步步腾空的硬功夫。',
  },
  {
    id: 'classic-512',
    name: '甜点学徒 4×4',
    shortName: '经典 512',
    size: 4,
    targetValue: 512,
    fourSpawnChance: 0.1,
    description: '进入经典 4×4 大烤盘，冲刺 512 奶油水果塔！',
  },
  {
    id: 'classic-1024',
    name: '魔法烘焙师 4×4',
    shortName: '进阶 1024',
    size: 4,
    targetValue: 1024,
    fourSpawnChance: 0.1,
    description: '运用蛇形阶梯与多米诺连消，解锁 1024 星空皇冠蛋糕。',
  },
  {
    id: 'classic-2048',
    name: '传说 2048',
    shortName: '传说 2048',
    size: 4,
    targetValue: 2048,
    fourSpawnChance: 0.1,
    description: '标准经典 2048 终极挑战，烤出终极彩虹城堡蛋糕！',
  },
];

export const DIFFICULTY_MAP: Record<DifficultyId, DifficultyPreset> = Object.fromEntries(
  DIFFICULTY_PRESETS.map((preset) => [preset.id, preset]),
) as Record<DifficultyId, DifficultyPreset>;

export const DESSERT_TIERS: readonly DessertTier[] = [
  {
    value: 2,
    exponent: 1,
    name: '牛奶糖豆',
    englishName: 'Milk Sugar Drops',
    sugarDrops: 1,
    assetPath: '/assets/desserts/tier-2.png',
    mathFact: '2 是最小也是最重要的偶数起点，两颗糖豆碰一起就开始魔法翻倍啦！',
    shortTag: '2¹',
  },
  {
    value: 4,
    exponent: 2,
    name: '黄油小曲奇',
    englishName: 'Butter Cookie',
    sugarDrops: 2,
    assetPath: '/assets/desserts/tier-4.png',
    mathFact: '2 + 2 = 4，就像正方形的四条边，只要 2 颗糖豆就能烤成香脆曲奇！',
    shortTag: '2²',
  },
  {
    value: 8,
    exponent: 3,
    name: '蜜桃马卡龙',
    englishName: 'Peach Macaron',
    sugarDrops: 4,
    assetPath: '/assets/desserts/tier-8.png',
    mathFact: '4 + 4 = 8，就像小章鱼的 8 条触手，里面藏着 4 颗糖豆的能量！',
    shortTag: '2³',
  },
  {
    value: 16,
    exponent: 4,
    name: '橘子甜甜圈',
    englishName: 'Orange Donut',
    sugarDrops: 8,
    assetPath: '/assets/desserts/tier-16.png',
    mathFact: '8 + 8 = 16，刚好等于经典 4×4 大烤盘里的全部格子数量（4 × 4 = 16）！',
    shortTag: '2⁴',
  },
  {
    value: 32,
    exponent: 5,
    name: '草莓纸杯蛋糕',
    englishName: 'Strawberry Cupcake',
    sugarDrops: 16,
    assetPath: '/assets/desserts/tier-32.png',
    mathFact: '16 + 16 = 32，国际象棋里黑白两队棋子加起来刚好也是 32 枚！',
    shortTag: '2⁵',
  },
  {
    value: 64,
    exponent: 6,
    name: '覆盆子圣代',
    englishName: 'Raspberry Sundae',
    sugarDrops: 32,
    assetPath: '/assets/desserts/tier-64.png',
    mathFact: '32 + 32 = 64，一整张国际象棋棋盘的 8 × 8 正好有 64 个黑白格子！',
    shortTag: '2⁶',
  },
  {
    value: 128,
    exponent: 7,
    name: '焦糖布丁塔',
    englishName: 'Caramel Pudding Tart',
    sugarDrops: 64,
    assetPath: '/assets/desserts/tier-128.png',
    mathFact: '64 + 64 = 128，把 2 连续翻倍 7 次就能烤出它，感受倍增的力量了吗？',
    shortTag: '2⁷',
  },
  {
    value: 256,
    exponent: 8,
    name: '抹茶千层蛋糕',
    englishName: 'Matcha Mille-Crepe',
    sugarDrops: 128,
    assetPath: '/assets/desserts/tier-256.png',
    mathFact: '128 + 128 = 256，电脑里 1 个字节正好可以表示 256 种不同的秘密信号！',
    shortTag: '2⁸',
  },
  {
    value: 512,
    exponent: 9,
    name: '奶油水果塔',
    englishName: 'Berry Cream Tart',
    sugarDrops: 256,
    assetPath: '/assets/desserts/tier-512.png',
    mathFact: '256 + 256 = 512，相当于整整 256 颗小糖豆一步步汇聚而成的超级水果塔！',
    shortTag: '2⁹',
  },
  {
    value: 1024,
    exponent: 10,
    name: '星空皇冠蛋糕',
    englishName: 'Starry Crown Cake',
    sugarDrops: 512,
    assetPath: '/assets/desserts/tier-1024.png',
    mathFact: '512 + 512 = 1024，离 1000 只多 24，是计算机世界最爱用的“魔法一千”！',
    shortTag: '2¹⁰',
  },
  {
    value: 2048,
    exponent: 11,
    name: '彩虹城堡蛋糕',
    englishName: 'Rainbow Castle Cake',
    sugarDrops: 1024,
    assetPath: '/assets/desserts/tier-2048.png',
    mathFact: '1024 + 1024 = 2048，连续 11 次翻倍的终极杰作，你是真正的倍增数学大师！',
    shortTag: '2¹¹',
  },
];

const DESSERT_MAP = new Map<number, DessertTier>(DESSERT_TIERS.map((tier) => [tier.value, tier]));

export function getDessertTier(value: number): DessertTier {
  const exact = DESSERT_MAP.get(value);
  if (exact) return exact;
  const exponent = Math.max(12, Math.round(Math.log2(Math.max(2, value))));
  return {
    value,
    exponent,
    name: '星河传说蛋糕',
    englishName: 'Galactic Legend Cake',
    sugarDrops: Math.floor(value / 2),
    assetPath: '/assets/desserts/tier-2048.png',
    mathFact: `${value / 2} + ${value / 2} = ${value}，你已经超越了 2048，正在探索 2 的 ${exponent} 次方宇宙！`,
    shortTag: `2^${exponent}`,
  };
}

export function createEmptyDifficultyStats(): DifficultyStats {
  return {
    gamesPlayed: 0,
    totalWins: 0,
    independentWins: 0,
    bestScore: 0,
    bestIndependentScore: 0,
    highestTile: 0,
  };
}

export function createDefaultStats(): GameStats {
  return {
    byDifficulty: {
      'starter-128': createEmptyDifficultyStats(),
      'starter-256': createEmptyDifficultyStats(),
      'classic-512': createEmptyDifficultyStats(),
      'classic-1024': createEmptyDifficultyStats(),
      'classic-2048': createEmptyDifficultyStats(),
    },
    totalMerges: 0,
    maxMergesInOneMove: 0,
    maxMergeStreak: 0,
    throneKeeperWins: 0,
    eagleEyeWins: 0,
  };
}

export const DEFAULT_SETTINGS: GameSettings = {
  experienceMode: 'kids',
  theme: 'light',
  difficulty: 'starter-128',
  anchorCorner: 'bottom-left',
  previewEnabled: true,
  soundEnabled: true,
  showFormulaBubbles: true,
  showEvolutionLadder: true,
};
