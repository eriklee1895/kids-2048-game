export type Direction = 'up' | 'down' | 'left' | 'right';

export type CornerId = 'bottom-left' | 'bottom-right' | 'top-left' | 'top-right';

export type ExperienceMode = 'kids' | 'standard';

export type ThemeMode = 'light' | 'dark';

export type DifficultyId =
  | 'starter-128'
  | 'starter-256'
  | 'classic-512'
  | 'classic-1024'
  | 'classic-2048';

export type GameStatus = 'playing' | 'won' | 'endless' | 'stuck';

export interface GridCoord {
  row: number;
  col: number;
}

export interface Tile {
  id: number;
  value: number;
  row: number;
  col: number;
  isNew?: boolean;
  mergedFrom?: [number, number];
}

export interface MoveTransition {
  tileId: number;
  fromRow: number;
  fromCol: number;
  toRow: number;
  toCol: number;
  value: number;
  willMerge: boolean;
}

export interface MergeEvent {
  row: number;
  col: number;
  sourceValue: number;
  resultValue: number;
  fromTileIds: [number, number];
  newTileId: number;
  formula: string;
}

export interface MoveSimulation {
  direction: Direction;
  changed: boolean;
  nextTiles: Tile[];
  transitions: MoveTransition[];
  merges: MergeEvent[];
  scoreGain: number;
  emptyCountAfter: number;
  maxTileValue: number;
  anchorPreserved: boolean;
  leavesAnchorCorner: boolean;
}

export interface DifficultyPreset {
  id: DifficultyId;
  name: string;
  shortName: string;
  size: 3 | 4;
  targetValue: number;
  fourSpawnChance: number;
  description: string;
  recommendedForKids?: boolean;
}

export interface DessertTier {
  value: number;
  exponent: number;
  name: string;
  englishName: string;
  sugarDrops: number;
  assetPath: string;
  mathFact: string;
  shortTag: string;
}

export type CoachStrategyId =
  | 'protect-corner'
  | 'chain-merge'
  | 'free-space'
  | 'setup-two-step'
  | 'double-merge';

export type CoachStage = 'spotlight' | 'quiz' | 'reveal';

export interface CoachDirectionEval {
  direction: Direction;
  changed: boolean;
  totalScore: number;
  immediateMerges: number;
  scoreGain: number;
  emptyAfter: number;
  anchorKept: boolean;
  leavesAnchor: boolean;
  twoStepBestMerge: number;
  summaryText: string;
}

export interface CoachHint {
  bestDirection: Direction;
  distractorDirection: Direction | null;
  strategyId: CoachStrategyId;
  strategyName: string;
  focusCells: GridCoord[];
  spotlightPrompt: string;
  quizQuestion: string;
  quizOptions: Direction[];
  distractorReason: string;
  revealExplanation: string;
  formulaHighlight: string | null;
  evaluations: Record<Direction, CoachDirectionEval>;
}

export type DojoBelt = 'beginner' | 'intermediate' | 'master';

export type DojoGoal =
  | { kind: 'reach-tile'; targetValue: number }
  | { kind: 'reach-tile-and-anchor'; targetValue: number; anchorCorner: CornerId }
  | {
      kind: 'keep-anchor-and-reach';
      anchorValue: number;
      anchorCorner: CornerId;
      targetValue: number;
    }
  | { kind: 'merge-pairs-in-one'; minMerges: number }
  | { kind: 'free-empty-cells'; minEmpty: number }
  | { kind: 'clear-value-and-reach'; clearValue: number; targetValue: number };

export interface DojoSpawnStep {
  row: number;
  col: number;
  value: number;
}

export interface DojoPuzzle {
  id: string;
  number: number;
  belt: DojoBelt;
  beltName: string;
  title: string;
  subtitle: string;
  goalText: string;
  size: 3 | 4;
  maxMoves: number;
  anchorCorner: CornerId;
  initialGrid: number[][];
  goal: DojoGoal;
  spawnScript?: DojoSpawnStep[];
  tip: string;
  lessonId: string;
  solution: Direction[];
}

export type BadgeId =
  | 'apprentice'
  | 'eagle-eye'
  | 'domino-wizard'
  | 'throne-keeper'
  | 'dojo-master'
  | 'doubling-pro';

export interface BadgeDefinition {
  id: BadgeId;
  name: string;
  title: string;
  description: string;
  habitEncouraged: string;
  assetPath: string;
}

export interface BadgeProgress {
  definition: BadgeDefinition;
  unlocked: boolean;
  progressText: string;
}

export interface DifficultyStats {
  gamesPlayed: number;
  totalWins: number;
  independentWins: number;
  bestScore: number;
  bestIndependentScore: number;
  highestTile: number;
}

export interface GameStats {
  byDifficulty: Record<DifficultyId, DifficultyStats>;
  totalMerges: number;
  maxMergesInOneMove: number;
  maxMergeStreak: number;
  throneKeeperWins: number;
  eagleEyeWins: number;
}

export interface GameSettings {
  experienceMode: ExperienceMode;
  theme: ThemeMode;
  difficulty: DifficultyId;
  anchorCorner: CornerId;
  previewEnabled: boolean;
  soundEnabled: boolean;
  showFormulaBubbles: boolean;
  showEvolutionLadder: boolean;
}

export interface PersistedData {
  version: 1;
  settings: GameSettings;
  stats: GameStats;
  unlockedTiers: number[];
  completedPuzzles: string[];
  unlockedBadges: BadgeId[];
}
