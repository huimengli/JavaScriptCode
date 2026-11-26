# todo — PseudoThreeD

- [x] 2026-10-19-17-23-26 implement virtual 3D engine (Canvas 2D) in item\PseudoThreeD\ (→ records/2026-10-19-17-23-26.md)
    - [x] core/math/objects/renderer modules written
    - [x] demo page + Node harness
    - [x] 3 verification rounds 53/53 pass
    - [x] docs persisted(folder-local)
    - [x] git local commit future/AI_PseudoThreeD caa4e167 (hash recorded in progress.md,未 push)
- [x] 2026-11-26-17-38-26 将 item\PseudoThreeD\demo.html 移入 testPage\ 并改名 PseudoThreeD_AI.html(修正相对路径引用)(→ records/2026-11-26-17-38-26.md)
    - [x] 新文件 testPage\PseudoThreeD_AI.html(UTF-8,46 行),原 demo.html 已删除
    - [x] L9-13 相对路径重写,磁盘校验 5 条全部命中
    - [x] 3 轮验证:轮 1/2 PASS,轮 3 引擎 PASS + 页面自启动 FAIL(tests/2026-11-26-17-38-26_cc/)
    - [x] 启动守卫循环依赖修复(need_user.md Q1 已授权并修复)
- [x] 2026-11-26-17-54-43 修复启动守卫 + cube 居中 + 光照/背景颜色 UI(testPage\PseudoThreeD_AI.html)(→ records/2026-11-26-17-54-43.md)
    - [x] 守卫改 if (!ready)(Q1 已授权,need_user.md Q1 status=done)
    - [x] cube 置于画面正中(实测包围盒中心 399.5,297)
    - [x] UI:光照颜色 + 背景颜色可调且实时生效(逐通道乘 + CSS 背景,浏览器实测)
    - [x] 3 轮验证(全 PASS)+ 文档更新 + 本地 commit(hash 见 progress.md)
