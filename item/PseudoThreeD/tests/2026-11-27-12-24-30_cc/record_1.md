# 测试轮 1 — Node:重心网格细分与双线性采样

- 时间:2026-11-27-12-33-00
- 场景:stub `lt_code` + `vm.runInThisContext` 加载引擎 4 文件 + Loader;`subdivideModel(Fox.glb, 1/2/3/4)`;检查面数、UV 与顶点数平行、`faceTex`/`textures` 沿用、边中点 UV 与位置 = 端点线性插值、父三角面积守恒;并把页面里的 `rgbHex`/`sampleBilinear`/`sampleFace` 源码抽出来在 Node 里跑(合成 4×4 渐变贴图)。
- 期望:level 1 返回原模型;面数 576·level²;UV/位置中点正确;面积守恒;双线性在角点/中心/边界给出正确插值,全透明像素权重 0(全 0 时返回 null)。
- 实际:level1 identity true;面数 L2/L3/L4 = 2304/5184/9216(576·4/9/16 精确);`uvs.length == points.length` true(L2 1728+576=2304…L3 7488);`faceTex` 去重 `[0]`,`textures` 1;face0 的 AB 中点 UV `{0.53706449,0.67729199}` 与 `(uvA+uvB)/2` 逐位一致,位置中点同样一致;父三角面积 18.010675,4 个子三角合计 18.010675(比值 1.000000)。页面采样器:角点 `(0,0)` → `#000078`;中心 `(0.5,0.5)` → `#5a5a78`(texel 1/2 各 50% 的标准双线性);`(1,1)` → `#b4b478`;把中心 texel alpha 改 0 → `#646478`(权重在剩余 3 texel 归一化);全透明 → null;`sampleFace` 重心采样 → 与中心点一致。
- 结果:PASS
- 备注:首版期望值把 texel 中心写成 0.5(应随 `x=u*w-0.5` 落在 texel 中心 1.5),重算后函数输出正确,非代码缺陷。
