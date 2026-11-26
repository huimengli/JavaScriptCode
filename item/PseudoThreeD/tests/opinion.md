# tests/opinion — cumulative(append-only)

## 2026-10-19-18-25-43 — PseudoThreeD engine,3 verification rounds

53/53 PASS(round1 21/21 math+quat consistency;round2 16/16 cube+painter;round3 16/16 hierarchy+camera+cull+standalone+modes)。Engine verified fit;see tests/2026-10-19-17-23-26_cc/record_{1,2,3}.md。

## 2026-11-26-17-43-30 — demo.html 移入 testPage\PseudoThreeD_AI.html,3 verification rounds

- 轮 1 PASS:移动 + 改名正确(46 行,UTF-8 无 BOM,仅 5 行 src 重写,原 `item\PseudoThreeD\demo.html` 已删除)。
- 轮 2 PASS:5 条相对路径全部命中磁盘文件(`../lt_code.js` + `../item/PseudoThreeD/{core,math,objects,renderer}.js`),无残留 `../../`。
- 轮 3:引擎加载 PASS(4 文件),页面自启动 FAIL —— 启动守卫 `if (ISINIT === true)` 与 `E.init()` 互为前置,永不进入,画布 0 绘制指令;仅把守卫改为 `if (!ready)` 的对照跑得到 2,516,540 条绘制指令。缺陷为移动前既有,非本次引入;已登记 need_user.md Q1。
- 批次详见 tests/2026-11-26-17-38-26_cc/record_{1,2,3}.md + opinion.md。
## 2026-11-26-18-06-00 — 修复启动守卫 + cube 居中 + 光照/背景颜色 UI,3 verification rounds

- 轮 1 PASS(Node 仿真):引擎启动、cube 中心投影 (400,300)、场景对象 1 cube + 1 线(不累积)。
- 轮 2 PASS(浏览器默认态):几何像素 10,925;包围盒中心 (399.5,297);面色 rgb(153,153,153);cssBg rgb(248,248,248);console 0。
- 轮 3 PASS(浏览器 UI 联动):光照 #ff8800 → 面色 rgb(153,82,0);背景 #224466 → cssBg rgb(34,68,102);再改 #00ff00 + #ffffff → 面色 rgb(0,153,0),cssBg rgb(255,255,255);console 0。
- 附带修复:`toRgb` 3 位缩写(如 `#999`)解析;`started` 单次装配守卫(原 demo 每 tick 新建 cube/Tline,场景累积 21 cube + 20 线)。
- 引擎文件与 lt_code.js 未改动;详见 tests/2026-11-26-17-54-43_cc/。
