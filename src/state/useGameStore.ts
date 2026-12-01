import { create } from 'zustand';
import { soundEngine } from '../audio/soundEngine';
import { evaluateBadges } from '../engine/badges';
import {
  createInitialBoard,
  getMaxTileValue,
  gridToTiles,
  isMaxTileAtAnchor,
  isStuck,
  simulateMove,
  spawnDeterministicTile,
  spawnRandomTile,
} from '../engine/board';
import { generateCoachHint } from '../engine/coach';
import { DIFFICULTY_MAP } from '../engine/presets';
import { DOJO_PUZZLES, getDojoPuzzleById, isDojoGoalMet } from '../engine/puzzles';
import type {
  BadgeDefinition,
  BadgeId,
  CoachHint,
  CoachStage,
  CornerId,
  DifficultyId,
  Direction,
  DojoPuzzle,
  ExperienceMode,
  GameSettings,
  GameStats,
  GameStatus,
  MergeEvent,
  MoveSimulation,
  MoveTransition,
  ThemeMode,
  Tile,
} from '../engine/types';
import {
  loadPersistedData,
  resetPersistedProgress,
  savePersistedData,
} from '../storage/persistence';

const MAX_UNDO_HISTORY = 20;

export interface BoardSnapshot {
  tiles: Tile[];
  nextTileId: number;
  score: number;
  moveCount: number;
  mergeStreak: number;
  anchorEligibleMoves: number;
  anchorKeptMoves: number;
  status: GameStatus;
  dojoMovesUsed: number;
}

export interface FormulaBubble {
  id: number;
  row: number;
  col: number;
  formula: string;
  resultValue: number;
}

export interface ActiveCoachSession {
  stage: CoachStage;
  hint: CoachHint;
  quizFeedback: 'idle' | 'wrong' | 'correct';
}

export type ActiveModal = 'none' | 'dojo' | 'almanac' | 'classroom' | 'stats' | 'settings';

export interface GameStoreState {
  // Core board state
  size: 3 | 4;
  tiles: Tile[];
  nextTileId: number;
  score: number;
  moveCount: number;
  status: GameStatus;
  lastMerges: MergeEvent[];
  lastMergeTransitions: MoveTransition[];
  moveNonce: number;
  formulaBubbles: FormulaBubble[];
  bubbleCounter: number;

  // Undo & integrity tracking
  history: BoardSnapshot[];
  assisted: boolean;
  usedAnyCoachThisRun: boolean;
  usedUndoThisRun: boolean;
  previewUsedThisRun: boolean;
  mergeStreak: number;
  anchorEligibleMoves: number;
  anchorKeptMoves: number;
  winRecordedThisRun: boolean;
  gameRecordedThisRun: boolean;

  // Interactive kids scaffolds
  previewDirection: Direction | null;
  previewSimulation: MoveSimulation | null;
  coach: ActiveCoachSession | null;
  selfSolveBanner: string | null;
  newlyUnlockedTierModal: number | null;
  newlyUnlockedBadges: BadgeDefinition[];
  invalidMoveShakeNonce: number;

  // Dojo mode
  activeDojoPuzzle: DojoPuzzle | null;
  dojoMovesUsed: number;
  dojoOutcome: 'playing' | 'won' | 'out-of-moves';

  // Persisted data
  settings: GameSettings;
  stats: GameStats;
  unlockedTiers: number[];
  completedPuzzles: string[];
  unlockedBadges: BadgeId[];

  // UI modals
  activeModal: ActiveModal;
  classroomInitialLessonId: string | null;

  // Actions
  move: (direction: Direction) => void;
  setPreviewDirection: (direction: Direction | null) => void;
  undo: () => void;
  newGame: (difficulty?: DifficultyId) => void;
  continueEndless: () => void;
  startDojoPuzzle: (puzzleId: string) => void;
  exitDojoToFreePlay: () => void;
  requestCoachHint: () => void;
  advanceCoachToQuiz: () => void;
  answerCoachQuiz: (chosen: Direction) => void;
  revealCoachAnswer: () => void;
  dismissCoach: () => void;
  dismissSelfSolveBanner: () => void;
  dismissNewTierModal: () => void;
  dismissNewBadgesBanner: () => void;
  setActiveModal: (modal: ActiveModal, lessonId?: string | null) => void;

  // Settings actions
  setExperienceMode: (mode: ExperienceMode) => void;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  setDifficulty: (difficulty: DifficultyId) => void;
  setAnchorCorner: (corner: CornerId) => void;
  setPreviewEnabled: (enabled: boolean) => void;
  toggleSound: () => void;
  setShowFormulaBubbles: (show: boolean) => void;
  setShowEvolutionLadder: (show: boolean) => void;
  resetAllProgress: () => void;
}

const initialPersisted = loadPersistedData();
soundEngine.setEnabled(initialPersisted.settings.soundEnabled);

function createFreshFreePlay(difficultyId: DifficultyId, settings: GameSettings) {
  const preset = DIFFICULTY_MAP[difficultyId];
  const { tiles, nextId } = createInitialBoard(preset.size, preset.fourSpawnChance);
  return {
    size: preset.size,
    tiles,
    nextTileId: nextId,
    score: 0,
    moveCount: 0,
    status: 'playing' as GameStatus,
    lastMerges: [] as MergeEvent[],
    lastMergeTransitions: [] as MoveTransition[],
    formulaBubbles: [] as FormulaBubble[],
    history: [] as BoardSnapshot[],
    assisted: false,
    usedAnyCoachThisRun: false,
    usedUndoThisRun: false,
    previewUsedThisRun: settings.experienceMode === 'kids' && settings.previewEnabled,
    mergeStreak: 0,
    anchorEligibleMoves: 0,
    anchorKeptMoves: 0,
    winRecordedThisRun: false,
    gameRecordedThisRun: false,
    previewDirection: null as Direction | null,
    previewSimulation: null as MoveSimulation | null,
    coach: null as ActiveCoachSession | null,
    selfSolveBanner: null as string | null,
    newlyUnlockedTierModal: null as number | null,
    activeDojoPuzzle: null as DojoPuzzle | null,
    dojoMovesUsed: 0,
    dojoOutcome: 'playing' as const,
  };
}

function persistSlice(state: {
  settings: GameSettings;
  stats: GameStats;
  unlockedTiers: number[];
  completedPuzzles: string[];
  unlockedBadges: BadgeId[];
}) {
  savePersistedData({
    version: 1,
    settings: state.settings,
    stats: state.stats,
    unlockedTiers: state.unlockedTiers,
    completedPuzzles: state.completedPuzzles,
    unlockedBadges: state.unlockedBadges,
  });
}

const initialBoard = createFreshFreePlay(
  initialPersisted.settings.difficulty,
  initialPersisted.settings,
);

export const useGameStore = create<GameStoreState>((set, get) => ({
  ...initialBoard,
  moveNonce: 0,
  bubbleCounter: 1,
  newlyUnlockedBadges: [],
  invalidMoveShakeNonce: 0,

  settings: initialPersisted.settings,
  stats: initialPersisted.stats,
  unlockedTiers: initialPersisted.unlockedTiers,
  completedPuzzles: initialPersisted.completedPuzzles,
  unlockedBadges: initialPersisted.unlockedBadges,

  activeModal: 'none',
  classroomInitialLessonId: null,

  setPreviewDirection: (direction) => {
    const state = get();
    if (!direction) {
      if (state.previewDirection !== null) {
        set({ previewDirection: null, previewSimulation: null });
      }
      return;
    }

    const canPreview =
      state.settings.experienceMode === 'kids' &&
      (state.settings.previewEnabled || state.coach?.stage === 'reveal');
    if (!canPreview) {
      set({ previewDirection: null, previewSimulation: null });
      return;
    }

    const activeCorner = state.activeDojoPuzzle?.anchorCorner ?? state.settings.anchorCorner;
    const sim = simulateMove(
      state.tiles,
      state.size,
      direction,
      activeCorner,
      state.nextTileId + 500,
    );
    set({
      previewDirection: direction,
      previewSimulation: sim,
      previewUsedThisRun: true,
    });
  },

  move: (direction) => {
    const state = get();
    if (state.activeDojoPuzzle && state.dojoOutcome !== 'playing') return;
    if (!state.activeDojoPuzzle && (state.status === 'stuck' || state.status === 'won')) return;

    const activeCorner = state.activeDojoPuzzle?.anchorCorner ?? state.settings.anchorCorner;
    const sim = simulateMove(state.tiles, state.size, direction, activeCorner, state.nextTileId);

    if (!sim.changed) {
      soundEngine.playGentleNudge();
      set({
        previewDirection: null,
        previewSimulation: null,
        invalidMoveShakeNonce: state.invalidMoveShakeNonce + 1,
      });
      return;
    }

    // Check if the child solved the Bear Coach's Stage 1/2 puzzle on their own!
    let selfSolveBanner: string | null = null;
    if (
      state.coach &&
      (state.coach.stage === 'spotlight' || state.coach.stage === 'quiz') &&
      direction === state.coach.hint.bestDirection
    ) {
      selfSolveBanner =
        state.coach.stage === 'spotlight'
          ? '🌟 烘焙直觉满分！小熊只给了一点点提示，最佳方向全是你自己推出来的！'
          : '🎉 推理小能手！你想清楚之后亲手滑出了最聪明的一步！';
      soundEngine.playCoachChime(true);
    }

    const snapshot: BoardSnapshot = {
      tiles: state.tiles.map((t) => ({ ...t })),
      nextTileId: state.nextTileId,
      score: state.score,
      moveCount: state.moveCount,
      mergeStreak: state.mergeStreak,
      anchorEligibleMoves: state.anchorEligibleMoves,
      anchorKeptMoves: state.anchorKeptMoves,
      status: state.status,
      dojoMovesUsed: state.dojoMovesUsed,
    };
    const nextHistory = [...state.history.slice(-(MAX_UNDO_HISTORY - 1)), snapshot];

    let nextTiles = sim.nextTiles;
    let nextTileId = state.nextTileId + sim.merges.length + 1;

    // Spawn next tile (scripted for Dojo if configured, random for free play)
    if (state.activeDojoPuzzle) {
      const scriptEntry = state.activeDojoPuzzle.spawnScript?.[state.dojoMovesUsed];
      if (scriptEntry) {
        const spawned = spawnDeterministicTile(nextTiles, state.size, scriptEntry, nextTileId);
        if (spawned) {
          nextTiles = spawned.tiles;
          nextTileId = spawned.nextId;
        }
      }
    } else {
      const preset = DIFFICULTY_MAP[state.settings.difficulty];
      const spawned = spawnRandomTile(nextTiles, state.size, preset.fourSpawnChance, nextTileId);
      if (spawned) {
        nextTiles = spawned.tiles;
        nextTileId = spawned.nextId;
      }
    }

    const nextScore = state.score + sim.scoreGain;
    const nextMoveCount = state.moveCount + 1;
    const nextMergeStreak = sim.merges.length > 0 ? state.mergeStreak + 1 : 0;

    // Track Royal Throne anchor discipline whenever board has a tile >= 8
    const maxTileAfter = getMaxTileValue(nextTiles);
    let anchorEligibleMoves = state.anchorEligibleMoves;
    let anchorKeptMoves = state.anchorKeptMoves;
    if (maxTileAfter >= 8) {
      anchorEligibleMoves += 1;
      if (isMaxTileAtAnchor(nextTiles, state.size, activeCorner)) {
        anchorKeptMoves += 1;
      }
    }

    // Floating math formula bubbles (e.g. "16 + 16 = 32")
    let bubbleCounter = state.bubbleCounter;
    const formulaBubbles: FormulaBubble[] =
      state.settings.experienceMode === 'kids' && state.settings.showFormulaBubbles
        ? sim.merges.map((m) => ({
            id: bubbleCounter++,
            row: m.row,
            col: m.col,
            formula: m.formula,
            resultValue: m.resultValue,
          }))
        : [];

    // Audio feedback
    if (sim.merges.length > 0) {
      const topMergedVal = sim.merges.reduce((mx, m) => Math.max(mx, m.resultValue), 4);
      soundEngine.playMerge(topMergedVal, sim.merges.length);
    } else {
      soundEngine.playSlide();
    }

    // Track newly unlocked Almanac dessert tiers (only for >= 8 in free play so opening 2/4 don't spam)
    const prevTiers = new Set(state.unlockedTiers);
    let newlyUnlockedTierModal: number | null = state.newlyUnlockedTierModal;
    if (!state.activeDojoPuzzle) {
      for (const m of sim.merges) {
        if (!prevTiers.has(m.resultValue) && m.resultValue <= 2048) {
          prevTiers.add(m.resultValue);
          if (state.settings.experienceMode === 'kids' && m.resultValue >= 8) {
            newlyUnlockedTierModal = m.resultValue;
          }
        }
      }
    }
    const unlockedTiers = Array.from(prevTiers).sort((a, b) => a - b);

    // Clone stats for update
    const stats: GameStats = {
      ...state.stats,
      byDifficulty: { ...state.stats.byDifficulty },
    };
    stats.totalMerges += sim.merges.length;
    stats.maxMergesInOneMove = Math.max(stats.maxMergesInOneMove, sim.merges.length);
    stats.maxMergeStreak = Math.max(stats.maxMergeStreak, nextMergeStreak);

    let nextStatus: GameStatus = state.status;
    let winRecordedThisRun = state.winRecordedThisRun;
    let gameRecordedThisRun = state.gameRecordedThisRun;
    let dojoMovesUsed = state.dojoMovesUsed;
    let dojoOutcome = state.dojoOutcome;
    let completedPuzzles = state.completedPuzzles;

    if (state.activeDojoPuzzle) {
      dojoMovesUsed += 1;
      const goalMet = isDojoGoalMet(state.activeDojoPuzzle.goal, nextTiles, state.size, sim);
      if (goalMet) {
        dojoOutcome = 'won';
        soundEngine.playCelebration();
        if (!completedPuzzles.includes(state.activeDojoPuzzle.id)) {
          completedPuzzles = [...completedPuzzles, state.activeDojoPuzzle.id];
        }
      } else if (
        dojoMovesUsed >= state.activeDojoPuzzle.maxMoves ||
        isStuck(nextTiles, state.size)
      ) {
        dojoOutcome = 'out-of-moves';
        soundEngine.playGentleNudge();
      }
    } else {
      const diffId = state.settings.difficulty;
      const preset = DIFFICULTY_MAP[diffId];
      const diffStats = { ...stats.byDifficulty[diffId] };

      if (!gameRecordedThisRun) {
        diffStats.gamesPlayed += 1;
        gameRecordedThisRun = true;
      }
      diffStats.bestScore = Math.max(diffStats.bestScore, nextScore);
      if (!state.assisted) {
        diffStats.bestIndependentScore = Math.max(diffStats.bestIndependentScore, nextScore);
      }
      diffStats.highestTile = Math.max(diffStats.highestTile, maxTileAfter);

      // Check victory (only on first reaching target; endless continues cleanly)
      if (state.status === 'playing' && maxTileAfter >= preset.targetValue) {
        nextStatus = 'won';
        if (!winRecordedThisRun) {
          winRecordedThisRun = true;
          diffStats.totalWins += 1;
          if (!state.assisted) {
            diffStats.independentWins += 1;
          }
          // Eagle-Eye badge: preview OFF throughout, zero coach hints, zero undo
          if (!state.previewUsedThisRun && !state.usedAnyCoachThisRun && !state.usedUndoThisRun) {
            stats.eagleEyeWins += 1;
          }
          // Throne-Keeper badge: >= 80% anchor adherence + maxTile >= 128
          const ratio = anchorEligibleMoves > 0 ? anchorKeptMoves / anchorEligibleMoves : 0;
          if (maxTileAfter >= 128 && ratio >= 0.8) {
            stats.throneKeeperWins += 1;
          }
        }
        soundEngine.playCelebration();
      } else if (isStuck(nextTiles, state.size)) {
        nextStatus = 'stuck';
        soundEngine.playGentleNudge();
      }

      stats.byDifficulty[diffId] = diffStats;
    }

    const badgeEval = evaluateBadges({
      stats,
      unlockedTiers,
      completedPuzzles,
      alreadyUnlocked: state.unlockedBadges,
    });

    if (badgeEval.newlyUnlocked.length > 0 && nextStatus !== 'won') {
      soundEngine.playCelebration();
    }

    const nextUnlockedBadges = badgeEval.unlockedIds;
    persistSlice({
      settings: state.settings,
      stats,
      unlockedTiers,
      completedPuzzles,
      unlockedBadges: nextUnlockedBadges,
    });

    set({
      tiles: nextTiles,
      nextTileId,
      score: nextScore,
      moveCount: nextMoveCount,
      status: nextStatus,
      lastMerges: sim.merges,
      lastMergeTransitions: sim.transitions.filter((tr) => tr.willMerge),
      moveNonce: state.moveNonce + 1,
      formulaBubbles,
      bubbleCounter,
      history: nextHistory,
      mergeStreak: nextMergeStreak,
      anchorEligibleMoves,
      anchorKeptMoves,
      winRecordedThisRun,
      gameRecordedThisRun,
      previewDirection: null,
      previewSimulation: null,
      coach: null,
      selfSolveBanner,
      newlyUnlockedTierModal: nextStatus === 'won' ? null : newlyUnlockedTierModal,
      newlyUnlockedBadges:
        badgeEval.newlyUnlocked.length > 0
          ? [...state.newlyUnlockedBadges, ...badgeEval.newlyUnlocked]
          : state.newlyUnlockedBadges,
      dojoMovesUsed,
      dojoOutcome,
      stats,
      unlockedTiers,
      completedPuzzles,
      unlockedBadges: nextUnlockedBadges,
    });
  },

  undo: () => {
    const state = get();
    if (state.history.length === 0) return;
    const prev = state.history[state.history.length - 1];
    soundEngine.playUndo();

    set({
      tiles: prev.tiles.map((t) => ({ ...t })),
      nextTileId: prev.nextTileId,
      score: prev.score,
      moveCount: prev.moveCount,
      mergeStreak: prev.mergeStreak,
      anchorEligibleMoves: prev.anchorEligibleMoves,
      anchorKeptMoves: prev.anchorKeptMoves,
      status: prev.status === 'stuck' ? 'playing' : prev.status,
      dojoMovesUsed: prev.dojoMovesUsed,
      dojoOutcome: 'playing',
      history: state.history.slice(0, -1),
      assisted: true,
      usedUndoThisRun: true,
      lastMerges: [],
      lastMergeTransitions: [],
      formulaBubbles: [],
      previewDirection: null,
      previewSimulation: null,
      coach: null,
      selfSolveBanner: null,
    });
  },

  newGame: (difficulty) => {
    const state = get();
    const targetDiff = difficulty ?? state.settings.difficulty;
    const nextSettings =
      difficulty && difficulty !== state.settings.difficulty
        ? { ...state.settings, difficulty: targetDiff }
        : state.settings;

    if (nextSettings !== state.settings) {
      persistSlice({
        settings: nextSettings,
        stats: state.stats,
        unlockedTiers: state.unlockedTiers,
        completedPuzzles: state.completedPuzzles,
        unlockedBadges: state.unlockedBadges,
      });
    }

    set({
      ...createFreshFreePlay(targetDiff, nextSettings),
      settings: nextSettings,
    });
  },

  continueEndless: () => {
    const state = get();
    if (state.status !== 'won') return;
    set({ status: 'endless' });
  },

  startDojoPuzzle: (puzzleId) => {
    const puzzle = getDojoPuzzleById(puzzleId) ?? DOJO_PUZZLES[0];
    const { tiles, nextId } = gridToTiles(puzzle.initialGrid, 1);
    set({
      size: puzzle.size,
      tiles,
      nextTileId: nextId,
      score: 0,
      moveCount: 0,
      status: 'playing',
      lastMerges: [],
      lastMergeTransitions: [],
      formulaBubbles: [],
      history: [],
      assisted: false,
      usedAnyCoachThisRun: false,
      usedUndoThisRun: false,
      mergeStreak: 0,
      anchorEligibleMoves: 0,
      anchorKeptMoves: 0,
      winRecordedThisRun: false,
      gameRecordedThisRun: false,
      previewDirection: null,
      previewSimulation: null,
      coach: null,
      selfSolveBanner: null,
      newlyUnlockedTierModal: null,
      activeDojoPuzzle: puzzle,
      dojoMovesUsed: 0,
      dojoOutcome: 'playing',
      activeModal: 'none',
    });
  },

  exitDojoToFreePlay: () => {
    const state = get();
    set({
      ...createFreshFreePlay(state.settings.difficulty, state.settings),
    });
  },

  requestCoachHint: () => {
    const state = get();
    if (state.status === 'stuck' || (state.activeDojoPuzzle && state.dojoOutcome !== 'playing')) {
      return;
    }
    const activeCorner = state.activeDojoPuzzle?.anchorCorner ?? state.settings.anchorCorner;
    const hint = generateCoachHint(state.tiles, state.size, activeCorner);
    if (!hint) return;
    soundEngine.playCoachChime(false);
    set({
      coach: {
        stage: 'spotlight',
        hint,
        quizFeedback: 'idle',
      },
      usedAnyCoachThisRun: true,
      selfSolveBanner: null,
      previewDirection: null,
      previewSimulation: null,
    });
  },

  advanceCoachToQuiz: () => {
    const state = get();
    if (!state.coach) return;
    soundEngine.playCoachChime(false);
    set({
      coach: {
        ...state.coach,
        stage: 'quiz',
        quizFeedback: 'idle',
      },
      assisted: true,
    });
  },

  answerCoachQuiz: (chosen) => {
    const state = get();
    if (!state.coach || state.coach.stage !== 'quiz') return;
    if (chosen === state.coach.hint.bestDirection) {
      soundEngine.playCoachChime(true);
      const activeCorner = state.activeDojoPuzzle?.anchorCorner ?? state.settings.anchorCorner;
      const sim = simulateMove(
        state.tiles,
        state.size,
        chosen,
        activeCorner,
        state.nextTileId + 500,
      );
      set({
        coach: {
          ...state.coach,
          stage: 'reveal',
          quizFeedback: 'correct',
        },
        assisted: true,
        previewDirection: chosen,
        previewSimulation: sim,
      });
    } else {
      soundEngine.playGentleNudge();
      set({
        coach: {
          ...state.coach,
          quizFeedback: 'wrong',
        },
      });
    }
  },

  revealCoachAnswer: () => {
    const state = get();
    if (!state.coach) return;
    soundEngine.playCoachChime(false);
    const bestDir = state.coach.hint.bestDirection;
    const activeCorner = state.activeDojoPuzzle?.anchorCorner ?? state.settings.anchorCorner;
    const sim = simulateMove(
      state.tiles,
      state.size,
      bestDir,
      activeCorner,
      state.nextTileId + 500,
    );
    set({
      coach: {
        ...state.coach,
        stage: 'reveal',
      },
      assisted: true,
      previewDirection: bestDir,
      previewSimulation: sim,
    });
  },

  dismissCoach: () => {
    set({
      coach: null,
      previewDirection: null,
      previewSimulation: null,
    });
  },

  dismissSelfSolveBanner: () => set({ selfSolveBanner: null }),
  dismissNewTierModal: () => set({ newlyUnlockedTierModal: null }),
  dismissNewBadgesBanner: () => set({ newlyUnlockedBadges: [] }),

  setActiveModal: (modal, lessonId = null) =>
    set({ activeModal: modal, classroomInitialLessonId: lessonId }),

  setExperienceMode: (mode) => {
    const state = get();
    if (state.settings.experienceMode === mode) return;
    const nextSettings: GameSettings = {
      ...state.settings,
      experienceMode: mode,
    };
    persistSlice({
      settings: nextSettings,
      stats: state.stats,
      unlockedTiers: state.unlockedTiers,
      completedPuzzles: state.completedPuzzles,
      unlockedBadges: state.unlockedBadges,
    });
    set({
      settings: nextSettings,
      previewDirection: null,
      previewSimulation: null,
      coach: mode === 'standard' ? null : state.coach,
      selfSolveBanner: mode === 'standard' ? null : state.selfSolveBanner,
      // Keep Kids Mode settings intact; if leaving Dojo into Standard Mode, start fresh free play
      ...(mode === 'standard' && state.activeDojoPuzzle
        ? createFreshFreePlay(nextSettings.difficulty, nextSettings)
        : {}),
    });
  },

  setTheme: (theme) => {
    const state = get();
    const nextSettings = { ...state.settings, theme };
    persistSlice({
      settings: nextSettings,
      stats: state.stats,
      unlockedTiers: state.unlockedTiers,
      completedPuzzles: state.completedPuzzles,
      unlockedBadges: state.unlockedBadges,
    });
    set({ settings: nextSettings });
  },

  toggleTheme: () => {
    const state = get();
    get().setTheme(state.settings.theme === 'light' ? 'dark' : 'light');
  },

  setDifficulty: (difficulty) => {
    get().newGame(difficulty);
  },

  setAnchorCorner: (anchorCorner) => {
    const state = get();
    const nextSettings = { ...state.settings, anchorCorner };
    persistSlice({
      settings: nextSettings,
      stats: state.stats,
      unlockedTiers: state.unlockedTiers,
      completedPuzzles: state.completedPuzzles,
      unlockedBadges: state.unlockedBadges,
    });
    set({
      settings: nextSettings,
      coach: null,
      previewDirection: null,
      previewSimulation: null,
    });
  },

  setPreviewEnabled: (previewEnabled) => {
    const state = get();
    const nextSettings = { ...state.settings, previewEnabled };
    persistSlice({
      settings: nextSettings,
      stats: state.stats,
      unlockedTiers: state.unlockedTiers,
      completedPuzzles: state.completedPuzzles,
      unlockedBadges: state.unlockedBadges,
    });
    set({
      settings: nextSettings,
      previewDirection: previewEnabled ? state.previewDirection : null,
      previewSimulation: previewEnabled ? state.previewSimulation : null,
      previewUsedThisRun: state.previewUsedThisRun || previewEnabled,
    });
  },

  toggleSound: () => {
    const state = get();
    const soundEnabled = !state.settings.soundEnabled;
    soundEngine.setEnabled(soundEnabled);
    const nextSettings = { ...state.settings, soundEnabled };
    persistSlice({
      settings: nextSettings,
      stats: state.stats,
      unlockedTiers: state.unlockedTiers,
      completedPuzzles: state.completedPuzzles,
      unlockedBadges: state.unlockedBadges,
    });
    set({ settings: nextSettings });
  },

  setShowFormulaBubbles: (showFormulaBubbles) => {
    const state = get();
    const nextSettings = { ...state.settings, showFormulaBubbles };
    persistSlice({
      settings: nextSettings,
      stats: state.stats,
      unlockedTiers: state.unlockedTiers,
      completedPuzzles: state.completedPuzzles,
      unlockedBadges: state.unlockedBadges,
    });
    set({ settings: nextSettings });
  },

  setShowEvolutionLadder: (showEvolutionLadder) => {
    const state = get();
    const nextSettings = { ...state.settings, showEvolutionLadder };
    persistSlice({
      settings: nextSettings,
      stats: state.stats,
      unlockedTiers: state.unlockedTiers,
      completedPuzzles: state.completedPuzzles,
      unlockedBadges: state.unlockedBadges,
    });
    set({ settings: nextSettings });
  },

  resetAllProgress: () => {
    const state = get();
    const fresh = resetPersistedProgress(state.settings);
    set({
      ...createFreshFreePlay(fresh.settings.difficulty, fresh.settings),
      stats: fresh.stats,
      unlockedTiers: fresh.unlockedTiers,
      completedPuzzles: fresh.completedPuzzles,
      unlockedBadges: fresh.unlockedBadges,
      newlyUnlockedBadges: [],
    });
  },
}));
