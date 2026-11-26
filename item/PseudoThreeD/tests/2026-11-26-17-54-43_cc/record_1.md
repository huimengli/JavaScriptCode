# 测试轮 1 — Node 仿真:启动守卫修复 + cube 中心投影

- 时间:2026-11-26-17-59-30
- 场景:stub `lt_code`(onload setter / addRun / setInterval / newDom canvas 800x600)与最小 DOM(`getElementById` 返回 lightColor/bgColor/status,带 addEventListener 记录),按页面 src 顺序加载 core/math/objects/renderer,执行内联脚本,推进 10 个 run tick。
- 期望:引擎启动(ISINIT=true)且产生绘制指令;cube 中心(0,0,0)投影落在画布中心(400,300);场景内对象数 = 1 cube + 1 独立线(不随 tick 累积)。
- 实际:ISINIT=true,moveTo+lineTo 16,500 条;`viewOf(world(0,0,0)).toVector2()` = (400,300) 精确命中;修复后 `started` 守卫生效,场景对象 1 cube + 1 Tline;UI handler 注册成功;`status` 文本已写入。
- 结果:PASS
- 备注:本轮同时确认修复了原 demo 的两处缺陷 —— 启动守卫循环依赖(`ISINIT === true` 才 `init`)与 setup 重复执行(每 tick 新建 cube/Tline,场景累积 21 cube + 20 线)。
