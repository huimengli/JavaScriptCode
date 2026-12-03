# 测试轮 3 — 浏览器:UI 交互、obj/cube 着色、方向性、恢复

- 时间:2026-11-27-14-00-00
- 场景:服务器(127.0.0.1:8802 与 8804);`#lightMode=light`,`#rotMode=off` + `rotX=20` 固定姿态;数值框改 x/y/z;行内 checkbox 关光源;行内 删除 按钮;`#clearLights`/`#resetLight`;cow.obj(预算2000)与 cube(卸载模型后);切回 classic;强局部高亮测试(点光 (-150,0,-60) 强度2 半径80,再移到 +150);统计画布左右半区平均亮度与 `#ff8800` 标记像素。
- 期望:位置改动即时改变着色(左右半区亮度随之变化);关光源/删除行后着色与标记消失;`resetLight` 恢复默认;obj 模型(无 UV,基色 `#999`)与 cube 也能被逐面着色;切回 classic 后恢复 tint 亮度 443;标记像素数在开/关标记之间差值 > 0;console 0;引擎 4 文件 diff 空。
- 实际:`#ff8800` 标记像素 开=44 → 关=0(差值 44 = 标记点);无点光基线左右半区 340/283 → 点光在左 (-150,0,-60) 426/340(左更亮)→ 移到右 403/373(右更亮、左回落);加宽位光 x=-300 → 341/275 基线下左半区变化;行内关光源 → 启用0,标记 0 像素,亮度回落;删除行 → `点光0(启用0)`;cow.obj(2000 面)light 模式 `uniq 4126 brightness 487 fps 60`;cube 单独 `uniq 432 brightness 373`;切回 classic `brightness 443`(与默认一致) 且状态行 `光源:关`(`L.enabled=false`);`resetLight` → `点光0`、`环境0.35 方向0.65`、双面开;Fox 细分4 + 2 光源 `fps 19`(vs 无光 26);console 0;`git diff --stat` 对引擎 4 文件为空(仅既有的 `M lt_code.js` 本地改动 2 行,未卷入)。
- 结果:PASS
- 产物:`fox_light_left.png` 27080 B / `fox_light_right.png` 27064 B / `fox_light_amb_dir.png` 27087 B / `fox_close_light_off.png` / `fox_close_light_left.png` / `fox_close_light_right.png`(光源标记点可见于左右两侧)。
