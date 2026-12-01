import { getMaxTileValue } from '../../engine/board';
import { DESSERT_TIERS, DIFFICULTY_MAP } from '../../engine/presets';
import { useGameStore } from '../../state/useGameStore';

export function EvolutionLadder() {
  const settings = useGameStore((s) => s.settings);
  const tiles = useGameStore((s) => s.tiles);
  const activeDojoPuzzle = useGameStore((s) => s.activeDojoPuzzle);
  const setActiveModal = useGameStore((s) => s.setActiveModal);

  if (settings.experienceMode !== 'kids' || !settings.showEvolutionLadder || activeDojoPuzzle) {
    return null;
  }

  const preset = DIFFICULTY_MAP[settings.difficulty];
  const currentMax = getMaxTileValue(tiles);
  // Show tiers up to current difficulty target (or higher if player entered endless!)
  const maxShown = Math.max(preset.targetValue, currentMax);
  const visibleTiers = DESSERT_TIERS.filter((t) => t.value <= maxShown);

  return (
    <section aria-label="甜点倍增进化梯" className="w-full max-w-4xl mx-auto px-3 sm:px-5 pb-1">
      <div className="bakery-card rounded-2xl px-2.5 py-1.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
        <button
          type="button"
          onClick={() => setActiveModal('almanac')}
          className="shrink-0 text-[11px] font-extrabold px-2 py-1 rounded-xl cursor-pointer transition-colors"
          style={{
            background: 'var(--accent-berry-soft)',
            color: 'var(--accent-berry)',
          }}
          title="点开查看 2 的倍增图鉴与数学小百科"
        >
          倍增梯 ×2
        </button>

        <div className="flex items-center gap-1 min-w-max">
          {visibleTiers.map((tier, idx) => {
            const reached = currentMax >= tier.value;
            const isCurrentTop = currentMax === tier.value;
            const isTarget = tier.value === preset.targetValue;
            return (
              <div key={tier.value} className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setActiveModal('almanac')}
                  className="flex items-center gap-1 px-1.5 py-0.5 rounded-xl border transition-all cursor-pointer"
                  style={{
                    background: isCurrentTop
                      ? 'var(--accent-gold-soft)'
                      : reached
                        ? 'var(--bg-card-soft)'
                        : 'transparent',
                    borderColor: isCurrentTop
                      ? 'var(--accent-gold)'
                      : isTarget
                        ? 'var(--accent-berry)'
                        : 'transparent',
                    opacity: reached || isTarget ? 1 : 0.45,
                  }}
                  title={`${tier.value} ${tier.name}（${tier.shortTag}）`}
                >
                  <img
                    src={tier.assetPath}
                    alt={tier.name}
                    className="w-5 h-5 object-contain"
                    style={{ filter: reached || isTarget ? 'none' : 'grayscale(0.75)' }}
                  />
                  <span className="text-[11px] font-extrabold tabular-nums">{tier.value}</span>
                </button>
                {idx < visibleTiers.length - 1 && (
                  <span className="text-[10px] font-bold" style={{ color: 'var(--text-muted)' }}>
                    →
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
