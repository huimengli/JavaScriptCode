# Loader — 模型加载器(.obj / .glb)

- 时间:2026-11-26-19-41-54(需求:项目原本不支持模型加载,新增 Loader 支持 obj 与 glb)
- 命名空间:`lt_code.PseudoThreeD.Loader`;ES5 风格,无第三方依赖,无箭头函数。
- 加载顺序:`core.js -> math.js -> objects.js -> renderer.js -> Loader/objLoader.js -> Loader/glbLoader.js`
- 引擎 4 文件未改动:Loader 只产出引擎已有的 `Tobject`(points + surface),`render()` 与 `sceneTargets()` 直接可用。

## API

| 函数 | 说明 |
| --- | --- |
| `Loader.parseObj(text, opts)` | 解析 .obj 文本 → `{name, points:[{x,y,z}], faces:[[i0,i1,i2]], faceColors, stats:{vertices,faces,triangles}}`;支持 `v`、`f`(1基/负索引、`a/b/c`、`a//c`)、多边形扇形三角化、注释、CRLF;`vn/vt/g/s/usemtl` 结构读取但不渲染 |
| `Loader.parseGlb(bytes, opts)` | 解析 GLB(12字节头 + JSON chunk + BIN chunk),节点层级深度优先累计 TRS/矩阵烘焙进顶点,POSITION + indices(Uint8/16/32),非索引 primitive 允许,材质 `baseColorFactor` → `#rrggbb` |
| `Loader.toTobject(model, opts)` | 生成 `Tobject`(面色进 `tobj.surface`,以父UUID形式注册,不独立注册避免重复画);opts:`{yFlip:默认true, scale:1, center:true, color:null, maxTriangles:0=全部, markers:默认true}` |
| `Loader.load(url, opts)` / `loadObjUrl` / `loadGlbUrl` | fetch → 解析 → Tobject,按扩展名分派(大小写不敏感) |

## 关键设计

- **y 轴**:OBJ/GLB 是 Y-up,引擎画布 y 向下 → `yFlip` 默认取负 y,使模型 upright。
- **注册方式**:`new Tsurface(tobj.UUID, color, pA, pB, pC)`(父UUID形式)→ 不进入 `PTD.surface` 独立注册表,`sceneTargets()` 只画一次(实测 `PTD.surface` 增 0、`PTD.objects` 增 1)。
- **maxTriangles**:大模型面数预算(取前 N 个三角),用于保住帧率(实测 cow 全部 5804 面 18 fps,预算 2000 → 58 fps)。
- **markers:false**:`Tobject.points` 留空 → 跳过逐顶点 `arc+fill` 标记(2903 顶点/帧 → 0),大模型必用。
- **GLB chunk 类型判定用 4 字节 ASCII**(「JSON」「BIN」,尾部空格/NUL 都剥掉):规范里的 LE 整数很容易写反(实测 Fox.glb 是 `0x4e4f534a`/`0x4e4942`),字符串比较最稳。

## file:// 协议下的预置模型(2026-11-26-21-22-58)

- `fetch`/`XHR` 在 `file://` 协议下被浏览器禁止(`TypeError: Failed to fetch`),故页面预置模型**不能用 fetch**;`<script src>` 标签在 file:// 下不受此限制。
- 因此预置模型由 `samples/make_preset_data.js` 生成 `models/<name>.data.js`:`window.__PTD_PRESET[name] = {encoding:'text'|'b64', data:<string>}`(文本 JSON.stringify 转义,GLB base64);页面 `loadPreset()` 注入脚本后读注册表(`b64` → `atob` → `Uint8Array` → `parseGlb`)。
- 现有产物(工作区内):`cow.obj.data.js` 189005 B、`beast.obj.data.js` 3433276 B、`Fox.glb.data.js` 217240 B、`cube.obj.data.js` 563 B、`cube.glb.data.js` 1445 B;源模型改动后重跑 `node item/PseudoThreeD/Loader/samples/make_preset_data.js` 重新生成。
- 本地文件选择(`input[type=file]` + `FileReader`)不受 fetch 限制,file:// 与 http:// 都可用。
## GLB 色彩与贴图(2026-11-27-11-43-17)

- `parseGlb` 现在解析:每个 primitive 的 `TEXCOORD_0` → `model.uvs`(与 `points` 平行,每顶点一组 `{x,y}`,缺失记 null);材质基础色贴图 → `model.faceTex`(面 → 纹理序号,去重)与 `model.textures`(`{name,mime,bytes}`,GLB 内嵌贴图从 `images[].bufferView` 取字节)。
- 注意 glTF 的 `baseColorTexture` 是 TextureInfo,字段是 **`index`**(不是 `texture`);代码 `index` 优先、兼容 `texture`。
- `toTobject` 记录 `tobj.faceIndex`(surface 序号 → `model.faces` 序号),供页面在 `maxTriangles`/非法面跳过时仍能对齐面色。
- 面色优先级(页面实现):**贴图逐面采样 > `baseColorFactor` > 页面『模型颜色』(开关开时只覆盖 `faceColors` 为 null 的面) > 引擎默认 `#999`**。
- 页面解码:`new Blob([bytes])` + `createImageBitmap`(回退 `blob:` URL + `Image`),解码一次缓存整块 `getImageData`;每面取 3 个 UV 的最近像素平均(`x=round(u*w-0.5)`,`y=round(v*h-0.5)`,glTF UV 原点左上),全透明像素跳过。不用 fetch/XHR,file:// 可用。
- 实测:Fox.glb(1024×1024 贴图)576 面 → 32 种毛色,画布主色 `rgb(219,135,41)`;cube.glb(只有 baseColorFactor)保持 `#3399e6` 不被『模型颜色』覆盖。
- **细分(2026-11-27-12-24-30)**:`L.subdivideModel(model, level)` 把每个三角按重心网格细分成 `level²` 个小三角(位置与 UV 线性插值,`faceTex`/`faceColors` 继承;`level=1` 直接返回原模型)。小三角的 UV 跨度小,逐面取色的分辨率从"面数"提高到 `level²` 倍,块状明显减轻(实测 Fox 取色种类 level1→4 = 4→13→40→78)。
- 页面配合:三角**重心** UV 的**双线性**采样(全透明像素权重记 0,全 0 返回 null),`#texLevel` 选择器 1/2/3/4(默认 2),`rebuildModel()` 用原始模型(`lastBase`)按当前档位重新细分。
- 局限:逐面 3 像素平均是**近似着色(块状)**,不是纹理映射(引擎是 Canvas2D painter,无 UV 插值);外部 `uri` 贴图(非内嵌)不解析。
- 代价(实测 Fox):面数 576/2304/5184/9216 → fps 60/55~60/44/26;档位由用户权衡,页面无隐藏默认(状态行显示 `细分xN`)。
## 不支持(本阶段明确范围)

- 贴图(纹理)、蒙皮/skinning、动画(播放)、morph target、稀疏 accessor、正交相机;面为平面着色(flat),光照沿用页面的逐通道乘。
- GLB 只读 rest pose(节点静态 TRS),不采样动画通道。

## 样例

- `samples/cube.obj`(8 顶点 6 面 → 12 三角)、`samples/pyramid.obj`(5 顶点 5 面 → 6 三角,含四边形扇形拆分)、`samples/cube.glb`(`make_cube_glb.js` 生成,1004 字节,材质 #3399e6)。
- `models/`(用户提供,已复制入工作区):`cow.obj`(2903 顶点 / 5804 三角)、`beast.obj`(32311 顶点 / 32364 面 → 64618 三角)、`Fox.glb`(26 节点 / 1728 顶点 / 576 三角)。
