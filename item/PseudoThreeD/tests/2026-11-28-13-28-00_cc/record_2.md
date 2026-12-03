# round2 record(keliit_ai.html 布局数学 + mock 目录状态机 + 高亮,Node 桩)

- 时间:2026-11-28-14-13-31(节点运行)
- 场景:`round2.js` 同 round1 桩;断言照 `www.keliit.top/file/` 的 file.css 实测值(设计稿 1200x900 = 100vw x 100vh):
  menu 30vw=360 x 100vh=900;main 70vw=840 从 x=360;list `calc(30vw-40)`=320 x `calc(100vh-270)`=630 位置 (20,100)(padding 20);title 100;icon 区 y+h=870(bottom 30),avatar 80x80 @ (10,780);footer y=870 h=30;listBlock h=25 且嵌套 margin-left 20(x=40/60/80,宽 280/260/240);按钮 100x30 居中在 4 个 210 槽(flex space-around);表头 4 列 210,y=150,h=50;行 50 步进;下载/删除宽 = 210*33%(69),高 30,y = 行y+10,同列不重叠;showBox `calc(100vh-203)`=697 → 13 行;画布覆盖 1200x900 * k(z=0)=2/3 = 800x600。
- 实际(最后一次运行):`round2 pass=25 fail=0 rects=45 polys=45 labels=38`
  - 1~12 布局断言全 PASS(menu/main/list/title/icon/footer/tree 嵌套/按钮/表头/下载删除/列连续/画布覆盖,menu 右边界投屏 240px)
  - 13 上传 20 个后 cells=52(13x4)、按钮 26 → 13 行封顶 PASS;14 行 50px 步进 + 按钮 y=行y+10 PASS
  - 15~23 状态机:进入 admin、后退、新建目录(名字+父链)、后退保留、上传(大小 1000..99999 时间格式+父链)、选中+删除文件、根目录不可删除、进入新建空目录再删除回父目录 全 PASS
  - 24 hover:改 `s.c` 为 hoverC;切走自动恢复基色;`layout()+render()` 重建后全部基色 PASS;25 pickable/不可拾取共存且 rect 数 == polys PASS
- 结果:25/25 PASS(第 3 次)
- 备注(前两次暴露的真 bug 与修法):
  1. **新建目录/上传的文件没有 `__parent`** → `pathOf()` 在 layout 里读 `p.__parent.name` 崩(`TypeError: Cannot read properties of undefined`)。浏览器里同样会每帧抛异常。修法:创建时 `nd.__parent = cur` 再 push(第 17/19 项断言专门检查父链)。
  2. **z 取负会让前层投出画布外**:原方案 z = -depth*12(前层靠相机)使 k = 1-(z+300)/900 > 2/3,设计 1200x900 投屏溢出到 -17..817 / -17..618,前层(按钮/状态行/行)被裁。改为**正 z 表远**:面板 120,容器 90,块/行/表头 60,按钮/状态 30;前层最大(2/3)正好铺满 800x600,后层内缩(0.533~0.6),painter 顺序 120→90→60→30(远先画)与 round1 第 6 项一致。改后 round1/round2 全 PASS。
  3. `JSON.stringify(rect/node)` 因 `__parent` 成环崩溃 → brief() 打印;`rows()` 混了按钮(按钮 y = 行y+10)导致步进断言假 FAIL → cells()/btns() 分开断言。
  4. 检查 13(上传 20 个)会破坏 root 干净状态 → 加 `clean()`(恢复 ORIG 子项 + linkParents + cur=root + sel/msg/seq 清零)供 15 之后重跑。
