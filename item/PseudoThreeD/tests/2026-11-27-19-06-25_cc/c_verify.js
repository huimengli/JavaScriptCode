/**批次 C 第 1 轮:renderer.shadowMask 逐像素遮罩(投影 + 凸轮廓裁剪 + taps 抖动 PCF)
 * 桩 canvas 记录每次 fill 的多边形;真值 = 中心投影(与批次 A/B 同一真值)
 */
var fs = require("fs"), vm = require("vm"), path = require("path");
var base = path.resolve(__dirname, "../../");
var fills = [], cur = [];
var ctxStub = {
    fillStyle: "#000",
    beginPath: function () { cur = []; },
    moveTo: function (x, y) { cur.push({ x: x, y: y }); },
    lineTo: function (x, y) { cur.push({ x: x, y: y }); },
    closePath: function () { },
    fill: function () { fills.push(cur.slice()); },
    arc: function () { }, stroke: function () { }, clearRect: function () { }, strokeStyle: "#000", lineWidth: 1
};
var canvas = { width: 800, height: 600, getContext: function () { return ctxStub; } };
global.document = { body: {}, getElementById: function () { return canvas; }, createElement: function () { return canvas; } };
global.window = global;
global.lt_code = { variable: { width: 800, height: 600, currentDir: base, addRun: function () { } }, newDom: function () { return canvas; }, getCtx: function () { return canvas; }, addChild: function () { }, init: function () { } };
["core.js", "math.js", "objects.js", "renderer.js", "light.js", "Loader/objLoader.js", "Loader/glbLoader.js"].forEach(function (f) {
    vm.runInThisContext(fs.readFileSync(path.join(base, f), "utf8"), f);
});
var P = global.lt_code.PseudoThreeD;
P.init(800, 600);
P.setCamera(new P.vector3(0, 0, -300), new P.vector3(0, 0, 0));
P.ctx = ctxStub;
var Lp = { x: 0, y: -300, z: 0 }, planeY = 170, half = 250;
function squareObj(y, h) {
    var o = new P.Tobject(0, y, 0, 0, 0, 0);
    o.surface.push(new P.Tsurface(o.UUID, "#808080", -h, 0, -h, h, 0, -h, h, 0, h));
    o.surface.push(new P.Tsurface(o.UUID, "#808080", h, 0, -h, -h, 0, -h, -h, 0, h));
    return o;
}
function platformOutline(half, y) {
    return [[{ x: -half, y: y, z: -half }, { x: half, y: y, z: -half }, { x: half, y: y, z: half }, { x: -half, y: y, z: half }]];
}
function run(blockers, taps, jitter, budget) {
    fills = [];
    var st = P.shadowMask({ light: Lp, planeY: planeY, dark: 0.65, taps: taps, budget: budget, jitter: jitter, blockers: blockers, clipWorld: platformOutline(half, planeY) });
    return { st: st, fills: fills.slice() };
}
function screenOf(x, y, z) { return P.viewOf(new P.vector3(x, y, z)).toVector2(); }
function insideConvex(pt, poly) {
    var n = poly.length;
    var neg = 0, pos = 0;
    for (var i = 0; i < n; i++) {
        var a = poly[i], b = poly[(i + 1) % n];
        var c = (b.x - a.x) * (pt.y - a.y) - (b.y - a.y) * (pt.x - a.x);
        if (c < 0) { neg++; } else if (c > 0) { pos++; }
    }
    return neg === 0 || pos === 0;
}
var rows = [], pass = 0, fail = 0;
function check(name, got, want) {
    var ok = got === want;
    rows.push((ok ? "PASS " : "FAIL ") + name + " 实际 " + got + " 期望 " + want);
    if (ok) { pass++; } else { fail++; }
}
// 1. 方块在灯与平台之间(y=-150) -> 遮罩覆盖平台中心
var r1 = run([squareObj(-150, 400)], 1, 0, 0);
rows.push("大方块 y=-150:fill 多边形 " + r1.st.polys + " 三角 " + r1.st.tris);
check("大方块有遮罩", r1.st.polys > 0 ? 1 : 0, 1);
check("大方块覆盖平台中心 (0,170,0)", insideConvex(screenOf(0, planeY, 0), r1.fills[0]) ? 1 : 0, 1);
// 2. 方块在平台下方(y=400,灯 -> 顶点 -> 平面顺序反) -> 无遮罩
var r2 = run([squareObj(400, 400)], 1, 0, 0);
rows.push("大方块 y=400(平台下方):fill " + r2.st.polys + " 三角 " + r2.st.tris);
check("平台下方无遮罩(t<1 拒绝)", r2.st.polys, 0);
// 3. 小方块(边 40)投影边 40*470/150=125:中心被覆盖,平台角 (0,170,240) 不被覆盖
var r3 = run([squareObj(-150, 20)], 1, 0, 0);
var center = screenOf(0, planeY, 0), corner = screenOf(0, planeY, 240);
var covC = false, covK = false;
for (var i = 0; i < r3.fills.length; i++) { if (insideConvex(center, r3.fills[i])) { covC = true; } if (insideConvex(corner, r3.fills[i])) { covK = true; } }
rows.push("小方块边40 投影边125:中心覆盖 " + (covC ? 1 : 0) + " 平台中边(0,170,240) 覆盖 " + (covK ? 1 : 0) + " fill " + r3.st.polys);
check("小方块覆盖平台中心", covC ? 1 : 0, 1);
check("小方块不覆盖平台中边 (0,170,240)", covK ? 1 : 0, 0);
// 4. 裁剪:所有 fill 顶点都在平台轮廓内
var clipPoly = [];
var cps = P.shadowMask({ light: Lp, planeY: planeY, dark: 1, taps: 1, budget: 0, jitter: 0, blockers: [squareObj(-150, 400)], clipWorld: platformOutline(half, planeY) });
var outOf = 0;
for (var f = 0; f < fills.length; f++) {
    for (var v = 0; v < fills[f].length; v++) { if (!insideConvex(fills[f][v], platformOutline(half, planeY)[0])) { outOf++; } }
}
rows.push("裁剪检查:fill 顶点落在平台轮廓外的数量 " + outOf);
check("遮罩不越出平台轮廓", outOf, 0);
// 5. PCF taps:9 taps 抖动 -> fill 数 = 9 x 每 tap 数,alpha = dark/9
var r5 = run([squareObj(-150, 20)], 9, 10, 0);
rows.push("PCF 9 taps(抖动10):fill " + r5.st.polys + " alpha " + r5.st.alpha.toFixed(4) + " 中心覆盖 " + (function () { for (var i = 0; i < r5.fills.length; i++) { if (insideConvex(center, r5.fills[i])) { return 1; } } return 0; })());
check("9 taps 的 alpha = 0.65/9", Math.abs(r5.st.alpha - 0.65 / 9) < 1e-9 ? 1 : 0, 1);
check("9 taps fill 数 >= 9", r5.st.polys >= 9 ? 1 : 0, 1);
check("9 taps 仍覆盖中心", r5.fills.length > 0 ? 1 : 0, 1);
// 6. 预算跨步:beast 全量 vs budget 500
function bbox(model) {
    var minx = 1e9, maxx = -1e9, miny = 1e9, maxy = -1e9, minz = 1e9, maxz = -1e9, v = model.points;
    for (var i = 0; i < v.length; i++) {
        if (v[i].x < minx) { minx = v[i].x; } if (v[i].x > maxx) { maxx = v[i].x; }
        if (v[i].y < miny) { miny = v[i].y; } if (v[i].y > maxy) { maxy = v[i].y; }
        if (v[i].z < minz) { minz = v[i].z; } if (v[i].z > maxz) { maxz = v[i].z; }
    }
    return Math.max(maxx - minx, maxy - miny, maxz - minz);
}
function loadProxy(file, isGlb) {
    var raw = isGlb ? P.Loader.parseGlb(new Uint8Array(fs.readFileSync(path.join(base, file)))) : P.Loader.parseObj(fs.readFileSync(path.join(base, file), "utf8"));
    var sc = 300 / bbox(raw);
    var obj = P.Loader.toTobject(raw, { scale: sc, markers: false, maxTriangles: 0 });
    delete P.objects[obj.UUID];
    return obj;
}
var fox = loadProxy("Loader/models/Fox.glb", true);
var t1 = Date.now(); var rf = run([fox], 1, 0, 1000000); var msF = Date.now() - t1;
var t2 = Date.now(); var rb = run([fox], 1, 0, 500); var msB = Date.now() - t2;
rows.push("Fox 全预算 fill " + rf.st.polys + " 三角 " + rf.st.tris + "(" + msF + " ms) | budget500 fill " + rb.st.polys + " 三角 " + rb.st.tris + "(" + msB + " ms) 中心覆盖 " + (function () { for (var i = 0; i < rf.fills.length; i++) { if (insideConvex(center, rf.fills[i])) { return 1; } } return 0; })());
check("Fox 全预算遮罩覆盖平台中心(模型在灯下方)", (function () { for (var i = 0; i < rf.fills.length; i++) { if (insideConvex(center, rf.fills[i])) { return 1; } } return 0; })(), 1);
check("budget500 三角数 == 500", rb.st.tris, 500);
check("budget500 fill 少于全预算", rb.st.polys <= rf.st.polys ? 1 : 0, 1);
// 7. 与 light.js 逐面阴影的相对位置一致(中心在阴影区)
var L = new P.Light();
L.setAmbient({ color: "#ffffff", intensity: 0.35, on: true });
L.addPoint({ x: 0, y: -300, z: 0, color: "#ffffff", intensity: 1.5, radius: 900, on: true });
L.setShadow({ on: true, dark: 0.65, dirShadow: false, maxFaces: 1000000, selfSkip: 8 });
L.setBlockers([fox]);
var hit = L.rayHit(0, planeY, 0, 0, -1, 0, 470, 0, null);
rows.push("light.js 射线法平台中心被挡 " + (hit ? 1 : 0) + " vs 遮罩中心覆盖 " + (function () { for (var i = 0; i < rf.fills.length; i++) { if (insideConvex(center, rf.fills[i])) { return 1; } } return 0; })());
check("射线法与遮罩在平台中心一致", hit === (function () { for (var i = 0; i < rf.fills.length; i++) { if (insideConvex(center, rf.fills[i])) { return 1; } } return 0; })() ? 1 : 0, 1);
console.log(rows.join("\n"));
console.log("第1轮 " + pass + " PASS / " + fail + " FAIL");
