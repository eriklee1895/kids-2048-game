import {
  Award,
  BookOpen,
  GraduationCap,
  Moon,
  Settings,
  Sparkles,
  Sun,
  Swords,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { DIFFICULTY_MAP, getDessertTier } from '../../engine/presets';
import { useGameStore } from '../../state/useGameStore';

export function TopBar() {
  const settings = useGameStore((s) => s.settings);
  const score = useGameStore((s) => s.score);
  const stats = useGameStore((s) => s.stats);
  const unlockedTiers = useGameStore((s) => s.unlockedTiers);
  const completedPuzzles = useGameStore((s) => s.completedPuzzles);
  const unlockedBadges = useGameStore((s) => s.unlockedBadges);
  const activeDojoPuzzle = useGameStore((s) => s.activeDojoPuzzle);
  const dojoMovesUsed = useGameStore((s) => s.dojoMovesUsed);

  const setExperienceMode = useGameStore((s) => s.setExperienceMode);
  const toggleTheme = useGameStore((s) => s.toggleTheme);
  const toggleSound = useGameStore((s) => s.toggleSound);
  const setActiveModal = useGameStore((s) => s.setActiveModal);

  const isKids = settings.experienceMode === 'kids';
  const preset = DIFFICULTY_MAP[settings.difficulty];
  const targetTier = getDessertTier(preset.targetValue);
  const bestScore = stats.byDifficulty[settings.difficulty]?.bestScore ?? 0;

  return (
    <header className="w-full max-w-4xl mx-auto px-3 sm:px-5 pt-2.5 pb-1.5 flex flex-col gap-2">
      {/* Row 1: Brand + Mode Toggle + Utility Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div
            className="w-10 h-10 rounded-2xl flex items-center justify-center bakery-card shrink-0 overflow-hidden p-1"
            style={{ background: 'var(--bg-card-soft)' }}
          >
            <img
              src="/assets/desserts/tier-32.png"
              alt="魔法甜点屋 2048"
              className="w-full h-full object-contain"
            />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-lg font-extrabold tracking-tight leading-none">
                魔法甜点屋 2048
              </h1>
              <span
                className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold"
                style={{
                  background: isKids ? 'var(--accent-berry-soft)' : 'var(--accent-sky-soft)',
                  color: isKids ? 'var(--accent-berry)' : 'var(--accent-sky)',
                }}
              >
                {activeDojoPuzzle ? `道馆第 ${activeDojoPuzzle.number} 关` : preset.shortName}
              </span>
            </div>
            <p className="text-[11px] mt-0.5" style={{ color: 'var(--text-secondary)' }}>
              {isKids ? '先想后滑 · 倍增魔法烘焙屋' : '纯净经典 2048 挑战'}
            </p>
          </div>
        </div>

        {/* Right Controls: Kids/Standard Toggle + Icon Utilities */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <div
            className="inline-flex rounded-xl p-0.5 border"
            style={{
              background: 'var(--bg-card-soft)',
              borderColor: 'var(--border-soft)',
            }}
            role="group"
            aria-label="体验模式切换"
          >
            <button
              type="button"
              onClick={() => setExperienceMode('kids')}
              className="px-2.5 py-1 rounded-[10px] text-xs font-bold transition-all cursor-pointer flex items-center gap-1"
              style={
                isKids
                  ? {
                      background: 'var(--accent-berry)',
                      color: '#ffffff',
                      boxShadow: '0 2px 6px rgba(232, 85, 124, 0.28)',
                    }
                  : { color: 'var(--text-secondary)' }
              }
            >
              <Sparkles className="w-3.5 h-3.5" />
              儿童模式
            </button>
            <button
              type="button"
              onClick={() => setExperienceMode('standard')}
              className="px-2.5 py-1 rounded-[10px] text-xs font-bold transition-all cursor-pointer"
              style={
                !isKids
                  ? {
                      background: 'var(--accent-sky)',
                      color: '#ffffff',
                      boxShadow: '0 2px 6px rgba(74, 144, 217, 0.28)',
                    }
                  : { color: 'var(--text-secondary)' }
              }
            >
              标准模式
            </button>
          </div>

          <button
            type="button"
            onClick={toggleSound}
            className="bakery-btn w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer"
            aria-label={settings.soundEnabled ? '关闭音效' : '开启音效'}
            title={settings.soundEnabled ? '关闭音效' : '开启音效'}
          >
            {settings.soundEnabled ? (
              <Volume2 className="w-4 h-4" />
            ) : (
              <VolumeX className="w-4 h-4" style={{ color: 'var(--text-muted)' }} />
            )}
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            className="bakery-btn w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer"
            aria-label={
              settings.theme === 'light' ? '切换到蓝莓可可夜间模式' : '切换到奶油日间模式'
            }
            title={settings.theme === 'light' ? '蓝莓可可夜间' : '奶油日间'}
          >
            {settings.theme === 'light' ? (
              <Moon className="w-4 h-4" />
            ) : (
              <Sun className="w-4 h-4" style={{ color: 'var(--accent-gold)' }} />
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveModal('settings')}
            className="bakery-btn w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer"
            aria-label="设置与难度"
            title="设置与难度"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Row 2: Compact Score/Target Strip + Feature Nav Pills */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        {/* Left: Score & Target or Dojo Move Budget */}
        {activeDojoPuzzle ? (
          <div className="flex items-center gap-2 flex-wrap">
            <div
              className="bakery-card rounded-xl px-3 py-1.5 flex items-center gap-2"
              style={{ borderColor: 'var(--accent-caramel)' }}
            >
              <span className="text-xs font-bold" style={{ color: 'var(--accent-caramel)' }}>
                剩余步数
              </span>
              <span className="text-base font-black tabular-nums">
                {Math.max(0, activeDojoPuzzle.maxMoves - dojoMovesUsed)} /{' '}
                {activeDojoPuzzle.maxMoves}
              </span>
            </div>
            <div className="bakery-card rounded-xl px-3 py-1.5 text-xs font-bold flex items-center gap-1.5">
              <span style={{ color: 'var(--text-secondary)' }}>目标：</span>
              <span>{activeDojoPuzzle.goalText}</span>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <div className="bakery-card rounded-xl px-3 py-1 flex flex-col">
              <span
                className="text-[10px] font-bold uppercase tracking-wide"
                style={{ color: 'var(--text-muted)' }}
              >
                当前分数
              </span>
              <span className="text-sm sm:text-base font-black tabular-nums leading-tight">
                {score}
              </span>
            </div>
            <div className="bakery-card rounded-xl px-3 py-1 flex flex-col">
              <span
                className="text-[10px] font-bold uppercase tracking-wide"
                style={{ color: 'var(--text-muted)' }}
              >
                最高分
              </span>
              <span
                className="text-sm sm:text-base font-black tabular-nums leading-tight"
                style={{ color: 'var(--accent-caramel)' }}
              >
                {bestScore}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setActiveModal('settings')}
              className="bakery-card rounded-xl px-2.5 py-1 flex items-center gap-1.5 hover:brightness-[0.98] cursor-pointer"
              title="切换目标难度"
            >
              <img
                src={targetTier.assetPath}
                alt={targetTier.name}
                className="w-6 h-6 object-contain"
              />
              <div className="text-left">
                <div
                  className="text-[10px] font-bold leading-none"
                  style={{ color: 'var(--text-muted)' }}
                >
                  本局目标
                </div>
                <div className="text-xs font-extrabold tabular-nums leading-tight">
                  {preset.targetValue}
                </div>
              </div>
            </button>
          </div>
        )}

        {/* Right: Quick Feature Navigation */}
        <nav className="flex items-center gap-1.5 flex-wrap" aria-label="功能导航">
          {isKids && (
            <>
              <button
                type="button"
                onClick={() => setActiveModal('dojo')}
                className="bakery-btn px-2.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Swords className="w-3.5 h-3.5" style={{ color: 'var(--accent-caramel)' }} />
                <span>道馆</span>
                <span
                  className="text-[10px] px-1.5 py-0.2 rounded-full tabular-nums font-extrabold"
                  style={{
                    background: 'var(--accent-caramel-soft)',
                    color: 'var(--accent-caramel)',
                  }}
                >
                  {completedPuzzles.length}/12
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveModal('almanac')}
                className="bakery-btn px-2.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5" style={{ color: 'var(--accent-berry)' }} />
                <span>图鉴</span>
                <span
                  className="text-[10px] px-1.5 py-0.2 rounded-full tabular-nums font-extrabold"
                  style={{
                    background: 'var(--accent-berry-soft)',
                    color: 'var(--accent-berry)',
                  }}
                >
                  {unlockedTiers.length}/11
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveModal('classroom')}
                className="bakery-btn px-2.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <GraduationCap className="w-3.5 h-3.5" style={{ color: 'var(--accent-mint)' }} />
                <span>小课堂</span>
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => setActiveModal('stats')}
            className="bakery-btn px-2.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Award className="w-3.5 h-3.5" style={{ color: 'var(--accent-gold)' }} />
            <span>{isKids ? '勋章' : '战绩'}</span>
            {isKids && (
              <span
                className="text-[10px] px-1.5 py-0.2 rounded-full tabular-nums font-extrabold"
                style={{
                  background: 'var(--accent-gold-soft)',
                  color: 'var(--accent-gold)',
                }}
              >
                {unlockedBadges.length}/6
              </span>
            )}
          </button>
        </nav>
      </div>
    </header>
  );
}
