# 测试轮 2 — 浏览器:Fox.glb 贴图逐面着色

- 时间:2026-11-27-11-54-00
- 场景:服务器(127.0.0.1:8791),`#fpsOn` 开、`#texOn` 默认开;选 `Fox.glb`;采样面色去重、画布像素直方图、`texCache` 键数与尺寸;`#texOn` 关/开各一次;`canvas.toDataURL` 导出到工作区 `verify/2026-11-27-11-43-17/fox_textured.png`。
- 期望:576 面用 3 个 UV 像素平均色(32 种左右毛色),主色为毛皮橙(非 `#999`);关闭贴图回到 `#999`,再开用缓存不重复解码;console 0。
- 实际:着色后 `colorCount 32`,`baseColor` 前 8 `["#fffaf2","#d6b794","#aa8d6b","#f3d4af","#ba9264","#e7e2db","#fcf0e1","#eab77d"]`,画布主色 `rgb(219,135,41)` 3343 像素(参考线 376),`cacheKeys 1`、`cacheShape [1024,1024]`,fps 58;`#texOn` 关 → `colorCount 1`(`#999`)主色 `rgb(153,153,153)` 5745;再开 → 32 色重现(缓存),fps 61;导出图 25591 B(肉眼可见橙色身体+白色尾尖+深色腿);console 0。
- 结果:PASS
- 备注:`decodeAll` 回调内先 `paintFaces()` 再算状态行(初版顺序导致状态行「已着色面0」),已修正。
