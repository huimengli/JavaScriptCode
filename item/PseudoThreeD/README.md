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

- 场景:cube 中心位于世界原点 (0,0,0),相机 (0,0,-300) 且朝向无旋转 —— 中心投影 `k = 1 - 300/900`,正好落在画布中心 (400,300)(实测包围盒中心 399.5,297)。cube 每 50 ms 旋转;另有一条独立 Tline(基色 `#0a0`)作参考。
- UI(右上角面板,2026-11-26-18-58-15 扩展):光照颜色、背景颜色(两个 `input[type=color]`);旋转模式(下拉:`关闭/绕X/绕Y/绕Z/绕XY`);FPS 显示器(开关);鼠标操作(开关,左键拖拽旋转 / 右键拖拽移动)。
- 光照 = 逐通道乘(元素基色 × 光照色,引擎无需改动);背景 = canvas 的 CSS 背景(引擎 `clearRect` 后画布透明,背景自然透出)。
- 旋转模式决定每帧自增量(x:+2,y:+1,z:+1,xy:+2/+1,关闭:0),并叠加鼠标产生的用户角;自转由 50 ms 定时器驱动(实测 20~21 fps)。
- 鼠标开关开启后:左键拖拽 → 累加用户欧拉角(横拖 = Y 轴,竖拖 = X 轴,系数 0.5);右键拖拽 → 累加 cube 位置 x/y(画布 y 与 world y 同向);`contextmenu` 已 `preventDefault`,右键拖拽不弹菜单。开关关闭时拖拽一律忽略。
- FPS 显示器:统计 `render()` 调用,每满 1 s 输出『FPS:n(渲染 n 帧/秒)』;开关关闭时不显示、不刷新。
- 已修复(2026-11-26-17-54-43,need_user.md Q1 授权后):① 启动守卫循环依赖(`if (ISINIT === true)` 才 `E.init()` → 页面永不绘制)改为 `if (!ready)`;② `started` 守卫使装配只执行一次(原实现每 tick 新建 cube/Tline,场景累积 21 cube + 20 线);③ 页面 `toRgb` 对 3 位缩写(如 `#999`)解析错误(实测面色 rgb(2,86,65)),已改为补写 6 位后解析。
- 引擎文件 `core.js/math.js/objects.js/renderer.js` 与 `lt_code.js` 本批未改动(仅页面改动);验证见 tests/2026-11-26-17-54-43_cc/(3 轮:Node 仿真 + 浏览器默认态 + 浏览器 UI 联动,全 PASS)。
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
