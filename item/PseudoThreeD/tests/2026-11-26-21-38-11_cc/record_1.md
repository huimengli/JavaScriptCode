# 测试轮 1 — 浏览器:模型加载隐藏 cube、卸载恢复、参考线开关

- 时间:2026-11-26-21-45-00
- 场景:同一 run 内起临时静态服务器(127.0.0.1:8775),开启 FPS 显示器,`#triBudget=2000` + `#modelSel=cow.obj`;采样 `E.objects` 键、cube.Tobject.UUID 与 refLine.UUID 是否在注册表、绿色像素计数、画布像素、fps;再点『卸载模型』。
- 期望:模型加载后 cube 从注册表消失(objects 由 2 → 1,`cubeKey:false`),绿色参考线保留;卸载后 cube 恢复(`cubeKey:true`);参考线开关可隐藏/恢复绿线。
- 实际:基线 `{objects:1(此时只有 cube),cubeKey:true,lineKey:true,greenPixels:378,geomPixels:10903}`;模型加载后 `{objects:1(只剩模型),cubeKey:false,lineKey:true,greenPixels:378,geomPixels:7581,fps 40}`;卸载后 `{cubeKey:true,objects:1,greenPixels:376,fps 63}`;`#refLineOn` 关闭 → `lineKey:false,greenPixels:0`,打开 → `lineKey:true,greenPixels:376`;console 0。
- 结果:PASS
- 备注:`objects` 计数在基线与模型态都是 1(基线 = cube;模型态 = 模型),『cube 消失』由 `cubeKey` 与像素证据判定。
