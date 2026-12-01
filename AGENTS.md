# AGENTS.md — 魔法甜点屋 2048（Magic Bakery 2048 For Kids!）

Guidelines for AI coding agents and contributors working in this repository.

## 1. Product Purpose & Core Principles

**魔法甜点屋 2048（Magic Bakery 2048 For Kids!）** is a pure client-side Web 2048 game crafted for **8-year-old children (ages 6–10) learning 2048 rules, spatial look-ahead reasoning, and doubling/powers-of-2 math sense**, while offering a crisp, distraction-free Standard Mode for classic players.

Preserve these product principles in every change:

- **Numbers stay unmistakably legible**: Storybook dessert art builds intuition and delight, but every tile's high-contrast `tabular-nums` number pill must remain instantly readable in both Cream Daylight and Blueberry Cocoa Night themes.
- **Teach thinking, never auto-swipe**: The Bear Pastry Chef Coach follows a strict 3-stage graduated flow — Stage 1 (`spotlight`) highlights 1–3 key cells without spoiling the direction (and celebrates if the child solves it themselves); Stage 2 (`quiz`) presents a 2-choice contrast between the best direction and the most tempting trap; Stage 3 (`reveal`) previews the recommended move and explains the strategy, always letting the child make the actual swipe.
- **Preview and execution share one source of truth**: `simulateMove()` in `src/engine/board.ts` powers both the real-time **「先看再滑」Ghost Preview** and real moves, guaranteeing preview accuracy.
- **Honest stats isolation**: Any run using Coach Stage 2/3 or Time Rewind (Undo) sets `assisted = true`. Assisted wins still count toward `totalWins` and Almanac unlocks, while `independentWins` and `bestIndependentScore` strictly count unassisted runs, and the **火眼金睛** badge additionally requires preview OFF + zero coach hints + zero undo.
- **Clean Kids ⇄ Standard separation**: `experienceMode: 'kids' | 'standard'` gates all learning scaffolds (Ghost Preview, Evolution Ladder, Royal Throne crown, math formula bubbles, Bear Coach, Bakery Dojo, Time Rewind, Badges) without overwriting saved Kids Mode preferences.

## 2. Tech Stack & Commands

- **Runtime / Package Manager**: Bun (`bun 1.4+`)
- **Frontend**: React 19, TypeScript (`strict: true`), Vite 6, Tailwind CSS v4 (`@tailwindcss/vite`), Zustand, `lucide-react`
- **Audio**: Procedural Web Audio API synthesizer (`src/audio/soundEngine.ts`), zero external audio files
- **Art Assets**: Unified candy-storybook transparent PNGs under `public/assets/` (11 dessert tiers, 3 Bear Pastry Chef portraits, 6 sugar-glaze ceramic badges)
- **Persistence**: Versioned `localStorage` (`bakery-2048:v1`) with graceful in-memory fallback

### Common Commands

```bash
bun install           # Install dependencies
bun run dev           # Start Vite dev server (http://127.0.0.1:5174)
bun run check         # Run Biome lint + format + import sorting checks
bun run check:fix     # Auto-fix formatting, imports, and safe lint fixes with Biome
bun test              # Run pure engine unit tests (board, coach, 12 Dojo puzzles, badges)
bun run typecheck     # Run tsc --noEmit
bun run build         # Typecheck + production bundle to dist/
```

## 3. Repository Map & Module Boundaries

```text
docs/
├── kids-gameplay-guide.md       # Child-cognition pedagogy, strategy guide & parent roadmap
└── superpowers/                 # Approved design specs and implementation plans
public/assets/
├── desserts/                    # tier-2.png .. tier-2048.png
├── coach/                       # bear-thinking.png, bear-cheering.png, bear-comfort.png
└── badges/                      # 6 sugar-glaze ceramic relief badges
src/
├── engine/                      # Pure TypeScript domain layer (ZERO React/DOM deps)
│   ├── types.ts                 # Domain, preview, coach, Dojo, badge, settings & stats types
│   ├── presets.ts               # 5 difficulty tiers + 11 dessert evolution & powers-of-2 math facts
│   ├── board.ts                 # Pure state transitions: simulateMove, spawn, anchor & stuck detection
│   ├── coach.ts                 # 5-dim heuristic + depth-2 Expectimax + 3-stage Bear Coach generator
│   ├── puzzles.ts               # 3-Belt 12-stage handcrafted Bakery Dojo + goal evaluators
│   ├── badges.ts                # 6 Bakery Detective badges evaluator
│   └── __tests__/               # bun:test suites
├── audio/soundEngine.ts         # Procedural Web Audio marimba/candy sound effects
├── storage/persistence.ts       # Safe versioned localStorage load/save
├── state/useGameStore.ts        # Zustand store coordinating board, undo, preview, coach, Dojo & stats
└── ui/
    ├── styles/theme.css         # Light/dark candy storybook CSS tokens & GPU animations
    ├── components/              # TopBar, EvolutionLadder, BoardStage, DirectionPad, BearCoachBar, DojoModal, AlmanacModal, ClassroomModal, StatsModal, SettingsModal
    └── App.tsx                  # Responsive single-screen layout, theme sync, global keyboard shortcuts
```

## 4. Engineering Invariants

1. **Keep `src/engine/` framework-free**: Never import React, DOM globals, or browser APIs inside `src/engine/`.
2. **Preserve single-merge-per-turn semantics**: A merged tile may never merge a second time in the same slide (`[2, 2, 4]` left → `[4, 4]`).
3. **Keep Dojo puzzles 100% deterministic**: Every curated puzzle in `src/engine/puzzles.ts` must remain deterministically solvable within `maxMoves`, verified by `src/engine/__tests__/puzzles.test.ts`.
4. **Never spoil Stage 1 spotlight**: Stage 1 (`spotlightPrompt`) must only point out visual anchors/tiles without naming the winning direction.
5. **Keep centered modals scroll-free**: Win, First-Time New Dessert Unlock, Dojo Outcome, and Stuck Recovery alerts must render centered in the viewport with easy dismissal to inspect the board.
