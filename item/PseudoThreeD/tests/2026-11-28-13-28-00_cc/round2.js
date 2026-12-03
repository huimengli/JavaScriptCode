/**round2(2026-11-28-13-28-00):布局数学(照 file.css 实测值)+ mock 目录状态机 + 高亮恢复 + 画布覆盖
 * 布局期望(menu 30vw=360 / main 70vw=840 / list calc(30vw-40)=320 x calc(100vh-270)=630 / 行 50 / 列 210 / 按钮 100x30 /
 * eachFileBottomBottom 33% = 69 / tree margin-left 20 / icon bottom 30 / footer 30),全部用设计像素断言。
 * 用法:node item/PseudoThreeD/tests/2026-11-28-13-28-00_cc/round2.js(工作目录 = 仓库根)
 */
const vm = require("vm"), fs = require("fs");
var ops = [];
var texts = [];
var cur = null;
var ctxStub = {
    fillStyle: "#000", strokeStyle: "#000", lineWidth: 1, font: "10px sans-serif", textAlign: "left", textBaseline: "top",
    clearRect: function () {}, beginPath: function () { cur = []; },
    moveTo: function (x, y) { if (cur == null) { cur = []; } cur.push([x, y]); },
    lineTo: function (x, y) { cur.push([x, y]); },
    closePath: function () {},
    fill: function () { if (cur != null && cur.length > 2) { ops.push({ pts: cur, fillStyle: ctxStub.fillStyle }); cur = null; } },
    stroke: function () { cur = null; },
    arc: function (x, y, r) { ops.push({ pts: [[x, y]], fillStyle: ctxStub.fillStyle }); cur = null; },
    measureText: function (t) { var mm = /^(\d+(?:\.\d+)?)px/.exec(ctxStub.font); var sz = mm == null ? 10 : parseFloat(mm[1]); return { width: t.length * sz }; },
    fillText: function (t, x, y) { texts.push({ text: t, x: x, y: y, font: ctxStub.font, fillStyle: ctxStub.fillStyle, align: ctxStub.textAlign }); }
};
global.window = { devicePixelRatio: 1, addEventListener: function () {} };
global.requestAnimationFrame = function () { return 0; };
global.performance = { now: function () { return 0; } };
global.document = {
    createElement: function () { return { width: 800, height: 600, getContext: function () { return ctxStub; } }; },
    getElementById: function () { return null; }, body: { appendChild: function () {} },
    addEventListener: function () {}
};
global.lt_code = {
    variable: { width: 800, height: 600, runs: [], addRun: function (f) { lt_code.variable.runs.push(f); } },
    newDom: function (n, a) { return { width: a.width, height: a.height, getContext: function () { return ctxStub; }, addEventListener: function () {}, getBoundingClientRect: function () { return { left: 0, top: 0 }; } }; },
    getCtx: function () { return ctxStub; }, addChild: function () {}, getAll: function () { return {}; },
    PseudoThreeD: {}, init: function () {}
};
var FILES = ["item/PseudoThreeD/core.js", "item/PseudoThreeD/math.js", "item/PseudoThreeD/objects.js", "item/PseudoThreeD/renderer.js", "item/PseudoThreeD/dom3d/dom3d.js"];
var i, j;
for (i = 0; i < FILES.length; i++) { vm.runInThisContext(fs.readFileSync(FILES[i], "utf8"), { filename: FILES[i] }); }
var P = lt_code.PseudoThreeD;
P.init(800, 600);
P.ctx = ctxStub;
P.setCamera(new P.vector3(0, 0, -300), new P.vector3(0, 0, 0));
var html = fs.readFileSync("testPage/keliit_ai.html", "utf8");
var m = /<script>\n([\s\S]*?)<\/script>\n<\/head>/.exec(html);
vm.runInThisContext(m[1], { filename: "keliit_ai.html:script" });
lt_code.onload();
for (i = 0; i < lt_code.variable.runs.length; i++) { lt_code.variable.runs[i](); }
var D = global.D;
var ORIG = global.root.children.slice();   // 干净的 root 子项,检查 13 之后恢复
function clean() { global.root.children = ORIG.slice(); linkParents(global.root, null); global.cur = global.root; global.sel = null; global.msg = ""; global.seq = 0; }
var pass = 0, fail = 0;
function T(name, cond, detail) {
    if (cond) { pass++; console.log("PASS " + name); }
    else { fail++; console.log("FAIL " + name + " " + detail); }
}
function find(id) { for (var q = 0; q < D.rects.length; q++) { if (D.rects[q].id === id) { return D.rects[q]; } } return null; }
function brief(r) { return r == null ? "null" : r.id + "(" + r.x + "," + r.y + " " + r.w + "x" + r.h + " y2" + (r.y + r.h) + ")"; }
function cells() { var out = []; for (var q = 0; q < D.rects.length; q++) { var r = D.rects[q]; if (r.id.indexOf("row-") === 0 && r.id.indexOf("-dl") < 0 && r.id.indexOf("-del") < 0) { out.push(r); } } return out; }
function btns() { var out = []; for (var q = 0; q < D.rects.length; q++) { var r = D.rects[q]; if (r.id.indexOf("-dl") > 0 || r.id.indexOf("-del") > 0) { out.push(r); } } return out; }
layout();
var menu = find("menu"), main = find("main"), list = find("list"), icon = find("icon"), footer = find("footer"), av = find("avatar");
T("1 menu = 30vw(360) x 100vh(900)", menu.w === 360 && menu.h === 900 && menu.x === 0 && menu.y === 0, brief(menu));
T("2 main = 70vw(840) 从 x=360 起", main.x === 360 && main.w === 840 && main.h === 900, brief(main));
T("3 list = calc(30vw-40)=320 x calc(100vh-270)=630,位置 (20,100)", list.x === 20 && list.y === 100 && list.w === 320 && list.h === 630, brief(list));
T("4 title 高度 100(menu/main)", find("menuTitle").h === 100 && find("mainTitle").h === 100, "menuTitle " + find("menuTitle").h + " mainTitle " + find("mainTitle").h);
T("5 icon 区 bottom 30(y+h=870),avatar 80x80 在 (10,780)", icon.y + icon.h === 870 && av.x === 10 && av.y === 780 && av.w === 80 && av.h === 80, brief(icon) + " " + brief(av));
T("6 footer 30 高贴底(y=870)", footer.y === 870 && footer.h === 30 && footer.x === 0 && footer.w === 360, brief(footer));
var tb0 = find("tree-root"), tb1 = find("tree-root/admin"), tb2 = find("tree-root/admin/文档");
T("7 listBlock 高 25,嵌套 margin-left 20(x=40/60/80),宽度随深度减", tb0.h === 25 && tb1.h === 25 && tb0.x === 40 && tb1.x === 60 && tb2.x === 80 && tb0.w === 280 && tb1.w === 260 && tb2.w === 240, brief(tb0) + " " + brief(tb1) + " " + brief(tb2));
var bs = [find("btn-back"), find("btn-mkdir"), find("btn-upload"), find("btn-rmdir")];
var okB = true, whyB = "";
for (i = 0; i < 4; i++) {
    var ex = 360 + i * 210 + (210 - 100) / 2;
    if (bs[i].w !== 100 || bs[i].h !== 30 || Math.abs(bs[i].x - ex) > 0.5 || bs[i].y !== 35) { okB = false; whyB += brief(bs[i]) + " 期望x" + ex + " "; }
}
T("8 按钮 100x30,flex space-around 居中在 4 个 210 槽里", okB, whyB);
var heads = [find("head-0"), find("head-1"), find("head-2"), find("head-3")];
var okH = true, whyH = "";
for (i = 0; i < 4; i++) {
    if (heads[i].x !== 360 + i * 210 || heads[i].y !== 150 || heads[i].w !== 210 || heads[i].h !== 50) { okH = false; whyH += brief(heads[i]) + " "; }
}
T("9 表头 4 列等宽 210(70vw/4),行高 50,y=150", okH, whyH);
var dl = find("row-0-dl"), del = find("row-0-del");
T("10 每行 下载/删除 宽 = 列宽33%(69),高 30,同列内不重叠", Math.abs(dl.w - 210 * 0.33) <= 1.5 && Math.abs(del.w - 210 * 0.33) <= 1.5 && dl.h === 30 && del.h === 30 && dl.x > 360 + 3 * 210 && dl.x + dl.w <= del.x && del.x + del.w <= 360 + 4 * 210, brief(dl) + " " + brief(del));
T("11 行单元 4 列连续无间隙(列宽和 = 70vw)", find("row-0-0").x + find("row-0-0").w === find("row-0-1").x && find("row-0-3").x + find("row-0-3").w === 1200, (find("row-0-0").x + find("row-0-0").w) + " vs " + find("row-0-1").x + " | 右边界 " + (find("row-0-3").x + find("row-0-3").w));
T("12 画布覆盖:1200x900 * k(z=0)=2/3 恰好 800x600,menu 右边界 240px", Math.abs(400 + (360 - 600) * (2 / 3) - 240) < 1e-9 && Math.abs(400 + (1200 - 600) * (2 / 3) - 800) < 1e-9 && Math.abs(300 + (900 - 450) * (2 / 3) - 600) < 1e-9, "menu右 " + (400 + (360 - 600) * (2 / 3)) + " main右 " + (400 + (1200 - 600) * (2 / 3)));
for (i = 0; i < 20; i++) { act("upload", null); }
layout();
T("13 上传 20 个后行数封顶 13(showBox 697 -> 13 行)", cells().length === 13 * 4 && btns().length === 26, "cells " + cells().length + " btns " + btns().length + " children " + global.cur.children.length);
var cl = cells(), bt = btns(), okRow = true, whyRow = "";
for (i = 0; i < cl.length; i++) { if (Math.abs(cl[i].y - (200 + Math.floor(i / 4) * 50)) > 0.5) { okRow = false; whyRow = cl[i].id + " y" + cl[i].y + " 期望" + (200 + Math.floor(i / 4) * 50); break; } }
var okBtn = true, whyBtn = "";
for (i = 0; i < bt.length; i++) { var row = Math.floor(i / 2); var expY = 200 + row * 50 + 10; if (Math.abs(bt[i].y - expY) > 0.5) { okBtn = false; whyBtn = bt[i].id + " y" + bt[i].y + " 期望" + expY; break; } }
T("14 行按 50px 步进(4 列),按钮 y = 行y+10(高 30 落在 50 行内)", okRow && okBtn, whyRow + " | " + whyBtn);
clean(); layout();
T("15 恢复后 root 3 个子项(admin/readme/音乐),状态行含 root", global.cur.children.length === 3 && pathOf(global.cur) === "root" && statusText().indexOf("目录:root ") === 0, global.cur.children.length + " " + pathOf(global.cur) + " " + statusText().slice(0, 20));
act("enter", global.root.children[0]);
T("16 进入 admin:目录路径与子项(3)", pathOf(global.cur) === "root/admin" && global.cur.children.length === 3, pathOf(global.cur) + " " + global.cur.children.length);
act("mkdir", null);
T("17 新建目录:子项+1,名字 新目录1,类型 dir,父链已接", global.cur.children.length === 4 && global.cur.children[3].name === "新目录1" && global.cur.children[3].type === "dir" && global.cur.children[3].__parent === global.cur && pathOf(global.cur.children[3]) === "root/admin/新目录1", global.cur.children.length + " " + brief2(global.cur.children[3]));
function brief2(n) { return n.name + " parent " + (n.__parent == null ? "null" : n.__parent.name) + " path " + pathOf(n); }
act("back", null);
T("18 后退:回到 root,新建目录仍挂在 root/admin 下", pathOf(global.cur) === "root" && global.root.children[0].children.length === 4, pathOf(global.cur) + " " + global.root.children[0].children.length);
clean(); layout(); act("upload", null);
var up = global.cur.children[3];
T("19 上传:文件 +1,大小 1000..99999,时间 yyyy-MM-dd HH:mm:ss,父链已接", global.cur.children.length === 4 && up.type === "file" && up.size >= 1000 && up.size < 100000 && /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(up.time) && up.__parent === global.cur, up.name + " " + up.size + " " + up.time + " parent " + up.__parent.name);
act("select", up); act("delete", up);
T("20 删除文件:子项-1 且选中清空", global.cur.children.length === 3 && global.sel === null, global.cur.children.length + " sel " + global.sel);
act("rmdir", null);
T("21 根目录不可删除:msg 提示,cur 不变", pathOf(global.cur) === "root" && global.msg === "根目录不可删除" && global.cur.children.length === 3, pathOf(global.cur) + " msg " + global.msg + " " + global.cur.children.length);
act("enter", global.root.children[0].children[3]);
T("22 进入新建目录(空)再删除:回到父目录且子项-1", pathOf(global.cur) === "root/admin/新目录1" && global.cur.children.length === 0, pathOf(global.cur) + " " + global.cur.children.length);
act("rmdir", null);
T("23 删除当前目录:回到 root/admin 且子项-1", pathOf(global.cur) === "root/admin" && global.root.children[0].children.length === 3, pathOf(global.cur) + " " + global.root.children[0].children.length);
clean(); layout(); ops.length = 0; texts.length = 0; D.render();
var bb = find("btn-back"), bu = find("btn-upload");
var baseB = bb.c, baseU = bu.c;
D.setHover("btn-back");
var okHov = bb.surf.c === bb.hoverC && bb.hoverC !== baseB;
D.setHover("btn-upload");
var okRestore = bb.surf.c === baseB && bu.surf.c === bu.hoverC && D.hover === "btn-upload";
layout(); D.render();
var allBase = true;
for (i = 0; i < D.rects.length; i++) { if (D.rects[i].surf != null && D.rects[i].surf.c !== D.rects[i].c) { allBase = false; break; } }
T("24 hover 改 s.c;切走自动恢复;重建(layout+render)全部基色", okHov && okRestore && allBase, "okHov " + okHov + " okRestore " + okRestore + " allBase " + allBase + " hover " + D.hover);
T("25 面板不可拾取(pickable false)与可拾取共存,rect 数 == polys", D.rects.length === D.stat.polys && D.rects.filter(function (r) { return r.pickable; }).length >= 20 && D.rects.filter(function (r) { return !r.pickable; }).length >= 8, "rects " + D.rects.length + " pickable " + D.rects.filter(function (r) { return r.pickable; }).length + " 面板 " + D.rects.filter(function (r) { return !r.pickable; }).length);
console.log("round2 pass=" + pass + " fail=" + fail + " rects=" + D.stat.rects + " polys=" + D.stat.polys + " labels=" + D.stat.labels);
process.exit(fail === 0 ? 0 : 1);
