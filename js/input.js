'use strict';
// 로그퍼트 — 마우스 입력
// ───────── 입력 (마우스) ─────────
function mpos(e) { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * VW, y: (e.clientY - r.top) / r.height * VH }; }
function aimVec() {
  const a = G.aim; if (!a) return null;
  const sg = CFG.push ? -1 : 1, dx = (a.sx - a.cx) * sg, dy = (a.sy - a.cy) * sg, len = Math.hypot(dx, dy);
  if (len < 10) return null;
  const p = clamp(len / PULL_MAX + a.fine, .03, 1);
  return { nx: dx / len, ny: dy / len, p, speed: clubSpeed(p) };
}
const canAct = () => G.state === 'play' && !G.paused && !G.fall && !G.sink && !G.cine && !G.eaten;
cv.addEventListener('mousedown', e => {
  if (e.button !== 0 || !canAct()) return;
  if (ball.moving && G.shot.brake) {
    if (grounded()) { G.shot.brake = false; ball.vx = ball.vy = 0; burst(ball.x, ball.y, '#f0c552', 14, 90); snd(700, .06); renderHUD(); }
    return;
  }
  const p = mpos(e); G.aim = { sx: p.x, sy: p.y, cx: p.x, cy: p.y, fine: 0 }; cam.px = cam.py = 0;
});
window.addEventListener('mousemove', e => {
  const p = mpos(e); mouse.x = p.x; mouse.y = p.y; mouse.inside = p.x >= 0 && p.y >= 0 && p.x <= VW && p.y <= VH;
  if (G.aim) { G.aim.cx = p.x; G.aim.cy = p.y; }
});
document.addEventListener('mouseleave', () => mouse.inside = false);
window.addEventListener('mouseup', e => {
  if (e.button !== 0 || !G.aim) return;
  const a = aimVec(); G.aim = null;
  if (a && canAct()) { if (busy()) G.queue = a; else fire(a); }   // 게이지가 덜 찼으면 예약해 두었다가 차는 순간 나간다
});
window.addEventListener('contextmenu', e => {
  e.preventDefault();
  if (e.target.closest && e.target.closest('#spin')) { G.spin.x = G.spin.y = 0; renderSpin(); renderHUD(); return; }
  if (G.aim) G.aim = null;
  else if (canAct()) { G.club = (G.club + 1) % CLUBS.length; snd(500, .05); renderHUD(); }
});
window.addEventListener('keydown', e => {          // 1·2·3 = 드라이버·아이언·퍼터, Esc = 잠시 멈춤
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
  const n = ['Digit1', 'Digit2', 'Digit3', 'Numpad1', 'Numpad2', 'Numpad3'].indexOf(e.code) % 3;
  if (n >= 0 && e.code.match(/[123]$/) && canAct() && n < CLUBS.length) { if (G.club !== n) { G.club = n; snd(500, .05); renderHUD(); } e.preventDefault(); }
  else if (e.code === 'Escape' && G.state === 'play' && !G.paused) showPause();
});
window.addEventListener('wheel', e => {
  if (e.target.closest && e.target.closest('.list, .mapscroll')) return;
  e.preventDefault();
  if (G.aim) G.aim.fine = clamp(G.aim.fine - Math.sign(e.deltaY) * .02, -.4, .4);
  else if (canAct() && fitZ() < .97) G.over = e.deltaY > 0;
}, { passive: false });
