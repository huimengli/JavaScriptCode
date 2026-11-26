# 测试轮 1 — 浏览器:鼠标拖拽作用到当前模型(真实拖拽 + 右键拖拽)

- 时间:2026-11-26-22-10-00
- 场景:服务器(127.0.0.1:8781 与 8782),`#mouseOn` 开、`#triBudget=2000`、`#modelSel=cow.obj`;`dsh_browser_drag` 真实左键拖拽(412,312)→(462,312),再用 `dispatchEvent(new MouseEvent(..., button:2))` 在 canvas 上模拟右键拖拽 +50px;采样 `activeName()`、`modelObj.transform.eulerAngle/position`、`cube.Tobject` 同项、像素与包围盒。
- 期望:左键拖拽改变**模型**角度(50px → userRotY += 25),状态行 `鼠标旋转→…`;右键拖拽改变**模型**位置(50px → position.x=50),包围盒右移;cube(已隐藏)不受影响;console 0。
- 实际:真实左键拖拽后 modelEuler `[94.096,47.048,0]` → `[124.784,87.392,0]`(> +25,含期间自转),cubeEuler 冻结 `[29.368,14.684,0]`,status `鼠标旋转→obj`;右键拖拽后 modelPos `[0,0]` → `[50,0]`,bbox 右边界 462 → 491,status `鼠标移动→obj`;左键再次 −80px → geomPixels 3715 → 5950(角度变化改变投影面积),console 0。
- 结果:PASS
- 备注:首次右键拖拽把 mousemove 派到 document(canvas 监听器收不到,事件只向上冒泡)→ 无效;改为派到 canvas(页面三个 mouse 监听器都在 `E.cas`)后生效。`dsh_browser_drag` 无 button 参数,故右键拖拽只能合成事件。
