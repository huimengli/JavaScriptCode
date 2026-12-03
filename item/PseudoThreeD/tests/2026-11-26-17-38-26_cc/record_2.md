# 测试轮 2 — 相对路径解析

- 时间:2026-11-26-17-41-55
- 场景:以 `testPage\` 为基准解析页面中全部 `<script src>`,检查目标文件在磁盘上存在。
- 期望:`../lt_code.js`、`../item/PseudoThreeD/{core,math,objects,renderer}.js` 全部命中;无残留 `../../`。
- 实际:`../lt_code.js` → 529822B OK;`core.js` 6905B、`math.js` 17509B、`objects.js` 14039B、`renderer.js` 10187B 全部 OK;残留 `../../` = false;meta charset/title 保持。
- 结果:PASS
- 备注:若沿用原相对路径,`core.js` 等会在 testPage\ 下 404,故必须重写。
