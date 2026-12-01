import { CheckCircle2, Play, Swords, X } from 'lucide-react';
import { DOJO_PUZZLES } from '../../engine/puzzles';
import type { DojoBelt } from '../../engine/types';
import { useGameStore } from '../../state/useGameStore';

const BELT_META: Array<{ id: DojoBelt; title: string; subtitle: string; accent: string }> = [
  {
    id: 'beginner',
    title: '入门段 · 懂规则（第 1–4 关）',
    subtitle: '3×3 小烤盘，20 秒彻底吃透整盘滑动与“一次只合一对”',
    accent: 'var(--accent-mint)',
  },
  {
    id: 'intermediate',
    title: '进阶段 · 学排兵（第 5–8 关）',
    subtitle: '4×4 大烤盘，学会守护王座角落、多米诺连消与救出小糖豆',
    accent: 'var(--accent-caramel)',
  },
  {
    id: 'master',
    title: '高手段 · 练前瞻（第 9–12 关）',
    subtitle: '两步前瞻对齐、满盘大营救与 256 王座终极连招！',
    accent: 'var(--accent-berry)',
  },
];

export function DojoModal() {
  const activeModal = useGameStore((s) => s.activeModal);
  const completedPuzzles = useGameStore((s) => s.completedPuzzles);
  const activeDojoPuzzle = useGameStore((s) => s.activeDojoPuzzle);
  const startDojoPuzzle = useGameStore((s) => s.startDojoPuzzle);
  const setActiveModal = useGameStore((s) => s.setActiveModal);

  if (activeModal !== 'dojo') return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/40 backdrop-blur-[2px]"
      onClick={() => setActiveModal('none')}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="烘焙道馆精选残局"
        className="bakery-card modal-pop-in w-full max-w-2xl max-h-[86vh] rounded-3xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="px-5 py-4 border-b flex items-center justify-between gap-3"
          style={{ borderColor: 'var(--border-soft)' }}
        >
          <div className="flex items-center gap-2.5">
            <div
              className="w-10 h-10 rounded-2xl flex items-center justify-center"
              style={{ background: 'var(--accent-caramel-soft)', color: 'var(--accent-caramel)' }}
            >
              <Swords className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black">烘焙道馆 · 12 关思维残局</h2>
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                已通关 <strong className="tabular-nums">{completedPuzzles.length} / 12</strong> 关 ·
                每关 20–45 秒直击一招核心思维
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setActiveModal('none')}
            className="bakery-btn w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer"
            aria-label="关闭道馆"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Belts List */}
        <div className="p-4 sm:p-5 overflow-y-auto flex flex-col gap-5">
          {BELT_META.map((belt) => {
            const list = DOJO_PUZZLES.filter((p) => p.belt === belt.id);
            return (
              <div key={belt.id} className="flex flex-col gap-2.5">
                <div>
                  <h3 className="text-sm font-black" style={{ color: belt.accent }}>
                    {belt.title}
                  </h3>
                  <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                    {belt.subtitle}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {list.map((puzzle) => {
                    const done = completedPuzzles.includes(puzzle.id);
                    const isCurrent = activeDojoPuzzle?.id === puzzle.id;
                    return (
                      <button
                        key={puzzle.id}
                        type="button"
                        onClick={() => startDojoPuzzle(puzzle.id)}
                        className="bakery-btn rounded-2xl p-3 text-left flex items-start justify-between gap-2.5 cursor-pointer"
                        style={{
                          borderColor: isCurrent
                            ? 'var(--accent-berry)'
                            : done
                              ? 'var(--accent-mint)'
                              : 'var(--border-soft)',
                          background: done ? 'var(--accent-mint-soft)' : 'var(--bg-card)',
                        }}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <span
                              className="text-[11px] font-black px-1.5 py-0.5 rounded-lg tabular-nums"
                              style={{
                                background: 'var(--bg-card-soft)',
                                color: belt.accent,
                              }}
                            >
                              第 {puzzle.number} 关
                            </span>
                            <span className="text-sm font-extrabold truncate">{puzzle.title}</span>
                          </div>
                          <p
                            className="text-xs mt-1 leading-snug"
                            style={{ color: 'var(--text-secondary)' }}
                          >
                            {puzzle.goalText}
                          </p>
                        </div>

                        <div className="shrink-0 mt-0.5">
                          {done ? (
                            <CheckCircle2
                              className="w-5 h-5"
                              style={{ color: 'var(--accent-mint)' }}
                            />
                          ) : (
                            <Play className="w-4 h-4" style={{ color: belt.accent }} />
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
