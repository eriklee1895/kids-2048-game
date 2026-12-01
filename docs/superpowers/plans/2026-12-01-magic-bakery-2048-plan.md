# 魔法甜点屋 2048（Magic Bakery 2048 For Kids!）分步实施计划

> **依据设计规格**：[2026-12-01-magic-bakery-2048-design.md](../specs/2026-12-01-magic-bakery-2048-design.md)  
> **执行原则**：领域引擎 TDD 先行、全套统一绘本透明插画资产、每步静态检查与测试护航、最终真实浏览器多视口双主题验收。

---

## Task 1：项目脚手架与工具链初始化

- **产出文件**：`package.json`、`tsconfig.json`、`vite.config.ts`、`biome.json`、`index.html`、`.gitignore`、`src/main.tsx`
- **技术配置**：
  - React 19 + TypeScript（`strict: true`）+ Vite 6 + Tailwind CSS v4（`@tailwindcss/vite`）+ Zustand + `lucide-react` + Biome
  - 脚本：`dev`、`build`（`tsc --noEmit && vite build`）、`typecheck`、`test`（`bun test`）、`check`（`biome check .`）、`check:fix`
- **验收标准**：`bun install` 成功，`bun run typecheck` 与 `bun run check` 通过。

---

## Task 2：高糖果绘本原创插画资产生成与透明化处理

- **产出目录**：`public/assets/`
  - `desserts/tier-2.png` ～ `tier-2048.png`（11 级魔法甜点：糖豆、黄油曲奇、蜜桃马卡龙、橘子甜甜圈、草莓纸杯蛋糕、覆盆子圣代、焦糖布丁塔、抹茶千层、奶油水果塔、星空皇冠蛋糕、彩虹城堡蛋糕）
  - `coach/bear-thinking.png`、`bear-cheering.png`、`bear-comfort.png`（小熊甜点师 3 种表情）
  - `badges/badge-{apprentice,eagle-eye,domino-wizard,throne-keeper,dojo-master,doubling-pro}.png`（6 枚糖霜陶瓷浮雕烘焙勋章）
- **画风与质量标准**：
  - 统一温柔高糖果手绘绘本质感（柔和轮廓、奶油高光、无杂乱文字）；
  - 全部处理为干净透明底 PNG 并裁剪紧凑包围盒，确保在「奶油日间」与「蓝莓可可夜间」两种瓷砖背景上均无白边、边缘清晰。

---

## Task 3：纯 TypeScript 领域引擎与单元测试（`src/engine/`）

严禁引入任何 React/DOM/浏览器 API，全部逻辑用 `bun test` 验证：

1. `src/engine/types.ts`：完整定义棋盘、方块、滑移过渡、合并事件、三阶教练、道馆关卡、战绩统计、勋章与设置类型。
2. `src/engine/presets.ts`：5 档难度配置（`3×3` 128/256、`4×4` 512/1024/2048）与 11 级甜点图鉴（名称、$2^n$、糖豆当量、颜色令牌、8 岁友好数学彩蛋）。
3. `src/engine/board.ts`：纯函数状态机——`createInitialBoard`、`simulateMove`（供预览与落子共用）、`commitMove`、`spawnTile`、`isStuck`、`getAnchorCoord`、`getMaxTile`。
4. `src/engine/coach.ts`：5 维可解释评估 + 深度 2 Expectimax 前瞻 + 三阶不剧透小熊教练（`spotlight` / `quiz` / `reveal`）与极具教学意义的二选一对比干扰项生成。
5. `src/engine/puzzles.ts`：3 大段位 12 关「烘焙道馆」精选微残局（含确定性脚本与自定义过关判定器）。
6. `src/engine/badges.ts`：6 枚原创烘焙侦探勋章进度计算与解锁判定。
7. `src/engine/__tests__/{board,coach,puzzles,badges}.test.ts`：覆盖全部核心规则、边界用例、12 关确定性通关路径校验、策略方向正确性与独立/辅助战绩隔离。

- **验收标准**：`bun test` 全部测试 100% 通过。

---

## Task 4：程序化烘焙音效、持久化与 Zustand 状态编排

1. `src/audio/soundEngine.ts`：纯 Web Audio API 实时合成轻滑木盘声、按等级递增的 C 大调五声音阶马林巴合并音、多合和弦、新甜点竖琴琶音、倒带撤回音与温和低音。
2. `src/storage/persistence.ts`：版本化 `localStorage`（`bakery-2048:v1`），带容错解析、默认值合并与内存静默降级。
3. `src/state/useGameStore.ts`：统一编排对局状态、20 步撤销栈、「先看再滑」预览方向、小熊三阶教练与自主破局欢呼、烘焙道馆、甜点图鉴首次解锁庆贺、王座守卫率追踪、儿童 ⇄ 标准模式无损切换与统计持久化。

- **验收标准**：`bun run typecheck` 通过，状态流转无竞态或越界。

---

## Task 5：高糖果绘本双主题样式与核心主玩法 UI

1. `src/ui/styles/theme.css`：奶油日间 & 蓝莓可可夜间双主题 CSS Tokens、11 级糖果釉面瓷块样式、GPU `translate3d` 滑移、果冻合并弹跳、算式气泡上浮、糖粉彩屑与 `prefers-reduced-motion` 适配。
2. `src/ui/components/TopBar.tsx`：简洁顶栏（品牌、儿童/标准切换、分数/最高分、快捷功能入口、静音与日夜主题切换）。
3. `src/ui/components/EvolutionLadder.tsx`：盘顶 `2 → 4 → … → 2048` 甜点倍增进化梯，标示当前最高甜点与目标终点。
4. `src/ui/components/BoardStage.tsx`：3×3 / 4×4 绘本烤盘、稳定 ID GPU 滑动方块（甜点插画 + 高对比数字胶囊 + 王座皇冠）、**「先看再滑」实时残影预览层（虚线轨迹 + 合并光环 + `4+4→8` 预告标签 + 王座预警）**、实时合并算式气泡与防误触触屏手势。
5. `src/ui/components/DirectionPad.tsx`：桌面悬停预览/点击滑出、触屏两段式预览确认的儿童可视化方向盘 + 预览白话点评条 + 时光倒流/小熊提示/先看再滑开关。
6. `src/ui/components/BearCoachBar.tsx`：小熊三阶渐进思考教练卡片、自主破局欢呼横幅，以及**屏幕居中**的达标胜利弹窗、首次解锁新甜点弹窗与温和卡住救援弹窗。

---

## Task 6：互动学习弹窗套件与全局键盘编排

1. `src/ui/components/DojoModal.tsx`：3 大段位 12 关烘焙道馆关卡选择器与通关星章展示。
2. `src/ui/components/AlmanacModal.tsx`：11 级甜点进化图鉴（已解锁详情 + 2 的幂趣味数学彩蛋，未解锁剪影激发探索欲）。
3. `src/ui/components/ClassroomModal.tsx`：6 节小熊动画小课堂（3 节规则入门 + 3 节策略进阶），内置真实迷你棋盘分步动画、播放/暂停/选帧及一键跳转道馆实战。
4. `src/ui/components/StatsModal.tsx`：6 枚原创烘焙勋章墙 + 独立/总战绩双维统计。
5. `src/ui/components/SettingsModal.tsx`：5 档难度、王座角落偏好、教学脚手架开关、双主题与数据重置。
6. `src/ui/App.tsx`：紧凑一屏布局、主题同步与完整键盘快捷键（方向键 / WASD、`Shift+方向` 预览、`Z` 撤回、`H` 教练、`P` 预览开关、`R` 重开、`Esc` 关闭弹窗）。

---

## Task 7：自动化质量校验、真实浏览器实机验收与文档收尾

1. 运行 `bun run check`（Biome）、`bun test`、`bun run build`（`tsc --noEmit && vite build`），确保零错误零警告。
2. 启动 `bun run dev`，使用浏览器实机验证：
   - 桌面端（1280×860）与移动端（390×844）一屏排版无溢出；
   - 奶油日间 / 蓝莓可可夜间双主题与全部原创透明插画加载清晰、数字高对比度；
   - 「先看再滑」预览、小熊三阶教练问答与揭晓、烘焙道馆闯关、甜点图鉴、动画小课堂、时光倒流撤回与儿童 ⇄ 标准模式切换全链路零控制台报错。
3. 补充 `AGENTS.md` 与 `docs/kids-gameplay-guide.md`，清理并提交最终代码。
