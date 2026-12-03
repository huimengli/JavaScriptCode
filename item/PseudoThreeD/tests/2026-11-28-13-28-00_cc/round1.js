/**round1(2026-11-28-13-28-00):keliit_ai.html 的引擎级校验(Node 桩,不开浏览器)
 * 校验:quad 数 == rect 数、投屏 bbox 与设计像素换算一致(<1px)、painter 顺序(远->近)、s.c 颜色直达 fillStyle、
 * fillTextAt 投屏位置/字号/行数、pick(20 可拾取中心命中自己 + 10 非交互区返回 null)、进入目录后状态行变化。
 * 用法:node item/PseudoThreeD/tests/2026-11-28-13-28-00_cc/round1.js(工作目录 = 仓库根)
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
global.requestAnimationFrame = function () { return 0; };   // 桩:页面 rAF 循环节点里不跑,断言直接调 layout/render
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
P.ctx = ctxStub;   // init 把 ctx 绑在 canvas 对象上而不是它的 2D ctx,必须手工接管(见 tests/2026-11-27-19-06-25_cc)
P.setCamera(new P.vector3(0, 0, -300), new P.vector3(0, 0, 0));
var html = fs.readFileSync("testPage/keliit_ai.html", "utf8");
var m = /<script>\n([\s\S]*?)<\/script>\n<\/head>/.exec(html);
if (m == null) { console.log("FAIL 页面脚本没找到"); process.exit(1); }
vm.runInThisContext(m[1], { filename: "keliit_ai.html:script" });
lt_code.onload();
for (i = 0; i < lt_code.variable.runs.length; i++) { lt_code.variable.runs[i](); }
var D = global.D;
var pass = 0, fail = 0;
function T(name, cond, detail) {
    if (cond) { pass++; console.log("PASS " + name); }
    else { fail++; console.log("FAIL " + name + " " + detail); }
}
function kOf(z) { return 1 - (z + 300) / P.DOF; }   // view z = world z + 300(相机 z = -300)
function expectRect(r) {
    var k = kOf(r.z);
    return { x0: 400 + (r.x - 600) * k, y0: 300 + (r.y - 450) * k, x1: 400 + (r.x + r.w - 600) * k, y1: 300 + (r.y + r.h - 450) * k, k: k };
}
function find(id) { for (var q = 0; q < D.rects.length; q++) { if (D.rects[q].id === id) { return D.rects[q]; } } return null; }
function centerOf(r) { var e = expectRect(r); return { x: (e.x0 + e.x1) / 2, y: (e.y0 + e.y1) / 2 }; }
layout();
ops.length = 0; texts.length = 0;
var st = D.render();
var texts1 = texts.length;
T("1 quad 数 == rect 数", st.polys === st.rects, "polys " + st.polys + " rects " + st.rects);
T("2 fill 次数 == rect 数", ops.length === st.rects, "fill " + ops.length + " rects " + st.rects);
var nText = 0, multi = [], sumLines = 0;
for (i = 0; i < D.rects.length; i++) {
    var r0 = D.rects[i];
    if (r0.text != null) {
        var res = P.fillTextAt(r0.text, r0.tx - 600, r0.ty - 450, r0.z, { size: r0.size, maxW: r0.maxW, color: r0.color, align: r0.align });
        sumLines += res.lines; if (res.lines > 1) { multi.push(r0.id + "=" + res.lines); } nText++;
    }
}
T("3 labels 统计 == 逐 rect 换行行数之和,fillText 次数 == labels", st.labels === sumLines && texts1 === st.labels, "labels " + st.labels + " 逐rect行数和 " + sumLines + " fillText " + texts1 + " rects有文字 " + nText + " 多行 " + multi.join(","));
var worst = 0, worstName = "";
for (i = 0; i < D.rects.length; i++) {
    var r = D.rects[i], b = D.screenRect(r), e = expectRect(r);
    if (b == null) { worst = 999; worstName = r.id; break; }
    var d = Math.max(Math.abs(b.x0 - e.x0), Math.abs(b.y0 - e.y0), Math.abs(b.x1 - e.x1), Math.abs(b.y1 - e.y1));
    if (d > worst) { worst = d; worstName = r.id; }
}
T("5 投屏 bbox 与设计像素换算一致(全部 rect)", worst < 1, "worst " + worst.toFixed(3) + "px @" + worstName);
function rectOfFill(op) {
    var cx = 0, cy = 0, q;
    for (q = 0; q < op.pts.length; q++) { cx += op.pts[q][0]; cy += op.pts[q][1]; }
    cx /= op.pts.length; cy /= op.pts.length;
    var best = null, bd = 1e9;
    for (q = 0; q < D.rects.length; q++) {
        var rr = D.rects[q], e2 = expectRect(rr);
        var d2 = Math.abs((e2.x0 + e2.x1) / 2 - cx) + Math.abs((e2.y0 + e2.y1) / 2 - cy);
        if (d2 < bd) { bd = d2; best = rr; }
    }
    return bd <= 2 ? best : null;
}
var zseq = [], badMatch = 0;
for (i = 0; i < ops.length; i++) {
    var hm = rectOfFill(ops[i]);
    if (hm == null) { badMatch++; } else { zseq.push(hm.z); }
}
var orderOk = true;
for (i = 1; i < zseq.length; i++) { if (zseq[i] > zseq[i - 1] + 1e-9) { orderOk = false; break; } }
T("6 painter 顺序:fill 序列 z 不增(远先画)", orderOk && badMatch === 0, "badMatch " + badMatch + " 头 " + zseq.slice(0, 3) + " 尾 " + zseq.slice(-3));
var styles = {};
for (i = 0; i < ops.length; i++) { styles[ops[i].fillStyle] = (styles[ops[i].fillStyle] || 0) + 1; }
var miss = [];
for (i = 0; i < D.rects.length; i++) { if (styles[D.rects[i].c] == null) { miss.push(D.rects[i].id); } }
T("7 每个 rect 的 s.c 原样进 fillStyle", miss.length === 0, "缺失 " + miss.join(","));
var btn = find("btn-back");
var tk = texts.filter(function (t) { return t.text === "后退"; });
var bc = centerOf(btn);
T("8 按钮文字投屏位置与期望一致 + 字号 = round(14*k)", tk.length === 2 && Math.abs(tk[0].x - bc.x) < 1 && Math.abs(tk[0].y - bc.y) < 1 && parseFloat(tk[0].font) === Math.round(14 * kOf(btn.z)), "text " + JSON.stringify(tk[0]) + " center " + JSON.stringify(bc) + " k " + kOf(btn.z));
var hitCases = ["btn-back", "btn-mkdir", "btn-upload", "btn-rmdir", "tree-root", "tree-root/admin", "tree-root/admin/文档", "row-0-0", "row-0-1", "row-0-2", "row-1-0", "row-1-1", "row-1-2", "row-2-0", "row-2-1", "row-2-2", "row-0-dl", "row-0-del", "row-1-dl", "row-1-del"];
var hits = 0, missList = [];
for (i = 0; i < hitCases.length; i++) {
    var rr2 = find(hitCases[i]);
    if (rr2 == null) { missList.push(hitCases[i] + "(无此rect)"); continue; }
    var c2 = centerOf(rr2);
    var got = D.pick(c2.x, c2.y);
    if (got != null && got.id === rr2.id) { hits++; } else { missList.push(hitCases[i] + " -> " + (got == null ? "null" : got.id + "(z" + got.z + ")")); }
}
T("9 pick 20 个可拾取中心全部命中自己", hits === hitCases.length && missList.length === 0, "hits " + hits + "/" + hitCases.length + " " + missList.join(";"));
var nullCases = ["head-0", "head-3", "dirRow", "status", "menuTitle", "footer", "avatar", "list", "main", "box"];
var nullOk = 0, nullBad = [];
for (i = 0; i < nullCases.length; i++) {
    var r3 = find(nullCases[i]);
    if (r3 == null) { nullBad.push(nullCases[i] + "(无此rect)"); continue; }
    var c4 = centerOf(r3);
    var g2 = D.pick(c4.x, c4.y);
    if (g2 == null) { nullOk++; } else { nullBad.push(nullCases[i] + " -> " + g2.id); }
}
T("10 非交互区(表头/标题/状态行/面板)中心 pick 返回 null", nullOk === nullCases.length && nullBad.length === 0, "nullOk " + nullOk + " " + nullBad.join(";"));
var s0 = statusText();
var tb = find("tree-root/admin");
var c3 = centerOf(tb);
act("enter", D.pick(c3.x, c3.y).meta.node);
layout();
ops.length = 0; texts.length = 0;
var st2 = D.render();
var s1 = statusText();
T("11 进入 admin 后状态行目录变化 + 重渲染 quad 数一致", s1.indexOf("目录:root/admin") === 0 && s0.indexOf("目录:root ") === 0 && st2.polys === st2.rects, "s0 " + s0 + " | s1 " + s1 + " polys " + st2.polys);
console.log("round1 pass=" + pass + " fail=" + fail + " rects=" + st.rects + " polys=" + st.polys + " labels=" + st.labels + " fills=" + ops.length + " k(z0)=" + kOf(0).toFixed(4));
process.exit(fail === 0 ? 0 : 1);
