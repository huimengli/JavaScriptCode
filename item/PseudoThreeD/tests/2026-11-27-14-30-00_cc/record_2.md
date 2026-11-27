# 测试轮 2(浏览器,本地 http 服务 127.0.0.1:8832~8842)—— 阴影在页面上真实可见并随光源/模型变化  时间:2026-11-27-15:40

场景:打开 `testPage/PseudoThreeD_AI.html`,`#lightMode = light`、`#rotMode = off`(固定姿态)、载入 Fox.glb(细分2 = 2304 面,proxy = 未细分 576 面),用 `#addLight` + 行内输入事件添加点光源(白色、强度 1.5、半径 600、y = -300 在模型上方),`#dirOn` 关;用 `canvas.getContext("2d").getImageData` 逐格取样平台格中心的屏幕色,并统计 `platObj.surface` 的色直方图。
期望:平台在点光下出现暗区(被模型遮光的格 = `rgb(31,31,31)` = 255 × 0.35 × (1-0.65)),暗区在模型背光侧,移动光源/旋转/缩放/移动模型时暗区跟着变;关 `#shadowOn` 平台全亮;卸载模型后暗区消失且不留陈旧色。

实际:
- 顶部点光(0,-300,0):`darkQuads 90`,`darkPixelConfirmed 14`(画面像素真暗),暗区中心屏幕 (402,413) 在模型正下方,`stats {faces:2880, blocked:90, tri:576, on:true, dark:0.65}`,色直方图 `rgb(255,255,255)x476 rgb(31,31,31)x90`(图 `r12_C_top_light.png` 可见橙色平台上的一条暗带)。
- 光源移到 x = -150:`darkQuads 204`,中心 (400,391);移到 x = +150:`179`,中心 (401,434) → 暗区随光源移动(图 `r12_D_left.png` / `r12_E_right.png`)。
- `#shadowOn` 关:`darkQuads 0`、576 格全亮、`stats.on false`、`blockers 0`(图 `r12_F_off.png`);再开 → 179 恢复。
- `#shadowDark` 0.9 → 179 格 `rgb(9,9,9)`(图 `r12_H_dark90.png`),浓度滑杆生效。
- 卸载模型:暗区 0、`blockers 0`、`shadowProxy null`,平台颜色刷新为全亮(无陈旧暗格,图 `r15_B_unload.png`);重新载入 → 90 格恢复。
- 模型缩放 ×2:proxy `scale.x` 同步为 2,暗区 90 → 287 格(像素确认 144),包围盒变大(图 `r16_D_scale2.png`);还原 ×1 → 90。
- 模型位置 x = +120:暗区中心 (399,377)、盒 [293,507,368,388];x = -120:中心 (402,450)、盒 [176,624,439,459] → 暗区随模型位置移动(图 `r16_F_model_right.png` / `r16_G_model_left.png`)。
- `#rotMode = xy` 逐步自转:模型欧拉 (90,45) 时 proxy 欧拉 (90,45) 逐位同步,暗区 90 → 270 格(像素确认 252);(270,135) 时 proxy (270,135),暗区 276(图 `r17_A_rot0.png` / `r17_B_rot45.png` / `r17_C_rot135.png`,白色平台上的大暗块清晰可见)。
- 平台格中心屏幕位置用解析式计算(`(-half+(i+0.5)*step, platY, -half+(j+0.5)*step)` → `P.viewOf` + `P.depthScale` → `400+v.x*k, 300+v.y*k`),不用 `E.applyMap`(Tsurface 无 `transform`,`applyMap` 会抛 `reading 'scale'`)。

备注:`syncGlobalLight()` 会由任何 UI 输入事件把环境/方向/浓度/预算从 UI 重写入 `L` —— 注入的光源若绕过 UI 会被后续 `dirty()` 抹掉;全部改走 `#addLight` + 行输入事件后 `L.points` 与状态行一致(此前 `blocked 0` 假阴性的根因)。
结果:PASS(阴影可见、位置/大小/随光源与模型变换一致,开关与浓度生效)。