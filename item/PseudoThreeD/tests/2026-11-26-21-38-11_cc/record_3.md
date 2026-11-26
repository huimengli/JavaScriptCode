# 测试轮 3 — Node:scale 变换线性 + 引擎未改动 + 页面静态检查

- 时间:2026-11-26-21-49-00
- 场景:stub `lt_code` + 记录 ctx,`vm.runInThisContext` 加载引擎 4 文件 + Loader;`Tobject` 两点 (±60,±60,0),`transform.scale` 设 1/2/0.5,用 `worldOf`→`viewOf`→`k = 1 - z/DOF` 计算屏幕间距;`git diff --stat` 引擎 4 文件;页面静态标记检查。
- 期望:scale 逐轴乘 → 屏幕间距线性(80 → 160 → 40);引擎 4 文件 diff 为空;页面含 wheel 监听、cube/refLine 显隐函数,且 `fetch(` 计数 0(21-22-58 的修复保持)。
- 实际:scale1 `[80,80]`、scale2 `[160,160]`、scale0.5 `[40,40]`(线性,引擎 `applyMap` 已支持,无需改动);引擎 diff 为空;页面 `addEventListener("wheel", onWheel`/`setCubeVisible`/`setRefLineVisible` 均存在,`fetch(` 0 次;页面相对 HEAD `+75 -4`。
- 结果:PASS
