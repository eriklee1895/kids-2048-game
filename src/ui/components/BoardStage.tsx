import { Crown, Sparkles } from 'lucide-react';
import { type CSSProperties, useEffect, useRef, useState } from 'react';
import { getAnchorCoord, getMaxTileValue, simulateMove } from '../../engine/board';
import { getDessertTier } from '../../engine/presets';
import type { Direction, MoveTransition } from '../../engine/types';
import { useGameStore } from '../../state/useGameStore';

function getTileTierClass(value: number): string {
  if (value <= 2048) return `tile-tier-${value}`;
  return 'tile-tier-legend';
}

function getKidsNumberSizeClass(size: 3 | 4, value: number): string {
  if (size === 3) {
    if (value >= 1000) return 'text-[26px] sm:text-[32px] lg:text-[38px]';
    if (value >= 100) return 'text-[30px] sm:text-[38px] lg:text-[44px]';
    return 'text-[36px] sm:text-[44px] lg:text-[52px]';
  }
  if (value >= 1000) return 'text-[19px] sm:text-[23px] lg:text-[26px]';
  if (value >= 100) return 'text-[23px] sm:text-[28px] lg:text-[32px]';
  return 'text-[26px] sm:text-[33px] lg:text-[38px]';
}

function getStandardNumberSizeClass(size: 3 | 4, value: number): string {
  if (size === 3) {
    if (value >= 1000) return 'text-[34px] sm:text-[42px] lg:text-[48px]';
    if (value >= 100) return 'text-[42px] sm:text-[52px] lg:text-[60px]';
    return 'text-[52px] sm:text-[62px] lg:text-[72px]';
  }
  if (value >= 1000) return 'text-[24px] sm:text-[30px] lg:text-[34px]';
  if (value >= 100) return 'text-[30px] sm:text-[38px] lg:text-[44px]';
  return 'text-[38px] sm:text-[46px] lg:text-[54px]';
}

interface DragFeedbackState {
  direction: Direction;
  progress: number; // 0..0.72 elastic follow progress along movable delta
  blockedOffsetPx: { x: number; y: number };
  tileDeltas: Map<number, { dRow: number; dCol: number }>;
  canCommit: boolean;
}

const DRAG_ENGAGE_PX = 6;
const DRAG_PREVIEW_PX = 16;
const DRAG_COMMIT_PX = 34;

export function BoardStage() {
  const size = useGameStore((s) => s.size);
  const tiles = useGameStore((s) => s.tiles);
  const settings = useGameStore((s) => s.settings);
  const activeDojoPuzzle = useGameStore((s) => s.activeDojoPuzzle);
  const previewSimulation = useGameStore((s) => s.previewSimulation);
  const lastMergeTransitions = useGameStore((s) => s.lastMergeTransitions);
  const moveNonce = useGameStore((s) => s.moveNonce);
  const formulaBubbles = useGameStore((s) => s.formulaBubbles);
  const coach = useGameStore((s) => s.coach);
  const invalidMoveShakeNonce = useGameStore((s) => s.invalidMoveShakeNonce);
  const move = useGameStore((s) => s.move);
  const setPreviewDirection = useGameStore((s) => s.setPreviewDirection);

  const trayRef = useRef<HTMLDivElement | null>(null);
  const pointerStartRef = useRef<{
    id: number;
    x: number;
    y: number;
    previewActivated: boolean;
  } | null>(null);

  const [dragState, setDragState] = useState<DragFeedbackState | null>(null);
  const [mergeGhosts, setMergeGhosts] = useState<{
    nonce: number;
    items: MoveTransition[];
  } | null>(null);

  // Play brief 135ms colliding-tile glide layer whenever tiles merge
  useEffect(() => {
    if (moveNonce === 0 || lastMergeTransitions.length === 0) {
      setMergeGhosts(null);
      return;
    }
    setMergeGhosts({ nonce: moveNonce, items: lastMergeTransitions });
    const timer = window.setTimeout(() => {
      setMergeGhosts((curr) => (curr?.nonce === moveNonce ? null : curr));
    }, 145);
    return () => window.clearTimeout(timer);
  }, [moveNonce, lastMergeTransitions]);

  const isKids = settings.experienceMode === 'kids';
  const anchorCorner = activeDojoPuzzle?.anchorCorner ?? settings.anchorCorner;
  const anchorCoord = getAnchorCoord(size, anchorCorner);
  const maxVal = getMaxTileValue(tiles);

  const focusKeySet = new Set<string>(
    coach?.stage === 'spotlight' ? coach.hint.focusCells.map((c) => `${c.row},${c.col}`) : [],
  );
  const isSpotlightActive = coach?.stage === 'spotlight' && focusKeySet.size > 0;

  const cellPct = 100 / size;
  const padClass = size === 3 ? 'p-1.5 sm:p-2' : 'p-1 sm:p-1.5';

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    pointerStartRef.current = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      previewActivated: false,
    };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic events without active pointer capture support
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = pointerStartRef.current;
    if (!start || start.id !== e.pointerId) return;

    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    const absX = Math.abs(dx);
    const absY = Math.abs(dy);
    const dist = Math.max(absX, absY);

    if (dist < DRAG_ENGAGE_PX) {
      if (dragState !== null) setDragState(null);
      if (start.previewActivated && coach?.stage !== 'reveal') {
        start.previewActivated = false;
        setPreviewDirection(null);
      }
      return;
    }

    const dir: Direction = absX >= absY ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';

    const trayWidth = trayRef.current?.clientWidth || 360;
    const cellPx = trayWidth / size;
    const sim = simulateMove(tiles, size, dir, anchorCorner);

    // Live Ghost Preview while dragging when Kids Mode preview is enabled
    if (dist >= DRAG_PREVIEW_PX && isKids && settings.previewEnabled) {
      start.previewActivated = true;
      setPreviewDirection(dir);
    } else if (dist < DRAG_PREVIEW_PX && start.previewActivated && coach?.stage !== 'reveal') {
      start.previewActivated = false;
      setPreviewDirection(null);
    }

    if (sim.changed) {
      // Smooth elastic progress (0..0.72) along each movable tile's real slide vector
      const progress = Math.min(0.72, 1 - Math.exp(-dist / (cellPx * 1.05)));
      const tileDeltas = new Map<number, { dRow: number; dCol: number }>();
      for (const tr of sim.transitions) {
        const dRow = tr.toRow - tr.fromRow;
        const dCol = tr.toCol - tr.fromCol;
        if (dRow !== 0 || dCol !== 0) {
          tileDeltas.set(tr.tileId, { dRow, dCol });
        }
      }
      setDragState({
        direction: dir,
        progress,
        blockedOffsetPx: { x: 0, y: 0 },
        tileDeltas,
        canCommit: dist >= DRAG_COMMIT_PX,
      });
    } else {
      // Gentle rubber-band wall resistance (max 6px) when direction is blocked
      const nudge = Math.min(6, dist * 0.14);
      const blockedOffsetPx =
        dir === 'left'
          ? { x: -nudge, y: 0 }
          : dir === 'right'
            ? { x: nudge, y: 0 }
            : dir === 'up'
              ? { x: 0, y: -nudge }
              : { x: 0, y: nudge };
      setDragState({
        direction: dir,
        progress: 0,
        blockedOffsetPx,
        tileDeltas: new Map(),
        canCommit: false,
      });
    }
  };

  const finishDrag = (e: React.PointerEvent<HTMLDivElement>, cancelled: boolean) => {
    const start = pointerStartRef.current;
    if (!start || start.id !== e.pointerId) return;
    pointerStartRef.current = null;
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore release errors on synthetic events
    }

    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    const absX = Math.abs(dx);
    const absY = Math.abs(dy);
    const dist = Math.max(absX, absY);

    setDragState(null);

    if (!cancelled && dist >= DRAG_COMMIT_PX) {
      const dir: Direction = absX >= absY ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
      move(dir);
    } else if (start.previewActivated && coach?.stage !== 'reveal') {
      setPreviewDirection(null);
    }
  };

  const showPreview = Boolean(previewSimulation?.changed);

  return (
    <div
      className={`w-full select-none shrink-0 ${
        isKids
          ? 'max-w-[380px] sm:max-w-[440px] lg:max-w-[min(520px,58vh)] xl:max-w-[min(560px,62vh)]'
          : 'max-w-[380px] sm:max-w-[460px] lg:max-w-[min(540px,62vh)]'
      }`}
    >
      <div
        ref={trayRef}
        key={invalidMoveShakeNonce > 0 ? `tray-${invalidMoveShakeNonce}` : 'tray-base'}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={(e) => finishDrag(e, false)}
        onPointerCancel={(e) => finishDrag(e, true)}
        role="application"
        aria-label={`${size}×${size} 魔法甜点屋 2048 烤盘`}
        className={`bakery-tray relative w-full aspect-square rounded-[26px] p-2 sm:p-2.5 touch-none cursor-grab active:cursor-grabbing ${
          invalidMoveShakeNonce > 0 ? 'tray-bump-anim' : ''
        }`}
        style={
          dragState && (dragState.blockedOffsetPx.x !== 0 || dragState.blockedOffsetPx.y !== 0)
            ? {
                transform: `translate3d(${dragState.blockedOffsetPx.x}px, ${dragState.blockedOffsetPx.y}px, 0)`,
              }
            : undefined
        }
      >
        <div className="relative w-full h-full">
          {/* Layer 1: Background Sugar Slots + Royal Throne Watermark */}
          <div
            className="grid w-full h-full"
            style={{
              gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))`,
              gridTemplateRows: `repeat(${size}, minmax(0, 1fr))`,
            }}
          >
            {Array.from({ length: size * size }, (_, idx) => {
              const row = Math.floor(idx / size);
              const col = idx % size;
              const isAnchor = row === anchorCoord.row && col === anchorCoord.col;
              const anchorWarn = Boolean(
                showPreview && previewSimulation?.leavesAnchorCorner && isAnchor,
              );
              return (
                <div key={idx} className={`${padClass} w-full h-full`}>
                  <div
                    className="bakery-slot w-full h-full rounded-[16px] flex flex-col items-center justify-center relative transition-all"
                    style={
                      anchorWarn
                        ? {
                            border: '2px dashed var(--accent-danger)',
                            background: 'var(--accent-danger-soft)',
                          }
                        : isKids && isAnchor
                          ? {
                              border: '2px dashed rgba(229, 161, 23, 0.55)',
                            }
                          : undefined
                    }
                  >
                    {isKids && isAnchor && (
                      <div
                        className="flex flex-col items-center justify-center gap-0.5 pointer-events-none"
                        style={{ color: 'var(--accent-gold)', opacity: 0.72 }}
                      >
                        <Crown className="w-5 h-5" />
                        <span className="text-[10px] font-extrabold leading-none">王座</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Layer 1.5: Brief Colliding Source Tiles Gliding Into Merge Destination */}
          {mergeGhosts && (
            <div className="absolute inset-0 pointer-events-none z-[9]" aria-hidden="true">
              {mergeGhosts.items.map((tr) => {
                const tier = getDessertTier(tr.value);
                const glideStyle = {
                  width: `${cellPct}%`,
                  height: `${cellPct}%`,
                  '--from-x': `${tr.fromCol * 100}%`,
                  '--from-y': `${tr.fromRow * 100}%`,
                  '--to-x': `${tr.toCol * 100}%`,
                  '--to-y': `${tr.toRow * 100}%`,
                } as CSSProperties;

                return (
                  <div
                    key={`ghost-${mergeGhosts.nonce}-${tr.tileId}`}
                    className={`tile-merge-ghost absolute top-0 left-0 ${padClass}`}
                    style={glideStyle}
                  >
                    <div
                      className={`candy-tile ${getTileTierClass(tr.value)} w-full h-full flex flex-col items-center justify-center gap-0.5 px-1`}
                    >
                      {isKids ? (
                        <>
                          <img
                            src={tier.assetPath}
                            alt=""
                            className="w-[46%] h-[46%] object-contain shrink-0"
                            draggable={false}
                          />
                          <span
                            className={`tile-num-text font-black tabular-nums ${getKidsNumberSizeClass(size, tr.value)}`}
                          >
                            {tr.value}
                          </span>
                        </>
                      ) : (
                        <span
                          className={`tile-num-text font-black tabular-nums ${getStandardNumberSizeClass(size, tr.value)}`}
                        >
                          {tr.value}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Layer 2: GPU-Positioned Storybook Candy Tiles (with Live Follow-Finger Drag) */}
          <div className="absolute inset-0 pointer-events-none">
            {tiles.map((tile) => {
              const tier = getDessertTier(tile.value);
              const isAtAnchor = tile.row === anchorCoord.row && tile.col === anchorCoord.col;
              const isCrowned = isKids && isAtAnchor && tile.value >= 8 && tile.value === maxVal;
              const isFocused = focusKeySet.has(`${tile.row},${tile.col}`);
              const dimForSpotlight = isSpotlightActive && !isFocused;

              const dragDelta = dragState?.tileDeltas.get(tile.id);
              const visualCol = dragDelta
                ? tile.col + dragDelta.dCol * (dragState?.progress ?? 0)
                : tile.col;
              const visualRow = dragDelta
                ? tile.row + dragDelta.dRow * (dragState?.progress ?? 0)
                : tile.row;

              return (
                <div
                  key={tile.id}
                  data-tile-value={tile.value}
                  data-tile-pos={`${tile.row}-${tile.col}`}
                  className={`tile-position-wrapper absolute top-0 left-0 ${padClass} ${
                    dragState ? 'tile-dragging' : ''
                  }`}
                  style={{
                    width: `${cellPct}%`,
                    height: `${cellPct}%`,
                    transform: `translate3d(${visualCol * 100}%, ${visualRow * 100}%, 0)`,
                    opacity: dimForSpotlight ? 0.5 : 1,
                    zIndex: isFocused ? 18 : dragDelta ? 15 : tile.mergedFrom ? 12 : 10,
                  }}
                >
                  <div
                    className={`candy-tile ${getTileTierClass(tile.value)} w-full h-full flex flex-col items-center justify-center px-1 ${
                      isKids ? 'gap-0.5 py-1' : ''
                    } ${tile.isNew ? 'tile-anim-new' : ''} ${
                      tile.mergedFrom ? 'tile-anim-merge' : ''
                    } ${isFocused ? 'coach-spotlight-ring' : ''}`}
                  >
                    {/* Royal Throne Crown Badge */}
                    {isCrowned && (
                      <span
                        className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full flex items-center justify-center z-20"
                        style={{
                          background: 'var(--accent-gold)',
                          color: '#ffffff',
                        }}
                        title="最大甜点稳坐王座角落！"
                      >
                        <Crown className="w-3 h-3" />
                      </span>
                    )}

                    {/* Detective Spotlight Star Badge */}
                    {isFocused && (
                      <span
                        className="absolute -top-2 -left-2 px-1.5 py-0.5 rounded-full text-[10px] font-black z-20 flex items-center gap-0.5"
                        style={{
                          background: 'var(--accent-gold)',
                          color: '#3f271b',
                        }}
                      >
                        <Sparkles className="w-2.5 h-2.5" />
                        看这
                      </span>
                    )}

                    {/* Big Bold Classic-2048 Numbers on Clean Flat Candy Tiles */}
                    {isKids ? (
                      <>
                        <img
                          src={tier.assetPath}
                          alt={`${tile.value} ${tier.name}`}
                          className="w-[46%] h-[46%] object-contain shrink-0"
                          draggable={false}
                        />
                        <span
                          className={`tile-num-text font-black tabular-nums ${getKidsNumberSizeClass(size, tile.value)}`}
                        >
                          {tile.value}
                        </span>
                      </>
                    ) : (
                      <span
                        className={`tile-num-text font-black tabular-nums ${getStandardNumberSizeClass(size, tile.value)}`}
                      >
                        {tile.value}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Layer 3: Real-Time "Look Before You Swipe" Ghost Preview Overlay */}
          {showPreview && previewSimulation && (
            <div className="absolute inset-0 pointer-events-none z-30" aria-hidden="true">
              {/* SVG Dashed Motion Vectors */}
              <svg
                viewBox={`0 0 ${size * 100} ${size * 100}`}
                className="w-full h-full absolute inset-0"
              >
                <defs>
                  <marker
                    id="preview-arrow-head"
                    viewBox="0 0 10 10"
                    refX="7"
                    refY="5"
                    markerWidth="5.5"
                    markerHeight="5.5"
                    orient="auto-start-reverse"
                  >
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#e5a117" />
                  </marker>
                </defs>
                {previewSimulation.transitions
                  .filter((tr) => tr.fromRow !== tr.toRow || tr.fromCol !== tr.toCol)
                  .map((tr) => {
                    const x1 = tr.fromCol * 100 + 50;
                    const y1 = tr.fromRow * 100 + 50;
                    const x2 = tr.toCol * 100 + 50;
                    const y2 = tr.toRow * 100 + 50;
                    return (
                      <line
                        key={`arrow-${tr.tileId}`}
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                        stroke={tr.willMerge ? '#e5a117' : 'rgba(230, 138, 46, 0.72)'}
                        strokeWidth={tr.willMerge ? 6.5 : 4.5}
                        strokeDasharray="10 7"
                        strokeLinecap="round"
                        markerEnd="url(#preview-arrow-head)"
                      />
                    );
                  })}
              </svg>

              {/* Glowing Merge Destination Preview Pills */}
              {previewSimulation.merges.map((merge) => (
                <div
                  key={`preview-merge-${merge.row}-${merge.col}`}
                  className={`absolute top-0 left-0 ${padClass}`}
                  style={{
                    width: `${cellPct}%`,
                    height: `${cellPct}%`,
                    transform: `translate3d(${merge.col * 100}%, ${merge.row * 100}%, 0)`,
                  }}
                >
                  <div className="preview-merge-glow w-full h-full rounded-[16px] bg-amber-300/20 flex items-center justify-center">
                    <span
                      className="px-2 py-1 rounded-full text-[11px] sm:text-xs font-black tabular-nums shadow-md border border-white/60"
                      style={{
                        background: 'var(--accent-gold)',
                        color: '#3f271b',
                      }}
                    >
                      {merge.sourceValue}+{merge.sourceValue}→{merge.resultValue}
                    </span>
                  </div>
                </div>
              ))}

              {/* Anchor Corner Warning Badge if Preview Moves Max Tile Out */}
              {previewSimulation.leavesAnchorCorner && (
                <div
                  className={`absolute top-0 left-0 ${padClass}`}
                  style={{
                    width: `${cellPct}%`,
                    height: `${cellPct}%`,
                    transform: `translate3d(${anchorCoord.col * 100}%, ${anchorCoord.row * 100}%, 0)`,
                  }}
                >
                  <div className="w-full h-full rounded-[16px] flex items-end justify-center pb-1.5">
                    <span
                      className="px-2 py-0.5 rounded-full text-[10px] font-black shadow-md text-white"
                      style={{ background: 'var(--accent-danger)' }}
                    >
                      ⚠️ 离开王座
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Layer 4: Floating Merge Math Formula Bubbles (e.g. "16 + 16 = 32") */}
          {formulaBubbles.length > 0 && (
            <div className="absolute inset-0 pointer-events-none z-40" aria-hidden="true">
              {formulaBubbles.map((bubble) => (
                <div
                  key={bubble.id}
                  className="formula-bubble-float absolute px-2.5 py-1 rounded-full text-xs font-black tabular-nums shadow-md border border-white/70 whitespace-nowrap"
                  style={{
                    left: `${(bubble.col + 0.5) * cellPct}%`,
                    top: `${(bubble.row + 0.25) * cellPct}%`,
                    background: 'var(--accent-berry)',
                    color: '#ffffff',
                  }}
                >
                  {bubble.formula}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
