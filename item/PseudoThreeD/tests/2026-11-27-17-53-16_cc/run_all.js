/**三条阴影线路的效率与质量对比驱动:node run_all.js [轮次1|2|3] [场景Fox|cow|beast|all]
 * 指标:每帧耗时(ms) / 平台暗格数(与射线法同语义:所有灯都被遮) / 与精确射线(全三角)的重合与漏判 / 光栅采样像素
 * 只读引擎与 light.js,不改任何项目源码;平台 grid24 = 576 格,platY=170,size=500
 */
const common = require("./common.js");
const ray = require("./route_ray.js");
const csm = require("./route_csm.js");
const cam = require("./route_cam.js");
const P = common.boot();
const SCENES = { Fox: ["Loader/models/Fox.glb", true], cow: ["Loader/models/cow.obj", false], beast: ["Loader/models/beast.obj", false] };
const LIGHT1 = [[0, -300, 0]];
const LIGHT3 = [[0, -300, 0], [-150, -200, 100], [150, -200, -100]];
function ctxOf(sc, lights, grid) {
    const s = common.scene(P, SCENES[sc][0], SCENES[sc][1]);
    const ctx = { P: P, L: common.makeLight(P), plat: common.platform(P, grid, 170, 500, "#ffffff"), modelObj: s.modelObj, proxy: s.proxy, lights: lights, dark: 0.65 };
    common.lights(ctx.L, lights);
    return ctx;
}
function agree(setA, setB) {
    let a = 0;
    for (const q of setA) { if (setB.has(q)) { a++; } }
    return { agree: a, of: setA.size, extra: setB.size - a };
}
function row(tag, r) {
    return tag + " 暗格 " + r.dark + " 每帧 " + r.ms.toFixed(2) + " ms" + (r.cells != null ? " 采样像素 " + r.cells : "");
}
function round1(scenes) {
    for (const sc of scenes) {
        const ctx = ctxOf(sc, LIGHT1, 24);
        const tri = common.extractWorld(P, ctx.proxy).length / 9;
        console.log("=== " + sc + " 遮挡三角 " + tri + " 受光格 576(1 盏灯)");
        const truth = ray.run(ctx, { budget: 1000000 }).darkSet;
        for (const b of [500, 2000, 1000000]) {
            const r = ray.run(ctx, { budget: b });
            console.log(row("A 射线 budget" + b, r) + " 三角 " + r.stats.tri);
        }
        for (const R of [32, 64, 128, 256]) {
            const r = csm.run(ctx, { R: R, bias: 4 });
            const a = agree(truth, r.darkSet);
            console.log(row("B CSM R" + R, r) + " 抽取 " + r.msExtract.toFixed(2) + " 查询 " + r.msQuery.toFixed(2) + " 重合 " + a.agree + "/" + a.of + " 多判 " + a.extra);
        }
        for (const R of [128, 256]) {
            const r = cam.run(ctx, { R: R, bias: 4, fov: 2.0 });
            const a = agree(truth, r.darkSet);
            console.log(row("C 单面相机 R" + R, r) + " 抽取 " + r.msExtract.toFixed(2) + " 重合 " + a.agree + "/" + a.of + " 多判 " + a.extra);
        }
    }
}
function round2(scenes) {
    for (const sc of scenes) {
        const ctx = ctxOf(sc, LIGHT1, 24);
        const truth = ray.run(ctx, { budget: 1000000 }).darkSet;
        console.log("=== " + sc + " 参数扫描(1 盏灯)");
        for (const R of [64, 128, 256, 512]) {
            for (const bias of [0, 4, 16, 60]) {
                const r = csm.run(ctx, { R: R, bias: bias });
                const a = agree(truth, r.darkSet);
                console.log("B CSM R" + R + " bias" + bias + " 暗格 " + r.dark + " 每帧 " + r.ms.toFixed(2) + " ms 重合 " + a.agree + "/" + a.of + " 漏 " + (a.of - a.agree) + " 多判 " + a.extra);
            }
        }
        for (const fov of [1.0, 1.5, 2.0, 3.0]) {
            const r = cam.run(ctx, { R: 256, bias: 4, fov: fov });
            const a = agree(truth, r.darkSet);
            console.log("C 单面相机 fov" + fov + " 暗格 " + r.dark + " 每帧 " + r.ms.toFixed(2) + " ms 重合 " + a.agree + "/" + a.of + " 漏 " + (a.of - a.agree) + " 多判 " + a.extra);
        }
        for (const g of [8, 24, 48]) {
            const c2 = ctxOf(sc, LIGHT1, g);
            const rA = ray.run(c2, { budget: 2000 });
            const rB = csm.run(c2, { R: 128, bias: 4 });
            const rC = cam.run(c2, { R: 128, bias: 4, fov: 2.0 });
            console.log("网格 " + g + "(" + (g * g) + " 格) A " + rA.ms.toFixed(2) + " ms B " + rB.ms.toFixed(2) + " ms C " + rC.ms.toFixed(2) + " ms");
        }
    }
}
function round3(scenes) {
    for (const sc of scenes) {
        console.log("=== " + sc + " 多光/变换");
        for (const n of [1, 2, 3]) {
            const lights = LIGHT3.slice(0, n);
            const ctx = ctxOf(sc, lights, 24);
            const rA = ray.run(ctx, { budget: 2000 });
            const rB = csm.run(ctx, { R: 128, bias: 4 });
            const rC = cam.run(ctx, { R: 128, bias: 4, fov: 2.0 });
            console.log(n + " 盏灯 A " + rA.ms.toFixed(2) + " ms 暗格 " + rA.dark + "|B " + rB.ms.toFixed(2) + " ms 暗格 " + rB.dark + "(单灯并集 " + rB.union + ")|C " + rC.ms.toFixed(2) + " ms 暗格 " + rC.dark);
        }
        const ctx = ctxOf(sc, LIGHT1, 24);
        ctx.modelObj.transform.scale.x = 2; ctx.modelObj.transform.scale.y = 2; ctx.modelObj.transform.scale.z = 2;
        const rA = ray.run(ctx, { budget: 2000 }), rB = csm.run(ctx, { R: 128, bias: 4 }), rC = cam.run(ctx, { R: 128, bias: 4, fov: 2.0 });
        console.log("缩放 x2(proxy 同步)A 暗格 " + rA.dark + " B 暗格 " + rB.dark + " C 暗格 " + rC.dark);
        ctx.modelObj.transform.scale.x = 1; ctx.modelObj.transform.scale.y = 1; ctx.modelObj.transform.scale.z = 1;
        ctx.modelObj.transform.eulerAngle.x = 45; ctx.modelObj.transform.eulerAngle.y = 45;
        const rA2 = ray.run(ctx, { budget: 2000 }), rB2 = csm.run(ctx, { R: 128, bias: 4 }), rC2 = cam.run(ctx, { R: 128, bias: 4, fov: 2.0 });
        console.log("自转 45/45(proxy 同步)A 暗格 " + rA2.dark + " B 暗格 " + rB2.dark + " C 暗格 " + rC2.dark);
    }
}
const round = process.argv[2] || "1";
const which = process.argv[3] === "all" ? Object.keys(SCENES) : (process.argv[3] ? [process.argv[3]] : Object.keys(SCENES));
if (round === "1") { round1(which); } else if (round === "2") { round2(which); } else { round3(which); }
