# 测试轮 4(追加)— 改写为 class 后复验

- 时间:2026-11-27-14-08-00
- 场景:`light.js` 按用户要求改为 `lt_code.PseudoThreeD.Light = class`(工具函数变类方法,状态变实例字段);页面改 `L = new E.Light()`。Node 复跑轮 1 全部数学(stub 引擎 + Loader + light.js);浏览器复跑:classic 默认、Fox(细分3)light 模式、加点光、标记开/关像素差、点光移到 (-150,0,-60) 左右半区亮度、删除行、`#resetLight`、cow.obj(预算2000)、切回 classic。
- 期望:class 写法与引擎 `Tline/Tsurface/Tobject` 一致;实例化后 API 行为不变;两个实例互不干扰;着色/标记/fps/console 与改写前一致趋势。
- 实际:Node:`typeof PTD.Light === "function"`(类构造器),`new PTD.Light()` 为对象;parseColor 5 例全对;环境 0.35 单独 `[0.35,0.35,0.35]`;方向光正向 `[1,1,1]`,反向 twoSided → `[1,1,1]`、关 twoSided → `[0,0,0]`;衰减(环境 1.0 + 点光)d=100 → `1.5`(1+0.5)、d=200 → `1.2`(1+0.2)、d=50 → `1.6`(1.8 夹取);cube 12 面 → 3 色;退化三角法线 0 → `rgb(54,54,54)`;法线 flat `{0,0,1}` → rotX90 `{0,-1,0}` → rotY90 `{1,0,0}`;markers 画 1 弧(启用1/总2);`applyScene` 12;`enabled=false` → 0;2304 面×3 光每帧 6.07ms;`remove(2)` → 剩 2,`clear()` → 0;第二实例独立(点光 0,状态行独立)。浏览器:classic 默认 `brightness 443`(与改写前一致);Fox light 基线 314 → 加点光 380(uniq 3548);标记像素 开 95 → 关 51(差 44 = 标记点);点光 (-150,0,-60) → 左半区 434 / 右半区 364(左更亮);删除行 → `点光0(启用0)` brightness 312;`resetLight` 后状态行 `环境0.35 方向0.65`;cow.obj light `uniq 106 brightness 347 fps 60`;切回 classic `brightness 441 fps 61`;console 0;Fox 细分3 light 模式 fps 33~41(5184 面逐帧着色开销实测)。
- 结果:PASS
- 备注:`L.constructor.name` 在页面探针里返回空串(匿名类赋值给属性,名字推断在部分引擎里不保留),不影响功能;class 写法已符合要求。
