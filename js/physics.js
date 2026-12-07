'use strict';
// 로그퍼트 — 공의 물리
function tileAt(lv, x, y) { const r = lv.g[Math.floor(y / T)]; return (r && r[Math.floor(x / T)]) || '#'; }
const solidCh = (lv, c, air) => c === '#' || c === 'X' || (c === 'c' && !air) || (c === 'g' && lv.gateClosed) || (c === 'L' && !lv.unlocked);

// 공 한 걸음. b = {x,y,z,vx,vy,vz}, o = 샷 옵션
function stepBall(b, lv, dt, o) {
  const ev = {};
  const t = tileAt(lv, b.x, b.y);
  if (b.z > 0 || b.vz > 0) {                      // 떠 있는 동안: 바람만 받는다
    b.vx += o.wx * dt; b.vy += o.wy * dt;
    if (o.side) { const s0 = Math.hypot(b.vx, b.vy) || 1, a = o.side * 240 * dt / s0, vx = b.vx; b.vx += b.vy * a; b.vy -= vx * a; }   // 옆회전: 휘어 날아간다
    const d = 1 - .12 * dt; b.vx *= d; b.vy *= d;
    b.vz -= o.grav * dt; b.z += b.vz * dt;
    if (b.z <= 0) {
      b.z = 0; ev.land = 1;
      const sand = t === '~' && !o.sandImmune;
      if (sand) { b.vz = 0; b.vx *= .15; b.vy *= .15; }
      else if (b.vz < -150) { b.vz = -b.vz * .36; b.vx *= o.landKeep; b.vy *= o.landKeep; }
      else { b.vz = 0; b.vx *= Math.min(1, o.landKeep + .2); b.vy *= Math.min(1, o.landKeep + .2); }
    }
  } else {
    let mu = 140 * o.fr, k = .6;
    if (t === 'i' && !o.iceGrip) { mu = 16; k = .12; }
    if (!o.ghost) {
      if (t === '~' && !o.sandImmune) { mu = 860; k = 2.5; }
      if (!o.noSlope) { const a = 220; if (t === '>') b.vx += a * dt; else if (t === '<') b.vx -= a * dt; else if (t === '^') b.vy -= a * dt; else if (t === 'v') b.vy += a * dt; }
    }
    const sp = Math.hypot(b.vx, b.vy);
    if (o.side && sp > 90) { const a = o.side * 70 * dt / sp, vx = b.vx; b.vx += b.vy * a; b.vy -= vx * a; }
    if (sp > 0) { const ns = Math.max(0, sp - (mu + k * sp) * dt); b.vx *= ns / sp; b.vy *= ns / sp; }
  }
  b.x += b.vx * dt; b.y += b.vy * dt;
  const air = b.z > 8, cr = air ? 2.5 : R;       // 뜬 공은 벽 판정을 작게 잡아 문틀에 걸리지 않는다
  const x0 = Math.floor((b.x - cr) / T), x1 = Math.floor((b.x + cr) / T);
  const y0 = Math.floor((b.y - cr) / T), y1 = Math.floor((b.y + cr) / T);
  for (let yy = y0; yy <= y1; yy++) for (let xx = x0; xx <= x1; xx++) {
    const c = lv.g[yy] ? lv.g[yy][xx] : '#';
    if (c !== undefined && !solidCh(lv, c, air)) continue;
    let cx = clamp(b.x, xx * T, xx * T + T), cy = clamp(b.y, yy * T, yy * T + T);
    const dx = b.x - cx, dy = b.y - cy, d2 = dx * dx + dy * dy;
    if (d2 >= cr * cr) continue;
    let e = o.rest;
    if (!o.sim) {
      const inner = xx > 0 && yy > 0 && xx < lv.cols - 1 && yy < lv.rows - 1;
      if (c === '#' && o.bomb && inner) { lv.g[yy][xx] = '.'; o.bomb = false; ev.bomb = [xx, yy]; b.vx *= .75; b.vy *= .75; continue; }
      if (c === 'c') { lv.g[yy][xx] = '.'; ev.crate = [xx, yy]; if (o.giant) continue; e = .25; }
      if (c === '#' && lv.sw && !lv.sw.on && lv.sw.tx === xx && lv.sw.ty === yy) ev.sw = 1;
    }
    let nx, ny;
    if (d2 > 1e-6) { const d = Math.sqrt(d2); nx = dx / d; ny = dy / d; }
    else {
      const l = b.x - xx * T, r = xx * T + T - b.x, u = b.y - yy * T, dn = yy * T + T - b.y, m = Math.min(l, r, u, dn);
      if (m === l) { nx = -1; ny = 0; cx = xx * T; } else if (m === r) { nx = 1; ny = 0; cx = xx * T + T; }
      else if (m === u) { nx = 0; ny = -1; cy = yy * T; } else { nx = 0; ny = 1; cy = yy * T + T; }
    }
    b.x = cx + nx * cr; b.y = cy + ny * cr;
    const vn = b.vx * nx + b.vy * ny;
    if (c === 'X' && !o.sim && (vn < -25 || Math.hypot(b.vx, b.vy) > 90)) { lv.g[yy][xx] = '.'; ev.secret = [xx, yy]; b.vx *= .6; b.vy *= .6; continue; }   // 비밀 벽: 살짝만 맞아도, 비스듬히 스쳐도 무너진다
    if (c === '#' && !o.sim && vn < -25 && lv.secrets) {                  // 바로 옆 벽을 맞혀도 무너진다
      const q = lv.secrets.find(q => !q.open && Math.abs(q.tx - xx) + Math.abs(q.ty - yy) === 1 && (xx - q.tx) * q.dx + (yy - q.ty) * q.dy === 0);
      if (q) { lv.g[q.ty][q.tx] = '.'; ev.secret = [q.tx, q.ty]; }
    }
    if (vn < 0) { b.vx -= (1 + e) * vn * nx; b.vy -= (1 + e) * vn * ny; if (vn < -50) ev.bounce = 1; }
  }
  if (!air) for (const c of lv.circles) {
    const dx = b.x - c.x, dy = b.y - c.y, rr = R + c.r;
    if (dx * dx + dy * dy >= rr * rr) continue;
    const d = Math.hypot(dx, dy) || 1, nx = dx / d, ny = dy / d;
    b.x = c.x + nx * rr; b.y = c.y + ny * rr;
    const vn = b.vx * nx + b.vy * ny;
    if (vn < 0) {
      const e = c.type === 'bumper' ? 1 : .5;
      b.vx -= (1 + e) * vn * nx; b.vy -= (1 + e) * vn * ny;
      if (c.type === 'bumper') { const s2 = Math.hypot(b.vx, b.vy) || 1, ns = Math.min(760, Math.max(s2 * 1.2, 320)); b.vx *= ns / s2; b.vy *= ns / s2; }
    }
    ev.circle = c;
  }
  return ev;
}
