import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Eye,
  EyeOff,
  Lightbulb,
  RotateCcw,
  Undo2,
} from 'lucide-react';
import { simulateMove } from '../../engine/board';
import { ALL_DIRECTIONS, DIRECTION_LABELS } from '../../engine/presets';
import type { Direction } from '../../engine/types';
import { useGameStore } from '../../state/useGameStore';

export function DirectionPad() {
  const size = useGameStore((s) => s.size);
  const tiles = useGameStore((s) => s.tiles);
  const settings = useGameStore((s) => s.settings);
  const history = useGameStore((s) => s.history);
  const previewDirection = useGameStore((s) => s.previewDirection);
  const previewSimulation = useGameStore((s) => s.previewSimulation);
  const activeDojoPuzzle = useGameStore((s) => s.activeDojoPuzzle);
  const coach = useGameStore((s) => s.coach);

  const move = useGameStore((s) => s.move);
  const setPreviewDirection = useGameStore((s) => s.setPreviewDirection);
  const undo = useGameStore((s) => s.undo);
  const newGame = useGameStore((s) => s.newGame);
  const startDojoPuzzle = useGameStore((s) => s.startDojoPuzzle);
  const requestCoachHint = useGameStore((s) => s.requestCoachHint);
  const setPreviewEnabled = useGameStore((s) => s.setPreviewEnabled);

  const isKids = settings.experienceMode === 'kids';
  const anchorCorner = activeDojoPuzzle?.anchorCorner ?? settings.anchorCorner;

  // Determine which directions can legally move right now
  const canMoveMap = Object.fromEntries(
    ALL_DIRECTIONS.map((dir) => [dir, simulateMove(tiles, size, dir, anchorCorner).changed]),
  ) as Record<Direction, boolean>;

  const handleDirectionPointer = (dir: Direction, pointerType: string) => {
    if (!canMoveMap[dir]) {
      move(dir);
      return;
    }
    // On touch devices with Kids Preview enabled: tap once to preview, tap again to confirm!
    if (pointerType === 'touch' && isKids && settings.previewEnabled && previewDirection !== dir) {
      setPreviewDirection(dir);
      return;
    }
    move(dir);
  };

  const renderPreviewSummary = () => {
    if (!previewDirection || !previewSimulation) return null;
    if (!previewSimulation.changed) {
      return `${DIRECTION_LABELS[previewDirection]}：这个方向已经贴墙啦，滑不动哦～`;
    }
    const parts: string[] = [];
    if (previewSimulation.merges.length > 0) {
      const formulas = previewSimulation.merges.slice(0, 2).map((m) => m.formula);
      parts.push(`合体 ${formulas.join('、')}`);
    } else {
      parts.push('调整甜点队形');
    }
    parts.push(`${previewSimulation.emptyCountAfter} 空位`);
    if (previewSimulation.leavesAnchorCorner) {
      parts.push('⚠️ 会离开王座');
    } else if (previewSimulation.maxTileValue >= 8 && previewSimulation.anchorPreserved) {
      parts.push('王座稳 ✓');
    }
    return `${DIRECTION_LABELS[previewDirection]}：${parts.join(' · ')}`;
  };

  const previewSummary = renderPreviewSummary();

  const renderDirButton = (dir: Direction, Icon: typeof ArrowUp, label: string) => {
    const isPreviewing = previewDirection === dir;
    const isRecommended = coach?.stage === 'reveal' && coach.hint.bestDirection === dir;
    const legal = canMoveMap[dir];

    return (
      <button
        type="button"
        data-dir-btn={dir}
        onMouseEnter={() => {
          if (isKids && settings.previewEnabled) setPreviewDirection(dir);
        }}
        onMouseLeave={() => {
          if (coach?.stage !== 'reveal') setPreviewDirection(null);
        }}
        onPointerUp={(e) => {
          if (e.pointerType === 'touch') {
            e.preventDefault();
            handleDirectionPointer(dir, 'touch');
          }
        }}
        onClick={(e) => {
          // Avoid double-firing after touch pointerUp
          if (e.detail === 0 || (e.nativeEvent as PointerEvent).pointerType !== 'touch') {
            handleDirectionPointer(dir, 'mouse');
          }
        }}
        className="bakery-btn w-16 h-13 sm:w-[70px] sm:h-14 lg:w-[76px] lg:h-[60px] rounded-2xl flex flex-col items-center justify-center gap-0.5 cursor-pointer relative"
        style={{
          opacity: legal ? 1 : 0.38,
          borderColor: isPreviewing || isRecommended ? 'var(--accent-gold)' : 'var(--border-soft)',
          background: isPreviewing || isRecommended ? 'var(--accent-gold-soft)' : 'var(--btn-bg)',
        }}
        aria-label={label}
        title={isKids && settings.previewEnabled ? `${label}（悬停预览，点击滑出）` : label}
      >
        <Icon className="w-5 h-5" />
        <span className="text-[10px] font-extrabold leading-none">
          {isPreviewing ? '点我滑' : label.replace('向', '').replace('滑', '')}
        </span>
      </button>
    );
  };

  if (!isKids) {
    return (
      <div className="w-full max-w-[380px] sm:max-w-[460px] lg:max-w-[min(540px,62vh)] flex items-center justify-between gap-2 pt-1">
        <p className="text-xs sm:text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
          使用方向键 / WASD 或在棋盘上滑动
        </p>
        <button
          type="button"
          onClick={() => newGame()}
          className="bakery-btn px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          新的一局
        </button>
      </div>
    );
  }

  return (
    <section
      aria-label="先看再滑方向操控台"
      className="w-full max-w-[380px] sm:max-w-[440px] lg:max-w-none lg:flex-1 flex flex-col justify-between gap-3"
    >
      {/* Live Preview Commentary Pill */}
      <div
        className="bakery-card rounded-2xl px-4 py-3 min-h-[54px] flex items-center justify-center text-center"
        style={{
          borderColor: previewSimulation?.leavesAnchorCorner
            ? 'var(--accent-danger)'
            : previewDirection
              ? 'var(--accent-gold)'
              : 'var(--border-soft)',
          background: previewSimulation?.leavesAnchorCorner
            ? 'var(--accent-danger-soft)'
            : previewDirection
              ? 'var(--accent-gold-soft)'
              : 'var(--bg-card)',
        }}
      >
        <p className="text-xs sm:text-sm font-bold leading-snug">
          {previewSummary ??
            (settings.previewEnabled
              ? '👀 悬停方向键或轻拉烤盘，先看清甜点怎么滑！'
              : '⚡ 独立心算挑战中：直接滑动出招，冲击「火眼金睛」勋章！')}
        </p>
      </div>

      {/* Tactile Cross Directional Pad (stretches smoothly on desktop to balance board height) */}
      <div className="bakery-card rounded-3xl p-4 lg:p-5 lg:flex-1 flex flex-col items-center justify-center gap-2.5 lg:gap-3">
        <div>{renderDirButton('up', ArrowUp, '向上滑')}</div>
        <div className="flex items-center gap-2.5 lg:gap-3">
          {renderDirButton('left', ArrowLeft, '向左滑')}
          <div
            className="w-14 h-14 lg:w-16 lg:h-16 rounded-2xl flex items-center justify-center border text-[11px] font-extrabold text-center leading-tight px-1 whitespace-pre-line"
            style={{
              background: 'var(--bg-card-soft)',
              borderColor: 'var(--border-soft)',
              color: 'var(--text-muted)',
            }}
          >
            {settings.previewEnabled ? '先看\n再滑' : '直接\n滑动'}
          </div>
          {renderDirButton('right', ArrowRight, '向右滑')}
        </div>
        <div>{renderDirButton('down', ArrowDown, '向下滑')}</div>
      </div>

      {/* Kids Action Buttons Grid */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => requestCoachHint()}
          className="px-3.5 py-3 rounded-2xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 cursor-pointer transition-transform active:scale-[0.98] text-white"
          style={{
            background:
              'linear-gradient(135deg, var(--accent-caramel) 0%, var(--accent-berry) 100%)',
          }}
        >
          <Lightbulb className="w-4 h-4" />
          小熊提示
        </button>

        <button
          type="button"
          onClick={() => undo()}
          disabled={history.length === 0}
          className="bakery-btn px-3.5 py-3 rounded-2xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <Undo2 className="w-4 h-4" style={{ color: 'var(--accent-sky)' }} />
          时光倒流
          {history.length > 0 && (
            <span
              className="text-[11px] px-1.5 rounded-full tabular-nums"
              style={{
                background: 'var(--accent-sky-soft)',
                color: 'var(--accent-sky)',
              }}
            >
              {history.length}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setPreviewEnabled(!settings.previewEnabled)}
          className="bakery-btn px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 cursor-pointer"
          style={
            settings.previewEnabled
              ? {
                  borderColor: 'var(--accent-mint)',
                  background: 'var(--accent-mint-soft)',
                }
              : undefined
          }
        >
          {settings.previewEnabled ? (
            <>
              <Eye className="w-4 h-4" style={{ color: 'var(--accent-mint)' }} />
              <span>预览：开</span>
            </>
          ) : (
            <>
              <EyeOff className="w-4 h-4" style={{ color: 'var(--text-muted)' }} />
              <span>预览：关</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => {
            if (activeDojoPuzzle) {
              startDojoPuzzle(activeDojoPuzzle.id);
            } else {
              newGame();
            }
          }}
          className="bakery-btn px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>{activeDojoPuzzle ? '重玩本关' : '重新开始'}</span>
        </button>
      </div>
    </section>
  );
}
