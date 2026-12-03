# 批次结论 2026-11-26-19-41-54_cc

3 轮(用户未要求 20 轮明确测试 → 验证 3 轮)。

- 轮 1 PASS:cow/pyramid/cube.obj 与负索引解析数值全部命中预期。
- 轮 2 PASS:Fox.glb(1728 顶点/576 三角)、cube.glb(8/12,#3399e6)、beast.obj(32311/32364→64618,281 ms)、magic 拒绝;并修复 GLB chunk 类型判定(改用 4 字节 ASCII)。
- 轮 3 PASS:toTobject 注册形式/包围盒/yFlip/maxTriangles 精确;浏览器默认 60 fps、Fox 60 fps、cow 预算2000 58 fps、beast 预算2000 60 fps、卸载复原;console 0。
- fps ≥ 25:默认页与预算模式满足(60/58/60);全量细节掉帧已量化(cow 全量 18 fps、beast 20000 预算 12 fps、beast 全量约 2 fps),且实测引擎背面剔除在本引擎判定开销下反而降帧(cow 18→9),不作为默认优化。
- 范围:新增 `item/PseudoThreeD/Loader/`(objLoader.js 120 行 / glbLoader.js 463 行 / README / samples / models)与页面模型 UI;引擎 4 文件与 lt_code.js 未改动。所有产物写入工作区内。
- 子智能体:本批曾派子代写 Loader(6e3d276d),被用户叫停;其产物由本 Agent 接管校验并修复(chunk 类型、maxTriangles、markers),规则已写入 todo:不允许使用子智能体。
