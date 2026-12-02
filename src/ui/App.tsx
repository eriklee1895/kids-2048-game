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
  const isKids = useGameStore((s) => s.settings.experienceMode === 'kids');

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
    <div className="min-h-screen w-full flex flex-col items-center justify-start lg:justify-center py-3 sm:py-5 lg:py-6 px-3 sm:px-6">
      <div
        className={`w-full mx-auto flex flex-col gap-3 lg:gap-4 ${
          isKids ? 'max-w-[900px] xl:max-w-[960px]' : 'max-w-[600px] xl:max-w-[640px]'
        }`}
      >
        <TopBar />
        <EvolutionLadder />

        <main className="w-full flex flex-col gap-3 lg:gap-4">
          {isKids ? (
            <div className="w-full flex flex-col lg:flex-row items-center lg:items-stretch justify-between gap-4 lg:gap-6">
              <BoardStage />
              <DirectionPad />
            </div>
          ) : (
            <div className="w-full flex flex-col items-center gap-3">
              <BoardStage />
              <DirectionPad />
            </div>
          )}

          <BearCoachBar />
        </main>
      </div>

      {/* Modals */}
      <DojoModal />
      <AlmanacModal />
      <ClassroomModal />
      <StatsModal />
      <SettingsModal />
    </div>
  );
}
