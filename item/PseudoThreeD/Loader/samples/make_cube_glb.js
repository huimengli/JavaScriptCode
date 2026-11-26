/**make_cube_glb.js — 生成 samples/cube.glb(120立方体,Y-up,中心原点,baseColorFactor[0.2,0.6,0.9,1])
 * 运行:node item/PseudoThreeD/Loader/samples/make_cube_glb.js
 * 结构:12字节GLB头 + JSON chunk(1 node:translation[0,0,0] + 1 mesh:POSITION + indices) + BIN chunk(Float32位置 + Uint16索引)
 * chunk长度均为4字节对齐(JSON chunk用空格补齐)
 */
"use strict";
var fs = require("node:fs");
var path = require("node:path");

// 8顶点(与cube.obj一致),面绕序从外侧看逆时针
var positions = [
    60, 60, -60,   // 0
    -60, 60, -60,  // 1
    -60, -60, -60, // 2
    60, -60, -60,  // 3
    60, 60, 60,    // 4
    -60, 60, 60,   // 5
    -60, -60, 60,  // 6
    60, -60, 60    // 7
];
// 6个四边形面扇形三角化 -> 36索引
var indices = [
    0, 3, 2, 0, 2, 1,   // 前 z=-60
    4, 5, 6, 4, 6, 7,   // 后 z=+60
    0, 4, 7, 0, 7, 3,   // 右 x=+60
    1, 2, 6, 1, 6, 5,   // 左 x=-60
    0, 1, 5, 0, 5, 4,   // 上 y=+60
    3, 7, 6, 3, 6, 2    // 下 y=-60
];

var posBytes = positions.length * 4;      // 24*4 = 96
var idxBytes = indices.length * 2;        // 36*2 = 72
var binLength = posBytes + idxBytes;      // 168(4字节对齐)

var json = {
    asset: { version: "2.0", generator: "PseudoThreeD Loader make_cube_glb.js" },
    scene: 0,
    scenes: [{ name: "cube_scene", nodes: [0] }],
    nodes: [{ name: "cube_root", translation: [0, 0, 0], mesh: 0 }],
    meshes: [{ name: "cube_120_yup", primitives: [{ attributes: { POSITION: 0 }, indices: 1, material: 0 }] }],
    materials: [{ name: "cube_base", pbrMetallicRoughness: { baseColorFactor: [0.2, 0.6, 0.9, 1], metallicFactor: 0, roughnessFactor: 1 } }],
    buffers: [{ byteLength: binLength }],
    bufferViews: [
        { buffer: 0, byteOffset: 0, byteLength: posBytes, target: 200 },
        { buffer: 0, byteOffset: posBytes, byteLength: idxBytes, target: 34963 }
    ],
    accessors: [
        { bufferView: 0, byteOffset: 0, componentType: 5126, count: 8, type: "VEC3", min: [-60, -60, -60], max: [60, 60, 60] },
        { bufferView: 1, byteOffset: 0, componentType: 5123, count: 36, type: "SCALAR" }
    ]
};

var jsonText = JSON.stringify(json);
while ((jsonText.length % 4) !== 0) {
    jsonText += " ";
}
var jsonBytes = Buffer.from(jsonText, "utf8");

var bin = Buffer.alloc(binLength);
var posView = new DataView(bin.buffer, bin.byteOffset, posBytes);
for (var i = 0; i < positions.length; i++) {
    posView.setFloat32(i * 4, positions[i], true);
}
var idxView = new DataView(bin.buffer, bin.byteOffset + posBytes, idxBytes);
for (var j = 0; j < indices.length; j++) {
    idxView.setUint16(j * 2, indices[j], true);
}

var total = 12 + 8 + jsonBytes.length + 8 + bin.length;
var out = Buffer.alloc(total);
var head = new DataView(out.buffer, out.byteOffset, total);
out.write("glTF", 0, "ascii");
head.setUint32(4, 2, true);
head.setUint32(8, total, true);
head.setUint32(12, jsonBytes.length, true);
out.write("JSON", 16, "ascii");
jsonBytes.copy(out, 20);
head.setUint32(20 + jsonBytes.length, bin.length, true);
out.write("BIN ", 24 + jsonBytes.length, "ascii");
bin.copy(out, 28 + jsonBytes.length);

var target = path.join(__dirname, "cube.glb");
fs.writeFileSync(target, out);
console.log("cube.glb written:", target, total, "bytes; json chunk", jsonBytes.length, "; bin chunk", bin.length);
