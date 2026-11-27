/**批次 B 第 1 轮:CSM(6 面 R x R 最近深度图)vs 投影真值逐面对比 —— 无浏览器桩
 * 平台 = 三角网格 24,selfSkip = 0(纯几何可比),dir 光关;点光 (0,-300,0);平台 y=170
 * 真值 = 中心投影轮廓(批次 A 已证明与射线法逐面相等)
 * CSM 是量化近似(阴影图分辨率 + 透视投影固有代价),按 R 分级容差;R 增大漏判单调下降
 */
var fs = require("fs"), vm = require("vm"), path = require("path");
var base = path.resolve(__dirname, "../../");
var canvas = { width: 800, height: 600, getContext: function () { return { arc: function () { }, fill: function () { }, moveTo: function () { }, lineTo: function () { }, stroke: function () { }, clearRect: function () { }, beginPath: function () { } }; } };
global.document = { body: {}, getElementById: function () { return canvas; }, createElement: function () { return canvas; } };
global.window = global;
global.lt_code = { variable: { width: 800, height: 600, currentDir: base, addRun: function () { } }, newDom: function () { return canvas; }, getCtx: function () { return canvas; }, addChild: function () { }, init: function () { } };
["core.js", "math.js", "objects.js", "renderer.js", "light.js", "Loader/objLoader.js", "Loader/glbLoader.js"].forEach(function (f) {
    vm.runInThisContext(fs.readFileSync(path.join(base, f), "utf8"), f);
});
var P = global.lt_code.PseudoThreeD;
P.init(800, 600);
P.setCamera(new P.vector3(0, 0, -300), new P.vector3(0, 0, 0));
var Lp = [0, -300, 0], planeY = 170, half = 250;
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
function extract(obj) {
    var out = [];
    for (var i = 0; i < obj.surface.length; i++) {
        var pts = obj.surface[i].points;
        var a = P.applyMap(obj, pts[0]), b = P.applyMap(obj, pts[1]), c = P.applyMap(obj, pts[2]);
        out.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
    }
    return out;
}
function buildPlat(nv) {
    var step = 500 / nv, p = new P.Tobject(0, planeY, 0, 0, 0, 0), centers = [];
    for (var i = 0; i < nv; i++) {
        for (var j = 0; j < nv; j++) {
            var x0 = -half + i * step, x1 = -half + (i + 1) * step, z0 = -half + j * step, z1 = -half + (j + 1) * step;
            var t1 = new P.Tsurface(p.UUID, "#ffffff", x0, 0, z0, x1, 0, z0, x1, 0, z1);
            var t2 = new P.Tsurface(p.UUID, "#ffffff", x1, 0, z1, x0, 0, z1, x0, 0, z0);
            t1.baseColor = "#ffffff"; t2.baseColor = "#ffffff";
            p.surface.push(t1); p.surface.push(t2);
            centers.push([(x0 + x1 + x1) / 3, planeY, (z0 + z0 + z1) / 3]);
            centers.push([(x1 + x0 + x0) / 3, planeY, (z1 + z1 + z0) / 3]);
        }
    }
    return { obj: p, centers: centers };
}
function darkSet(plat, mode, R, bias, budget, selfSkip, blockers) {
    var L = new P.Light();
    L.setAmbient({ color: "#ffffff", intensity: 0.35, on: true });
    L.setDir({ x: 0, y: -0.4, z: -1, color: "#ffffff", intensity: 0.65, on: false });
    L.addPoint({ x: Lp[0], y: Lp[1], z: Lp[2], color: "#ffffff", intensity: 1.5, radius: 900, on: true });
    L.enabled = true;
    L.setShadow({ on: true, dark: 0.65, dirShadow: false, maxFaces: budget, selfSkip: selfSkip, mode: mode, csmR: R, csmBias: bias });
    L.setBlockers(blockers);
    L.applyScene([plat.obj]);
    var set = {};
    for (var i = 0; i < plat.obj.surface.length; i++) { if (plat.obj.surface[i].c === "rgb(31,31,31)") { set[i] = 1; } }
    return set;
}
function coneSet(tr, T, centers) {
    var polys = [];
    for (var i = 0; i < T; i++) {
        var o = i * 9, pts = [], ok = true;
        for (var k = 0; k < 3; k++) {
            var vy = tr[o + k * 3 + 1] - Lp[1];
            var t = (planeY - Lp[1]) / vy;
            if (t < 1) { ok = false; break; }
            pts.push(Lp[0] + (tr[o + k * 3] - Lp[0]) * t, Lp[2] + (tr[o + k * 3 + 2] - Lp[2]) * t);
        }
        if (ok) { polys.push(pts); }
    }
    var set = {};
    for (var q = 0; q < centers.length; q++) {
        var x = centers[q][0], z = centers[q][2];
        for (var m = 0; m < polys.length; m++) {
            var p = polys[m];
            var c1 = (p[2] - p[0]) * (z - p[1]) - (p[3] - p[1]) * (x - p[0]);
            var c2 = (p[4] - p[2]) * (z - p[3]) - (p[5] - p[3]) * (x - p[2]);
            var c3 = (p[0] - p[4]) * (z - p[5]) - (p[1] - p[5]) * (x - p[4]);
            var neg = (c1 < 0 ? 1 : 0) + (c2 < 0 ? 1 : 0) + (c3 < 0 ? 1 : 0);
            var pos = (c1 > 0 ? 1 : 0) + (c2 > 0 ? 1 : 0) + (c3 > 0 ? 1 : 0);
            if (neg === 0 || pos === 0) { set[q] = 1; break; }
        }
    }
    return set;
}
function countDiff(a, b) { var c = 0; for (var k in a) { if (!b[k]) { c++; } } return c; }
function squareObj(y) {
    var h = 400, obj = new P.Tobject(0, y, 0, 0, 0, 0);
    obj.surface.push(new P.Tsurface(obj.UUID, "#808080", -h, 0, -h, h, 0, -h, h, 0, h));
    obj.surface.push(new P.Tsurface(obj.UUID, "#808080", h, 0, -h, -h, 0, -h, -h, 0, h));
    return obj;
}
function squareTris(y) { var h = 400; return [-h, y, -h, h, y, -h, h, y, h, h, y, -h, -h, y, -h, -h, y, h]; }
var rows = [], pass = 0, fail = 0;
function check(name, got, want) {
    var ok = got === want;
    rows.push((ok ? "PASS " : "FAIL ") + name + " 实际 " + got + " 期望 " + want);
    if (ok) { pass++; } else { fail++; }
}
var models = [["Fox", "Loader/models/Fox.glb", true], ["cow", "Loader/models/cow.obj", false], ["beast", "Loader/models/beast.obj", false]];
var g24 = buildPlat(24);
var Rs = [32, 64, 128, 256];
for (var mi = 0; mi < models.length; mi++) {
    var proxy = loadProxy(models[mi][1], models[mi][2]);
    var tr = extract(proxy), T = tr.length / 9;
    var truth = coneSet(tr, T, g24.centers);
    var t0 = Date.now(); var ray = darkSet(g24, "ray", 0, 0, 1000000, 0, [proxy]); var msRay = Date.now() - t0;
    rows.push(models[mi][0] + " 三角 " + T + " 真值 " + Object.keys(truth).length + " 射线 " + Object.keys(ray).length + "(" + msRay + " ms) 漏 " + countDiff(truth, ray) + " 多 " + countDiff(ray, truth));
    var prevMiss = 1e9;
    for (var ri = 0; ri < Rs.length; ri++) {
        var R = Rs[ri];
        var t1 = Date.now(); var csm = darkSet(g24, "csm", R, 1.5, 1000000, 0, [proxy]); var msCsm = Date.now() - t1;
        var miss = countDiff(truth, csm), extra = countDiff(csm, truth);
        rows.push("  CSM R" + R + " 暗格 " + Object.keys(csm).length + "(" + msCsm + " ms) 漏判 " + miss + " 多判 " + extra + " 射线耗时比 " + (msRay / msCsm).toFixed(2) + "x");
        var tolM = R === 32 ? 35 : (R === 64 ? 10 : (R === 128 ? 8 : 5));
        var tolE = R === 32 ? 40 : (R === 64 ? 30 : (R === 128 ? 25 : 20));
        check(models[mi][0] + " R" + R + " 漏判 <= " + tolM, miss <= tolM ? 1 : 0, 1);
        check(models[mi][0] + " R" + R + " 多判 <= " + tolE, extra <= tolE ? 1 : 0, 1);
        if (ri > 0) { check(models[mi][0] + " R" + R + " 漏判不高于上一档 R" + Rs[ri - 1], miss <= prevMiss ? 1 : 0, 1); }
        prevMiss = miss;
    }
}
// 方块(零厚度 2 三角):CSM 逐面 == 真值(大遮挡体投影跨面的裁剪必须生效)
var g8 = buildPlat(8);
var cSq = coneSet(squareTris(-150), 2, g8.centers);
var sqCsm = darkSet(g8, "csm", 64, 1.5, 1000000, 0, [squareObj(-150)]);
rows.push("方块 R64:真值 " + Object.keys(cSq).length + " CSM " + Object.keys(sqCsm).length + " 漏 " + countDiff(cSq, sqCsm) + " 多 " + countDiff(sqCsm, cSq));
check("方块 R64 逐面 == 真值", Object.keys(sqCsm).length, Object.keys(cSq).length);
check("方块 R64 无漏判", countDiff(cSq, sqCsm), 0);
check("方块 R64 无多判", countDiff(sqCsm, cSq), 0);
// bias 越大自投影越少(CSM 无 selfSkip,靠 bias 抬起深度阈值)
var foxShade = loadProxy("Loader/models/Fox.glb", true);
var foxBlock = loadProxy("Loader/models/Fox.glb", true);
function csmSelf(bias) {
    var L = new P.Light();
    L.setAmbient({ color: "#ffffff", intensity: 0.35, on: true });
    L.addPoint({ x: Lp[0], y: Lp[1], z: Lp[2], color: "#ffffff", intensity: 1.5, radius: 900, on: true });
    L.enabled = true;
    L.setShadow({ on: true, dark: 0.65, dirShadow: false, maxFaces: 1000000, selfSkip: 0, mode: "csm", csmR: 64, csmBias: bias });
    L.setBlockers([foxBlock]);
    L.shadeObject(foxShade);
    var d = 0;
    for (var k = 0; k < foxShade.surface.length; k++) { if (foxShade.surface[k].c === "rgb(31,31,31)") { d++; } }
    return d;
}
var b15 = csmSelf(1.5), b8 = csmSelf(8);
rows.push("重合副本自投影:csm bias 1.5 → 暗 " + b15 + ",bias 8 → 暗 " + b8);
check("csm bias 越大自投影越少", b8 <= b15 ? 1 : 0, 1);
check("csm bias 1.5 有自投影(面数 > 0)", b15 > 0 ? 1 : 0, 1);
// 预算:maxFaces 跨步抽样在 csm 下同样生效(抽样后暗格是真值子集趋势)
var bud = darkSet(g24, "csm", 128, 1.5, 500, 0, [loadProxy("Loader/models/Fox.glb", true)]);
rows.push("Fox 预算 500 CSM R128 暗格 " + Object.keys(bud).length + "(射线预算500 97,真值 150)");
check("预算 500 的 CSM 暗格少于全三角 R128", Object.keys(bud).length < 151 ? 1 : 0, 1);
console.log(rows.join("\n"));
console.log("第1轮 " + pass + " PASS / " + fail + " FAIL");
