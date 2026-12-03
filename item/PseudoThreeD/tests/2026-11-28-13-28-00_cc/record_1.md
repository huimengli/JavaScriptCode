# round1 record(keliit_ai.html 引擎级校验,Node 桩)

- 时间:2026-11-28-14-03-29(节点运行,工作目录 = 仓库根)
- 场景:`item/PseudoThreeD/tests/2026-11-28-13-28-00_cc/round1.js` —— 桩 document/window/lt_code + ctx(记录 fill 多边形与 fillText),按加载顺序跑 core/math/objects/renderer/dom3d,再把 `testPage/keliit_ai.html` 页内脚本读进全局,手工执行 `lt_code.onload()` 与 addRun(等价页面启动),然后 `layout(); D.render();` 断言。
- 期望:quad 数 == rect 数;投屏 bbox 与「设计像素 x=px-600, y=py-450, k=1-(z+300)/900」换算一致(<1px);painter fill 序列 z 不增(远先画);每个 rect 的 `s.c` 原样进 `fillStyle`;fillText 次数 == labels 统计;pick 20 个可拾取中心命中自己,10 个非交互区中心返回 null;进入 admin 后状态行目录变化。
- 实际(第 2 次运行):`round1 pass=10 fail=0 rects=45 polys=45 labels=38 fills=45 k(z0)=0.6667`
  - 1 quad 数 == rect 数 PASS;2 fill 次数 == rect 数 PASS;3 labels == 逐 rect 换行行数之和、fillText 次数 == labels PASS
  - 5 投屏 bbox 全 rect 误差 < 1px PASS;6 painter z 不增(45 次 fill 全匹配 rect)PASS;7 全部 s.c 原样进 fillStyle PASS
  - 8 按钮「后退」文字投屏中心与期望一致,字号 = round(14*k)=round(14*0.6333)=9 PASS
  - 9 pick 20/20 命中(按钮 4 + 目录块 3 + 行单元 10 + 下载/删除 3)PASS;10 非交互区(表头/标题/状态行/面板)7+3 中心 pick 返回 null PASS;11 进入 admin 后状态行 `目录:root/admin` PASS
- 结果:10/10 PASS(第 2 次)
- 备注(第 1 次暴露的问题与修法):
  1. `requestAnimationFrame is not defined` → 桩补 `global.requestAnimationFrame = function(){return 0;}` + `global.performance`(页面 rAF 循环节点里不跑,断言直接调 layout/render)。
  2. pick 用例的 tree rect 名写错:rect id = `tree-` + pathOf(node),即 `tree-root`、`tree-root/admin`、`tree-root/admin/文档`;root 只有 3 个子项,没有 row-3。改成真实 id 后 20/20。
  3. `head-*`/`dirRow`/`status` 是 pickable:false(非交互),中心 pick 应返回 null,单独列成第 10 项断言(原来混在命中用例里)。
  4. `JSON.stringify(rect)` 崩溃(rect.meta.node.__parent 成环)→ 用 brief() 打印 id/x/y/w/h。
  5. labels 37 vs 有文字 rect 35:一个 rect(状态行/标题类长文本)按 maxW 换行成 2 行 —— labels 是**行数之和**不是 rect 数,断言改成逐 rect 调 fillTextAt 求行数之和(第 3 项)。
  6. 桩必须在 `P.init(800,600)` 后手工 `P.ctx = ctxStub`(init 把 ctx 绑在 canvas 对象上,不是它的 2D ctx,见 tests/2026-11-27-19-06-25_cc 同规则)。
