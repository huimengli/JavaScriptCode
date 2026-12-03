# 测试轮 1 — 文件与编码校验

- 时间:2026-11-26-17-41-30
- 场景:检查 `testPage\PseudoThreeD_AI.html` 是否为移动后的正确文件,内容与原 `item\PseudoThreeD\demo.html` 一致(仅相对路径行变化),编码 UTF-8 无 BOM。
- 期望:行数一致(46);差异仅限 5 条 `<script src>`;无 BOM;中文注释完好;原文件已删除。
- 实际:行数 46/46;差异 5 行(L9-13,全部为 src 重写);BOM=false;`独立线(standalone时registry)` 读回正常;原 `demo.html` = gone。
- 结果:PASS
- 备注:与基线逐行比对,未使用 git(沙箱阻止子进程),基线取自移动前完整读取的 46 行内容。
