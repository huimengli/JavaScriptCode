# 测试轮 2 — Node:GLB 解析(真实 Fox.glb)+ 大 obj + 拒绝用例

- 时间:2026-11-26-20-44-10
- 场景:同上 stub;`Loader.parseGlb` 读工作区 `models/Fox.glb` 与 `samples/cube.glb`;`parseObj` 读 `beast.obj`(3.3 MB);magic 拒绝用例。
- 期望:Fox.glb(26 节点/1 mesh/1 material)解析出顶点与三角面;cube.glb 8 顶点 12 三角、材质 #3399e6(基色因子 [0.2,0.6,0.9] → 51,153,230);beast.obj 32311 顶点 / 32364 面 → 64618 三角;非 GLB 数据抛明确错误。
- 实际:Fox `{vertices:1728, faces:576, triangles:576}` name `b_Head_05`,faceColors 全 null(该文件材质用贴图,无 baseColorFactor → 走默认 #999),解析 9 ms;cube.glb `{8,12,12}` 颜色集合 `['#3399e6']`;beast `{32311,32364,64618}` 解析 281 ms;拒绝:`obj当glb` → `magic不匹配(期望'glTF',读到'# cu')`,12字节乱数据 → `magic不匹配(读到'')`。
- 结果:PASS
- 本批修复:子代产物(已停用)的 chunk 类型常量按 LE 整数写反(0x4A4B4942 = ascii 'BIKJ'),真实 GLB(Fox)解析抛 `未知chunk type`;改为 **4 字节 ASCII 判定**(「JSON」「BIN」,剥尾部空格/NUL)后 Fox/cube.glb 均解析成功,`make_cube_glb.js` 同步改写并重新生成 cube.glb(1004 字节)。
