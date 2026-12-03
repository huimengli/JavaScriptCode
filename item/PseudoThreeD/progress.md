# progress — PseudoThreeD engine

<!-- 已归档于 ai_buckup/progress.md_2026-11-27-11-59-00.md、ai_buckup/progress.md_2026-11-27-16-31-00.md、ai_buckup/progress.md_2026-11-28-13-28-00.md(99 行 > 100 触发,2026-11-28-13-28-00 压缩:2026-11-27-17-53-16 ~ 22-38-06 五个会话抽成摘要,Git 提交记录全表保留) -->

## 早期会话摘要(2026-10-19 ~ 2026-11-26-19-41-54,详见 ai_buckup 备份与 records/tests)

- 2026-10-19-18-25-43 引擎完成:core/math/objects/renderer + harness + docs;3 轮 Node 53/53 PASS;修 FromEuler 别名、walk() 形状守卫、cubeTobject this.type、Euler 四元数 cx 公式。
- 2026-11-26-17-38-26 页面移入 `testPage/PseudoThreeD_AI.html` + 相对路径;发现启动守卫循环缺陷(need_user Q1,已答复)。
- 2026-11-26-17-54-43 修启动守卫(`if (!ready)` + `started`)+ cube 居中(投影中心 400,300)+ 光照/背景色 UI;修 `toRgb` 3 位缩写;3 轮 PASS(像素实测)。
- 2026-11-26-18-58-15 FPS 开关 + 旋转模式 + 鼠标操作(左键旋转/右键移动);3 轮 PASS(增量 20/10)。
- 2026-11-26-19-41-54 rAF + delta-time(20fps → 60fps)+ `lightDirty`;产物只写工作区内;新增 `Loader/`(objLoader/glbLoader + models/samples);子代被用户叫停(规则入 todo:禁止子智能体),其 GLB chunk 类型常量写反由本 Agent 修复。实测 Fox 60、cow 预算2000 58、beast 预算2000 60、cow 全量 18、beast 全量 ~2;开启背面剔除反降(18→9)。

## 近期会话摘要(2026-11-26-21-22-58 ~ 2026-11-27-14-30-00,详见 records/ 与 tests/)

- 21-22-58 file:// 下预置模型改 `<script>` 注入(`make_preset_data.js` 生成 5 个 data.js + `atob`),页面 `fetch(` 归 0;3 轮 PASS。
- 21-38-11 `#cubeOn` 加载模型自动隐藏 cube(注册表增删)+ 滚轮缩放(×1.1/÷1.1,0.02~50)+ 绿线开关;`dsh_browser_scroll` 不产生 wheel 事件,用 `dispatchEvent(WheelEvent)` 验证;3 轮 PASS。
- 22-04-47 `activeObj()` 模型优先,`applyPose()` 写激活对象(根因:原来只写 cube);实测拖拽 euler +25、位置 +50、自转 40°/s+20°/s;3 轮 PASS;角度/位置为模型与 cube 共用。
- 11-43-17 GLB 贴图取色(解析 `TEXCOORD_0` → `model.uvs`/`faceTex`/`textures`)+ 模型颜色选择器,优先级 贴图 > baseColorFactor > 模型色 > `#999`;Fox 32 种毛色(主色 `rgb(219,135,41)`);3 轮 PASS。
- 12-24-30 `Loader.subdivideModel`(重心网格细分,面数 576·level²)+ `#texLevel` 1/2/3/4(默认 2)+ 三角重心 UV 双线性采样;Fox 取色种类 4→13→40→78,fps 60→55~60→44→26;3 轮 PASS。
- 13-45-00 `light.js` 光源模块(环境光/方向光/点光源,衰减 `1/(1+(d/r)²)`,`twoSided`、`maxFactor` 1.6,逐面叉积法线 → `factorsAt` → `shade` 写回 `s.c`)+ 页面光源面板;用户追加要求 `Light = class` 写法(不用 IIFE);4 轮 PASS(衰减 0.5/0.2/0.8;基线 340/283 → 左光 426/340;2304 面×3 光 6.07 ms/帧;classic 441~443)。
- 14-30-00 `light.js` 阴影射线遮挡(`shadow{on,dark,dirShadow,maxFaces,selfSkip:8}` + `setBlockers`/`rayHit` Möller–Truembert `Q = T × E1` + 逐三角 AABB + 跨步抽样)+ 页面白色平台(`Tobject` + 网格 4 点 `Tsurface` 基色白,`#platOn/#platGrid/#platSize/#platY/#platColor/#shadowOn/#shadowDark/#blockerBudget` + `#shadowStatus`),proxy 用未细分模型每帧同步 transform;3 轮 PASS:暗区 90 格(中心 402,413)→ 光源左/右 204/179,模型 ×2 → 287,自转 45°/135°(proxy 欧拉逐位同步)→ 270/276,`#shadowOn` 关 0,`#shadowDark` 0.9 → `rgb(9,9,9)`,网格 8/24/48 = 64/576/2304,预算 500 → 288 三角,卸载清暗区与陈旧色;经典模式平台单色/Fox 13 色不变;每帧 Fox 细分2 19.8 → 28.7~30.1 ms,grid8 21.6,subdiv1 12.7,beast 1075~1095 ms;console 每轮 0;引擎 4 文件 diff 空;22 图在 verify/2026-11-27-14-30-00/。局限:逐面纯色阴影、跨步抽样可漏光、`selfSkip` 使贴近平台的遮挡体不计、模型无自阴影;真逐像素光照需改 `renderer.js`(未授权,开放问题未答复)。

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
| 2026-11-27-14-20-00 | future/AI_PseudoThreeD | 2116376fa9f92d26e726cfc97182c0a16d424d74 | feat(AI): light.js 新增光源模块(环境光+方向光+点光源),页面接入光源模式 | 未 push(local only) |
| 2026-11-27-14-20-30 | future/AI_PseudoThreeD | (此 docs commit 的 hash = git log 最新一条) | docs(AI): 记录光源模块提交 hash,README 光源章节,tree 重建,4 轮测试与导出图 | 未 push(local only) |
| 2026-11-27-16-30-00 | future/AI_PseudoThreeD | ce0c2f0c2072df09683ce87281e1f9ebd9aea5df | feat(AI): light.js 增加点光源阴影射线遮挡,演示页新增白色平台接受阴影 | 未 push(local only) |
| 2026-11-27-16-31-00 | future/AI_PseudoThreeD | (此 docs commit 的 hash = git log 最新一条) | docs(AI): 记录阴影提交 hash,README 平台阴影章节,tree 重建,3 轮测试与 22 张导出图 | 未 push(local only) |

## 近期会话摘要(2026-11-27-17-53-16 ~ 2026-11-27-22-38-06,详见 records/ 与 tests/)

- 17-53-16 阴影算法线路对比测试文件夹 `tests/2026-11-27-17-53-16_cc/`(10 文件:`common.js` 无浏览器桩 + `route_ray/route_csm/route_cam/run_all.js`),3 轮:基线每帧 ms 射线 9.37/46.82/244.34(Fox/cow/beast budget2000)vs CSM 1.56/4.06/33.53(R64)、单面相机 5.48/18.97/56.64(R128);受光面数对射线乘性(beast grid48 1080 vs 44 ms = 24.6×);灯数 1→3 beast 264→513 vs 35→56。结论:CSM(用户的『全向相机』想法)赢 10~25×,质量受量化限制需 bias;射线精确、小场景划算、零内存。
- 19-06-25 批次 A(修 rayHit):平面法线求交 + Gram 重心判内(自洽于 Q = A + f·E1 + g·E2),修 `ny`(uz*ux−ux*vz → uz*vx−ux*vz),弃用 Cramer 分量式(114/125 假命中),AABB 外扩 0.5 只做粗筛(零厚度 slab t0==t1 整块误拒)。3 轮全 PASS:19 项(三角平台逐面 == 投影真值 Fox 150/cow 257/beast 222)、四边形平台 Fox 75/cow 127/beast 110(漏 0 多 0)、浏览器暗格 36 == blocked(关→0 开→36),canvas 暗区 1629 px。
- 19-06-25 批次 B(CSM 立方体阴影图):`shadow.mode ray|csm` + `csmR`/`csmBias`,逐点光源 6 面 R×R 最近深度图(gnomonic u=sc/major + S-H 跨面裁剪 + 扫描线光栅),主轴面像素 O(1) 查询;页面 `#shadowMode #csmR #csmBias`。39 + 35 + 7 全 PASS:Fox R32 141(漏33多24)/R128 151(3/4),beast R128 240(5/23),耗时比 2.6~15×;**低预算 CSM 大胜**(beast budget2000:CSM 66 暗格 14 ms vs 射线 6 暗格 43 ms,真值 110);页面暗格 == blocked(R64 57/R128 60/R256 63),切回射线 44(可逆)。
- 19-06-25 批次 C(逐像素遮罩 + PCF):`renderer.js` 加 `shadowMask`(遮挡三角以灯投到接收面 y=planeY,平面 2D(x,z) 凸轮廓 S-H 裁剪 → 交角投屏填 rgba(0,0,0,dark/taps);taps 网格抖动 = PCF);页面 `#pixShadow #pcfTaps #maskBudget`。10 PASS/3 FAIL(3 FAIL 均检查式子自身错)→ 14 PASS → 浏览器 12 项:**逐点遮罩 == 射线法 144/144**,fill = 三角 x taps(576/5184/9216),中心 30→0、平台角 255(裁剪),灰阶 74→195→247,白像素 29591→27540→26591,关遮罩回基线(mid 443140),每帧 20~31 ms。坑:远平面点 z>DOF 时 depthScale 负、投屏翻面 → 必须先在世界的平面裁剪再投屏。
- 22-38-06 网页 DOM 3D 化(Dom3D)design 先行(未开工):design.md v1.0(134 行,已归档 ai_buckup,升 v1.1),need_user Q2 目标形态/Q3 文字方案/Q4 页面来源(status: wait)。要点:1 节点 = 2 三角(500 节点 1000 面 = 60 fps 区),引擎 y 向下与 DOM y 向下天然对齐,拾取不需 BVH(quad 凸 + 点在凸多边形内 O(1)),深度三档 S 层叠/T 树/F 版面(用阴影表达层级),文字三方案 A 屏幕 fillText(v1)/B 逐像素(S5)/C 字符块。改动量估算:新增 ~700 行(dom3d.js ~550 + 新页 ~120),renderer.js 最多 +150 行,core/math/objects/lt_code 0 行;S0→S2 约 400 行是最小闭环。

## Git 提交记录(全表)

## 近期会话摘要(2026-11-28-13-28-00,详见 records/2026-11-28-13-28-00.md 与 tests/2026-11-28-13-28-00_cc/)

- 13-28-00 **keliit_ai.html(复刻 www.keliit.top/file/ 个人网盘文件管理页,body 只有一个 canvas)**:`renderer.js` 尾部新增 `PTD.fillTextAt(text,x,y,z,opts)`(投屏点 + `k=depthScale(z)` 缩字号 + `measureText` 贪心换行,画在面之后,painter 零侵入);新模块 `dom3d/dom3d.js`(`Dom3D` class:设计像素 rect → 一面 + 文字叠加 + 投影 bbox 拾取 + hover 换 `s.c`)+ `dom3d/README.md`;页面 `testPage/keliit_ai.html` body 为空(引擎 `init` 自己挂 canvas,id `PseudoThreeDEngine` 800x600),页内 mock 目录树支持进入/后退/新建/上传/删除/选中,状态行镜像到 `document.title` 供断言。
- **深度方向定案:正 z 表远**——面板 120 / 容器 90 / 块·行·表头 60 / 按钮·状态 30;前层 k=0.633 正好铺满 800x600,后层内缩(0.533~0.6),画布透明区透出页面背景(覆盖率 74.6%)。负 z(前层靠相机)使 k>2/3,前层投出画布(实测溢出 17px)——此约定对所有「网页→3D」的 S0 层叠有效。design.md 升 v1.1(§14 keliit 规格 + §15 截图规则,旧版归档 ai_buckup)。
- 3 轮全 PASS:Node 引擎 10 项(quad==rect、fill 次数==rect、投屏 bbox 与公式误差<1px、painter z 不增、每面 `s.c` 原样进 fillStyle、fillText 次数==labels、pick 20/20 命中、非交互区 10 项返回 null、进入 admin 状态行变化);Node 布局+状态机 25 项(照 file.css 实测:menu 360x900、main 840 从 x=360、list 320x630@ (20,100)、title 100、icon bottom30+avatar 80、footer 30、listBlock 25 + 嵌套 margin-left 20、按钮 100x30 居中 210 槽、表头 4x210、行 50 步进、dl/del 69x30 不重叠、13 行封顶、画布覆盖、进入/后退/新建/上传/删除/根目录不可删除、hover 改色与恢复);浏览器(单 canvas、像素普查 menu 蓝/main 灰/按钮色/四角透明、pick 20/20、hover 高亮恢复、真实点击 7 步状态机、平均 0.26ms/帧 45面35字、console 0、资源全 200,**1 张** 400x231 局部图)。
- **真 bug(页面,非桩)**:新建目录/上传的文件没接 `__parent` → `pathOf()` 在 layout 里每帧抛 `TypeError`(浏览器同样炸)。修法:创建时 `nd.__parent = cur`;断言加「父链已接」(round2 第 17/19 项)。教训:树形 mock 的每个创建入口都要维护父链。
- 取证方式(遵守 todo 第 80 行截图规则):1 张局部小图(400x231,5105B)定版式,其余用 `getImageData` 区域像素、`document.title` 状态文本、pick 结果、console/网络计数 —— 全文本/数值证据,无视觉隧道压力。`dsh_browser_state` 需显式传 `{}`,JS 片段必须是表达式(IIFE),`global` 在浏览器不存在(用裸名 `cur`/`msg`)。临时静态服务器 8844 与 `ai_buckup/serve3.js` 用后删除。
| 2026-11-28-14-25-29 | future/AI_PseudoThreeD | 11e81d9b67006d0de46f3be413fca5e8e6f69fb7 | feat(AI): keliit_ai.html 用 PTD 全画布复刻个人网盘文件管理页(新增 fillTextAt 与 Dom3D,3 轮全 PASS) | 未 push |
| 2026-11-28-14-25-29 | future/AI_PseudoThreeD | 900980b283137125b5732b0502b4c1541920ce4e | docs(AI): 记录 keliit_ai 批次提交 hash,progress 会话摘要与 Git 表更新 | 未 push |
