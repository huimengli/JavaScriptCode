/**批次 A 第 1 轮:rayHit(平面法线求交 + Gram 重心)数学验证 —— 无浏览器桩
 * 平台面 = 三角形(每格 2 个),着色中心 = faceGeom 的 pts[0..2] 重心(与引擎一致)
 * 真值 = 独立实现:以灯为投影中心把遮挡三角投到接收平面(轮廓),2D 点内三角判定
 *   —— 与引擎的射线-三角求交是两条完全独立实现,逐面集合应严格相等
 * selfSkip = 0(纯几何);dirShadow 关;点光源 (0,-300,0);平台 y = 170
 * 全点光被挡 → 面色 = 基色 x ambient(0.35) x (1-dark 0.65) = rgb(31,31,31)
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
/**平台:n x n 方格,每格 2 个三角面(法线朝 -y);centers = 每个面的 faceGeom 中心 */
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
function darkSet(plat, budget, selfSkip, blockers, lights) {
    var L = new P.Light();
    L.setAmbient({ color: "#ffffff", intensity: 0.35, on: true });
    L.setDir({ x: 0, y: -0.4, z: -1, color: "#ffffff", intensity: 0.65, on: false });
    var ls = lights == null ? [Lp] : lights;
    for (var i = 0; i < ls.length; i++) {
        L.addPoint({ x: ls[i][0], y: ls[i][1], z: ls[i][2], color: "#ffffff", intensity: 1.5, radius: 900, on: true });
    }
    L.enabled = true;
    L.setShadow({ on: true, dark: 0.65, dirShadow: false, maxFaces: budget, selfSkip: selfSkip });
    L.setBlockers(blockers);
    L.applyScene([plat.obj]);
    var set = {};
    for (var i = 0; i < plat.obj.surface.length; i++) { if (plat.obj.surface[i].c === "rgb(31,31,31)") { set[i] = 1; } }
    return set;
}
/**独立真值:以灯为投影中心,把遮挡三角投到接收平面(中心投影轮廓),2D 点内三角判定 */
function coneSet(tr, T, centers, light) {
    var L2 = light == null ? Lp : light;
    var polys = [];
    for (var i = 0; i < T; i++) {
        var o = i * 9, pts = [], ok = true;
        for (var k = 0; k < 3; k++) {
            var vy = tr[o + k * 3 + 1] - L2[1];
            var t = (planeY - L2[1]) / vy;
            // 遮挡体必须在灯与接收面之间:顶点落在灯->平面连线的延长之外(t >= 1)才算遮蔽
            if (t < 1) { ok = false; break; }
            pts.push(L2[0] + (tr[o + k * 3] - L2[0]) * t, L2[2] + (tr[o + k * 3 + 2] - L2[2]) * t);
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
function squareTris(y) {
    var h = 400;
    return [-h, y, -h, h, y, -h, h, y, h, h, y, -h, -h, y, -h, -h, y, h];
}
function squareObj(y) {
    var h = 400, obj = new P.Tobject(0, y, 0, 0, 0, 0);
    obj.surface.push(new P.Tsurface(obj.UUID, "#808080", -h, 0, -h, h, 0, -h, h, 0, h));
    obj.surface.push(new P.Tsurface(obj.UUID, "#808080", h, 0, -h, -h, 0, -h, -h, 0, h));
    return obj;
}
function countDiff(a, b) { var c = 0; for (var k in a) { if (!b[k]) { c++; } } return c; }
var pass = 0, fail = 0, out = [];
function check(name, got, want) {
    var ok = got === want;
    out.push((ok ? "PASS " : "FAIL ") + name + " 实际 " + got + " 期望 " + want);
    if (ok) { pass++; } else { fail++; }
}
// 1) 方块在灯与平台之间(网格 8 = 128 面)
var g8 = buildPlat(8);
var cSq = coneSet(squareTris(-150), 2, g8.centers);
var eSq = darkSet(g8, 1000000, 0, [squareObj(-150)]);
out.push("方块(灯与平台之间,grid8 128 面)投影真值 " + Object.keys(cSq).length + " 引擎 " + Object.keys(eSq).length);
check("方块 逐面集合一致(引擎多判)", countDiff(eSq, cSq), 0);
check("方块 逐面集合一致(引擎漏判)", countDiff(cSq, eSq), 0);
// 2) 方块在平台下方(光源反方向)
var cSq2 = coneSet(squareTris(300), 2, g8.centers);
var eSq2 = darkSet(g8, 1000000, 0, [squareObj(300)]);
check("方块(平台下方)投影真值", Object.keys(cSq2).length, 0);
check("方块(平台下方)引擎", Object.keys(eSq2).length, 0);
// 3) 三模型 grid24(1152 面)
var g24 = buildPlat(24);
var report = [];
var models = [["Fox", "Loader/models/Fox.glb", true], ["cow", "Loader/models/cow.obj", false], ["beast", "Loader/models/beast.obj", false]];
for (var mi = 0; mi < models.length; mi++) {
    var name = models[mi][0], file = models[mi][1], isGlb = models[mi][2];
    var proxy = loadProxy(file, isGlb);
    var tr = extract(proxy), T = tr.length / 9;
    var t0 = Date.now(); var truth = coneSet(tr, T, g24.centers); var msTruth = Date.now() - t0;
    var t1 = Date.now(); var eng = darkSet(g24, 1000000, 0, [proxy]); var msEng = Date.now() - t1;
    var best = 0, bestD = 1e18;
    for (var q2 = 0; q2 < g24.centers.length; q2++) {
        var dd = g24.centers[q2][0] * g24.centers[q2][0] + g24.centers[q2][2] * g24.centers[q2][2];
        if (dd < bestD) { bestD = dd; best = q2; }
    }
    check(name + " 逐面集合一致(引擎多判)", countDiff(eng, truth), 0);
    check(name + " 逐面集合一致(引擎漏判)", countDiff(truth, eng), 0);
    check(name + " 平台中心面颜色与投影真值一致", g24.obj.surface[best].c, truth[best] ? "rgb(31,31,31)" : "rgb(255,255,255)");
    var bud = darkSet(g24, 500, 0, [proxy]);
    check(name + " 预算500抽样为真值子集(多判)", countDiff(bud, truth), 0);
    report.push(name + " 三角 " + T + " 面 " + g24.obj.surface.length + " 投影真值 " + Object.keys(truth).length + "(" + msTruth + " ms) 引擎全 " + Object.keys(eng).length + "(" + msEng + " ms) 预算500 " + Object.keys(bud).length);
}
// 4) 双光源:一盏被方块挡、一盏在平台下方不被挡 → 不该全暗(全暗要求所有点光都被挡)
var g8b = buildPlat(8);
var two = darkSet(g8b, 1000000, 0, [squareObj(-150)], [[0, -300, 0], [0, 400, 0]]);
check("双光源(一盏被挡一盏未被挡)全暗面数", Object.keys(two).length, 0);
// 5) selfSkip:遮挡体用与模型重合的另一份副本(不被 skip 跳过)
var foxShade = loadProxy("Loader/models/Fox.glb", true);
var foxBlock = loadProxy("Loader/models/Fox.glb", true);
function selfDark(selfSkip) {
    var L = new P.Light();
    L.setAmbient({ color: "#ffffff", intensity: 0.35, on: true });
    L.addPoint({ x: Lp[0], y: Lp[1], z: Lp[2], color: "#ffffff", intensity: 1.5, radius: 900, on: true });
    L.enabled = true;
    L.setShadow({ on: true, dark: 0.65, dirShadow: false, maxFaces: 1000000, selfSkip: selfSkip });
    L.setBlockers([foxBlock]);
    L.shadeObject(foxShade);
    var d = 0;
    for (var k = 0; k < foxShade.surface.length; k++) { if (foxShade.surface[k].c === "rgb(31,31,31)") { d++; } }
    return d;
}
var d0 = selfDark(0), d8 = selfDark(8);
out.push("重合副本当遮挡体:selfSkip 0 压暗 " + d0 + " 面,selfSkip 8 压暗 " + d8 + " 面");
check("selfSkip 0:自投影压暗(面数 > 0)", d0 > 0 ? 1 : 0, 1);
check("selfSkip 8 少于 selfSkip 0(自交不算)", d8 < d0 ? 1 : 0, 1);
console.log(out.join("\n"));
console.log(report.join("\n"));
console.log("第1轮 " + pass + " PASS / " + fail + " FAIL");
