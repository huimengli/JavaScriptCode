/**线路B:立方体阴影图(Cube Shadow Map)—— 用户的想法『点光源 = 全向相机』的工程实现
 * 每盏灯 6 面 R×R 深度图(Float64Array,JS 数组;本引擎无 z-buffer,渲染仍只读 s.c)
 * 复杂度:L 盏灯 × (T 三角投影光栅一次 + R² 覆盖) + L × F 受光面 × O(1) 查询 —— 对受光面数线性
 * 已知近似:三角形按重心所在面整面投影(跨面三角形被裁剪,会产生漏光);查询用中心点 + bias;逐面纯色
 */
const common = require("./common.js");

function proj(x, y, z, axis, half) {
    const den = axis === 0 ? x : axis === 1 ? y : z;
    if (den <= 0.0001) { return null; }
    let u, v;
    if (axis === 0) { u = y / den; v = z / den; } else if (axis === 1) { u = x / den; v = z / den; } else { u = x / den; v = y / den; }
    return [u * half + half, v * half + half];
}
function faceOf(x, y, z) {
    const fa = Math.abs(x), fb = Math.abs(y), fc = Math.abs(z);
    let axis = 0;
    if (fb > fa && fb > fc) { axis = 1; } else if (fc > fa && fc > fb) { axis = 2; }
    const f = axis === 0 ? (x < 0 ? 0 : 1) : axis === 1 ? (y < 0 ? 2 : 3) : (z < 0 ? 4 : 5);
    return { axis: axis, f: f };
}
function build(tris, Lp, R) {
    const faces = [];
    for (let f = 0; f < 6; f++) { const a = new Float64Array(R * R); a.fill(1e9); faces.push(a); }
    const n = tris.length / 9, half = R / 2;
    let cells = 0;
    for (let i = 0; i < n; i++) {
        const o = i * 9;
        const ax = tris[o] - Lp[0], ay = tris[o + 1] - Lp[1], az = tris[o + 2] - Lp[2];
        const bx = tris[o + 3] - Lp[0], by = tris[o + 4] - Lp[1], bz = tris[o + 5] - Lp[2];
        const cx = tris[o + 6] - Lp[0], cy = tris[o + 7] - Lp[1], cz = tris[o + 8] - Lp[2];
        const sel = faceOf((ax + bx + cx) / 3, (ay + by + cy) / 3, (az + bz + cz) / 3);
        const pa = proj(ax, ay, az, sel.axis, half), pb = proj(bx, by, bz, sel.axis, half), pc = proj(cx, cy, cz, sel.axis, half);
        if (pa == null || pb == null || pc == null) { continue; }
        const da = Math.sqrt(ax * ax + ay * ay + az * az), db = Math.sqrt(bx * bx + by * by + bz * bz), dc = Math.sqrt(cx * cx + cy * cy + cz * cz);
        const x0 = Math.max(0, Math.floor(Math.min(pa[0], pb[0], pc[0]))), x1 = Math.min(R - 1, Math.ceil(Math.max(pa[0], pb[0], pc[0])));
        const y0 = Math.max(0, Math.floor(Math.min(pa[1], pb[1], pc[1]))), y1 = Math.min(R - 1, Math.ceil(Math.max(pa[1], pb[1], pc[1])));
        if (x1 < x0 || y1 < y0) { continue; }
        const A = pb[0] - pa[0], B = pb[1] - pa[1], C = pc[0] - pa[0], D = pc[1] - pa[1];
        const cross = A * D - B * C;
        if (cross === 0) { continue; }
        const cell = faces[sel.f];
        for (let py = y0; py <= y1; py++) {
            for (let px = x0; px <= x1; px++) {
                const qx = px + 0.5 - pa[0], qy = py + 0.5 - pa[1];
                const w1 = (qx * D - qy * C) / cross, w2 = (qy * A - qx * B) / cross, w0 = 1 - w1 - w2;
                if (w0 >= 0 && w1 >= 0 && w2 >= 0) {
                    const d = w0 * da + w1 * db + w2 * dc;
                    const idx = py * R + px;
                    cells++;
                    if (d < cell[idx]) { cell[idx] = d; }
                }
            }
        }
    }
    return { faces: faces, cells: cells };
}
function query(Lp, faces, R, px, py, pz, bias) {
    const dx = px - Lp[0], dy = py - Lp[1], dz = pz - Lp[2];
    const d = Math.sqrt(dx * dx + dy * dy + dz * dz);
    const sel = faceOf(dx, dy, dz);
    const den = sel.axis === 0 ? dx : sel.axis === 1 ? dy : dz;
    if (den <= 0.0001) { return false; }
    const R2 = R / 2;
    let u, v;
    if (sel.axis === 0) { u = dy / den; v = dz / den; } else if (sel.axis === 1) { u = dx / den; v = dz / den; } else { u = dx / den; v = dy / den; }
    const qx = Math.floor(u * R2 + R2), qy = Math.floor(v * R2 + R2);
    if (qx < 0 || qx >= R || qy < 0 || qy >= R) { return false; }
    return faces[sel.f][qy * R + qx] < d - bias;
}
/**opts:{R, bias};返回每盏光的被遮集合 + 与射线法同语义的『全部灯被遮』集合
 */
function run(ctx, opts) {
    const plat = ctx.plat, modelObj = ctx.modelObj, proxy = ctx.proxy;
    common.syncProxy(proxy, modelObj);
    const t0 = performance.now();
    const tris = common.extractWorld(ctx.P, proxy);
    const t1 = performance.now();
    const per = [];
    let cells = 0;
    for (const lp of ctx.lights) {
        const m = build(tris, lp, opts.R);
        cells += m.cells;
        const set = new Set();
        for (let q = 0; q < plat.centers.length; q++) {
            if (query(lp, m.faces, opts.R, plat.centers[q * 3], plat.centers[q * 3 + 1], plat.centers[q * 3 + 2], opts.bias)) { set.add(q); }
        }
        per.push(set);
    }
    const t2 = performance.now();
    const all = new Set(per[0]);
    for (let i = 1; i < per.length; i++) { for (const q of all) { if (!per[i].has(q)) { all.delete(q); } } }
    const union = new Set();
    for (const s of per) { for (const q of s) { union.add(q); } }
    return { ms: t2 - t0, msExtract: t1 - t0, msQuery: t2 - t1, darkSet: all, dark: all.size, union: union.size, cells: cells, perLight: per.map(s => s.size) };
}
module.exports = { run: run };
