# 测试轮 1 — Node:GLB UV 与内嵌贴图解析

- 时间:2026-11-27-11-52-00
- 场景:stub `lt_code` + `vm.runInThisContext` 加载引擎 4 文件 + Loader;`parseGlb(Fox.glb)` / `parseGlb(cube.glb)` / `parseObj(cow.obj)`;检查新增 `uvs`(与 points 平行)、`faceTex`(面 → 纹理序号)、`textures`(bytes/mime/name)、PNG 签名与 IEND、`toTobject` 的 `faceIndex` 对齐。
- 期望:Fox 每个顶点一组 UV(1728 组)、576 面都指向纹理 0、贴图字节是合法 PNG;cube.glb(只有 baseColorFactor)保持 `faceColors` 蓝、无贴图;obj 模型不含 uvs/faceTex/textures;`faceIndex` 与面顺序一致。
- 实际:Fox `{vertices:1728, faces:576, textures:1}`,`uvs:1728`(uvs[0] `{x:0.5287,y:0.6786}`),`faceTex` 去重 `[0]`,贴图 `tex0` mime `image/png` 26764 B,签名 `[137,80,78,71,13,10,26,10]` 合法且尾部含 IEND;cube.glb `faceTex [-1]`、`textures 0`、`faceColors` 全 `#3399e6`、uvs 8;cow.obj keys 无 uvs/faceTex/textures,stats `{2903,5804,5804}`;`faceIndex` 长度 576、恒等映射 true。
- 结果:PASS
- 关键修正:第一版读 `baseColorTexture.texture` → `faceTex` 全 -1、`textures:0`;glTF 的 TextureInfo 字段是 **`index`**(Fox 是 `{"index":0}`),改为 `index`(兼容 `texture`)后命中。
