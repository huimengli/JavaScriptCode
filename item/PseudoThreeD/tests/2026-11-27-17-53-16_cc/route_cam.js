/**线路C:单面针孔相机(用户想法的单面版:一盏灯一个相机,只看一个方向;主流里就是聚光的 shadow map)
 * 对顶部灯朝下看即可覆盖平台,比 6 面便宜 6 倍;代价是 fov 必须覆盖场景张角(太窄会把遮挡体裁到视野外 → 全亮,实测过)
 * opts:{R, bias, fov, dir:[dx,dy,dz](单位向量,引擎坐标 y 正方向为下)}
 */
const common = require("./common.js");

function cross(a, b) {
    return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}
function basis(d) {
    const ref = d[1] === 1 ? [0, 0, 1] : [0, 1, 0];
    const r = cross(d, ref);
    const u = cross(r, d);
    return { r: r, u: u };
}
function build(tris, Lp, R, fov, b) {
    const cell = new Float64Array(R * R);
    cell.fill(1e9);
    const n = tris.length / 9, half = R / 2, f = fov;
    let cells = 0;
    const pr = (vx, vy, vz) => {
        const den = vy; /**轴向深度(相机轴为 +y)
 */
        if (den <= 0.0001) { return null; }
        return [((vx * b.r[0] + vy * b.r[1] + vz * b.r[2]) / den) * f * half + half, ((vx * b.u[0] + vy * b.u[1] + vz * b.u[2]) / den) * f * half + half];
    };
    for (let i = 0; i < n; i++) {
        const o = i * 9;
        const vx = tris[o] - Lp[0], vy = tris[o + 1] - Lp[1], vz = tris[o + 2] - Lp[2];
        const wx = tris[o + 3] - Lp[0], wy = tris[o + 4] - Lp[1], wz = tris[o + 5] - Lp[2];
        const ux = tris[o + 6] - Lp[0], uy = tris[o + 7] - Lp[1], uz = tris[o + 8] - Lp[2];
        const pa = pr(vx, vy, vz), pb = pr(wx, wy, wz), pc = pr(ux, uy, uz);
        if (pa == null || pb == null || pc == null) { continue; }
        const da = Math.sqrt(vx * vx + vy * vy + vz * vz), db = Math.sqrt(wx * wx + wy * wy + wz * wz), dc = Math.sqrt(ux * ux + uy * uy + uz * uz);
        const x0 = Math.max(0, Math.floor(Math.min(pa[0], pb[0], pc[0]))), x1 = Math.min(R - 1, Math.ceil(Math.max(pa[0], pb[0], pc[0])));
        const y0 = Math.max(0, Math.floor(Math.min(pa[1], pb[1], pc[1]))), y1 = Math.min(R - 1, Math.ceil(Math.max(pa[1], pb[1], pc[1])));
        if (x1 < x0 || y1 < y0) { continue; }
        const A = pb[0] - pa[0], B = pb[1] - pa[1], C = pc[0] - pa[0], D = pc[1] - pa[1];
        const crossv = A * D - B * C;
        if (crossv === 0) { continue; }
        for (let py = y0; py <= y1; py++) {
            for (let px = x0; px <= x1; px++) {
                const qx = px + 0.5 - pa[0], qy = py + 0.5 - pa[1];
                const w1 = (qx * D - qy * C) / crossv, w2 = (qy * A - qx * B) / crossv, w0 = 1 - w1 - w2;
                if (w0 >= 0 && w1 >= 0 && w2 >= 0) {
                    const d = w0 * da + w1 * db + w2 * dc;
                    const idx = py * R + px;
                    cells++;
                    if (d < cell[idx]) { cell[idx] = d; }
                }
            }
        }
    }
    return { cell: cell, cells: cells };
}
function run(ctx, opts) {
    const plat = ctx.plat, modelObj = ctx.modelObj, proxy = ctx.proxy;
    common.syncProxy(proxy, modelObj);
    const t0 = performance.now();
    const tris = common.extractWorld(ctx.P, proxy);
    const t1 = performance.now();
    const dir = opts.dir || [0, 1, 0];
    const b = basis(dir);
    const per = [];
    let cells = 0;
    for (const lp of ctx.lights) {
        const m = build(tris, lp, opts.R, opts.fov, b);
        cells += m.cells;
        const set = new Set();
        const half = opts.R / 2, f = opts.fov;
        for (let q = 0; q < plat.centers.length; q++) {
            const vx = plat.centers[q * 3] - lp[0], vy = plat.centers[q * 3 + 1] - lp[1], vz = plat.centers[q * 3 + 2] - lp[2];
            const den = dir[0] * vx + dir[1] * vy + dir[2] * vz;
            if (den <= 0.0001) { continue; }
            const d = Math.sqrt(vx * vx + vy * vy + vz * vz);
            const qx = Math.floor(((vx * b.r[0] + vy * b.r[1] + vz * b.r[2]) / den) * f * half + half);
            const qy = Math.floor(((vx * b.u[0] + vy * b.u[1] + vz * b.u[2]) / den) * f * half + half);
            if (qx < 0 || qx >= opts.R || qy < 0 || qy >= opts.R) { continue; }
            if (m.cell[qy * opts.R + qx] < d - opts.bias) { set.add(q); }
        }
        per.push(set);
    }
    const t2 = performance.now();
    const all = new Set(per[0]);
    for (let i = 1; i < per.length; i++) { for (const q of all) { if (!per[i].has(q)) { all.delete(q); } } }
    let union = 0;
    for (const s of per) { union += s.size; }
    return { ms: t2 - t0, msExtract: t1 - t0, msQuery: t2 - t1, darkSet: all, dark: all.size, union: union, cells: cells, perLight: per.map(s => s.size) };
}
module.exports = { run: run };
