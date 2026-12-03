/**虚拟3D引擎objects文件(Tobject、Tline、Tsurface、cubeTobject等派体)
 * 修复 vs 原版伪3D:元素内object时lines/surface时registry时not时register(避免重复画),Tsurface arg loop时fixed(step 3)
 */

/**基本场景object(container of points/lines/surface)*/
lt_code.PseudoThreeD.Tobject = class {
    constructor(x, y, z, ex, ey, ez, sx, sy, sz) {
        var PTD = lt_code.PseudoThreeD;
        var Tx, Ty, Tz, TeulerAngleX, TeulerAngleY, TeulerAngleZ, TscaleX, TscaleY, TscaleZ;
        if (x == null) {
            Tx = 0, Ty = 0, Tz = 0;
            TeulerAngleX = 0, TeulerAngleY = 0, TeulerAngleZ = 0;
            TscaleX = 1, TscaleY = 1, TscaleZ = 1;
        } else if (typeof (x) === "number") {
            Tx = x, Ty = y == null ? 0 : y, Tz = z == null ? 0 : z;
            TeulerAngleX = ex == null ? 0 : ex, TeulerAngleY = ey == null ? 0 : ey, TeulerAngleZ = ez == null ? 0 : ez;
            TscaleX = sx == null ? 1 : sx, TscaleY = sy == null ? 1 : sy, TscaleZ = sz == null ? 1 : sz;
        } else {
            // 同原版signature时pass时(vector3 x, vector3 y, vector3 z)
            Tx = x.x, Ty = x.y, Tz = x.z;
            TeulerAngleX = y == null ? 0 : y.x, TeulerAngleY = y == null ? 0 : y.y, TeulerAngleZ = y == null ? 0 : y.z;
            TscaleX = z == null ? 1 : z.x, TscaleY = z == null ? 1 : z.y, TscaleZ = z == null ? 1 : z.z;
        }
        /**transform chain*/
        this.transform = {
            parent: null,
            position: new PTD.vector3(Tx, Ty, Tz),
            eulerAngle: new PTD.vector3(TeulerAngleX, TeulerAngleY, TeulerAngleZ),
            scale: new PTD.vector3(TscaleX, TscaleY, TscaleZ),
            child: [],
        };
        this.points = [];
        this.lines = [];
        this.surface = [];
        this.activity = true;
        this.UUID = PTD.newUUID();
        this.type = "Tobject";
        PTD.objects[this.UUID] = this;
    }

    /**position set(absolute)*/
    setPosition(x, y, z) {
        if (typeof (x) === "object" && x != null) {
            this.transform.position = new lt_code.PseudoThreeD.vector3(x.x, x.y, x.z);
        } else {
            this.transform.position = new lt_code.PseudoThreeD.vector3(x == null ? 0 : x, y == null ? 0 : y, z == null ? 0 : z);
        }
        return this;
    }

    /**translate(additive)*/
    translate(x, y, z) {
        this.transform.position.transform(x == null ? 0 : x, y == null ? 0 : y, z == null ? 0 : z);
        return this;
    }

    /**euler angle(deg, set absolute)*/
    setEulerAngle(x, y, z) {
        if (typeof (x) === "object" && x != null) {
            this.transform.eulerAngle = new lt_code.PseudoThreeD.vector3(x.x, x.y, x.z);
        } else {
            this.transform.eulerAngle = new lt_code.PseudoThreeD.vector3(x == null ? 0 : x, y == null ? 0 : y, z == null ? 0 : z);
        }
        return this;
    }

    setScale(x, y, z) {
        if (typeof (x) === "object" && x != null) {
            this.transform.scale = new lt_code.PseudoThreeD.vector3(x.x, x.y, x.z);
        } else {
            this.transform.scale = new lt_code.PseudoThreeD.vector3(x == null ? 1 : x, y == null ? 1 : y, z == null ? 1 : z);
        }
        return this;
    }

    /**parent set(this时under时obj)*/
    setParent(obj) {
        if (obj === this) {
            console.trace("引擎循环parent not allow!");
            return this;
        }
        this.transform.parent = obj;
        obj.transform.child.push(this);
        return this;
    }

    addChild(obj) {
        if (obj === this) {
            console.trace("引擎循环parent not allow!");
            return this;
        }
        obj.transform.parent = this;
        this.transform.child.push(obj);
        return this;
    }

    /**draw this(and 全部descendants时;clear not call时painter时auto时draw时call时inside)*/
    drawObject(w, c, r) {
        return lt_code.PseudoThreeD.draw([this], w, c, r);
    }

    /**center(world时avg时points)*/
    getCenter() {
        var PTD = lt_code.PseudoThreeD;
        if (!this.points.length) {
            return this.transform.position.clone();
        }
        var sum = PTD.vector3.None();
        for (var i = 0; i < this.points.length; i++) {
            sum.transform(this.points[i].x, this.points[i].y, this.points[i].z);
        }
        sum.zoom(1 / this.points.length);
        return sum;
    }

    toString() {
        return this.UUID;
    }
};

/**独立线(element内object时lines时仅,registry时not时touch时->时no时double时draw)
 * @param {null|string|lt_code.PseudoThreeD.Tobject} n parent(null时时standalone时时register)
 * @param {number} w width
 * @param {string} c color
 * @param {number|vector3} x0 line时start(number时时3coords,object时时two endpoints时compatible)
 * @param {number|vector3} y0
 * @param {number} z0
 * @param {number} x1
 * @param {number} y1
 * @param {number} z1
 */
lt_code.PseudoThreeD.Tline = class {
    constructor(n, w, c, x0, y0, z0, x1, y1, z1) {
        var PTD = lt_code.PseudoThreeD;
        this.n = n == null ? null : n;
        this.w = w == null ? PTD.DEFAULT.WIDTH.LINE : w;
        this.c = c == null ? PTD.DEFAULT.COLOR.LINE : c;
        this.points = [];
        if (typeof (x0) === "number") {
            this.points.push(new PTD.vector3(x0, y0 == null ? 0 : y0, z0 == null ? 0 : z0));
            this.points.push(new PTD.vector3(x1 == null ? 0 : x1, y1 == null ? 0 : y1, z1 == null ? 0 : z1));
        } else {
            this.points.push(new PTD.vector3(x0.x, x0.y, x0.z));
            this.points.push(new PTD.vector3(y0.x, y0.y, y0.z));
        }
        this.transform = {
            parent: null,
            position: new PTD.vector3(),
            eulerAngle: new PTD.vector3(),
            scale: new PTD.vector3(1, 1, 1),
            child: [],
        };
        this.UUID = PTD.newUUID(this.n);
        this.type = "Tline";
        /**修复 vs原版:only standalone(n时empty)时registry*/
        if (!this.n) {
            PTD.lines[this.UUID] = this;
        }
    }

    setPosition(x, y, z) {
        if (typeof (x) === "object" && x != null) {
            this.transform.position = new lt_code.PseudoThreeD.vector3(x.x, x.y, x.z);
        } else {
            this.transform.position = new lt_code.PseudoThreeD.vector3(x == null ? 0 : x, y == null ? 0 : y, z == null ? 0 : z);
        }
        return this;
    }

    translate(x, y, z) {
        this.transform.position.transform(x == null ? 0 : x, y == null ? 0 : y, z == null ? 0 : z);
        return this;
    }

    setEulerAngle(x, y, z) {
        if (typeof (x) === "object" && x != null) {
            this.transform.eulerAngle = new lt_code.PseudoThreeD.vector3(x.x, x.y, x.z);
        } else {
            this.transform.eulerAngle = new lt_code.PseudoThreeD.vector3(x == null ? 0 : x, y == null ? 0 : y, z == null ? 0 : z);
        }
        return this;
    }

    setScale(x, y, z) {
        if (typeof (x) === "object" && x != null) {
            this.transform.scale = new lt_code.PseudoThreeD.vector3(x.x, x.y, x.z);
        } else {
            this.transform.scale = new lt_code.PseudoThreeD.vector3(x == null ? 1 : x, y == null ? 1 : y, z == null ? 1 : z);
        }
        return this;
    }

    setColor(c) {
        this.c = c;
        return this;
    }

    drawObject(w, c, r) {
        return lt_code.PseudoThreeD.draw([this], w, c, r);
    }

    toString() {
        return this.UUID;
    }
};

/**独立面(fan时triangulate时inside时renderer时;arg loop时fixed vs原版)
 * @param {null|string|Tobject} n
 * @param {string} c color
 * @param {...number|vector3} arg 3 coords each(number时时stream)时or时vector3 each
 */
lt_code.PseudoThreeD.Tsurface = class {
    constructor(n, c) {
        var PTD = lt_code.PseudoThreeD;
        this.n = n == null ? null : n;
        this.c = c == null ? PTD.DEFAULT.COLOR.SURFACE : c;
        this.points = [];
        for (var i = 2; i < arguments.length; i++) {
            var a = arguments[i];
            if (typeof (a) === "number") {
                this.points.push(new PTD.vector3(a, arguments[i + 1] == null ? 0 : arguments[i + 1], arguments[i + 2] == null ? 0 : arguments[i + 2]));
                i = i + 2;
            } else if (a != null) {
                this.points.push(new PTD.vector3(a.x, a.y, a.z));
            }
        }
        this.transform = {
            parent: null,
            position: new PTD.vector3(),
            eulerAngle: new PTD.vector3(),
            scale: new PTD.vector3(1, 1, 1),
            child: [],
        };
        this.UUID = PTD.newUUID(this.n);
        this.type = "Tsurface";
        if (!this.n) {
            PTD.surface[this.UUID] = this;
        }
    }

    /**fan时triangle时list([0,i,i+1])*/
    triangulate() {
        var tris = [];
        for (var i = 1; i + 1 < this.points.length; i++) {
            tris.push([0, i, i + 1]);
        }
        return tris;
    }

    setPosition(x, y, z) {
        if (typeof (x) === "object" && x != null) {
            this.transform.position = new lt_code.PseudoThreeD.vector3(x.x, x.y, x.z);
        } else {
            this.transform.position = new lt_code.PseudoThreeD.vector3(x == null ? 0 : x, y == null ? 0 : y, z == null ? 0 : z);
        }
        return this;
    }

    translate(x, y, z) {
        this.transform.position.transform(x == null ? 0 : x, y == null ? 0 : y, z == null ? 0 : z);
        return this;
    }

    setEulerAngle(x, y, z) {
        if (typeof (x) === "object" && x != null) {
            this.transform.eulerAngle = new lt_code.PseudoThreeD.vector3(x.x, x.y, x.z);
        } else {
            this.transform.eulerAngle = new lt_code.PseudoThreeD.vector3(x == null ? 0 : x, y == null ? 0 : y, z == null ? 0 : z);
        }
        return this;
    }

    setScale(x, y, z) {
        if (typeof (x) === "object" && x != null) {
            this.transform.scale = new lt_code.PseudoThreeD.vector3(x.x, x.y, x.z);
        } else {
            this.transform.scale = new lt_code.PseudoThreeD.vector3(x == null ? 1 : x, y == null ? 1 : y, z == null ? 1 : z);
        }
        return this;
    }

    setColor(c) {
        this.c = c;
        return this;
    }

    drawObject(w, c, r) {
        return lt_code.PseudoThreeD.draw([this], w, c, r);
    }

    toString() {
        return this.UUID;
    }
};

/**立方体(object时8时points,12时lines,6时surface;winding时out时consistent时when时cull)*/
lt_code.PseudoThreeD.cubeTobject = class {
    constructor(l, w, h, x, y, z, ex, ey, ez, sx, sy, sz) {
        if (l == null || l <= 0.00001) {
            l = 0.00001;
        }
        if (w == null || w <= 0.00001) {
            w = 0.00001;
        }
        if (h == null || h <= 0.00001) {
            h = 0.00001;
        }
        var PTD = lt_code.PseudoThreeD;
        var ret = new PTD.Tobject(x, y, z, ex, ey, ez, sx, sy, sz);
        ret.type = "cubeTobject";
        this.type = "cubeTobject";
        ret.base = this;
        this.Tobject = ret;
        this.UUID = ret.UUID;
        this.activity = ret.activity;
        this.transform = ret.transform;
        var points = ret.points;
        points[0] = new PTD.vector3(l / 2, w / 2, -h / 2);
        points[1] = new PTD.vector3(l / 2, -w / 2, -h / 2);
        points[2] = new PTD.vector3(-l / 2, -w / 2, -h / 2);
        points[3] = new PTD.vector3(-l / 2, w / 2, -h / 2);
        points[4] = new PTD.vector3(l / 2, w / 2, h / 2);
        points[5] = new PTD.vector3(l / 2, -w / 2, h / 2);
        points[6] = new PTD.vector3(-l / 2, -w / 2, h / 2);
        points[7] = new PTD.vector3(-l / 2, w / 2, h / 2);
        // 12 edge
        ret.lines.push(new PTD.Tline(ret.UUID, PTD.DEFAULT.WIDTH.LINE, PTD.DEFAULT.COLOR.LINE, points[0], points[1]));
        ret.lines.push(new PTD.Tline(ret.UUID, PTD.DEFAULT.WIDTH.LINE, PTD.DEFAULT.COLOR.LINE, points[1], points[2]));
        ret.lines.push(new PTD.Tline(ret.UUID, PTD.DEFAULT.WIDTH.LINE, PTD.DEFAULT.COLOR.LINE, points[2], points[3]));
        ret.lines.push(new PTD.Tline(ret.UUID, PTD.DEFAULT.WIDTH.LINE, PTD.DEFAULT.COLOR.LINE, points[3], points[0]));
        ret.lines.push(new PTD.Tline(ret.UUID, PTD.DEFAULT.WIDTH.LINE, PTD.DEFAULT.COLOR.LINE, points[4], points[5]));
        ret.lines.push(new PTD.Tline(ret.UUID, PTD.DEFAULT.WIDTH.LINE, PTD.DEFAULT.COLOR.LINE, points[5], points[6]));
        ret.lines.push(new PTD.Tline(ret.UUID, PTD.DEFAULT.WIDTH.LINE, PTD.DEFAULT.COLOR.LINE, points[6], points[7]));
        ret.lines.push(new PTD.Tline(ret.UUID, PTD.DEFAULT.WIDTH.LINE, PTD.DEFAULT.COLOR.LINE, points[7], points[4]));
        ret.lines.push(new PTD.Tline(ret.UUID, PTD.DEFAULT.WIDTH.LINE, PTD.DEFAULT.COLOR.LINE, points[0], points[4]));
        ret.lines.push(new PTD.Tline(ret.UUID, PTD.DEFAULT.WIDTH.LINE, PTD.DEFAULT.COLOR.LINE, points[1], points[5]));
        ret.lines.push(new PTD.Tline(ret.UUID, PTD.DEFAULT.WIDTH.LINE, PTD.DEFAULT.COLOR.LINE, points[2], points[6]));
        ret.lines.push(new PTD.Tline(ret.UUID, PTD.DEFAULT.WIDTH.LINE, PTD.DEFAULT.COLOR.LINE, points[3], points[7]));
        // 6面(outward时winding)
        ret.surface.push(new PTD.Tsurface(ret.UUID, PTD.DEFAULT.COLOR.SURFACE, points[0], points[1], points[2], points[3]));
        ret.surface.push(new PTD.Tsurface(ret.UUID, PTD.DEFAULT.COLOR.SURFACE, points[7], points[6], points[5], points[4]));
        ret.surface.push(new PTD.Tsurface(ret.UUID, PTD.DEFAULT.COLOR.SURFACE, points[0], points[4], points[5], points[1]));
        ret.surface.push(new PTD.Tsurface(ret.UUID, PTD.DEFAULT.COLOR.SURFACE, points[2], points[6], points[7], points[3]));
        ret.surface.push(new PTD.Tsurface(ret.UUID, PTD.DEFAULT.COLOR.SURFACE, points[0], points[3], points[7], points[4]));
        ret.surface.push(new PTD.Tsurface(ret.UUID, PTD.DEFAULT.COLOR.SURFACE, points[1], points[5], points[6], points[2]));
    }

    drawObject(w, c, r) {
        return this.Tobject.drawObject(w, c, r);
    }

    toString() {
        return this.Tobject.UUID;
    }
};

