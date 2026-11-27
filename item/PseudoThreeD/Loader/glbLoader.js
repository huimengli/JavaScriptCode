/**伪3D引擎模型加载器 —— 二进制 GLB(glTF 2.0 binary)解析 + 引擎对象生成(ES5 兼容,无箭头函数/模板字符串)
 * 加载顺序:core.js -> math.js -> objects.js -> renderer.js -> Loader/objLoader.js -> Loader/glbLoader.js
 * 命名空间:lt_code.PseudoThreeD.Loader
 * 支持:12字节GLB头(magic 'glTF'/version/totalLength)、JSON chunk(0x4A4B4942)、可选BIN chunk(0x08000000)
 *       POSITION访问器、indices访问器(Uint8/Uint16/Uint32,含byteOffset)、非索引primitive、节点层级(深度优先累计TRS/matrix)
 * 不支持:贴图、蒙皮、动画、morph、稀疏访问器(见Loader/README.md)
 */

if (!lt_code.PseudoThreeD) {
    throw new Error("Loader/glbLoader.js 需要先加载 core.js(找不到 lt_code.PseudoThreeD)");
}
if (!lt_code.PseudoThreeD.Loader) {
    lt_code.PseudoThreeD.Loader = {};
}

(function () {
    var PTD = lt_code.PseudoThreeD;
    var L = PTD.Loader;

    var MAGIC = "glTF";
    /**chunk类型按4字节ASCII判定(规范里JSON/BIN的LE整数容易写反,字符串最稳)*/
    function chunkTypeAt(u8, off) {
        var s = String.fromCharCode(u8[off + 4], u8[off + 5], u8[off + 6], u8[off + 7]);
        // 规范以空格补齐,Fox.glb 等实际文件用 NUL 补齐 -> 去尾部空白与NUL后比较
        return s.replace(/[\s\0]+$/, "");
    }
    var CT_INT8 = 5120, CT_UINT8 = 5121, CT_INT16 = 5122, CT_UINT16 = 5123, CT_INT32 = 5124, CT_UINT32 = 5125, CT_FLOAT32 = 5126;

    /**统一成Uint8Array(支持 ArrayBuffer | Uint8Array | Buffer)*/
    function toBytes(bytes) {
        if (bytes instanceof Uint8Array) {
            return bytes;
        }
        if (typeof (Buffer) !== "undefined" && Buffer.isBuffer != null && Buffer.isBuffer(bytes)) {
            return new Uint8Array(bytes.buffer, bytes.byteOffset, bytes.byteLength);
        }
        if (bytes instanceof ArrayBuffer) {
            return new Uint8Array(bytes);
        }
        throw new Error("Loader.parseGlb:bytes 必须是 ArrayBuffer | Uint8Array | Buffer");
    }

    /**字节 -> 文本(ASCII/UTF-8;JSON chunk为ASCII,TextDecoder可用时优先)*/
    function bytesToText(bytes) {
        if (typeof (TextDecoder) !== "undefined") {
            return new TextDecoder("utf-8").decode(bytes);
        }
        var s = "";
        for (var i = 0; i < bytes.length; i++) {
            s += String.fromCharCode(bytes[i]);
        }
        return s;
    }

    /**4x4矩阵,列优先(与glTF的matrix一致:第c列第r行 = m[c*4+r])*/
    function matIdentity() {
        return [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
    }

    /**a*b(列优先)*/
    function matMultiply(a, b) {
        var m = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
        var c, r, k;
        for (c = 0; c < 4; c++) {
            for (r = 0; r < 4; r++) {
                var sum = 0;
                for (k = 0; k < 4; k++) {
                    sum += a[k * 4 + r] * b[c * 4 + k];
                }
                m[c * 4 + r] = sum;
            }
        }
        return m;
    }

    /**四元数xyzw -> 旋转矩阵(列优先)*/
    function matQuat(x, y, z, w) {
        var xx = x * x, yy = y * y, zz = z * z;
        var xy = x * y, xz = x * z, yz = y * z;
        var wx = w * x, wy = w * y, wz = w * z;
        var row0 = [1 - 2 * (yy + zz), 2 * (xy - wz), 2 * (xz + wy)];
        var row1 = [2 * (xy + wz), 1 - 2 * (xx + zz), 2 * (yz - wx)];
        var row2 = [2 * (xz - wy), 2 * (yz + wx), 1 - 2 * (xx + yy)];
        //列优先:m[c*4+r]
        var m = matIdentity();
        m[0] = row0[0]; m[1] = row1[0]; m[2] = row2[0];
        m[4] = row0[1]; m[5] = row1[1]; m[6] = row2[1];
        m[8] = row0[2]; m[9] = row1[2]; m[10] = row2[2];
        return m;
    }

    /**TRS -> 矩阵(M = T * R * S)*/
    function matTRS(t, q, s) {
        var tarr = [0, 0, 0];
        if (t != null) {
            tarr = [t[0] == null ? 0 : t[0], t[1] == null ? 0 : t[1], t[2] == null ? 0 : t[2]];
        }
        var qarr = [0, 0, 0, 1];
        if (q != null) {
            qarr = [q[0] == null ? 0 : q[0], q[1] == null ? 0 : q[1], q[2] == null ? 0 : q[2], q[3] == null ? 1 : q[3]];
        }
        var sarr = [1, 1, 1];
        if (s != null) {
            sarr = [s[0] == null ? 1 : s[0], s[1] == null ? 1 : s[1], s[2] == null ? 1 : s[2]];
        }
        var T = matIdentity();
        T[12] = tarr[0]; T[13] = tarr[1]; T[14] = tarr[2];
        var R = matQuat(qarr[0], qarr[1], qarr[2], qarr[3]);
        var S = matIdentity();
        S[0] = sarr[0]; S[5] = sarr[1]; S[10] = sarr[2];
        return matMultiply(T, matMultiply(R, S));
    }

    /**矩阵作用到点(列优先)*/
    function matPoint(m, x, y, z) {
        return {
            x: m[0] * x + m[4] * y + m[8] * z + m[12],
            y: m[1] * x + m[5] * y + m[9] * z + m[13],
            z: m[2] * x + m[6] * y + m[10] * z + m[14]
        };
    }

    /**分量类型 -> 字节数*/
    function componentSize(ct) {
        if (ct === CT_FLOAT32) { return 4; }
        if (ct === CT_INT32 || ct === CT_UINT32) { return 4; }
        if (ct === CT_INT16 || ct === CT_UINT16) { return 2; }
        if (ct === CT_INT8 || ct === CT_UINT8) { return 1; }
        throw new Error("Loader.parseGlb:未知componentType " + ct);
    }

    /**类型 -> 分量个数*/
    function componentCount(type) {
        if (type === "SCALAR") { return 1; }
        if (type === "VEC2") { return 2; }
        if (type === "VEC3") { return 3; }
        if (type === "VEC4") { return 4; }
        throw new Error("Loader.parseGlb:不支持的accessor type " + type);
    }

    /**读accessor -> 扁平数值数组
     * @param {object} json glTF JSON
     * @param {DataView} dv BIN chunk的DataView(可null:纯JSON chunk时accessor不可用)
     */
    function readAccessor(json, dv, accIndex) {
        var acc = json.accessors[accIndex];
        if (acc == null) {
            throw new Error("Loader.parseGlb:accessor " + accIndex + " 不存在");
        }
        if (acc.sparse != null && acc.sparse.count > 0) {
            throw new Error("Loader.parseGlb:不支持稀疏accessor(sparse)");
        }
        var view = json.bufferViews[acc.bufferView];
        if (view == null) {
            throw new Error("Loader.parseGlb:accessor " + accIndex + " 的bufferView不存在");
        }
        if (dv == null) {
            throw new Error("Loader.parseGlb:没有BIN chunk,无法读accessor " + accIndex);
        }
        var n = componentCount(acc.type);
        var size = componentSize(acc.componentType);
        var elemSize = n * size;
        var stride = view.byteStride == null ? elemSize : view.byteStride;
        var base = (view.byteOffset == null ? 0 : view.byteOffset) + (acc.byteOffset == null ? 0 : acc.byteOffset);
        var out = [];
        var i, j;
        for (i = 0; i < acc.count; i++) {
            var off = base + i * stride;
            for (j = 0; j < n; j++) {
                var p = off + j * size;
                if (acc.componentType === CT_FLOAT32) { out.push(dv.getFloat32(p, true)); }
                else if (acc.componentType === CT_UINT8) { out.push(dv.getUint8(p)); }
                else if (acc.componentType === CT_INT8) { out.push(dv.getInt8(p)); }
                else if (acc.componentType === CT_UINT16) { out.push(dv.getUint16(p, true)); }
                else if (acc.componentType === CT_INT16) { out.push(dv.getInt16(p, true)); }
                else if (acc.componentType === CT_UINT32) { out.push(dv.getUint32(p, true)); }
                else { out.push(dv.getInt32(p, true)); }
            }
        }
        return out;
    }

    /**baseColorFactor [r,g,b,a] float -> "#rrggbb"*/
    function factorToHex(f) {
        function h(v) {
            var n = Math.round((v == null ? 0 : v) * 255);
            if (n < 0) { n = 0; }
            if (n > 255) { n = 255; }
            var s = n.toString(16);
            return s.length === 1 ? "0" + s : s;
        }
        if (f == null) { return null; }
        return "#" + h(f[0]) + h(f[1]) + h(f[2]);
    }

    /**节点自身矩阵(有matrix用matrix(列优先),否则TRS)*/
    function nodeMatrix(node) {
        if (node.matrix != null && node.matrix.length === 16) {
            return node.matrix.slice(0);
        }
        return matTRS(node.translation, node.rotation, node.scale);
    }

    /**材质基础色贴图 -> 纹理序号(GLB内嵌贴图走bufferView;外部uri本阶段不解析)*/
    function textureIndexOf(json, material, out) {
        if (material == null) { return -1; }
        var pmr = material.pbrMetallicRoughness;
        if (pmr == null || pmr.baseColorTexture == null) { return -1; }
        //TextureInfo 的字段是 index(指向 json.textures);个别导出器写 texture,兼容两者
        var texId = pmr.baseColorTexture.index == null ? pmr.baseColorTexture.texture : pmr.baseColorTexture.index;
        if (texId == null) { return -1; }
        var tex = json.textures == null ? null : json.textures[texId];
        if (tex == null || tex.source == null) { return -1; }
        var img = json.images == null ? null : json.images[tex.source];
        if (img == null) { return -1; }
        var key = "img" + tex.source;
        if (out.texMap[key] != null) { return out.texMap[key]; }
        var bytes = null;
        if (img.bufferView != null && json.bufferViews != null && json.bufferViews[img.bufferView] != null && out.bin != null) {
            var view = json.bufferViews[img.bufferView];
            var start = view.byteOffset == null ? 0 : view.byteOffset;
            bytes = out.bin.slice(start, start + view.byteLength);
        }
        if (bytes == null) { return -1; }
        out.textures.push({ name: img.name == null ? "tex" + tex.source : img.name, mime: img.mimeType == null ? "image/png" : img.mimeType, bytes: bytes });
        out.texMap[key] = out.textures.length - 1;
        return out.textures.length - 1;
    }

    /**收集一个mesh的几何(位置已按world矩阵烘焙)*/
    function appendMesh(json, dv, world, meshIndex, out) {
        var mesh = json.meshes[meshIndex];
        if (mesh == null || mesh.primitives == null) {
            return;
        }
        var p, i, j;
        for (p = 0; p < mesh.primitives.length; p++) {
            var prim = mesh.primitives[p];
            if (prim.attributes == null || prim.attributes.POSITION == null) {
                continue;
            }
            if (prim.mode != null && prim.mode !== 0 && prim.mode !== 4) {
                // 0=TRIANGLE(默认),4=TRIANGLE_STRIP;其余模式(点/线)引擎面渲染不适用
                continue;
            }
            var pos = readAccessor(json, dv, prim.attributes.POSITION);
            var idx = prim.indices == null ? null : readAccessor(json, dv, prim.indices);
            var uvAcc = prim.attributes.TEXCOORD_0 == null ? null : readAccessor(json, dv, prim.attributes.TEXCOORD_0);
            var material = prim.material == null ? null : (json.materials == null ? null : json.materials[prim.material]);
            var color = material == null ? null : factorToHex(material.pbrMetallicRoughness == null ? null : material.pbrMetallicRoughness.baseColorFactor);
            var texIdx = textureIndexOf(json, material, out);
            var base = out.points.length;
            var vertCount = Math.floor(pos.length / 3);
            for (i = 0; i < vertCount; i++) {
                var local = { x: pos[i * 3], y: pos[i * 3 + 1], z: pos[i * 3 + 2] };
                out.points.push(matPoint(world, local.x, local.y, local.z));
                //uv 与 points 平行(每顶点一组),TEXCOORD_0 缺失时记 null
                out.uvs.push(uvAcc == null ? null : { x: uvAcc[i * 2], y: uvAcc[i * 2 + 1] });
            }
            var count = idx == null ? vertCount : idx.length;
            var strip = prim.mode === 4;
            for (j = 0; j + 2 < count; j += 3) {
                var a, b, c;
                if (idx == null) {
                    a = base + j; b = base + j + 1; c = base + j + 2;
                } else {
                    a = base + idx[j]; b = base + idx[j + 1]; c = base + idx[j + 2];
                }
                if (strip && j > 0) {
                    //TRIANGLE_STRIP:[i,i+1,i+2]
                    a = base + (idx == null ? j : idx[j]);
                    b = base + (idx == null ? j + 1 : idx[j + 1]);
                    c = base + (idx == null ? j + 2 : idx[j + 2]);
                }
                out.faces.push([a, b, c]);
                out.faceColors.push(color);
                out.faceTex.push(texIdx);
            }
        }
    }

    /**深度优先遍历节点树(累计父矩阵)*/
    function walkNodes(json, dv, nodeIndexes, parentMatrix, out) {
        var i, k;
        for (i = 0; i < nodeIndexes.length; i++) {
            var node = json.nodes[nodeIndexes[i]];
            if (node == null) {
                continue;
            }
            var world = matMultiply(parentMatrix, nodeMatrix(node));
            if (node.mesh != null) {
                appendMesh(json, dv, world, node.mesh, out);
            }
            if (node.children != null && node.children.length > 0) {
                walkNodes(json, dv, node.children, world, out);
            }
            if (out.name == null && node.name != null) {
                out.name = node.name;
            }
            if (out.name == null && node.mesh != null && json.meshes[node.mesh] != null && json.meshes[node.mesh].name != null) {
                out.name = json.meshes[node.mesh].name;
            }
        }
    }

    /**解析GLB二进制
     * @param {ArrayBuffer|Uint8Array|Buffer} bytes
     * @param {object} opts 可选:{name:模型名}
     * @returns {object} {name,points:[{x,y,z}],faces:[[i0,i1,i2]],faceColors:[色或null],stats:{vertices,faces,triangles}}
     */
    L.parseGlb = function (bytes, opts) {
        opts = opts == null ? {} : opts;
        var u8 = toBytes(bytes);
        if (u8.length < 12) {
            throw new Error("Loader.parseGlb:数据不足12字节,不是GLB");
        }
        var magic = String.fromCharCode(u8[0], u8[1], u8[2], u8[3]);
        if (magic !== MAGIC) {
            throw new Error("Loader.parseGlb:magic不匹配(期望'glTF',读到'" + magic + "'),不是GLB文件");
        }
        var head = new DataView(u8.buffer, u8.byteOffset, 12);
        var version = head.getUint32(4, true);
        var total = head.getUint32(8, true);
        if (version !== 2) {
            throw new Error("Loader.parseGlb:只支持GLB version 2,读到 " + version);
        }
        if (total !== u8.length) {
            //长度声明与实际不符:仍按实际字节解析
        }
        var json = null;
        var bin = null;
        var off = 12;
        while (off + 8 <= u8.length) {
            var cv = new DataView(u8.buffer, u8.byteOffset + off, 8);
            var len = cv.getUint32(0, true);
            var type = chunkTypeAt(u8, off);
            var body = new Uint8Array(u8.buffer, u8.byteOffset + off + 8, len);
            if (type === "JSON") {
                json = JSON.parse(bytesToText(body));
            } else if (type === "BIN") {
                bin = body;
            } else {
                throw new Error("Loader.parseGlb:未知chunk type '" + type + "',不是GLB");
            }
            off += 8 + len;
        }
        if (json == null) {
            throw new Error("Loader.parseGlb:缺少JSON chunk");
        }
        var dv = bin != null && bin.length > 0 ? new DataView(bin.buffer, bin.byteOffset, bin.length) : null;
        var out = { name: opts.name == null ? null : opts.name, points: [], faces: [], faceColors: [],
    uvs: [], faceTex: [], textures: [], texMap: {}, bin: bin };
        var roots = null;
        if (json.scenes != null) {
            var scene = json.scene == null ? json.scenes[0] : json.scenes[json.scene];
            if (scene != null && scene.nodes != null) {
                roots = scene.nodes;
            }
            if (roots == null) {
                // 遍历全部scene
                roots = [];
                var s;
                for (s = 0; s < json.scenes.length; s++) {
                    if (json.scenes[s] != null && json.scenes[s].nodes != null) {
                        roots = roots.concat(json.scenes[s].nodes);
                    }
                }
            }
        }
        if (roots == null) {
            // 无scene:找无父节点者作根
            var hasParent = {};
            var n;
            for (n = 0; n < json.nodes.length; n++) {
                var nd = json.nodes[n];
                if (nd.children != null) {
                    var c;
                    for (c = 0; c < nd.children.length; c++) {
                        hasParent[nd.children[c]] = true;
                    }
                }
            }
            roots = [];
            for (n = 0; n < json.nodes.length; n++) {
                if (hasParent[n] !== true) {
                    roots.push(n);
                }
            }
        }
        walkNodes(json, dv, roots, matIdentity(), out);
        return {
            name: out.name == null ? "glb" : out.name,
            points: out.points,
            faces: out.faces,
            faceColors: out.faceColors,
            uvs: out.uvs,
            faceTex: out.faceTex,
            textures: out.textures,
            stats: { vertices: out.points.length, faces: out.faces.length, triangles: out.faces.length, textures: out.textures.length }
        };
    };

    /**模型 -> 引擎Tobject(面以parent-UUID形式登记,不进PTD.surface独立registry,sceneTargets只画一次)
     * @param {object} model parseObj/parseGlb的输出
     * @param {object} opts {yFlip:默认true(y取负),scale:默认1,color:null(统一覆盖面色),center:默认true(包围盒中心移到物体原点),maxTriangles:默认0=全部(>0时只取前N个三角面,用于控制大模型帧率),markers:默认true(逐顶点红点标记;false时Tobject.points留空,省下每帧arc)
     * @returns {object} PTD.Tobject(带 .model 模型数据与 .bbox 包围盒)
     */
    L.toTobject = function (model, opts) {
        opts = opts == null ? {} : opts;
        var yFlip = opts.yFlip == null ? true : opts.yFlip === true;
        var scale = opts.scale == null ? 1 : opts.scale;
        var center = opts.center == null ? true : opts.center === true;
        var override = opts.color == null ? null : opts.color;
        var maxTriangles = opts.maxTriangles == null ? 0 : opts.maxTriangles;
        var markers = opts.markers == null ? true : opts.markers === true;
        var tobj = new PTD.Tobject(0, 0, 0, 0, 0, 0);
        tobj.modelName = model.name;
        tobj.model = model;
        tobj.faceIndex = []; //surface序号 -> model.faces序号(maxTriangles/非法面跳过时对齐用)
        var i;
        var pts = [];
        var minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
        for (i = 0; i < model.points.length; i++) {
            var p = model.points[i];
            var x = p.x * scale;
            var y = (yFlip ? -p.y : p.y) * scale;
            var z = p.z * scale;
            pts.push({ x: x, y: y, z: z });
            if (x < minX) { minX = x; }
            if (x > maxX) { maxX = x; }
            if (y < minY) { minY = y; }
            if (y > maxY) { maxY = y; }
            if (z < minZ) { minZ = z; }
            if (z > maxZ) { maxZ = z; }
        }
        var cx = 0, cy = 0, cz = 0;
        if (center && pts.length > 0) {
            cx = (minX + maxX) / 2;
            cy = (minY + maxY) / 2;
            cz = (minZ + maxZ) / 2;
        }
        var vecs = [];
        for (i = 0; i < pts.length; i++) {
            var v = new PTD.vector3(pts[i].x - cx, pts[i].y - cy, pts[i].z - cz);
            vecs.push(v);
            if (markers) {
                //点标记(逐顶点arc+fill)开销大,大模型建议 markers:false
                tobj.points.push(v);
            }
        }
        var drawn = 0;
        for (i = 0; i < model.faces.length; i++) {
            if (maxTriangles > 0 && drawn >= maxTriangles) {
                break;
            }
            var f = model.faces[i];
            if (f.length < 3 || vecs[f[0]] == null || vecs[f[1]] == null || vecs[f[2]] == null) {
                continue;
            }
            var color = override != null ? override : (model.faceColors[i] != null ? model.faceColors[i] : PTD.DEFAULT.COLOR.SURFACE);
            tobj.surface.push(new PTD.Tsurface(tobj.UUID, color, vecs[f[0]], vecs[f[1]], vecs[f[2]]));
            tobj.faceIndex.push(i);
            drawn++;
        }
        tobj.triangles = drawn;
        tobj.bbox = { min: { x: minX - cx, y: minY - cy, z: minZ - cz }, max: { x: maxX - cx, y: maxY - cy, z: maxZ - cz } };
        return tobj;
    };

    /**把模型三角网格按重心网格细分(level² 小三角),位置与 UV 线性插值,faceTex/faceColors 沿用
     * 用途:引擎每个 Ttriangle 只能一个纯色,细分后小三角的 UV 跨度变小,逐面取色的分辨率从"面数"提高到 level² 倍,块状明显减轻
     * @param {object} model parseGlb/parseObj 输出
     * @param {number} level 1=原样(直接返回 model),2..4=每面分成 level² 小三角
     * @returns {object} 新模型(points 追加插值顶点,uvs 平行,faces/faceColors/faceTex 为细分后序列)
     */
    L.subdivideModel = function (model, level) {
        level = level == null ? 1 : level;
        if (level < 1) { level = 1; }
        if (level === 1) { return model; }
        var pts = model.points;
        var ptsOut = pts.slice();
        var uvOut = model.uvs != null ? model.uvs.slice() : null;
        var facesOut = [], colorOut = [], texOut = [];
        var vcache = {};
        var vid = function (ia, ib, ic, i, j) {
            var key = ia + "_" + ib + "_" + ic + "_" + i + "_" + j;
            if (vcache[key] != null) { return vcache[key]; }
            var A = pts[ia], B = pts[ib], C = pts[ic];
            var s = i / level, u = j / level;
            ptsOut.push({ x: A.x + s * (B.x - A.x) + u * (C.x - A.x), y: A.y + s * (B.y - A.y) + u * (C.y - A.y), z: A.z + s * (B.z - A.z) + u * (C.z - A.z) });
            var idx = ptsOut.length - 1;
            if (uvOut != null) {
                var ua = model.uvs[ia], ub = model.uvs[ib], uc = model.uvs[ic];
                if (ua == null || ub == null || uc == null) { uvOut.push(null); }
                else { uvOut.push({ x: ua.x + s * (ub.x - ua.x) + u * (uc.x - ua.x), y: ua.y + s * (ub.y - ua.y) + u * (uc.y - ua.y) }); }
            }
            vcache[key] = idx;
            return idx;
        };
        var k, i, j;
        for (k = 0; k < model.faces.length; k++) {
            var fa = model.faces[k];
            if (fa.length < 3) { continue; }
            var ia = fa[0], ib = fa[1], ic = fa[2];
            var color = model.faceColors != null ? model.faceColors[k] : null;
            var tex = model.faceTex != null ? model.faceTex[k] : -1;
            for (i = 0; i < level; i++) {
                for (j = 0; i + j < level; j++) {
                    facesOut.push([vid(ia, ib, ic, i, j), vid(ia, ib, ic, i + 1, j), vid(ia, ib, ic, i, j + 1)]);
                    colorOut.push(color);
                    texOut.push(tex);
                    if (i + j + 1 < level) {
                        facesOut.push([vid(ia, ib, ic, i + 1, j), vid(ia, ib, ic, i, j + 1), vid(ia, ib, ic, i + 1, j + 1)]);
                        colorOut.push(color);
                        texOut.push(tex);
                    }
                }
            }
        }
        return {
            name: model.name,
            points: ptsOut,
            faces: facesOut,
            faceColors: colorOut,
            uvs: uvOut,
            faceTex: texOut,
            textures: model.textures,
            stats: { vertices: ptsOut.length, faces: facesOut.length, triangles: facesOut.length, textures: model.textures == null ? 0 : model.textures.length, level: level }
        };
    };

    /**URL -> Tobject(全局fetch可用时)*/
    L.loadObjUrl = function (url, opts) {
        return fetch(url).then(function (res) {
            if (res.ok !== true) {
                throw new Error("Loader.loadObjUrl:" + url + " HTTP " + res.status);
            }
            return res.text();
        }).then(function (text) {
            return L.toTobject(L.parseObj(text, opts), opts);
        });
    };

    L.loadGlbUrl = function (url, opts) {
        return fetch(url).then(function (res) {
            if (res.ok !== true) {
                throw new Error("Loader.loadGlbUrl:" + url + " HTTP " + res.status);
            }
            return res.arrayBuffer();
        }).then(function (buf) {
            return L.toTobject(L.parseGlb(buf, opts), opts);
        });
    };

    /**按扩展名分派(.obj/.glb,大小写不敏感)*/
    L.load = function (url, opts) {
        var clean = String(url).split("?")[0].split("#")[0].toLowerCase();
        if (clean.slice(-4) === ".obj") {
            return L.loadObjUrl(url, opts);
        }
        if (clean.slice(-4) === ".glb") {
            return L.loadGlbUrl(url, opts);
        }
        throw new Error("Loader.load:未知扩展名(只支持 .obj/.glb):" + url);
    };
})();
