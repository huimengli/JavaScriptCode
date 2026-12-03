# 批次结论 2026-11-27-11-43-17_cc

3 轮(用户未要求 20 轮明确测试 → 验证 3 轮)。

- 轮 1 PASS:Fox `uvs 1728` / `faceTex [0]` / 贴图 26764 B 合法 PNG(签名+IEND);cube.glb 无贴图且 `#3399e6` 保留;obj 模型不含 UV;`faceIndex` 恒等对齐。关键修正:TextureInfo 字段是 `index`(不是 `texture`)。
- 轮 2 PASS:Fox 576 面逐面 3-UV 平均 → 32 种毛色,画布主色 `rgb(219,135,41)`;关闭回 `#999`、再开用缓存(1024×1024 解码一次);导出图肉眼可见橙色狐狸;console 0。
- 轮 3 PASS:优先级 贴图 > baseColorFactor > 模型色 > 默认 全部命中(cow 红、cube.glb 保蓝、Fox 保贴图、Fox 关贴图变红);fps 56~61;引擎 4 文件 diff 空;页面 `fetch(` 0(解码走 Blob/createImageBitmap,file:// 无网络)。
- 引擎 4 文件与 lt_code.js 未改动(Loader 新增 39 行解析 + `faceIndex`;页面新增 UI 与采样);产物全在工作区内。
- 局限如实记录:逐面 3 像素平均是**近似着色**(块状),不是纹理映射(引擎是 Canvas2D painter,无 UV 插值);glTF UV 原点按左上采样,肉眼导出图验证方向正确。
