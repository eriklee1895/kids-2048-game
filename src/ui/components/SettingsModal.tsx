import { Crown, Settings, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { CORNER_LABELS, DIFFICULTY_PRESETS, getDessertTier } from '../../engine/presets';
import type { CornerId } from '../../engine/types';
import { useGameStore } from '../../state/useGameStore';

const CORNERS: readonly CornerId[] = ['top-left', 'top-right', 'bottom-left', 'bottom-right'];

export function SettingsModal() {
  const activeModal = useGameStore((s) => s.activeModal);
  const settings = useGameStore((s) => s.settings);
  const setActiveModal = useGameStore((s) => s.setActiveModal);
  const setDifficulty = useGameStore((s) => s.setDifficulty);
  const setAnchorCorner = useGameStore((s) => s.setAnchorCorner);
  const setPreviewEnabled = useGameStore((s) => s.setPreviewEnabled);
  const setShowFormulaBubbles = useGameStore((s) => s.setShowFormulaBubbles);
  const setShowEvolutionLadder = useGameStore((s) => s.setShowEvolutionLadder);
  const toggleSound = useGameStore((s) => s.toggleSound);
  const toggleTheme = useGameStore((s) => s.toggleTheme);
  const resetAllProgress = useGameStore((s) => s.resetAllProgress);

  const [confirmReset, setConfirmReset] = useState(false);

  if (activeModal !== 'settings') return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/40 backdrop-blur-[2px]"
      onClick={() => {
        setConfirmReset(false);
        setActiveModal('none');
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="难度与烘焙屋设置"
        className="bakery-card modal-pop-in w-full max-w-xl max-h-[86vh] rounded-3xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="px-5 py-4 border-b flex items-center justify-between gap-3"
          style={{ borderColor: 'var(--border-soft)' }}
        >
          <div className="flex items-center gap-2.5">
            <div
              className="w-10 h-10 rounded-2xl flex items-center justify-center"
              style={{ background: 'var(--accent-sky-soft)', color: 'var(--accent-sky)' }}
            >
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black">难度阶梯与烘焙屋设置</h2>
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                随时切换 3×3 启蒙小盘或 4×4 经典大盘
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setConfirmReset(false);
              setActiveModal('none');
            }}
            className="bakery-btn w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer"
            aria-label="关闭设置"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 sm:p-5 overflow-y-auto flex flex-col gap-5">
          {/* Difficulty Ladder */}
          <div className="flex flex-col gap-2">
            <h3 className="text-sm font-black">🍰 选择难度与目标甜点</h3>
            <div className="grid grid-cols-1 gap-2">
              {DIFFICULTY_PRESETS.map((preset) => {
                const active = settings.difficulty === preset.id;
                const tier = getDessertTier(preset.targetValue);
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      setDifficulty(preset.id);
                      setActiveModal('none');
                    }}
                    className="bakery-btn rounded-2xl p-3 flex items-center justify-between gap-3 text-left cursor-pointer"
                    style={{
                      borderColor: active ? 'var(--accent-berry)' : 'var(--border-soft)',
                      background: active ? 'var(--accent-berry-soft)' : 'var(--bg-card)',
                    }}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={tier.assetPath}
                        alt={tier.name}
                        className="w-10 h-10 object-contain shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="text-xs sm:text-sm font-black flex items-center gap-1.5 flex-wrap">
                          <span>{preset.name}</span>
                          {preset.recommendedForKids && (
                            <span
                              className="text-[10px] px-1.5 py-0.5 rounded-full text-white"
                              style={{ background: 'var(--accent-mint)' }}
                            >
                              启蒙推荐
                            </span>
                          )}
                        </div>
                        <p
                          className="text-[11px] mt-0.5"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          {preset.description}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-black tabular-nums shrink-0">
                      目标 {preset.targetValue}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Royal Throne Corner Picker */}
          <div className="flex flex-col gap-2">
            <h3 className="text-sm font-black flex items-center gap-1.5">
              <Crown className="w-4 h-4" style={{ color: 'var(--accent-gold)' }} />
              王座角落偏好（小熊教练会围绕它指导）
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {CORNERS.map((corner) => {
                const active = settings.anchorCorner === corner;
                return (
                  <button
                    key={corner}
                    type="button"
                    onClick={() => setAnchorCorner(corner)}
                    className="bakery-btn py-2 rounded-xl text-xs font-extrabold cursor-pointer"
                    style={{
                      borderColor: active ? 'var(--accent-gold)' : 'var(--border-soft)',
                      background: active ? 'var(--accent-gold-soft)' : 'var(--bg-card)',
                    }}
                  >
                    {CORNER_LABELS[corner]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Learning Scaffolds & Preferences */}
          <div className="flex flex-col gap-2">
            <h3 className="text-sm font-black">✨ 儿童推理辅助与视听开关</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {[
                {
                  label: '先看再滑实时预览',
                  checked: settings.previewEnabled,
                  onToggle: () => setPreviewEnabled(!settings.previewEnabled),
                },
                {
                  label: '合并算式气泡（如 8+8=16）',
                  checked: settings.showFormulaBubbles,
                  onToggle: () => setShowFormulaBubbles(!settings.showFormulaBubbles),
                },
                {
                  label: '盘顶倍增进化梯',
                  checked: settings.showEvolutionLadder,
                  onToggle: () => setShowEvolutionLadder(!settings.showEvolutionLadder),
                },
                {
                  label: '烘焙清脆音效',
                  checked: settings.soundEnabled,
                  onToggle: toggleSound,
                },
                {
                  label: settings.theme === 'light' ? '当前：奶油日间主题' : '当前：蓝莓可可夜间',
                  checked: settings.theme === 'dark',
                  onToggle: toggleTheme,
                },
              ].map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={item.onToggle}
                  className="bakery-btn px-3 py-2.5 rounded-2xl flex items-center justify-between gap-2 text-xs font-bold cursor-pointer"
                >
                  <span>{item.label}</span>
                  <span
                    className="px-2 py-0.5 rounded-full text-[10px] font-black"
                    style={{
                      background: item.checked ? 'var(--accent-mint-soft)' : 'var(--bg-card-soft)',
                      color: item.checked ? 'var(--accent-mint)' : 'var(--text-muted)',
                    }}
                  >
                    {item.checked ? '开' : '关'}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Reset Progress */}
          <div
            className="pt-3 border-t flex flex-wrap items-center justify-between gap-2"
            style={{ borderColor: 'var(--border-soft)' }}
          >
            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
              清空本地保存的战绩、图鉴与道馆进度
            </span>
            {confirmReset ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    resetAllProgress();
                    setConfirmReset(false);
                    setActiveModal('none');
                  }}
                  className="px-3 py-1.5 rounded-xl text-xs font-black text-white cursor-pointer"
                  style={{ background: 'var(--accent-danger)' }}
                >
                  确认清空
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="bakery-btn px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer"
                >
                  取消
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="bakery-btn px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer"
                style={{ color: 'var(--accent-danger)' }}
              >
                <Trash2 className="w-3.5 h-3.5" />
                重置全部进度
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
