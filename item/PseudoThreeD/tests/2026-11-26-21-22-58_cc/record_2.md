# 测试轮 2 — Node:.data.js 完整性与解析等价

- 时间:2026-11-26-21-33-00
- 场景:stub `lt_code` + `window` + 记录 canvas,`vm.runInThisContext` 加载引擎 4 文件 + Loader 两文件;逐个 eval `models/<name>.data.js`,与源文件逐字节比较(text 直接比、b64 解码后 Buffer.compare),再解析比较统计。
- 期望:5 个 data.js 与原模型逐字节一致,解析统计与直接解析源文件相同;页面不再出现 fetch 调用。
- 实际:cow data.js 189005 B text identical true → `{2903,5804,5804}`;beast 3433276 B identical true → `{32311,32364,64618}`;Fox 217240 B b64 roundtrip identical true → `{1728,576,576}`;cube.obj 563 B → `{8,6,12}`;cube.glb 1445 B → `{8,12,12}`;页面 `fetch(` 出现 0 次,`loadScript(`/`loadPreset(`/`PRESET_SRC` 均在;models 目录 data.js 数量 5。
- 结果:PASS
