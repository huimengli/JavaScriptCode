# tests/opinion — cumulative(append-only)

## 2026-10-19-18-25-43 — PseudoThreeD engine,3 verification rounds

53/53 PASS(round1 21/21 math+quat consistency;round2 16/16 cube+painter;round3 16/16 hierarchy+camera+cull+standalone+modes)。Engine verified fit;see tests/2026-10-19-17-23-26_cc/record_{1,2,3}.md。

## 2026-11-26-17-43-30 — demo.html 移入 testPage\PseudoThreeD_AI.html,3 verification rounds

- 轮 1 PASS:移动 + 改名正确(46 行,UTF-8 无 BOM,仅 5 行 src 重写,原 `item\PseudoThreeD\demo.html` 已删除)。
- 轮 2 PASS:5 条相对路径全部命中磁盘文件(`../lt_code.js` + `../item/PseudoThreeD/{core,math,objects,renderer}.js`),无残留 `../../`。
- 轮 3:引擎加载 PASS(4 文件),页面自启动 FAIL —— 启动守卫 `if (ISINIT === true)` 与 `E.init()` 互为前置,永不进入,画布 0 绘制指令;仅把守卫改为 `if (!ready)` 的对照跑得到 2,516,540 条绘制指令。缺陷为移动前既有,非本次引入;已登记 need_user.md Q1。
- 批次详见 tests/2026-11-26-17-38-26_cc/record_{1,2,3}.md + opinion.md。
