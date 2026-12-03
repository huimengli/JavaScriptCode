# record_3 — round 3 verification

- 时间:2026-10-19-18-25-43
- 场景:hierarchy + camera + cull + standalone geometry + projection modes + immediate draw(rounds 3 `node harness.js 3`)
- 预期:parent-chain worldOf (0,60,0);camera translate view z 400;camera rotZ90 view transform;cull camera (60,80,-100) -> exactly 3 surface fills;standalone Tline registered + drawn once;perspective k = DOF/(DOF+z);drawPoint immediate arc+fill;drawLine 2D path
- 实际:16/16 PASS
- 结果:PASS
- 备注:cull 时 needs camera y > 50 时 to show third face(cube half = 50) — first run with y=40 showed correct 2-face cull(geometry truth,not bug);standalone line adds stroke only(no point markers,guard on obj.type)。
