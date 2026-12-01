import { Award, Lock, Trophy, X } from 'lucide-react';
import { evaluateBadges } from '../../engine/badges';
import { DIFFICULTY_PRESETS } from '../../engine/presets';
import { useGameStore } from '../../state/useGameStore';

export function StatsModal() {
  const activeModal = useGameStore((s) => s.activeModal);
  const stats = useGameStore((s) => s.stats);
  const unlockedTiers = useGameStore((s) => s.unlockedTiers);
  const completedPuzzles = useGameStore((s) => s.completedPuzzles);
  const unlockedBadges = useGameStore((s) => s.unlockedBadges);
  const settings = useGameStore((s) => s.settings);
  const setActiveModal = useGameStore((s) => s.setActiveModal);

  if (activeModal !== 'stats') return null;

  const badgeEval = evaluateBadges({
    stats,
    unlockedTiers,
    completedPuzzles,
    alreadyUnlocked: unlockedBadges,
  });

  const totalWins = Object.values(stats.byDifficulty).reduce((s, d) => s + d.totalWins, 0);
  const independentWins = Object.values(stats.byDifficulty).reduce(
    (s, d) => s + d.independentWins,
    0,
  );
  const isKids = settings.experienceMode === 'kids';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/40 backdrop-blur-[2px]"
      onClick={() => setActiveModal('none')}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="烘焙勋章与战绩统计"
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
              style={{ background: 'var(--accent-gold-soft)', color: 'var(--accent-caramel)' }}
            >
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black">
                {isKids ? '烘焙侦探勋章墙 & 成长战绩' : '经典 2048 战绩统计'}
              </h2>
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                总达标 {totalWins} 局 · 独立推演达标 {independentWins} 局 · 累计合并{' '}
                {stats.totalMerges} 次
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setActiveModal('none')}
            className="bakery-btn w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer"
            aria-label="关闭战绩弹窗"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 sm:p-5 overflow-y-auto flex flex-col gap-5">
          {/* 6 Handcrafted Bakery Relief Badges */}
          {isKids && (
            <div className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-black">🏅 6 枚糖霜浮雕烘焙勋章</h3>
                <span
                  className="text-xs font-bold tabular-nums"
                  style={{ color: 'var(--accent-caramel)' }}
                >
                  已收集 {badgeEval.unlockedIds.length} / 6
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {badgeEval.progressList.map(({ definition, unlocked, progressText }) => (
                  <div
                    key={definition.id}
                    className="rounded-2xl p-3 border flex flex-col items-center text-center gap-1.5"
                    style={{
                      background: unlocked ? 'var(--bg-card-soft)' : 'var(--bg-card)',
                      borderColor: unlocked ? 'var(--accent-gold)' : 'var(--border-soft)',
                      opacity: unlocked ? 1 : 0.78,
                    }}
                  >
                    <div className="w-16 h-16 flex items-center justify-center relative">
                      <img
                        src={definition.assetPath}
                        alt={definition.name}
                        className="w-full h-full object-contain"
                        style={unlocked ? undefined : { filter: 'grayscale(1) opacity(0.35)' }}
                      />
                      {!unlocked && (
                        <Lock className="w-5 h-5 absolute" style={{ color: 'var(--text-muted)' }} />
                      )}
                    </div>
                    <div className="text-xs font-black">{definition.name}</div>
                    <p
                      className="text-[11px] leading-snug"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {definition.description}
                    </p>
                    <span
                      className="text-[10px] font-extrabold px-2 py-0.5 rounded-full mt-auto"
                      style={{
                        background: unlocked ? 'var(--accent-mint-soft)' : 'var(--bg-card-soft)',
                        color: unlocked ? 'var(--accent-mint)' : 'var(--text-muted)',
                      }}
                    >
                      {progressText}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Per-Difficulty Records */}
          <div className="flex flex-col gap-2">
            <h3 className="text-sm font-black flex items-center gap-1.5">
              <Trophy className="w-4 h-4" style={{ color: 'var(--accent-gold)' }} />
              各难度战绩（诚实区分独立推演与辅助达成）
            </h3>
            <div className="grid grid-cols-1 gap-2">
              {DIFFICULTY_PRESETS.map((preset) => {
                const d = stats.byDifficulty[preset.id];
                return (
                  <div
                    key={preset.id}
                    className="rounded-2xl px-3.5 py-2.5 border flex flex-wrap items-center justify-between gap-2"
                    style={{ background: 'var(--bg-card-soft)', borderColor: 'var(--border-soft)' }}
                  >
                    <div>
                      <div className="text-xs font-black">{preset.name}</div>
                      <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                        目标 {preset.targetValue} · 已玩 {d.gamesPlayed} 局
                      </div>
                    </div>
                    <div className="flex items-center gap-3 text-xs tabular-nums">
                      <div className="text-right">
                        <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                          总胜 / 独立
                        </div>
                        <div className="font-black">
                          {d.totalWins} /{' '}
                          <span style={{ color: 'var(--accent-mint)' }}>{d.independentWins}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                          最高分 / 独立最高
                        </div>
                        <div className="font-black">
                          {d.bestScore} /{' '}
                          <span style={{ color: 'var(--accent-caramel)' }}>
                            {d.bestIndependentScore}
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                          最大甜点
                        </div>
                        <div className="font-black">{d.highestTile || '-'}</div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
