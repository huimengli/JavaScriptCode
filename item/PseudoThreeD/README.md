# PseudoThreeD — Canvas 2D 软件渲染的伪-3D 引擎

需求时间:2026-10-19-17-23-26(见 records/2026-10-19-17-23-26.md)。

> 约束:原文件 `item\pseudoThreeD.js` 与 `lt_code.js` 未被修改;所有新增文件在 `item\PseudoThreeD\` 文件夹内。
> 说明:AGENTS.md 规定根目录文档,但用户约束"所有新生文件必须置于 item\PseudoThreeD\ 内"更高优先级,因此 README/progress/tree/todo/records/tests 全部文件夹-本地。

## 文件与加载顺序(browser)

```
core.js -> math.js -> objects.js -> renderer.js -> light.js
(可选)dom3d/dom3d.js   —— 需要「网页版式 -> 逐面画面」时再加载(见下节 keliit_ai)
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
| renderer.js | `render(list,w,c,r)` `draw` `drawPoint` `drawLine` `setCamera(pos,euler)` `worldOf` `viewOf` `fillTextAt(text,x,y,z,opts)`(2026-11-28 新增:投屏点叠加文字,`opts {size,color,maxW,align,lineH}`,字号 = size x `depthScale(z)`,`maxW` 按 `measureText` 贪心换行;画在面之后,不参与 painter 排序) |
| dom3d/dom3d.js | `Dom3D` class:`reset()` `rect(rec)` `build()` `render()` `screenRect(r)` `pick(mx,my,tol)` `setHover(id)` `stat`(见 keliit_ai 节) |
| light.js | `Light` class(见下节光源与阴影):`setAmbient` `setDir` `addPoint` `remove` `clear` `setShadow` `setBlockers` `factorsAt` `factorsAtShadow` `shade` `faceGeom` `shadeObject` `applyScene` `shadowStats` `markers` `summary` `reset` |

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
- 新增(2026-11-27-14-30-00):**白色平台 + 点光源阴影**:平台开关 `显示平台`、网格(8/24/48)、宽度 `#platSize`、高度 `#platY`、平台颜色 `#platColor`;阴影开关 `#shadowOn`、阴影浓度 `#shadowDark`(0~0.9)、遮挡面预算 `#blockerBudget`(500/1000/2000/4000);`#shadowStatus` 状态行(平台参数 + 遮挡体名/面数 + 遮挡三角数 + 本帧阴影面/总面)。见下节。
- 新增(2026-11-27-13-45-00):**光照模式**选择器 `经典(全局光照色逐面乘)` / `光源(light.js)`(默认经典,行为与旧版一致);环境光(颜色+强度+开关)、方向光(开关 + 方向 x/y/z + 颜色 + 强度)、点光源面板(`添加点光源` / `清空点光源` / 每行:启用 + 名称 + 颜色 + 强度 + 半径 + x/y/z + `删除`)、`画光源位置`(把启用点光画成画面上的小圆点)、`双面受光`(背面是否受光)、`恢复默认光照`、`#lightStatus` 状态行(模式 + `Light.summary()`)。见下节。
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

## 光源(light.js,2026-11-27-13-45-00 新增)

- 写法:`lt_code.PseudoThreeD.Light = class { ... }`(与引擎 `Tline`/`Tsurface`/`Tobject` 的 class 写法一致,用户 2026-11-27 指定,不用 IIFE)。用法 `var L = new lt_code.PseudoThreeD.Light();`。引擎 4 文件与 `lt_code.js` 未改动。
- 三类光源:`ambient`(颜色 + 强度 + 开关,均匀,不做 Lambert)、`dir`(方向向量 + 颜色 + 强度 + 开关,内部归一化,`N·L` 逐面系数)、点光源列表 `addPoint({x,y,z,color,intensity,radius,on})`(**世界坐标**,衰减 `1/(1+(d/radius)²)` —— d=radius 时衰减 0.5、2r 时 0.2、r/2 时 0.8,实测精确)。
- 逐面着色:面的 3 个世界顶点(经 `PTD.applyMap`)叉积得单位法线 + 重心 → `factorsAt(重心, 法线)` 得逐通道因子(夹到 0~`maxFactor`=1.6 防过曝)→ `shade(基色, 因子)` 得 `rgb(r,g,b)`(夹 0~255)写回 `s.c`(引擎 renderer 填充只用 `s.c`)。基色取 `baseColor`(页面记录的贴图/材质/模型色)→ 保持优先级 **贴图 > baseColorFactor > 模型色 > `#999`**。
- 开关:`twoSided`(true 用 `|N·L|` 背面也受光;false 时 `N·L` 为负记 0,实测 Fox 亮度 409 → 202 变暗)、`enabled`(false 时 `applyScene` 不动任何颜色)、`dirty`(光源参数改动后自动重算缓存)。
- `applyScene(targets)` 参数可省(默认 `PTD.sceneTargets()`),单对象也接受(用 `targets.transform` 判定);`markers(radius)` 用 `PTD.drawPoint`(接受世界坐标)把启用点光画成小圆点;`summary()` 状态行;`reset()` 恢复默认(环境白 0.35 / 方向 (0,-0.4,-1) 0.65 / 清空点光)。
- 页面渲染:`render()` 在**光源模式**逐帧调 `L.applyScene()`(面法线随自转变化,必须逐帧重算),在**经典模式**保持 `lightDirty` 脏标记的旧行为;实测开销:Fox 细分2(2304 面)× 3 点光 ≈ 5.9~6.1 ms/帧(60 fps 预算 16.7 ms),细分3(5184 面)+ 1 光 fps 33~41,细分4 + 2 光 fps 19。
- 效果实测:无点光(环境+方向)基线左右半区亮度 340/283;点光在左 (-150,0,-60,强度2,半径80) → 426/340(左更亮);移到右 → 403/373(右更亮、左回落);标记像素 开 95 → 关 51(差 44 = 标记点);切回经典亮度 441~443 与旧版一致;cow.obj(无 UV,基色 `#999`)与 cube 同样被逐面着色。
- 局限(如实记录):逐面纯色着色(每面一个色),不是逐像素光照/法线插值;面数越多开销越大。真逐像素纹理映射需改 `renderer.js`(未授权)。
- 验证:`tests/2026-11-27-13-45-00_cc/`(4 轮:Node 数学 + 浏览器着色/标记/fps + UI 增删与恢复 + class 改写后复验),导出图在 `verify/2026-11-27-13-45-00/`。

## 白色平台与点光源阴影(light.js + 页面,2026-11-27-14-30-00 新增)

- 平台:页面一个 `Tobject`(`platObj`,位置 `(0, platY, 0)`,y 正方向为下,默认 `platY = 170` 在模型下方)+ `(n+1)²` 网格的 4 点 `Tsurface`(renderer 单色多边形),基色 `platColor`(默认 `#ffffff`)走 `recordBase` → 光照模式逐面着色,经典模式整块单色。显隐 = 注册表增删 `platObj.UUID` 键(引擎无需改动)。
- 阴影(逐面射线遮挡,无 z-buffer 的近似):受光面中心向每个点光源打射线,若被遮挡体三角先挡住 → 该光源贡献 0;若所有启用点光都被遮 → 环境光 + 方向光贡献乘 `(1 - dark)`(阴影浓度,默认 0.65)。方向光可选同样遮挡(`dirShadow`,射线长 20000 的无限方向)。射线-三角用 Möller–Truembert(`Q = T × E1`),逐三角 AABB 预拒绝(用 `tris.length - 9` 取当前三角),`rayHit` 开头 `prep()`(脏标记才重建遮挡体)。
- 遮挡体 = **未细分的原始模型** 的 shadow proxy(`Loader.toTobject(lastBase)` 后立刻注销注册 → 只当几何用、不渲染),每帧 `syncShadowProxy()` 把 `modelObj.transform` 的 scale/euler/position 复制过去,`shadowProxy.selfOf = modelObj`;`#blockerBudget` = `maxFaces` 跨步抽样(`stride = ceil(n / budget)`,Fox 576 面预算 500 → 288 三角),避免把细分出的 2304/5184/9216 面全部参与测试。
- 自遮挡处理:受光对象不能是自己的遮挡体(`shadeObject` 把 `robj` 作为 `skip`,proxy 的 `selfOf` 也跳过)且遮挡体离受光面 `< selfSkip = 8` 世界单位不计 —— 否则封闭网格的相邻三角会把模型整体遮黑(实测 Fox 有 381 个 `t < 1` 命中)。
- `Light` 新方法:`setShadow({on,dark,dirShadow,maxFaces,selfSkip})`、`setBlockers(list)`、`factorsAtShadow`、`shadowStats()`(`{faces,blocked,tri,on,dark}`)、`summary()` 追加『阴影开/关 浓度X』。
- 实测:顶部白点光(强度1.5,半径600,y=-300)→ 24×24 平台暗区 90 格(暗色 `rgb(31,31,31)` = 255×0.35×(1-0.65),画布像素确认),暗区中心在模型正下方;光源 x=-150 → 204 格、x=+150 → 179 格(暗区随光源移动);模型缩放 ×2 → 287 格;模型平移 ±120、自转 45°/135°(proxy 欧拉逐位同步)→ 暗区 270/276 格;`#shadowOn` 关 → 0 暗格(全 576 格亮);`#shadowDark` 0.9 → 179 格 `rgb(9,9,9)`;网格 8/24/48 → 64/576/2304 格;预算 500 → 288 三角;卸载模型 → 暗区与陈旧色清除,重载恢复 90。
- 开销(10 次 `render()` 均值):Fox 细分2 基线 19.8 ms/帧 → +平台 grid24 阴影 28.7~30.1 ms/帧;grid8 21.6;Fox 细分1 12.7;cow(5804 面)88.8~104.5 ms;beast(64618 面)1075~1095 ms(瓶颈是逐面 fill,不是阴影)。建议大模型:`#texLevel 1` + `#platGrid 24` + `#blockerBudget 500`。
- 经典模式不变:平台基色 × 光照色整块单色(蓝平台 → `rgb(51,102,255)`),阴影不参与;Fox 逐面 13 色与旧版一致。
- 局限:逐面纯色阴影(一格一个色,不是逐像素阴影图);跨步抽样三角可能漏光(小孔);`selfSkip` 使贴近平台的遮挡体不计(遮挡体搁在平台上时阴影泄漏);被照对象不会给自己投影(模型无自阴影,只有 N·L 明暗)。
- 验证:`tests/2026-11-27-14-30-00_cc/`(3 轮:Node 19 项数学 + 浏览器像素暗区 + UI/性能/经典兼容),导出图 22 张在 `verify/2026-11-27-14-30-00/`。
- **CSM 立方体阴影图(2026-11-27-19-06-25 批次 B 新增)**:`shadow.mode = "ray" | "csm"`(默认 `ray`)。
  - `csm` 逐点光源建 **6 面 R x R 最近深度图**:遮挡三角以灯为原点做 gnomonic 投影(u=sc/major,v=tc/major,面序 0:+x 1:-x 2:+y 3:-y 4:+z 5:-z),跨面三角形用 Sutherland-Hodgman 裁剪到该面的 u,v 范围,再扫描线光栅化(像素中心落在跨度内写入最近深度);查询取受光点方向的主轴面 -> 像素 -> `存深度 < 距离 - csmBias` 即被挡,**O(1)**。
  - 页面控件:`#shadowMode`(射线/立方体阴影图)、`#csmR`(32/64/128/256)、`#csmBias`(0~8 滑条);状态行显示 `算法csm R128 偏差1.5`。CSM 图在 `dirty` 时重建,页面每帧 `setBlockers` 使 dirty(2000 三角 R64 实测约 17 ms/帧)。
  - 数据(三角平台 grid24,真值 = 中心投影轮廓):Fox 真值 150,R128 暗 151(漏 3 多 4,耗时比 4.11x);beast 真值 222,R128 240(漏 5 多 23,比 10.71x),R32 比 15.5x。漏判随 R 单调下降;多判 2%~3% 是阴影图量化固有代价。
  - 低预算最划算:beast `budget2000` 下 CSM R128 暗 66(14 ms),射线逐面只有 6(43 ms),真值 110。
  - 页面实测(顶上白光,Fox):射线暗格 44 == `blocked`;CSM R64 57 / R128 60 / R256 63(均 == `blocked`);切回射线回到 44(可逆);画布暗像素 射线 2051 / CSM R128 2809;`selfOf` 使模型自暗 0。
  - 局限:CSM 无逐面 selfSkip(靠 `csmBias` 抬起阈值),方向光不吃 CSM 图(方向光遮挡仍走 `rayHit`),`csm` 与 `ray` 逐面结果可差 2%~3%。

- **rayHit 数学(2026-11-27-19-06-25 批次 A 修)**:平面法线法求交 + **Gram 重心**判内(自洽于 Q = A + f·E1 + g·E2);叉积分量 `ny = uz*vx - ux*vz`;Cramer 分量式( (A-P)·(D×E2) 等)与求交点不自洽,已弃用;AABB 外扩 0.5 只做粗筛(零厚度遮挡体 slab `t0==t1` 浮点舍入会整块误拒)。逐面暗格与"以灯为投影中心的中心投影轮廓"独立真值逐面严格相等(Fox 75 / cow 127 / beast 110,四边形平台)。
- **逐像素阴影遮罩 + PCF(2026-11-27-19-06-25 批次 C,`renderer.js` 新增 `shadowMask`)**:
  - 把遮挡三角以灯为中心投到接收面(世界平面 y=planeY,判据 t>=1 = 顶点落在灯与接收面之间),在**平面 2D(x,z)**里用 Sutherland-Hodgman 裁剪到接收面轮廓(凸),再把交角投屏填 `rgba(0,0,0,dark/taps)`;`taps` 网格抖动灯位 = **PCF 软边**。遮罩是**叠加层**,不改 `s.c`(与逐面着色共存)。
  - 页面控件:`#pixShadow`(开关)、`#pcfTaps`(1/4/9/16 = 1x1/2x2/3x3/4x4 灯位网格)、`#maskBudget`(遮罩三角预算,跨步抽样);状态行显示 `逐像素遮罩576块 taps1 预算576`。
  - 硬证据:平台 12x12 网格 144 点逐点比较 —— **遮罩覆盖 == light.js 射线法被挡 144/144(无系统偏差)**;fill 数 = 三角数 x taps(页面 576/5184/9216 对应 taps1/9/16 严格相等);边缘点 9 灯位中 6 个覆盖(半影)。
  - 画布像素(页面,Fox + 顶上白光):中心 (0,170,0) 关遮罩 30,30,30 -> 开 0,0,0;平台角 (240,170,240) 保持 255(轮廓裁剪不越界);灰阶数 74 -> 195(taps1) -> 247(taps9),白像素 29591 -> 27540 -> 26591(半影外扩);关遮罩完全回基线(可逆)。每帧:遮罩关 21 ms,taps1 20 ms,taps9 24 ms,taps16+b2000 31 ms(比逐面 fill 便宜)。
  - 坑:远平面点 z>DOF(900)时 `depthScale` 为负、投屏翻面 -> **必须先在世界的平面(x,z)裁剪,再投屏**;只支持凸接收轮廓;多灯需逐灯叠加。
## keliit_ai.html(全画布复刻个人网盘文件管理页,2026-11-28-13-28-00 新增)

- 页面:`testPage/keliit_ai.html`(界面来源 `www.keliit.top/file/`,版式照 `file.css` 实测值)。**body 只有 1 个 canvas** —— 引擎 `init` 自己把 canvas 挂进 body(`id PseudoThreeDEngine`,800x600),页面 body 为空、脚本在 head、无 DOM UI(实测 `bodyChildren 1, divs 0, buttons 0, inputs 0`);所有面板/按钮/文字/状态行都由 `Dom3D` + `fillTextAt` 画在画布上,状态文本另镜像到 `document.title`(取证用)。
- 坐标映射:设计稿 `1200x900`(= 100vw x 100vh 的实测布局)→ 画布 800x600;世界坐标 `world(px,py,z) = vector3(px-600, py-450, z)`,相机 (0,0,-300),`k(z) = 1-(z+300)/900`。**深度取正 z(正=远)**:面板 120 / 容器 90 / 块·行·表头 60 / 按钮·状态 30 —— 前层 k=0.633 正好铺满画布,后层内缩(k 0.533~0.6),画布透明区透出页面背景 `#2b3a55`(覆盖率 74.6%)。**负 z 会让前层 k>2/3 投出画布(实测溢出 17px)**,这是本模块的深度方向约定(见 tests 意见)。
- 数据:页面内置 mock 目录树(`root → admin(图片.file 234766 / 笔记.file / 文档/报告.file) + readme.file + 音乐.file`),交互全部本地:进入 / 后退 / 新建目录 / 上传(随机大小 + 真实时间戳) / 删除 / 选中高亮(行色变浅、hover 色变 `rgba(255,240,150,0.85)`);行封顶 13(showBox `calc(100vh-203)`=697 / 行 50)。每帧 `layout()`(rect 列表重建)+ `render()`(面 + 文字),实测 **0.26 ms/帧(45 面 / 35 行文字)**。
- 拾取:`Dom3D.pick(mx,my)` = 画布坐标 → 投屏轴对齐 bbox + 0.5px 容差 + 前层优先(z 升序),面板 `pickable:false` 使非交互区返回 null;实测 20/20 命中(按钮/目录块/行单元/下载删除),真实点击派发后状态机逐条正确(后退@root「已在根目录」、进入 root/admin、新建 新目录N、上传 上传N.file(大小)、删除)。
- 边界(如实):无裁剪(超宽单词溢出矩形)、无滚动、下载只改状态行、头像区为色块(占位),字体固定 sans-serif。
- **截图规则(2026-11-28-13-28-00 写入 todo 第 80 行)**:允许截图,但尽量少量 + 局部(`maxWidth <= 400`);优先 `getImageData` 数值、`document.title` 文本、pick 结果、console/网络计数。本轮取证:**1 张** 400x231 JPEG(5105B),其余全部文本/数值。
- 验证:`tests/2026-11-28-13-28-00_cc/`(3 轮:Node 引擎 10 项 + Node 布局/状态机 25 项 + 浏览器单 canvas/像素/拾取/交互/帧耗时,全 PASS);模块文档 `dom3d/README.md`;设计 §14(design.md v1.1)。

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
