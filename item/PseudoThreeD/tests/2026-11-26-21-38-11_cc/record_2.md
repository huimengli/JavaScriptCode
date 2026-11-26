# 测试轮 2 — 浏览器:滚轮缩放(1.1×/格,范围 0.02~50)

- 时间:2026-11-26-21-47-00
- 场景:服务器(127.0.0.1:8778),`cow.obj` + 预算2000;向 canvas `dispatchEvent(new WheelEvent("wheel", {deltaY:±120, bubbles:true}))` 逐格缩放(工具的 `dsh_browser_scroll` 不产生 DOM wheel 事件,见轮 3 备注),采样 `modelZoom`、`modelObj.transform.scale`、画布像素与包围盒。
- 期望:in ×5 → 1.1^5 = 1.61051(1.611),像素与包围盒变大;out ×5 精确回到 1;边界 0.02 与 50 被夹紧;console 0。
- 实际:前 `{zoom:1,scale:1,geomPixels:7581,bbox [317,236,487,354]}`;in ×5 → `{zoom:1.611,scale:1.611,geomPixels:19114,bbox [266,228,541,389]}`(275×161);out ×5 → `{zoom:1,scale:1,geomPixels:7538,bbox [317,236,487,354]}`;in 60 格 → 下界 0.02,out 200 格 → 上界 50;console 0。
- 结果:PASS
- 工具限制:`dsh_browser_scroll`(deltaY ±120,`scrolled:true`)与 hover 后实测 `window.__wCanvas = 0`、`window.__wDoc = 0`(画布/文档都没收到 wheel),即工具滚动不产生 DOM wheel 事件;故用 `dispatchEvent(new WheelEvent(...))` 走同一监听器代码路径验证(真人鼠标滚轮在 canvas 上会产生真实 wheel 事件)。
