# 测试轮 1 — Node 仿真:FPS 统计 / 旋转模式 / 鼠标拖拽

- 时间:2026-11-26-19-04-30
- 场景:stub `lt_code`(onload setter、addRun、newDom canvas 800x600、canvas `addEventListener` 记录)+ 最小 DOM(`lightColor/bgColor/rotMode/fpsOn/mouseOn/fpsVal/status`,带 `value/checked/addEventListener`)+ 可控 `performance.now`;按页面 src 顺序加载 4 引擎文件,执行内联脚本,推进 run tick。
- 期望:自增由模式决定(x:+2,y:+1,z:+1,xy:+2/+1,关闭:0),叠加鼠标用户角;FPS 开关统计并按 1 s 窗口刷新显示;左键拖拽只改角、右键拖拽只改位置;开关关闭时拖拽无效。
- 实际:① xy 模式 10 tick → rotX=18, rotY=9(第 1 tick 才注册定时器,故 9 步),绘制 279 条 lineTo;② 切 z → rotZ 5,rotX/rotY 冻结,status=『旋转模式:z』;③ fpsOn 开 + 时钟推进 1200 ms,窗口内 1 帧 → fpsVal『FPS:1(渲染 1 帧/秒)』(公式 帧数×1000/窗口ms 正确);④ 左键拖拽 dx=50,dy=20 → userRotY+25、userRotX+10,euler=(28,34,7),位置不变;⑤ 右键拖拽 dx=-20,dy=40 → pos=(-20,40),角度不变;⑥ mouseOn 关后拖拽 dx=100 无任何变化;canvas 注册 5 个监听(mousedown/mousemove/mouseup/mouseleave/contextmenu);无异常。
- 结果:PASS
- 备注:Node 中 tick 计数含注册延迟,与浏览器真实 50 ms 定时器口径一致(见轮 2 实测 20 fps)。
