/**虚拟3D引擎renderer文件(Canvas 2D software pipeline:world/view transform,depth attenuation projection,painter sort,cull)*/

/**element时transform(scale->rotZ->rotX->rotY->translate)时apply时to时v*/
lt_code.PseudoThreeD.applyMap = function (obj, v) {
    var PTD = lt_code.PseudoThreeD;
    var t = obj.transform;
    var p = v.clone();
    p.x = p.x * t.scale.x;
    p.y = p.y * t.scale.y;
    p.z = p.z * t.scale.z;
    p = p.rotate(null, t.eulerAngle);
    p.transform(t.position.x, t.position.y, t.position.z);
    return p;
};

/**inverse时transform(camera时space时transform时to时use时view时)*/
lt_code.PseudoThreeD.invApplyMap = function (obj, v) {
    var PTD = lt_code.PseudoThreeD;
    var t = obj.transform;
    var p = v.clone();
    p.transform(-t.position.x, -t.position.y, -t.position.z);
    p = p.rotY(-t.eulerAngle.y);
    p = p.rotX(-t.eulerAngle.x);
    p = p.rotZ(-t.eulerAngle.z);
    if (t.scale.x !== 0) {
        p.x = p.x / t.scale.x;
    }
    if (t.scale.y !== 0) {
        p.y = p.y / t.scale.y;
    }
    if (t.scale.z !== 0) {
        p.z = p.z / t.scale.z;
    }
    return p;
};

/**element时local时->时world(via时parent时chain)*/
lt_code.PseudoThreeD.worldOf = function (obj, v) {
    var p = v.clone();
    var cur = obj;
    while (cur) {
        p = lt_code.PseudoThreeD.applyMap(cur, p);
        cur = cur.transform.parent;
    }
    return p;
};

/**world时->时view(via时camera时chain)*/
lt_code.PseudoThreeD.viewOf = function (v) {
    var p = v.clone();
    var cur = lt_code.PseudoThreeD.camera;
    while (cur) {
        p = lt_code.PseudoThreeD.invApplyMap(cur, p);
        cur = cur.transform.parent;
    }
    return p;
};

/**camera时set(position vector3,euler vector3/numbers,deg)*/
lt_code.PseudoThreeD.setCamera = function (position, eulerAngle) {
    var PTD = lt_code.PseudoThreeD;
    if (!PTD.camera) {
        console.trace("引擎not init时时时call时init时first!");
        return;
    }
    if (position != null) {
        PTD.camera.transform.position = new PTD.vector3(position.x, position.y, position.z);
    }
    if (eulerAngle != null) {
        PTD.camera.transform.eulerAngle = new PTD.vector3(eulerAngle.x, eulerAngle.y, eulerAngle.z);
    }
};

/**collect时one时render时record时list时from时target时list(objects/lines/surface时+时children)
 * rec时kind:"point"|"line"|"surface",v时=view时space时points,z时=时avg view z
 */
lt_code.PseudoThreeD.collect = function (targets) {
    var PTD = lt_code.PseudoThreeD;
    var recs = [];
    function walk(obj) {
        var i;
        //point markers时only时for时Tobject-family(Tline/Tsurface时points时are时geometry,not时markers)
        var isMarkerHost = obj.type !== "Tline" && obj.type !== "Tsurface";
        if (isMarkerHost) {
            for (i = 0; i < obj.points.length; i++) {
                recs.push({ kind: "point", v: [PTD.viewOf(PTD.worldOf(obj, obj.points[i]))], z: 0, src: obj });
                recs[recs.length - 1].z = recs[recs.length - 1].v[0].z;
            }
        }
        var linesArr = obj.lines == null ? [] : obj.lines;
        var surfaceArr = obj.surface == null ? [] : obj.surface;
        for (i = 0; i < linesArr.length; i++) {
            var l = obj.lines[i];
            var vs = [];
            for (var j = 0; j < l.points.length; j++) {
                //元素own时transform时first,then时owner时obj时chain
                vs.push(PTD.viewOf(PTD.worldOf(obj, PTD.applyMap(l, l.points[j]))));
            }
            recs.push({ kind: "line", v: vs, z: (vs[0].z + vs[1].z) / 2, w: l.w, c: l.c, src: l });
        }
        for (i = 0; i < surfaceArr.length; i++) {
            var s = surfaceArr[i];
            var vs2 = [];
            for (var j2 = 0; j2 < s.points.length; j2++) {
                vs2.push(PTD.viewOf(PTD.worldOf(obj, PTD.applyMap(s, s.points[j2]))));
            }
            var avg = 0;
            for (var j3 = 0; j3 < vs2.length; j3++) {
                avg += vs2[j3].z;
            }
            recs.push({ kind: "surface", v: vs2, z: avg / vs2.length, c: s.c, src: s });
        }
        //standalone时target时is时itself时geometry
        if (obj.type === "Tline") {
            var vsT = [];
            for (var jT = 0; jT < obj.points.length; jT++) {
                vsT.push(PTD.viewOf(PTD.worldOf(obj, obj.points[jT])));
            }
            recs.push({ kind: "line", v: vsT, z: (vsT[0].z + vsT[1].z) / 2, w: obj.w, c: obj.c, src: obj });
        } else if (obj.type === "Tsurface") {
            var vsS = [];
            for (var jS = 0; jS < obj.points.length; jS++) {
                vsS.push(PTD.viewOf(PTD.worldOf(obj, obj.points[jS])));
            }
            var avgS = 0;
            for (var j4 = 0; j4 < vsS.length; j4++) {
                avgS += vsS[j4].z;
            }
            recs.push({ kind: "surface", v: vsS, z: avgS / vsS.length, c: obj.c, src: obj });
        }
        for (i = 0; i < obj.transform.child.length; i++) {
            walk(obj.transform.child[i]);
        }
    }
    for (var t = 0; t < targets.length; t++) {
        walk(targets[t]);
    }
    return recs;
};

/**backface时test(view时space;outward时winding时时when时n时dot时centroid时<时0时keep)*/
lt_code.PseudoThreeD.backFacing = function (vs) {
    if (vs.length < 3) {
        return false;
    }
    var ax = vs[1].x - vs[0].x, ay = vs[1].y - vs[0].y, az = vs[1].z - vs[0].z;
    var bx = vs[2].x - vs[0].x, by = vs[2].y - vs[0].y, bz = vs[2].z - vs[0].z;
    var nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
    return nx * vs[0].x + ny * vs[0].y + nz * vs[0].z >= 0;
};

/**depth时scale时at view z(cull not时use时k)*/
lt_code.PseudoThreeD.depthScale = function (z) {
    var PTD = lt_code.PseudoThreeD;
    if (PTD.PROJECTION === "perspective") {
        return PTD.DOF / (PTD.DOF + z);
    }
    return 1 - z / PTD.DOF;
};

/**painter时sort时(z时desc:large z时=far时first)时then时draw*/
lt_code.PseudoThreeD.draw = function (targets, w, c, r) {
    var PTD = lt_code.PseudoThreeD;
    var recs = PTD.collect(targets);
    recs.sort(function (a, b) {
        return b.z - a.z;
    });
    var drawList = [];
    for (var i = 0; i < recs.length; i++) {
        var rec = recs[i];
        if (PTD.CULLBACKFACE && rec.kind === "surface" && PTD.backFacing(rec.v)) {
            continue;
        }
        drawList.push(rec);
    }
    var ctx = PTD.ctx;
    for (i = 0; i < drawList.length; i++) {
        var rc = drawList[i];
        var pts = [];
        var bad = false;
        for (var j = 0; j < rc.v.length; j++) {
            var p2 = rc.v[j].toVector2();
            if (p2.isInfinity === true) {
                bad = true;
                break;
            }
            pts.push(p2);
        }
        if (bad) {
            continue;
        }
        if (rc.kind === "surface") {
            ctx.beginPath();
            ctx.moveTo(pts[0].x, pts[0].y);
            for (var k = 1; k < pts.length; k++) {
                ctx.lineTo(pts[k].x, pts[k].y);
            }
            ctx.closePath();
            ctx.fillStyle = c == null ? rc.c : c;
            ctx.fill();
        } else if (rc.kind === "line") {
            ctx.beginPath();
            ctx.moveTo(pts[0].x, pts[0].y);
            for (var k2 = 1; k2 < pts.length; k2++) {
                ctx.lineTo(pts[k2].x, pts[k2].y);
            }
            ctx.lineWidth = w == null ? rc.w : w;
            ctx.strokeStyle = c == null ? rc.c : c;
            ctx.stroke();
        } else {
            var rr = (r == null ? PTD.DEFAULT.WIDTH.POINT : r) * Math.max(0.1, PTD.depthScale(rc.v[0].z));
            if (rr <= 0) {
                continue;
            }
            ctx.beginPath();
            ctx.arc(pts[0].x, pts[0].y, rr, 0, Math.PI * 2);
            ctx.fillStyle = c == null ? PTD.DEFAULT.COLOR.POINT : c;
            ctx.fill();
        }
    }
    return recs;
};

/**auto targets时:no parent时registry时objects + standalone时lines/surface*/
lt_code.PseudoThreeD.sceneTargets = function () {
    var PTD = lt_code.PseudoThreeD;
    var out = [];
    var k;
    for (k in PTD.objects) {
        if (PTD.objects[k].transform.parent == null) {
            out.push(PTD.objects[k]);
        }
    }
    for (k in PTD.lines) {
        out.push(PTD.lines[k]);
    }
    for (k in PTD.surface) {
        out.push(PTD.surface[k]);
    }
    return out;
};

/**single render pass:clear时then auto init时if时need时then draw
 * @param {null|array|Tobject} list
 * @param {number} w point/line width override(null时=时use时element)
 * @param {string} c color override
 * @param {number} r point radius override
 */
lt_code.PseudoThreeD.render = function (list, w, c, r) {
    var PTD = lt_code.PseudoThreeD;
    if (!PTD.ISINIT) {
        PTD.init();
    }
    PTD.clear();
    var targets;
    if (list == null) {
        targets = PTD.sceneTargets();
    } else if (list.transform) {
        targets = [list];
    } else {
        targets = list;
    }
    return PTD.draw(targets, w, c, r);
};

/**3D时immediate point draw(no sort;user时drive时directly)*/
lt_code.PseudoThreeD.drawPoint = function (r, c, x, y, z) {
    var PTD = lt_code.PseudoThreeD;
    var p = PTD.viewOf(new PTD.vector3(x, y, z)).toVector2();
    if (p.isInfinity === true) {
        return false;
    }
    PTD.ctx.beginPath();
    PTD.ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
    PTD.ctx.fillStyle = c == null ? PTD.DEFAULT.COLOR.POINT : c;
    PTD.ctx.fill();
    return true;
};

/**2D时immediate line(same as原版伪3D时signature)*/
lt_code.PseudoThreeD.drawLine = function (w, c, x, y, x1, y1) {
    var PTD = lt_code.PseudoThreeD;
    var ctx = PTD.ctx;
    var xa = x, ya = y;
    if (typeof (x) === "object" && x != null) {
        xa = x.x;
        ya = x.y;
    }
    var xb = x1, yb = y1;
    if (typeof (x1) === "object" && x1 != null) {
        xb = x1.x;
        yb = x1.y;
    }
    ctx.beginPath();
    ctx.moveTo(xa, ya);
    ctx.lineTo(xb, yb);
    ctx.lineWidth = w == null ? PTD.DEFAULT.WIDTH.LINE : w;
    ctx.strokeStyle = c == null ? PTD.DEFAULT.COLOR.LINE : c;
    ctx.stroke();
};

/**逐像素阴影遮罩(2026-11-27-19-06-25 批次 C):把遮挡三角以灯为中心投到接收面(世界平面 y=planeY),
 * 在接收面的平面 2D(x,z)里裁剪到接收面轮廓(凸多边形 Sutherland-Hodgman),再把交角投屏填 rgba(0,0,0,dark/taps);
 * taps 抖动灯位 = PCF 软边。必须先在**世界平面**裁剪:远平面点 z>DOF 时 depthScale 为负,投屏会翻面(实测遮罩全空)。
 * opts:{light:{x,y,z},planeY,dark,taps,budget,jitter,blockers:[Tobject],clipWorld:[[世界顶点],…凸多边形]}
 * 在 base 绘制之后调用(引擎填充只读 s.c,本函数是叠加的半透明遮罩,不改 s.c)
 */
lt_code.PseudoThreeD.shadowMask = function (opts) {
    var PTD = lt_code.PseudoThreeD;
    var Lp = opts.light, planeY = opts.planeY, dark = opts.dark == null ? 0.5 : opts.dark;
    var taps = opts.taps > 0 ? opts.taps : 1, budget = opts.budget > 0 ? opts.budget : 0;
    var jr = opts.jitter == null ? 4 : opts.jitter;
    var ctx = PTD.ctx, i, k, m;
    // 接收面轮廓:世界凸多边形 -> 平面 2D(x,z),带符号面积定内侧
    var clips = [];
    var cw = opts.clipWorld == null ? [] : opts.clipWorld;
    for (i = 0; i < cw.length; i++) {
        var poly = [];
        for (k = 0; k < cw[i].length; k++) { poly.push({ x: cw[i][k].x, y: cw[i][k].z }); }
        if (poly.length >= 3) {
            var area = 0;
            for (k = 0; k < poly.length; k++) {
                var a2 = poly[k], b2 = poly[(k + 1) % poly.length];
                area += a2.x * b2.y - a2.y * b2.x;
            }
            clips.push({ p: poly, sign: area >= 0 ? 1 : -1 });
        }
    }
    if (clips.length === 0) { return { polys: 0, tris: 0, taps: taps }; }
    // 遮挡三角(世界坐标)按预算跨步取样(与 light.js 的 maxFaces 同一思路)
    var tris = [], bl = opts.blockers == null ? [] : opts.blockers;
    for (i = 0; i < bl.length; i++) {
        var ss = bl[i].surface == null ? [] : bl[i].surface;
        var n = ss.length, stride = budget > 0 && n > budget ? Math.ceil(n / budget) : 1;
        for (m = 0; m < n; m += stride) {
            var pts = ss[m].points;
            if (pts.length < 3) { continue; }
            var a3 = PTD.applyMap(bl[i], pts[0]), b3 = PTD.applyMap(bl[i], pts[1]), c3 = PTD.applyMap(bl[i], pts[2]);
            tris.push(a3.x, a3.y, a3.z, b3.x, b3.y, b3.z, c3.x, c3.y, c3.z);
        }
    }
    var T = tris.length / 9, filled = 0, alpha = dark / taps;
    ctx.fillStyle = "rgba(0,0,0," + alpha + ")";
    for (var t = 0; t < taps; t++) {
        var jx = 0, jz = 0;
        if (taps > 1) {
            var side = Math.round(Math.sqrt(taps));
            jx = (t % side - (side - 1) / 2) * jr;
            jz = (Math.floor(t / side) - (side - 1) / 2) * jr;
        }
        var lx = Lp.x + jx, ly = Lp.y, lz = Lp.z + jz;
        for (var q = 0; q < T; q++) {
            var o = q * 9, out = [], ok = true;
            for (m = 0; m < 3; m++) {
                var vx = tris[o + m * 3] - lx, vy = tris[o + m * 3 + 1] - ly, vz = tris[o + m * 3 + 2] - lz;
                var tt = (planeY - ly) / vy;
                // t >= 1:平面点在遮挡顶点之外 -> 顶点落在灯与接收面之间才可能遮挡
                if (tt < 1) { ok = false; break; }
                out.push({ x: lx + vx * tt, y: lz + vz * tt });
            }
            if (!ok) { continue; }
            for (var ci = 0; ci < clips.length; ci++) {
                var cp = clips[ci].p, sg = clips[ci].sign, p2 = out;
                for (var e = 0; e < cp.length && p2.length > 0; e++) {
                    p2 = clipHalf(p2, cp[e], cp[(e + 1) % cp.length], sg);
                }
                if (p2.length >= 3) {
                    // 交角在世界平面内(受面范围内) -> 投屏坐标安全
                    var sp = [];
                    for (var z2 = 0; z2 < p2.length; z2++) {
                        var v2 = PTD.viewOf(new PTD.vector3(p2[z2].x, planeY, p2[z2].y)).toVector2();
                        if (v2.isInfinity === true) { sp = null; break; }
                        sp.push(v2);
                    }
                    if (sp == null || sp.length < 3) { continue; }
                    ctx.beginPath();
                    ctx.moveTo(sp[0].x, sp[0].y);
                    for (var z3 = 1; z3 < sp.length; z3++) { ctx.lineTo(sp[z3].x, sp[z3].y); }
                    ctx.closePath();
                    ctx.fill();
                    filled++;
                }
            }
        }
    }
    return { polys: filled, tris: T, taps: taps, alpha: alpha };
};

/**凸半平面裁剪:保留 cross(B-A,P-A) 与 sign 同侧的部分(接收面轮廓凸,逐边裁剪 = Sutherland-Hodgman)
 */
function clipHalf(poly, A, B, sign) {
    var out = [], n = poly.length;
    var ex = B.x - A.x, ey = B.y - A.y;
    function f(p) { return (ex * (p.y - A.y) - ey * (p.x - A.x)) * sign; }
    for (var i = 0; i < n; i++) {
        var cur = poly[i], nxt = poly[(i + 1) % n];
        var fc = f(cur), fn = f(nxt);
        if (fc >= 0) { out.push(cur); }
        if ((fc < 0) !== (fn < 0)) {
            var t = fc / (fc - fn);
            out.push({ x: cur.x + (nxt.x - cur.x) * t, y: cur.y + (nxt.y - cur.y) * t });
        }
    }
    return out;
}

/**屏幕空间文字叠加(2026-11-28-13-28-00,design §4 方案 A):把世界坐标投屏后用 ctx.fillText 画文字,
 * 字号随 depthScale(z) 缩放,`maxW`(设计像素)逐词换行(逐词 measureText 贪心装箱)。
 * **在 base 绘制之后调用**(叠加层,不改 s.c,与逐面着色共存;文字不参与 painter 排序)。
 * opts:{color,size,maxW,lineH,align,baseline}
 * @returns {lines,drawn,x,y,fs} 投屏失败返回 0 行
 */
lt_code.PseudoThreeD.fillTextAt = function (text, x, y, z, opts) {
    var PTD = lt_code.PseudoThreeD, ctx = PTD.ctx;
    if (text == null || String(text) === "") { return { lines: 0, drawn: 0 };
    }
    var o = opts == null ? {} : opts;
    var size = o.size > 0 ? o.size : 14, color = o.color == null ? "#111" : o.color;
    var v = PTD.viewOf(new PTD.vector3(x, y, z));
    var p = v.toVector2();
    if (p.isInfinity === true) { return { lines: 0, drawn: 0, fs: 0 };
    }
    var k = PTD.depthScale(v.z), fs = Math.max(6, Math.round(size * k));
    var maxW = o.maxW > 0 ? o.maxW * k : 0, lineH = o.lineH > 0 ? o.lineH * k : fs + 3;
    var toks = String(text).match(/[A-Za-z0-9.\/:_\-]+|\s+|./g) || [];
    var lines = [], cur = "", curW = 0;
    ctx.font = fs + "px sans-serif";
    for (var i = 0; i < toks.length; i++) {
        var t = toks[i];
        if (maxW === 0) { cur += t; continue; }
        var w = ctx.measureText(t).width;
        if (curW + w > maxW && cur !== "") { lines.push(cur); cur = t; curW = w; }
        else { cur += t; curW += w; }
    }
    if (cur !== "") { lines.push(cur); }
    ctx.fillStyle = color;
    ctx.textAlign = o.align == null ? "center" : o.align;
    ctx.textBaseline = o.baseline == null ? "middle" : o.baseline;
    var drawn = 0;
    for (var j = 0; j < lines.length; j++) {
        ctx.fillText(lines[j], p.x, p.y + (j - (lines.length - 1) / 2) * lineH);
        drawn++;
    }
    return { lines: lines.length, drawn: drawn, x: p.x, y: p.y, fs: fs };
};
