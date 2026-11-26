# 测试轮 3 — 浏览器+Node:激活名字、静态检查、引擎未改动

- 时间:2026-11-26-22-14-00
- 场景:服务器(127.0.0.1:8784)采样 `activeName()`(无模型/加载 cow.obj/切 Fox.glb/卸载)+ 拖拽后状态行;`git diff --stat` 引擎 4 文件;页面静态标记与 `fetch(` 计数。
- 期望:激活名字用页面记录的文件名(不是 Loader 默认 `"obj"`);拖拽后状态行显示目标;引擎 4 文件 diff 为空;`activeObj`/`applyPose` 标记存在,`setStatus(` 未定义调用已消除,`fetch(` 0。
- 实际:`activeName()` 依次 `cube` → `cow.obj` → `Fox.glb` → `cube`;拖拽后 status `鼠标旋转→cow.obj`;引擎 diff 为空;页面 `function activeObj()`/`var o = activeObj();`/`activeName()` 均 true,`setStatus(` false,`fetch(` 0;console 0。
- 结果:PASS
- 附带修正:`activeName()` 原写 `modelObj.model.name`(cow.obj 无 `o` 行 → Loader 默认名 `"obj"`,状态行显示 `→obj` 不直观),改为使用页面记录的 `lastName`。
