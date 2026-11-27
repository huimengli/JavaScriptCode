# verify 2026-11-27-12-24-30

- 产物规则:只用 `canvas.toDataURL` + Node `fs` 写入工作区(浏览器工具 `savePath` 写入虚拟 downloadDir,Node `fs` 看不见)。
- 产物(800×600 画布导出):`fox_level1.png` 27524 B / `fox_level2.png` 28496 B / `fox_level3.png` 30942 B / `fox_level4.png` 21000 B(轮 2,自转中各档);`fox_L1_pose.png` 22898 B / `fox_L4_pose.png` 28220 B(轮 3,固定姿态 `rotX=20` 的 level1 与 level4 对比)。
- 黑色区域是 canvas 透明区(导出图不含页面 CSS 背景);绿色线是页面参考线 `Tline`。
- 合成对比:`compare_L1_L4.png`(41289 B,浏览器页截图,1733×872):同一姿态下 细分1(左,块状明显)与 细分4(右,腿/耳连续渐变)并排。
- 对应测试:`tests/2026-11-27-12-24-30_cc/`。