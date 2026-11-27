# tree — PseudoThreeD engine

<!-- 重建时间:2026-11-27-12-07-00(新增 tests/2026-11-27-11-43-17_cc、verify/2026-11-27-11-43-17、ai_buckup/progress.md_2026-11-27-11-59-00;glbLoader.js 与页面已更新) -->

```text
+-- PseudoThreeD/
  +-- Loader/
    +-- README.md (5253 B)
    +-- glbLoader.js (22182 B)
    +-- models/
      +-- Fox.glb (162852 B)
      +-- Fox.glb.data.js (217240 B)
      +-- beast.obj (3334529 B)
      +-- beast.obj.data.js (3433276 B)
      +-- cow.obj (180177 B)
      +-- cow.obj.data.js (189005 B)
      +-- cube.glb.data.js (1445 B)
      +-- cube.obj.data.js (563 B)
    +-- objLoader.js (4768 B)
    +-- samples/
      +-- cube.glb (1004 B)
      +-- cube.obj (433 B)
      +-- make_cube_glb.js (3334 B)
      +-- make_preset_data.js (1703 B)
      +-- pyramid.obj (337 B)
  +-- README.md (11369 B)
  +-- ai_buckup/
    +-- progress.md_2026-11-27-11-59-00.md (17406 B)
  +-- core.js (6905 B)
  +-- harness.js (10917 B)
  +-- math.js (17509 B)
  +-- need_user.md (1272 B)
  +-- objects.js (14039 B)
  +-- progress.md (8604 B)
  +-- records/
    +-- 2026-10-19-17-23-26.md (2271 B)
    +-- 2026-11-26-17-38-26.md (1565 B)
    +-- 2026-11-26-17-54-43.md (1838 B)
    +-- 2026-11-26-18-58-15.md (2364 B)
    +-- 2026-11-26-19-41-54.md (4780 B)
    +-- 2026-11-26-21-22-58.md (3713 B)
    +-- 2026-11-26-21-38-11.md (4006 B)
    +-- 2026-11-26-22-04-47.md (3590 B)
    +-- 2026-11-27-11-43-17.md (4669 B)
  +-- renderer.js (10187 B)
  +-- tests/
    +-- 2026-10-19-17-23-26_cc/
      +-- opinion.md (611 B)
      +-- record_1.md (555 B)
      +-- record_2.md (513 B)
      +-- record_3.md (710 B)
    +-- 2026-11-26-17-38-26_cc/
      +-- opinion.md (604 B)
      +-- record_1.md (643 B)
      +-- record_2.md (583 B)
      +-- record_3.md (1102 B)
    +-- 2026-11-26-17-54-43_cc/
      +-- opinion.md (891 B)
      +-- record_1.md (990 B)
      +-- record_2.md (887 B)
      +-- record_3.md (1042 B)
    +-- 2026-11-26-18-58-15_cc/
      +-- opinion.md (866 B)
      +-- record_1.md (1364 B)
      +-- record_2.md (839 B)
      +-- record_3.md (1203 B)
    +-- 2026-11-26-19-41-54_cc/
      +-- opinion.md (1225 B)
      +-- record_1.md (814 B)
      +-- record_2.md (1222 B)
      +-- record_3.md (1723 B)
    +-- 2026-11-26-21-22-58_cc/
      +-- opinion.md (863 B)
      +-- record_1.md (1160 B)
      +-- record_2.md (846 B)
      +-- record_3.md (1018 B)
    +-- 2026-11-26-21-38-11_cc/
      +-- opinion.md (959 B)
      +-- record_1.md (1122 B)
      +-- record_2.md (1195 B)
      +-- record_3.md (868 B)
    +-- 2026-11-26-22-04-47_cc/
      +-- opinion.md (1140 B)
      +-- record_1.md (1353 B)
      +-- record_2.md (1022 B)
      +-- record_3.md (990 B)
    +-- 2026-11-27-11-43-17_cc/
      +-- opinion.md (1126 B)
      +-- record_1.md (1247 B)
      +-- record_2.md (1091 B)
      +-- record_3.md (1340 B)
    +-- opinion.md (7770 B)
  +-- todo.md (5130 B)
  +-- tree.md (3633 B)
  +-- verify/
    +-- 2026-11-26-19-41-54/
      +-- README.md (861 B)
      +-- page_final.png (18012 B)
      +-- page_fox.png (18132 B)
    +-- 2026-11-27-11-43-17/
      +-- README.md (477 B)
      +-- fox_textured.png (25591 B)
```

- 非 .gitignore 文件全部列出(工作区根 testPage/PseudoThreeD_AI.html 在页外,见 README.md 使用章节)。
- 引擎 4 文件 (core/math/objects/renderer) 未改动;Loader/glbLoader.js 新增 UV/贴图解析。
