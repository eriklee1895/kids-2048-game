import { GraduationCap, Pause, Play, Swords, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { getDessertTier } from '../../engine/presets';
import { useGameStore } from '../../state/useGameStore';

interface ClassroomFrame {
  label: string;
  caption: string;
  actionBadge?: string;
  grid: number[][];
  highlightCells?: Array<[number, number]>;
}

interface ClassroomLesson {
  id: string;
  chapter: 'rules' | 'strategy';
  number: number;
  title: string;
  size: 3 | 4;
  dojoPuzzleId: string;
  frames: ClassroomFrame[];
}

const LESSONS: readonly ClassroomLesson[] = [
  {
    id: 'rule-gravity',
    chapter: 'rules',
    number: 1,
    title: '整个烤盘一起滑',
    size: 3,
    dojoPuzzleId: 'dojo-01',
    frames: [
      {
        label: '第 1 帧 · 观察',
        caption:
          '2048 不是单手拖一块甜点！每次滑动，整个烤盘会像倾斜的托盘一样，让所有甜点齐刷刷往同方向滑！',
        grid: [
          [0, 0, 0],
          [2, 0, 2],
          [0, 4, 0],
        ],
        highlightCells: [
          [1, 0],
          [1, 2],
        ],
      },
      {
        label: '第 2 帧 · 向左滑',
        actionBadge: '⬅️ 向左滑',
        caption:
          '往左一推，两颗 2 糖豆撞在一起合体成 4 曲奇（2 + 2 = 4），下面的 4 也乖乖滑到最左墙边！',
        grid: [
          [0, 0, 0],
          [4, 0, 0],
          [4, 0, 0],
        ],
        highlightCells: [[1, 0]],
      },
      {
        label: '第 3 帧 · 再向下滑',
        actionBadge: '⬇️ 向下滑',
        caption: '接着再往下一滑，两块 4 小曲奇排在同一列撞在一起，立刻烤出 8 蜜桃马卡龙！',
        grid: [
          [0, 0, 0],
          [0, 0, 0],
          [8, 0, 0],
        ],
        highlightCells: [[2, 0]],
      },
    ],
  },
  {
    id: 'rule-one-merge',
    chapter: 'rules',
    number: 2,
    title: '一回合只合一次',
    size: 3,
    dojoPuzzleId: 'dojo-02',
    frames: [
      {
        label: '第 1 帧 · 常见疑问',
        caption: '小朋友最常问：底排是 [2, 2, 4]，往左一滑会不会一口气直接变成 8 呢？',
        grid: [
          [0, 0, 0],
          [0, 0, 0],
          [2, 2, 4],
        ],
        highlightCells: [
          [2, 0],
          [2, 1],
        ],
      },
      {
        label: '第 2 帧 · 先变 [4, 4]',
        actionBadge: '⬅️ 第 1 次左滑',
        caption:
          '答案是“不会”！因为每块甜点一回合只能合体一次：2+2 刚变成的新 4 要先歇一口气，排成 [4, 4]！',
        grid: [
          [0, 0, 0],
          [0, 0, 0],
          [4, 4, 0],
        ],
        highlightCells: [
          [2, 0],
          [2, 1],
        ],
      },
      {
        label: '第 3 帧 · 再滑变 8',
        actionBadge: '⬅️ 第 2 次左滑',
        caption:
          '下一回合再往左滑一次，这两块 4 才会快乐合体变成 8 蜜桃马卡龙！记住“一回合只合一对”哦～',
        grid: [
          [0, 0, 0],
          [0, 0, 0],
          [8, 0, 0],
        ],
        highlightCells: [[2, 0]],
      },
    ],
  },
  {
    id: 'rule-space',
    chapter: 'rules',
    number: 3,
    title: '空位就是生命线',
    size: 3,
    dojoPuzzleId: 'dojo-10',
    frames: [
      {
        label: '第 1 帧 · 每次出新块',
        caption:
          '每成功滑出一步，烤盘空位里就会新掉进一颗 2（偶尔是 4）。如果不合并，空盘子很快就会被塞满！',
        grid: [
          [2, 4, 0],
          [4, 8, 2],
          [8, 8, 4],
        ],
        highlightCells: [
          [2, 0],
          [2, 1],
        ],
      },
      {
        label: '第 2 帧 · 合并腾出空位',
        actionBadge: '⬅️ 向左滑',
        caption:
          '底排 8 + 8 = 16 合体后，两格变成一格，立刻腾出宝贵的呼吸空间，就能继续烤出大蛋糕！',
        grid: [
          [2, 4, 0],
          [4, 8, 2],
          [16, 4, 0],
        ],
        highlightCells: [[2, 0]],
      },
      {
        label: '第 3 帧 · 记住口诀',
        caption: '口诀：每次滑动前先看「能合并几组？还能留几个空位？」，永远别让烤盘透不过气！',
        grid: [
          [2, 4, 2],
          [4, 8, 2],
          [16, 4, 0],
        ],
        highlightCells: [
          [0, 2],
          [1, 2],
        ],
      },
    ],
  },
  {
    id: 'strategy-throne',
    chapter: 'strategy',
    number: 4,
    title: '大蛋糕稳坐王座角落',
    size: 4,
    dojoPuzzleId: 'dojo-06',
    frames: [
      {
        label: '第 1 帧 · 锁定王座',
        caption:
          '告别乱滑的第 1 招：选定左下角当“王座”，永远让你最大的 64 大蛋糕稳稳坐在那里不动！',
        grid: [
          [0, 0, 0, 0],
          [0, 0, 0, 0],
          [8, 8, 0, 0],
          [64, 16, 4, 0],
        ],
        highlightCells: [[3, 0]],
      },
      {
        label: '第 2 帧 · 千万别向上滑',
        actionBadge: '⚠️ 错误示范：向上滑',
        caption:
          '如果手快向上滑，64 跑离了左下王座，一颗调皮的 2 糖豆立刻钻进王座占角，大蛋糕就被挤到中间啦！',
        grid: [
          [8, 8, 4, 0],
          [64, 16, 0, 0],
          [0, 0, 0, 0],
          [2, 0, 0, 0],
        ],
        highlightCells: [
          [1, 0],
          [3, 0],
        ],
      },
      {
        label: '第 3 帧 · 聪明向左滑',
        actionBadge: '✅ 正确：向左滑',
        caption:
          '平时优先只用「向左、向下、向右」，尽量别把王座往外推！看，左滑既合出 16，64 还稳坐宝座！',
        grid: [
          [0, 0, 0, 0],
          [0, 0, 0, 0],
          [16, 0, 0, 0],
          [64, 16, 4, 0],
        ],
        highlightCells: [
          [2, 0],
          [3, 0],
        ],
      },
    ],
  },
  {
    id: 'strategy-snake',
    chapter: 'strategy',
    number: 5,
    title: '甜点排队下楼梯',
    size: 4,
    dojoPuzzleId: 'dojo-07',
    frames: [
      {
        label: '第 1 帧 · 阶梯排兵',
        caption: '把甜点从大到小顺着王座排成楼梯：32 → 16 → 8 → 4，就像码好的多米诺骨牌！',
        grid: [
          [0, 0, 0, 0],
          [0, 0, 0, 0],
          [0, 0, 0, 4],
          [32, 16, 8, 4],
        ],
        highlightCells: [
          [2, 3],
          [3, 3],
        ],
      },
      {
        label: '第 2 帧 · 点燃多米诺',
        actionBadge: '⬇️ 向下滑',
        caption: '向下滑让 4 + 4 = 8，立刻和左边的 8 贴在一起！',
        grid: [
          [0, 0, 0, 0],
          [0, 0, 0, 0],
          [0, 0, 0, 0],
          [32, 16, 8, 8],
        ],
        highlightCells: [
          [3, 2],
          [3, 3],
        ],
      },
      {
        label: '第 3 帧 · 连环翻倍',
        actionBadge: '⬅️ 连续向左滑',
        caption: '8+8→16，再左滑 16+16→32，楼梯一级接一级往上滚雪球！',
        grid: [
          [0, 0, 0, 0],
          [0, 0, 0, 0],
          [0, 0, 0, 0],
          [32, 32, 0, 0],
        ],
        highlightCells: [
          [3, 0],
          [3, 1],
        ],
      },
      {
        label: '第 4 帧 · 王座大丰收',
        actionBadge: '⬅️ 终极左滑',
        caption: '32 + 32 = 64 覆盆子圣代直接加冕左下王座！这就是 2048 高手最爱的蛇形阶梯法！',
        grid: [
          [0, 0, 0, 0],
          [0, 0, 0, 0],
          [0, 0, 0, 0],
          [64, 0, 0, 0],
        ],
        highlightCells: [[3, 0]],
      },
    ],
  },
  {
    id: 'strategy-lookahead',
    chapter: 'strategy',
    number: 6,
    title: '先想两步再动手',
    size: 4,
    dojoPuzzleId: 'dojo-09',
    frames: [
      {
        label: '第 1 帧 · 忍住乱合小块',
        caption:
          '盘面上有两块 32 和一对 2+2。如果急着左滑合 2+2，合出来的 4 会正好挡在两块 32 中间！',
        grid: [
          [0, 0, 0, 32],
          [2, 2, 0, 0],
          [0, 0, 0, 0],
          [0, 32, 0, 0],
        ],
        highlightCells: [
          [0, 3],
          [3, 1],
        ],
      },
      {
        label: '第 2 帧 · 先对齐大甜点',
        actionBadge: '⬇️ 第 1 步：向下滑',
        caption: '先往下滑！虽然这一步没有直接合并，但两块 32 完美对齐到了同一底行，中间毫无阻挡！',
        grid: [
          [0, 0, 0, 0],
          [0, 0, 0, 0],
          [0, 2, 0, 0],
          [2, 32, 0, 32],
        ],
        highlightCells: [
          [3, 1],
          [3, 3],
        ],
      },
      {
        label: '第 3 帧 · 下一步合大蛋糕',
        actionBadge: '⬅️ 第 2 步：向左滑',
        caption: '再往左一滑，32 + 32 = 64 轻松到手！玩 2048 就像下棋，多看一步就能赢一大步！',
        grid: [
          [0, 0, 0, 0],
          [0, 0, 0, 0],
          [2, 0, 0, 0],
          [2, 64, 0, 0],
        ],
        highlightCells: [[3, 1]],
      },
    ],
  },
];

export function ClassroomModal() {
  const activeModal = useGameStore((s) => s.activeModal);
  const classroomInitialLessonId = useGameStore((s) => s.classroomInitialLessonId);
  const setActiveModal = useGameStore((s) => s.setActiveModal);
  const startDojoPuzzle = useGameStore((s) => s.startDojoPuzzle);

  const [lessonId, setLessonId] = useState<string>(LESSONS[0].id);
  const [frameIndex, setFrameIndex] = useState<number>(0);
  const [playing, setPlaying] = useState<boolean>(true);

  useEffect(() => {
    if (activeModal === 'classroom' && classroomInitialLessonId) {
      if (LESSONS.some((l) => l.id === classroomInitialLessonId)) {
        setLessonId(classroomInitialLessonId);
        setFrameIndex(0);
      }
    }
  }, [activeModal, classroomInitialLessonId]);

  const lesson = LESSONS.find((l) => l.id === lessonId) ?? LESSONS[0];
  const frame = lesson.frames[frameIndex] ?? lesson.frames[0];

  useEffect(() => {
    if (activeModal !== 'classroom' || !playing) return;
    const timer = window.setInterval(() => {
      setFrameIndex((prev) => (prev + 1) % lesson.frames.length);
    }, 2400);
    return () => window.clearInterval(timer);
  }, [activeModal, playing, lesson.frames.length]);

  if (activeModal !== 'classroom') return null;

  const highlightSet = new Set((frame.highlightCells ?? []).map(([r, c]) => `${r},${c}`));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/40 backdrop-blur-[2px]"
      onClick={() => setActiveModal('none')}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="小熊甜点动画小课堂"
        className="bakery-card modal-pop-in w-full max-w-2xl max-h-[88vh] rounded-3xl flex flex-col overflow-hidden"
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
              style={{ background: 'var(--accent-mint-soft)', color: 'var(--accent-mint)' }}
            >
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black">小熊动画小课堂（6 节分步课）</h2>
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                1 分钟看懂 2048 规则与高手排兵秘诀，随时可点帧细看
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setActiveModal('none')}
            className="bakery-btn w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer"
            aria-label="关闭小课堂"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 sm:p-5 overflow-y-auto flex flex-col gap-4">
          {/* Lesson Selector Tabs */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {LESSONS.map((item) => {
              const active = item.id === lesson.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setLessonId(item.id);
                    setFrameIndex(0);
                    setPlaying(true);
                  }}
                  className="bakery-btn rounded-2xl px-2.5 py-2 text-left cursor-pointer"
                  style={{
                    borderColor: active ? 'var(--accent-mint)' : 'var(--border-soft)',
                    background: active ? 'var(--accent-mint-soft)' : 'var(--bg-card)',
                  }}
                >
                  <div
                    className="text-[10px] font-black"
                    style={{
                      color:
                        item.chapter === 'rules' ? 'var(--accent-mint)' : 'var(--accent-berry)',
                    }}
                  >
                    {item.chapter === 'rules' ? '规则入门' : '策略进阶'} · 第 {item.number} 课
                  </div>
                  <div className="text-xs font-extrabold truncate mt-0.5">{item.title}</div>
                </button>
              );
            })}
          </div>

          {/* Animated Mini-Board Stage */}
          <div
            className="rounded-3xl p-4 border flex flex-col sm:flex-row items-center gap-4"
            style={{ background: 'var(--bg-card-soft)', borderColor: 'var(--border-soft)' }}
          >
            <div className="w-48 sm:w-52 shrink-0 flex flex-col items-center gap-2">
              <div
                className="bakery-tray w-full aspect-square rounded-2xl p-2 grid gap-1.5"
                style={{ gridTemplateColumns: `repeat(${lesson.size}, minmax(0, 1fr))` }}
              >
                {frame.grid.flatMap((row, r) =>
                  row.map((val, c) => {
                    const hi = highlightSet.has(`${r},${c}`);
                    if (val === 0) {
                      return (
                        <div key={`${r}-${c}`} className="bakery-slot rounded-xl w-full h-full" />
                      );
                    }
                    const tier = getDessertTier(val);
                    return (
                      <div
                        key={`${r}-${c}`}
                        className={`candy-tile tile-tier-${Math.min(val, 2048)} rounded-xl flex flex-col items-center justify-center p-0.5 ${
                          hi ? 'coach-spotlight-ring' : ''
                        }`}
                      >
                        <img
                          src={tier.assetPath}
                          alt={tier.name}
                          className="w-6 h-6 sm:w-7 sm:h-7 object-contain"
                        />
                        <span className="tile-number-pill rounded-full px-1.5 text-[10px] font-black tabular-nums leading-tight">
                          {val}
                        </span>
                      </div>
                    );
                  }),
                )}
              </div>

              {/* Playback Controls */}
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setPlaying((p) => !p)}
                  className="bakery-btn w-7 h-7 rounded-lg flex items-center justify-center cursor-pointer"
                  aria-label={playing ? '暂停演示' : '继续播放'}
                >
                  {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                </button>
                {lesson.frames.map((f, idx) => (
                  <button
                    key={f.label}
                    type="button"
                    onClick={() => {
                      setFrameIndex(idx);
                      setPlaying(false);
                    }}
                    className="px-2 py-1 rounded-lg text-[11px] font-black cursor-pointer transition-all"
                    style={{
                      background: idx === frameIndex ? 'var(--accent-berry)' : 'var(--bg-card)',
                      color: idx === frameIndex ? '#ffffff' : 'var(--text-secondary)',
                    }}
                  >
                    {idx + 1}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 flex flex-col gap-2.5 text-center sm:text-left">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <span
                  className="px-2.5 py-0.5 rounded-full text-xs font-black"
                  style={{
                    background: 'var(--accent-gold-soft)',
                    color: 'var(--accent-caramel)',
                  }}
                >
                  {frame.label}
                </span>
                {frame.actionBadge && (
                  <span
                    className="px-2.5 py-0.5 rounded-full text-xs font-black text-white"
                    style={{ background: 'var(--accent-berry)' }}
                  >
                    {frame.actionBadge}
                  </span>
                )}
              </div>

              <p className="text-xs sm:text-sm font-bold leading-relaxed">{frame.caption}</p>

              <div className="pt-1 flex justify-center sm:justify-start">
                <button
                  type="button"
                  onClick={() => startDojoPuzzle(lesson.dojoPuzzleId)}
                  className="px-4 py-2 rounded-2xl text-xs font-black text-white cursor-pointer flex items-center gap-1.5 shadow-sm"
                  style={{ background: 'var(--accent-mint)' }}
                >
                  <Swords className="w-4 h-4" />
                  立刻去烘焙道馆练这一招！
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
