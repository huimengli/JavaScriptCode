/**PseudoThreeD光源模块(Canvas2D painter 逐面着色:环境光 + 方向光 + 点光源)
 * 引擎 renderer 只用 s.c 填充三角面,本模块的工作是算出每个面的最终色并写回 s.c(引擎 4 文件不需要改动)
 * 世界坐标与引擎一致(x 右,y 下,z 远);法线由面的 3 个世界顶点叉积得到
 * 用法:var L = new lt_code.PseudoThreeD.Light(); L.setAmbient / setDir / addPoint / remove / clear;每帧 L.applyScene(targets) 后 render()
 */
var LIGHT_NAMED = { red: [255, 0, 0], green: [0, 255, 0], blue: [0, 0, 255], white: [255, 255, 255], black: [0, 0, 0], yellow: [255, 255, 0], orange: [255, 165, 0], purple: [128, 0, 128], gray: [128, 128, 128], cyan: [0, 255, 255] };

lt_code.PseudoThreeD.Light = class {
    /**默认:环境光白 0.35;方向光 (0,-0.4,-1) 0.65;无点光源;双面受光;因子上限 1.6
     */
    constructor() {
        this.ambient = { color: "#ffffff", intensity: 0.35, on: true };
        this.dir = { x: 0, y: -0.4, z: -1, color: "#ffffff", intensity: 0.65, on: true };
        /**点光源列表 {id,x,y,z,color,intensity,radius,on,name}*/
        this.points = [];
        /**true=背面也受光(用 |N·L|);false=只正面(N·L 负值记 0)*/
        this.twoSided = true;
        /**逐通道受光因子的上限(防过曝)*/
        this.maxFactor = 1.6;
        /**总开关:false 时 applyScene 不动任何颜色*/
        this.enabled = true;
        this.dirty = true;
        this.nextId = 1;
        /**阴影:{on 开关;dark 阴影浓度(全部点光被挡时环境/方向乘 1-dark);dirShadow 方向光也做遮挡测试;maxFaces 遮挡三角预算(跨步抽样)}*/
        this.shadow = { on: true, dark: 0.65, dirShadow: true, maxFaces: 2000, selfSkip: 8, mode: "ray", csmR: 64, csmBias: 1.5 };
        /**遮挡体:来源对象(每帧 setBlockers 传入)与世界三角+包围盒缓存*/
        this._blockersRaw = null;
        this._blockers = [];
        /**最近一次 factorsCore 是否处于"所有点光源都被挡"的阴影态*/
        this._lastBlocked = false;
        /**本帧统计 {faces 参与着色面, blocked 阴影面, tri 遮挡三角}*/
        this._stats = { faces: 0, blocked: 0, tri: 0 };
        this._amb = null;
        this._dirN = null;
        this._dirCol = null;
        this._pts = [];
    }

    /**解析颜色:red / #rgb / #rrggbb / rgb(r,g,b) -> [r,g,b](0~255),未知返回白色*/
    parseColor(c) {
        if (c == null) { return [255, 255, 255]; }
        if (typeof (c) === "object") { return [c.r == null ? 255 : c.r, c.g == null ? 255 : c.g, c.b == null ? 255 : c.b]; }
        var s = String(c).trim();
        var m = s.match(/^#([0-9a-fA-F]{3})$/);
        if (m) { return [parseInt(m[1].charAt(0) + m[1].charAt(0), 16), parseInt(m[1].charAt(1) + m[1].charAt(1), 16), parseInt(m[1].charAt(2) + m[1].charAt(2), 16)]; }
        m = s.match(/^#([0-9a-fA-F]{6})$/);
        if (m) { return [parseInt(m[1].substr(0, 2), 16), parseInt(m[1].substr(2, 2), 16), parseInt(m[1].substr(4, 2), 16)]; }
        m = s.match(/^rgba?\s*\(\s*([0-9.]+)\s*,\s*([0-9.]+)\s*,\s*([0-9.]+)/);
        if (m) { return [parseFloat(m[1]), parseFloat(m[2]), parseFloat(m[3])]; }
        return LIGHT_NAMED[s.toLowerCase()] || [255, 255, 255];
    }

    /**夹到 0~255(取整)*/
    clamp255(v) {
        if (v < 0) { return 0; }
        if (v > 255) { return 255; }
        return Math.round(v);
    }

    /**颜色乘以强度 -> 逐通道因子(0~1 量级)*/
    scaleColor(col, intensity) {
        return [col[0] / 255 * intensity, col[1] / 255 * intensity, col[2] / 255 * intensity];
    }

    /**归一化方向向量;零向量返回 null*/
    norm3(x, y, z) {
        var len = Math.sqrt(x * x + y * y + z * z);
        if (len <= 0) { return null; }
        return { x: x / len, y: y / len, z: z / len };
    }

    /**把光源缓存与遮挡三角重算(光源/遮挡体参数改动后自动调用;dirty=false 时直接复用缓存)*/
    prep() {
        if (!this.dirty) { return; }
        this._amb = this.ambient.on ? this.scaleColor(this.parseColor(this.ambient.color), this.ambient.intensity) : null;
        this._dirN = null;
        this._dirCol = null;
        if (this.dir.on) {
            this._dirN = this.norm3(this.dir.x, this.dir.y, this.dir.z);
            if (this._dirN == null) { this._dirN = { x: 0, y: 0, z: -1 }; }
            this._dirCol = this.scaleColor(this.parseColor(this.dir.color), this.dir.intensity);
        }
        var out = [];
        for (var i = 0; i < this.points.length; i++) {
            var p = this.points[i];
            if (!p.on) { continue; }
            out.push({ id: p.id, x: p.x, y: p.y, z: p.z, r: p.radius > 0 ? p.radius : 1e6, col: this.scaleColor(this.parseColor(p.color), p.intensity) });
        }
        this._pts = out;
        if (this._blockersRaw != null && this._blockersRaw.length > 0) { this.prepBlockers(); }
        else { this._blockers = []; }
        // 立方体阴影图(CSM):每个点光源一张 6 面 R x R 最近深度图,查询 O(1);只在 mode=csm 时构建
        if (this.shadow.mode === "csm" && this._blockers.length > 0) { this.prepCsm(); }
        else { this._csm = null; }
        this.dirty = false;
    }

    /**设置阴影参数(on/dark/dirShadow/maxFaces 可省)*/
    setShadow(opts) {
        if (opts.on != null) { this.shadow.on = opts.on; }
        if (opts.dark != null) { this.shadow.dark = opts.dark; }
        if (opts.dirShadow != null) { this.shadow.dirShadow = opts.dirShadow; }
        if (opts.maxFaces != null) { this.shadow.maxFaces = opts.maxFaces; }
        if (opts.selfSkip != null) { this.shadow.selfSkip = opts.selfSkip; }
        if (opts.mode != null) { this.shadow.mode = opts.mode === "csm" ? "csm" : "ray"; }
        if (opts.csmR != null) { this.shadow.csmR = opts.csmR > 0 ? opts.csmR : 64; }
        if (opts.csmBias != null) { this.shadow.csmBias = opts.csmBias; }
        this.dirty = true;
        return this.shadow;
    }

    /**设置遮挡体对象列表(Tobject 数组;模型每帧 transform 变化,所以每帧传入)*/
    setBlockers(list) {
        this._blockersRaw = list == null ? null : list;
        this.dirty = true;
        return this._blockersRaw == null ? 0 : this._blockersRaw.length;
    }

    /**把遮挡体对象的世界三角(带包围盒)缓存进内存;maxFaces 用跨步抽样(等距抽面)控制开销
     * 遮挡体用未细分的原始模型最划算:细分只提高取色分辨率,遮挡测试不需要那么多面
     */
    prepBlockers() {
        var PTD = lt_code.PseudoThreeD;
        var raw = this._blockersRaw, out = [], i, j, k;
        var budget = this.shadow.maxFaces > 0 ? this.shadow.maxFaces : 0;
        var triTotal = 0;
        for (i = 0; i < raw.length; i++) {
            var obj = raw[i];
            var ss = obj.surface == null ? [] : obj.surface;
            var n = ss.length;
            if (n === 0) { continue; }
            var stride = budget > 0 && n > budget ? Math.ceil(n / budget) : 1;
            var tris = [];
            var minx = Infinity, maxx = -Infinity, miny = Infinity, maxy = -Infinity, minz = Infinity, maxz = -Infinity;
            for (j = 0; j < n; j += stride) {
                var pts = ss[j].points;
                if (pts.length < 3) { continue; }
                var a = PTD.applyMap(obj, pts[0]), b = PTD.applyMap(obj, pts[1]), c = PTD.applyMap(obj, pts[2]);
                tris.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
                var base = tris.length - 9;  // AABB 要统计刚 push 进去的这一组,不是 tris[0..8]
                for (k = 0; k < 9; k += 3) {
                    var vx = tris[base + k], vy = tris[base + k + 1], vz = tris[base + k + 2];
                    if (vx < minx) { minx = vx; }
                    if (vx > maxx) { maxx = vx; }
                    if (vy < miny) { miny = vy; }
                    if (vy > maxy) { maxy = vy; }
                    if (vz < minz) { minz = vz; }
                    if (vz > maxz) { maxz = vz; }
                }
            }
            if (tris.length > 0) {
                // 包围盒外扩 0.5:零厚度遮挡体(如平放的方块)会让 slab 测试得到 t0 == t1,浮点舍入常判 t0 > t1 而整块误拒(实测漏判)
                minx -= 0.5; maxx += 0.5; miny -= 0.5; maxy += 0.5; minz -= 0.5; maxz += 0.5;
                out.push({ src: obj, self: obj.selfOf == null ? null : obj.selfOf, tris: tris, minx: minx, maxx: maxx, miny: miny, maxy: maxy, minz: minz, maxz: maxz });
                triTotal += tris.length / 9;
            }
        }
        this._blockers = out;
        this._stats.tri = triTotal;
    }

    /**CSM(立方体阴影图):以灯为原点把遮挡三角投到 6 面(gnomonic 投影 u=sc/major),
     * 跨面三角形用 Sutherland-Hodgman 裁剪到该面的 u,v 范围,再扫描线光栅化成最近深度;
     * 查询:受光点方向取主轴面 -> 像素 -> 存的最近深度 < 距离 - bias 即被挡(O(1))
     */
    faceUV(f, x, y, z) {
        var major, sc, tc;
        if (f === 0) { major = x; sc = -z; tc = -y; }
        else if (f === 1) { major = -x; sc = z; tc = -y; }
        else if (f === 2) { major = y; sc = x; tc = z; }
        else if (f === 3) { major = -y; sc = x; tc = -z; }
        else if (f === 4) { major = z; sc = x; tc = -y; }
        else { major = -z; sc = -x; tc = -y; }
        if (major <= 0) { return null; }
        return { u: sc / major, v: tc / major, d: major };
    }

    /**把三角形的 3 个相对灯向量投到面 f;全部在灯背后返回 null;跨面裁剪到 u,v 属于 [-1,1] */
    projectFace(f, ax, ay, az, bx, by, bz, cx, cy, cz) {
        var p = [];
        for (var k = 0; k < 3; k++) {
            var x = k === 0 ? ax : (k === 1 ? bx : cx), y = k === 0 ? ay : (k === 1 ? by : cy), z = k === 0 ? az : (k === 2 ? cz : 0);
            var uv = this.faceUV(f, x, y, z);
            if (uv == null) { return null; }
            p.push({ u: uv.u, v: uv.v, d: uv.d });
        }
        // 不能按"顶点落在面内"早退:大遮挡体的投影顶点全在面外也能盖住面中心(方块实测因此漏 100 面)
        // clipPoly 保留 a*u + b*v >= c 的半平面:u >= -1 / u <= 1 / v >= -1 / v <= 1
        p = this.clipPoly(p, 1, 0, -1);
        p = this.clipPoly(p, -1, 0, -1);
        p = this.clipPoly(p, 0, 1, -1);
        p = this.clipPoly(p, 0, -1, -1);
        return p.length >= 3 ? p : null;
    }

    /**Sutherland-Hodgman:保留 n.x >= c 的半平面(n=(a,b),c 为阈值)*/
    clipPoly(poly, a, b, c) {
        var out = [], n = poly.length;
        for (var i = 0; i < n; i++) {
            var cur = poly[i], nxt = poly[(i + 1) % n];
            var fc = a * cur.u + b * cur.v - c, fn = a * nxt.u + b * nxt.v - c;
            if (fc >= 0) { out.push(cur); }
            if ((fc < 0) !== (fn < 0)) {
                var t = fc / (fc - fn);
                out.push({ u: cur.u + (nxt.u - cur.u) * t, v: cur.v + (nxt.v - cur.v) * t, d: cur.d + (nxt.d - cur.d) * t });
            }
        }
        return out;
    }

    /**扫描线填充(像素中心),每个像素存最近深度*/
    rasterFace(map, R, poly) {
        var n = poly.length, i, j;
        var miny = 1e9, maxy = -1e9;
        for (i = 0; i < n; i++) {
            var py = (poly[i].v * 0.5 + 0.5) * R;
            if (py < miny) { miny = py; }
            if (py > maxy) { maxy = py; }
        }
        var y0 = Math.max(0, Math.floor(miny)), y1 = Math.min(R - 1, Math.ceil(maxy));
        for (var y = y0; y <= y1; y++) {
            var yc = y + 0.5;
            var xs = [];
            for (i = 0; i < n; i++) {
                j = (i + 1) % n;
                var ya = (poly[i].v * 0.5 + 0.5) * R, yb = (poly[j].v * 0.5 + 0.5) * R;
                if (ya === yb) { continue; }
                if ((yc >= ya && yc < yb) || (yc >= yb && yc < ya)) {
                    var t = (yc - ya) / (yb - ya);
                    var xa = (poly[i].u * 0.5 + 0.5) * R, xb = (poly[j].u * 0.5 + 0.5) * R;
                    xs.push({ x: xa + (xb - xa) * t, d: poly[i].d + (poly[j].d - poly[i].d) * t });
                }
            }
            xs.sort(function (m, k) { return m.x - k.x; });
            for (var k2 = 0; k2 + 1 < xs.length; k2 += 2) {
                var xa2 = Math.max(0, Math.ceil(xs[k2].x - 0.5)), xb2 = Math.min(R - 1, Math.floor(xs[k2 + 1].x - 0.5));
                for (var x2 = xa2; x2 <= xb2; x2++) {
                    var idx = y * R + x2;
                    if (xs[k2].d < map[idx]) { map[idx] = xs[k2].d; }
                }
            }
        }
    }

    /**每盏灯 x 每个遮挡体一张 6 面深度图(受光对象自己的代理在查询时按 skip 跳过)*/
    prepCsm() {
        var R = this.shadow.csmR > 0 ? this.shadow.csmR : 64;
        var B = this._blockers, P = this._pts, out = [];
        for (var li = 0; li < P.length; li++) {
            var lp = P[li], per = [];
            for (var bi = 0; bi < B.length; bi++) {
                var faces = [];
                for (var f = 0; f < 6; f++) { faces.push(new Float32Array(R * R)); for (var q = 0; q < R * R; q++) { faces[f][q] = 1e18; } }
                var tris = B[bi].tris;
                for (var t = 0; t < tris.length; t += 9) {
                    var ax = tris[t] - lp.x, ay = tris[t + 1] - lp.y, az = tris[t + 2] - lp.z;
                    var bx = tris[t + 3] - lp.x, by = tris[t + 4] - lp.y, bz = tris[t + 5] - lp.z;
                    var cx = tris[t + 6] - lp.x, cy = tris[t + 7] - lp.y, cz = tris[t + 8] - lp.z;
                    for (var f2 = 0; f2 < 6; f2++) {
                        var poly = this.projectFace(f2, ax, ay, az, bx, by, bz, cx, cy, cz);
                        if (poly != null) { this.rasterFace(faces[f2], R, poly); }
                    }
                }
                per.push(faces);
            }
            out.push(per);
        }
        this._csm = out;
        this._csmR = R;
    }

    /**CSM 查询:受光点 -> 灯方向取主轴面 -> 像素最近深度 < 距离 - bias 即被挡*/
    csmHitFor(lp, px, py, pz, skip) {
        var R = this.shadow.csmR > 0 ? this.shadow.csmR : 64;
        var dx = px - lp.x, dy = py - lp.y, dz = pz - lp.z;
        var ax = Math.abs(dx), ay = Math.abs(dy), az = Math.abs(dz);
        var f = (ax >= ay && ax >= az) ? (dx >= 0 ? 0 : 1) : (ay >= az ? (dy >= 0 ? 2 : 3) : (dz >= 0 ? 4 : 5));
        var uv = this.faceUV(f, dx, dy, dz);
        if (uv == null) { return false; }
        var gx = Math.floor((uv.u * 0.5 + 0.5) * R), gy = Math.floor((uv.v * 0.5 + 0.5) * R);
        if (gx < 0 || gx >= R || gy < 0 || gy >= R) { return false; }
        var per = this._csm;
        for (var i = 0; i < this._pts.length; i++) { if (this._pts[i] === lp) { per = per[i]; break; } }
        for (var bi = 0; bi < this._blockers.length; bi++) {
            var b = this._blockers[bi];
            if (skip != null && (b.src === skip || b.self === skip)) { continue; }
            if (per[bi][f][gy * R + gx] < uv.d - this.shadow.csmBias) { return true; }
        }
        return false;
    }

    /**射线 P + t*D(D 为单位向量,t 是世界单位)是否撞到遮挡三角:tmin < t < tmax
     * 先用外扩包围盒 slab 预拒绝整块遮挡体(只做拒绝,不把 tmax 夹到盒面,避免退化盒/舍入漏判);
     * 命中用平面法线求交(t)→ 交点 Q = P + t·D → Gram 行列式解 Q−A 在基 E1,E2 的重心 fu,fv(自洽)
     * (踩过的坑:叉积 y 分量写成 uz*ux-ux*vz 造成假阳性;用 (A−P)·(D×E2) 当重心与交点不自洽;AABB 夹紧 t1 造成漏判)
     * tmin(默认 8):着色面中心常在遮挡体表面上,太近的交点是自交/邻接三角,不算遮挡
     */
    rayHit(px, py, pz, dx, dy, dz, tmax, tmin, skip) {
        this.prep();
        var tminV = tmin == null ? 1.5 : tmin;
        var B = this._blockers, i, j, k;
        // skip:被着色对象不算遮挡 —— 模型的遮挡代理标记 selfOf = 模型本体,模型自身的面不受自己的投影影响(只有 N·L 明暗);
        // 平台等接收面(不是遮挡体)则完整吃到模型投影的阴影
        for (i = 0; i < B.length; i++) {
            var b = B[i];
            if (skip != null && (b.src === skip || b.self === skip)) { continue; }
            // AABB slab 预拒绝(只做拒绝,不把 tmax 夹到盒面,避免退化/舍入漏判)
            var ok = true;
            for (k = 0; k < 3; k++) {
                var od = k === 0 ? px : (k === 1 ? py : pz);
                var dd = k === 0 ? dx : (k === 1 ? dy : dz);
                var lo = k === 0 ? b.minx : (k === 1 ? b.miny : b.minz);
                var hi = k === 0 ? b.maxx : (k === 1 ? b.maxy : b.maxz);
                if (dd === 0) {
                    if (od < lo || od > hi) { ok = false; break; }
                } else {
                    var inv = 1 / dd;
                    var ta = (lo - od) * inv, tb = (hi - od) * inv;
                    if (ta > tb) { var tmp = ta; ta = tb; tb = tmp; }
                    if (tb < tminV || ta > tmax) { ok = false; break; }
                }
            }
            if (!ok) { continue; }
            var tris = b.tris;
            for (j = 0; j < tris.length; j += 9) {
                var ax = tris[j], ay = tris[j + 1], az = tris[j + 2];
                var ux = tris[j + 3] - ax, uy = tris[j + 4] - ay, uz = tris[j + 5] - az;
                var vx = tris[j + 6] - ax, vy = tris[j + 7] - ay, vz = tris[j + 8] - az;
                // 平面法线求交:n = E1 x E2,den = D·n,距离 t = (A−P)·n / den(D 为单位向量 → t 是世界单位)
                var nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
                var den = dx * nx + dy * ny + dz * nz;
                if (den > -1e-6 && den < 1e-6) { continue; }
                var tt = ((ax - px) * nx + (ay - py) * ny + (az - pz) * nz) / den;
                if (tt <= tminV || tt >= tmax) { continue; }
                // 交点 Q = P + t·D,用 Gram 行列式解 Q−A 在基 E1,E2 上的重心 fu,fv
                var qx = px + dx * tt - ax, qy = py + dy * tt - ay, qz = pz + dz * tt - az;
                var d00 = ux * ux + uy * uy + uz * uz, d01 = ux * vx + uy * vy + uz * vz, d11 = vx * vx + vy * vy + vz * vz;
                var den2 = d00 * d11 - d01 * d01;
                if (den2 <= 0) { continue; }
                var d20 = qx * ux + qy * uy + qz * uz, d21 = qx * vx + qy * vy + qz * vz;
                var fu = (d11 * d20 - d01 * d21) / den2, fv = (d00 * d21 - d01 * d20) / den2;
                if (fu < 0 || fv < 0 || fu + fv > 1) { continue; }
                return true;
            }
        }
        return false;
    }

    /**阴影统计(状态行用):本帧着色面/阴影面/遮挡三角/开关*/
    shadowStats() {
        return { faces: this._stats.faces, blocked: this._stats.blocked, tri: this._stats.tri, on: this.shadow.on && this._blockers.length > 0, dark: this.shadow.dark, mode: this.shadow.mode, csmR: this.shadow.csmR, csmBias: this.shadow.csmBias };
    }


    /**设置环境光(color/intensity/on 可省)*/
    setAmbient(opts) {
        if (opts.color != null) { this.ambient.color = opts.color; }
        if (opts.intensity != null) { this.ambient.intensity = opts.intensity; }
        if (opts.on != null) { this.ambient.on = opts.on; }
        this.dirty = true;
        return this.ambient;
    }

    /**设置方向光(方向向量无需归一化)*/
    setDir(opts) {
        if (opts.x != null) { this.dir.x = opts.x; }
        if (opts.y != null) { this.dir.y = opts.y; }
        if (opts.z != null) { this.dir.z = opts.z; }
        if (opts.color != null) { this.dir.color = opts.color; }
        if (opts.intensity != null) { this.dir.intensity = opts.intensity; }
        if (opts.on != null) { this.dir.on = opts.on; }
        this.dirty = true;
        return this.dir;
    }

    /**添加点光源(x,y,z 世界坐标;radius=衰减半径,d=radius 时衰减 0.5,公式 1/(1+(d/r)^2))*/
    addPoint(opts) {
        var p = {
            id: this.nextId++,
            x: opts.x == null ? 0 : opts.x,
            y: opts.y == null ? 0 : opts.y,
            z: opts.z == null ? -200 : opts.z,
            color: opts.color == null ? "#ffffff" : opts.color,
            intensity: opts.intensity == null ? 1 : opts.intensity,
            radius: opts.radius == null ? 300 : opts.radius,
            on: opts.on == null ? true : opts.on,
            name: opts.name == null ? "点光" + (this.points.length + 1) : opts.name,
        };
        this.points.push(p);
        this.dirty = true;
        return p;
    }

    /**按 id 删除点光源;返回是否删到*/
    remove(id) {
        for (var i = 0; i < this.points.length; i++) {
            if (this.points[i].id === id) {
                this.points.splice(i, 1);
                this.dirty = true;
                return true;
            }
        }
        return false;
    }

    /**清空所有点光源(环境光/方向光保留)*/
    clear() {
        this.points.length = 0;
        this.nextId = 1;
        this.dirty = true;
    }

    /**逐通道受光因子;useShadow=true 时点光源做遮挡测试(被挡则该光源贡献记 0),全部点光被挡时环境/方向乘 (1-dark),并记 this._lastBlocked
     * 阴影是射线遮挡(点光源是"点",被几何挡住即无贡献),不是投影贴图;环境光/方向光的遮挡由 dirShadow 控制
     */
    factorsCore(px, py, pz, nx, ny, nz, useShadow, skip) {
        var fr = 0, fg = 0, fb = 0, i;
        this._lastBlocked = false;
        if (this._amb != null) {
            fr += this._amb[0];
            fg += this._amb[1];
            fb += this._amb[2];
        }
        var dirBlocked = false;
        if (this._dirN != null) {
            if (useShadow && this.shadow.dirShadow) {
                dirBlocked = this.rayHit(px, py, pz, this._dirN.x, this._dirN.y, this._dirN.z, 20000, this.shadow.selfSkip, skip);
            }
            if (!dirBlocked) {
                var nd = nx * this._dirN.x + ny * this._dirN.y + nz * this._dirN.z;
                if (this.twoSided) { nd = Math.abs(nd); }
                else if (nd < 0) { nd = 0; }
                fr += nd * this._dirCol[0];
                fg += nd * this._dirCol[1];
                fb += nd * this._dirCol[2];
            }
        }
        var seen = 0;
        for (i = 0; i < this._pts.length; i++) {
            var lp = this._pts[i];
            var dx = lp.x - px, dy = lp.y - py, dz = lp.z - pz;
            var d2 = dx * dx + dy * dy + dz * dz;
            var d = Math.sqrt(d2);
            if (d <= 0) { continue; }
            // mode=csm 用立方体阴影图 O(1) 查询(方向光仍走 rayHit:CSM 图是逐点光源建的);mode=ray 走逐三角求交
            if (useShadow) {
                if (this.shadow.mode === "csm") {
                    if (this.csmHitFor(lp, px, py, pz, skip)) { continue; }
                }
                else if (this.rayHit(px, py, pz, dx / d, dy / d, dz / d, d, this.shadow.selfSkip, skip)) { continue; }
            }
            seen++;
            var nd2 = (nx * dx + ny * dy + nz * dz) / d;
            if (this.twoSided) { nd2 = Math.abs(nd2); }
            else if (nd2 < 0) { nd2 = 0; }
            var att = 1 / (1 + (d2 / (lp.r * lp.r)));
            fr += nd2 * att * lp.col[0];
            fg += nd2 * att * lp.col[1];
            fb += nd2 * att * lp.col[2];
        }
        if (useShadow && this._pts.length > 0 && seen === 0) {
            this._lastBlocked = true;
            var m = 1 - this.shadow.dark;
            fr *= m;
            fg *= m;
            fb *= m;
        }
        if (fr > this.maxFactor) { fr = this.maxFactor; }
        if (fg > this.maxFactor) { fg = this.maxFactor; }
        if (fb > this.maxFactor) { fb = this.maxFactor; }
        if (fr < 0) { fr = 0; }
        if (fg < 0) { fg = 0; }
        if (fb < 0) { fb = 0; }
        return [fr, fg, fb];
    }


    /**一点在一组光源下的逐通道受光因子 [fr,fg,fb](夹到 0~maxFactor;不做遮挡测试)*/
    factorsAt(px, py, pz, nx, ny, nz) {
        this.prep();
        return this.factorsCore(px, py, pz, nx, ny, nz, false);
    }

    /**同 factorsAt,但点光源做射线遮挡测试(阴影)*/
    factorsAtShadow(px, py, pz, nx, ny, nz) {
        this.prep();
        return this.factorsCore(px, py, pz, nx, ny, nz, true);
    }

    /**基色 x 逐通道因子 -> 引擎可用的 rgb(r,g,b) 字符串(夹到 0~255)*/
    shade(base, factors) {
        var a = this.parseColor(base);
        return "rgb(" + this.clamp255(a[0] * factors[0]) + "," + this.clamp255(a[1] * factors[1]) + "," + this.clamp255(a[2] * factors[2]) + ")";
    }

    /**一个面的 3 个世界顶点 -> 单位法线与重心(退化三角法线为 0)*/
    faceGeom(robj, surf) {
        var PTD = lt_code.PseudoThreeD;
        var pts = surf.points;
        if (pts.length < 3) { return null; }
        var a = PTD.applyMap(robj, pts[0]), b = PTD.applyMap(robj, pts[1]), c = PTD.applyMap(robj, pts[2]);
        var ux = b.x - a.x, uy = b.y - a.y, uz = b.z - a.z;
        var vx = c.x - a.x, vy = c.y - a.y, vz = c.z - a.z;
        var nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
        var len = Math.sqrt(nx * nx + ny * ny + nz * nz);
        var px = (a.x + b.x + c.x) / 3, py = (a.y + b.y + c.y) / 3, pz = (a.z + b.z + c.z) / 3;
        if (len <= 0) { return { nx: 0, ny: 0, nz: 0, px: px, py: py, pz: pz }; }
        return { nx: nx / len, ny: ny / len, nz: nz / len, px: px, py: py, pz: pz };
    }

    /**给一个对象的所有面着色(robj = Tobject 或独立 Tsurface;结果写回 s.c 供引擎填充)
     * 阴影开关开且有遮挡体时走遮挡测试版因子,顺带统计本帧阴影面数
     */
    shadeObject(robj) {
        var PTD = lt_code.PseudoThreeD;
        if (!this.enabled) { return 0; }
        this.prep();
        var useSh = this.shadow.on && this._blockers.length > 0;
        var n = 0, i, g;
        if (robj.type === "Tsurface") {
            g = this.faceGeom(robj, robj);
            if (g == null) { return 0; }
            robj.c = this.shade(robj.baseColor == null ? robj.c : robj.baseColor, this.factorsCore(g.px, g.py, g.pz, g.nx, g.ny, g.nz, useSh, robj));
            if (useSh) { this._stats.faces++; if (this._lastBlocked) { this._stats.blocked++; } }
            return 1;
        }
        var ss = robj.surface == null ? [] : robj.surface;
        for (i = 0; i < ss.length; i++) {
            g = this.faceGeom(robj, ss[i]);
            if (g == null) { continue; }
            ss[i].c = this.shade(ss[i].baseColor == null ? ss[i].c : ss[i].baseColor, this.factorsCore(g.px, g.py, g.pz, g.nx, g.ny, g.nz, useSh, robj));
            if (useSh) { this._stats.faces++; if (this._lastBlocked) { this._stats.blocked++; } }
            n++;
        }
        var ls = robj.lines == null ? [] : robj.lines;
        for (i = 0; i < ls.length; i++) {
            var p0 = PTD.applyMap(robj, ls[i].points[0]), p1 = PTD.applyMap(robj, ls[i].points[1]);
            var f = this.factorsCore((p0.x + p1.x) / 2, (p0.y + p1.y) / 2, (p0.z + p1.z) / 2, 0, 0, -1, useSh, robj);
            ls[i].c = this.shade(ls[i].baseColor == null ? ls[i].c : ls[i].baseColor, f);
            n++;
        }
        return n;
    }

    /**给整个场景着色(参数可省:默认引擎 sceneTargets())*/
    applyScene(targets) {
        var PTD = lt_code.PseudoThreeD;
        var list = targets == null ? PTD.sceneTargets() : (targets.transform ? [targets] : targets);
        this._stats.faces = 0;
        this._stats.blocked = 0;
        var n = 0;
        for (var i = 0; i < list.length; i++) { n += this.shadeObject(list[i]); }
        return n;
    }

    /**把启用的点光源在画面上画成小圆点(世界坐标)*/
    markers(radius) {
        var PTD = lt_code.PseudoThreeD;
        var r = radius == null ? 4 : radius;
        var drawn = 0;
        for (var i = 0; i < this.points.length; i++) {
            var p = this.points[i];
            if (!p.on) { continue; }
            if (PTD.drawPoint(r, p.color, p.x, p.y, p.z)) { drawn++; }
        }
        return drawn;
    }

    /**状态摘要(状态行用)*/
    summary() {
        var on = 0;
        for (var i = 0; i < this.points.length; i++) { if (this.points[i].on) { on++; } }
        return "光源:" + (this.enabled ? "开" : "关") + " 环境" + (this.ambient.on ? this.ambient.intensity.toFixed(2) : "关") + " 方向" + (this.dir.on ? this.dir.intensity.toFixed(2) : "关") + " 点光" + this.points.length + "(启用" + on + ")" + " 阴影" + (this.shadow.on ? "开" : "关") + " 浓度" + this.shadow.dark;
    }

    /**恢复默认(环境白 0.35;方向 (0,-0.4,-1) 0.65;清空点光源)*/
    reset() {
        this.ambient.color = "#ffffff";
        this.ambient.intensity = 0.35;
        this.ambient.on = true;
        this.dir.x = 0; this.dir.y = -0.4; this.dir.z = -1; this.dir.color = "#ffffff"; this.dir.intensity = 0.65; this.dir.on = true;
        this.clear();
        this.twoSided = true;
        this.maxFactor = 1.6;
        this.enabled = true;
        this.shadow.on = true;
        this.shadow.dark = 0.65;
        this.shadow.dirShadow = true;
        this.shadow.maxFaces = 2000;
        this.shadow.selfSkip = 8;
        this._blockersRaw = null;
        this._blockers = [];
        this.dirty = true;
    }
};
