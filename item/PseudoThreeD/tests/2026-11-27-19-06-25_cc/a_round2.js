/**批次 A 第 2 轮:四边形平台(页面同款)重定基线 —— 引擎 vs 投影真值,多预算
 * selfSkip = 8(页面默认),网格 24,平台面中心 = 格中心(四边形面 faceGeom 用 pts[0..2] 重心)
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
// 四边形平台:centers = faceGeom 中心(pts[0..2] 重心)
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
function darkSet(budget, blockers) {
    var L = new P.Light();
    L.setAmbient({ color: "#ffffff", intensity: 0.35, on: true });
    L.setDir({ x: 0, y: -0.4, z: -1, color: "#ffffff", intensity: 0.65, on: false });
    L.addPoint({ x: Lp[0], y: Lp[1], z: Lp[2], color: "#ffffff", intensity: 1.5, radius: 900, on: true });
    L.enabled = true;
    L.setShadow({ on: true, dark: 0.65, dirShadow: false, maxFaces: budget, selfSkip: 8 });
    L.setBlockers(blockers);
    L.applyScene([plat]);
    var set = {};
    for (var i2 = 0; i2 < plat.surface.length; i2++) { if (plat.surface[i2].c === "rgb(31,31,31)") { set[i2] = 1; } }
    return set;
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
var rows = [];
var models = [["Fox", "Loader/models/Fox.glb", true], ["cow", "Loader/models/cow.obj", false], ["beast", "Loader/models/beast.obj", false]];
for (var mi = 0; mi < models.length; mi++) {
    var proxy = loadProxy(models[mi][1], models[mi][2]);
    var tr = extract(proxy), T = tr.length / 9;
    var truth = coneSet(tr, T);
    var t1 = Date.now(); var full = darkSet(1000000, [proxy]); var msFull = Date.now() - t1;
    var t2 = Date.now(); var b2000 = darkSet(2000, [proxy]); var ms2000 = Date.now() - t2;
    var t3 = Date.now(); var b500 = darkSet(500, [proxy]); var ms500 = Date.now() - t3;
    function diff(a, b) { var c = 0; for (var k in a) { if (!b[k]) { c++; } } return c; }
    rows.push(models[mi][0] + " 三角 " + T + " 投影真值 " + Object.keys(truth).length + " | 引擎全 " + Object.keys(full).length + "(" + msFull + " ms) 全漏判 " + diff(truth, full) + " 全多判 " + diff(full, truth) + " | budget2000 " + Object.keys(b2000).length + "(" + ms2000 + " ms) 多判 " + diff(b2000, truth) + " | budget500 " + Object.keys(b500).length + "(" + ms500 + " ms) 多判 " + diff(b500, truth));
}
console.log(rows.join("\n"));
return null;
