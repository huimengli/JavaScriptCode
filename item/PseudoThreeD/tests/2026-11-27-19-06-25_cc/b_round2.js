/**批次 B 第 2 轮:四边形平台(页面同款 selfSkip 8,dir 光关,计数 rgb(31,31,31))
 * 基线 = 批次 A 第 2 轮的射线法:Fox 75 / cow 127 / beast 110(全预算,逐面 0 漏 0 多)
 * CSM 在页面默认预算 2000 与全预算下对比该基线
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
var Lp = [0, -300, 0], planeY = 170, half = 250, n = 24, step = 500 / n;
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
var plat = new P.Tobject(0, planeY, 0, 0, 0, 0), centers = [];
for (var i = 0; i < n; i++) {
    for (var j = 0; j < n; j++) {
        var x0 = -half + i * step, x1 = -half + (i + 1) * step, z0 = -half + j * step, z1 = -half + (j + 1) * step;
        var sf = new P.Tsurface(plat.UUID, "#ffffff", x0, 0, z0, x1, 0, z0, x1, 0, z1, x0, 0, z1);
        sf.baseColor = "#ffffff";
        plat.surface.push(sf);
        centers.push([(x0 + x1 + x1) / 3, planeY, (z0 + z0 + z1) / 3]);
    }
}
function shade(mode, R, bias, budget, blockers) {
    var L = new P.Light();
    L.setAmbient({ color: "#ffffff", intensity: 0.35, on: true });
    L.setDir({ x: 0, y: -0.4, z: -1, color: "#ffffff", intensity: 0.65, on: false });
    L.addPoint({ x: Lp[0], y: Lp[1], z: Lp[2], color: "#ffffff", intensity: 1.5, radius: 900, on: true });
    L.enabled = true;
    L.setShadow({ on: true, dark: 0.65, dirShadow: false, maxFaces: budget, selfSkip: 8, mode: mode, csmR: R, csmBias: bias });
    L.setBlockers(blockers);
    L.applyScene([plat]);
    var set = {};
    for (var i2 = 0; i2 < plat.surface.length; i2++) { if (plat.surface[i2].c === "rgb(31,31,31)") { set[i2] = 1; } }
    return { set: set, stats: L.shadowStats() };
}
function coneSet(tr, T) {
    var polys = [];
    for (var i3 = 0; i3 < T; i3++) {
        var o = i3 * 9, pts = [], ok = true;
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
function diff(a, b) { var c = 0; for (var k in a) { if (!b[k]) { c++; } } return c; }
var rows = [], pass = 0, fail = 0;
function check(name, got, want) {
    var ok = got === want;
    rows.push((ok ? "PASS " : "FAIL ") + name + " 实际 " + got + " 期望 " + want);
    if (ok) { pass++; } else { fail++; }
}
var baseLine = { Fox: 75, cow: 127, beast: 110 };
var models = [["Fox", "Loader/models/Fox.glb", true], ["cow", "Loader/models/cow.obj", false], ["beast", "Loader/models/beast.obj", false]];
for (var mi = 0; mi < models.length; mi++) {
    var proxy = loadProxy(models[mi][1], models[mi][2]);
    var tr = extract(proxy), T = tr.length / 9;
    var truth = coneSet(tr, T);
    var t1 = Date.now(); var rayFull = shade("ray", 0, 0, 1000000, [proxy]); var msRay = Date.now() - t1;
    var t2 = Date.now(); var ray2000 = shade("ray", 0, 0, 2000, [proxy]); var msRay2 = Date.now() - t2;
    rows.push(models[mi][0] + " 三角 " + T + " 真值 " + Object.keys(truth).length + " | 射线全 " + Object.keys(rayFull.set).length + "(" + msRay + " ms) 基线 " + baseLine[models[mi][0]] + " | 射线budget2000 " + Object.keys(ray2000.set).length + "(" + msRay2 + " ms)");
    check(models[mi][0] + " 射线全预算 == 基线", Object.keys(rayFull.set).length, baseLine[models[mi][0]]);
    var prevMiss = 1e9;
    var Rs = [64, 128, 256];
    for (var ri = 0; ri < Rs.length; ri++) {
        var R = Rs[ri];
        var t3 = Date.now(); var csm = shade("csm", R, 1.5, 1000000, [proxy]); var msC = Date.now() - t3;
        var miss = diff(truth, csm.set), extra = diff(csm.set, truth);
        rows.push("  CSM R" + R + " 全预算 暗格 " + Object.keys(csm.set).length + "(" + msC + " ms) 漏 " + miss + " 多 " + extra + " 射线比 " + (msRay / msC).toFixed(2) + "x stats.tri " + csm.stats.tri + " mode " + csm.stats.mode);
        var tolM = R === 64 ? 10 : (R === 128 ? 8 : 5);
        check(models[mi][0] + " R" + R + " 漏判 <= " + tolM, miss <= tolM ? 1 : 0, 1);
        check(models[mi][0] + " R" + R + " 暗格数与基线差 <= 30", Math.abs(Object.keys(csm.set).length - baseLine[models[mi][0]]) <= 30 ? 1 : 0, 1);
        // 量化近似的漏判随 R 增大单调下降(R256 允许 +1 的光栅化抖动)
        if (ri > 0) { check(models[mi][0] + " R" + R + " 漏判不高于上一档+1", miss <= prevMiss + 1 ? 1 : 0, 1); }
        prevMiss = miss;
    }
    // 页面默认预算 2000(小三角模型不受预算影响,大模型跨步抽样)
    var t4 = Date.now(); var csm2000 = shade("csm", 128, 1.5, 2000, [proxy]); var ms4 = Date.now() - t4;
    rows.push("  CSM R128 budget2000 暗格 " + Object.keys(csm2000.set).length + "(" + ms4 + " ms) stats.tri " + csm2000.stats.tri + " 射线budget2000 " + Object.keys(ray2000.set).length + "(" + msRay2 + " ms)");
    check(models[mi][0] + " R128 budget2000 暗格 > 0(阴影可见)", Object.keys(csm2000.set).length > 0 ? 1 : 0, 1);
    check(models[mi][0] + " R128 budget2000 不漏判(与基线比) <= 60", Math.abs(Object.keys(csm2000.set).length - baseLine[models[mi][0]]) <= 60 ? 1 : 0, 1);
}
// 模式开关可逆:同一 Light 实例先 csm 后 ray,射线结果回到基线
var fox = loadProxy("Loader/models/Fox.glb", true);
var L2 = new P.Light();
L2.setAmbient({ color: "#ffffff", intensity: 0.35, on: true });
L2.setDir({ x: 0, y: -0.4, z: -1, color: "#ffffff", intensity: 0.65, on: false });
L2.addPoint({ x: Lp[0], y: Lp[1], z: Lp[2], color: "#ffffff", intensity: 1.5, radius: 900, on: true });
L2.setShadow({ on: true, dark: 0.65, dirShadow: false, maxFaces: 1000000, selfSkip: 8, mode: "csm", csmR: 128, csmBias: 1.5 });
L2.setBlockers([fox]);
L2.applyScene([plat]);
var c1 = 0;
for (var k1 = 0; k1 < plat.surface.length; k1++) { if (plat.surface[k1].c === "rgb(31,31,31)") { c1++; } }
L2.setShadow({ mode: "ray" });
L2.applyScene([plat]);
var c2 = 0;
for (var k2 = 0; k2 < plat.surface.length; k2++) { if (plat.surface[k2].c === "rgb(31,31,31)") { c2++; } }
rows.push("模式切换:先 csm R128 暗 " + c1 + " → 切回 ray 暗 " + c2 + "(基线 75)");
check("切回 ray 回到基线 75", c2, 75);
check("stats.mode 反映当前模式", L2.shadowStats().mode, "ray");
console.log(rows.join("\n"));
console.log("第2轮 " + pass + " PASS / " + fail + " FAIL");