import {
  ArrowRight,
  CheckCircle2,
  Eye,
  GraduationCap,
  HelpCircle,
  RotateCcw,
  Sparkles,
  Swords,
  Undo2,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  DIFFICULTY_MAP,
  DIRECTION_ARROWS,
  DIRECTION_LABELS,
  getDessertTier,
} from '../../engine/presets';
import { DOJO_PUZZLES } from '../../engine/puzzles';
import { useGameStore } from '../../state/useGameStore';

export function BearCoachBar() {
  const settings = useGameStore((s) => s.settings);
  const status = useGameStore((s) => s.status);
  const score = useGameStore((s) => s.score);
  const history = useGameStore((s) => s.history);
  const coach = useGameStore((s) => s.coach);
  const selfSolveBanner = useGameStore((s) => s.selfSolveBanner);
  const newlyUnlockedTierModal = useGameStore((s) => s.newlyUnlockedTierModal);
  const newlyUnlockedBadges = useGameStore((s) => s.newlyUnlockedBadges);
  const activeDojoPuzzle = useGameStore((s) => s.activeDojoPuzzle);
  const dojoOutcome = useGameStore((s) => s.dojoOutcome);

  const advanceCoachToQuiz = useGameStore((s) => s.advanceCoachToQuiz);
  const answerCoachQuiz = useGameStore((s) => s.answerCoachQuiz);
  const revealCoachAnswer = useGameStore((s) => s.revealCoachAnswer);
  const dismissCoach = useGameStore((s) => s.dismissCoach);
  const dismissSelfSolveBanner = useGameStore((s) => s.dismissSelfSolveBanner);
  const dismissNewTierModal = useGameStore((s) => s.dismissNewTierModal);
  const dismissNewBadgesBanner = useGameStore((s) => s.dismissNewBadgesBanner);
  const undo = useGameStore((s) => s.undo);
  const newGame = useGameStore((s) => s.newGame);
  const continueEndless = useGameStore((s) => s.continueEndless);
  const startDojoPuzzle = useGameStore((s) => s.startDojoPuzzle);
  const exitDojoToFreePlay = useGameStore((s) => s.exitDojoToFreePlay);
  const setActiveModal = useGameStore((s) => s.setActiveModal);

  const [stuckModalDismissed, setStuckModalDismissed] = useState(false);

  useEffect(() => {
    if (status !== 'stuck') {
      setStuckModalDismissed(false);
    }
  }, [status]);

  const isKids = settings.experienceMode === 'kids';
  const preset = DIFFICULTY_MAP[settings.difficulty];
  const targetTier = getDessertTier(preset.targetValue);

  const nextDojoPuzzle = activeDojoPuzzle
    ? (DOJO_PUZZLES.find((p) => p.number === activeDojoPuzzle.number + 1) ?? null)
    : null;

  return (
    <>
      {/* 1. Newly Unlocked Badges Celebration Toast */}
      {newlyUnlockedBadges.length > 0 && (
        <div className="w-full max-w-4xl mx-auto px-3 sm:px-5 pt-1">
          <div
            className="bakery-card rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-3 modal-pop-in"
            style={{
              borderColor: 'var(--accent-gold)',
              background: 'var(--accent-gold-soft)',
            }}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <img
                src={newlyUnlockedBadges[0].assetPath}
                alt={newlyUnlockedBadges[0].name}
                className="w-10 h-10 object-contain shrink-0"
              />
              <div className="min-w-0">
                <div className="text-xs font-black" style={{ color: 'var(--accent-caramel)' }}>
                  🎉 解锁新烘焙勋章！
                </div>
                <div className="text-xs font-bold truncate">
                  「{newlyUnlockedBadges.map((b) => b.name).join('、')}」—{' '}
                  {newlyUnlockedBadges[0].title}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={dismissNewBadgesBanner}
              className="bakery-btn w-7 h-7 rounded-lg flex items-center justify-center shrink-0 cursor-pointer"
              aria-label="关闭勋章提醒"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* 2. Self-Solve Cheer Banner */}
      {isKids && selfSolveBanner && !coach && (
        <div className="w-full max-w-4xl mx-auto px-3 sm:px-5 pt-1">
          <div
            className="bakery-card rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-3 modal-pop-in"
            style={{
              borderColor: 'var(--accent-mint)',
              background: 'var(--accent-mint-soft)',
            }}
          >
            <div className="flex items-center gap-2.5">
              <img
                src="/assets/coach/bear-cheering.png"
                alt="欢呼的小熊甜点师"
                className="w-11 h-11 object-contain shrink-0"
              />
              <p className="text-xs sm:text-sm font-extrabold leading-snug">{selfSolveBanner}</p>
            </div>
            <button
              type="button"
              onClick={dismissSelfSolveBanner}
              className="bakery-btn w-7 h-7 rounded-lg flex items-center justify-center shrink-0 cursor-pointer"
              aria-label="关闭欢呼"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* 3. Docked 3-Stage Bear Pastry Chef Coach Card */}
      {isKids && coach && (
        <section aria-live="polite" className="w-full max-w-4xl mx-auto px-3 sm:px-5 pt-1">
          <div
            className="bakery-card rounded-3xl p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center gap-3 modal-pop-in"
            style={{
              borderColor:
                coach.stage === 'reveal'
                  ? 'var(--accent-mint)'
                  : coach.quizFeedback === 'wrong'
                    ? 'var(--accent-caramel)'
                    : 'var(--accent-gold)',
            }}
          >
            <img
              src={
                coach.stage === 'reveal'
                  ? '/assets/coach/bear-cheering.png'
                  : coach.quizFeedback === 'wrong'
                    ? '/assets/coach/bear-comfort.png'
                    : '/assets/coach/bear-thinking.png'
              }
              alt="小熊甜点师教练"
              className="w-14 h-14 sm:w-16 sm:h-16 object-contain shrink-0 self-start sm:self-center"
            />

            <div className="flex-1 min-w-0 flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span
                    className="px-2 py-0.5 rounded-full text-[11px] font-black"
                    style={{
                      background:
                        coach.stage === 'reveal'
                          ? 'var(--accent-mint-soft)'
                          : 'var(--accent-gold-soft)',
                      color:
                        coach.stage === 'reveal' ? 'var(--accent-mint)' : 'var(--accent-caramel)',
                    }}
                  >
                    {coach.stage === 'spotlight'
                      ? '第 1 阶 · 观察指路（零剧透）'
                      : coach.stage === 'quiz'
                        ? '第 2 阶 · 思路二选一'
                        : `第 3 阶 · ${coach.hint.strategyName}`}
                  </span>
                  {coach.stage === 'reveal' && coach.hint.formulaHighlight && (
                    <span
                      className="px-2 py-0.5 rounded-full text-[11px] font-black tabular-nums text-white"
                      style={{ background: 'var(--accent-berry)' }}
                    >
                      {coach.hint.formulaHighlight}
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={dismissCoach}
                  className="bakery-btn w-7 h-7 rounded-lg flex items-center justify-center shrink-0 cursor-pointer"
                  aria-label="收起小熊提示"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              {coach.stage === 'spotlight' && (
                <>
                  <p className="text-xs sm:text-sm font-bold leading-relaxed">
                    {coach.hint.spotlightPrompt}
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={advanceCoachToQuiz}
                      className="px-3 py-1.5 rounded-xl text-xs font-extrabold text-white cursor-pointer flex items-center gap-1 shadow-sm"
                      style={{ background: 'var(--accent-caramel)' }}
                    >
                      <HelpCircle className="w-3.5 h-3.5" />
                      教我怎么想（二选一）
                    </button>
                    <button
                      type="button"
                      onClick={revealCoachAnswer}
                      className="bakery-btn px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer"
                    >
                      看小熊推荐
                    </button>
                  </div>
                </>
              )}

              {coach.stage === 'quiz' && (
                <>
                  <p className="text-xs sm:text-sm font-bold leading-relaxed">
                    {coach.hint.quizQuestion}
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    {coach.hint.quizOptions.map((dir) => (
                      <button
                        key={dir}
                        type="button"
                        onClick={() => answerCoachQuiz(dir)}
                        className="bakery-btn px-3.5 py-2 rounded-xl text-xs font-extrabold cursor-pointer flex items-center gap-1.5"
                      >
                        <span className="text-base leading-none">{DIRECTION_ARROWS[dir]}</span>
                        <span>{DIRECTION_LABELS[dir]}</span>
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={revealCoachAnswer}
                      className="px-2.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      直接揭晓 →
                    </button>
                  </div>
                  {coach.quizFeedback === 'wrong' && (
                    <p
                      className="text-xs font-bold px-2.5 py-1.5 rounded-xl"
                      style={{
                        background: 'var(--accent-caramel-soft)',
                        color: 'var(--accent-caramel)',
                      }}
                    >
                      💡 {coach.hint.distractorReason}
                    </p>
                  )}
                </>
              )}

              {coach.stage === 'reveal' && (
                <>
                  <p className="text-xs sm:text-sm font-bold leading-relaxed">
                    {coach.quizFeedback === 'correct' && '🌟 答对啦！'}
                    {coach.hint.revealExplanation}
                  </p>
                  <p className="text-[11px] font-bold" style={{ color: 'var(--accent-mint)' }}>
                    ✨ 棋盘上已经亮出预告箭头，快亲手点击方向或按键盘滑出这一步吧！
                  </p>
                </>
              )}
            </div>
          </div>
        </section>
      )}

      {/* 4. Active Dojo Puzzle Tip Bar */}
      {isKids && activeDojoPuzzle && !coach && dojoOutcome === 'playing' && (
        <section className="w-full max-w-4xl mx-auto px-3 sm:px-5 pt-1">
          <div className="bakery-card rounded-2xl px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
              <img
                src="/assets/coach/bear-thinking.png"
                alt="道馆小熊教练"
                className="w-10 h-10 object-contain shrink-0"
              />
              <div className="min-w-0">
                <div className="text-xs font-extrabold flex items-center gap-1.5 flex-wrap">
                  <span style={{ color: 'var(--accent-caramel)' }}>
                    第 {activeDojoPuzzle.number} 关 · {activeDojoPuzzle.title}
                  </span>
                </div>
                <p
                  className="text-xs leading-snug mt-0.5"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  💡 {activeDojoPuzzle.tip}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setActiveModal('classroom', activeDojoPuzzle.lessonId)}
                className="bakery-btn px-2.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer"
              >
                <GraduationCap className="w-3.5 h-3.5" style={{ color: 'var(--accent-mint)' }} />
                看原理
              </button>
              <button
                type="button"
                onClick={exitDojoToFreePlay}
                className="bakery-btn px-2.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer"
              >
                回自由局
              </button>
            </div>
          </div>
        </section>
      )}

      {/* 5. Compact Bottom Bar when Stuck Modal was Dismissed to Inspect Board */}
      {status === 'stuck' && stuckModalDismissed && !activeDojoPuzzle && (
        <section className="w-full max-w-4xl mx-auto px-3 sm:px-5 pt-1">
          <div
            className="bakery-card rounded-2xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2"
            style={{ borderColor: 'var(--accent-caramel)' }}
          >
            <span className="text-xs sm:text-sm font-extrabold">
              烤盘已经塞满甜点啦（本局得分 {score}）
            </span>
            <div className="flex items-center gap-2">
              {isKids && history.length > 0 && (
                <button
                  type="button"
                  onClick={() => undo()}
                  className="bakery-btn px-3 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1 cursor-pointer"
                >
                  <Undo2 className="w-3.5 h-3.5" />
                  时光倒流一步
                </button>
              )}
              <button
                type="button"
                onClick={() => newGame()}
                className="px-3 py-1.5 rounded-xl text-xs font-extrabold text-white cursor-pointer"
                style={{ background: 'var(--accent-berry)' }}
              >
                再来一局
              </button>
            </div>
          </div>
        </section>
      )}

      {/* ==================== CENTERED MODALS (Zero Small-Screen Scrolling!) ==================== */}

      {/* A. First-Time New Dessert Unlock Celebration Modal */}
      {newlyUnlockedTierModal !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/35 backdrop-blur-[2px]"
          onClick={dismissNewTierModal}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="解锁新甜点图鉴"
            className="bakery-card modal-pop-in w-full max-w-sm rounded-3xl p-5 flex flex-col items-center text-center gap-3 relative"
            style={{ borderColor: 'var(--accent-gold)', borderWidth: '2px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <span
              className="px-3 py-1 rounded-full text-xs font-black"
              style={{
                background: 'var(--accent-gold-soft)',
                color: 'var(--accent-caramel)',
              }}
            >
              ✨ 解锁新甜点图鉴！
            </span>
            {(() => {
              const tier = getDessertTier(newlyUnlockedTierModal);
              return (
                <>
                  <img
                    src={tier.assetPath}
                    alt={tier.name}
                    className="w-28 h-28 object-contain drop-shadow-md"
                  />
                  <div>
                    <h2 className="text-xl font-black">
                      {tier.value} · {tier.name}
                    </h2>
                    <div
                      className="text-xs font-extrabold mt-0.5 tabular-nums"
                      style={{ color: 'var(--accent-berry)' }}
                    >
                      {tier.shortTag} = {tier.value}（相当于 {tier.sugarDrops} 颗牛奶糖豆）
                    </div>
                  </div>
                  <p
                    className="text-xs sm:text-sm font-medium rounded-2xl p-3 leading-relaxed"
                    style={{
                      background: 'var(--bg-card-soft)',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    🔢 倍增数学彩蛋：{tier.mathFact}
                  </p>
                </>
              );
            })()}
            <button
              type="button"
              onClick={dismissNewTierModal}
              className="w-full py-2.5 rounded-2xl text-sm font-black text-white cursor-pointer shadow-sm"
              style={{ background: 'var(--accent-berry)' }}
            >
              太棒啦，继续烘焙！
            </button>
          </div>
        </div>
      )}

      {/* B. Free-Play Target Victory Modal */}
      {status === 'won' && !activeDojoPuzzle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/35 backdrop-blur-[2px]">
          <div
            role="dialog"
            aria-modal="true"
            aria-label="目标达成庆贺"
            className="bakery-card modal-pop-in w-full max-w-md rounded-3xl p-6 flex flex-col items-center text-center gap-4"
            style={{ borderColor: 'var(--accent-gold)', borderWidth: '2px' }}
          >
            <div className="flex items-center justify-center gap-3">
              <img
                src="/assets/coach/bear-cheering.png"
                alt="欢呼的小熊"
                className="w-20 h-20 object-contain"
              />
              <img
                src={targetTier.assetPath}
                alt={targetTier.name}
                className="w-20 h-20 object-contain"
              />
            </div>
            <div>
              <h2 className="text-xl font-black">
                🎉 成功烤出 {preset.targetValue} {targetTier.name}！
              </h2>
              <p className="text-xs sm:text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
                本局得分 <strong className="tabular-nums">{score}</strong>
                ！你已经掌握了倍增魔法，要继续冲击更大的传说蛋糕吗？
              </p>
            </div>
            <div className="w-full flex flex-col gap-2">
              <button
                type="button"
                onClick={continueEndless}
                className="w-full py-2.5 rounded-2xl text-sm font-black text-white cursor-pointer flex items-center justify-center gap-1.5 shadow-sm"
                style={{ background: 'var(--accent-berry)' }}
              >
                <Sparkles className="w-4 h-4" />
                继续无尽烘焙（挑战下一级！）
              </button>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => newGame()}
                  className="bakery-btn py-2.5 rounded-2xl text-xs font-extrabold cursor-pointer"
                >
                  再来一局
                </button>
                <button
                  type="button"
                  onClick={() => setActiveModal('settings')}
                  className="bakery-btn py-2.5 rounded-2xl text-xs font-extrabold cursor-pointer"
                >
                  挑战更高难度
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* C. Gentle Centered Stuck Modal (No Scrolling Needed!) */}
      {status === 'stuck' && !stuckModalDismissed && !activeDojoPuzzle && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/35 backdrop-blur-[2px]"
          onClick={() => setStuckModalDismissed(true)}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-label="烤盘满啦"
            className="bakery-card modal-pop-in w-full max-w-md rounded-3xl p-6 flex flex-col items-center text-center gap-4 relative"
            style={{ borderColor: 'var(--accent-caramel)', borderWidth: '2px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setStuckModalDismissed(true)}
              className="bakery-btn absolute top-3.5 right-3.5 w-8 h-8 rounded-xl flex items-center justify-center cursor-pointer"
              aria-label="关闭弹窗查看棋盘"
            >
              <X className="w-4 h-4" />
            </button>
            <img
              src="/assets/coach/bear-comfort.png"
              alt="温柔鼓励你的小熊"
              className="w-24 h-24 object-contain"
            />
            <div>
              <h2 className="text-lg sm:text-xl font-black">烤盘塞满香喷喷的甜点啦～</h2>
              <p
                className="text-xs sm:text-sm mt-1 leading-relaxed"
                style={{ color: 'var(--text-secondary)' }}
              >
                本局得分 <strong className="tabular-nums">{score}</strong>！没关系，
                {isKids
                  ? '每一次卡住都是变聪明的好机会，可以时光倒流退一步再想想，或者重开一盘！'
                  : '当前已无合法滑动方向，欢迎复盘或开启新局。'}
              </p>
            </div>
            <div className="w-full flex flex-col gap-2">
              {isKids && history.length > 0 && (
                <button
                  type="button"
                  onClick={() => undo()}
                  className="w-full py-2.5 rounded-2xl text-sm font-black text-white cursor-pointer flex items-center justify-center gap-1.5 shadow-sm"
                  style={{ background: 'var(--accent-caramel)' }}
                >
                  <Undo2 className="w-4 h-4" />
                  时光倒流退一步，再想想！
                </button>
              )}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => newGame()}
                  className="bakery-btn py-2.5 rounded-2xl text-xs font-extrabold cursor-pointer flex items-center justify-center gap-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  开启新局
                </button>
                <button
                  type="button"
                  onClick={() => setStuckModalDismissed(true)}
                  className="bakery-btn py-2.5 rounded-2xl text-xs font-extrabold cursor-pointer flex items-center justify-center gap-1"
                >
                  <Eye className="w-3.5 h-3.5" />
                  查看棋盘
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* D. Dojo Puzzle Outcome Modal (Won or Out-of-Moves) */}
      {activeDojoPuzzle && dojoOutcome !== 'playing' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/35 backdrop-blur-[2px]">
          <div
            role="dialog"
            aria-modal="true"
            aria-label={dojoOutcome === 'won' ? '道馆过关' : '步数用完啦'}
            className="bakery-card modal-pop-in w-full max-w-md rounded-3xl p-6 flex flex-col items-center text-center gap-4"
            style={{
              borderColor: dojoOutcome === 'won' ? 'var(--accent-mint)' : 'var(--accent-caramel)',
              borderWidth: '2px',
            }}
          >
            <img
              src={
                dojoOutcome === 'won'
                  ? '/assets/coach/bear-cheering.png'
                  : '/assets/coach/bear-comfort.png'
              }
              alt="小熊教练"
              className="w-24 h-24 object-contain"
            />
            {dojoOutcome === 'won' ? (
              <>
                <div>
                  <div
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-black mb-1"
                    style={{
                      background: 'var(--accent-mint-soft)',
                      color: 'var(--accent-mint)',
                    }}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />第 {activeDojoPuzzle.number} 关通关！
                  </div>
                  <h2 className="text-xl font-black">太厉害啦！解锁「{activeDojoPuzzle.title}」</h2>
                  <p className="text-xs sm:text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
                    {activeDojoPuzzle.subtitle}
                  </p>
                </div>
                <div className="w-full flex flex-col gap-2">
                  {nextDojoPuzzle ? (
                    <button
                      type="button"
                      onClick={() => startDojoPuzzle(nextDojoPuzzle.id)}
                      className="w-full py-2.5 rounded-2xl text-sm font-black text-white cursor-pointer flex items-center justify-center gap-1.5 shadow-sm"
                      style={{ background: 'var(--accent-mint)' }}
                    >
                      挑战第 {nextDojoPuzzle.number} 关：{nextDojoPuzzle.title}
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={exitDojoToFreePlay}
                      className="w-full py-2.5 rounded-2xl text-sm font-black text-white cursor-pointer"
                      style={{ background: 'var(--accent-berry)' }}
                    >
                      🏆 全部 12 关通关！去自由局大显身手！
                    </button>
                  )}
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveModal('dojo')}
                      className="bakery-btn py-2 rounded-2xl text-xs font-extrabold cursor-pointer flex items-center justify-center gap-1"
                    >
                      <Swords className="w-3.5 h-3.5" />
                      道馆选关
                    </button>
                    <button
                      type="button"
                      onClick={exitDojoToFreePlay}
                      className="bakery-btn py-2 rounded-2xl text-xs font-extrabold cursor-pointer"
                    >
                      回到自由局
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div>
                  <h2 className="text-xl font-black">差一点点就成功啦～</h2>
                  <p
                    className="text-xs sm:text-sm mt-1 leading-relaxed"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {activeDojoPuzzle.tip}
                  </p>
                </div>
                <div className="w-full flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => startDojoPuzzle(activeDojoPuzzle.id)}
                    className="w-full py-2.5 rounded-2xl text-sm font-black text-white cursor-pointer flex items-center justify-center gap-1.5 shadow-sm"
                    style={{ background: 'var(--accent-caramel)' }}
                  >
                    <RotateCcw className="w-4 h-4" />
                    重新挑战本关
                  </button>
                  <div className="grid grid-cols-2 gap-2">
                    {history.length > 0 && (
                      <button
                        type="button"
                        onClick={() => undo()}
                        className="bakery-btn py-2 rounded-2xl text-xs font-extrabold cursor-pointer flex items-center justify-center gap-1"
                      >
                        <Undo2 className="w-3.5 h-3.5" />
                        退回一步
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setActiveModal('dojo')}
                      className="bakery-btn py-2 rounded-2xl text-xs font-extrabold cursor-pointer"
                    >
                      道馆选关
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
