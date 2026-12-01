import { BookOpen, Lock, Sparkles, X } from 'lucide-react';
import { useState } from 'react';
import { DESSERT_TIERS } from '../../engine/presets';
import { useGameStore } from '../../state/useGameStore';

export function AlmanacModal() {
  const activeModal = useGameStore((s) => s.activeModal);
  const unlockedTiers = useGameStore((s) => s.unlockedTiers);
  const setActiveModal = useGameStore((s) => s.setActiveModal);

  const [selectedValue, setSelectedValue] = useState<number>(2);

  if (activeModal !== 'almanac') return null;

  const unlockedSet = new Set(unlockedTiers);
  const selectedTier = DESSERT_TIERS.find((t) => t.value === selectedValue) ?? DESSERT_TIERS[0];
  const isSelectedUnlocked = unlockedSet.has(selectedTier.value);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/40 backdrop-blur-[2px]"
      onClick={() => setActiveModal('none')}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="魔法甜点进化图鉴与 2 的幂数学彩蛋"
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
              style={{ background: 'var(--accent-berry-soft)', color: 'var(--accent-berry)' }}
            >
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black">甜点进化图鉴 · 2 的倍增魔法书</h2>
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                已点亮 <strong className="tabular-nums">{unlockedTiers.length} / 11</strong> 款甜点
                · 点击卡片探索倍增数学秘密
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setActiveModal('none')}
            className="bakery-btn w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer"
            aria-label="关闭图鉴"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 sm:p-5 overflow-y-auto flex flex-col gap-4">
          {/* Featured Math Card */}
          <div
            className="rounded-3xl p-4 border-2 flex flex-col sm:flex-row items-center gap-4"
            style={{
              background: 'var(--bg-card-soft)',
              borderColor: isSelectedUnlocked ? 'var(--accent-gold)' : 'var(--border-soft)',
            }}
          >
            <div className="w-24 h-24 rounded-2xl bakery-card flex items-center justify-center p-2 shrink-0 relative">
              <img
                src={selectedTier.assetPath}
                alt={isSelectedUnlocked ? selectedTier.name : '未解锁甜点'}
                className="w-full h-full object-contain"
                style={isSelectedUnlocked ? undefined : { filter: 'brightness(0) opacity(0.24)' }}
              />
              {!isSelectedUnlocked && (
                <Lock className="w-6 h-6 absolute" style={{ color: 'var(--text-muted)' }} />
              )}
            </div>

            <div className="flex-1 text-center sm:text-left">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <span className="text-lg font-black tabular-nums">
                  {selectedTier.value} · {isSelectedUnlocked ? selectedTier.name : '神秘未解锁甜点'}
                </span>
                <span
                  className="px-2 py-0.5 rounded-full text-xs font-black tabular-nums"
                  style={{
                    background: 'var(--accent-berry-soft)',
                    color: 'var(--accent-berry)',
                  }}
                >
                  {selectedTier.shortTag}
                </span>
              </div>

              {isSelectedUnlocked ? (
                <>
                  <div
                    className="text-xs font-bold mt-1 flex items-center justify-center sm:justify-start gap-1"
                    style={{ color: 'var(--accent-caramel)' }}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    需要 {selectedTier.sugarDrops} 颗牛奶糖豆（2）一步步翻倍烤成！
                  </div>
                  <p className="text-xs sm:text-sm mt-2 leading-relaxed font-medium">
                    🔢 <strong>数学小彩蛋：</strong>
                    {selectedTier.mathFact}
                  </p>
                </>
              ) : (
                <p
                  className="text-xs sm:text-sm mt-2 leading-relaxed"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  在自由烘焙局中首次把两块 <strong>{selectedTier.value / 2}</strong>{' '}
                  合体，就能点亮这款神秘甜点，解锁它的 2 的幂数学彩蛋哦！
                </p>
              )}
            </div>
          </div>

          {/* 11-Tier Collection Grid */}
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
            {DESSERT_TIERS.map((tier) => {
              const unlocked = unlockedSet.has(tier.value);
              const selected = selectedValue === tier.value;
              return (
                <button
                  key={tier.value}
                  type="button"
                  onClick={() => setSelectedValue(tier.value)}
                  className="bakery-btn rounded-2xl p-2.5 flex flex-col items-center gap-1 cursor-pointer relative"
                  style={{
                    borderColor: selected ? 'var(--accent-berry)' : 'var(--border-soft)',
                    background: selected ? 'var(--accent-berry-soft)' : 'var(--bg-card)',
                  }}
                >
                  <span
                    className="absolute top-1.5 right-1.5 text-[10px] font-black tabular-nums"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    {tier.shortTag}
                  </span>
                  <div className="w-12 h-12 flex items-center justify-center relative">
                    <img
                      src={tier.assetPath}
                      alt={unlocked ? tier.name : '未解锁'}
                      className="w-full h-full object-contain"
                      style={unlocked ? undefined : { filter: 'brightness(0) opacity(0.22)' }}
                    />
                    {!unlocked && (
                      <Lock className="w-4 h-4 absolute" style={{ color: 'var(--text-muted)' }} />
                    )}
                  </div>
                  <div className="text-xs font-black tabular-nums">{tier.value}</div>
                  <div
                    className="text-[11px] font-bold truncate max-w-full"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {unlocked ? tier.name : '???'}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
