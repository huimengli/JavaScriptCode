<!-- 归档自 item/PseudoThreeD/need_user.md,Q1 已解决 -->

# need_user — PseudoThreeD

## Q1(2026-11-26-17-45-30)status: wait

- 问题:`testPage\PseudoThreeD_AI.html` 的启动守卫是循环条件 —— `if (lt_code.PseudoThreeD.ISINIT === true)` 内才调用 `E.init()`,而 `ISINIT` 只有 `E.init()` 之后才为 true,页面打开后永不绘制(画布空白)。该缺陷在原 `demo.html` 中已存在,与本次移动无关。
- 影响:浏览器打开 `testPage\PseudoThreeD_AI.html` 无画面;引擎本身经 Node 验证正常。
- 建议方案:守卫改为 `if (!ready)`(先 `E.init()` 置 `ISINIT`),实测绘制指令 2,516,540 条(moveTo 405,080 / lineTo 660,920 / fill 298,480 / stroke 277,160 / arc 170,560)。
- 需要用户确认:是否授权只改这 1 行守卫,或保持原样仅交付『移动 + 改名』。
- 相关:tests/2026-11-26-17-38-26_cc/record_3.md、progress.md 本会话、README.md 已知缺陷。

### A1(2026-11-26 答复)status: done

- 用户答复原文:「先修这一行,然后添加一个 cube 到画面正中,添加一个 UI 允许修改光照颜色和背景颜色」
- 采纳:授权修复 1 行守卫为 `if (!ready)`;并追加两项新需求(→ records/2026-11-26-17-54-43.md)。
- 处置:Q1 关闭;新需求转入实现。已归档到 ai_buckup/need_user.md_2026-11-26-17-54-43.md。

