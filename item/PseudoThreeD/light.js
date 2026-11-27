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

    /**把光源缓存重算(光源参数改动后自动调用)*/
    prep() {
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
        this.dirty = false;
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

    /**一点在一组光源下的逐通道受光因子 [fr,fg,fb](夹到 0~maxFactor)*/
    factorsAt(px, py, pz, nx, ny, nz) {
        this.prep();
        var fr = 0, fg = 0, fb = 0, i;
        if (this._amb != null) {
            fr += this._amb[0];
            fg += this._amb[1];
            fb += this._amb[2];
        }
        if (this._dirN != null) {
            var nd = nx * this._dirN.x + ny * this._dirN.y + nz * this._dirN.z;
            if (this.twoSided) { nd = Math.abs(nd); }
            else if (nd < 0) { nd = 0; }
            fr += nd * this._dirCol[0];
            fg += nd * this._dirCol[1];
            fb += nd * this._dirCol[2];
        }
        for (i = 0; i < this._pts.length; i++) {
            var lp = this._pts[i];
            var dx = lp.x - px, dy = lp.y - py, dz = lp.z - pz;
            var d2 = dx * dx + dy * dy + dz * dz;
            var d = Math.sqrt(d2);
            if (d <= 0) { continue; }
            var nd2 = (nx * dx + ny * dy + nz * dz) / d;
            if (this.twoSided) { nd2 = Math.abs(nd2); }
            else if (nd2 < 0) { nd2 = 0; }
            var att = 1 / (1 + (d2 / (lp.r * lp.r)));
            fr += nd2 * att * lp.col[0];
            fg += nd2 * att * lp.col[1];
            fb += nd2 * att * lp.col[2];
        }
        if (fr > this.maxFactor) { fr = this.maxFactor; }
        if (fg > this.maxFactor) { fg = this.maxFactor; }
        if (fb > this.maxFactor) { fb = this.maxFactor; }
        if (fr < 0) { fr = 0; }
        if (fg < 0) { fg = 0; }
        if (fb < 0) { fb = 0; }
        return [fr, fg, fb];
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

    /**给一个对象的所有面着色(robj = Tobject 或独立 Tsurface;结果写回 s.c 供引擎填充)*/
    shadeObject(robj) {
        var PTD = lt_code.PseudoThreeD;
        if (!this.enabled) { return 0; }
        this.prep();
        var n = 0, i, g;
        if (robj.type === "Tsurface") {
            g = this.faceGeom(robj, robj);
            if (g == null) { return 0; }
            robj.c = this.shade(robj.baseColor == null ? robj.c : robj.baseColor, this.factorsAt(g.px, g.py, g.pz, g.nx, g.ny, g.nz));
            return 1;
        }
        var ss = robj.surface == null ? [] : robj.surface;
        for (i = 0; i < ss.length; i++) {
            g = this.faceGeom(robj, ss[i]);
            if (g == null) { continue; }
            ss[i].c = this.shade(ss[i].baseColor == null ? ss[i].c : ss[i].baseColor, this.factorsAt(g.px, g.py, g.pz, g.nx, g.ny, g.nz));
            n++;
        }
        var ls = robj.lines == null ? [] : robj.lines;
        for (i = 0; i < ls.length; i++) {
            var p0 = PTD.applyMap(robj, ls[i].points[0]), p1 = PTD.applyMap(robj, ls[i].points[1]);
            var f = this.factorsAt((p0.x + p1.x) / 2, (p0.y + p1.y) / 2, (p0.z + p1.z) / 2, 0, 0, -1);
            ls[i].c = this.shade(ls[i].baseColor == null ? ls[i].c : ls[i].baseColor, f);
            n++;
        }
        return n;
    }

    /**给整个场景着色(参数可省:默认引擎 sceneTargets())*/
    applyScene(targets) {
        var PTD = lt_code.PseudoThreeD;
        var list = targets == null ? PTD.sceneTargets() : (targets.transform ? [targets] : targets);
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
        return "光源:" + (this.enabled ? "开" : "关") + " 环境" + (this.ambient.on ? this.ambient.intensity.toFixed(2) : "关") + " 方向" + (this.dir.on ? this.dir.intensity.toFixed(2) : "关") + " 点光" + this.points.length + "(启用" + on + ")";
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
        this.dirty = true;
    }
};
