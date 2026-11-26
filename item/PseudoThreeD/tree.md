# tree — item/PseudoThreeD(non-.gitignore files)

生成时间:2026-11-26-17-45-30(本次重建:移除 demo.html,新增 records/tests 本批次与 need_user.md)

```
item/PseudoThreeD/
|-- core.js            引擎时 core(namespace,constants,init,clear,registries)
|-- math.js            vector3/vector2/Euler/Quaternion
|-- objects.js         Tobject/Tline/Tsurface/cubeTobject
|-- renderer.js        transform chain,projection,painter draw,camera
|-- harness.js         Node verification harness(stub lt_code)
|-- README.md
|-- progress.md
|-- tree.md
|-- todo.md
|-- need_user.md       Q1:页面启动守卫循环依赖(待用户确认)
|-- records/
|   |-- 2026-10-19-17-23-26.md
|   +-- 2026-11-26-17-38-26.md
+-- tests/
    |-- opinion.md     cumulative(append-only)
    |-- 2026-10-19-17-23-26_cc/
    |   |-- record_1.md
    |   |-- record_2.md
    |   |-- record_3.md
    |   +-- opinion.md
    +-- 2026-11-26-17-38-26_cc/
        |-- record_1.md
        |-- record_2.md
        |-- record_3.md
        +-- opinion.md
```

外时时 referenced(read-only,not part 时 module):../../lt_code.js,../pseudoThreeD.js(reference),testPage/PseudoThreeD.html(reference usage)。

外时时 moved out(2026-11-26-17-38-26):原 `item\PseudoThreeD\demo.html` → `testPage\PseudoThreeD_AI.html`(不在本文件夹,引用路径已改为 `../lt_code.js` + `../item/PseudoThreeD/*.js`)。
