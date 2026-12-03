# 测试轮 3 — 浏览器:本地文件选择(FileReader)与卸载

- 时间:2026-11-26-21-35-00
- 场景:同一 run 内起服务器(127.0.0.1:8774),用 `dsh_browser_upload` 把工作区内文件塞进 `#modelFile`(`pyramid.obj`、`Fox.glb`),采样状态行/面数/帧率;再点『卸载模型』。
- 期望:文件选择路径在 file:// 与 http:// 均可用(浏览器原生 `input[type=file]` + `FileReader`,不受 fetch 限制),obj 走 parseObj、glb 走 parseGlb;卸载后注册表回到 1。
- 实际:pyramid.obj(337 B)→ `顶点5 三角6 已渲染面6 scale=2.5`,surfaces 6,61 fps;Fox.glb(162852 B)→ `1728/576/576`,61 fps;卸载后 `模型:无`、surfaces 0、objects 1、61 fps;console 0。
- 结果:PASS
- 说明:浏览器工具只能开 http(s),无法直接开 `file://` 验证;本修复的关键是**不再使用 fetch/XHR**(被 file 协议禁止),改用 `<script>` 注入(脚本标签在 file:// 下不受 CORS 限制)与原生文件选择 —— 两条路径在浏览器与 file:// 下语义一致。
