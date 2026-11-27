# 测试轮 3(浏览器)—— 平台 UI 全交互、性能与经典模式兼容  时间:2026-11-27-16:05

场景:同一页面逐项驱动 UI(`#platOn` `#platGrid` `#platSize` `#platY` `#platColor` `#shadowOn` `#shadowDark` `#blockerBudget` `#addLight` 行删除 `#resetLight` `#lightMode` `#modelSel`),用 `performance.now()` 计 10 次 `render()` 的平均耗时,`dsh_browser_console` 看控制台。
期望:UI 全部即时生效(重建平台 / 改遮挡预算 / 改浓度),经典模式行为不变(平台单色、无逐面阴影),console 无报错,引擎 4 文件与 `lt_code.js` 未被卷入。

实际:
- `#platGrid` 8 → `quads 64`(暗 21);24 → 576;48 → 2304(暗 789,像素确认 297)→ 网格越密阴影越细腻(图 `r12_I_grid8.png` / `r12_J_grid48.png`)。
- `#platY` 100 → `platObj.transform.position.y = 100`,暗区中心屏幕 y 374(平台抬高);120 亦生效。`#platSize` 300 → 576 格、暗区盒收窄 [281,519];400 生效。
- `#platColor` `#3366ff` → 基色 `#3366ff`,着色后格色 `rgb(43,62,89)` / `rgb(47,66,89)`(图 `r12_K_blue.png`);还原 `#ffffff`。
- `#platOn` 关 → `E.objects[platObj.UUID]` 消失(注册表删除,平台不画,图 `r12_L_hidden.png`);开 → 注册恢复,阴影照旧(179 暗格)。
- `#blockerBudget` 500 → `tri 288`(576 面抽 288),暗 162;1000/2000 → `tri 576`(全量),暗 179。预算降低 → 开销与暗区基本同步。
- 加第 2 盏点光(250,-120,180) → 暗 67(两光都亮的格增多,完全被遮的格减少),状态行 `点光2(启用2)`;删除该光源行 → 回到暗 179、`点光1(启用1)`(图 `r12_Q_two_lights.png`)。
- `#resetLight` → `L.shadow {on:true, dark:0.65, dirShadow:true, maxFaces:2000, selfSkip:8}` 与 UI 浓度 0.65 一致;平台参数(网格/y/大小/颜色)属平台区,`恢复默认光照` 不重置它们(已知行为,如实记录)。
- 大模型:cow.obj(细分2 = 5804 面)`blocked 212`(方向光开时暗格色 `rgb(53,53,53)`),`tri 1935`(预算2000)/ `484`(预算500);beast.obj(64618 面)`blocked 25~59`(模型太大,采样三角对平台射线命中率低)。
- 单帧耗时(10 次 `render()` 均值):Fox 细分2 无平台无阴影 19.8 ms;+平台 grid24 阴影关 27.2;grid24 阴影开 28.7~30.1;grid8 21.6;Fox 细分1 12.7;cow 预算2000 104.5、预算500 88.8;beast 预算2000 1095.6、预算500 1075.9(瓶颈是 64618 面的逐面 fill,不是阴影)。
- FPS 显示器实测:grid48 + budget2000 + Fox → FPS 1;grid24 + budget2000 → FPS 1~2(与上表 28 ms/帧相符:页面 FPS 表统计 `render()` 调用,tab 在后台时 rAF 被节流,数值偏低)。建议:大模型用 `#texLevel 1` + `#platGrid 24` + `#blockerBudget 500`。
- 经典模式(`#lightMode = classic`):平台单色 `uniq 1`(`#platColor` × 光照色,如蓝平台 → `rgb(51,102,255)`),Fox `uniq 13`(逐面乘光照色,与旧版一致),阴影不参与(走 `lightDirty` 路径),35.4 ms/帧。
- `dsh_browser_console` 在每一轮均为 0 条;`git diff --stat` 对 `core.js/math.js/objects.js/renderer.js` 为空,`lt_code.js` 仅既有的 2 插入/1 删除(从不卷入提交),本次改动仅 `light.js +203/-16`、`PseudoThreeD_AI.html +132`。

备注:浏览器在后台 tab 时 `requestAnimationFrame` 被节流(`dt > 0.25` 置 0),自转与 FPS 表读数停滞 —— 测量需显式调用 `render()` / `stepRotation()`,截图用 `canvas.toDataURL` 落盘。
结果:PASS(UI 全项生效、经典模式兼容、console 0、引擎未改)。