# 测试轮 1 — Node:OBJ 解析(真实模型 + 样例 + 负索引)

- 时间:2026-11-26-20-42-30
- 场景:stub `lt_code` + canvas 记录 ctx,`vm.runInThisContext` 加载 core/math/objects/renderer + Loader 两文件,`PTD.init(800,600)`,直接调用 `Loader.parseObj` 读工作区内模型。
- 期望:cow.obj 2903 顶点 / 5804 面(全三角);pyramid.obj 5 顶点 / 5 面 → 6 三角(四边形扇形拆分);cube.obj 8/6/12;负索引 `f -4 -3 -2 -1` 解析到那 4 个顶点。
- 实际:cow `{vertices:2903, faces:5804, triangles:5804}`;pyramid `{5,5,6}` 面序列 `[[0,2,1],[0,3,2],[0,1,4],[0,4,3],[1,2,3],[1,3,4]]`;cube.obj `{8,6,12}`;负索引 `{4,1,2}` 面 `[[0,1,2],[0,2,3]]`。
- 结果:PASS
- 备注:vn/vt/usemtl 被读取但不参与渲染(引擎无贴图/平滑组能力),已在 Loader README 声明。
