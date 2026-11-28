# round3 record(keliit_ai.html 浏览器实测:单 canvas、像素普查、拾取/交互、帧耗时)

- 时间:2026-11-28-14-13-31 ~ 14-25-29(静态服务器 8844,`ai_buckup/serve3.js` 临时文件,测完删除,不入库)
- 场景:`http://127.0.0.1:8844/testPage/keliit_ai.html`;断言 body 只含一个 canvas;`getImageData` 区域像素普查(颜色/覆盖率);pick 20 中心;hover 高亮/恢复;30 帧 layout+render 平均耗时;真实点击序列(后退/进入/新建/上传/删除)后读状态文本;console/网络;**只截 1 张局部小图**(`maxWidth=400`,遵守截图规则)。
- 期望:body 1 个 CANVAS(引擎自建,id PseudoThreeDEngine,800x600),页面零 DOM UI;menu 区投屏偏蓝、main 区灰、行/按钮色与设计色一致;pick 命中 20/20;状态机逐条正确;平均帧耗时 ≤ 16.7ms;console 0 条;资源全 200。
- 实际:
  - DOM:`{"bodyChildren":1,"tags":["CANVAS"],"canvasCount":1,"canvasId":"PseudoThreeDEngine","w":800,"h":600}`;`divs 0 buttons 0 inputs 0 scriptsInBody 0 styleTags 3` PASS
  - 像素普查(画布中心点,预乘 alpha 合成色):menu `[82,93,114,184]`(偏蓝 B>R)、list `[82,93,114,184]`、main `[251,251,251,209]`、box `[251,251,251,209]`、row-0-0 `[205,205,205,229]`、btn-back `[90,126,255,206]`(=rgba(0,52,255,0.6) 合成)、avatar `[211,186,127,244]`(头像图)、status `[109,109,109,189]`(中心落在文字上);四角 `[0,0,0,0]`(面板正 z 内缩,页面背景透出)PASS;覆盖率 74.6%(面板内缩 + 行/按钮覆盖)PASS
  - pick 20 个可拾取中心命中自身:`{"hits":20,"miss":[]}` PASS;hover 到 btn-back `surf = rgba(255,240,150,0.85)`(高亮),移到 btn-upload 后 btn-back `surf = rgba(0,52,255,0.60)`(恢复)PASS
  - 30 帧 `layout()+render()` 平均 `meanMs 0.26`(45 polys / 35 labels)PASS(≤16.7ms 的 1/64)
  - 真实事件序列(在 canvas 上派发 click,mousemove 由页面 handler 拾取):`后退@root -> 已在根目录`;`点 tree-root/admin -> 进入:admin`(目录:root/admin 行3/3);`后退 -> 后退:root`;`新建 -> 新建目录:新目录5`(行6/6);`上传 -> 上传:上传6.file(91762)`(行7/7);`点 row-1-del -> 删除:新目录1`(行6/6)PASS;`pickAtBack = btn-back` PASS
  - console 0 条 PASS;资源 `/lt_code.js`、core/math/objects/renderer/dom3d、`item/pseudoThreeD.js` 全部 200 PASS(`images/headPortrait.js` 由 lt_code 模块请求,存在 200,与本页无关)
  - 截图 1 张:400x231 JPEG(5105B)→ `round3_view.jpg`:左蓝菜单(标题/目录块/头像/底栏)+ 主区(4 按钮/表头 4 列/行 + 下载/删除按钮)+ 状态行,PASS(截图规则:本轮仅 1 张、局部、maxWidth=400)
- 结果:浏览器断言全 PASS(1 张局部截图)
- 备注:
  1. 页面用 `document.title` 镜像状态行文本(断言用),页面本体 body 只有 canvas —— 这是「单 canvas」约束下的取证通道。
  2. `dsh_browser_state()` 需要显式传 `{}`(无参调用报 binding arguments 错);JS 片段必须是**表达式**(IIFE),顶层 `return` 报错;async IIFE 里 `await` 可用(fetch 逐个验状态码)。
  3. `global` 在浏览器不存在(桩专属),页内脚本读变量用裸名(`cur`、`msg`)。
  4. 覆盖率 74.6% 不是 bug:正 z 方案让面板投屏内缩,画布透明区透出页面背景 `#2b3a55`,观感与原页面「留白」一致。
  5. 服务器 job(pwsh 后台)用完 kill,`serve3.js` 删除,不入库。
