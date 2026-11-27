/**批次 C 第 2 轮:逐像素遮罩(屏幕裁剪包含 + 预算 stride + 逐点遮罩==射线法 + PCF 半影由引擎逐 tap 实测)
 * 第 1 轮 3 处 FAIL 是检查式子自身错;第 2 轮首跑 2 FAIL 也是检查错(边界顶点浮点符号、把屏幕坐标与世界投影比),本轮修正
 */
var fs = require("fs"), vm = require("vm"), path = require("path");
var base = path.resolve(__dirname, "../../");
var fills = [], cur = [];
var ctxStub = {
    fillStyle: "#000", beginPath: function () { cur = []; },
    moveTo: function (x, y) { cur.push({ x: x, y: y }); },
    lineTo: function (x, y) { cur.push({ x: x, y: y }); },
    closePath: function () { }, fill: function () { fills.push(cur.slice()); },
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
var TOL = 0.5;
P.init(800, 600);
P.ctx = ctxStub;
P.setCamera(new P.vector3(0, 0, -300), new P.vector3(0, 0, 0));
var Lp = { x: 0, y: -300, z: 0 }, planeY = 170, half = 250;
function squareObj(y, h) {
    var o = new P.Tobject(0, y, 0, 0, 0, 0);
    o.surface.push(new P.Tsurface(o.UUID, "#808080", -h, 0, -h, h, 0, -h, h, 0, h));
    o.surface.push(new P.Tsurface(o.UUID, "#808080", h, 0, -h, -h, 0, -h, -h, 0, h));
    return o;
}
function outline(half, y) { return [[{ x: -half, y: y, z: -half }, { x: half, y: y, z: -half }, { x: half, y: y, z: half }, { x: -half, y: y, z: half }]]; }
function screenOf(x, y, z) { return P.viewOf(new P.vector3(x, y, z)).toVector2(); }
function screenClip(half, y) {
    var o = outline(half, y)[0], sp = [];
    for (var i = 0; i < o.length; i++) { sp.push(screenOf(o[i].x, o[i].y, o[i].z)); }
    return sp;
}
function insideConvex(pt, poly) {
    var n = poly.length, neg = 0, pos = 0;
    for (var i = 0; i < n; i++) {
        var a = poly[i], b = poly[(i + 1) % n];
        var c = (b.x - a.x) * (pt.y - a.y) - (b.y - a.y) * (pt.x - a.x);
        if (c < -TOL) { neg++; } else if (c > TOL) { pos++; }
    }
    return neg === 0 || pos === 0;
}
function masked(pt, list) {
    for (var i = 0; i < list.length; i++) { if (insideConvex(pt, list[i])) { return true; } }
    return false;
}
function run(blockers, taps, jitter, budget, light) {
    fills = [];
    var st = P.shadowMask({ light: light == null ? Lp : light, planeY: planeY, dark: 0.65, taps: taps, budget: budget, jitter: jitter, blockers: blockers, clipWorld: outline(half, planeY) });
    return { st: st, fills: fills.slice() };
}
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
var rows = [], pass = 0, fail = 0;
function check(name, got, want) {
    var ok = got === want;
    rows.push((ok ? "PASS " : "FAIL ") + name + " 实际 " + got + " 期望 " + want);
    if (ok) { pass++; } else { fail++; }
}
var SC = screenClip(half, planeY);
// A. 屏幕裁剪包含(边界顶点用 0.5 px 容差)
var rA = run([squareObj(-150, 400)], 1, 0, 0);
var outOf = 0, vtot = 0;
for (var f = 0; f < rA.fills.length; f++) {
    for (var v = 0; v < rA.fills[f].length; v++) { vtot++; if (!insideConvex(rA.fills[f][v], SC)) { outOf++; } }
}
rows.push("大方块 fill " + rA.st.polys + " 顶点 " + vtot + " 越出屏幕轮廓(容差0.5px) " + outOf);
check("遮罩不越出平台轮廓(屏幕坐标,容差0.5px)", outOf, 0);
check("大方块被裁剪出 >= 4 顶点", vtot >= 4 ? 1 : 0, 1);
check("大方块中心覆盖", masked(screenOf(0, planeY, 0), rA.fills) ? 1 : 0, 1);
// B. 预算 stride
var fox = loadProxy("Loader/models/Fox.glb", true);
var rB = run([fox], 1, 0, 500);
var stride = Math.ceil(fox.surface.length / 500);
check("Fox budget500 -> stride " + stride + " -> 288 三角", rB.st.tris, Math.ceil(fox.surface.length / stride));
check("Fox 全预算 576 三角", run([fox], 1, 0, 0).st.tris, fox.surface.length);
// C. 逐点一致性:遮罩(taps1)覆盖 == light.js 射线法被挡(12x12 = 144 点)
var L = new P.Light();
L.setAmbient({ color: "#ffffff", intensity: 0.35, on: true });
L.addPoint({ x: 0, y: -300, z: 0, color: "#ffffff", intensity: 1.5, radius: 900, on: true });
L.setShadow({ on: true, dark: 0.65, dirShadow: false, maxFaces: 1000000, selfSkip: 0 });
L.setBlockers([fox]);
var rC = run([fox], 1, 0, 0);
var agree = 0, maskOnly = 0, rayOnly = 0;
for (var gx = 0; gx < 12; gx++) {
    for (var gz = 0; gz < 12; gz++) {
        var wx = -half + (gx + 0.5) * (2 * half / 12), wz = -half + (gz + 0.5) * (2 * half / 12);
        var d = Math.sqrt(wx * wx + (planeY + 300) * (planeY + 300) + wz * wz);
        var ray = L.rayHit(wx, planeY, wz, (0 - wx) / d, (-300 - planeY) / d, (0 - wz) / d, d, 0, null);
        var ms = masked(screenOf(wx, planeY, wz), rC.fills);
        if (ray === ms) { agree++; }
        if (ms && !ray) { maskOnly++; }
        if (ray && !ms) { rayOnly++; }
    }
}
rows.push("逐点一致性 144 点:一致 " + agree + " 遮罩独有 " + maskOnly + " 射线独有 " + rayOnly);
check("逐点一致 144/144(同一三角集,几何同构)", agree, 144);
// D. PCF 半影:引擎逐 tap 实测(3x3 灯位,抖动 10)边缘点 (x=62.67, z=0)
var h2 = 20 * (470 / 150);
var probe = screenOf(h2, planeY, 0);
var tapsCover = 0, side = 3;
for (var t = 0; t < 9; t++) {
    var lx = Lp.x + (t % side - 1) * 10, lz = Lp.z + (Math.floor(t / side) - 1) * 10;
    var rr = run([squareObj(-150, 20)], 1, 0, 0, { x: lx, y: Lp.y, z: lz });
    if (masked(probe, rr.fills)) { tapsCover++; }
}
rows.push("小方块(投影半边 62.67)边缘点 9 灯位覆盖 tap 数 " + tapsCover + "(半影应在 1..8)");
check("半影:边缘点部分灯位覆盖", tapsCover > 0 && tapsCover < 9 ? 1 : 0, 1);
var rD1 = run([squareObj(-150, 20)], 1, 0, 0);
check("taps1 内侧(52.67)覆盖", masked(screenOf(h2 - 10, planeY, 0), rD1.fills) ? 1 : 0, 1);
check("taps1 外侧(72.67)不覆盖", masked(screenOf(h2 + 10, planeY, 0), rD1.fills) ? 1 : 0, 0);
check("taps9 alpha = 0.65/9", Math.abs(run([squareObj(-150, 20)], 9, 10, 0).st.alpha - 0.65 / 9) < 1e-9 ? 1 : 0, 1);
check("9 taps fill = 9 x 单 tap fill", run([squareObj(-150, 20)], 9, 10, 0).st.polys, 9 * rD1.st.polys);
// E. 大方块覆盖平台角
var rE = run([squareObj(-150, 200)], 1, 0, 0);
check("中等方块覆盖平台角 (240,170,240)", masked(screenOf(240, planeY, 240), rE.fills) ? 1 : 0, 1);
check("平台外(400,170,400)不被填(轮廓裁剪)", masked(screenOf(400, planeY, 400), rE.fills) ? 1 : 0, 0);
// F. 耗时:Fox 全预算 1 tap vs 9 taps
var t0 = Date.now(); run([fox], 1, 0, 0); var ms1 = Date.now() - t0;
var t1 = Date.now(); run([fox], 9, 10, 0); var ms9 = Date.now() - t1;
rows.push("Fox 全预算:1 tap " + ms1 + " ms,9 taps " + ms9 + " ms(约 9x)");
check("9 taps 耗时 >= 1 tap", ms9 >= ms1 ? 1 : 0, 1);
console.log(rows.join("\n"));
console.log("第2轮 " + pass + " PASS / " + fail + " FAIL");
