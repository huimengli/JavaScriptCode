#!/usr/bin/env node
/** 生成预置模型的 .data.js:file:// 协议下 fetch 被浏览器禁止,只能用 <script> 注入
 *  用法: node make_preset_data.js
 *  产物(全部写入工作区内): Loader/models/<name>.data.js
 *  注册表约定: window.__PTD_PRESET[<name>] = {encoding: 'text' | 'b64', data: <string>}
 */
var fs = require('fs');
var path = require('path');

var targets = [
    { name: 'cow.obj', src: '../models/cow.obj', out: '../models/cow.obj.data.js', encoding: 'text' },
    { name: 'beast.obj', src: '../models/beast.obj', out: '../models/beast.obj.data.js', encoding: 'text' },
    { name: 'Fox.glb', src: '../models/Fox.glb', out: '../models/Fox.glb.data.js', encoding: 'b64' },
    { name: 'cube.obj', src: '../samples/cube.obj', out: '../models/cube.obj.data.js', encoding: 'text' },
    { name: 'cube.glb', src: '../samples/cube.glb', out: '../models/cube.glb.data.js', encoding: 'b64' }
];

for (var i = 0; i < targets.length; i++) {
    var t = targets[i];
    var srcPath = path.resolve(__dirname, t.src);
    if (!fs.existsSync(srcPath)) {
        console.log('SKIP(missing source):', t.name, srcPath);
        continue;
    }
    var payload = t.encoding === 'text' ? fs.readFileSync(srcPath, 'utf8') : fs.readFileSync(srcPath).toString('base64');
    var head = 'window.__PTD_PRESET = window.__PTD_PRESET || {};\n' + '__PTD_PRESET[' + JSON.stringify(t.name) + '] = {encoding: ' + JSON.stringify(t.encoding) + ', data: ' + JSON.stringify(payload) + '};\n';
    var outPath = path.resolve(__dirname, t.out);
    fs.writeFileSync(outPath, head);
    console.log('written:', outPath, fs.statSync(outPath).size, 'bytes (source', fs.statSync(srcPath).size, 'bytes)');
}
