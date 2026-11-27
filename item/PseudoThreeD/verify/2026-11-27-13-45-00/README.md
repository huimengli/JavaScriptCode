# verify 2026-11-27-13-45-00

- 产物规则:只用 `canvas.toDataURL` + Node `fs` 写入工作区(浏览器工具 `savePath` 写入虚拟 downloadDir,Node `fs` 看不见)。
- 产物(800×600 画布导出):`fox_light_ambient_dir.png` 27087 / `fox_light_point.png` 32296 / `fox_light_far.png` 31099(轮 2);`fox_light_left.png` 27080 / `fox_light_right.png` 27064(轮 3 宽位点光左右对照,可见光源标记点在画面左右);`fox_close_light_off.png` / `fox_close_light_left.png` / `fox_close_light_right.png`(强局部高亮:基线左右半区 340/283 → 左光 426/340 → 右光 403/373)。
- 黑色区域是 canvas 透明区(导出图不含页面 CSS 背景);绿色线是页面参考线 `Tline`;橙色小点 = `Light.markers` 画的光源位置标记。
- 对应测试:`tests/2026-11-27-13-45-00_cc/`。
