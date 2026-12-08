'use strict';
// 로그퍼트 — 사물과 몬스터 그리기
// ───────── 사물 그리기 ─────────
function ell(c, x, y, rx, ry, fill) { c.beginPath(); c.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), 0, 0, 6.2832); c.fillStyle = fill; c.fill(); }
function rgrad(c, x, y, r0, r1, stops) { const g = c.createRadialGradient(x, y, r0, x, y, r1); stops.forEach(([o, col]) => g.addColorStop(o, col)); return g; }
const glow = (c, x, y, r, col, a) => ell(c, x, y, r, r, rgrad(c, x, y, 0, r, [[0, `rgba(${col},${a})`], [1, `rgba(${col},0)`]]));

// w = 바람, kick = 컵에 공이 맞았을 때의 떨림(0~1), lift = 홀인 때 깃발이 튀어 오르는 높이
function drawHole(c, x, y, r, boss, t, w, kick = 0, lift = 0) {
  ell(c, x, y, r + 5, r + 4, rgrad(c, x, y - 2, r, r + 6, [[0, boss ? '#6a4ab0' : '#8d8676'], [1, boss ? '#2a1c50' : '#3b382f']]));
  ell(c, x, y + 1, r, r - 1, '#030206');
  c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(x + 10, y + 3, 12, 3, 0, 0, 6.2832); c.fill();
  // 깃대는 바람 쪽으로 살짝 휘고, 깃발은 바람 방향으로 펄럭인다. 바람이 없으면 축 늘어진다
  const ws = w ? w.str : 2, dir = w && Math.cos(w.ang) < 0 ? -1 : 1, top = y - 40 - Math.round(lift);
  const lean = Math.round(dir * Math.min(3, ws * .35) + Math.sin(t * 46) * kick * 3);
  c.fillStyle = '#d8d4e6'; c.fillRect(x - 1, y - 20 - Math.round(lift), 2, 20 + Math.round(lift)); c.fillRect(x - 1 + Math.round(lean / 2), top + 8, 2, 12); c.fillRect(x - 1 + lean, top, 2, 8);
  const px = x + lean + (dir > 0 ? 1 : -2), len = ws ? 13 + Math.min(11, ws * 1.4) : 5, amp = ws ? 1 + ws * .4 : 0, spd = 3 + ws * 1.5;
  for (let i = 0; i < len; i++) {
    const u = i / len, fy = ws ? top + Math.sin(t * spd - i * .55) * amp * u + u * Math.max(0, 6 - ws) : top + i, h = ws ? Math.max(2, Math.round(13 * (1 - u * .8))) : 13 - i * 2;
    c.fillStyle = (i >> 1) & 1 ? (boss ? '#7a45c0' : '#b0322c') : (boss ? '#9a5fe0' : '#d0413b'); c.fillRect(px + dir * i, Math.round(fy), 1, Math.max(2, h));
  }
}
function drawChest(c, o) {
  const x = o.x, y = o.y;
  if (o.cursed && !o.open) { c.fillStyle = '#7a3ac0'; c.fillRect(x - 16, y - 20, 32, 32); }   // 저주 상자: 보라 테두리와 해골
  ell(c, x, y + 10, 15, 5, 'rgba(0,0,0,.45)');
  c.fillStyle = '#6e4420'; c.fillRect(x - 13, y - 5, 26, 15); c.fillStyle = '#8a5a2c'; c.fillRect(x - 13, y - 5, 26, 6);
  c.fillStyle = '#3a220e'; for (let i = -7; i <= 7; i += 7) c.fillRect(x + i, y - 5, 2, 15);
  c.fillStyle = '#d9a92e'; c.fillRect(x - 13, y - 5, 4, 15); c.fillRect(x + 9, y - 5, 4, 15); c.fillRect(x - 13, y + 8, 26, 2);
  if (!o.open) {
    c.fillStyle = '#8a5c2c'; c.beginPath(); c.moveTo(x - 14, y - 5); c.lineTo(x - 14, y - 10); c.quadraticCurveTo(x, y - 18, x + 14, y - 10); c.lineTo(x + 14, y - 5); c.closePath(); c.fill();
    c.fillStyle = '#f0c552'; c.fillRect(x - 14, y - 8, 28, 2); c.fillRect(x - 3, y - 9, 6, 8); c.fillStyle = '#5a3d0e'; c.fillRect(x - 1, y - 5, 2, 3);
  } else {
    c.fillStyle = '#2a1608'; c.fillRect(x - 11, y - 9, 22, 5); c.fillStyle = '#ffd84a'; c.fillRect(x - 9, y - 9, 18, 3);
    c.fillStyle = '#7a4e24'; c.fillRect(x - 14, y - 21, 28, 6); c.fillStyle = '#f0c552'; c.fillRect(x - 14, y - 16, 28, 2);
  }
}
function drawBumper(c, o, t) {
  const x = o.x, y = o.y, h = Math.max(0, o.hit) / .3;
  ell(c, x + 2, y + 6, 14, 7, 'rgba(0,0,0,.45)');
  ell(c, x, y + 2, 13, 12, rgrad(c, x - 3, y - 2, 2, 14, [[0, '#7c7396'], [1, '#2a2640']]));
  ell(c, x, y - 2, 10 + h * 2, 9 + h * 2, rgrad(c, x - 3, y - 5, 1, 11, [[0, h > .1 ? '#ffffff' : '#d8c8ff'], [.55, '#8a62e8'], [1, '#3d2590']]));
  c.strokeStyle = `rgba(230,215,255,${.5 + .3 * Math.sin(t * 4) + h * .5})`; c.lineWidth = 2; c.beginPath(); c.ellipse(x, y - 2, 6, 5.4, 0, 0, 6.2832); c.stroke();
}
function drawCrate(c, x, y) {
  c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(x - 12, y - 10, 28, 26);
  c.fillStyle = '#7a542a'; c.fillRect(x - 14, y - 14, 28, 28); c.fillStyle = '#96693a'; c.fillRect(x - 14, y - 14, 28, 10);
  c.fillStyle = '#3e2812'; for (let i = -7; i <= 7; i += 7) c.fillRect(x - 14, y + i, 28, 2);
  c.strokeStyle = '#3a240f'; c.lineWidth = 4; c.strokeRect(x - 12, y - 12, 24, 24);
  c.lineWidth = 3; c.beginPath(); c.moveTo(x - 11, y - 11); c.lineTo(x + 11, y + 11); c.moveTo(x + 11, y - 11); c.lineTo(x - 11, y + 11); c.stroke();
}
function drawPortal(c, x, y, t) {
  ell(c, x, y, 14, 12, rgrad(c, x, y, 2, 14, [[0, '#1a0830'], [.7, '#3a1a70'], [1, 'rgba(60,30,120,0)']]));
  c.lineWidth = 2.4;
  for (let i = 0; i < 3; i++) { c.strokeStyle = `rgba(${190 + i * 20},${130 + i * 30},255,${.9 - i * .2})`; c.beginPath(); c.ellipse(x, y, 4 + i * 3.4, 3.4 + i * 2.9, 0, t * (3 - i * .6) + i * 2, t * (3 - i * .6) + i * 2 + 4.2); c.stroke(); }
  ell(c, x, y, 3, 2.6, '#f0e0ff');
}
const MCOL = { slime: ['#b4f08a', '#52b83c', '#1f5a1c'], big: ['#a8ecff', '#3a9ad0', '#143a6a'], mini: ['#ffd9a0', '#e08a2a', '#6a3408'], bomber: ['#ff9a8a', '#c0302a', '#4a0c0c'] };
// 도트 원: 2px 줄을 쌓아 계단 모양으로 그린다
function pdisc(c, x, y, rx, ry, col) {
  c.fillStyle = col; x = Math.round(x); y = Math.round(y); ry = Math.max(2, Math.round(ry / 2) * 2);
  for (let dy = -ry; dy < ry; dy += 2) { const h = Math.round(rx * Math.sqrt(Math.max(0, 1 - ((dy + 1) / ry) ** 2)) / 2) * 2; if (h > 0) c.fillRect(x - h, y + dy, h * 2, 2); }
}
const eliteCv = document.createElement('canvas'); eliteCv.width = eliteCv.height = 96;
function drawMon(c, m, t) {
  const x = Math.round(m.dx === undefined ? m.x : m.dx), y = Math.round(m.dy === undefined ? m.y : m.dy), hit = m.hurtT > 0, r = m.r;
  if (m.boss) { drawBoss(c, m, x, y, t); return; }
  if (m.elite && !m.noRim) {                       // 엘리트: 보라색 계열 빛이 흐르는 테두리 + 큰 왕관
    const e = eliteCv.getContext('2d'); e.setTransform(1, 0, 0, 1, 0, 0); e.globalCompositeOperation = 'source-over'; e.clearRect(0, 0, 96, 96);
    drawMon(e, Object.assign({}, m, { x: 48, y: 60, dx: 48, dy: 60, noRim: true, stun: 0, hurtT: 0 }), t);
    const gr = e.createLinearGradient(0, 96 * ((t * .9) % 1) - 96, 0, 96 * ((t * .9) % 1) + 96);
    for (let i = 0; i <= 8; i++) gr.addColorStop(i / 8, ['#7a3aff', '#c08aff', '#ff7ab8', '#ffffff', '#c08aff'][i % 5 === 4 ? 1 : i % 4]);
    e.globalCompositeOperation = 'source-in'; e.fillStyle = gr; e.fillRect(0, 0, 96, 96);
    const w = 2 + (Math.sin(t * 6) > .3 ? 1 : 0);
    for (const [ox, oy] of [[-w, 0], [w, 0], [0, -w], [0, w], [-2, -2], [2, -2], [-2, 2], [2, 2]]) c.drawImage(eliteCv, x - 48 + ox, y - 60 + oy);
  }
  if (m.elite) {
    const cy = y - r - 20 + Math.round(Math.sin(t * 4) * 1.5);
    c.fillStyle = '#0b0a12'; c.fillRect(x - 12, cy + 3, 24, 9); for (const i of [-12, -3, 6]) c.fillRect(x + i, cy - 2, 6, 6);
    c.fillStyle = '#f0c552'; c.fillRect(x - 10, cy + 5, 20, 5); for (const i of [-10, -1, 8]) c.fillRect(x + i, cy, 2, 5);
    c.fillStyle = '#fff3b0'; c.fillRect(x - 10, cy + 5, 20, 1); c.fillStyle = '#c08aff'; c.fillRect(x - 1, cy + 6, 2, 3); c.fillStyle = '#ff7ab8'; c.fillRect(x - 7, cy + 7, 2, 2); c.fillRect(x + 5, cy + 7, 2, 2);
  }
  if (m.stun > 0) for (let i = 0; i < 2; i++) { const a = t * 7 + i * 3.14; c.fillStyle = '#ffe08a'; c.fillRect(Math.round(x + Math.cos(a) * 10) - 1, Math.round(y - r - 8 + Math.sin(a) * 3) - 1, 3, 3); }
  if (m.type === 'archer' || m.type === 'healer' || m.type === 'mason' || m.type === 'eater') drawMon2(c, m, x, y, t);
  else if (MCOL[m.type]) {
    const col = MCOL[m.type], s = 1 + .09 * Math.sin(t * 7 + m.ph * 3), k = r / 11, fl = m.fuse !== undefined && Math.floor(t * 14) % 2;
    const w = hit || fl, rx = 12 * k * s, ry = 10 * k / s;
    pdisc(c, x, y + 8 * k, 12 * k, 4 * k, 'rgba(0,0,0,.45)');
    pdisc(c, x, y + 2, rx + 2, ry + 2, w ? '#fff' : '#0b0a12'); pdisc(c, x, y + 2, rx, ry, w ? '#fff' : col[2]);
    pdisc(c, x - 1, y, rx - 2, ry - 2, w ? '#fff' : col[1]); pdisc(c, x - 4 * k, y - 3 * k, rx * .34, ry * .3, w ? '#fff' : col[0]);
    const ex = m.v ? 0 : m.dir * 1.6, ey = m.v ? m.dir * 1.4 : 0;
    for (const sx of [-4 * k, 4 * k]) { const ew = Math.max(4, Math.round(2.5 * k) * 2), e0 = Math.round(x + sx - ew / 2); c.fillStyle = '#f4fff0'; c.fillRect(e0, y - 2, ew, ew + 2); c.fillStyle = '#0b1408'; c.fillRect(e0 + (ex > 0 ? ew - 2 : ex < 0 ? 0 : ew / 2 - 1), y + (ey > 0 ? ew - 2 : ey < 0 ? -2 : 0), 2, 4); }
    if (m.type === 'bomber') { c.fillStyle = '#3a2a1a'; c.fillRect(x - 1, y - 14, 2, 6); c.fillStyle = Math.floor(t * 10) % 2 ? '#ffd24a' : '#ff5a1a'; c.fillRect(x - 2, y - 18, 4, 4); }
  } else if (m.type === 'bat') {
    const f = Math.sin(t * 16 + m.ph) * 7, by = y - 8 + Math.sin(t * 5 + m.ph) * 2;
    pdisc(c, x, y + 8, 9, 3, 'rgba(0,0,0,.4)');
    c.fillStyle = hit ? '#fff' : '#4a2e78';
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x + s * 3, by); c.lineTo(x + s * 15, by - 4 + f); c.lineTo(x + s * 11, by + 3 + f * .4); c.lineTo(x + s * 15, by + 6 + f * .3); c.lineTo(x + s * 4, by + 5); c.closePath(); c.fill(); }
    pdisc(c, x, by + 1, 8, 8, hit ? '#fff' : '#0b0a12'); pdisc(c, x, by + 1, 6, 6, hit ? '#fff' : '#6a44a8'); pdisc(c, x - 2, by - 1, 3, 2, hit ? '#fff' : '#9a74d8'); c.fillStyle = hit ? '#fff' : '#6a44a8'; c.fillRect(x - 5, by - 8, 3, 4); c.fillRect(x + 2, by - 8, 3, 4);
    c.fillStyle = '#ff4a4a'; c.fillRect(x - 4, by - 1, 3, 3); c.fillRect(x + 1, by - 1, 3, 3);
  } else if (m.type === 'knight') {
    pdisc(c, x + 2, y + 10, 14, 4, 'rgba(0,0,0,.5)');
    pdisc(c, x, y + 1, 13, 13, hit ? '#fff' : '#0b0a12'); pdisc(c, x, y + 1, 11, 11, hit ? '#fff' : '#2a3248'); pdisc(c, x - 1, y, 9, 9, hit ? '#fff' : '#6a7896'); pdisc(c, x - 4, y - 3, 4, 4, hit ? '#fff' : '#c8d0e8');
    c.fillStyle = hit ? '#fff' : '#8a94b0'; c.fillRect(x - 6, y - 12, 12, 8); c.fillStyle = '#0b0a12'; c.fillRect(x - 5, y - 8, 10, 2);
    c.fillStyle = '#ff4a4a'; c.fillRect(x - 3, y - 8, 2, 2); c.fillRect(x + 1, y - 8, 2, 2);
    const sx = x + m.dir * 9; c.fillStyle = '#3a4a78'; c.fillRect(sx - 4, y - 5, 8, 14); c.fillStyle = '#f0c552'; c.fillRect(sx - 4, y - 5, 8, 2); c.fillRect(sx - 1, y - 1, 2, 6);
  } else {
    const ch = clamp(1 - m.fire / .8, 0, 1);
    pdisc(c, x + 2, y + 9, 16, 6, 'rgba(0,0,0,.5)');
    c.fillStyle = '#0b0a12'; c.fillRect(x - 14, y - 14, 28, 28);
    c.fillStyle = hit ? '#fff' : '#5c5868'; c.fillRect(x - 12, y - 12, 24, 24); c.fillStyle = hit ? '#fff' : '#7e7a8e'; c.fillRect(x - 12, y - 12, 24, 5);
    c.fillStyle = '#2e2a38'; c.fillRect(x - 12, y + 8, 24, 4); c.fillRect(x - 14, y - 15, 5, 6); c.fillRect(x + 9, y - 15, 5, 6);
    c.fillStyle = `rgb(255,${120 + ch * 120},${40 + ch * 150})`; c.fillRect(x - 8, y - 5, 5, 4); c.fillRect(x + 3, y - 5, 5, 4); c.fillRect(x - 5, y + 2, 10, 4);
  }
  if (m.hp < m.max) { c.fillStyle = '#0b0a12'; c.fillRect(x - 14, y - r - 16, 28, 6); c.fillStyle = '#ff5a4a'; c.fillRect(x - 12, y - r - 14, 24 * clamp(m.hp / m.max, 0, 1), 2); }
}
function drawGate(c, px, py, amt) {
  c.fillStyle = '#0a0810'; for (let i = 0; i < 4; i++) c.fillRect(px + 4 + i * 7.5, py + 13, 3, 6);
  if (amt < .03) return;
  c.globalAlpha = amt;
  c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(px + 2, py + 6, 30, 26);
  for (let i = 0; i < 4; i++) { c.fillStyle = '#8e8a9c'; c.fillRect(px + 3 + i * 7.5, py + 1, 4, 30); c.fillStyle = '#c8c4d4'; c.fillRect(px + 3 + i * 7.5, py + 1, 2, 30); }
  c.fillStyle = '#4a4656'; c.fillRect(px, py + 4, 32, 4); c.fillRect(px, py + 24, 32, 4);
  c.globalAlpha = 1;
}
function drawSpikes(c, px, py, amt) {
  c.fillStyle = '#0a0810'; for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) c.fillRect(px + 6 + i * 9, py + 7 + j * 9, 3, 3);
  if (amt < .05) return;
  for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) {
    const x = px + 7.5 + i * 9, y = py + 9 + j * 9, h = 9 * amt;
    c.fillStyle = '#d8d4e6'; c.beginPath(); c.moveTo(x - 3, y); c.lineTo(x, y - h); c.lineTo(x + 3, y); c.closePath(); c.fill();
    c.fillStyle = '#7a7690'; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - h); c.lineTo(x + 3, y); c.closePath(); c.fill();
  }
}
function drawLock(c, px, py) {
  c.fillStyle = '#5c3a18'; c.fillRect(px + 1, py + 1, 30, 30); c.fillStyle = '#7a5028'; c.fillRect(px + 1, py + 1, 30, 10);
  c.fillStyle = '#2c1a0a'; for (let i = 8; i < 32; i += 8) c.fillRect(px + i, py + 1, 2, 30);
  c.fillStyle = '#5c5868'; c.fillRect(px + 1, py + 5, 30, 4); c.fillRect(px + 1, py + 23, 30, 4);
  ell(c, px + 16, py + 16, 5, 5, '#f0c552'); c.fillStyle = '#3a2808'; c.fillRect(px + 15, py + 15, 2, 4);
}
function drawPlate(c, px, py, down) {
  c.fillStyle = '#15121c'; c.fillRect(px + 4, py + 4, 24, 24);
  c.fillStyle = down ? '#4a4658' : '#84809a'; c.fillRect(px + 5, py + (down ? 6 : 4), 22, 22);
  c.fillStyle = down ? '#3a3648' : '#a8a4bc'; c.fillRect(px + 5, py + (down ? 6 : 4), 22, 2);
  c.fillStyle = down ? '#7a6a2a' : '#f0c552'; c.fillRect(px + 14, py + 9 + (down ? 2 : 0), 4, 14); c.fillRect(px + 10, py + 14 + (down ? 2 : 0), 12, 4);
}
// 공 그림: art/gpt_set/balls/sd 의 Aseprite 파일에서 뽑은 시트 (28x28 칸 × 8종, 몸통 지름 17 기준으로 가운데 정렬)
const BALL_IMG = new Image(); BALL_IMG.src = ART.balls;
const BALL_ROW = { std: 0, iron: 1, glass: 2, feather: 3, vamp: 4, fire: 5, gold: 6, rubber: 7 };
function drawBall(c, x, y, r, tint, id, fr) {
  const row = BALL_ROW[id || 'std'];
  if (!tint && row !== undefined && BALL_IMG.complete && BALL_IMG.naturalWidth) {
    const s = 28 * (r * 2.5 / 17), sm = c.imageSmoothingEnabled; c.imageSmoothingEnabled = false;
    c.drawImage(BALL_IMG, row * 28, 0, 28, 28, Math.round(x - s / 2), Math.round(y - s / 2), s, s); c.imageSmoothingEnabled = sm; return;
  }
  ell(c, x, y, r, r, rgrad(c, x - r * .35, y - r * .4, r * .1, r * 1.15, [[0, '#ffffff'], [.45, tint || '#e4e0f0'], [1, tint ? '#3a3048' : '#6c687c']]));
}
const DIRS = { '>': [1, 0], '<': [-1, 0], '^': [0, -1], 'v': [0, 1] };
function drawSlopes(c, t) {
  c.strokeStyle = 'rgba(90,220,210,.8)'; c.lineWidth = 3; c.lineCap = 'butt'; c.lineJoin = 'miter';
  const ph = Math.floor((t * 22) % 16 / 2) * 2;
  for (const s of slopes) {
    const [dx, dy] = DIRS[s.d];
    c.save(); c.beginPath(); c.rect(s.x, s.y, T, T); c.clip(); c.translate(s.x + 16, s.y + 16); c.rotate(Math.atan2(dy, dx));
    c.beginPath(); for (let o = -32 + ph; o < 24; o += 16) { c.moveTo(o - 6, -8); c.lineTo(o + 2, 0); c.lineTo(o - 6, 8); } c.stroke(); c.restore();
  }
}

// 도감용 작은 그림
function spriteIcon(fn) { const c = document.createElement('canvas'); c.width = c.height = 20; const x = c.getContext('2d'); x.fillStyle = '#34304a'; x.fillRect(0, 0, 20, 20); x.scale(.5, .5); fn(x); return c.toDataURL(); }
function tileIcon(ch, theme) {
  const lv = { g: [['.', '.', '.'], ['.', ch, '.'], ['.', '.', '.']], cols: 3, rows: 3, theme: theme || 'crypt' };
  const c = document.createElement('canvas'); c.width = c.height = 96; const x = c.getContext('2d'); paintTiles(lv, x, 0, 0, 2, 2);
  const o = document.createElement('canvas'); o.width = o.height = 20; o.getContext('2d').drawImage(c, 28, 28, 40, 40, 0, 0, 20, 20); return o.toDataURL();
}
let GIM = null;
function gimmicks() {
  const mon = (type) => spriteIcon(x => drawMon(x, { type, x: 20, y: 22, ph: 0, v: false, dir: 1, hp: 1, max: 1, r: Math.min(12, MSTAT[type][5]), fire: 2, hurtT: 0 }, 0));
  return GIM = GIM || [
    { name: '슬라임', desc: '정해진 길을 오간다. 느린 공에 닿으면 공격한다', icon: mon('slime') },
    { name: '박쥐', desc: '가까이 가면 공을 쫓아와 문다. 조준을 오래 끌면 위험', icon: mon('bat') },
    { name: '화염 석상', desc: '움직이지 않고 화염구를 쏜다. 단단하지만 경험치가 많다', icon: mon('statue') },
    { name: '방패병', desc: '굴러온 공은 방패로 막는다. 내려찍거나 벽에 한 번 튕긴 공만 통한다', icon: mon('knight') },
    { name: '폭탄 슬라임', desc: '다가와서 터진다. 먼저 쓰러뜨리면 주변 몬스터만 휩쓴다', icon: mon('bomber') },
    { name: '큰 슬라임', desc: '쓰러지면 작은 슬라임 둘로 갈라진다', icon: mon('big') },
    { name: '해골 궁수', desc: '거리를 두고 빠른 화살을 쏜다. 다가가면 물러난다', icon: mon('archer') },
    { name: '두꺼비', desc: '느린 공을 삼켰다가 아무 방향으로나 뱉는다 (체력 -6). 빠른 공으로 먼저 치자', icon: mon('eater') },
    { name: '석공', desc: '공과 자기 사이에 나무 상자를 세워 길을 막는다', icon: mon('mason') },
    { name: '치료사', desc: '다친 몬스터의 체력을 30%씩 되돌린다. 가장 먼저 잡아야 한다', icon: mon('healer') },
    { name: '벽 스위치', desc: '불 꺼진 층에 있다. 공으로 치면 던전 전체에 불이 들어온다', icon: spriteIcon(x => { x.fillStyle = '#5c5670'; x.fillRect(0, 0, 40, 40); x.fillStyle = '#2a2632'; x.fillRect(12, 8, 16, 24); x.fillStyle = '#e0564e'; x.fillRect(17, 20, 6, 9); x.fillStyle = '#b9b4c8'; x.fillRect(14, 18, 12, 3); }) },
    { name: '비밀 벽', desc: '바깥쪽으로 막힌 벽 한가운데에 숨어 있다. 가까이 가면 초록 자물쇠가 깜빡이고, 그 벽이나 바로 옆 벽을 공으로 맞히면 무너져 보물 방이 열린다', icon: spriteIcon(x => { x.fillStyle = '#5c5670'; x.fillRect(0, 0, 40, 40); x.fillStyle = '#6eff82'; x.fillRect(12, 18, 16, 13); x.strokeStyle = '#6eff82'; x.lineWidth = 4; x.beginPath(); x.arc(20, 17, 6, 3.14, 0); x.stroke(); }) },
    { name: '그린', desc: '홀컵 둘레의 초록 바닥. 그린 밖에서 친 공이 한 번에 들어가면 칩샷 — 층 돌파 경험치 2배', icon: spriteIcon(x => { x.fillStyle = '#2f6a3c'; x.fillRect(0, 0, 40, 40); x.fillStyle = '#3f8a4c'; for (let j = 0; j < 40; j += 16) for (let i = (j & 16) ? 8 : 0; i < 40; i += 16) x.fillRect(i, j, 8, 8); x.fillStyle = '#030206'; x.fillRect(14, 20, 12, 8); x.fillStyle = '#d8d4e6'; x.fillRect(19, 4, 2, 20); x.fillStyle = '#d0413b'; x.fillRect(21, 4, 10, 7); }) },
    { name: '경험치 구슬', desc: '공이 닿으면 경험치를 얻는다. 몬스터도 떨어뜨린다', icon: spriteIcon(x => { glow(x, 20, 20, 16, '111,232,255', .9); ell(x, 20, 20, 6, 6, '#eaffff'); }) },
    { name: '가시 함정', desc: '주기적으로 솟는다. 솟았을 때 그 위에 있으면 체력 -10', icon: spriteIcon(x => drawSpikes(x, 4, 4, 1)) },
    { name: '모래', desc: '공이 급격히 느려진다. 뜬 공이 떨어지면 박힌다', icon: tileIcon('~') },
    { name: '얼음', desc: '거의 멈추지 않고 미끄러진다', icon: tileIcon('i') },
    { name: '구덩이', desc: '빠지면 체력 -12, 직전 자리로 돌아간다', icon: tileIcon('o') },
    { name: '용암', desc: '깊은 층의 구덩이. 체력 -18', icon: tileIcon('o', 'magma') },
    { name: '경사', desc: '화살표 방향으로 공이 흘러간다', icon: spriteIcon(x => { x.fillStyle = '#1e3a44'; x.fillRect(0, 0, 40, 40); x.strokeStyle = '#5adcd2'; x.lineWidth = 4; x.beginPath(); for (const o of [8, 22]) { x.moveTo(o, 10); x.lineTo(o + 10, 20); x.lineTo(o, 30); } x.stroke(); }) },
    { name: '반동 기둥', desc: '부딪히면 오히려 더 빠르게 튕겨 나간다', icon: spriteIcon(x => drawBumper(x, { x: 20, y: 20, hit: 0 }, 0)) },
    { name: '나무 상자', desc: '부딪히면 부서지며 공의 속도를 죽인다', icon: spriteIcon(x => drawCrate(x, 20, 20)) },
    { name: '차원문', desc: '들어가면 짝이 되는 문으로 속도 그대로 나온다', icon: spriteIcon(x => drawPortal(x, 20, 20, 1)) },
    { name: '철창 문', desc: '주기적으로 닫혔다 열린다. 뜬 공도 막는다', icon: spriteIcon(x => drawGate(x, 4, 4, 1)) },
    { name: '발판과 봉인된 문', desc: '발판을 공으로 밟으면 봉인된 문이 열린다', icon: spriteIcon(x => drawPlate(x, 4, 4, false)) },
    { name: '보물상자', desc: '공으로 건드리면 열린다. 유물·특수 공·물약과 경험치', icon: spriteIcon(x => drawChest(x, { x: 20, y: 22, open: false })) },
    { name: '바람', desc: '뜬 공만 밀린다. 층마다 방향과 세기(0~9)가 다르다. 예측선에는 반영되지 않는다', icon: iconURL(GLY.swirl, '#9fd8ff', '#2a2236') },
  ];
}
