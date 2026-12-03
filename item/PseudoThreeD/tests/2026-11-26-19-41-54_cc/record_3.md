# 测试轮 3 — Node:toTobject 入引擎 + 浏览器实测(模型加载与帧率)

- 时间:2026-11-26-20-48-30
- 场景:Node:stub 引擎里 `Loader.toTobject` 三个模型 + `maxTriangles` + `markers` + `scale` + `yFlip` 检查;浏览器:服务器(127.0.0.1:8769/8770)打开页面,用 UI 选择模型/预算,采样 `fps`、`modelObj.surface.length`、`Object.keys(E.objects)`、画布像素与颜色,console 计数。
- 期望:面数以父UUID形式注册(`PTD.surface` 不增长)、`PTD.objects` 每模型 +1、包围盒中心 ≈ 原点、yFlip 生效、`maxTriangles` 精确、卸载后注册表回到 1;默认页 fps ≥ 25。
- 实际:Node:cow `{points:2903, surfaces:5804, bboxCenter [0,0,0], registrySurface 0, registryObjects 1}`;fox `{1728,576}`;beast `{32311,64618, bboxSize [274,252,117]}`;`maxTriangles:2000` → 恰好 2000 面;`scale:2` → bbox 21x13x7;`yFlip`:cube.obj y +60 → -60;`render()` fill 操作 > 0。浏览器:默认(cube)60 fps;Fox.glb 576 面 60 fps;cow 预算 2000 → 58 fps;beast 预算 2000 → 60 fps;卸载后 objects 回到 1、60 fps;console 0。
- 已知代价(如实记录):全量细节时帧率随面数下降 — cow 全 5804 面 **18 fps**、beast 预算 20000 → **12 fps**、beast 全 64618 面约 2 fps;打开引擎背面剔除反而更慢(cow 全量 18 → 9 fps),因剔除判定开销大于省下的 fill。页面用「面数预算 + markers 关闭」保住 fps ≥ 25;要全细节高帧率需改引擎渲染管线(下一批)。
- 结果:PASS(默认页与预算模式满足 fps ≥ 25;全量细节的掉帧为 Canvas2D painter 的固有代价,已量化)
- 产物:`item/PseudoThreeD/verify/2026-11-26-19-41-54/page_final.png`、`page_fox.png`(全部写入工作区内)。
