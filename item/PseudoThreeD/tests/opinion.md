# tests/opinion — cumulative(append-only)

## 2026-10-19-18-25-43 — PseudoThreeD engine,3 verification rounds

53/53 PASS(round1 21/21 math+quat consistency;round2 16/16 cube+painter;round3 16/16 hierarchy+camera+cull+standalone+modes)。Engine verified fit;see tests/2026-10-19-17-23-26_cc/record_{1,2,3}.md。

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
