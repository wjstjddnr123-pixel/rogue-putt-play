'use strict';
// 로그퍼트 — 루프와 시작
// ───────── 루프 ─────────
let prev = performance.now(), acc = 0;
function advance(dt) {
  G.time += dt; if (G.shake > 0) G.shake -= dt; if (G.flash > 0) G.flash -= dt * 2.6;
  if (G.arcFx) G.arcFx.t -= dt; if (G.meteorFx) G.meteorFx.t -= dt; if (G.boltFx) G.boltFx.t -= dt;
  if (G.swing) { G.swing.t += dt; if (G.swing.t > .25) G.swing = null; }
  if (G.slow > 0) G.slow -= dt; bossFxTick(dt);
  acc += G.slow > 0 ? dt * .3 : dt; while (acc >= STEP) { physics(STEP); acc -= STEP; }
  for (const p of parts) { p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; const d = Math.pow(p.drag, dt * 60); p.vx *= d; p.vy *= d; p.life -= dt; }
  parts = parts.filter(p => p.life > 0);
  for (const s of streaks) s.life -= dt; streaks = streaks.filter(s => s.life > 0);
  updateCamera(dt);
}
let drawAcc = 0, FK = 1;                         // FK: 60프레임 기준 한 번 그릴 때의 배율
function frame(now) {
  const dt = Math.min(.05, (now - prev) / 1000); prev = now;
  advance(dt); musicTick();
  const fps = CFG.fps || 60, iv = 1 / fps; drawAcc += dt;
  if (fps >= 60 || drawAcc >= iv - .004) { FK = fps >= 60 ? 1 : 60 / fps; drawAcc = fps >= 60 ? 0 : Math.min(drawAcc - iv, iv); draw(); if (tut) drawTut(); if (G.state === 'map') drawMap(); if (gal) drawGallery(); drawTavern(); drawVn(); if (G.mg) drawMg(); }
  requestAnimationFrame(frame);
}
let modeT = 0;
function fit() {
  document.documentElement.style.setProperty('--k', Math.min(innerWidth / VW, availH() / VH));
  clearTimeout(modeT);                              // 창이 세로↔가로로 바뀌면 그 모양에 맞는 화면으로 다시 연다 (던전 안에서는 지도로 나올 때까지 미룬다)
  if (isPort() !== PORT) modeT = setTimeout(function chk() { if (isPort() === PORT) return; if (G.state === 'play' || G.state === 'clear' || G.state === 'over') { modeT = setTimeout(chk, 1500); return; } try { if (G.state === 'map' && G.map) sessionStorage.setItem('rp_resume', '1'); } catch (e) { /* 무시 */ } location.reload(); }, 500);
}
window.addEventListener('resize', fit);
ball.x = LV.start.x; ball.y = LV.start.y; cam.x = LV.w / 2; cam.y = LV.h / 2;
fit(); paintLevel(); renderHUD(); showTitle();
requestAnimationFrame(frame);
window.__rp = { G, ball, cam, CFG, AB, CLUBS, DEV, newRun, get LV() { return LV; }, buildLevel, stepBall, tileAt, fire, gainXp, hurt, HEROES, showTavern, story, applyHero, storyNext, useSkill, SKILLS, THEMES, showMini, showEvent, EVENTS, typeSkip, genMap, enterNode, showMap, mapAvail, META, galFx, showGallery, showInv, unlocked, greenD, showTut, get DBG() { return DBG; }, hitMonster, BOSSES, CHARS, ROUTES, FUSE, grantAbility, makeElite, step(sec) { for (let i = 0; i < sec * 60; i++) advance(1 / 60); }, tick(sec) { for (let i = 0; i < sec * 60; i++) advance(1 / 60); draw(); if (tut) drawTut(); if (G.state === 'map') drawMap(); if (gal) drawGallery(); drawTavern(); drawVn(); if (G.mg) drawMg(); } };
if (typeof bootResume === 'function') bootResume();   // 창 모양이 바뀌어 다시 불러온 경우 하던 판으로 바로 돌아간다 (save.js)
