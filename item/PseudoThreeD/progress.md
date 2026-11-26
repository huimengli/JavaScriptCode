# progress — PseudoThreeD engine

## session 2026-10-19-18-25-43 — engine complete

- 已 created:core.js,math.js,objects.js,renderer.js,demo.html,harness.js,全部 docs(folder-local)。
- verification test 3 轮 rule:user did not request 20-round explicit -> 3 轮。结果 21+16+16 = 53/53 PASS(Node harness,real runs 2026-10-19-18-25-43)。
- 已 fixed during development:FromEuler PTD alias,walk() Tline/Tsurface shape guard,独立时 Tline/Tsurface emit own geometry rec,cubeTobject this.type,Euler.setFromQuaternion cx = sqrt(1-sinEx^2) fix,ops reset windows in harness。
- constraint 记录:lt_code.js / item\pseudoThreeD.js untouched (verified via git status:only folder files added)。
- 未 push:local commit only。

## session 2026-11-26-17-38-26 — demo.html → testPage\PseudoThreeD_AI.html

- 需求:demo.html 移入 `testPage\` 并改名 `PseudoThreeD_AI.html`(records/2026-11-26-17-38-26.md,todo 已勾选)。
- 已执行:新文件 `testPage\PseudoThreeD_AI.html`(UTF-8,无 BOM,46 行);删除 `item\PseudoThreeD\demo.html`。
- 已 fixed 相对路径(L9-13):`../../lt_code.js` → `../lt_code.js`;`{core,math,objects,renderer}.js` → `../item/PseudoThreeD/*.js`(否则 testPage\ 下 404)。
- verification test 3 轮(用户未要求 20 轮):轮 1 PASS(文件/编码),轮 2 PASS(路径解析),轮 3 引擎加载 PASS / 页面自启动 FAIL —— 启动守卫 `if (ISINIT === true)` 与 `E.init()` 互为前置,页面永不绘制;对照(守卫改 `if (!ready)`)得 2,516,540 条绘制指令。缺陷为移动前既有,非本次引入。详见 tests/2026-11-26-17-38-26_cc/。
- 已 update:README.md(使用章节 + 已知缺陷)、tree.md(重建)、tests/opinion.md(累积)、need_user.md(Q1)。
- 阻塞:need_user.md Q1(是否授权修复启动守卫)status=wait;相关修复任务不推进。
- Git:本地 commit only,未 push(见下表)。

## Git Commit Records

| time | branch | hash | message | remote |
| --- | --- | --- | --- | --- |
| 2026-10-19-18-27-48 | future/AI_PseudoThreeD | caa4e167b9cc809b97a66202423be7eaf9f020eb | feat(AI): add PseudoThreeD Canvas2D software-rendered 3D engine | 未 push(local only) |
| 2026-10-19-18-29-20 | future/AI_PseudoThreeD | (docs commit;its hash = git log newest after commit 2) | docs(AI): persist engine commit hash records in progress/records/todo | 未 push(local only) |
| 2026-11-26-17-52-30 | future/AI_PseudoThreeD | 81b7ff6df0e5a1b3ff4e123d50a2086dd2d630ce | refactor(AI): move PseudoThreeD demo page to testPage/PseudoThreeD_AI.html | 未 push(local only) |
| 2026-11-26-17-52-30 | future/AI_PseudoThreeD | (此 docs commit 的 hash = git log 最新一条) | docs(AI): record move commit hash in progress | 未 push(local only) |
