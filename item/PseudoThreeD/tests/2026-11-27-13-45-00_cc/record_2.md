# 测试轮 2 — 浏览器:光源模式着色、点光源标记、帧率

- 时间:2026-11-27-13-56-00
- 场景:服务器(127.0.0.1:8801),`#fpsOn` 开;`#lightMode` 默认 classic;切到 light;Fox.glb(细分2);`#addLight` 添加点光源(0,0,-100 橙色);改位置;`#twoSided` 关;再加 2 个光源;统计画布颜色数/平均亮度/状态行/像素标记,并导出 `verify/2026-11-27-13-45-00/fox_light_ambient_dir.png`、`fox_light_point.png`、`fox_light_far.png`。
- 期望:classic 模式行为不变(亮度与旧版一致);light 模式逐面受光(亮度随光源位置变化);标记画在光源投影处;`twoSided` 关闭时背面变暗;console 0;fps 60(2304 面 + 1~3 光源)。
- 实际:classic 默认 `brightness 443`(cube);light 无点光 `342`(逐面 Lambert);Fox light 模式 `fps 60 brightness 335 uniq 2445`;加点光(0,0,-100) → `brightness 412` 状态行 `点光1(启用1)`,中心 10×10 区域橙色标记像素 92;光移到 x=-600(设置第一个数值框) → 亮度 351;`twoSided` 关 → 亮度 202(背面 779 像素变暗 `rgb(77,47,14)`);再加 2 光源 → `brightness 409 fps 60`;导出 3 图(32994/32296/31099 B);console 0。
- 结果:PASS
- 备注:标记的精确证据在轮 3(整幅画布统计 `#ff8800` 像素:开标记 44 → 关标记 0,差值即标记点;橙色毛皮像素会干扰局部窗口统计,故用整幅精确色统计)。
