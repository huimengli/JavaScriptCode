/**虚拟3D引擎数学文件(向量、欧拉、四元数;原版伪3D的rotate()为角度丢->修复)
 */

/**三维向量*/
lt_code.PseudoThreeD.vector3 = class {
    /**
     * 构造函数
     * @param {number} x
     * @param {number} y
     * @param {number} z
     */
    constructor(x, y, z) {
        this.x = x === void 0 ? 0 : x;
        this.y = y === void 0 ? 0 : y;
        this.z = z === void 0 ? 0 : z;
    }

    /**默认(0,0,0)*/
    static None() {
        return new lt_code.PseudoThreeD.vector3(0, 0, 0);
    }

    /**超越深度*/
    static Infinity() {
        var max = lt_code.PseudoThreeD.MAXVALUE;
        var v = new lt_code.PseudoThreeD.vector3(max, max, max);
        v.isInfinity = true;
        return v;
    }

    /**x轴正*/
    static right() {
        return new lt_code.PseudoThreeD.vector3(1, 0, 0);
    }

    /**x轴负*/
    static left() {
        return new lt_code.PseudoThreeD.vector3(-1, 0, 0);
    }

    /**y轴正(Canvas画为y正下,同原版)*/
    static down() {
        return new lt_code.PseudoThreeD.vector3(0, 1, 0);
    }

    /**y轴负*/
    static up() {
        return new lt_code.PseudoThreeD.vector3(0, -1, 0);
    }

    /**z轴正(深度为)*/
    static forward() {
        return new lt_code.PseudoThreeD.vector3(0, 0, 1);
    }

    /**z轴负*/
    static back() {
        return new lt_code.PseudoThreeD.vector3(0, 0, -1);
    }

    static One() {
        return new lt_code.PseudoThreeD.vector3(1, 1, 1);
    }

    /**画最大宽度*/
    MaxWidth() {
        var cas = lt_code.PseudoThreeD.cas;
        return cas ? cas.width : lt_code.variable.width;
    }

    /**画最大高度*/
    MaxHeight() {
        var cas = lt_code.PseudoThreeD.cas;
        return cas ? cas.height : lt_code.variable.height;
    }

    /**变换(位移,此)*/
    transform(x, y, z) {
        x = x == null ? 0 : x;
        y = y == null ? 0 : y;
        z = z == null ? 0 : z;
        this.x = this.x + x;
        this.y = this.y + y;
        this.z = this.z + z;
        return this;
    }

    /**轴旋转基础(deg,(u,v)->(u*cos-u? no:(u*c-v*s, u*s+v*c),角度保持修复)
     * z轴:(u,v)=(x,y)
     * @param {number} angleDeg 角度(deg)
     */
    rotZ(angleDeg) {
        var rad = angleDeg * Math.PI / 180;
        return new lt_code.PseudoThreeD.vector3(this.x * Math.cos(rad) - this.y * Math.sin(rad), this.x * Math.sin(rad) + this.y * Math.cos(rad), this.z);
    }

    /**x轴旋转:(u,v)=(y,z)
     * @param {number} angleDeg
     */
    rotX(angleDeg) {
        var rad = angleDeg * Math.PI / 180;
        return new lt_code.PseudoThreeD.vector3(this.x, this.y * Math.cos(rad) - this.z * Math.sin(rad), this.y * Math.sin(rad) + this.z * Math.cos(rad));
    }

    /**y轴旋转:(u,v)=(z,x)(同右手系)
     * @param {number} angleDeg
     */
    rotY(angleDeg) {
        var rad = angleDeg * Math.PI / 180;
        return new lt_code.PseudoThreeD.vector3(this.z * Math.sin(rad) + this.x * Math.cos(rad), this.y, this.z * Math.cos(rad) - this.x * Math.sin(rad));
    }

    /**旋转(此)返回(new,同原版签名)
     * 轴:参数x为x轴角度、y为y轴、z为z轴,应用顺序 z轴->x轴->y轴(同原版顺序)
     * @param {any} c 旋转中心(null/undefined时为原点)
     * @param {number|lt_code.PseudoThreeD.vector3} x 欧拉x
     * @param {number} y
     * @param {number} z
     */
    rotate(c, x, y, z) {
        var PTD = lt_code.PseudoThreeD;
        var ex, ey, ez;
        if (typeof (x) === "object" && x != null) {
            ex = x.x;
            ey = x.y;
            ez = x.z;
        } else {
            ex = x == null ? 0 : x;
            ey = y == null ? 0 : y;
            ez = z == null ? 0 : z;
        }
        var cx = c == null ? 0 : c.x;
        var cy = c == null ? 0 : c.y;
        var cz = c == null ? 0 : c.z;
        var p = new PTD.vector3(this.x - cx, this.y - cy, this.z - cz);
        p = p.rotZ(ez);
        p = p.rotX(ex);
        p = p.rotY(ey);
        if (c != null) {
            p.transform(cx, cy, cz);
        }
        var ACC = PTD.ACCURACY;
        p.x = PTD.getAccuracy(p.x, ACC);
        p.y = PTD.getAccuracy(p.y, ACC);
        p.z = PTD.getAccuracy(p.z, ACC);
        return p;
    }

    /**与axis(eulerAngle为vector3)旋转此(axis为null时原点)*/
    get3DAngle() {
        var x = this.x;
        var y = this.y;
        var z = this.z;
        if (x === 0 && y === 0 && z === 0) {
            return null;
        }
        return [lt_code.PseudoThreeD.vector3.getAngle(lt_code.PseudoThreeD.vector3.right(), this), lt_code.PseudoThreeD.vector3.getAngle(lt_code.PseudoThreeD.vector3.down(), this), lt_code.PseudoThreeD.vector3.getAngle(lt_code.PseudoThreeD.vector3.forward(), this)];
    }

    /**difference(this, another)*/
    getDifference(another) {
        return new lt_code.PseudoThreeD.vector3(this.x - another.x, this.y - another.y, this.z - another.z);
    }

    /**clone*/
    clone() {
        return new lt_code.PseudoThreeD.vector3(this.x, this.y, this.z);
    }

    /**缩放此(uniform)*/
    zoom(zoom) {
        this.x = this.x * zoom;
        this.y = this.y * zoom;
        this.z = this.z * zoom;
        return this;
    }

    /**缩放(v,zoom)*/
    static zoom(v, zoom) {
        return new lt_code.PseudoThreeD.vector3(v.x * zoom, v.y * zoom, v.z * zoom);
    }

    /**两向量角度(deg)*/
    static getAngle(v1, v2) {
        if (!v1 || !v2) {
            return null;
        }
        var l1 = Math.sqrt(v1.x * v1.x + v1.y * v1.y + v1.z * v1.z);
        var l2 = Math.sqrt(v2.x * v2.x + v2.y * v2.y + v2.z * v2.z);
        if (l1 === 0 || l2 === 0) {
            return null;
        }
        var u = (v1.x * v2.x + v1.y * v2.y + v1.z * v2.z) / (l1 * l2);
        u = u > 1 ? 1 : (u < -1 ? -1 : u);
        return Math.acos(u) * 180 / Math.PI;
    }

    /**abs*/
    getAbs() {
        return new lt_code.PseudoThreeD.vector3(Math.abs(this.x), Math.abs(this.y), Math.abs(this.z));
    }

    /**length*/
    getLength() {
        return Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z);
    }

    /**3D视坐标->2D画坐标(depth attenuation,见core.js时PROJECTION时two mode)*/
    toVector2() {
        var PTD = lt_code.PseudoThreeD;
        if (this.isInfinity === true || this.z >= PTD.DOF) {
            return PTD.vector2.Infinity();
        }
        var center = PTD.axisCenter();
        var k;
        if (PTD.PROJECTION === "perspective") {
            k = PTD.DOF / (PTD.DOF + this.z);
        } else {
            k = 1 - this.z / PTD.DOF;
        }
        if (k <= 0) {
            return PTD.vector2.Infinity();
        }
        return new PTD.vector2(center.x + this.x * k, center.y + this.y * k);
    }

    toString(ACC) {
        ACC = ACC == null ? lt_code.PseudoThreeD.ACCURACY : ACC;
        return "(" + this.x + ", " + this.y + ", " + this.z + ")";
    }
};

/**二维向量*/
lt_code.PseudoThreeD.vector2 = class {
    constructor(x, y) {
        this.x = x === void 0 ? 0 : x;
        this.y = y === void 0 ? 0 : y;
    }

    static None() {
        return new lt_code.PseudoThreeD.vector2(0, 0);
    }

    static Infinity() {
        var max = lt_code.PseudoThreeD.MAXVALUE;
        var v = new lt_code.PseudoThreeD.vector2(max, max);
        v.isInfinity = true;
        return v;
    }

    static right() {
        return new lt_code.PseudoThreeD.vector2(1, 0);
    }

    static left() {
        return new lt_code.PseudoThreeD.vector2(-1, 0);
    }

    static down() {
        return new lt_code.PseudoThreeD.vector2(0, 1);
    }

    static up() {
        return new lt_code.PseudoThreeD.vector2(0, -1);
    }

    MaxWidth() {
        var cas = lt_code.PseudoThreeD.cas;
        return cas ? cas.width : lt_code.variable.width;
    }

    MaxHeight() {
        var cas = lt_code.PseudoThreeD.cas;
        return cas ? cas.height : lt_code.variable.height;
    }

    transform(x, y) {
        this.x = this.x + (x == null ? 0 : x);
        this.y = this.y + (y == null ? 0 : y);
        return this;
    }

    /**平面旋转(angleDeg deg,角度保持修复)*/
    rotate(angleDeg) {
        var rad = angleDeg * Math.PI / 180;
        return new lt_code.PseudoThreeD.vector2(this.x * Math.cos(rad) - this.y * Math.sin(rad), this.x * Math.sin(rad) + this.y * Math.cos(rad));
    }

    /**平面旋转(angleDeg deg,角度保持修复)*/
    clone() {
        return new lt_code.PseudoThreeD.vector2(this.x, this.y);
    }

    zoom(zoom) {
        this.x = this.x * zoom;
        this.y = this.y * zoom;
        return this;
    }

    static zoom(v, zoom) {
        return new lt_code.PseudoThreeD.vector2(v.x * zoom, v.y * zoom);
    }

    getLength() {
        return Math.sqrt(this.x * this.x + this.y * this.y);
    }

    toString(ACC) {
        return "(" + this.x + ", " + this.y + ")";
    }
};

/**欧拉角(引擎版完成)*/
lt_code.PseudoThreeD.Euler = class {
    constructor(x, y, z, order) {
        this._x = x === void 0 ? 0 : x;
        this._y = y === void 0 ? 0 : y;
        this._z = z === void 0 ? 0 : z;
        this._order = order === void 0 ? "XYZ" : order;
    }

    get isEuler() {
        return true;
    }

    get x() {
        return this._x;
    }

    get y() {
        return this._y;
    }

    get z() {
        return this._z;
    }

    get order() {
        return this._order;
    }

    set(x, y, z, order) {
        this._x = x == null ? this._x : x;
        this._y = y == null ? this._y : y;
        this._z = z == null ? this._z : z;
        this._order = order || this._order;
        return this;
    }

    clone() {
        return new lt_code.PseudoThreeD.Euler(this._x, this._y, this._z, this._order);
    }

    /**四元数->欧拉角(deg,与FromEuler时compose(qy*qx*qz)一致时inverse;接近gimbal时ez精度丢)*/
    setFromQuaternion(q, order) {
        var PTD = lt_code.PseudoThreeD;
        var f = q.rotateVector(PTD.vector3.forward());
        var sinEx = Math.max(-1, Math.min(1, -f.y));
        var exRad = Math.asin(sinEx);
        var cx = Math.sqrt(1 - sinEx * sinEx);
        var eyRad = Math.atan2(f.x, f.z);
        var ezRad;
        if (Math.abs(cx) > 1e-9) {
            var f2 = q.rotateVector(PTD.vector3.right());
            ezRad = Math.asin(Math.max(-1, Math.min(1, f2.y / cx)));
        } else {
            ezRad = 0;
        }
        this._x = exRad * 180 / Math.PI;
        this._y = eyRad * 180 / Math.PI;
        this._z = ezRad * 180 / Math.PI;
        this._order = order || this._order;
        return this;
    }
};

/**四元数(引擎版完成)*/
lt_code.PseudoThreeD.Quaternion = class {
    constructor(x, y, z, w) {
        this._x = x === void 0 ? 0 : x;
        this._y = y === void 0 ? 0 : y;
        this._z = z === void 0 ? 0 : z;
        this._w = w === void 0 ? 1 : w;
    }

    get x() {
        return this._x;
    }

    get y() {
        return this._y;
    }

    get z() {
        return this._z;
    }

    get w() {
        return this._w;
    }

    get isQuaternion() {
        return true;
    }

    static Identity() {
        return new lt_code.PseudoThreeD.Quaternion(0, 0, 0, 1);
    }

    lengthSq() {
        return this._x * this._x + this._y * this._y + this._z * this._z + this._w * this._w;
    }

    length() {
        return Math.sqrt(this.lengthSq());
    }

    normalize() {
        var l = this.length();
        if (l !== 0) {
            this.set(this._x / l, this._y / l, this._z / l, this._w / l);
        }
        return this;
    }

    set(x, y, z, w) {
        this._x = x;
        this._y = y;
        this._z = z;
        this._w = w;
        return this;
    }

    setIdentity() {
        return this.set(0, 0, 0, 1);
    }

    /**四元数旋转vector3(v' = q v q^-1,与rotZ/rotX/rotY时consistent)*/
    rotateVector(v) {
        var qx = this._x, qy = this._y, qz = this._z, qw = this._w;
        var tx = 2 * (qy * v.z - qz * v.y);
        var ty = 2 * (qz * v.x - qx * v.z);
        var tz = 2 * (qx * v.y - qy * v.x);
        return new lt_code.PseudoThreeD.vector3(
            v.x + qw * tx + (qy * tz - qz * ty),
            v.y + qw * ty + (qz * tx - qx * tz),
            v.z + qw * tz + (qx * ty - qy * tx)
        );
    }

    /**axis(vector3),angleDeg(deg)*/
    static FromAxisAngle(axis, angleDeg) {
        var rad = angleDeg * Math.PI / 180;
        var s = Math.sin(rad / 2);
        return new lt_code.PseudoThreeD.Quaternion(axis.x * s, axis.y * s, axis.z * s, Math.cos(rad / 2));
    }

    setFromAxisAngle(axis, angleDeg) {
        var q = lt_code.PseudoThreeD.Quaternion.FromAxisAngle(axis, angleDeg);
        return this.set(q._x, q._y, q._z, q._w);
    }

    /**compose(qy qx qz)时rotate()时compose(z->x->y轴)一致*/
    static FromEuler(x, y, z) {
        var Q = lt_code.PseudoThreeD.Quaternion;
        if (typeof (x) === "object" && x != null) {
            y = x.y;
            z = x.z;
            x = x.x;
        }
        var qx = Q.FromAxisAngle(lt_code.PseudoThreeD.vector3.right(), x == null ? 0 : x);
        var qy = Q.FromAxisAngle(lt_code.PseudoThreeD.vector3.down(), y == null ? 0 : y);
        var qz = Q.FromAxisAngle(lt_code.PseudoThreeD.vector3.forward(), z == null ? 0 : z);
        var qxy = new Q(0, 0, 0, 1).multiplyQuaternions(qy, qx);
        return new Q(0, 0, 0, 1).multiplyQuaternions(qxy, qz);
    }

    setFromEuler(euler, update) {
        var q = lt_code.PseudoThreeD.Quaternion.FromEuler(euler);
        return this.set(q._x, q._y, q._z, q._w);
    }

    setFromQuaternion(q, update) {
        return this.set(q._x, q._y, q._z, q._w);
    }

    clone() {
        return new lt_code.PseudoThreeD.Quaternion(this._x, this._y, this._z, this._w);
    }

    copy(q) {
        this._x = q._x;
        this._y = q._y;
        this._z = q._z;
        this._w = q._w;
        return this;
    }

    dot(q) {
        return this._x * q._x + this._y * q._y + this._z * q._z + this._w * q._w;
    }

    invert() {
        this._x = -this._x;
        this._y = -this._y;
        this._z = -this._z;
        return this;
    }

    multiplyQuaternions(qa, qb) {
        var qax = qa._x, qay = qa._y, qaz = qa._z, qaw = qa._w;
        var qbx = qb._x, qby = qb._y, qbz = qb._z, qbw = qb._w;
        this._x = qax * qbw + qaw * qbx + qay * qbz - qaz * qby;
        this._y = qay * qbw + qaw * qby + qaz * qbx - qax * qbz;
        this._z = qaz * qbw + qaw * qbz + qax * qby - qay * qbx;
        this._w = qaw * qbw - qax * qbx - qay * qby - qaz * qbz;
        return this;
    }

    static multiplyQuaternionsFlat(dst, dstOffset, src0, srcOffset0, src1, srcOffset1) {
        var x0 = src0[srcOffset0], y0 = src0[srcOffset0 + 1], z0 = src0[srcOffset0 + 2], w0 = src0[srcOffset0 + 3];
        var x1 = src1[srcOffset1], y1 = src1[srcOffset1 + 1], z1 = src1[srcOffset1 + 2], w1 = src1[srcOffset1 + 3];
        dst[dstOffset] = x0 * w1 + w0 * x1 + y0 * z1 - z0 * y1;
        dst[dstOffset + 1] = y0 * w1 + w0 * y1 + z0 * x1 - x0 * z1;
        dst[dstOffset + 2] = z0 * w1 + w0 * z1 + x0 * y1 - y0 * x1;
        dst[dstOffset + 3] = w0 * w1 - x0 * x1 - y0 * y1 - z0 * z1;
    }

    slerp(qb, t) {
        if (t === 0) {
            return this.clone();
        }
        if (t === 1) {
            return qb.clone();
        }
        var x = this._x, y = this._y, z = this._z, w = this._w;
        var bx = qb._x, by = qb._y, bz = qb._z, bw = qb._w;
        var cosA = x * bx + y * by + z * bz + w * bw;
        var qsinsin = 1 - cosA * cosA;
        var omega = Math.acos(cosA);
        var solom = Math.sqrt(qsinsin);
        var slerpA, slerpB;
        if (qsinsin < Number.EPSILON) {
            slerpA = 1 - t;
            slerpB = t;
        } else {
            slerpA = Math.sin((1 - t) * omega) / solom;
            slerpB = Math.sin(t * omega) / solom;
        }
        this._x = x * slerpA + bx * slerpB;
        this._y = y * slerpA + by * slerpB;
        this._z = z * slerpA + bz * slerpB;
        this._w = w * slerpA + bw * slerpB;
        return this;
    }

    static slerp(qa, qb, qm, t) {
        return qm.clone().set(qa._x, qa._y, qa._z, qa._w).slerp(qb, t);
    }

    static slerpFlat(dst, dstOffset, src0, srcOffset0, src1, srcOffset1, t) {
        var x0 = src0[srcOffset0], y0 = src0[srcOffset0 + 1], z0 = src0[srcOffset0 + 2], w0 = src0[srcOffset0 + 3];
        var x1 = src1[srcOffset1], y1 = src1[srcOffset1 + 1], z1 = src1[srcOffset1 + 2], w1 = src1[srcOffset1 + 3];
        if (w0 !== w1 || x0 !== x1 || y0 !== y1 || z0 !== z1) {
            var s = 1 - t;
            var cos = x0 * x1 + y0 * y1 + z0 * z1 + w0 * w1;
            var dir = cos >= 0 ? 1 : -1;
            var sqrSin = 1 - cos * cos;
            if (sqrSin > Number.EPSILON) {
                var sin = Math.sqrt(sqrSin);
                var len = Math.atan2(sin, cos * dir);
                s = Math.sin(s * len) / sin;
                t = Math.sin(t * len) / sin;
            }
            var tDir = t * dir;
            x0 = x0 * s + x1 * tDir;
            y0 = y0 * s + y1 * tDir;
            z0 = z0 * s + z1 * tDir;
            w0 = w0 * s + w1 * tDir;
            if (s === 1 - t) {
                var f = 1 / Math.sqrt(x0 * x0 + y0 * y0 + z0 * z0 + w0 * w0);
                x0 = x0 * f;
                y0 = y0 * f;
                z0 = z0 * f;
                w0 = w0 * f;
            }
        }
        dst[dstOffset] = x0;
        dst[dstOffset + 1] = y0;
        dst[dstOffset + 2] = z0;
        dst[dstOffset + 3] = w0;
    }
};

