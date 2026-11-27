/**测试桩(无浏览器):加载引擎 4 文件 + light.js + Loader,构造白色平台与模型,提供三条阴影线路共用的场景与指标
 * 引擎文件与 lt_code.js 均不被修改;渲染不参与(只算 s.c 与耗时),深度图用 JS Float64Array
 * 世界坐标与引擎一致:x 右,y 下(平台在模型下方 = platY 正),z 远
 */
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");
const ENGINE_DIR = path.resolve(__dirname, "..", "..");
const FILES = ["core.js", "math.js", "objects.js", "renderer.js", "light.js", "Loader/objLoader.js", "Loader/glbLoader.js"];

function boot() {
    const canvas = { width: 800, height: 600, getContext: () => ({ arc: () => 1, fill: () => 1, moveTo: () => 1, lineTo: () => 1, stroke: () => 1, clearRect: () => 1, beginPath: () => 1, fillStyle: "", strokeStyle: "", globalAlpha: 1 }) };
    global.document = { body: {}, getElementById: () => canvas, createElement: () => canvas };
    global.window = global;
    global.lt_code = { variable: { width: 800, height: 600, currentDir: ENGINE_DIR, addRun: () => 1 }, newDom: () => canvas, getCtx: () => canvas, addChild: () => 1, init: () => 1 };
    for (const f of FILES) { vm.runInThisContext(fs.readFileSync(path.join(ENGINE_DIR, f), "utf8"), f); }
    const P = global.lt_code.PseudoThreeD;
    P.init(800, 600);
    P.setCamera(new P.vector3(0, 0, -300), new P.vector3(0, 0, 0));
    return P;
}

function bbox(P, model) {
    let minx = 1e9, maxx = -1e9, miny = 1e9, maxy = -1e9, minz = 1e9, maxz = -1e9;
    const v = model.points;
    for (let i = 0; i < v.length; i++) {
        if (v[i].x < minx) { minx = v[i].x; } if (v[i].x > maxx) { maxx = v[i].x; }
        if (v[i].y < miny) { miny = v[i].y; } if (v[i].y > maxy) { maxy = v[i].y; }
        if (v[i].z < minz) { minz = v[i].z; } if (v[i].z > maxz) { maxz = v[i].z; }
    }
    return Math.max(maxx - minx, maxy - miny, maxz - minz);
}
/**载入模型:scale 让最长边 = target;proxy = 未细分原始模型的阴影代理(注册后立刻注销 → 只当几何用,不渲染),selfOf = modelObj(模型不被自己的投影遮黑)
 */
function scene(P, file, isGlb, opts) {
    opts = opts || {};
    const target = opts.target == null ? 300 : opts.target;
    const raw = isGlb ? P.Loader.parseGlb(new Uint8Array(fs.readFileSync(path.join(ENGINE_DIR, file)))) : P.Loader.parseObj(fs.readFileSync(path.join(ENGINE_DIR, file), "utf8"));
    const s = target / bbox(P, raw);
    const modelObj = P.Loader.toTobject(raw, { scale: s, markers: false, maxTriangles: 0 });
    for (const sf of modelObj.surface) { sf.baseColor = sf.c; } /**基色记录(反复着色不叠乘,与页面 recordBase 同理)
 */
    const proxy = P.Loader.toTobject(raw, { scale: s, markers: false, maxTriangles: 0 });
    delete P.objects[proxy.UUID];
    proxy.selfOf = modelObj;
    return { raw: raw, modelObj: modelObj, proxy: proxy, scale: s };
}
/**白色平台:一个 Tobject + (n+1)²? 网格的 4 点 Tsurface;centers = 每格中心(逐格着色/查询的采样点)
 */
function platform(P, n, platY, size, color) {
    const plat = new P.Tobject(0, platY, 0, 0, 0, 0);
    const half = size / 2, step = size / n;
    const centers = [];
    for (let i = 0; i < n; i++) {
        for (let j = 0; j < n; j++) {
            const x0 = -half + i * step, x1 = -half + (i + 1) * step, z0 = -half + j * step, z1 = -half + (j + 1) * step;
            const sf = new P.Tsurface(plat.UUID, color, x0, 0, z0, x1, 0, z0, x1, 0, z1, x0, 0, z1);
            sf.baseColor = color;
            plat.surface.push(sf);
            centers.push(-half + (i + 0.5) * step, platY, -half + (j + 0.5) * step);
        }
    }
    return { plat: plat, centers: centers, n: n, size: size, platY: platY };
}
/**把 Tobject 的三角变换到世界坐标(9 float 一个三角),供射线/光栅共用
 */
function extractWorld(P, obj) {
    const out = [];
    const ss = obj.surface;
    for (let j = 0; j < ss.length; j++) {
        const pts = ss[j].points;
        const a = P.applyMap(obj, pts[0]), b = P.applyMap(obj, pts[1]), c = P.applyMap(obj, pts[2]);
        out.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
    }
    return Float64Array.from(out);
}
/**把 proxy 的 transform 复制成 modelObj 的(每帧同步,与页面 syncShadowProxy 一致)
 */
function syncProxy(proxy, modelObj) {
    const a = proxy.transform, b = modelObj.transform;
    a.scale.x = b.scale.x; a.scale.y = b.scale.y; a.scale.z = b.scale.z;
    a.eulerAngle.x = b.eulerAngle.x; a.eulerAngle.y = b.eulerAngle.y; a.eulerAngle.z = b.eulerAngle.z;
    a.position.x = b.position.x; a.position.y = b.position.y; a.position.z = b.position.z;
}
/**点光源列表(与页面 UI 语义一致:强度、半径、启用)
 */
function lights(L, positions) {
    L.clear();
    for (const p of positions) {
        L.addPoint({ x: p[0], y: p[1], z: p[2], color: "#ffffff", intensity: 1.5, radius: 600, on: true });
    }
}
function makeLight(P) {
    const L = new P.Light();
    L.setAmbient({ color: "#ffffff", intensity: 0.35, on: true });
    L.setDir({ x: 0, y: -0.4, z: -1, color: "#ffffff", intensity: 0.65, on: false });
    L.enabled = true;
    return L;
}
/**平台暗格集合(被完全遮 = 基色乘 (1-dark) 后的色)
 */
function darkSet(plat, dark) {
    const want = (255 * 0.35 * (1 - dark)) | 0;
    const key = "rgb(" + want + "," + want + "," + want + ")";
    const set = new Set();
    for (let i = 0; i < plat.surface.length; i++) { if (plat.surface[i].c === key) { set.add(i); } }
    return { set: set, key: key };
}
module.exports = { boot: boot, scene: scene, platform: platform, extractWorld: extractWorld, syncProxy: syncProxy, lights: lights, makeLight: makeLight, darkSet: darkSet, ENGINE_DIR: ENGINE_DIR };
