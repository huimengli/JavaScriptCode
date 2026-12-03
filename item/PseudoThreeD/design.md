# design — 网页 DOM 3D 化(Dom3D)

> 已归档旧版:v1.0 → `ai_buckup/design.md_2026-11-28-13-28-00.md`

版本 **v1.1** | 更新时间 **2026-11-28-13-28-00** | 关联需求 [records/2026-11-27-22-38-06.md](records/2026-11-27-22-38-06.md)、[records/2026-11-28-13-28-00.md](records/2026-11-28-13-28-00.md) | 待办 todo.md 第 78/79/80 行

**v1.1 变更**:新增 §14(keliit_ai.html:复刻 www.keliit.top/file/ 的个人网盘文件管理界面,body 只含一个 canvas,是 Dom3D 的首个落地页)+ §15(截图用量规则,用户指令)。§0~§13 不变(见归档)。

把一张网页的 DOM 树读成场景描述:**每个元素节点 = 一个 3D 面片(4 点 Tsurface = 2 三角)**,按层级给深度,painter 排序逐面填充;文字以屏幕空间标签叠加;支持拾取(屏幕点→节点)与增量更新。引擎不需要新语义:这与「白色平台」(每格一个 4 点 Tsurface)的用法完全同构。

## 1. 目标 / 非目标

**目标**
- G1 静态快照:一张真实网页在 800x600 画布里以立体形态渲染(层级深度 + 逐面背景色 + 文字标签),可交互 ≥ 55 fps。
- G2 拾取:屏幕点 → 元素(命中 + 高亮 + 状态行显示 tag/cls/文本);这是当前引擎缺的能力,v1 必须补上。
- G3 增量:DOM 变化后 1 帧内只重算脏节点(MutationObserver)。
- G4 可解释:状态行 + 调试视图(节点数/面数/脏集大小/每帧耗时/被预算剔除的节点数)。

**非目标(明确不做)**
- 逐像素纹理与图片内容:`<img>`/`<canvas>`/`<video>` 只出占位色块(逐像素通路属批次 C 的能力范围,列为 S5 可选,不是 v1)。
- 排版保真:不追求与真实页面逐像素一致;换行用 canvas `measureText` 近似。
- CSS 3D transform / filter / mix-blend / 阴影特效的合成保真。
- SEO、可访问性、可复制文本(3D 视图是渲染产物,不是文档)。

## 2. 为什么现在能做(引擎约束下的判定,用实测数字)

| 判定 | 依据(实测) |
| --- | --- |
| 面数天然在预算内 | 1 元素 = 2 三角;500 节点 = 1000 三角。README 帧率表:1000~2000 面/帧 = 60 fps;cow 5804 面 18 fps。 |
| 坐标天然对齐 | 引擎 y 向下(`platY = 170` 在模型下方),DOM y 也向下 → `x→x, y→y` 直接映射,只需一个比例;DOM 的绘制次序(后画在上)与 painter(远先画)一致。 |
| 逐面纯色够用 | 节点 `background-color`/`border-color` 本身就是纯色;逐面着色是引擎的原生能力(`s.c` 单色填充)。 |
| 拾取不需要 BVH | 节点 quad 平行于投影平面且凸;屏幕点在凸多边形内判定 O(1)/节点(复用批次 C 的 `insideConvex` + 0.5 px 容差),500 节点 ~1 ms,只在 mousemove 算。 |
| 文件边界 | `core.js`/`math.js`/`objects.js`/`lt_code.js` **不改**;`renderer.js` 可改(2026-11-27 授权,批次 C 已加 `shadowMask`)。新代码走**新文件 + renderer 追加函数**。 |

## 3. 数据模型(快照记录)

```text
node3d = {
  id, tag, cls,            // 调试与样式分类
  box: {x,y,w,h},          // getBoundingClientRect(视口坐标)
  z,                     // 深度(§5 规则)
  color, border,         // 背景色(逐面)、边框色(4 条 Tline,可关)
  text,                  // 首个直接文本子节点(截断 40 字)
  parent, depth, area,    // 层级;area = w*h(预算筛选用)
  faces                  // 4 点 Tsurface(2 三角 9 坐标)
}
```

场景 = 记录数组 + 两条绘制通路:`faces`(quad 走 `E.render()` 逐面填充)与 `labels`(文字走新增叠加)。快照带缓存:只在 MutationObserver/滚动/视角变化后重算脏集,不每帧全量(500 节点 `getBoundingClientRect` + `getComputedStyle` ≈ 5~10 ms,是每帧预算的一半)。

## 4. 文字渲染:三方案(引擎唯一不能直接做的部分)

| 方案 | 做法 | 观感 | 开销 | 引擎改动 |
| --- | --- | --- | --- | --- |
| **A 屏幕空间标签(v1 采用)** | 节点中心投屏 → `PTD.ctx.fillText`(字号按 `depthScale(z)` 缩放,按 `box.w` 自写换行) | 清晰可读;文字不随透视变形(永远正对屏幕) | 500 条 fillText ≈ 2~4 ms(待实测) | `renderer.js` 追加 `fillTextAt`(纯叠加,不碰 fill 语义) |
| B 逐像素位图(S5 可选) | 每节点文字栅格化小位图,用批次 C 的逐像素通路叠加到 quad 区域 | 真透视、可被遮挡 | 800x600 逐像素写约 20 fps 量级 | `renderer.js` 加逐像素通路(批次 C 已证可行) |
| C 逐面字符块(风格化) | 每字符 1~2 个小 quad | 刻面"像素字",可读性差 | 面数 × 字符数(超预算) | 无 |

选 A 起步;B 作为升级(若 Q3 要求真透视);C 只做"风格化"模式。风险:标签永远画在最后 → 不会被面遮挡(观感可控),但"文字被前节点遮挡"的写实做不到(无逐像素深度)。

## 5. 深度语义(立体化的核心设计,三档可切换)

- **S 层叠式(默认)**:`z = depth × step`(step = 12 世界单位),根在 z=0,祖先在后、子孙在前;版面位置用 DOM box 的 x/y。视觉:页面像一层层玻璃片叠起来,嵌套层次一眼可见。
- **T 树式(文档树)**:`z = depth × step`,同时把 x 按"子树序号"偏移(像文件树)。适合看结构,不保持版面。
- **F 版面式(最省、最像网页)**:全部 `z = 0` 平面快照,用批次 B/C 的阴影路线把"层级"投影成阴影(节点在 `z = step` 处向 `z = 0` 平面投影)—— 用阴影表达层级。复用现成能力,零新数学。

`z-index`/`transform: translateZ`/`position: fixed` 的解析放 S4(不阻塞 v1)。

## 6. 绘制通路(不碰引擎语义)

```text
每帧: snapshot()(缓存+脏集) → buildScene(records) → E.render() → Dom3D.labels() → 需要时 pick(mx,my)
```

- `buildScene`:一个 `Tobject`(注册) + 每节点一个 4 点 `Tsurface`(`s.c` = 背景色);边框用 `Tline`(可关)。与平台/模型用法同构,注册/注销用注册表增删键(README 已有此手法)。
- `labels`:方案 A 的叠加;**在 `E.render()` 之后**调用(与批次 C 遮罩的叠加次序同理)。
- 新文件 `item/PseudoThreeD/dom3d/dom3d.js`,自-guard、ES5、无依赖,命名空间 `lt_code.PseudoThreeD.Dom3D`(镜像 `Loader` 的写法与命名风格)。页面控件:`#dom3dOn`(开关)、`#dom3dMode`(S/T/F)、`#dom3dStep`(6/12/24)、`#dom3dBudget`(500/1000/2000 节点)、`#dom3dLabels`(标签开关)、`#dom3dBorder`(边框开关)、`#dom3dStatus` 状态行。

## 7. 拾取(v1 必须补的能力)

`pick(mx,my)`:记录按 z 从前往后遍历,每个 quad 的 4 点投屏 → 点在凸多边形内判定(0.5 px 容差)→ 首个命中即节点 id;高亮 = 改该 `Tsurface.s.c`(用基色 + 高亮标记),状态行显示 `tag.cls 文本`;双击 → 若元素有 `href` 或可点击则触发(仅当前页面自身,受同源限制)。成本 500 节点 ~1 ms,只在 mousemove 算,不进每帧预算。

## 8. 预算与每帧目标(用实测约束设计)

- 面数 = 节点数 × 2;`#dom3dBudget` = 500/1000/2000 节点,超预算时按 `area` 降序保留、小节点并入父(观感退化为大色块,如实记录)。
- 每帧目标:quad 填充 ≤ 12 ms + 标签 ≤ 4 ms + (mousemove 拾取 ≤ 1 ms)= 16.7 ms(60 fps);实测对照:Fox 细分2 2304 面 19.8 ms、+平台阴影 28.7~30.1 ms、逐像素遮罩 taps1 20 ms。
- 相机:正对页面(相机 (0,0,-300),无旋转)= 平面快照;倾侧用现有自转(实测 40°/s)。
- 快照成本必须在脏集内摊销:增量成本目标 < 全量 20%。

## 9. 里程碑(每里程碑 3 轮验证:Node 桩 + 浏览器像素 + UI,写 tests/<时间>_cc/record_i.md)

- **S0 可行性快照(不改引擎)**:Node 桩喂手工 records,产出 quad 与投屏坐标。断言:面数 = 节点数×2;投屏 bbox 与 DOM box(缩放后)误差 < 1 px;painter 顺序与 z 序一致;逐面颜色记录与记录色一致。
- **S1 静态渲染**:真实页面(本页 + 一张注入的 HTML)渲染成立体快照。断言:像素亮度分布与背景色统计一致;标签数 = 文本节点数;面数 ≤ 预算;fps ≥ 55(800×600)。
- **S2 交互(含拾取)**:20 个已知节点(其 box 中心投屏点)全部命中且高亮;倾侧/滚动后拾取仍正确;三档模式几何断言(S:z = depth×step;T:x 偏移单调;F:z=0 且阴影暗像素 > 0)。
- **S3 增量**:加/删 20 节点,脏集大小与耗时断言(1 帧内反映;增量 < 全量 20%)。
- **S4 CSS 语义**:`z-index`/`translateZ`/`position:fixed`/同源 `iframe`;20 例层叠次序与 CSS 一致。
- **S5 可选**:逐像素文字(方案 B)、`<img>` 同源 canvas 取样、用软阴影(PCF)表达层级。

## 10. 已知风险(如实写,不粉饰)

- **painter 翻序**:无 z-buffer;倾侧视角下 quad 之间、quad 与标签之间次序不可控(标签永远最后画 → 文字永不被遮挡,写实做不到)。凸 quad 在正视下无翻序(与平台同构,实测平台阴影 60 fps 无翻序投诉)。
- **换行与字体**:`fillText` 不换行,需自写按 `box.w` 逐词换行(`measureText`),500 标签的换行成本待测(可能 2~6 ms)。
- **图像不可读**:`<img>` 跨域不可取像素;`<canvas>` 同源可读。v1 只出占位色。
- **大页面**:>2000 节点必须靠预算筛,观感退化为大色块(真实网页 3000~8000 节点常见 → 这是本设计的主要观感风险)。
- **来源限制**:`file://` 下 fetch 被禁(Loader 已为此改用 `*.data.js` 注入)→ 只能渲染**当前页面自身**或注入的 HTML 文本(用 `DOMParser`)。跨域任意 URL 不可行。
- **无逐像素深度** → 真遮挡做不到(前节点遮后节点只靠 painter 顺序)。
- 3D 视图**不可复制文本、不可选中、无表单交互**;它是对页面的"立体可视化",不是可交互站点(除非 S2 的点击跳转)。

## 11. 开放问题(已登记 need_user.md Q2/Q3/Q4,status: wait;S0/S1 不被阻塞)

- **Q2 目标形态**:立体视图(观赏/调试工具)还是可导航的 3D 站点(点击跳转、滚动、表单)?影响 S2 范围与验收标准。
- **Q3 文字方案**:A(屏幕标签,文字不随透视变形)起步是否可接受?要真透视(B)则 S5 提前,帧率代价 ~20 fps 量级。
- **Q4 页面来源**:只渲染当前页(注入式),还是允许加载任意 HTML 文本(`DOMParser` 解析后渲染)?两者实现同一通路,验收页面不同。

## 12. 落位与验证目录

## 12. 落位与验证目录
- 模块:`item/PseudoThreeD/dom3d/dom3d.js` + `item/PseudoThreeD/dom3d/README.md`(镜像 `Loader/` 的目录与写法)。
- 页面:`testPage/PseudoThreeD_AI.html` 加控件(同上),或新建 `testPage/PseudoThreeD_DOM3D.html`(建议新页,避免污染已验证的 demo 页)。
- 验证:`tests/<里程碑时间>_cc/`(每轮 `record_i.md` + 批次 `opinion.md`,`tests/opinion.md` 累积);导出图到 `verify/<时间>/`。

## 13. 改动量估算(给用户评估用,未开工)

| 里程碑 | 新增代码(估) | 改动的既有文件 | 引擎核心改动 | 验证轮 | 风险 |
| --- | --- | --- | --- | --- | --- |
| S0 可行性快照 | `dom3d.js` 纯函数(records→quad + 投屏)约 150 行;Node 桩 harness 约 120 行(复用现有桩模式) | 无 | **0 行** | 3 | 低(纯数学,已有批次 A/C 的判据可复用) |
| S1 静态渲染 | `dom3d.js` +250 行(`snapshot`/`buildScene`/`labels`);新页 `testPage/PseudoThreeD_DOM3D.html` 约 120 行(从 demo 页复制骨架) | `renderer.js` +25 行(`fillTextAt`,纯叠加) | `renderer.js` 追加函数,不改 `render` 语义 | 3 | 中(换行与标签成本;像素统计基线要新建) |
| S2 拾取交互 | `dom3d.js` +60 行(`pick` + 点在凸多边形内判定 15 行);页面 mousemove 绑定 +20 行 | 新页 | **0 行** | 3 | 低(批次 C 已验证 `insideConvex` 容差法) |
| S3 增量 | `dom3d.js` +80 行(MutationObserver + 脏集 + 预算复用) | 新页 | 0 行 | 3 | 中(增量耗时口径要测) |
| S4 CSS 语义 | `dom3d.js` +120 行(`z-index`/`translateZ`/`position:fixed`/同源 iframe) | 新页控件 +10 行 | 0 行 | 3 | 中高(CSS 语义面广,验收例要 20 条) |
| S5 逐像素文字/图像 | `dom3d.js` +100 行;`renderer.js` 逐像素通路 +120 行(批次 C 遮罩已有先例) | 新页 | `renderer.js` 追加函数 | 3 | 高(800x600 逐像素 ≈ 20 fps 量级;跨域图像不可读) |

合计:**新增约 700 行**(dom3d.js ~550 + 新页 ~120 + harness 复用),`renderer.js` 最多 **+150 行**(S1 的 25 + S5 的 120);`core.js`/`math.js`/`objects.js`/`lt_code.js` **0 行**。S0→S2(可交互立体快照 + 拾取)约 400 行,是"看得见效果"的最小闭环。

每里程碑 3 轮验证 = S0..S2 共 9 轮记录(`tests/<时间>_cc/record_i.md` + `opinion.md` 累积),与已有 13 批次的验证写法一致。
## 14. keliit_ai.html(首个落地页:复刻个人网盘文件管理界面)

### 14.1 目标界面(2026-11-28-13-29 实测抓取 www.keliit.top/file/,HTTP 200,HTML 3831 B,file.css 11618 B)
- `.menu` 宽 `30vw` 高 `100vh`,底色 `rgba(70,129,255,0.3)`;`.menu .title` 高 100px、字号 25、居中粗体;`.menu .list` 宽 `calc(30vw-40px)`、高 `calc(100vh-270px)`、padding 20、底色 `rgba(85,85,85,0.6)`;`.listBlock` 高 25px(`border-left/bottom 1px dashed snow`,嵌套 `margin-left 20px`),`.listValue` 高 24px 底色 `rgba(255,255,255,0.5)`;`.icon` 高 100px 贴 `bottom:30px`(头像 80x80 在 left10/top10,字号 25 居中);`.footer` 高 30px 贴底,`.allFooter` 底色 `rgba(255,255,255,0.4)`。
- `.main` 宽 `70vw` 高 `100vh`;`.main .title` 高 100px,底色 `rgba(70,129,255,0.3)`,flex space-around;按钮 `.bottom` 宽 100 高 30 圆角 5,admin `rgba(255,0,0,0.6)`、user `rgba(0,52,255,0.6)`、guest `rgba(255,255,255,0.6)`;`.box` 底色 `rgba(255,255,255,0.6)`;`.eachFile` 行高 50px 底色 `rgba(255,255,255,0.3)` + `border-bottom 1px solid snow`,子块宽 `calc(70vw/4)` 高 25px;`.eachFileBottomBottom`(下载/删除)宽 33% 高 30 圆角 6。
- 内容:`root` 目录树 + 表头(文件名 | 创建时间 | 大小(单位:字节) | 按钮)+ 行样例 `/图片.file`、`2020-10-17 19:36:34`、`234766`(带 `data-fileName`/`data-dir`)。
- 原站依赖 jQuery、`/static/js/file/file.js`、cookie `uid` 后端接口 —— **本页不接后端**,用页内 mock 目录树(进入/后退/新建目录/上传/删除)。交付物是**界面复刻 + PTD 渲染通路**,不是网盘功能。

### 14.2 页面与坐标映射(设计单位 → 引擎世界)**
- 页面 **body 只含一个 `<canvas>`**(脚本全放 head;状态行/按钮/文本全部画在 canvas 上,无 DOM UI)。canvas 800x600,`E.init(800,600)`,相机 `(0,0,-300)` 无旋转 → `depthScale = 1 - 300/900 = 2/3`。
- 设计稿 **1200x900**(100vw = 1200,100vh = 900 → menu 360,main 840)。`1200 x 2/3 = 800`,`900 x 2/3 = 600` 恰好铺满画布 → **世界单位 = 设计像素**,`s = 1`,零缩放。
- 世界坐标:`x = px - 600`,`y = py - 450`(引擎 y 向下与 DOM y 向下天然一致,README 平台 `platY = 170` 在模型下方即此约定)。
- 深度:`z = -depth * 12`(子孙在前,靠近相机 → `depthScale` 变大 → 前面板视觉略放大,3 层约 +6%,可接受;这是立体感的来源,不是缩放误差)。背景面板 z=0,块/行 z=-12,按钮/文本 z=-24。
- 颜色:`s.c` 直接用 CSS 的 `rgba(...)` 字符串(引擎 `fillStyle = s.c` 原样使用,rgba 半透明在 canvas 上自然叠加)。

### 14.3 模块与通路(design §6 的落地)
- `item/PseudoThreeD/dom3d/dom3d.js`(自-guard,ES5,无依赖,命名空间 `lt_code.PseudoThreeD.Dom3D`):
  - `rect(id, x, y, w, h, z, color, text, meta)` 记录(§3 的 node3d 记录,布局由代码按 CSS 规则算,不用 getBoundingClientRect —— 页面无 DOM UI);
  - `build()` → 一个 `Tobject` + 每 rect 一个 4 点 `Tsurface`(`s.c` = 颜色),边框用 `Tline`(可关);注册表增删键控制显隐(README 已有手法);
  - `labels()` 在 `E.render()` 之后画(方案 A,`renderer.js` 追加 `fillTextAt(x,y,z,text,color,size,align)`,纯叠加);
  - `pick(mx,my)` 按 z 从前往后(前 = -z 大),4 点投屏 + 点在凸 quad 内判定(0.5 px 容差,复用批次 C `insideConvex` 思路,dom3d 自带 ~15 行);
  - `state` 由页面持有(当前目录、选中行、hover 高亮色恢复)。
- 每帧:`layout() → E.render() → Dom3D.labels() → 状态行 fillText`;鼠标 `mousemove` → `pick`(不进每帧预算)。
- 页面控件全部画在 canvas:按钮(后退/新建目录/上传文件/删除目录)+ 目录树 + 文件行(下载/删除)+ 底部状态行(当前目录、hover 命中 `id`、面数、每帧 ms)。

### 14.4 验证(3 轮;截图用量遵守 §15)
- **第 1 轮(Node 桩)**:`quad 数 = rect 数`;投屏 bbox 与设计像素 rect 误差 < 1 px(含中心映射与 k=2/3);z 序与 painter 顺序一致;`s.c` 逐面记录与颜色表一致;`pick` 对 20 个已知 rect 中心(投屏点)全命中且无越界命中。
- **第 2 轮(Node 布局数学)**:menu 360、list 高 630、main 840、表头行 4 列各 210、按钮 100x30、行高 50、`eachFileBottomBottom` 宽 69(210 的 33%)、树嵌套 `margin-left 20`、`.icon` 贴 `bottom:30`、footer 30 贴底;mock 目录进入/后退/新建/上传/删除后行数据与状态行文本正确;hover 高亮后恢复原色。
- **第 3 轮(浏览器,静态服务器 8844)**:断言 `document.body` 只有 1 个元素且是 canvas(无 DOM UI);`getImageData` 像素统计:menu 区均色接近 `rgba(70,129,255,0.3)` 叠加结果、main 区白底、按钮区红/蓝可区分;`pick` 命中 20 个按钮/行/树节点;点击「后退」后状态行文本变化(读 canvas 像素 + 页内 `Dom3D.state`);每帧 ≤ 16.7 ms;console 0 条;**最多 1 张局部小截图**(`maxWidth ≤ 400`)作视觉确认。

## 15. 截图用量规则(用户指令 2026-11-28-13-28-00,长期适用)
- 允许使用截图工具,但**尽量少用且只用局部截图**:优先 `getImageData` 像素数值统计与 `dsh_browser_a11y`/`dsh_browser_state` 文本快照;需要视觉确认时最多 1 张,`maxWidth ≤ 400`(或裁剪到小区域),避免隧道崩溃。
- 适用于所有浏览器验证轮;每轮的截图数量与用途写入 `record_i.md`。
- 已写入 todo.md 第 80 行(长期规则)。
