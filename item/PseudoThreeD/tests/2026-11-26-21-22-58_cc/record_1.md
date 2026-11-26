# 测试轮 1 — 浏览器:预置模型走 `<script>` 注入(协议无关)

- 时间:2026-11-26-21-31-00
- 场景:同一 run 内起临时静态服务器(127.0.0.1:8771)托管页面,`#modelSel` 依次选 cow.obj/beast.obj/Fox.glb/cube.obj/cube.glb,开启 FPS 显示器,采样 `modelStatus`、`modelObj.surface.length`、`Object.keys(E.objects)`、`window.__PTD_PRESET` 键、画布像素。
- 期望:5 个预置模型都能加载(不再依赖 fetch),状态行数值与源文件一致,模型入场景(注册表 +1),帧率随面数符合已知规律。
- 实际:cow `{2903,5804,surfaces 5804,scale 25.01,fps 18}`;beast `{32311,64618,surfaces 64618,scale 0.6,fps 1}`;Fox `{1728,576,surfaces 576,scale 1.7,fps 60}`;cube.obj `{8,12,surfaces 12,scale 2.5,fps 60}`;cube.glb `{8,12,surfaces 12,scale 2.5,fps 60}`;beast 预算 2000 → 2000 面、60 fps;`__PTD_PRESET` 键随选择累积;objects 恒为 2(页面 cube + 模型);console 0。
- 备注:cube 预置 geomPixels 62500(占画布 13%)大于页面 cube(约 10k),因自适应缩放后模型 cube 为 ±150 单位(页面 cube ±60),属正常;此前误算为『整幅画布』(实为 62500/480000)。
- 结果:PASS
