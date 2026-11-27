# progress — PseudoThreeD engine

<!-- 已归档于 ai_buckup/progress.md_2026-11-27-11-59-00.md(104 行 > 100,2026-11-27-11-59-00 压缩:前 7 个会话抽成摘要,Git 提交记录全表保留) -->

## 早期会话摘要(2026-10-19 ~ 2026-11-26-19-41-54,详见 ai_buckup 备份与 records/tests)

- 2026-10-19-18-25-43 引擎完成:core/math/objects/renderer + harness + docs;3 轮 Node 验证 53/53 PASS;开发中修 FromEuler 别名、walk() Tline/Tsurface 形状守卫、cubeTobject this.type、Euler 四元数 cx 公式。
- 2026-11-26-17-38-26 页面移入 `testPage/PseudoThreeD_AI.html` + 相对路径修正;发现启动守卫缺陷(`if (ISINIT === true)` 与 `E.init()` 互前置,页面永不绘制),need_user Q1 → 已答复解决。
- 2026-11-26-17-54-43 修复启动守卫(`if (!ready)` + `started` 守卫)+ cube 居中(投影中心 400,300)+ 光照/背景颜色 UI;修 `toRgb` 3 位缩写解析;3 轮 PASS(浏览器像素实测面色/背景)。
- 2026-11-26-18-58-15 FPS 开关 + 旋转模式(关闭/绕X/绕Y/绕Z/绕XY)+ 鼠标操作(左键旋转、右键移动);3 轮 PASS(增量 20/10、拖拽角度/位置、开关关闭无效)。
- 2026-11-26-19-41-54 rAF + delta-time(20fps → 60fps)+ `lightDirty` 脏标记;产物只写工作区内(浏览器工具 `savePath` 是虚拟 downloadDir,Node `fs` 不可见);新增 `Loader/`(objLoader 120 行、glbLoader 463 行、models/ 与 samples/);子代 6e3d276d 被用户叫停(规则入 todo:不允许子智能体),其 GLB chunk 类型常量写反由本 Agent 修复(4 字节 ASCII 判定 + 剥 NUL/空格)。实测:Fox 60、cow 预算2000 58、beast 预算2000 60、cow 全量 18、beast 全量 ~2、开启背面剔除反降(18→9)。

## session 2026-11-26-21-22-58 — 修复 file:// 打开页面无法加载模型

- 根因:预置模型走 `fetch("../item/PseudoThreeD/Loader/models/…")`,`file://` 下浏览器禁止 fetch/XHR → 必失败(浏览器工具也不能开 file:// 验证)。
- 已执行:`Loader/samples/make_preset_data.js` 生成 5 个 `Loader/models/<name>.data.js` 注册表;页面改 `<script>` 注入(`PRESET_SRC`/`loadScript`/`loadPreset`/`addPresetModel` + `atob`),页面 `fetch(` 降为 0;本地文件走 FileReader。引擎与 lt_code.js 未改动。
- 3 轮全 PASS(注入加载数值命中;data.js 逐字节一致 + 解析等价;文件选择 + 卸载 61 fps;console 0)。详见 tests/2026-11-26-21-22-58_cc/。
- 未 push:local commit only(见下表)。

## session 2026-11-26-21-38-11 — 模型加载隐藏 cube + 滚轮缩放 + 参考线开关

- `#cubeOn`(默认开):`addModel()` 取消勾选并 `delete E.objects[cube.Tobject.UUID]`,`removeModel()` 恢复(只用注册表增删);实测模型态 cubeKey=false、像素 7581,卸载后 true、63 fps。
- canvas `wheel`(非 passive + preventDefault)每格 ×1.1/÷1.1,夹紧 0.02~50,写 `modelObj.transform.scale`(引擎 applyMap 逐轴乘 scale,Node 实测 80→160→40 线性);in×5 → 1.611(7581→19114),out×5 回 1。
- 答复绿线 = 页面独立参考线 `Tline(null, 2, "#0a0", -160,-160,250, 160,-160,250)`(注册在 `PTD.lines`,画面下方 y=-160,z=250),新增 `#refLineOn` 可隐藏(绿像素 378→0→376)。
- 3 轮全 PASS;`dsh_browser_scroll` 不产生 DOM wheel 事件(画布/文档计数 0),用 `dispatchEvent(new WheelEvent)` 验证同一监听器。未 push。

## session 2026-11-26-22-04-47 — 鼠标与自转作用到当前激活对象(模型优先)

- 根因:`applyPose()` 只写 `cube.Tobject`,模型是独立 Tobject 从不被写;模型加载后 cube 隐藏 → 拖拽作用在看不见对象上。
- 已执行:`activeObj()`(模型优先)+ `applyPose()` 写激活对象(引擎无改动);`activeName()` 用 `lastName`(Loader 默认名 `"obj"` 不直观)。实测真实拖拽 euler +>25、右键 pos +50(bbox 右边界 462→491)、自转 40°/s+20°/s、关闭冻结、缩放 1.331 时角度保持、卸载后 cube 继续自转;3 轮 PASS,console 0。未 push。
- 已知共享状态:角度与位置为模型/cube 共用,切换后延续(README 已记)。

## session 2026-11-27-11-43-17 — GLB 色彩增强:模型颜色选择器 + 贴图逐面近似着色

- 需求:「现在显示GLB模型没法显示色彩吗?」→ 答复(只支持 baseColorFactor;Fox 只有贴图 → `#999`)后用户选 `3` = 两个都做。
- 已执行:① `glbLoader.js`(+39 行)解析 `TEXCOORD_0` → `model.uvs`(1728)/`faceTex`/`textures`(内嵌 PNG bytes),`toTobject` 加 `tobj.faceIndex`;② 页面 `#texOn`(默认开)+ `#modelColor`/`#modelColorOn`(默认关),`new Blob` + `createImageBitmap`(回退 Image)解码缓存整块 `getImageData`,每面 3 UV 最近像素平均;优先级 **贴图 > baseColorFactor > 模型色(只覆盖无色面) > 默认 `#999`**。关键修正:TextureInfo 字段是 `index`(不是 `texture`)。
- 实测:Fox → 32 种毛色(画布主色 `rgb(219,135,41)`),关闭回 `#999` 再开用缓存,导出图肉眼可见橙狐(verify/2026-11-27-11-43-17/fox_textured.png 25591 B);cube.glb 保 `#3399e6` 不被模型色覆盖;cow `#999`→红;fps 56~61;引擎 4 文件 diff 空;console 0。局限:逐面 3 像素平均是近似(块状),非纹理映射。
- 3 轮全 PASS。详见 tests/2026-11-27-11-43-17_cc/ 与 verify/2026-11-27-11-43-17/。未 push(见下表)。

## session 2026-11-27-12-24-30 — 贴图着色质量优化(重心网格细分 + 双线性采样)

- 需求(用户 + 对比图):「看这张图,左边是你解析的,右侧是正确的解析,需要你修改优化一下」。根因:引擎每个 `Ttriangle` 只能一个纯色,逐面取 3 顶点平均 = 对大三角取一点,分辨率=面数(576)→ 块状。
- 已执行:① `Loader.subdivideModel(model, level)`(重心网格细分,每面 `level²` 小三角,位置与 UV 线性插值,`faceTex`/`faceColors` 继承;level=1 原样返回);② 页面 `#texLevel` 1/2/3/4(默认 2),面色改为**三角重心 UV 双线性采样**(全透明权重 0),`lastBase` 保存原始模型供 `rebuildModel()` 按档位重建;状态行加 `细分xN`。引擎 4 文件与 lt_code.js 未改动。
- 实测:Fox 取色种类 level1→4 = 4→13→40→78,面数 576/2304/5184/9216,fps 60→55~60→44→26;同姿态(`rotX=20`,`rotMode=off`)level4 出现腿部/耳部连续渐变(接近用户右图);无 UV 的 cow.obj 不被细分(1 色),cube.glb 保 `#3399e6`;细分后优先级不变,关贴图回退模型色;console 0。
- 3 轮全 PASS(详见 tests/2026-11-27-12-24-30_cc/ 与 verify/2026-11-27-12-24-30/);局限如实记录(仍是近似块状,非纹理映射;level 越大越接近、帧率越低)。
- 已 update:Loader/README.md、README.md、tree.md(122 行)、tests/opinion.md(累积)、todo.md(补记 12-12-10 规则与本次勾选)、records/2026-11-27-12-24-30.md(结果)。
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
| 2026-11-27-12-20-00 | future/AI_PseudoThreeD | 92acc1215027e867ba5b4aa72f9c4946ab1303d0 | docs(AI): 记录提交信息改中文的 hash 映射,更新 progress 与 todo | 未 push(local only) |
| 2026-11-27-12-22-30 | future/AI_PseudoThreeD | 0fa0ec11d9ff6a102a42abff62735b2125f53ddd | docs(AI): 记录用户规则(不改写已推送提交、提交信息用中文)与本次结果 | 未 push(local only) |
| 2026-11-27-13-07-30 | future/AI_PseudoThreeD | 0043bbedab86944b0ed63a2a71a6c45e0af0c1f4 | feat(AI): 用重心网格细分提高 GLB 贴图取色分辨率,三角重心双线性采样 | 未 push(local only) |
| 2026-11-27-13-08-00 | future/AI_PseudoThreeD | ccfd857a70649424b0999855d1c53043b622c626 | docs(AI): 记录细分优化提交 hash,Loader README 与 README 新章节,重建 tree,3 轮测试 | 未 push(local only) |
| 2026-11-27-13-11-00 | future/AI_PseudoThreeD | 13fa2e98c8fe131148650c738010d41087bbbb26 | docs(AI): 加入细分1与细分4同姿态的合成对比图并更新 verify 说明 | 未 push(local only) |



| 2026-11-27-12-08-00 | future/AI_PseudoThreeD | 421beadb72e52ad6be3a6b7b744a0466abfccc45 | feat(AI): support GLB texture color sampling and a model color picker | 未 push(local only) |
| 2026-11-27-12-08-30 | future/AI_PseudoThreeD | (此 docs commit 的 hash = git log 最新一条) | docs(AI): record texture-color commit hash, README + Loader README UV/texture section, rebuild tree, archive progress, 3 rounds tests | 未 push(local only) |### 提交信息改中文(2026-11-27-12-12-10,records/2026-11-27-12-12-10.md)

- 只改写**未 push** 的 2 条提交(`git rebase -i HEAD~2` + 自定义 editor 脚本重写入中文标题与正文;`lt_code.js` 的本地改动先 `git stash push -- lt_code.js` 再 `stash pop` 恢复,未被卷入提交)。已推送历史 `aefb3238` 及更早未动(改写会让本地与远端分叉,需用户另行决定)。
- 旧 → 新 hash:421beadb72e52ad6be3a6b7b744a0466abfccc45 → 32b88b5731b28acab1d056711827992ff410fa8f(`feat(AI): 支持 GLB 贴图取色与模型颜色选择器`);db81e9900bb3688b8506b8a120a86de24dcc783c → 78c829f7114af35eafd5f8b8cc030e50861815c3(`docs(AI): 记录贴图取色提交 hash,更新 Loader 与项目文档,重建 tree,3 轮测试`)。上表旧行保留(不改写历史)。
- 约定:以后新提交一律中文标题与正文(保留 `type(AI):` 前缀),已记入 todo.md。- 用户规则(2026-11-27-12-12-10):不改写已推送提交;提交信息一律中文(保留 `type(AI):` 前缀)。后续 docs 提交 `92acc12…`(中文)记录了本次映射。

### 光源模块 light.js(2026-11-27-13-45-00,records/2026-11-27-13-45-00.md)

- 需求:「然后添加点光源,全局光源等光源功能,此代码写入light.js中」;追加:「`lt_code.PseudoThreeD.Light = class` 用这种写法,不要用IIFE」。
- 实施:`item/PseudoThreeD/light.js`(273 行,`Light` class)—— 环境光(颜色+强度+开关)、方向光(方向向量归一化 + 颜色 + 强度 + 开关)、点光源(世界坐标 x,y,z + 颜色 + 强度 + 半径,衰减 `1/(1+(d/r)²)`),`twoSided`、`maxFactor` 1.6;逐面 3 世界顶点叉积法线 + 重心 → `factorsAt` → `shade` 写回 `s.c`(引擎填充只用 `s.c`,基色取 `baseColor` 保持贴图优先级);`markers` 用 `drawPoint` 画光源位置;`summary`/`reset`。引擎 4 文件与 `lt_code.js` 未改动。
- 页面:`#lightMode` 经典/光源(默认经典)、环境光/方向光控件、点光源面板(添加/清空/行内启用·颜色·强度·半径·xyz·删除)、`#lightMarkers`、`#twoSided`、`#resetLight`、`#lightStatus`;`L = new E.Light()`;`render()` 光源模式逐帧 `L.applyScene()`,经典模式保持 `lightDirty`。
- 4 轮全 PASS(轮1 Node 数学;轮2 浏览器着色/标记/fps;轮3 UI 增删+cow+cube+切回经典;轮4 class 改写后复验):衰减 0.5/0.2/0.8;twoSided 关 409→202;标记像素差 44;基线左右 340/283 → 左光 426/340 → 右光 403/373;2304 面×3 光 6.07 ms/帧;Fox 细分3+光 fps 33~41、细分4+2光 19;classic 441~443;console 0;`git diff` 对引擎 4 文件为空(仅既有 `M lt_code.js` 2 行未卷入)。
- 文档:README 新「光源」章节与 UI 条目、加载顺序加 light.js、API 表;tree.md 重建;tests/2026-11-27-13-45-00_cc/(record_1..4 + opinion)+ tests/opinion.md 累积;verify/2026-11-27-13-45-00/(7 张导出图 + README)。
- 局限:逐面纯色着色(非逐像素光照/法线插值);面数越多开销越大;真逐像素纹理映射需改 renderer.js(未授权)。

| 2026-11-27-14-20-00 | future/AI_PseudoThreeD | 2116376fa9f92d26e726cfc97182c0a16d424d74 | feat(AI): light.js 新增光源模块(环境光+方向光+点光源),页面接入光源模式 | 未 push(local only) |
| 2026-11-27-14-20-30 | future/AI_PseudoThreeD | (此 docs commit 的 hash = git log 最新一条) | docs(AI): 记录光源模块提交 hash,README 光源章节,tree 重建,4 轮测试与导出图 | 未 push(local only) |

## session 2026-11-27-14-30-00 — 白色平台接受点光源阴影(light.js 射线遮挡)

- 需求原话:「在演示界面下面添加一个白色平台,用来接受点光源的阴影」(records/2026-11-27-14-30-00.md)。
- light.js(+191 行,446 行,保持 Light class 写法):shadow{on,dark:0.65,dirShadow,maxFaces:2000,selfSkip:8} + setShadow/setBlockers/prepBlockers/rayHit/factorsCore(useShadow,skip)/factorsAtShadow/shadeObject(逐面 skip)/shadowStats;射线被遮挡体三角先挡住 → 该点光源贡献 0,全遮时环境+方向乘 (1-dark);Q = T × E1 + 逐三角 AABB(tris.length - 9);maxFaces 跨步抽样;selfSkip + selfOf 防自遮挡遮黑模型(修 Q 与 AABB 两处致命 bug)。
- 页面(+132 行):白色平台 Tobject + (n+1)² 网格 4 点 Tsurface(基色白 recordBase,platY 170);UI #platOn #platGrid(8/24/48) #platSize #platY #platColor #shadowOn #shadowDark #blockerBudget + #shadowStatus;proxy 用未细分模型每帧同步 transform;显隐走注册表增删键;引擎 4 文件与 lt_code.js 未改。
- 3 轮全 PASS:Node 19 项;浏览器暗区 90(中心 402,413)→ 光源左/右 204/179、模型 ×2 → 287、自转 45°/135°(proxy 欧拉同步)→ 270/276、shadowOn 关 0、dark0.9 → rgb(9,9,9)、网格 8/24/48 = 64/576/2304、预算 500 → 288 三角、卸载清暗区;经典模式不变;每帧 19.8 → 28.7~30.1 ms;console 0;引擎 diff 空。
- 文档:README 新章节 + API + UI;tree 重建(137 文件);tests/2026-11-27-14-30-00_cc/;tests/opinion.md 累积(97 行);verify/2026-11-27-14-30-00/(22 图 + README)。未 push。
| 2026-11-27-16-30-00 | future/AI_PseudoThreeD | ce0c2f0c2072df09683ce87281e1f9ebd9aea5df | feat(AI): light.js 增加点光源阴影射线遮挡,演示页新增白色平台接受阴影 | 未 push(local only) |
| 2026-11-27-16-31-00 | future/AI_PseudoThreeD | (此 docs commit 的 hash = git log 最新一条) | docs(AI): 记录阴影提交 hash,README 平台阴影章节,tree 重建,3 轮测试与 22 张导出图 | 未 push(local only) |
