# 测试轮 3 — 浏览器:固定姿态对比与 obj 模型/材质色不受影响

- 时间:2026-11-27-12-38-00
- 场景:服务器(127.0.0.1:8796);`#rotMode=off` + 页面全局 `rotX=20, rotY=0, rotZ=0, userRot*=0, pos=0` 后 `applyPose()+render()`,Fox 依次 level1 / level4 导出同姿态图;再测 cow.obj(`#triBudget=2000`,无 UV)、cube.glb(只有 baseColorFactor)、`#modelColor=#00ff00` + `#modelColorOn`(细分下优先级)、`#texOn` 关闭回退。
- 期望:同姿态下 level4 比 level1 明显更平滑(腿/耳渐变);无 UV 的 obj 模型不细分(状态行无 `细分`,面色仍 1 种);cube.glb 保持 `#3399e6`;优先级仍是 贴图 > baseColorFactor > 模型色 > 默认(细分后每个小面继承父面数据)。
- 实际:同姿态 level1 `surfaces 576 uniqColors 4 fps 60` → level4 `surfaces 9216 uniqColors 78 fps 14`(导出 `fox_L1_pose.png` 22898 B / `fox_L4_pose.png` 28220 B,肉眼:level4 腿部与耳部出现连续渐变,level1 是整块色带);cow.obj `已渲染面2000` 状态行无 `细分x4`、`uniqColors 1`(`#999` 族)、fps 58;cube.glb `已渲染面12`、`uniqColors 1`、主色 `rgb(51,153,230)` 65321 像素;Fox(细分x4 + 预算2000)贴图仍优先(主色为毛皮白/橙,`已着色面2000`,绿色不覆盖);关贴图后整只变 `rgb(0,255,0)`(无材质色 → 模型色);console 0。
- 结果:PASS
- 静态检查(同轮):引擎 4 文件 `git diff --stat` 空;页面 `fetch(` 0 次;Loader `fetch(` 2 次(仅 `loadObjUrl`/`loadGlbUrl` 保留供 http)。
