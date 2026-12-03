# verify 2026-11-27-11-43-17

- 产物规则:只写工作区内(浏览器工具 `savePath` 写入虚拟 downloadDir,Node `fs` 看不见;因此用 `canvas.toDataURL` + Node `fs` 写在 `item/PseudoThreeD/verify/…`)。
- 产物:`fox_textured.png`(800×600,25591 B)= Fox.glb 贴图逐面着色后的画布导出(橙身、白尾尖、深色腿;黑色区域是 canvas 透明区,导出图无页面背景)。
- 对应测试:`tests/2026-11-27-11-43-17_cc/`(轮 2 记录此截图)。
