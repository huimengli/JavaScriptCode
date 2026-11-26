# 批次结论 2026-11-26-21-22-58_cc

3 轮(用户未要求 20 轮明确测试 → 验证 3 轮)。

- 轮 1 PASS:5 个预置模型经 `<script>` 注入全部加载,数值与源文件一致(beast 全量 fps 1、预算 2000 → 60 fps 符合已知规律),console 0。
- 轮 2 PASS:5 个 data.js 与源文件逐字节一致、解析统计等价;页面已无 fetch 调用(0 次)。
- 轮 3 PASS:本地文件选择(pyramid.obj/Fox.glb)+ 卸载均正常,61 fps,console 0。
- 根因与修复:预置模型原用 `fetch("../item/PseudoThreeD/Loader/models/...")`,在 `file://` 协议下被浏览器禁止(`TypeError: Failed to fetch`)→ 改用生成脚本 `make_preset_data.js` 产出 `models/<name>.data.js` 注册表 + 页面 `<script>` 注入(协议无关),本地文件走 `FileReader`;产物全部写入工作区内。
- 引擎 4 文件与 lt_code.js 未改动。
