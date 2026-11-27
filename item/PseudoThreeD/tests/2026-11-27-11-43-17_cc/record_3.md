# 测试轮 3 — 浏览器:模型颜色选择器与面色优先级

- 时间:2026-11-27-11-56-00
- 场景:服务器(127.0.0.1:8792),`#triBudget=2000`;依次 cow.obj(无材质色)→ `#modelColor=#ff0000` + `#modelColorOn` 开 → cube.glb(有 baseColor)→ Fox.glb(有贴图)→ `#texOn` 关;采样面色与画布像素、状态行、fps。
- 期望:优先级 **贴图 > baseColorFactor > 模型色 > 默认 `#999`**:cow 由 `#999` → `#ff0000`;cube.glb 保持 `#3399e6`(不被红覆盖);Fox 保持贴图色(状态行 `贴图1/1 已着色面576`);Fox 关贴图后变 `#ff0000`。
- 实际:cow 色OFF `{colorCount:1,["#999"],主色 rgb(153,153,153)}` → 色ON `{colorCount:1,["#ff0000"],主色 rgb(255,0,0) 3389}`;cube.glb 色ON 仍 `{["#3399e6"],主色 rgb(51,153,230) 60167}`(状态行显示 `模型色#ff0000` 但不覆盖材质色);Fox 色ON `{colorCount:32, 主色 rgb(219,135,41) 1939, 状态行 … 贴图1/1 已着色面576 模型色#ff0000}`;Fox texOff → `{colorCount:1,["#ff0000"],主色 rgb(255,0,0) 3199, 状态行 … 贴图关闭 模型色#ff0000}`;fps 56~61;console 0。
- 结果:PASS
- 静态检查(同轮):`git diff --stat` 引擎 4 文件为空;页面 `fetch(` 0 次(贴图解码用 `new Blob` + `createImageBitmap`/`Image`,file:// 无网络);Loader `fetch(` 2 次(仅 `loadObjUrl`/`loadGlbUrl` 保留供 http 用)。
