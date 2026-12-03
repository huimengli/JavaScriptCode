/**线路A:现行射线遮挡(lt_code.PseudoThreeD.Light 的 shadow)
 * 复杂度:L 盏灯 × F 受光面 × T 遮挡三角(逐三角 AABB 预拒绝后),即对场景三角数是乘性的
 * 语义:受光面中心向每个点光源打射线,被挡 → 该光源贡献 0;所有点光都被挡 → 环境+方向乘 (1-dark)
 * 特点:精确硬阴影、无分辨率/偏压问题;模型不被自己的投影遮黑(selfOf + selfSkip)
 */
const common = require("./common.js");

function run(ctx, opts) {
    const L = ctx.L, plat = ctx.plat, modelObj = ctx.modelObj, proxy = ctx.proxy;
    common.syncProxy(proxy, modelObj);
    L.setShadow({ on: true, dark: ctx.dark, dirShadow: opts.dirShadow === true, maxFaces: opts.budget, selfSkip: 8 });
    L.setBlockers([proxy]);
    const t0 = performance.now();
    L.applyScene([plat.plat, modelObj]);
    const t1 = performance.now();
    const d = common.darkSet(plat.plat, ctx.dark);
    return { ms: t1 - t0, darkSet: d.set, dark: d.set.size, stats: L.shadowStats(), key: d.key };
}
module.exports = { run: run };
