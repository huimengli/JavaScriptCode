# progress — PseudoThreeD engine

<!-- 已归档于 ai_buckup/progress.md_2026-11-27-11-59-00.md(前 7 会话摘要)与 ai_buckup/progress.md_2026-11-27-16-31-00.md(105 行 > 100,2026-11-27-16-31-00 压缩:21-22-58 ~ 14-30-00 会话抽成摘要,Git 提交记录全表保留) -->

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

## 2026-11-27-17-53-16 — 新建阴影算法线路对比测试文件夹(3 轮全 PASS)

- 用户:「新建一个测试文件夹,用于测试不同线路」。落地为 `tests/2026-11-27-17-53-16_cc/`(10 文件):`common.js`(无浏览器桩:桩 `document/window/lt_code`,`vm` 加载引擎 4 文件 + `light.js` + Loader;`scene/platform/extractWorld/syncProxy/lights/darkSet`)+ `route_ray.js`(A 现行射线法)+ `route_csm.js`(B 立方体阴影图,6 面 R×R `Float64Array`)+ `route_cam.js`(C 单面针孔相机,fov 可调)+ `run_all.js`(`node run_all.js 1|2|3 [场景]`)。
- 轮 1:基线每帧 ms A 9.37/46.82/244.34(Fox/cow/beast budget2000)对比 B 1.56/4.06/33.53(R64)、C 5.48/18.97/56.64(R128)。
- 轮 2:R 与 bias 几乎不改质量(Fox 重合恒 68/112,beast 108~112/432);fov 越宽越差(fov3 → Fox 54/112);受光面数对 A 乘性、B/C 近平坦:beast grid48 A 1080 ms vs B 44 ms(24.6×)。
- 轮 3:灯数 1→3,beast A 264→513 ms,B 35→56 ms;缩放 ×2、自转 45°(proxy 同步)三条线路暗格都变(A 370,B 62,C 60)。
- 结论:CSM(用户的『全向相机』想法)在耗时上赢 10~25×,尤其三角多、受光面多;质量受量化限制(结构性漏判,提高 R 不改善)且需 bias;射线法精确、小场景更划算、零内存。详见 tests/2026-11-27-17-53-16_cc/opinion.md。
- 引擎 4 文件与 `lt_code.js` 未改;tree 重建(149 文件),tests/opinion.md 累积(108 行)。
| 2026-11-27-17-53-16 | future/AI_PseudoThreeD | e464acb8919671f758a23a0b41f7193c062bcab0 | test(AI): 新增阴影算法线路对比测试文件夹(射线法/立方体阴影图/单面相机),3 轮实测数据 | 未 push(local only) |

## 2026-11-27-19-06-25 — 阴影三批次批次 A:rayHit 求交数学修复(3 轮全 PASS)

- 用户:「都做,分开 commit」→ 批次 A(修 rayHit)/ B(csm)/ C(renderer 逐像素)。
- 落地:`light.js` rayHit 重写为平面法线求交 + Gram 重心判内(自洽于 Q = A + f·E1 + g·E2);修 `ny` 分量(uz*ux−ux*vz → uz*vx−ux*vz);弃用与 Q 不自洽的 Cramer 分量式(实测 114/125 假命中);AABB 外扩 0.5 只做粗筛(零厚度 slab t0==t1 整块误拒)。
- 第 1 轮 `tests/2026-11-27-19-06-25_cc/a_verify.js` 19 PASS / 0 FAIL:方块 100=100、Fox 150=150、cow 257=257、beast 222=222(三角平台逐面与投影真值严格相等),预算 500 子集 97/36/8,双光源全暗 0,selfSkip 0 压暗 13 → selfSkip 8 压暗 1。
- 第 2 轮 `a_round2.js`(页面同款四边形平台 selfSkip 8):Fox 75、cow 127、beast 110 与投影真值逐面一致(漏 0 多 0);budget2000 75/67/6(8/28/44 ms);既有套件 run_all 1 all 复跑一致,其射线基线现无偏。
- 第 3 轮浏览器(光源模式 + 顶上白光 (0,-300,0)):平台暗格 36 == stats.blocked 36,只有 rgb(255,255,255)/rgb(53,53,53) 两色;`#shadowOn` 关→0 开→36;canvas 暗区 1629 px;`L.rayHit(0,170,0,0,-1,0,470,0,platObj)` = true;dirShadow 使模型自暗 465 面(预期)。
- 文档:record_1..3.md + 批次 opinion.md + tests/opinion.md 累积(111 行)+ README rayHit 数学段;tree 重建(159 文件)。
| 2026-11-27-19-06-25 | future/AI_PseudoThreeD | fd480df57e98533210c21e4df9be0114fcb0c2eb | fix(AI): 重写 light.js rayHit 求交数学(平面法线+Gram 重心),射线阴影与投影真值逐面一致 | 已本地 commit,未 push |

## 2026-11-27-19-06-25 — 阴影三批次批次 B:CSM 立方体阴影图(3 轮全 PASS)
- 落地:`light.js` 加 `shadow.mode = "ray"|"csm"` + `csmR`/`csmBias`;逐点光源 6 面 R×R 最近深度图(gnomonic 投影 u=sc/major + Sutherland-Hodgman 跨面裁剪 + 扫描线光栅化),查询取主轴面像素,O(1);页面新增 `#shadowMode` `#csmR` `#csmBias`,状态行显示算法/分辨率/偏差,`render()` 每帧写入参数。
- 第 1 轮 `tests/2026-11-27-19-06-25_cc/b_verify.js` **39 PASS / 0 FAIL**:三角平台 grid24 逐面对比投影真值 —— Fox R32 141(漏33多24)/R64 151(8/9)/R128 151(3/4)/R256 148(3/1),cow 257→262/264/259/256,beast 222→226/242/240/239;方块零厚度 100=100;自投影 bias 1.5 暗13 → bias 8 暗0;耗时比 Fox 2.6x,cow 8~13x,beast 7~15x。
- 第 2 轮 `b_round2.js` **35 PASS / 0 FAIL**:页面同款四边形平台 selfSkip8 基线复现(Fox 75/cow 127/beast 110);CSM R128 75/130/118(漏2/1/3);**低预算 CSM 大胜**:beast budget2000 CSM 66(14 ms) vs 射线 6(43 ms);csm 切回 ray 回到 75(可逆)。
- 第 3 轮浏览器(8843 页面,Fox + 顶上白光):7 项全 PASS —— 射线暗 44 == blocked,CSM R64 57/R128 60/R256 63(均 == blocked),切回射线 44(可逆),画布暗像素 射线 2051 / CSM R128 2809(阴影可见),bias 滑条生效,每帧 21 ms,模型自暗 0。截图 `C:/Users/楼听/Downloads/round3_b_page.png`。
- 文档:record_4/5/6.md,tests/opinion.md 累积(121 行),README CSM 章节,tree 重建。
| 2026-11-27-19-06-25 | future/AI_PseudoThreeD | 1efa1e78305fa0be4ea065f42e126971a771e4e4 | feat(AI): light.js 加 CSM 立方体阴影图(6面R×R 最近深度+跨面裁剪+O(1) 查询),页面算法切换控件 | 已本地 commit,未 push |

## 2026-11-27-19-06-25 — 阴影三批次批次 C:逐像素阴影遮罩 + PCF(3 轮)
- 落地:`renderer.js` 新增 `shadowMask`(遮挡三角以灯投到接收面 y=planeY,平面 2D(x,z) 凸轮廓 S-H 裁剪 -> 交角投屏填 rgba(0,0,0,dark/taps);taps 网格抖动灯位 = PCF);页面新增 `#pixShadow` `#pcfTaps` `#maskBudget`,状态行显示遮罩统计。遮罩是叠加层,不改 `s.c`。
- 第 1 轮 `c_verify.js` 10 PASS / 3 FAIL(3 FAIL 均为检查式子自身错:屏幕/世界坐标混比、stride 期望 500 应为 288、`true === 1` 严格比较)。
- 第 2 轮 `c_round2.js` **14 PASS / 0 FAIL**:fill 顶点不越出平台轮廓(容差0.5px);budget500 -> stride2 -> 288 三角;**逐点遮罩 == 射线法 144/144(遮罩独有 0,射线独有 0)**;边缘点 9 灯位 6 覆盖(半影);alpha = 0.65/9;fill = 三角 x taps;平台外点不被填;Fox 1 tap 3 ms / 9 taps 13 ms。
- 第 3 轮浏览器 **12 项全 PASS**:中心 (0,170,0) 30->0(叠加),平台角 255(裁剪),灰阶 74->195->247,白像素 29591->27540->26591,fill 576/5184/9216 = 三角 x taps,预算 500 -> 288,关遮罩回基线(mid 443140 一致),状态行「逐像素遮罩576块 taps1 预算576」,平台面色/blocked 不变,每帧 20~31 ms。
- 引擎踩坑:远平面点 z>DOF 时 depthScale 负、投屏翻面 -> 必须先在世界的平面(x,z)裁剪再投屏(第 1 轮遮罩全空 0 fill 的根因)。
- 文档:record_7/8/9.md,tests/opinion.md 累积(131 行),README 逐像素遮罩章节,tree 重建。
| 2026-11-27-19-06-25 | future/AI_PseudoThreeD | 55eeb14b942bbcf3ee8ea3ab197d745ec7d85903 | feat(AI): renderer.js 加逐像素阴影遮罩(灯→接收面投影 + 凸轮廓裁剪 + taps 抖动 PCF),页面逐像素遮罩控件 | 已本地 commit,未 push |

## 2026-11-27-22-38-06 — 网页 DOM 3D 化(Dom3D)设计先行(未开工)
- 需求:把网页 DOM 节点(`div`/`p` 等)渲染成 3D 节点(每节点一个 4 点 Tsurface = 2 三角),按层级给深度,painter 逐面填充 + 屏幕空间文字标签 + 拾取 + 增量更新;用户要求先做 design。
- 落盘:`records/2026-11-27-22-38-06.md`、todo 第 78 行、**design.md v1.0(134 行,首次创建)**、`need_user.md` Q2(目标形态)/Q3(文字方案)/Q4(页面来源)status: wait(不阻塞 S0/S1)。
- 设计要点:面数天然在预算内(1 节点 2 三角,500 节点 1000 面 = 60 fps 实测区);引擎 y 向下与 DOM y 向下天然对齐;拾取不需 BVH(quad 凸,点在凸多边形内 O(1),复用批次 C 的 `insideConvex` + 0.5px 容差);深度三档 S 层叠/T 树/F 版面(用批次 B/C 阴影表达层级);文字三方案 A 屏幕标签(v1)/B 逐像素(S5)/C 字符块;里程碑 S0..S5 各 3 轮验证。
- 改动量(§13 估算,给用户评估):新增约 700 行(dom3d.js ~550 + 新页 ~120),`renderer.js` 最多 +150 行(`fillTextAt` 25 + 逐像素通路 120),`core.js`/`math.js`/`objects.js`/`lt_code.js` **0 行**;S0→S2(可交互立体快照 + 拾取)约 400 行是最小闭环。
- 已知风险如实写入:painter 翻序(无 z-buffer,标签永不被遮挡 → 写实做不到)、换行成本、`<img>` 跨域不可读、>2000 节点观感退化为大色块、`file://` 禁 fetch(只渲染当前页或注入 HTML)、不可复制文本。
- 状态:**未开工**(用户明确「只写 design 和 todo,先看看改动量」)。
| 2026-11-27-22-38-06 | future/AI_PseudoThreeD | (提交后追加 hash) | docs(AI): design.md v1.0 网页 DOM 3D 化(节点→quad + 深度三档 + 文字三方案 + 拾取),need_user Q2..Q4 | 已本地 commit,未 push |
