# verify 2026-11-27-14-30-00 —— 白色平台接受点光源阴影(22 张导出图)

全部由页面 `testPage/PseudoThreeD_AI.html` 的 `canvas.toDataURL("image/png")` 导出(工作区内,无工作区外文件),配合逐格像素取样 `getImageData` 与 `platObj.surface` 色直方图。

- `r12_A_classic.png` —— 经典模式:平台整块白色 `rgb(255,255,255)`(单色,无阴影)。
- `r12_C_top_light.png` —— 顶部白/橙点光(0,-300,0,强度1.5,半径600):24×24 平台暗区 **90 格**(`rgb(31,31,31)`),暗区中心屏幕 (402,413) 在 Fox 正下方;画布像素确认 14 格真暗。
- `r12_D_left.png` / `r12_E_right.png` —— 光源移到 x = -150 / +150:暗区 **204 / 179 格**,中心 (400,391) / (401,434)(阴影随光源移动)。
- `r12_F_off.png` —— `#shadowOn` 关:暗区 **0**,576 格全亮(`stats.on false`,`blockers 0`)。
- `r12_H_dark90.png` —— `#shadowDark` 0.9:179 格 `rgb(9,9,9)`(浓度滑杆)。
- `r12_I_grid8.png` / `r12_J_grid48.png` —— 网格 8 / 48:64 格(暗 21)/ 2304 格(暗 789,像素确认 297);网格越密阴影越细腻。
- `r12_K_blue.png` —— `#platColor #3366ff`:平台基色改蓝,着色后 `rgb(43,62,89)` 等(平台颜色生效)。
- `r12_L_hidden.png` —— `#platOn` 关:平台整块消失(注册表删键),模型与光源照旧。
- `r12_Q_two_lights.png` —— 两盏点光(顶部 + 右下):完全被遮的格降到 **67**(两光都亮的格增多);删除第 2 行后回到 179。
- `r12b_S1_cow_budget2000.png` / `r12b_S2_cow_budget500.png` —— cow.obj(5804 面):`blocked 212`/`tri 1935` 与 `blocked 108`/`tri 484`(预算 500 → 抽 484 三角)。
- `r12b_T1_beast_budget500.png` / `r12b_T2_beast_budget2000.png` —— beast.obj(64618 面):`blocked 25`/`498` 与 `blocked 59`/`1959`(模型太大,采样三角对平台射线命中率低;每帧 1075~1095 ms 为逐面 fill 瓶颈)。
- `r15_B_unload.png` —— 卸载模型:暗区 **0**、`blockers 0`、`shadowProxy null`,平台颜色刷新为全亮(无陈旧暗格)。
- `r16_D_scale2.png` —— 模型缩放 ×2(proxy `scale.x` 同步为 2):暗区 90 → **287** 格(像素确认 144),暗区包围盒变大。
- `r16_F_model_right.png` / `r16_G_model_left.png` —— 模型位置 x = +120 / -120:暗区中心 (399,377) / (402,450),盒 [293,507,368,388] / [176,624,439,459](阴影随模型位置移动)。
- `r17_A_rot0.png` / `r17_B_rot45.png` / `r17_C_rot135.png` —— `#rotMode = xy` 自转:模型欧拉 (90,45)/(270,135) 时 proxy 欧拉逐位相同(90,45)/(270,135),暗区 90 → **270** → **276** 格(像素确认 252/238),白色平台上的大暗块清晰可见。

建议:大模型用 `#texLevel 1` + `#platGrid 24` + `#blockerBudget 500`(实测 Fox 细分2 + grid24 + 阴影 = 28.7~30.1 ms/帧,beast 全量逐面 fill ≈ 1 s/帧)。