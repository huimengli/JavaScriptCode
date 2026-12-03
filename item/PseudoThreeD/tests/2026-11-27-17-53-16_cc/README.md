# 阴影算法线路对比测试(tests/2026-11-27-17-53-16_cc)

用途:同一场景下对比三条阴影线路的**每帧耗时**与**质量**(暗格、与精确射线真值的重合/漏判/多判),可重复运行。
引擎 4 文件(`core.js` `math.js` `objects.js` `renderer.js`)与 `lt_code.js` 均不被修改;本文件夹只读它们。深度图用 JS `Float64Array`(本引擎无 z-buffer,渲染仍只读 `s.c` → 粒度是逐面/逐格纯色)。

## 文件

| 文件 | 作用 |
| --- | --- |
| `common.js` | 无浏览器桩(桩 `document/window/lt_code`,`vm.runInThisContext` 加载引擎 + `light.js` + Loader);`scene()`(模型 + 未细分 proxy,`baseColor` 记录)、`platform()`(白色网格平台 + 每格中心)、`extractWorld()`(世界坐标三角)、`syncProxy()`、`lights()`、`darkSet()` |
| `route_ray.js` | **线路 A = 现行射线法**(`Light.shadow` + `setBlockers` + `rayHit`,逐面中心 → 逐三角 Möller–Truembert + AABB 预拒绝) |
| `route_csm.js` | **线路 B = 立方体阴影图**(用户想法『点光源 = 全向相机』:6 面 R×R 深度图,三角按重心主轴整面投影,像元存最小距离,查询 = 方向取面 → 像元 → `stored < d - bias`) |
| `route_cam.js` | **线路 C = 单面针孔相机**(一盏灯一个相机,只看一个方向 = 主流聚光 shadow map;`fov` 需覆盖场景张角) |
| `run_all.js` | 三轮驱动:`node run_all.js 1|2|3 [Fox|cow|beast|all]` |
| `record_1.md` `record_2.md` `record_3.md` | 三轮记录(时间/场景/期望/实际/结果/备注) |
| `opinion.md` | 本批次结论 |

## 运行

```text
node run_all.js 1 all      # 轮 1 基线:Fox/cow/beast 单光,A 三种预算 + B 的 R32/64/128/256 + C 的 R128/256
node run_all.js 2 all      # 轮 2 参数扫描:R{64,128,256,512}×bias{0,4,16,60},fov{1,1.5,2,3},网格 8/24/48
node run_all.js 3 all      # 轮 3 多光(1/2/3 盏)+ 缩放 ×2 + 自转 45°/45°(proxy 每帧同步)
```

指标定义:每帧 ms = 三角抽取 + 光栅/射线 + 查询(逐格着色)全部耗时;暗格 = 与射线法同语义(所有点光都被遮 → 基色 × (1-0.65) = `rgb(31,31,31)`);真值 = 线路 A 的 budget 全三角(不做跨步抽样);重合 = 真值集合与线路集合的交集大小;漏 = 真值有而线路没有;多判 = 线路有而真值没有。

## 速览结论(数据见 record_1..3)

- 复杂度:A = `灯数 × 受光面数 × 三角数(预算内)`(乘性);B/C = `灯数 × (三角光栅一次 + 覆盖像元) + 灯数 × 受光面数`(受光面数线性)
- beast(64618 三角)单光:A 全量 366 ms,B R64 33.5 ms(≈10×);网格 48(2304 格)时 A 1080 ms,B 44 ms(24.6×)
- 3 盏灯(beast):A 513 ms,B 56 ms,C 50 ms
- 质量:B/C 相对精确真值 0 假阳性,漏判结构性存在(Fox 44/112,beast 320/432),**不随 R 提高改善**(R512 与 R64 重合相同),也不受 bias 影响;单面相机 fov 越宽越差
- B/C 的额外能力:模型可给自己投影(自阴影),A 靠 `selfOf`/`selfSkip` 明确不能
