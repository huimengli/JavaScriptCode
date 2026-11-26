# 测试轮 3 — 引擎加载与页面运行(Node 仿真)

- 时间:2026-11-26-17-43-10
- 场景:Node 中 stub `lt_code`(newDom/getCtx/addChild/init/onload setter/addRun/setInterval),按页面 src 顺序加载 4 个引擎文件,执行页面内联脚本,推进 40 个 run tick,统计画布绘制指令。
- 期望:4 个引擎文件加载成功;引擎命名空间 `lt_code.PseudoThreeD` 建立;页面产生绘制指令。
- 实际:4 文件全部加载;命名空间 object、`vector3`/`cubeTobject` 为 function;绘制指令 0 条,`ISINIT` 恒为 false。
- 补充对照:仅将启动守卫 `if (lt_code.PseudoThreeD.ISINIT === true)` 改为 `if (!ready)` 后重跑 → ISINIT=true,绘制指令 2,516,540 条(moveTo 405,080 / lineTo 660,920 / fill 298,480 / stroke 277,160 / arc 170,560)。
- 结果:路径与引擎 PASS;页面自启动 FAIL(缺陷,非本次移动引入)
- 备注:根因是循环条件 —— `ISINIT` 只有在 `E.init()` 之后才为 true,而页面只在 `ISINIT === true` 时才调用 `E.init()`,永不进入;第二 run 项依赖 `ready` 亦永不执行。已登记 need_user.md Q1。
