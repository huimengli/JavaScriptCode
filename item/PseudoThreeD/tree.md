# tree — PseudoThreeD engine

<!-- 重建时间:2026-11-27-22-13-00(新增 tests/2026-11-27-19-06-25_cc:c_verify.js + c_round2.js + record_7..9.md;renderer.js 加 shadowMask;页面加 #pixShadow #pcfTaps #maskBudget) -->

```text
+-- PseudoThreeD/
      +-- 2026-10-19-17-23-26.md (-1 B)
      +-- 2026-10-19-17-23-26_cc/
      +-- 2026-11-26-17-38-26.md (-1 B)
      +-- 2026-11-26-17-38-26_cc/
      +-- 2026-11-26-17-54-43.md (-1 B)
      +-- 2026-11-26-17-54-43_cc/
      +-- 2026-11-26-18-58-15.md (-1 B)
      +-- 2026-11-26-18-58-15_cc/
      +-- 2026-11-26-19-41-54/
      +-- 2026-11-26-19-41-54.md (-1 B)
      +-- 2026-11-26-19-41-54_cc/
      +-- 2026-11-26-21-22-58.md (-1 B)
      +-- 2026-11-26-21-22-58_cc/
      +-- 2026-11-26-21-38-11.md (-1 B)
      +-- 2026-11-26-21-38-11_cc/
      +-- 2026-11-26-22-04-47.md (-1 B)
      +-- 2026-11-26-22-04-47_cc/
      +-- 2026-11-27-11-43-17/
      +-- 2026-11-27-11-43-17.md (-1 B)
      +-- 2026-11-27-11-43-17_cc/
      +-- 2026-11-27-12-12-10.md (-1 B)
      +-- 2026-11-27-12-24-30/
      +-- 2026-11-27-12-24-30.md (-1 B)
      +-- 2026-11-27-12-24-30_cc/
      +-- 2026-11-27-13-45-00/
      +-- 2026-11-27-13-45-00.md (-1 B)
      +-- 2026-11-27-13-45-00_cc/
      +-- 2026-11-27-14-30-00/
      +-- 2026-11-27-14-30-00.md (-1 B)
      +-- 2026-11-27-14-30-00_cc/
      +-- 2026-11-27-17-53-16.md (-1 B)
      +-- 2026-11-27-17-53-16_cc/
      +-- 2026-11-27-19-06-25.md (-1 B)
      +-- 2026-11-27-19-06-25_cc/
      +-- Fox.glb (-1 B)
      +-- Fox.glb.data.js (-1 B)
      +-- Loader/
      +-- PseudoThreeD/
      +-- README.md (22651 B)
      +-- a_round2.js (-1 B)
      +-- a_verify.js (-1 B)
      +-- ai_buckup/
      +-- b_round2.js (-1 B)
      +-- b_verify.js (-1 B)
      +-- beast.obj (-1 B)
      +-- beast.obj.data.js (-1 B)
      +-- c_round2.js (-1 B)
      +-- c_verify.js (-1 B)
      +-- common.js (-1 B)
      +-- compare_L1_L4.png (-1 B)
      +-- core.js (6905 B)
      +-- cow.obj (-1 B)
      +-- cow.obj.data.js (-1 B)
      +-- cube.glb (-1 B)
      +-- cube.glb.data.js (-1 B)
      +-- cube.obj (-1 B)
      +-- cube.obj.data.js (-1 B)
      +-- fox_L1_pose.png (-1 B)
      +-- fox_L4_pose.png (-1 B)
      +-- fox_close_light_left.png (-1 B)
      +-- fox_close_light_off.png (-1 B)
      +-- fox_close_light_right.png (-1 B)
      +-- fox_level1.png (-1 B)
      +-- fox_level2.png (-1 B)
      +-- fox_level3.png (-1 B)
      +-- fox_level4.png (-1 B)
      +-- fox_light_amb_dir.png (-1 B)
      +-- fox_light_ambient_dir.png (-1 B)
      +-- fox_light_far.png (-1 B)
      +-- fox_light_left.png (-1 B)
      +-- fox_light_point.png (-1 B)
      +-- fox_light_right.png (-1 B)
      +-- fox_textured.png (-1 B)
      +-- glbLoader.js (-1 B)
      +-- harness.js (10917 B)
      +-- light.js (29501 B)
      +-- make_cube_glb.js (-1 B)
      +-- make_preset_data.js (-1 B)
      +-- math.js (17509 B)
      +-- models/
      +-- need_user.md (1272 B)
      +-- objLoader.js (-1 B)
      +-- objects.js (14039 B)
      +-- opinion.md (-1 B)
      +-- page_final.png (-1 B)
      +-- page_fox.png (-1 B)
      +-- progress.md (16440 B)
      +-- progress.md_2026-11-27-11-59-00.md (-1 B)
      +-- progress.md_2026-11-27-16-31-00.md (-1 B)
      +-- pyramid.obj (-1 B)
      +-- r12_A_classic.png (-1 B)
      +-- r12_C_top_light.png (-1 B)
      +-- r12_D_left.png (-1 B)
      +-- r12_E_right.png (-1 B)
      +-- r12_F_off.png (-1 B)
      +-- r12_H_dark90.png (-1 B)
      +-- r12_I_grid8.png (-1 B)
      +-- r12_J_grid48.png (-1 B)
      +-- r12_K_blue.png (-1 B)
      +-- r12_L_hidden.png (-1 B)
      +-- r12_Q_two_lights.png (-1 B)
      +-- r12b_S1_cow_budget2000.png (-1 B)
      +-- r12b_S2_cow_budget500.png (-1 B)
      +-- r12b_T1_beast_budget500.png (-1 B)
      +-- r12b_T2_beast_budget2000.png (-1 B)
      +-- r15_B_unload.png (-1 B)
      +-- r16_D_scale2.png (-1 B)
      +-- r16_F_model_right.png (-1 B)
      +-- r16_G_model_left.png (-1 B)
      +-- r17_A_rot0.png (-1 B)
      +-- r17_B_rot45.png (-1 B)
      +-- r17_C_rot135.png (-1 B)
      +-- record_1.md (-1 B)
      +-- record_2.md (-1 B)
      +-- record_3.md (-1 B)
      +-- record_4.md (-1 B)
      +-- record_5.md (-1 B)
      +-- record_6.md (-1 B)
      +-- record_7.md (-1 B)
      +-- record_8.md (-1 B)
      +-- record_9.md (-1 B)
      +-- records/
      +-- renderer.js (15440 B)
      +-- round3_full.png (-1 B)
      +-- round3_page.png (-1 B)
      +-- route_cam.js (-1 B)
      +-- route_csm.js (-1 B)
      +-- route_ray.js (-1 B)
      +-- run_all.js (-1 B)
      +-- samples/
      +-- serve8843.js (-1 B)
      +-- tests/
      +-- todo.md (10541 B)
      +-- tree.md (4545 B)
      +-- verify/
```
