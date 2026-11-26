# tree — item/PseudoThreeD(non-.gitignore files)

生成时间:2026-11-26-22-16-30(本次重建:新增 records/2026-11-26-22-04-47.md、tests/2026-11-26-22-04-47_cc/;此前 21-52-00 新增 21-38-11 批次,21-38-00 新增 make_preset_data.js + models/*.data.js)

```
item/PseudoThreeD/
|-- core.js            引擎 core(namespace,constants,init,clear,registries)
|-- math.js            vector3/vector2/Euler/Quaternion
|-- objects.js         Tobject/Tline/Tsurface/cubeTobject
|-- renderer.js        transform chain,projection,painter draw,camera
|-- harness.js         Node verification harness(stub lt_code)
|-- README.md
|-- progress.md
|-- tree.md
|-- todo.md
|-- need_user.md       Q1(已解决,status=done,已归档)
|-- Loader/            模型加载器(只支持 .obj/.glb,产出 Tobject)
|   |-- README.md      Loader API、范围、file:// 兼容说明
|   |-- objLoader.js   .obj 解析 + Loader.* 挂载(120 行)
|   |-- glbLoader.js   GLB 解析 + toTobject + load/loadObjUrl/loadGlbUrl(463 行)
|   |-- models/        模型源文件(页面预置)+ 预置数据
|   |   |-- cow.obj    2903 顶点 / 5804 三角(180177 B)
|   |   |-- cow.obj.data.js      预置注册表(189005 B)
|   |   |-- beast.obj  32311 顶点 / 32364 面 → 64618 三角(3334529 B)
|   |   |-- beast.obj.data.js    预置注册表(3433276 B)
|   |   |-- Fox.glb    GLB v2,26 节点 / 1728 顶点 / 576 三角(162852 B)
|   |   |-- Fox.glb.data.js      预置注册表 base64(217240 B)
|   |   |-- cube.obj.data.js     预置注册表(563 B,源在 samples/)
|   |   +-- cube.glb.data.js     预置注册表 base64(1445 B,源在 samples/)
|   +-- samples/
|       |-- cube.obj   8 顶点 / 6 面 → 12 三角(433 B)
|       |-- pyramid.obj 5 顶点 / 5 面 → 6 三角(337 B)
|       |-- cube.glb   1004 B(材质基色 #3399e6)
|       |-- make_cube_glb.js     生成 cube.glb
|       +-- make_preset_data.js  生成 models/*.data.js(供 file:// 下的 <script> 注入)
|-- records/
|   |-- 2026-10-19-17-23-26.md
|   |-- 2026-11-26-17-38-26.md
|   |-- 2026-11-26-17-54-43.md
|   |-- 2026-11-26-18-58-15.md
|   |-- 2026-11-26-19-41-54.md
|   |-- 2026-11-26-21-22-58.md
|   |-- 2026-11-26-21-38-11.md
|   +-- 2026-11-26-22-04-47.md
+-- tests/
    |-- opinion.md     cumulative(append-only)
    |-- 2026-10-19-17-23-26_cc/
    |-- 2026-11-26-17-38-26_cc/
    |-- 2026-11-26-17-54-43_cc/
    |-- 2026-11-26-18-58-15_cc/
    |-- 2026-11-26-19-41-54_cc/
    |-- 2026-11-26-21-22-58_cc/  file:// 修复 3 轮
    |-- 2026-11-26-21-38-11_cc/  隐藏cube+滚轮缩放+参考线 3 轮
    +-- 2026-11-26-22-04-47_cc/  鼠标/自转作用激活对象 3 轮
+-- verify/
    +-- 2026-11-26-19-41-54/
        |-- README.md  产物规则(只写工作区内)+ 归档说明
        |-- page_final.png(画布导出)
        +-- page_fox.png(画布导出)
```

每个 `tests/时间_cc/` 目录含 record_1.md、record_2.md、record_3.md、opinion.md(为省版面此处只列批次目录)。

外部 referenced(read-only,not part of module):../../lt_code.js,../pseudoThreeD.js(reference),testPage/PseudoThreeD.html(reference usage),testPage/PseudoThreeD_AI.html(本模块 demo 页面,引用 ../lt_code.js + ../item/PseudoThreeD/{core,math,objects,renderer}.js + ../item/PseudoThreeD/Loader/{objLoader,glbLoader}.js + Loader/models/*.data.js)。

外部 moved out(2026-11-26-17-38-26):原 item\PseudoThreeD\demo.html → testPage\PseudoThreeD_AI.html(不在本文件夹;后续需求:17-54-43 cube 居中 + 光照/背景 UI,18-58-15 FPS 开关 + 旋转模式 + 鼠标操作,19-41-54 rAF 性能 + 模型加载 UI,21-22-58 file:// 预置模型改 script 注入)。
