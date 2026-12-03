/**伪3D引擎模型加载器 —— Wavefront .obj 解析(无第三方依赖,ES5 兼容,无箭头函数/模板字符串)
 * 加载顺序:core.js -> math.js -> objects.js -> renderer.js -> Loader/objLoader.js -> Loader/glbLoader.js
 * 命名空间:lt_code.PseudoThreeD.Loader
 * 依赖:仅 core.js 建立的 lt_code.PseudoThreeD 空间(解析本身不碰画布)
 */

if (!lt_code.PseudoThreeD) {
    throw new Error("Loader/objLoader.js 需要先加载 core.js(找不到 lt_code.PseudoThreeD)");
}
if (!lt_code.PseudoThreeD.Loader) {
    lt_code.PseudoThreeD.Loader = {};
}

(function () {
    var PTD = lt_code.PseudoThreeD;
    var L = PTD.Loader;

    /**面顶点token -> 1-based顶点号
     * 支持 "1"、"1/2"、"1//3"、"1/2/3"、负索引(相对当前已读顶点数)
     * @param {string} token f行的一个字段
     * @param {number} vertexCount 此时已读到的v数量
     */
    function faceIndex(token, vertexCount) {
        var head = token;
        var slash = token.indexOf("/");
        if (slash >= 0) {
            head = token.slice(0, slash);
        }
        var vi = parseInt(head, 10);
        if (!isFinite(vi) || vi === 0) {
            return -1;
        }
        if (vi < 0) {
            return vertexCount + vi + 1;
        }
        return vi;
    }

    /**颜色字符串是否可用作面色(#RGB/#RRGGBB/#RRGGBBAA)*/
    function isColor(c) {
        return typeof (c) === "string" && /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(c);
    }

    /**解析 .obj 文本
     * @param {string} text obj文件内容(UTF-8,支持CRLF/CR/LF、注释、空行)
     * @param {object} opts 可选:{name:模型名,color:统一面色,mtlColors:{usemtl名:色}}
     * @returns {object} {name,points:[{x,y,z}],faces:[[i0,i1,i2]],faceColors:[色或null],stats:{vertices,faces,triangles}}
     *   faces 已是三角化结果(多边形按扇形[0,i,i+1]拆分,顶点顺序保留),faceColors与faces一一对应(继承所属面)
     */
    L.parseObj = function (text, opts) {
        opts = opts == null ? {} : opts;
        var lines = String(text).split(/\r\n|\n|\r/);
        var points = [];
        var faces = [];
        var name = opts.name == null ? null : opts.name;
        var mtlColors = opts.mtlColors == null ? null : opts.mtlColors;
        var currentMtl = null;
        var uniform = isColor(opts.color) ? opts.color : null;
        var i, j;
        for (i = 0; i < lines.length; i++) {
            var line = lines[i];
            var hash = line.indexOf("#");
            if (hash >= 0) {
                line = line.slice(0, hash);
            }
            line = line.replace(/^\s+|\s+$/g, "");
            if (line.length === 0) {
                continue;
            }
            var parts = line.split(/\s+/);
            var key = parts[0];
            if (key === "v") {
                var x = parseFloat(parts[1]);
                var y = parseFloat(parts[2]);
                var z = parseFloat(parts[3]);
                if (isFinite(x) && isFinite(y) && isFinite(z)) {
                    points.push({ x: x, y: y, z: z });
                }
            } else if (key === "f") {
                var verts = [];
                for (j = 1; j < parts.length; j++) {
                    var vi = faceIndex(parts[j], points.length);
                    if (vi >= 1) {
                        verts.push(vi);
                    }
                }
                if (verts.length >= 3) {
                    var col = uniform;
                    if (mtlColors != null && currentMtl != null && isColor(mtlColors[currentMtl])) {
                        col = mtlColors[currentMtl];
                    }
                    faces.push({ verts: verts, color: col });
                }
            } else if (key === "o") {
                if (name == null && parts.length > 1) {
                    name = parts.slice(1).join(" ");
                }
            } else if (key === "usemtl") {
                currentMtl = parts.length > 1 ? parts[1] : null;
            }
            // vn/vt/vl/vp/g/s/l/m/b 均忽略:引擎无贴图/平滑组/法线渲染能力
        }
        var facesOut = [];
        var faceColors = [];
        for (i = 0; i < faces.length; i++) {
            var f = faces[i];
            for (j = 1; j + 1 < f.verts.length; j++) {
                facesOut.push([f.verts[0] - 1, f.verts[j] - 1, f.verts[j + 1] - 1]);
                faceColors.push(f.color);
            }
        }
        return {
            name: name == null ? "obj" : name,
            points: points,
            faces: facesOut,
            faceColors: faceColors,
            stats: { vertices: points.length, faces: faces.length, triangles: facesOut.length }
        };
    };
})();
