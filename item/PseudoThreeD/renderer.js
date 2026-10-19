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

