import { useEffect } from 'react';
import type { Direction } from '../engine/types';
import { useGameStore } from '../state/useGameStore';
import { AlmanacModal } from './components/AlmanacModal';
import { BearCoachBar } from './components/BearCoachBar';
import { BoardStage } from './components/BoardStage';
import { ClassroomModal } from './components/ClassroomModal';
import { DirectionPad } from './components/DirectionPad';
import { DojoModal } from './components/DojoModal';
import { EvolutionLadder } from './components/EvolutionLadder';
import { SettingsModal } from './components/SettingsModal';
import { StatsModal } from './components/StatsModal';
import { TopBar } from './components/TopBar';

const KEY_TO_DIR: Record<string, Direction> = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
  w: 'up',
  W: 'up',
  s: 'down',
  S: 'down',
  a: 'left',
  A: 'left',
  d: 'right',
  D: 'right',
};

export function App() {
  const theme = useGameStore((s) => s.settings.theme);

  // Sync theme token attribute onto <html>
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Global keyboard shortcuts (Arrows / WASD / Shift+Arrow preview / Z undo / H coach / P preview / R restart / Esc)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

      const state = useGameStore.getState();

      if (e.key === 'Escape') {
        if (state.activeModal !== 'none') {
          state.setActiveModal('none');
        } else if (state.newlyUnlockedTierModal !== null) {
          state.dismissNewTierModal();
        } else if (state.coach) {
          state.dismissCoach();
        } else if (state.previewDirection) {
          state.setPreviewDirection(null);
        }
        return;
      }

      if (state.activeModal !== 'none' || state.newlyUnlockedTierModal !== null) return;

      const dir = KEY_TO_DIR[e.key];
      if (dir) {
        e.preventDefault();
        if (e.shiftKey && state.settings.experienceMode === 'kids') {
          state.setPreviewDirection(dir);
        } else {
          state.move(dir);
        }
        return;
      }

      if ((e.key === 'z' || e.key === 'Z') && !e.metaKey && !e.ctrlKey) {
        if (state.settings.experienceMode === 'kids') {
          e.preventDefault();
          state.undo();
        }
        return;
      }

      if ((e.key === 'h' || e.key === 'H') && state.settings.experienceMode === 'kids') {
        e.preventDefault();
        state.requestCoachHint();
        return;
      }

      if ((e.key === 'p' || e.key === 'P') && state.settings.experienceMode === 'kids') {
        e.preventDefault();
        state.setPreviewEnabled(!state.settings.previewEnabled);
        return;
      }

      if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        if (state.activeDojoPuzzle) {
          state.startDojoPuzzle(state.activeDojoPuzzle.id);
        } else {
          state.newGame();
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'Shift') {
        const state = useGameStore.getState();
        if (state.coach?.stage !== 'reveal' && state.previewDirection) {
          state.setPreviewDirection(null);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  return (
    <div className="min-h-screen flex flex-col pb-4">
      <TopBar />
      <EvolutionLadder />

      <main className="flex-1 w-full max-w-4xl mx-auto px-3 sm:px-5 pt-2 flex flex-col gap-2.5 justify-center">
        {/* Desktop side-by-side layout (Board + DirectionPad) keeps everything crisp on one screen */}
        <div className="flex flex-col lg:flex-row items-center lg:items-start justify-center gap-3.5 lg:gap-5">
          <BoardStage />
          <DirectionPad />
        </div>

        <BearCoachBar />
      </main>

      {/* Modals */}
      <DojoModal />
      <AlmanacModal />
      <ClassroomModal />
      <StatsModal />
      <SettingsModal />
    </div>
  );
}
