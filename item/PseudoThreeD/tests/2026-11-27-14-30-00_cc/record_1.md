# 测试轮 1(Node,无浏览器)—— light.js 阴影射线数学  时间:2026-11-27-15:10

场景:`harness` 式 Node stub(`document` / `lt_code` / `window` + `vm.runInThisContext` 加载 core/math/objects/renderer/light 五文件,`PTD.init(800,600)`),合成场景 + 真实模型(Fox/cow/beast),`never` 执行 `lt_code.js`。
期望:射线-三角遮挡(Möller–Truembert)在遮挡体居中时命中、偏开/超出光源距离时不命中;被遮挡时该光源贡献 0、全遮挡时环境+方向乘 `1-dark`;AABB 预拒绝与 `maxFaces` 跨步抽样计数正确;proxy 与模型 transform 同步后世界坐标逐位一致。

实际(19 项全 PASS):
1. 无遮挡体:`hit false`,因子 `[1.037,1.037,1.037]`,`blocked false`,`shade rgb(255,255,255)`。
2. 三角挡在射线路径中间(距离 200,光源在 300):`hit true`,因子 `0.122`,`shade rgb(31,31,31)`(环境 0.35 × (1-0.65))。
3. 遮挡体偏到一侧(射线旁开 120):`hit false`。
4. 遮挡体在光源之外(t > d):`hit false`;射线长度上限 `tmax = d` 生效;短射线(tmax 100)同一三角也不命中。
5. `dark 0.65` → `rgb(31,31,31)`;6. `dark 0.9` → 因子 `0.035` → `rgb(9,9,9)`(浓度滑杆的数学)。
7. 自遮挡:遮挡体 `src === skip`(受光对象自己)时因子 `[1.28]`、`blocked false`;不带 skip 时 `[0.12]`、`blocked true` → 受光面不会被自己的几何投影遮黑。
8. `dirShadow true`:方向光也被遮 → `0.122`;9. `dirShadow false`:方向光照常(0.35 → `rgb(89,89,89)`)。
10. `maxFaces` 预算:576 面模型预算 500 → 抽 288 三角;全量 → `tri 1667`(细分模型抽样),AABB 覆盖 x 0..4999(修复前只覆盖第一面 → 几乎无遮挡,已修)。
11~14. 平台(24×24 = 576 格)在 Fox 顶部点光下:`blocked` = 249/91/212/206(光源位置与强度变化),Fox 本体 `blocked 0`(selfOf 生效),Fox 着色种类 137/120/163/148(逐面法线照旧),单帧阴影 8~17 ms。
15. 光源左移(-150)平台 `blocked 176` 格、右移(+150)374 格,374 格颜色改变(阴影随光源移动)。
16. 30 帧(grid24 + Fox + 2 光)= 430 ms → 14.33 ms/帧(60 fps 预算内)。
17. beast 预算 2000:`blocked 258`、`tri 1959`、172 ms;18. 预算 500:`tri 498`、58 ms(预算降 → 开销近线性)。
19. transform 同步 parity:proxy 与模型 world 顶点 `v1 (2.17, 36.62, -42.78) == v2 (2.17, 36.62, -42.78)`(逐位一致),grid48 = 2304 面 vs grid24 = 576 面。

备注:开发中修两处致命 bug —— Möller–Truembert 的 Q 向量写成 `D × T`(应为 `T × E1`:`rx = ey*uz - ez*uy`…),AABB 用 `var base = tris.length - 9` 取最后三角(原写 `tris[k]` 只覆盖第一面);`rayHit` 开头加 `this.prep()`(脏标记才重算)保证遮挡体不陈旧。
结果:PASS(19/19)。