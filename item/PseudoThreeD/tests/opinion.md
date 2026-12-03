# tests/opinion — cumulative(append-only)

## 2026-10-19-18-25-43 — PseudoThreeD engine,3 verification rounds

53/53 PASS(round1 21/21 math+quat consistency;round2 16/16 cube+painter;round3 16/16 hierarchy+camera+cull+standalone+modes)。Engine verified fit;see tests/2026-10-19-17-23-26_cc/record_{1,2,3}.md。

## 2026-11-27-19-06-25 批次 A:rayHit 数学修复(见 tests/2026-11-27-19-06-25_cc/opinion.md)
3 轮全 PASS。引擎射线法与投影轮廓真值逐面严格相等(方块 100/100;四边形平台 Fox 75、cow 127、beast 110;三角平台 150/257/222),抽样预算只判子集(零多判),射线法成为无偏真值基准。修掉 ny 叉积分量、Cramer 分量式自洽性、AABB 零厚度误拒三处数学缺陷;selfSkip 量化 13→1。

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
## 2026-11-26-19-09-30 — UI 增加 FPS 开关 + 旋转模式选择器 + 鼠标操作开关,3 verification rounds

- 轮 1 PASS(Node):模式自增(x+2/y+1/z+1/xy/关闭)、FPS 公式(帧数×1000/窗口)、左键改角、右键改位置、开关关闭后拖拽无效。
- 轮 2 PASS(浏览器):500 ms 增量 20/10(=20 fps);FPS 开关后显示 FPS 21;模式切 z → X/Y 冻结 108/54,Z 6→17;console 0。
- 轮 3 PASS(浏览器):左键拖拽(412,312)→(462,332) → userRotX+10/userRotY+25,pos 不变;右键拖拽(合成 button=2)→ pos(-20,+40),包围盒中心 (397,298)→(389,312);关闭开关后拖拽无效;console 0。
- 范围:仅页面 `testPage\PseudoThreeD_AI.html`;引擎 4 文件与 lt_code.js 未改动。详见 tests/2026-11-26-18-58-15_cc/。
## 2026-11-26-20-51-00 — 性能优化(rAF)+ 产物只写工作区 + Loader(obj/glb),3 verification rounds

- 轮 1 PASS:obj 解析(cow 2903/5804、pyramid 5/5/6、cube.obj 8/6/12、负索引)。
- 轮 2 PASS:Fox.glb 1728 顶点/576 三角、cube.glb 8/12 #3399e6、beast 32311/32364→64618(281 ms)、magic 拒绝;修复 chunk 类型判定(ASCII 4字节)。
- 轮 3 PASS:toTobject 注册/包围盒/yFlip/maxTriangles;浏览器 fps:默认 60,Fox 60,cow 预算2000 58,beast 预算2000 60;全量掉帧量化(cow 全量 18、beast 20000 预算 12)。
- 性能:50ms setInterval(20 fps)→ requestAnimationFrame + delta-time(实测 60 fps,≥ 25 达标);光照重算改为脏标记(仅光照变化时逐面重着色)。
- 规则:验证产物只写工作区内(verify/2026-11-26-19-41-54/),不再写工作区外;子智能体停用(规则入 todo)。
- 引擎 4 文件与 lt_code.js 未改动。详见 tests/2026-11-26-19-41-54_cc/。
## 2026-11-26-21-36-00 — 修复 file:// 下无法加载模型(fetch 被禁 → script 注入),3 verification rounds

- 根因:预置模型用 `fetch` 读工作区模型,`file://` 协议下浏览器禁止(状态行『模型加载失败:…』)。
- 修复:`make_preset_data.js` 生成 `Loader/models/<name>.data.js`(`window.__PTD_PRESET[name] = {encoding:'text'|'b64',data}`),页面 `<script>` 注入 + `atob` 解码后走 parseObj/parseGlb;本地文件走 FileReader(协议无关)。页面 fetch 调用降为 0。
- 轮 1 PASS(5 预置模型注入加载,数值命中;beast 全量 fps 1,预算2000 60);轮 2 PASS(5 data.js 逐字节一致 + 解析等价);轮 3 PASS(文件选择 pyramid.obj/Fox.glb + 卸载,61 fps,console 0)。
- 附带澄清:cube 预置 geomPixels 62500 是画布 13%(此前我误算为整幅画布),因模型 cube 自适应到 ±150 单位大于页面 cube ±60。
- 引擎与 lt_code.js 未改动;产物全部在工作区内。详见 tests/2026-11-26-21-22-58_cc/。
## 2026-11-26-21-50-00 — 模型加载隐藏 cube + 滚轮缩放 + 参考线开关,3 verification rounds

- 轮 1 PASS:模型态 cube 消失(`cubeKey:false`,objects=1,像素 7581),卸载恢复(`cubeKey:true`,63 fps);参考线开关绿像素 378→0→376;console 0。
- 轮 2 PASS:滚轮 in ×5 → 缩放 1.611(像素 7581→19114,包围盒 275×161),out ×5 回到 1,界 0.02/50 夹紧;console 0。
- 轮 3 PASS:引擎 scale 逐轴乘线性(80/160/40),引擎 4 文件 diff 空,页面 `fetch(` 0;工具 `dsh_browser_scroll` 不产生 DOM wheel 事件(画布/文档计数 0),故用 `dispatchEvent(new WheelEvent)` 走同一监听器验证。
- 答复:绿线是页面自带的独立参考线(`Tline` 基色 `#0a0`,y=-160,z=250),现在可用 `#refLineOn` 隐藏。
- 引擎与 lt_code.js 未改动。详见 tests/2026-11-26-21-38-11_cc/。
## 2026-11-26-22-15-00 — 鼠标与自转作用到激活对象(模型优先),3 verification rounds

- 根因:`applyPose()` 只写 `cube.Tobject`,模型是独立 Tobject 从不被写;模型加载后 cube 隐藏 → 拖拽作用在看不见对象上。
- 修复:页面 `activeObj()`(模型优先,无模型 cube)+ `applyPose()` 写激活对象;`activeName()` 用 `lastName`(Loader 默认名 `"obj"` 不直观)。引擎无改动。
- 轮 1 PASS:真实左键拖拽 modelEuler +>25,右键拖拽 modelPos [0,0]→[50,0],bbox 右边界 462→491,cube 冻结;轮 2 PASS:模型自转 40°/s+20°/s,关闭冻结,缩放 1.331 时角度保持,卸载后 cube 继续自转;轮 3 PASS:activeName cube→cow.obj→Fox.glb→cube,引擎 diff 空,fetch 0;console 全程 0。
- 工具限制如实记录:`dsh_browser_drag` 无 button 参数(右键拖拽需合成事件);mousemove 必须派到 canvas(页面监听器在 `E.cas`,派到 document 无效)。
- 共享状态:角度/位置模型与 cube 共用,切换后延续(README 已记)。详见 tests/2026-11-26-22-04-47_cc/。
## 2026-11-27-11-58-00 — GLB 色彩增强(模型颜色 + 贴图逐面采样),3 verification rounds

- 答复:GLB 色彩只支持材质 baseColorFactor(单色),贴图原本不解析;`cube.glb` 有 baseColorFactor(画布实测 `rgb(51,153,230)`),`Fox.glb` 只有 baseColorTexture → 落默认 `#999`。
- 实施:Loader 解析 `TEXCOORD_0` → `model.uvs`/`faceTex`/`textures`(bytes),并加 `tobj.faceIndex` 对齐 surface↔face;页面用 `new Blob` + `createImageBitmap`(回退 `Image`)解码一次缓存整块 `getImageData`,每面取 3 个 UV 最近像素平均;面色优先级 **贴图 > baseColorFactor > 模型颜色(开关) > 默认 `#999`**。
- 轮 1 PASS:Fox `uvs 1728`/`faceTex [0]`/贴图 26764 B 合法 PNG;cube.glb 无贴图保 `#3399e6`;`faceIndex` 恒等。关键修正:TextureInfo 字段是 `index`。
- 轮 2 PASS:Fox 32 种毛色、主色 `rgb(219,135,41)`,开关回 `#999` 再用缓存;导出 `verify/2026-11-27-11-43-17/fox_textured.png` 肉眼可见橙狐;console 0。
- 轮 3 PASS:cow `#999`→`#ff0000`、cube.glb 保蓝不被覆盖、Fox 贴图优先(状态行 已着色面576)、Fox 关贴图变红;fps 56~61;引擎 diff 空、页面 `fetch(` 0。
- 局限:逐面 3 像素平均是近似(块状),非纹理映射;UV 原点左上采样经导出图验证。详见 tests/2026-11-27-11-43-17_cc/。
## 2026-11-27-12-40-00 — 贴图着色质量优化(重心网格细分 + 双线性采样),3 verification rounds

- 触发:用户给出对比图(左=本项目逐面取色块状,右=正确纹理渲染),要求优化。
- 实施:`Loader.subdivideModel(model, level)`(重心网格细分,位置与 UV 线性插值,`faceTex`/`faceColors` 继承);页面 `#texLevel` 1/2/3/4(默认 2)+ 三角重心 UV 双线性采样(全透明权重 0)。引擎 4 文件未改动。
- 轮 1 PASS:面数 576·level²(2304/5184/9216);UV/位置中点逐位一致;面积守恒 1.000000;页面 `sampleBilinear` 角点/中心/边界/alpha0 全对。
- 轮 2 PASS:取色种类 4→13→40→78;fps 60→55→44→26→60;状态行 `细分xN`;console 0。
- 轮 3 PASS:同姿态 level1(4 色)→ level4(78 色,渐变连续);cow.obj 无 UV 不细分;cube.glb 保 `#3399e6`;优先级不变;关贴图回退模型色;console 0;引擎 diff 空。
- 局限:引擎每三角一个纯色 → 仍是近似(块状),不是纹理映射;level 越大越接近、帧率越低。详见 tests/2026-11-27-12-24-30_cc/。
## 2026-11-27-14-02-00 — 新增光源功能(light.js:点光源 + 环境光 + 方向光),3 verification rounds

- 触发:用户「然后添加点光源,全局光源等光源功能,此代码写入light.js中」。
- 实施:新增 `item/PseudoThreeD/light.js`(267 行,`lt_code.PseudoThreeD.Light`):环境光(颜色+强度+开关)、方向光(方向向量+颜色+强度+开关,内部归一化)、点光源(`addPoint(x,y,z,color,intensity,radius,on)`,衰减 `1/(1+(d/r)²)`)、`twoSided`(背面受光)、`maxFactor`(防过曝)、逐面着色(3 世界顶点叉积法线 + 重心 → `factorsAt` → `shade` → 写回 `s.c`)、`markers` 画光源位置、`summary`/`reset`。引擎 4 文件未改动(填充只用 `s.c`)。
- 页面:`#lightMode`(经典/光源,默认经典保持旧行为)、环境光颜色+强度+开关、方向光开关+方向xyz+颜色+强度、点光源面板(添加/删除/启用/颜色/强度/半径/xyz)、`#lightMarkers`、`#twoSided`、`#resetLight`、`#lightStatus`;`render()` 里光源模式逐帧重算(法线随自转变化)。
- 轮 1 PASS:衰减精确(0.5/0.2/0.8);方向光与 twoSided 正确;夹取;退化三角;法线随旋转;cube 12 面 3 色;markers 1/2;enabled=false 0;2304 面×3 光 5.93ms/帧。
- 轮 2 PASS:light 逐面受光(亮度 335→412→351 随光源位置),twoSided 关 → 202(背面暗),fps 60,classic 保持 443,console 0。
- 轮 3 PASS:标记像素开/关差 44;强局部高亮 340/283 → 426/340 → 403/373;UI 增删/开关/清空/恢复即时生效;cow.obj 与 cube 同样着色;切回 classic 复原 443;Fox 细分4+2光 fps 19;console 0;引擎 diff 空。
- 局限:逐面纯色着色(非逐像素光照),面数越多开销越大;`maxFactor` 1.6 防过曝。详见 tests/2026-11-27-13-45-00_cc/。

## 2026-11-27-14-09-00 — light.js 改写为 class 写法(用户要求),追加复验通过

- 用户原话:「`lt_code.PseudoThreeD.Light = class` 用这种写法,不要用IIFE」。
- 改法:去掉 IIFE,`light.js` 成为 `lt_code.PseudoThreeD.Light = class { ... }`(与引擎 `Tline/Tsurface/Tobject` 一致);`parseColor/clamp255/scaleColor/norm3/prep/setAmbient/setDir/addPoint/remove/clear/factorsAt/shade/faceGeom/shadeObject/applyScene/markers/summary/reset` 全为类方法,`ambient/dir/points/twoSided/maxFactor/enabled/dirty/nextId/_amb/_dirN/_dirCol/_pts` 为实例字段;命名色表留在模块级 `LIGHT_NAMED`。
- 用法:`var L = new lt_code.PseudoThreeD.Light();`(页面 `L = new E.Light()`),每帧 `L.applyScene(targets)`;实例隔离(两实例点光源互不影响,实测)。
- 复验(Node + 浏览器)PASS:与 IIFE 版趋势一致(衰减 1.5/1.2/1.6 夹取;twoSided 反向 0;退化三角法线 0;cube 12 面 3 色;法线随 rotX90/rotY90;markers 1/2;enabled=false 0;2304 面×3 光每帧 6.07ms;classic 443;加点光 314→380;标记像素开/关差 44;左光左半区 434;删除行/清空/恢复生效;cow 106 色 fps 60;切回 classic 441;console 0)。详见 tests/2026-11-27-13-45-00_cc/record_4.md。

## 2026-11-27-14-30-00 — 白色平台 + 点光源阴影(light.js 阴影射线遮挡),3 轮全 PASS

- 平台:页面新增 `Tobject` + `(n+1)²` 网格 4 点 `Tsurface`,基色白(y=170,宽500,网格24),`#platOn/#platGrid/#platSize/#platY/#platColor` 即时重建;显隐走注册表增删键(引擎不改)。
- 阴影:`Light` 扩展 `shadow{on,dark,dirShadow,maxFaces,selfSkip}` + `setShadow/setBlockers/prepBlockers/rayHit/factorsAtShadow/shadeObject(shadeObject 带 skip)/shadowStats`;逐面射线-三角(Möller–Truembert + AABB 预拒绝)遮挡,被遮光源贡献 0,全遮时环境+方向乘 `1-dark`;遮挡体 = 未细分原始模型 proxy,每帧同步 `modelObj.transform`,`maxFaces` 跨步抽样。
- 轮 1 PASS(Node 19):数学、AABB、浓度 0.65→`rgb(31,31,31)`/0.9→`rgb(9,9,9)`、自遮挡跳过、预算计数、transform parity、耗时 8~17 ms。
- 轮 2 PASS(浏览器像素):暗区 90 格(中心 402,413)→ 光源左/右 204/179;模型 ×2 → 287 格;平移 ±120 暗区移动;自转 45°/135° proxy 欧拉逐位同步、暗区 270/276;`#shadowOn` 关 0 暗格;卸载模型清除暗区与陈旧色;22 图见 verify。
- 轮 3 PASS(浏览器 UI/性能/兼容):grid 8/24/48 = 64/576/2304 格;预算 500 → 288 三角;两光/删除行;`#resetLight` 默认;经典模式平台单色 `rgb(51,102,255)`、Fox 13 色;每帧 19.8 → 28.7~30.1 ms(grid24+阴影),grid8 21.6,subdiv1 12.7,beast 1075 ms;console 0;引擎 diff 空。
- 关键坑:Q 向量 = `T × E1`;AABB 用最后三角 `tris.length - 9`;`rayHit` 先 `prep()`;受光对象不能是自己的遮挡体(`skip` + proxy `selfOf`),`selfSkip = 8` 防自遮挡遮黑模型;UI 事件会重写光源(必须走 `#addLight` + 行输入)。
- 局限:逐面纯色阴影;跨步抽样三角可漏光;`selfSkip` 使贴近平台的遮挡体不计;模型无自阴影(只 N·L)。详见 tests/2026-11-27-14-30-00_cc/。

# 2026-11-27-17-53-16 — 三条阴影线路对比(射线法 / 立方体阴影图 / 单面相机),3 轮全 PASS

- 触发:用户「新建一个测试文件夹,用于测试不同线路」(承接上一轮『点光源 = 全向相机』的效率咨询)。
- 交付:`tests/2026-11-27-17-53-16_cc/`:`common.js` + `route_ray.js` + `route_csm.js` + `route_cam.js` + `run_all.js` + `README.md` + `record_1..3.md`。引擎与 `lt_code.js` 未改。
- 轮 1 PASS:基线耗时 A(budget2000)Fox 9.37 / cow 46.82 / beast 244.34 ms;B R64 1.56 / 4.06 / 33.53 ms;C R128 5.48 / 18.97 / 56.64 ms。
- 轮 2 PASS:R 与 bias 几乎不改变质量(Fox 重合恒 68/112,beast 恒 108~112/432);fov 越宽越差(fov3:Fox 54/112);受光面数对 A 乘性(beast 网格 8→48:A 108→1080 ms),对 B/C 近平坦(41→44 ms),网格 48+beast B 快 24.6×。
- 轮 3 PASS:灯数增加 A 线性加价(beast 264→513 ms),B/C 每盏灯加一份光栅(35→56 ms);缩放 ×2 与自转 45° 后 proxy 同步对三条线路都生效(A 暗格 370,B 62,C 60)。
- 结论:**用户想法(点光源 = 全向相机 = 立方体阴影图)在耗时上确实赢**,尤其在三角数多、受光面多的场景;代价是质量受量化限制(相对精确射线有结构性漏判,提高分辨率不解决),且需要 bias;射线法在精确硬阴影、小场景、无内存占用上占优。
- 局限:逐格/逐面纯色(引擎填充只读 `s.c`,逐像素需改 `renderer.js`);B 把三角形按重心整面投影(跨面三角形被裁剪 → 漏光);C 需要 fov 覆盖场景;本测试不含 PCF 软边与级联(CSM 级联方向光)。
- 详见 tests/2026-11-27-17-53-16_cc/record_1.md ~ record_3.md 与 README。

## 2026-11-27-19-06-25 批次 B:CSM 立方体阴影图(3 轮 39+35+7 全 PASS)
- light.js 新增 shadow.mode = "ray" | "csm"(默认 ray)、csmR(每面分辨率)、csmBias(深度偏差)。CSM 逐点光源建 6 面 R x R 最近深度图:遮挡三角以灯为原点做 gnomonic 投影(u=sc/major,v=tc/major),跨面三角形用 Sutherland-Hodgman 裁剪到该面的 u,v 范围,再扫描线光栅化(像素中心落在跨度内即写入最近深度);查询取受光点方向的主轴面 -> 像素 -> 存深度 < 距离 - bias 即被挡,O(1)。页面新增 #shadowMode #csmR #csmBias。
- 逐面数据(三角平台 grid24 1152 面,真值 = 中心投影轮廓):Fox 真值 150,CSM R32 141(漏 33 多 24)/R64 151(漏 8 多 9)/R128 151(漏 3 多 4)/R256 148(漏 3 多 1);cow 真值 257,R32 262(10/15)/R64 264(5/12)/R128 259(4/6)/R256 256(4/3);beast 真值 222,R32 226(32/36)/R64 242(9/29)/R128 240(5/23)/R256 239(2/19)。漏判随 R 单调下降,多判 2%~3% 是阴影图量化固有代价。
- 耗时(全预算,vs 射线逐三角):Fox 2.6x~2.9x,cow 4.8x~13x,beast 7.1x~15.5x(beast 射线 2141 ms vs CSM R256 302 ms)。页面每帧 21 ms(R64/128/256,576 三角,射线 27 ms)。
- 低预算是 CSM 的主战场:beast budget2000 下 CSM R128 暗 66(14 ms),射线只有 6(43 ms),真值 110 —— 抽样三角投进图里覆盖大片像素,射线逐面只吃到稀疏抽样。
- 页面实测:射线暗 44 == blocked;CSM R64 57,R128 60,R256 63,均等于 stats.blocked;切回射线回到 44(可逆);画布暗像素 射线 2051,CSM R128 2809(阴影可见);bias 滑条生效;模型自暗 0(selfOf 跳过)。
- 踩坑:Sutherland-Hodgman 半平面常数写反(保留 u>=-1 要传 c=-1)导致 CSM 全 0 暗;「投影顶点落在面内」早退使零厚度大方块漏 100 面(顶点全在面外的三角形也能盖住面中心)。
- 结论:CSM 适合预算低/受光面多的场景(本页平台 576 面,点光源多的场景更划算);射线法逐面无偏,适合小预算+小模型精确校验。默认仍是 ray。


## 2026-11-27-19-06-25 批次 C:逐像素阴影遮罩 + PCF(3 轮 10+14+12)
- renderer.js 新增 shadowMask:把遮挡三角以灯为中心投到接收面(世界平面 y=planeY),在**平面 2D(x,z)**里用 Sutherland-Hodgman 裁剪到接收面轮廓,再把交角投屏填 rgba(0,0,0,dark/taps);taps 网格抖动灯位 = PCF 软边。页面新增 #pixShadow #pcfTaps #maskBudget。遮罩是叠加层(不改 s.c,与逐面着色共存)。
- 逐点硬证据(Node 12x12 网格 144 点,平台 grid24 + Fox 全预算):**遮罩覆盖 == light.js 射线法被挡 144/144(遮罩独有 0,射线独有 0)** —— 逐像素遮罩与逐面射线同构,无系统偏差(同一三角集)。
- PCF:小方块(投影半边 62.67)边缘点在 9 灯位下 6 个 tap 覆盖(半影);taps1 内侧覆盖/外侧不覆盖;alpha = dark/taps;fill 数 = 三角数 x taps(页面 576/5184/9216 对应 taps 1/9/16 严格相等)。
- 画布像素(页面,Fox + 顶上白光):中心 (0,170,0) 遮罩关 30,30,30 -> 开 taps1 0,0,0(多层投影叠加);平台角 (240,170,240) 保持 255(轮廓裁剪不越界);灰阶数 74(关)->195(taps1)->247(taps9/16),白像素 29591->27540->26591(半影外扩);关遮罩回基线 mid 443140 完全一致(可逆);平台面色与 blocked 不变(34)。
- 耗时(页面每帧):遮罩关 21 ms,taps1 20 ms,taps9 24 ms,taps16+b2000 31 ms;taps1+b500 18 ms —— 逐像素遮罩比逐面 fill 便宜(576 三角)。预算跨步:500 -> 288 三角(stride 2)。
- 三条路线总结:ray(逐面精确、无内存、耗时随三角与受光面乘性)、csm(量化近似、低预算最划算、O(1) 查询、2%~3% 多判)、逐像素遮罩(软边/半影,叠加不改 s.c,与逐面着色共存,适合点光源单光源软阴影)。
- 局限:遮罩只支持凸接收轮廓(平台方形),遮挡体需是投影面片(无自阴影),多灯需逐灯叠加;远平面点 z>DOF 时 depthScale 负 -> 必须在世界平面先裁剪再投屏(引擎伪透视的坑)。

## 2026-11-28-13-28-00 批次:keliit_ai.html(PTD 全画布复刻个人网盘文件管理页,3 轮 10+25+浏览器全 PASS)
- 新增:`PTD.fillTextAt(text,x,y,z,opts)`(renderer 尾部,投屏点 + k 缩字号 + measureText 贪心换行 + ctx 叠加,零侵入)、`PseudoThreeD.Dom3D` 类(设计像素 rect -> 一面 + 文字叠加 + bbox 拾取 + hover 换 `s.c`)、`testPage/keliit_ai.html`(body 只有引擎 canvas,页面脚本自绘全部 UI)。
- 引擎结论:S0 文字层用「屏幕空间 fillText 叠加」在 45 面场景 0.26ms/帧(面数/颜色/顺序/pick 全断言通过),不必上字模多边形;拾取用轴对齐投影 bbox + 前层优先即可 20/20 命中(引擎无改动)。
- 深度方向定案:**正 z 表远**。负 z(前层靠相机)使 k>2/3,前层投出画布(实测溢出 17px)。面板 120 / 容器 90 / 块·行·表头 60 / 按钮·状态 30:前层 k=0.633 正好铺满 800x600,后层内缩,画布透明区透出页面背景。「网页→3D」的 S0 层叠照此约定。
- 真 bug(页面,非桩):新建/上传节点未接 `__parent` → `pathOf()` 每帧 TypeError(浏览器同样炸)。树形 mock 的每个创建入口必须维护父链,断言加「父链已接」。
- 取证方式(遵守截图规则):1 张 400x231 局部图足够定版式;其余全用 `getImageData` 区域像素(蓝/灰/按钮色 + 覆盖率 74.6%)、`document.title` 镜像状态文本、pick 20 命中、状态机 7 步、console 0 条、资源 200 —— 全是文本/数值证据,无视觉隧道压力。后续批次照此。
- 边界(如实、非 bug):无裁剪(超宽单词溢出)、无滚动、下载仅改状态行、头像色块、行封顶 13(showBox 697/50)。

