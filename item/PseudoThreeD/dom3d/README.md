# dom3d:把「设计像素」布局渲染成 PTD 逐面画面

面向 `testPage/keliit_ai.html`(复刻 www.keliit.top/file/ 的文件管理界面)的最小 DOM-化模块:把「设计稿像素矩形」列表喂给 `lt_code.PseudoThreeD` 引擎,一 rect 一面,文字在面上叠加。

## 用法
```js
lt_code.init("PTD");               // 引擎自己把唯一 canvas 挂进 body
var E = lt_code.PseudoThreeD;
E.setCamera(new E.vector3(0, 0, -300), new E.vector3(0, 0, 0));
var D = new E.Dom3D(E);             // 设计稿宽/高在构造参数里(1200x900 -> 画布 800x600)
D.rect({ id: "menu", x: 0, y: 0, w: 360, h: 900, z: 120, c: "rgba(70,129,255,0.3)", text: "个人网盘", pickable: false });
D.render();                         // 每帧先 layout() 重建 rect 列表,再 render()
var hit = D.pick(mx, my);           // 画布坐标 -> 命中的 rect(前层优先)
D.setHover(hit == null ? null : hit.id);
```

## 坐标映射(设计像素 -> 画布像素)
- 设计稿 `DESIGN_W x DESIGN_H` = 1200x900(等于 100vw x 100vh 的实测布局),画布 800x600。
- 世界坐标:`world(px, py, z) = new vector3(px - DESIGN_W/2, py - DESIGN_H/2, z)`(相机在 (0,0,-300),screen 原点 = 轴心 (400,300))。
- `k(z) = depthScale(z) = 1 - (z + 300)/900`,`screen = axisCenter + (x*k, y*k)`。
- **z 取正表示远**:面板 z=120(k=0.533,投屏内缩),容器 90,块/行/表头 60,按钮/状态 30;前层 z 最小(30,k=0.633),最大 = 设计 1200x900 正好铺满 800x600。z 取负(k>2/3)会把前层投出画布外(实测溢出 17px),这是本模块定的深度方向约定。
- painter 顺序 = 远先画(z 从大到小),与引擎 `Tobject.render` 的排序天然一致;拾取顺序 = 前层优先(z 从小到大)。

## API
- `rect(rec)` 入队一个矩形(x,y,w,h 设计像素,z 深度,c 颜色,text 文字,tx/ty 文字中心(默认矩形中心),size/maxW/align/color 文字样式,hoverC 高亮色,pickable 是否可拾取(默认 true,面板设 false))。
- `reset()` 清空 rect 列表(每帧 layout 前调用)。
- `build()` 把当前 rect 列表转成 1 个 `Tobject` + 每 rect 1 个 `Tsurface`(顶点 = 4 角点),记 `r.surf`。
- `render()` = `E.render([obj])` + 逐文字 rect 调 `E.fillTextAt`,返回 `{rects, polys, labels}`。
- `screenRect(r)` 投屏 bbox(Infinity 返回 null);`pick(mx,my,tol)` 画布坐标命中测试(前层优先,跳过不可拾取,非交互区返回 null)。
- `setHover(id)` 把该 rect 的 `s.c` 换成 hoverC(引擎只认 `s.c`,不改引擎);换/清时自动恢复上一个的基色;`build()` 全部基色。

## 边界(已知限制)
- 一 rect 一面(4 顶点),无裁剪:`maxW` 换行后文字仍可能超出矩形(超宽单词直接成一行),行溢出靠 layout 截断(显示前 13 行)。
- 无滚动/无惯性/无滚动条渲染;无真实下载(「下载」只改状态行)。
- 无图片(头像区是色块),字体固定 sans-serif(中文用系统字体,测量用 measureText)。
- 拾取是轴对齐投影矩形(正对相机),不做多边形精确命中(引擎无 z 缓冲,矩形足够覆盖此场景)。
