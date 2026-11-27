# tree — PseudoThreeD engine

<!-- 重建时间:2026-11-27-14-19-00(新增 light.js、tests/2026-11-27-13-45-00_cc、verify/2026-11-27-13-45-00;页面、README、progress、todo 已更新) -->

```text
+-- PseudoThreeD/
  +-- Loader/
    +-- README.md (6000 B)
    +-- glbLoader.js (25411 B)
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
  +-- README.md (15378 B)
  +-- ai_buckup/
    +-- progress.md_2026-11-27-11-59-00.md (17509 B)
  +-- core.js (6905 B)
  +-- harness.js (10917 B)
  +-- light.js (11920 B)
  +-- math.js (17509 B)
  +-- need_user.md (1272 B)
  +-- objects.js (14039 B)
  +-- progress.md (12670 B)
  +-- records/
    +-- 2026-10-19-17-23-26.md (2271 B)
    +-- 2026-11-26-17-38-26.md (1565 B)
    +-- 2026-11-26-17-54-43.md (1838 B)
    +-- 2026-11-26-18-58-15.md (2364 B)
    +-- 2026-11-26-19-41-54.md (4780 B)
    +-- 2026-11-26-21-22-58.md (3713 B)
    +-- 2026-11-26-21-38-11.md (4006 B)
    +-- 2026-11-26-22-04-47.md (3590 B)
    +-- 2026-11-27-11-43-17.md (4708 B)
    +-- 2026-11-27-12-12-10.md (2508 B)
    +-- 2026-11-27-12-24-30.md (1385 B)
    +-- 2026-11-27-13-45-00.md (4026 B)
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
      +-- opinion.md (1135 B)
      +-- record_1.md (1255 B)
      +-- record_2.md (1099 B)
      +-- record_3.md (1348 B)
    +-- 2026-11-27-12-24-30_cc/
      +-- opinion.md (1097 B)
      +-- record_1.md (1452 B)
      +-- record_2.md (1052 B)
      +-- record_3.md (1495 B)
    +-- 2026-11-27-13-45-00_cc/
      +-- opinion.md (1893 B)
      +-- record_1.md (1868 B)
      +-- record_2.md (1372 B)
      +-- record_3.md (1853 B)
      +-- record_4.md (2021 B)
    +-- opinion.md (11820 B)
  +-- todo.md (7493 B)
  +-- tree.md (3903 B)
  +-- verify/
    +-- 2026-11-26-19-41-54/
      +-- README.md (861 B)
      +-- page_final.png (18012 B)
      +-- page_fox.png (18132 B)
    +-- 2026-11-27-11-43-17/
      +-- README.md (482 B)
      +-- fox_textured.png (25591 B)
    +-- 2026-11-27-12-24-30/
      +-- README.md (769 B)
      +-- compare_L1_L4.png (41289 B)
      +-- fox_L1_pose.png (22898 B)
      +-- fox_L4_pose.png (28220 B)
      +-- fox_level1.png (27524 B)
      +-- fox_level2.png (28496 B)
      +-- fox_level3.png (30942 B)
      +-- fox_level4.png (21000 B)
    +-- 2026-11-27-13-45-00/
      +-- README.md (816 B)
      +-- fox_close_light_left.png (28479 B)
      +-- fox_close_light_off.png (28160 B)
      +-- fox_close_light_right.png (28374 B)
      +-- fox_light_amb_dir.png (27087 B)
      +-- fox_light_ambient_dir.png (32994 B)
      +-- fox_light_far.png (31099 B)
      +-- fox_light_left.png (27080 B)
      +-- fox_light_point.png (32296 B)
      +-- fox_light_right.png (27064 B)
```