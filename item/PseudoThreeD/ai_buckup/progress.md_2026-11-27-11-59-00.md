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

## session 2026-11-26-17-54-43 — 修复启动守卫 + cube 居中 + 光照/背景颜色 UI

- 需求(need_user.md Q1 答复):「先修这一行,然后添加一个 cube 到画面正中,添加一个 UI 允许修改光照颜色和背景颜色」(records/2026-11-26-17-54-43.md)。
- 改动仅限 testPage\PseudoThreeD_AI.html(引擎 4 文件与 lt_code.js 未改动):启动守卫 if (ISINIT === true) → if (!ready);新增 started 单次装配守卫;新增 UI(光照颜色/背景颜色两个 input[type=color] + 状态行);光照 = 基色逐通道乘(记录 baseColor,每帧重着色);背景 = canvas CSS 背景;cube 中心 (0,0,0) + 相机 (0,0,-300) → 中心投影 (400,300) = 画布中心。
- 已 fixed(实现过程中实测发现):toRgb 3 位缩写(#999)解析错误(实测面色 rgb(2,86,65));started 守卫修复前每 tick 新建 cube/Tline(场景累积 21 cube + 20 线)。
- verification test 3 轮(用户未要求 20 轮):轮 1 Node 仿真 PASS;轮 2 浏览器默认态 PASS(几何像素 10,925,包围盒中心 399.5,297,面色 rgb(153,153,153),cssBg rgb(248,248,248),console 0);轮 3 浏览器 UI 联动 PASS(#ff8800 → 面色 rgb(153,82,0),背景 #224466 → cssBg rgb(34,68,102);#00ff00 + #ffffff → 面色 rgb(0,153,0),cssBg rgb(255,255,255);console 0)。详见 tests/2026-11-26-17-54-43_cc/。
- 浏览器实测方法:临时静态服务器(127.0.0.1:8765,同一 run 内启动并关闭)托管页面,浏览器打开后用 getImageData 采样像素 + getComputedStyle 读背景 + console 计数;截图与 canvas 导出图存档于用户 Downloads。
- 已 update:README.md(使用 + UI + 历史)、tree.md(重建)、tests/opinion.md(累积)、need_user.md(Q1 → done,归档 ai_buckup/need_user.md_2026-11-26-17-54-43.md)、todo.md(勾选)。
- 未 push:local commit only(见下表)。

## session 2026-11-26-18-58-15 — UI 增加 FPS 开关 + 旋转模式选择器 + 鼠标操作开关

- 需求(用户 2026-11-26):① UI 添加 FPS(性能显示器)开关;② UI 添加旋转选择器;③ UI 添加鼠标操作 cube 的开关。澄清答复:旋转选择器 = 下拉模式(关闭/绕X/绕Y/绕Z/绕XY);鼠标 = 右键拖拽位置、左键拖拽旋转(records/2026-11-26-18-58-15.md)。
- 改动仅限 testPage\PseudoThreeD_AI.html(237 行;引擎 4 文件与 lt_code.js 未改动):新增 `#rotMode` select、`#fpsOn`/`#mouseOn` checkbox 与 `#fpsVal` 显示行;旋转状态拆为自增量(rotX/rotY/rotZ)+ 用户角(userRotX/userRotY)+ 位置(pos.x/pos.y),`applyPose()` 统一写回 `cube.Tobject`;`render()` 内统计帧数并按 1 s 窗口刷新 FPS 文本;canvas 挂载 mousedown/mousemove/mouseup/mouseleave/contextmenu(右键 preventDefault);开关关闭时拖拽与 FPS 显示均不生效。
- verification test 3 轮(用户未要求 20 轮):轮 1 Node 仿真 PASS;轮 2 浏览器 PASS(500 ms 增量 20/10 = 20 fps;FPS 开关显示 21;切 z 后 X/Y 冻结 108/54,Z 6→17);轮 3 浏览器 PASS(左键拖拽 userRotX+10/userRotY+25 位置不变;右键拖拽 pos(-20,+40) 角度不变,包围盒中心 (397,298)→(389,312);开关关闭后拖拽无效;console 0)。详见 tests/2026-11-26-18-58-15_cc/。
- 浏览器实测方法:同一 run 内起临时静态服务器(127.0.0.1:8766/8767)托管页面,`dsh_browser_check` 勾选开关、`dsh_browser_select` 切换模式、`dsh_browser_drag` 真实左键拖拽、合成 `MouseEvent(button=2)` 验证右键分支,`getImageData` 采样包围盒;截图/画布导出存档于用户 Downloads(ptd_v4_canvas_moved.png)。
- 已 update:README.md(UI 章节)、tree.md(重建)、tests/opinion.md(累积)、todo.md(勾选)、records/2026-11-26-18-58-15.md(结果)。
- 未 push:local commit only(见下表)。

## session 2026-11-26-19-41-54 — 性能优化(fps≥25)+ 产物只写工作区 + 新增 Loader(.obj/.glb)

- 需求(用户 2026-11-26 三条,records/2026-11-26-19-41-54.md):① 优化性能到 fps ≥ 25;② 不要把东西落盘或保存到工作区外面;③ 项目是否支持加载 obj/glb,不支持则增加 `PseudoThreeD\Loader\`(只需支持这两种)。
- ① 已执行:`testPage\PseudoThreeD_AI.html` 渲染循环 50 ms `setInterval` → `requestAnimationFrame` + delta-time(自增量 `steps = dt·20` 保持原基准速度),`lightDirty` 脏标记使逐面重着色只在光照变化时发生;浏览器实测 **60 fps**(此前 20~21)。
- ② 已执行:验证产物只写工作区内(页面 `toDataURL` + Node `fs` → `verify/2026-11-26-19-41-54/`);浏览器工具 `savePath` 写入其虚拟下载目录(Node `fs` 不可见)且属工作区外,已停用;历史 Downloads 验证图被用户删除,归档 0 文件(verify/README 如实记录)。
- ③ 已执行:新增 `item\PseudoThreeD\Loader\`:`objLoader.js`(120 行,.obj 解析)、`glbLoader.js`(463 行,GLB 解析 + `toTobject` + `load/loadObjUrl/loadGlbUrl`)、`README.md`、`samples/`(cube.obj/pyramid.obj/cube.glb + make_cube_glb.js)、`models/`(cow.obj 2903/5804、beast.obj 32311/64618、Fox.glb 1728/576);产出 `Tobject`,引擎 4 文件与 lt_code.js 未改动。页面新增模型 UI(预置模型 + 本地文件 + 面数预算 + 点标记 + 自适应尺寸 + 卸载)。
- 实测帧率:默认 60;Fox.glb 60;cow 预算2000 58;beast 预算2000 60;cow 全量 5804 面 18;beast 预算20000 12;beast 全量约 2(逐面 fill 的固有代价,用预算保 ≥ 25);开启引擎背面剔除反而降帧(cow 全量 18 → 9),不作默认优化;console 全程 0。
- 子智能体:本批曾派子代 6e3d276d 写 Loader,被用户叫停(规则入 todo:不允许使用子智能体);其产物由本 Agent 接管校验:修复 GLB chunk 类型常量写反(改 4 字节 ASCII 判定 + 剥 NUL/空格补齐)、补 `maxTriangles`/`markers`/`tobj.model`/`bbox`,重新生成 cube.glb(1004 B,材质 #3399e6)。
- verification test 3 轮(用户未要求 20 轮):轮 1 PASS(obj 数值全命中);轮 2 PASS(Fox 1728/576、cube.glb 8/12 #3399e6、beast 281 ms、magic 拒绝);轮 3 PASS(toTobject 注册/包围盒/yFlip/maxTriangles 精确 + 浏览器帧率/卸载复原)。详见 tests/2026-11-26-19-41-54_cc/。
- 已 update:README.md(Loader 章节 + 帧率实测)、tree.md(重建)、tests/opinion.md(累积)、verify/README(归档说明修正)、todo.md(勾选)、records/2026-11-26-19-41-54.md(结果)。
- 未 push:local commit only(见下表)。
## session 2026-11-26-21-22-58 — 修复 file:// 打开页面无法加载模型

- 需求(用户 2026-11-26):「通过 file:///…/testPage/PseudoThreeD_AI.html 打开的无法加载模型」(records/2026-11-26-21-22-58.md)。
- 根因:预置模型走 `fetch("../item/PseudoThreeD/Loader/models/…")`,`file://` 协议下浏览器禁止 fetch/XHR(抛 `TypeError: Failed to fetch`)→ 预置模型必失败;浏览器工具亦不能开 file:// 验证。
- 已执行:① 新增 `Loader/samples/make_preset_data.js` 生成 5 个 `Loader/models/<name>.data.js`(预置注册表,text/base64,全部写在工作区内);② 页面预置模型改 `<script>` 注入(`PRESET_SRC`/`loadScript`/`loadPreset`/`addPresetModel`,`atob` 解码后 parseGlb),页面 `fetch(` 降为 0;本地文件走 FileReader(协议无关)。引擎 4 文件与 lt_code.js 未改动。
- verification test 3 轮(用户未要求 20 轮):轮 1 PASS(5 预置模型注入加载数值命中,console 0);轮 2 PASS(data.js 逐字节一致 + 解析等价);轮 3 PASS(文件选择 pyramid.obj/Fox.glb + 卸载,61 fps,console 0)。详见 tests/2026-11-26-21-22-58_cc/。
- 已 update:README.md(file:// 兼容说明)、Loader/README.md(预置注册表章节)、tree.md(重建)、tests/opinion.md(累积)、todo.md(勾选)、records/2026-11-26-21-22-58.md(结果)。
- 未 push:local commit only(见下表)。
## session 2026-11-26-21-38-11 — 模型加载隐藏 cube + 滚轮缩放模型 + 参考线开关

- 需求(用户 2026-11-26 三条,records/2026-11-26-21-38-11.md):① 加载模型后 cube 没消失(看着不对);② 添加滚轮缩放模型;③ 询问那条绿色的线是什么。
- ① 已执行:`#cubeOn` 开关(默认开),`addModel()` 自动关闭并 `delete E.objects[cube.Tobject.UUID]`,`removeModel()` 恢复;显隐仅用注册表增删(引擎无改动)。实测模型态 cubeKey=false、像素 7581;卸载后 cubeKey=true、63 fps。
- ② 已执行:canvas `wheel` 监听(非 passive + preventDefault),每格 ×1.1/÷1.1,夹紧 0.02~50,写 `modelObj.transform.scale`(引擎 applyMap 逐轴乘 scale,Node 实测 80→160→40 线性);状态行显示缩放。实测 in×5 → 1.611(像素 7581→19114),out×5 回到 1。
- ③ 已答复:绿线 = 页面装配时创建的独立参考线 `Tline(null, 2, "#0a0", -160,-160,250, 160,-160,250)`(n=null → 独立注册在 `PTD.lines`,画面下方 y=-160,z=250),用于观察自转/投影基准,与 cube 与模型无关;新增 `#refLineOn` 开关(默认开)可隐藏(绿像素 378→0→376)。
- verification test 3 轮(用户未要求 20 轮):轮 1 PASS(隐藏/恢复/参考线开关 + console 0);轮 2 PASS(缩放 1.611 与回 1、界 0.02/50);轮 3 PASS(Node scale 线性 + 引擎 diff 空 + 页面 fetch 0)。详见 tests/2026-11-26-21-38-11_cc/。
- 工具限制:`dsh_browser_scroll` 不产生 DOM wheel 事件(画布/文档 wheel 计数 0),故滚轮用 `dispatchEvent(new WheelEvent)` 验证同一监听器路径。
- 已 update:README.md(UI + 绿线说明)、tree.md(重建)、tests/opinion.md(累积)、todo.md(勾选)、records/2026-11-26-21-38-11.md(结果)。
- 未 push:local commit only(见下表)。
## session 2026-11-26-22-04-47 — 鼠标与自转作用到当前激活对象(模型优先)

- 需求(用户 2026-11-26,records/2026-11-26-22-04-47.md):「鼠标操作不能操作加载的模型吗?」
- 根因:`applyPose()` 只写 `cube.Tobject`(角度+位置),模型是独立 Tobject 从不被写;模型加载后 cube 自动隐藏 → 拖拽作用在看不见对象上。
- 已执行:页面加 `activeObj()`(模型优先)与 `applyPose()` 写激活对象(引擎无改动);左键旋转/右键移动/自转都作用模型,卸载后回到 cube;状态行显示作用目标;`activeName()` 改用 `lastName`(Loader 默认名 `"obj"` 不直观)。
- verification test 3 轮(用户未要求 20 轮):轮 1 PASS(真实拖拽 euler +>25、右键 pos +50、bbox 462→491、cube 冻结);轮 2 PASS(自转 40°/s+20°/s、关闭冻结、缩放 1.331 时角度保持、卸载后 cube 继续自转);轮 3 PASS(activeName cube→cow.obj→Fox.glb→cube、引擎 diff 空、fetch 0);console 全程 0。详见 tests/2026-11-26-22-04-47_cc/。
- 已 update:README.md(鼠标作用目标 + 共享状态说明)、tree.md(重建)、tests/opinion.md(累积)、todo.md(勾选)、records/2026-11-26-22-04-47.md(结果)。
- 未 push:local commit only(见下表)。
## session 2026-11-27-11-43-17 — GLB 色彩增强:模型颜色选择器 + 贴图逐面近似着色

- 需求(用户 2026-11-27,records/2026-11-27-11-43-17.md):「现在显示GLB模型没法显示色彩吗?」→ 答复后选择 `3`(两个都做:模型颜色选择器 + 贴图近似着色)。
- 已执行:① Loader `glbLoader.js` 解析 `TEXCOORD_0` → `model.uvs`/`faceTex`/`textures`(内嵌 PNG bytes)+ `toTobject` 的 `tobj.faceIndex`;② 页面 `#texOn`(默认开)+ `#modelColor`/`#modelColorOn`(默认关),`new Blob` + `createImageBitmap`(回退 Image)解码缓存整块 getImageData,每面 3 UV 最近像素平均;面色优先级 贴图 > baseColorFactor > 模型色(只覆盖无色面) > 默认 `#999`。引擎 4 文件与 lt_code.js 未改动。
- 关键修正:TextureInfo 字段是 `index`(不是 `texture`),第一版 `faceTex` 全 -1、`textures:0`。
- verification test 3 轮(用户未要求 20 轮):轮 1 PASS(Fox uvs 1728/faceTex [0]/PNG 合法;cube.glb 保 `#3399e6`;faceIndex 恒等);轮 2 PASS(Fox 32 毛色、主色 `rgb(219,135,41)`、关闭回 `#999`、缓存复用、导出图肉眼可见橙狐;console 0);轮 3 PASS(cow `#999`→红、cube.glb 保蓝、Fox 贴图优先、Fox 关贴图变红;fps 56~61;引擎 diff 空;console 0)。详见 tests/2026-11-27-11-43-17_cc/ 与 verify/2026-11-27-11-43-17/。
- 已 update:Loader/README.md(新章节)、README.md(UI + 优先级)、tree.md(重建)、tests/opinion.md(累积)、todo.md(勾选)、records/2026-11-27-11-43-17.md(结果)。
- 未 push:local commit only(见下表)。
## Git Commit Records

| time | branch | hash | message | remote |
| --- | --- | --- | --- | --- |
| 2026-10-19-18-27-48 | future/AI_PseudoThreeD | caa4e167b9cc809b97a66202423be7eaf9f020eb | feat(AI): add PseudoThreeD Canvas2D software-rendered 3D engine | 未 push(local only) |
| 2026-10-19-18-29-20 | future/AI_PseudoThreeD | (docs commit;its hash = git log newest after commit 2) | docs(AI): persist engine commit hash records in progress/records/todo | 未 push(local only) |
| 2026-11-26-17-52-30 | future/AI_PseudoThreeD | 81b7ff6df0e5a1b3ff4e123d50a2086dd2d630ce | refactor(AI): move PseudoThreeD demo page to testPage/PseudoThreeD_AI.html | 未 push(local only) |
| 2026-11-26-17-52-30 | future/AI_PseudoThreeD | (此 docs commit 的 hash = git log 最新一条) | docs(AI): record move commit hash in progress | 未 push(local only) |
| 2026-11-26-18-15-30 | future/AI_PseudoThreeD | 5137a92df0a18a670c3ceed94ba047e19bbe7cd5 | feat(AI): centered cube + light/background color UI in testPage/PseudoThreeD_AI.html | 未 push(local only) |
| 2026-11-26-18-15-30 | future/AI_PseudoThreeD | (此 docs commit 的 hash = git log 最新一条) | docs(AI): record feature commit hash in progress | 未 push(local only) |
| 2026-11-26-19-16-30 | future/AI_PseudoThreeD | 1b560db96eaa8155bce56fbd1b14e37a99cd5804 | feat(AI): FPS toggle, rotation mode selector and mouse control in testPage/PseudoThreeD_AI.html | 未 push(local only) |
| 2026-11-26-19-16-30 | future/AI_PseudoThreeD | (此 docs commit 的 hash = git log 最新一条) | docs(AI): record feature commit hash in progress | 未 push(local only) |
| 2026-11-26-21-02-00 | future/AI_PseudoThreeD | 991f8c6796503b9ed5acabf1ad5d479d7042fa2f | feat(AI): rAF render loop (60 fps) and OBJ/GLB model loader UI with Loader/objLoader+glbLoader | 未 push(local only) |
| 2026-11-26-21-02-30 | future/AI_PseudoThreeD | (此 docs commit 的 hash = git log 最新一条) | docs(AI): record loader/perf commit hash, rebuild tree, Loader README + verify rule, 3 rounds tests | 未 push(local only) |
| 2026-11-26-21-41-00 | future/AI_PseudoThreeD | 1d19dfd70d0ab8abc9425d56662b8b2b6dd1a8a1 | fix(AI): load preset models via script injection so the page works under file:// | 未 push(local only) |
| 2026-11-26-21-41-30 | future/AI_PseudoThreeD | (此 docs commit 的 hash = git log 最新一条) | docs(AI): record file:// fix commit hash, Loader README preset registry, rebuild tree, 3 rounds tests | 未 push(local only) |
| 2026-11-26-21-53-00 | future/AI_PseudoThreeD | ade3aa25bc8c98852c6a75955d0fdc753c718e0d | feat(AI): hide demo cube when a model loads, wheel zoom for models, reference line toggle | 未 push(local only) |
| 2026-11-26-21-53-30 | future/AI_PseudoThreeD | (此 docs commit 的 hash = git log 最新一条) | docs(AI): record cube-hide/wheel-zoom commit hash, README UI + reference line answer, rebuild tree, 3 rounds tests | 未 push(local only) |
| 2026-11-26-22-17-30 | future/AI_PseudoThreeD | 39aeb1c1431df0a174a441e22575ee5c1aad9bfa | feat(AI): mouse drag and auto rotation drive the active object (loaded model first, cube otherwise) | 未 push(local only) |
| 2026-11-26-22-18-00 | future/AI_PseudoThreeD | (此 docs commit 的 hash = git log 最新一条) | docs(AI): record active-object commit hash, README mouse target, rebuild tree, 3 rounds tests | 未 push(local only) |