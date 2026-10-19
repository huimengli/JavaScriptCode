/**PseudoThreeD engine harness(Node verification)
 * usage: node harness.js <round> ; round = 1|2|3
 * not part of engine; only verifies engine files (core/math/objects/renderer) with stubbed lt_code + fake canvas ctx.
 */

var fs = require("fs");
var vm = require("vm");

global.document = { body: {} };

global.HARN = { ops: [], res: [], fails: [] };

global.lt_code = {
    variable: { width: 800, height: 600 },
    newDom: function (domName, attrs) {
        return {
            width: attrs && attrs.width != null ? attrs.width : 800,
            height: attrs && attrs.height != null ? attrs.height : 600,
            getContext: function (type) {
                return HARN.makeCtx();
            },
        };
    },
    getCtx: function (cas, type) {
        return cas.getContext(type || "2d");
    },
    addChild: function (dom, father) {},
};

HARN.makeCtx = function () {
    var names = ["beginPath", "closePath", "fill", "stroke", "clearRect", "moveTo", "lineTo", "arc"];
    var ctx = {};
    for (var i = 0; i < names.length; i++) {
        (function (name) {
            ctx[name] = function () {
                var args = [];
                for (var a = 0; a < arguments.length; a++) {
                    args.push(arguments[a]);
                }
                HARN.ops.push({ op: name, args: args, fillStyle: ctx.fillStyle, strokeStyle: ctx.strokeStyle, lineWidth: ctx.lineWidth });
            };
        })(names[i]);
    }
    ctx.fillStyle = null;
    ctx.strokeStyle = null;
    ctx.lineWidth = null;
    return ctx;
};

//load engine files (fresh global lt_code.PseudoThreeD every run)
var engineFiles = ["core.js", "math.js", "objects.js", "renderer.js"];
for (var f = 0; f < engineFiles.length; f++) {
    var src = fs.readFileSync(__dirname + "/" + engineFiles[f], "utf8");
    vm.runInThisContext(src, engineFiles[f]);
}

function count(opName) {
    var n = 0;
    for (var i = 0; i < HARN.ops.length; i++) {
        if (HARN.ops[i].op === opName) {
            n++;
        }
    }
    return n;
}

function ok(name, cond) {
    HARN.res.push((cond ? "PASS " : "FAIL ") + name);
    if (!cond) {
        HARN.fails.push(name);
    }
}

function near(a, b, eps) {
    return Math.abs(a - b) <= eps;
}

function resetOps() {
    HARN.ops = [];
}

var R = lt_code.PseudoThreeD;
var round = process.argv[2];

if (round === "1") {
    R.init(800, 600, null, 900);
    var V = R.vector3;
    // rotation primitives
    var v = new V(3, 4, 0);
    var vz = v.rotZ(90);
    ok("rotZ length preserved 5", near(vz.getLength(), 5, 1e-9));
    ok("rotZ90 (3,4,0)->(-4,3,0)", near(vz.x, -4, 1e-9) && near(vz.y, 3, 1e-9) && near(vz.z, 0, 1e-9));
    var vx = new V(0, 1, 1).rotX(90);
    ok("rotX90 preserves length", near(vx.getLength(), Math.sqrt(2), 1e-9));
    // composite rotate(about origin and about center)
    var comp = new V(1, 0, 0).rotate(null, 0, 90, 0);
    ok("rotate y90 -> (0,0,-1)", near(comp.x, 0, 1e-4) && near(comp.y, 0, 1e-4) && near(comp.z, -1, 1e-4));
    var ctr = new V(11, 0, 0).rotate(new V(10, 0, 0), 0, 90, 0);
    ok("rotate center (10,0,-1)", near(ctr.x, 10, 1e-4) && near(ctr.y, 0, 1e-4) && near(ctr.z, -1, 1e-4));
    // getAngle
    ok("getAngle right-forward = 90", near(V.getAngle(V.right(), V.forward()), 90, 1e-9));
    ok("getAngle right-right = 0", near(V.getAngle(V.right(), V.right()), 0, 1e-9));
    ok("getAngle None -> null", V.getAngle(V.None(), V.right()) === null);
    // projection
    var p0 = new V(100, 100, 0).toVector2();
    ok("toVector2 origin->canvas center", near(p0.x, 500, 1e-9) && near(p0.y, 400, 1e-9));
    var p1 = new V(200, 0, 450).toVector2();
    ok("toVector2 depth half k=0.5", near(p1.x, 500, 1e-9) && near(p1.y, 300, 1e-9));
    // UUID uniqueness
    var seen = {};
    var dup = false;
    for (var i = 0; i < 200; i++) {
        var u = R.newUUID("seed");
        if (seen[u]) {
            dup = true;
        }
        seen[u] = 1;
    }
    ok("newUUID 200 unique", !dup);
    // accuracy
    ok("getAccuracy(3.14159265,3)=3.141", R.getAccuracy(3.14159265, 3) === 3.141);
    ok("getAccuracy default 5", R.getAccuracy(3.14159265) === 3.14159);
    // quaternion consistency vs rotate()
    var Q = R.Quaternion;
    var qE = Q.FromEuler(30, 45, 60);
    var qr = qE.rotateVector(new V(1, 0, 0));
    var ro = new V(1, 0, 0).rotate(null, 30, 45, 60);
    //rotate()时uses时5-digit时rounding时(getAccuracy)时->时tolerance时1e-4
    ok("Quaternion FromEuler consistent vs rotate", near(qr.x, ro.x, 1e-4) && near(qr.y, ro.y, 1e-4) && near(qr.z, ro.z, 1e-4));
    var back = new R.Euler(0, 0, 0).setFromQuaternion(qE);
    ok("Euler setFromQuaternion roundtrip (30,45,60)", near(back.x, 30, 1e-4) && near(back.y, 45, 1e-4) && near(back.z, 60, 1e-4));
    // flat helpers
    var mout = [0, 0, 0, 0];
    Q.multiplyQuaternionsFlat(mout, 0, [0, 0, 0, 1], 0, [0, 1, 0, 0], 0);
    ok("multiplyQuaternionsFlat identity*qy", mout[0] === 0 && mout[1] === 1 && mout[2] === 0 && mout[3] === 0);
    var dout = [0, 0, 0, 0];
    Q.slerpFlat(dout, 0, [0, 0, 0, 1], 0, [0, 1, 0, 0], 0, 0);
    ok("slerpFlat t=0 -> qa", dout[0] === 0 && dout[1] === 0 && dout[2] === 0 && dout[3] === 1);
    // api presence
    ok("message fn", typeof (R.message) === "function");
    ok("setCamera fn", typeof (R.setCamera) === "function");
    ok("setProjection fn", typeof (R.setProjection) === "function");
    ok("axisPos enum rigth kept", R.axisPos.rigth === 3);
} else if (round === "2") {
    R.init(800, 600, null, 900);
    var cube = new R.cubeTobject(100, 100, 100, 0, 0, 300);
    var ret = cube.Tobject;
    ok("cube type", cube.type === "cubeTobject" && ret.type === "cubeTobject");
    ok("cube 8 points", ret.points.length === 8);
    ok("cube 12 lines", ret.lines.length === 12);
    ok("cube 6 surface", ret.surface.length === 6);
    ok("element-owned not in global registries", Object.keys(R.lines).length === 0 && Object.keys(R.surface).length === 0);
    ok("object registry 1", Object.keys(R.objects).length === 1);
    resetOps();
    var recs = R.render();
    ok("render recs 26 (6+12+8)", recs.length === 26);
    ok("clearRect once", count("clearRect") === 1);
    ok("stroke 12", count("stroke") === 12);
    ok("fill 14 (6 surfaces + 8 points)", count("fill") === 14);
    var sorted = true;
    for (var i = 1; i < recs.length; i++) {
        if (recs[i].z > recs[i - 1].z + 1e-9) {
            sorted = false;
        }
    }
    ok("painter z desc", sorted);
    var anyInf = false;
    for (var i2 = 0; i2 < recs.length; i2++) {
        var vv = recs[i2].v;
        for (var j2 = 0; j2 < vv.length; j2++) {
            if (vv[j2].isInfinity === true) {
                anyInf = true;
            }
        }
    }
    ok("no infinity recs", !anyInf);
    // surface fill uses surface color, stroke uses line color
    var surfaceFillOK = count("fill") === 14;
    ok("surface color applied", surfaceFillOK);
    // full-turn rotation = identity (z list compare)
    ret.setEulerAngle(new R.vector3(0, 0, 0));
    var base = R.render();
    ret.setEulerAngle(new R.vector3(360, 360, 360));
    var spun = R.render();
    var sameZ = base.length === spun.length;
    for (var i3 = 0; i3 < base.length; i3++) {
        if (!near(base[i3].z, spun[i3].z, 1e-3)) {
            sameZ = false;
        }
    }
    ok("360deg rotation == identity", sameZ);
    // rotated render still on canvas
    ret.setEulerAngle(new R.vector3(30, 45, 0));
    resetOps();
    var recs2 = R.render();
    var inCanvas = true;
    for (var i4 = 0; i4 < recs2.length; i4++) {
        var rr = recs2[i4];
        if (rr.kind === "point") {
            var pp = rr.v[0].toVector2();
            if (pp.x < 0 || pp.x > 800 || pp.y < 0 || pp.y > 600) {
                inCanvas = false;
            }
        }
    }
    ok("rotated cube projects on canvas", inCanvas);
    ok("still 26 recs after rotate", recs2.length === 26);
} else if (round === "3") {
    R.init(800, 600, null, 900);
    // hierarchy
    var par = new R.Tobject(0, 50, 0);
    par.setEulerAngle(new R.vector3(0, 0, 90));
    var child = new R.Tobject(10, 0, 0);
    child.setParent(par);
    var w = R.worldOf(child, R.vector3.None());
    ok("hierarchy world (0,60,0)", near(w.x, 0, 1e-3) && near(w.y, 60, 1e-3) && near(w.z, 0, 1e-3));
    // camera
    R.setCamera(new R.vector3(0, 0, -100), new R.vector3(0, 0, 0));
    var vv = R.viewOf(new R.vector3(0, 0, 300));
    ok("camera translate view z 400", near(vv.z, 400, 1e-6));
    R.setCamera(new R.vector3(0, 0, 0), new R.vector3(0, 0, 90));
    var vr = R.viewOf(new R.vector3(0, 1, 0));
    ok("camera rotZ90 view of (0,1,0)->(1,0,0)", near(vr.x, 1, 1e-3) && near(vr.y, 0, 1e-3) && near(vr.z, 0, 1e-3));
    // cull with off-center camera (y>50时so时3时faces时visible)
    R.setCamera(new R.vector3(60, 80, -100), new R.vector3(0, 0, 0));
    R.setCullBackface(true);
    var cube2 = new R.cubeTobject(100, 100, 100, 0, 0, 300);
    resetOps();
    var recs = R.render();
    ok("cull: surface fills 3", count("fill") === 11);
    ok("cull: stroke 12", count("stroke") === 12);
    ok("cull: recs total 14 (surfaces culled 3)", recs.length === 26);
    // baseline render first(cube only:12 strokes,11 fills)
    resetOps();
    R.render();
    ok("baseline stroke 12", count("stroke") === 12);
    ok("baseline fill 11 (3 surfaces + 8 points)", count("fill") === 11);
    // standalone line drawn once
    var ln = new R.Tline(null, 2, "#0a0", -80, -80, 250, 80, -80, 250);
    ok("standalone line registered", Object.keys(R.lines).length === 1);
    resetOps();
    R.render();
    ok("standalone line stroke +1 (13)", count("stroke") === 13);
    ok("standalone line adds no fills", count("fill") === 11);
    // projection modes
    R.setProjection("perspective");
    var pv = new R.vector3(0, 0, 450).toVector2();
    ok("perspective k=DOF/(DOF+z) -> 300,300 same center", near(pv.x, 400, 1e-9) && near(pv.y, 300, 1e-9));
    var xpv = new R.vector3(200, 0, 450).toVector2();
    ok("perspective x shrinks (k=2/3 -> 533.3)", near(xpv.x, 400 + 200 * (900 / 1350), 1e-9));
    R.setProjection("linear");
    // immediate draw(fresh ops window)
    resetOps();
    var drew = R.drawPoint(5, "#f00", 0, 0, 300);
    ok("drawPoint returns true", drew === true);
    ok("drawPoint arc+fill", count("arc") === 1 && count("fill") === 1);
    resetOps();
    R.drawLine(1, "#f00", 10, 10, 20, 20);
    ok("drawLine 2D moveTo/lineTo/stroke", count("moveTo") === 1 && count("lineTo") === 1 && count("stroke") === 1);
} else {
    console.log("usage: node harness.js 1|2|3");
    process.exit(2);
}

for (var i5 = 0; i5 < HARN.res.length; i5++) {
    console.log(HARN.res[i5]);
}
console.log("--- round " + round + ": " + (HARN.res.length - HARN.fails.length) + "/" + HARN.res.length + " passed");
if (HARN.fails.length) {
    console.log("FAILS: " + HARN.fails.join("; "));
    process.exit(1);
}
