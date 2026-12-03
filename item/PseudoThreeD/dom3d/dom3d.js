/**Dom3D(2026-11-28-13-28-00,design v1.1 §14):把设计像素的矩形(界面节点)渲染成 3D 面片(每 rect 一个 4 点 Tsurface = 2 三角),
 * 文字用屏幕空间 fillText(方案 A),拾取用投屏矩形包含判定(quad 凸,相机在轴线上 -> 投屏是轴对齐矩形,O(1)/rect)。
 * 引擎 y 向下与 DOM y 向下天然一致(README 平台 platY = 170 在模型下方),故 世界 = (px - W/2, py - H/2, z)。
 * 文件边界:不改 core.js/math.js/objects.js/lt_code.js;只用 renderer.js 的 render/fillTextAt(viewOf/depthScale 已有)。
 */
if (!lt_code.PseudoThreeD) {
    console.log("Dom3D:先加载 core.js/math.js/objects.js/renderer.js");
}

lt_code.PseudoThreeD.Dom3D = class {
    constructor(E) {
        var PTD = lt_code.PseudoThreeD;
        this.E = E == null ? PTD : E;
        this.W = 1200;        // 设计稿宽(100vw)
        this.H = 900;         // 设计稿高(100vh)
        this.rects = [];
        this.obj = null;
        this.hover = null;
        this.dirty = true;
        this.stat = { rects: 0, polys: 0, labels: 0 };
    }
    reset() { this.rects = []; this.hover = null; this.dirty = true; }
    /**设计像素 rect:左上 (x,y) 尺寸 (w,h),层级 z(负 = 靠相机/在前),颜色 c(引擎 fillStyle 直接用,rgba 半透明自然叠加)
     * text/tx/ty/size/maxW/align/color:文字与锚点(默认 rect 中心);meta 存业务数据(点击动作);hoverC 高亮色
     */
    rect(rec) {
        var r = {
            id: rec.id, x: rec.x, y: rec.y, w: rec.w, h: rec.h,
            z: rec.z == null ? 0 : rec.z,
            c: rec.c == null ? "rgba(255,255,255,0.6)" : rec.c,
            text: rec.text == null ? null : rec.text,
            tx: rec.tx == null ? rec.x + rec.w / 2 : rec.tx,
            ty: rec.ty == null ? rec.y + rec.h / 2 : rec.ty,
            size: rec.size == null ? 14 : rec.size,
            maxW: rec.maxW == null ? 0 : rec.maxW,
            align: rec.align == null ? "center" : rec.align,
            color: rec.color == null ? "#111" : rec.color,
            meta: rec.meta == null ? null : rec.meta,
            hoverC: rec.hoverC == null ? "rgba(255,240,150,0.8)" : rec.hoverC,
            pickable: rec.pickable !== false,
            surf: null
        };
        this.rects.push(r);
        this.dirty = true;
        return r;
    }
    /**设计像素 -> 引擎世界坐标(中心对齐)*/
    world(px, py, z) {
        var E = this.E;
        return new E.vector3(px - this.W / 2, py - this.H / 2, z);
    }
    /**重建场景:一个 Tobject + 每 rect 一个 4 点 Tsurface(与白色平台同款用法,Tobject 构造注册进 PTD.objects)
     * 顺序 = rects 数组顺序(painter 排序按 view z 从远到近重排,无需手工排序)
     */
    build() {
        var E = this.E, i;
        if (this.obj == null) {
            this.obj = new E.Tobject(0, 0, 0, 0, 0, 0);
        }
        this.obj.surface.length = 0;
        for (i = 0; i < this.rects.length; i++) {
            var r = this.rects[i];
            var a = this.world(r.x, r.y, r.z), b = this.world(r.x + r.w, r.y, r.z),
                c = this.world(r.x + r.w, r.y + r.h, r.z), d = this.world(r.x, r.y + r.h, r.z);
            var s = new E.Tsurface(this.obj.UUID, r.c, a, b, c, d);
            this.obj.surface.push(s);
            r.surf = s;
        }
        this.dirty = false;
        this.stat.rects = this.rects.length;
        this.stat.polys = this.obj.surface.length;
        return this.obj;
    }
    /**E.render(场景)之后叠加文字(方案 A;文字不参与 painter 排序,画在最后一层)
     * @returns {rects,polys,labels}
     */
    render() {
        var E = this.E;
        if (this.dirty) { this.build(); }
        E.render([this.obj]);
        var n = 0;
        for (var i = 0; i < this.rects.length; i++) {
            var r = this.rects[i];
            if (r.text == null) { continue; }
            var res = E.fillTextAt(r.text, r.tx - this.W / 2, r.ty - this.H / 2, r.z, { color: r.color, size: r.size, maxW: r.maxW, align: r.align });
            n += res.drawn;
        }
        this.stat.labels = n;
        return this.stat;
    }
    /**投屏矩形(相机在轴线上,轴对齐 rect 投屏后仍是轴对齐矩形)
     * @returns {x0,y0,x1,y1};投屏失效(远平面 z>DOF)返回 null
     */
    screenRect(r) {
        var E = this.E;
        var p1 = E.viewOf(this.world(r.x, r.y, r.z)).toVector2();
        var p2 = E.viewOf(this.world(r.x + r.w, r.y + r.h, r.z)).toVector2();
        if (p1.isInfinity === true || p2.isInfinity === true) { return null; }
        return {
            x0: Math.min(p1.x, p2.x), y0: Math.min(p1.y, p2.y),
            x1: Math.max(p1.x, p2.x), y1: Math.max(p1.y, p2.y)
        };
    }
    /**拾取:front-first(z 小 = 靠相机 = 后画 = 在前),点在投屏矩形内(容差 0.5px)*/
    pick(mx, my, tol) {
        var t = tol == null ? 0.5 : tol;
        var list = this.rects.slice(0).sort(function (a, b) { return a.z - b.z; });
        for (var i = 0; i < list.length; i++) {
            var r = list[i];
            if (!r.pickable) { continue; }
            var b = this.screenRect(r);
            if (b == null) { continue; }
            if (mx >= b.x0 - t && mx <= b.x1 + t && my >= b.y0 - t && my <= b.y1 + t) { return r; }
        }
        return null;
    }
    /**高亮:改该 rect 的 s.c;build() 重建后自动恢复基色
     * @returns 命中的 rect 记录(无命中 null)
     */
    setHover(id) {
        var i, r = null;
        for (i = 0; i < this.rects.length; i++) {
            if (this.rects[i].id === id) { r = this.rects[i]; break; }
        }
        if (this.hover != null && this.hover !== id) { this._restore(this.hover); }
        if (r == null) { this.hover = null; return null; }
        if (r.surf != null) { r.surf.c = r.hoverC; }
        this.hover = id;
        return r;
    }
    _restore(id) {
        for (var i = 0; i < this.rects.length; i++) {
            if (this.rects[i].id === id && this.rects[i].surf != null) {
                this.rects[i].surf.c = this.rects[i].c;
            }
        }
    }
};
