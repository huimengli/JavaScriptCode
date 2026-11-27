# PseudoThreeD — Canvas 2D 软件渲染的伪-3D 引擎

需求时间:2026-10-19-17-23-26(见 records/2026-10-19-17-23-26.md)。

> 约束:原文件 `item\pseudoThreeD.js` 与 `lt_code.js` 未被修改;所有新增文件在 `item\PseudoThreeD\` 文件夹内。
> 说明:AGENTS.md 规定根目录文档,但用户约束"所有新生文件必须置于 item\PseudoThreeD\ 内"更高优先级,因此 README/progress/tree/todo/records/tests 全部文件夹-本地。

## 文件与加载顺序(browser)

```
core.js -> math.js -> objects.js -> renderer.js
```

每个文件自-guard(`if (!lt_code.PseudoThreeD)`);跨文件引用解析后调用时间。namespace:`lt_code.PseudoThreeD`(大写 P,与参考小写 `lt_code.pseudoThreeD` 不同时 namespace,case-sensitive 时 no conflict)。

## 管线

model/camera hierarchy transform(parent chain)-> view transform -> depth attenuation projection(linear default `k = 1 - z/DOF`,optional `"perspective"` `k = DOF/(DOF+z)`)-> painter's algorithm sort(view z 时大时=远时first)-> Canvas 2D moveTo/lineTo/fill/stroke/arc。Cull default off;开启时时 dot(normal, view point) < 0 时规则(outward winding 时consistent)。

## API 快速参考

| 文件 | API |
| --- | --- |
| core.js | `init(w,h,df,dof)` `clear` `message` `setProjection` `setAxisPos` `setCullBackface` `newUUID` `getAccuracy` `DEFAULT` `axisPos` |
| math.js | `vector3`(rotZ/rotX/rotY/rotate/getAngle/toVector2...)`vector2` `Euler`(setFromQuaternion)`Quaternion`(FromEuler/FromAxisAngle/rotateVector/multiplyQuaternions/slerp...) |
| objects.js | `Tobject` `Tline` `Tsurface` `cubeTobject`(8点,12线,6面) |
| renderer.js | `render(list,w,c,r)` `draw` `drawPoint` `drawLine` `setCamera(pos,euler)` `worldOf` `viewOf` |

## 使用

```js
lt_code.init("PTD");
var E = lt_code.PseudoThreeD;
E.init(800, 600);
E.setCamera(new E.vector3(60, 80, -120), new E.vector3(0, 0, 0));
var cube = new E.cubeTobject(120, 120, 120, 0, 0, 300);
cube.Tobject.setEulerAngle(new E.vector3(30, 45, 0));
E.render();
```

`testPage\PseudoThreeD_AI.html`(2026-11-26 由本文件夹 `demo.html` 移入 `testPage\` 并改名;page UTF-8,引用 `../lt_code.js` + `../item/PseudoThreeD/{core,math,objects,renderer}.js`)。

- 场景:cube 中心位于世界原点 (0,0,0),相机 (0,0,-300) 且朝向无旋转 —— 中心投影 `k = 1 - 300/900`,正好落在画布中心 (400,300)(实测包围盒中心 399.5,297)。cube 自转由 `requestAnimationFrame` 驱动(2026-11-26-19-41-54:50 ms `setInterval` = 20 fps → rAF + delta-time,实测 60 fps);另有一条独立 Tline(基色 `#0a0`)作参考。
- UI(右上角面板,2026-11-26-18-58-15 扩展,2026-11-26-19-41-54 再加模型区):光照颜色、背景颜色(两个 `input[type=color]`);旋转模式(下拉:`关闭/绕X/绕Y/绕Z/绕XY`);FPS 显示器(开关);鼠标操作(开关,左键拖拽旋转 / 右键拖拽移动);模型(下拉:无/cow.obj/beast.obj/Fox.glb/cube.obj/cube.glb + 本地文件 `.obj/.glb` + 面数预算 全部/2000/6000/20000 + 模型点标记开关 + 自适应尺寸开关 + 卸载按钮 + 模型状态行)。
- 新增(2026-11-26-21-38-11):`显示 cube` 开关(默认开,**加载模型时自动关闭**,卸载模型时自动恢复;显隐由注册表增删 `cube.Tobject` 键实现,引擎无需改动);`显示绿色参考线` 开关(默认开,隐藏时删除 `PTD.lines` 里那条线);**滚轮缩放模型**(canvas `wheel` 每格 ×1.1 / ÷1.1,范围 0.02~50,写入 `modelObj.transform.scale`,状态行显示『缩放』值)。
- 新增(2026-11-27-12-24-30):**贴图细分**选择器 `1/2/3/4`(默认 2):`Loader.subdivideModel` 把每个三角按重心网格细分成 `level²` 个小三角(位置与 UV 线性插值),小三角 UV 跨度小 → 逐面取色的分辨率提高 `level²` 倍;面色改为**三角重心 UV 的双线性采样**(全透明像素权重 0)。实测 Fox 取色种类 level1→4 = 4→13→40→78,帧率 60→55~60→44→26;同姿态(level4)腿部/耳部出现连续渐变,接近标准渲染观感(对比图见 verify/2026-11-27-12-24-30)。无 UV 的 obj 模型不会被细分;`rebuildModel()` 用原始模型按当前档位重建。
- 新增(2026-11-27-11-43-17):**贴图着色**开关(默认开)与**模型颜色**选择器(默认关)。面色优先级:**贴图逐面采样 > GLB 材质 baseColorFactor > 模型颜色(只覆盖无材质色的面) > 引擎默认 `#999`**。`Loader.parseGlb` 新增解析 `TEXCOORD_0`(`model.uvs`)、`faceTex`、`textures`(内嵌 PNG 字节);页面用 `new Blob` + `createImageBitmap`(回退 `Image`)解码一次并缓存整块 `getImageData`,每个三角取 3 个 UV 最近像素的平均色(glTF UV 原点左上)。实测 Fox.glb → 32 种毛色(主色 `rgb(219,135,41)`),cube.glb 的 `#3399e6` 不会被模型颜色覆盖;逐面 3 像素平均是近似(块状),不是纹理映射(引擎无 UV 插值)。
- **鼠标与自转作用到「当前激活对象」(2026-11-26-22-04-47)**:`activeObj()` = 有模型时 `modelObj`、无模型时页面 demo cube;`applyPose()` 把自转角度(`rotX/rotY/rotZ` + 鼠标 `userRotX/userRotY`)与位置(`pos.x/pos.y`)写到激活对象。原来只写 `cube.Tobject`(`applyPose()` 180-182 行),模型是注册表里另一个独立 Tobject 从不被写;模型加载后 cube 自动隐藏 → 拖拽作用在看不见的对象上,这就是「鼠标操作不能操作模型」的根因。现在左键拖拽旋转模型、右键拖拽移动模型、旋转模式让模型自转(实测模型 40°/s + 20°/s),卸载后自动回到 cube;状态行显示作用目标(如 `鼠标旋转→cow.obj`),`activeName()` 用页面记录的模型文件名(不是 Loader 的默认名 `"obj"`)。
- 已知共享状态:角度(`rotX/rotY/rotZ`、`userRot*`)与位置(`pos`)是模型与 cube 共用的,切换目标后延续(卸载后 cube 从模型停止的角度继续自转)。
- 绿色参考线的来历(回答用户疑问):页面装配时创建的独立参考线 `new E.Tline(null, 2, "#0a0", -160,-160,250, 160,-160,250)`,`n=null` → 独立注册进 `PTD.lines`(standalone),位置在画面下方(y=-160)、z=250、x 从 -160 到 160,基色 `#0a0`(光照 `#ffffff` 时实测 `rgb(0,170,0)`);用途是观察自转与透视投影的基准,与 cube 和模型无关。
- 光照 = 逐通道乘(元素基色 × 光照色,引擎无需改动);背景 = canvas 的 CSS 背景(引擎 `clearRect` 后画布透明,背景自然透出)。
- 旋转模式决定每帧自增量(x:+2·steps,y:+1·steps,z:+1·steps,xy:+2/+1,关闭:0;`steps = dt·20`,dt 为帧间隔秒),并叠加鼠标产生的用户角;自转由 rAF 驱动(实测 60 fps,≥ 25 达标)。光照重着色只在光照变化时执行(`lightDirty` 脏标记),rAF 循环 tab 隐藏后 dt 上限 0.25 s 防角度突跳。
- 鼠标开关开启后:左键拖拽 → 累加用户欧拉角(横拖 = Y 轴,竖拖 = X 轴,系数 0.5);右键拖拽 → 累加 cube 位置 x/y(画布 y 与 world y 同向);`contextmenu` 已 `preventDefault`,右键拖拽不弹菜单。开关关闭时拖拽一律忽略。
- FPS 显示器:统计 `render()` 调用,每满 1 s 输出『FPS:n(渲染 n 帧/秒)』;开关关闭时不显示、不刷新。
- 已修复(2026-11-26-17-54-43,need_user.md Q1 授权后):① 启动守卫循环依赖(`if (ISINIT === true)` 才 `E.init()` → 页面永不绘制)改为 `if (!ready)`;② `started` 守卫使装配只执行一次(原实现每 tick 新建 cube/Tline,场景累积 21 cube + 20 线);③ 页面 `toRgb` 对 3 位缩写(如 `#999`)解析错误(实测面色 rgb(2,86,65)),已改为补写 6 位后解析。
- 引擎文件 `core.js/math.js/objects.js/renderer.js` 与 `lt_code.js` 本批未改动(仅页面改动);验证见 tests/2026-11-26-17-54-43_cc/(3 轮:Node 仿真 + 浏览器默认态 + 浏览器 UI 联动,全 PASS)。

## Loader(模型加载,2026-11-26-19-41-54 新增)

- 项目原本不支持任何模型加载(全库 grep 无 obj/glb 解析)。新增 `Loader\objLoader.js` + `Loader\glbLoader.js`(命名空间 `lt_code.PseudoThreeD.Loader`,ES5,无依赖),**只支持 .obj 与 .glb**;引擎 4 文件未改动 —— Loader 产出引擎已有的 `Tobject`(`points` + 以父UUID注册的 `surface`),`render()`/`sceneTargets()` 直接可用。
- API:`Loader.parseObj(text,opts)` / `Loader.parseGlb(bytes,opts)`(→ `{name,points,faces,faceColors,stats}`)、`Loader.toTobject(model,opts)`(opts `{yFlip:默认true,scale,center,color,maxTriangles,markers}`)、`Loader.load(url,opts)` / `loadObjUrl` / `loadGlbUrl`。详见 [Loader/README.md](<item/PseudoThreeD/Loader/README.md>)。
- 支持范围:obj 的 `v`/`f`(1 基、负索引、`a/b/c`、`a//c`、多边形扇形三角化)、`usemtl` 颜色(需外部 mtl 传入);glb 的 12 字节头 + JSON/BIN chunk(4 字节 ASCII 判定)、POSITION/indices、节点层级 TRS 烘焙、`baseColorFactor` 颜色。不支持贴图、蒙皮、动画播放、morph、稀疏 accessor(面为平面着色)。
- 页面模型区:预置 `models/cow.obj`(2903 顶点/5804 三角)、`models/beast.obj`(32311/64618)、`models/Fox.glb`(1728/576)+ 本地文件 + 面数预算 + 点标记 + 自适应尺寸(缩放到约 300 单位)+ 卸载。
- **file:// 兼容(2026-11-26-21-22-58)**:预置模型不再用 `fetch`(`file://` 协议下浏览器禁止 fetch/XHR,曾导致『无法加载模型』),改由 `samples/make_preset_data.js` 生成 `Loader/models/<name>.data.js` 注册表 + 页面 `<script>` 注入(协议无关),`b64` 用 `atob` 解码后 `parseGlb`;本地文件走 `FileReader`。页面内 `fetch(` 调用降为 0。
- 直接双击/用 `file:///C:/Users/楼听/Desktop/git/JavaScriptCode/testPage/PseudoThreeD_AI.html` 打开即可加载模型(模型源文件改动后需重跑 `node item/PseudoThreeD/Loader/samples/make_preset_data.js` 重新生成 data.js)。
- 实测帧率:默认(cube)60;Fox.glb 576 面 60;cow 预算 2000 → 58;beast 预算 2000 → 60;cow 全量 5804 → 18;beast 预算 20000 → 12;beast 全量约 2(Canvas2D painter 逐面 fill 的固有代价,用面数预算保 fps ≥ 25)。开启引擎背面剔除反而降帧(cow 全量 18 → 9),故不作默认优化。
- 验证产物(截图/导出图)全部写入工作区内 `verify/<时间>/`,不写工作区外(用户 2026-11-26 规则)。
> 历史:2026-11-26-17-38-26 曾发现页面启动守卫为循环条件(画布空白,引擎本身正常),登记于 need_user.md Q1;2026-11-26-17-54-43 已按用户授权修复(见上),Q1 status=done。

## Verification harness(Node,无浏览器)

`harness.js` stubs `lt_code` + fake canvas ctx(record ops),loads 引擎 4 文件时 `vm.runInThisContext`(never executes lt_code.js),runs 3 rounds:

```
node harness.js 1   # math primitives + quaternion consistency
node harness.js 2   # cube structure + painter sort + 360deg identity
node harness.js 3   # hierarchy + camera + cull + standalone + projection modes
```

## vs 参考 item\pseudoThreeD.js — 已修复参考时 bugs

1. `rotate()` 时 drop 时 original polar angle(`ret.x = l1 * sin(...)`) — 引擎时 use 时 rotZ/rotX/rotY composition。
2. `getDifference` references undefined `variable.vector3` — fixed to `PTD.vector3`。
3. `Tsurface` argument loop steps 1 not 3 — fixed step 3。
4. `clear()` typo `x = x ? y : 0` — fixed normal defaults。
5. `cubeTobject` guard `l = l == null && l <= 0.00001 ? ...` always false — fixed `l == null || l <= 0.00001`。
6. Reference registers every Tline/Tsurface globally -> double draw risk — engine registers only standalone (n empty)。
7. Reference axisPos enum keeps misspelling `rigth` — kept for compatibility;default AXISPOS = center(different时时 reference 时 leftBottom,documented)。

Degrees throughout;MAXVALUE = 3000 sentinel;getAccuracy floor-based(reference semantics kept)。

## 已知限制

- Painter's algorithm(no z-buffer):interpenetrating geometry average-z sort only。
- Infinity sentinel:z >= DOF 时 or k <= 0 时 -> rec skipped。`vector2.Infinity()` carries `isInfinity = true`。
- Cull requires outward-consistent winding(cube faces table verified;3 faces visible from camera (60,80,-100))。
