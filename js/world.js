'use strict';
// 로그퍼트 — 지형 테마 · 방 장식 · 새 몬스터 · 모험가 기술 · 녹스와의 대결
// ───────── 지형 테마 ─────────
// w/f = 벽/바닥 색 배율, pit = 구덩이의 모습과 피해, fog = 안개 색
const THEMES = {
  crypt: { name: '지하 묘지', w: [1, 1, 1], f: [1, 1, 1], pit: 'dark', dmg: 12, fog: '120,140,220', moss: true },
  magma: { name: '용암 굴', w: [.96, .74, .66], f: [.98, .74, .62], pit: 'lava', dmg: 18, fog: '255,90,40' },
  ice: { name: '얼음 동굴', w: [.72, .98, 1.3], f: [.74, 1.02, 1.34], pit: 'dark', dmg: 12, fog: '150,210,255' },
  fungal: { name: '버섯 숲', w: [.7, .98, .78], f: [.74, 1.06, .78], pit: 'dark', dmg: 12, fog: '150,255,170', moss: true },
  ruin: { name: '수몰 유적', w: [.6, .98, 1.02], f: [.62, .96, 1.0], pit: 'water', dmg: 8, fog: '90,200,220', moss: true },
};
const THM = lv => THEMES[lv.theme] || THEMES.crypt;

// ───────── 방 안 장식과 부서지는 항아리 ─────────
function placeProps(lv, g, S, Hc) {
  lv.props = []; lv.pots = [];
  const th = lv.theme, far = (x, y, p, d) => Math.abs(x - p[0]) + Math.abs(y - p[1]) > d;
  for (let y = 2; y < lv.rows - 2; y++) for (let x = 2; x < lv.cols - 2; x++) {
    if (g[y][x] !== '.' || !far(x, y, S, 1) || !far(x, y, Hc, 2)) continue;
    const r = rnd(), cx = x * T + 16, cy = y * T + 16;
    if (lv.circles.some(c => Math.hypot(c.x - cx, c.y - cy) < 30)) continue;
    if (g[y - 1][x] === '#' && r < .12) lv.props.push({ x: cx, y: (y - 1) * T + 16, kind: pick(th === 'ice' ? ['icicle', 'banner'] : th === 'fungal' ? ['vine', 'shield'] : th === 'ruin' ? ['vine', 'crack'] : ['banner', 'shield', 'skull']), wall: true, ph: rnd() * 6 });
    else if (r < .05) lv.props.push({ x: cx + (rnd() - .5) * 12, y: cy + (rnd() - .5) * 10, kind: pick(th === 'ice' ? ['crystal', 'rubble'] : th === 'fungal' ? ['shroom', 'shroom', 'weed'] : th === 'ruin' ? ['weed', 'rubble', 'column'] : th === 'magma' ? ['rubble', 'bones', 'ember'] : ['bones', 'rubble', 'column']), ph: rnd() * 6 });
    else if (r < .068 && lv.pots.length < 14) lv.pots.push({ x: cx, y: cy, alive: true });
  }
}
function drawProp(c, p, t) {
  const x = Math.round(p.x), y = Math.round(p.y), R = (dx, dy, w, h, col) => { c.fillStyle = col; c.fillRect(x + dx, y + dy, w, h); };
  switch (p.kind) {
    case 'banner': { const sw = Math.round(Math.sin(t * 1.6 + p.ph) * 1); R(-7, -12, 14, 2, '#8a6238'); R(-6, -10, 12, 16, '#8f1f1a'); R(-6, -10, 12, 3, '#c8413b'); R(-2, -5, 4, 6, '#f0c552'); R(-6 + sw, 6, 4, 4, '#8f1f1a'); R(2 + sw, 6, 4, 4, '#8f1f1a'); break; }
    case 'shield': R(-6, -8, 12, 12, '#0b0a12'); R(-5, -7, 10, 9, '#6a7896'); R(-3, 2, 6, 3, '#6a7896'); R(-1, -6, 2, 10, '#f0c552'); R(-4, -3, 8, 2, '#f0c552'); break;
    case 'skull': R(-5, -7, 10, 8, '#e8e0c8'); R(-3, 1, 6, 3, '#e8e0c8'); R(-3, -4, 2, 3, '#0b0a12'); R(1, -4, 2, 3, '#0b0a12'); break;
    case 'icicle': for (let i = 0; i < 4; i++) { const h = 6 + ((i * 7 + Math.floor(p.ph * 3)) % 9); R(-8 + i * 4, 6, 3, h, '#c8f0ff'); R(-8 + i * 4, 6, 1, h, '#ffffff'); } break;
    case 'vine': for (let i = 0; i < 9; i++) { R(-6 + Math.round(Math.sin(i * .9 + p.ph + t * .8) * 2), -10 + i * 3, 2, 3, i % 2 ? '#3f8a4c' : '#2f6a3c'); R(3 + Math.round(Math.sin(i * .7 + p.ph) * 2), -12 + i * 3, 2, 3, '#2f6a3c'); } break;
    case 'crack': R(-1, -12, 2, 8, '#0b0a12'); R(1, -5, 2, 6, '#0b0a12'); R(-2, 0, 2, 8, '#0b0a12'); R(-6, 8, 12, 3, 'rgba(90,200,220,.5)'); break;
    case 'bones': R(-7, 2, 10, 2, '#e8e0c8'); R(-9, 1, 2, 4, '#e8e0c8'); R(3, 1, 2, 4, '#e8e0c8'); R(2, -4, 6, 5, '#e8e0c8'); R(3, -2, 1, 2, '#0b0a12'); R(6, -2, 1, 2, '#0b0a12'); break;
    case 'rubble': R(-8, 0, 7, 6, '#5c586c'); R(-8, 0, 7, 2, '#8d87a3'); R(0, 2, 8, 5, '#4a4658'); R(0, 2, 8, 1, '#7e7a8e'); R(-3, -4, 5, 4, '#6c687c'); break;
    case 'column': R(-6, 4, 12, 4, '#3b3550'); R(-5, -12, 10, 16, '#7e7a8e'); R(-5, -12, 3, 16, '#a9a4bc'); R(-6, -14, 12, 3, '#8d87a3'); R(-2, -12, 1, 16, '#5c586c'); break;
    case 'crystal': { const gl = Math.floor(t * 3 + p.ph) % 5 === 0; R(-3, -10, 6, 14, '#6fc8f0'); R(-3, -10, 2, 14, gl ? '#ffffff' : '#c8f0ff'); R(-7, -2, 4, 7, '#4a90d0'); R(4, -4, 4, 9, '#4a90d0'); R(-1, -12, 2, 2, '#c8f0ff'); break; }
    case 'shroom': { const b = Math.round(Math.sin(t * 2 + p.ph)); R(-1, -2, 3, 7, '#e8e0c8'); R(-6, -7 + b, 13, 5, '#c04a8a'); R(-4, -9 + b, 9, 2, '#e07ab0'); R(-3, -6 + b, 2, 2, '#fff'); R(2, -7 + b, 2, 2, '#fff'); R(6, 1, 2, 4, '#e8e0c8'); R(4, -1, 6, 3, '#8a5fd0'); break; }
    case 'weed': for (let i = -1; i <= 1; i++) { const sw = Math.round(Math.sin(t * 2 + p.ph + i) * 1.5); R(i * 4, -2, 1, 6, '#2a5a30'); R(i * 4 + sw, -7, 1, 5, '#5fbf4a'); } break;
    case 'ember': R(-5, 2, 10, 4, '#3a1408'); R(-3, 1, 6, 2, Math.floor(t * 6 + p.ph) % 2 ? '#ff8a3a' : '#c8501a'); break;
  }
}
function drawPot(c, p) { const x = p.x, y = p.y; pdisc(c, x, y + 8, 8, 3, 'rgba(0,0,0,.45)'); pdisc(c, x, y + 1, 9, 9, '#0b0a12'); pdisc(c, x, y + 1, 7, 7, '#8a5a2c'); pdisc(c, x - 2, y - 1, 3, 3, '#c8943a'); c.fillStyle = '#0b0a12'; c.fillRect(x - 5, y - 10, 10, 4); c.fillStyle = '#a87038'; c.fillRect(x - 4, y - 9, 8, 2); }
function breakPot(p) {
  p.alive = false; burst(p.x, p.y, ['#8a5a2c', '#c8943a', '#5a3d22'], 18, 170, { life: .5, size: 3 }); noise(.12, .08, 2500, 600, 'bandpass'); snd(420, .05, 'square', .04, -150);
  const r = rnd(); if (r < .12) LV.orbs.push({ x: p.x, y: p.y, v: 0, heal: 6, ph: 0 }); else if (r < .6) LV.orbs.push({ x: p.x, y: p.y, v: 0, gold: 3 + Math.floor(rnd() * 5), ph: 0 }); else LV.orbs.push({ x: p.x, y: p.y, v: 3, ph: 0 });
}

// ───────── 새 몬스터 넷: 궁수 · 삼키는 두꺼비 · 벽 쌓는 석공 · 치료사 ─────────
function monStep(m, tx, ty, sp, ts) { const dx = tx - m.x, dy = ty - m.y, l = Math.hypot(dx, dy); if (l < 2 || sp <= 0) return; const nx = m.x + dx / l * sp * ts, ny = m.y + dy / l * sp * ts; if (!monBlocked(nx, m.y, false)) m.x = nx; if (!monBlocked(m.x, ny, false)) m.y = ny; m.dir = dx > 0 ? 1 : -1; }
function monAI2(m, ts, active) {
  const dx = ball.x - m.x, dy = ball.y - m.y, d = Math.hypot(dx, dy) || 1, see = active && G.grace <= 0 && d < 300;
  m.fire -= ts;
  if (m.type === 'archer') {                       // 거리를 두고 화살을 쏜다
    if (see) { if (d < 110) monStep(m, m.x - dx, m.y - dy, 46, ts); else if (d > 210) monStep(m, ball.x, ball.y, 30, ts); m.dir = dx > 0 ? 1 : -1; }
    if (see && m.fire <= 0 && !G.eaten) { m.fire = 2.6 - LV.idx * .2; LV.shots.push({ x: m.x, y: m.y - 4, vx: dx / d * 250, vy: dy / d * 250, life: 2.2, dmg: m.dmg, arrow: true }); snd(900, .05, 'triangle', .04, -500); }
    else if (m.fire <= 0) m.fire = .4;
  } else if (m.type === 'healer') {                // 다친 몬스터를 고치고, 공에게서 달아난다
    if (see && d < 130) monStep(m, m.x - dx, m.y - dy, 40, ts);
    if (m.fire <= 0) {
      m.fire = 3; const o = LV.mons.filter(q => q !== m && !q.dead && !q.boss && q.hp < q.max && Math.hypot(q.x - m.x, q.y - m.y) < 150).sort((a, b) => a.hp / a.max - b.hp / b.max)[0];
      if (o) { o.hp = Math.min(o.max, o.hp + o.max * .3); m.heal = { x: o.x, y: o.y, t: .4 }; floatText(o.x, o.y - 20, '+치료', '#8ee06a'); snd(660, .1, 'sine', .04, 300); }
    }
    if (m.heal) { m.heal.t -= ts; if (m.heal.t <= 0) m.heal = null; }
  } else if (m.type === 'mason') {                 // 공과 자기 사이에 상자를 세운다
    if (see) monStep(m, ball.x, ball.y, 18, ts);
    if (see && m.fire <= 0 && d > 60) {
      m.fire = 5; const tx = Math.floor((m.x + dx / d * 40) / T), ty = Math.floor((m.y + dy / d * 40) / T);
      if (LV.g[ty] && LV.g[ty][tx] === '.' && !(tx === Math.floor(ball.x / T) && ty === Math.floor(ball.y / T)) && Math.hypot(tx * T + 16 - LV.hole.x, ty * T + 16 - LV.hole.y) > 40) {
        LV.g[ty][tx] = 'c'; const cr = LV.crates.find(q => q.tx === tx && q.ty === ty); if (cr) cr.alive = true; else LV.crates.push({ tx, ty, alive: true });
        burst(tx * T + 16, ty * T + 16, ['#8a6238', '#b08850'], 12, 120, { life: .4 }); snd(200, .08, 'square', .05, -60);
      }
    } else if (m.fire <= 0) m.fire = .5;
  } else if (m.type === 'eater') {                 // 느린 공을 삼켰다가 뱉는다
    if (see && !G.eaten) monStep(m, ball.x, ball.y, 30 + LV.idx * 3, ts);
  }
}
function eatBall(m) { G.eaten = { m, t: 1 }; G.aim = null; G.queue = null; ball.vx = ball.vy = ball.vz = 0; ball.z = 0; ball.moving = false; ball.trail = []; m.cd = 3.5; snd(140, .25, 'sawtooth', .08, -60); floatText(m.x, m.y - 30, '꿀꺽!', '#b4f08a'); }
function eatTick(dt) {                           // 삼켜진 동안: 잠깐 뒤 아무 방향으로나 뱉어진다
  const e = G.eaten; e.t -= dt; ball.x = e.m.x; ball.y = e.m.y;
  if (e.t > 0 && !e.m.dead) return;
  const a = rnd() * 6.283; G.eaten = null; ball.x = e.m.x + Math.cos(a) * (e.m.r + R + 2); ball.y = e.m.y + Math.sin(a) * (e.m.r + R + 2);
  if (!e.m.dead) { hurt(6, 'mon'); if (G.state !== 'play') return; pushBall(Math.cos(a), Math.sin(a), 420); ball.vz = 120; G.shot = {}; burst(e.m.x, e.m.y, ['#b4f08a', '#ffffff'], 16, 200, { life: .4 }); snd(500, .1, 'square', .06, 300); }
}
function drawMon2(c, m, x, y, t) {
  const w = m.hurtT > 0 ? '#fff' : null, R = (dx, dy, ww, h, col) => { c.fillStyle = w || col; c.fillRect(x + dx, y + dy, ww, h); }, d = m.dir || 1;
  pdisc(c, x, y + 9, 11, 4, 'rgba(0,0,0,.45)');
  if (m.type === 'archer') {                       // 해골 궁수
    R(-5, -2, 10, 10, '#0b0a12'); R(-4, -1, 8, 8, '#8d87a3'); R(-4, 1, 8, 1, '#5c586c'); R(-4, 4, 8, 1, '#5c586c');
    R(-5, -12, 10, 10, '#0b0a12'); R(-4, -11, 8, 8, '#e8e0c8'); c.fillStyle = '#0b0a12'; c.fillRect(x - 3, y - 8, 2, 3); c.fillRect(x + 1, y - 8, 2, 3);
    const bx = x + d * 8; c.fillStyle = '#8a6238'; c.fillRect(bx, y - 8, 2, 14); c.fillRect(bx - d * 2, y - 9, 2, 2); c.fillRect(bx - d * 2, y + 5, 2, 2); c.fillStyle = '#e8e0c8'; c.fillRect(bx - d * 3, y - 7, 1, 12);
  } else if (m.type === 'healer') {                // 흰 옷의 치료사
    for (let i = 0; i < 5; i++) R(-4 - i, -2 + i * 2, 8 + i * 2, 2, i % 2 ? '#d8d4e6' : '#f4f1e8');
    R(-5, -12, 10, 10, '#0b0a12'); R(-4, -11, 8, 8, '#f0d0b0'); R(-5, -13, 10, 3, '#f4f1e8'); c.fillStyle = '#0b0a12'; c.fillRect(x - 3, y - 8, 1, 2); c.fillRect(x + 2, y - 8, 1, 2);
    c.fillStyle = '#5fbf4a'; c.fillRect(x - 1, y - 1, 2, 6); c.fillRect(x - 3, y + 1, 6, 2);
  } else if (m.type === 'mason') {                 // 망치를 든 석공
    R(-7, -3, 14, 12, '#0b0a12'); R(-6, -2, 12, 10, '#6c687c'); R(-6, -2, 12, 3, '#8d87a3');
    R(-5, -12, 10, 10, '#0b0a12'); R(-4, -11, 8, 8, '#c89070'); R(-4, -6, 8, 4, '#5a3a1a'); R(-5, -13, 10, 3, '#f0c552'); c.fillStyle = '#0b0a12'; c.fillRect(x - 3, y - 9, 2, 2); c.fillRect(x + 1, y - 9, 2, 2);
    const up = m.fire < .5 ? -6 : 0, hx = x + d * 10; c.fillStyle = '#8a6238'; c.fillRect(hx, y - 8 + up, 2, 12); c.fillStyle = '#b9b4c8'; c.fillRect(hx - 3, y - 11 + up, 8, 5);
  } else {                                         // 두꺼비: 공을 삼키면 볼록해진다
    const full = G.eaten && G.eaten.m === m, s = full ? 1.25 : 1 + .06 * Math.sin(t * 5 + m.ph);
    pdisc(c, x, y + 2, 14 * s, 11 / (full ? .9 : s), w || '#0b0a12'); pdisc(c, x, y + 2, 12 * s, 9 / (full ? .9 : s), w || '#3a6a2a'); pdisc(c, x - 1, y, 9 * s, 6, w || '#6aa84a'); pdisc(c, x, y + 5, 8 * s, 3, w || '#d8c880');
    for (const sx of [-6, 6]) { pdisc(c, x + sx, y - 7, 4, 4, w || '#0b0a12'); pdisc(c, x + sx, y - 7, 3, 3, '#fff3b0'); c.fillStyle = '#0b0a12'; c.fillRect(x + sx - 1 + d, y - 8, 2, 3); }
    c.fillStyle = '#0b0a12'; c.fillRect(x - 7, y + 2, 14, full ? 1 : 2);
  }
}

// ───────── 모험가별 고유 기술 (재사용 시간이 긴 액티브) ─────────
const SKILLS = {
  leon: { name: '수호의 방패', d: '4초 동안 어떤 피해도 받지 않는다', cd: 26, g: 'shield', col: '#d8d4e6', use() { G.invT = 4; } },
  mira: { name: '관통 사격', d: '다음 샷이 몬스터를 뚫고 지나가며 피해 2배', cd: 20, g: 'up', col: '#8ee06a', use() { G.pierceNext = true; } },
  volt: { name: '번개 폭풍', d: '화면 안의 모든 몬스터에게 공격력의 150% 번개', cd: 28, g: 'bolt', col: '#fff08a', use() { let n = 0; for (const m of LV.mons) if (!m.dead && Math.abs(m.x - cam.x) < VW / 2 && Math.abs(m.y - cam.y) < VH / 2) { hitMonster(m, atk() * 1.5, false); burst(m.x, m.y, ['#fff08a', '#ffffff'], 16, 220, { life: .35 }); n++; } G.flash = .5; G.shake = .3; noise(.4, .12, 5000, 300, 'highpass'); if (!n) floatText(ball.x, ball.y - 30, '맞을 몬스터가 없다', '#8d87a3'); } },
  hanna: { name: '금화 뿌리기', d: '골드 15를 써서 주변 몬스터를 4초 동안 기절시킨다 (보스는 1.5초)', cd: 22, g: 'coin', col: '#ffd24a', ok: () => G.gold >= 15, use() { G.gold -= 15; for (const m of LV.mons) if (!m.dead && Math.hypot(m.x - ball.x, m.y - ball.y) < 220) { if (m.boss) { if (m.awake && m.st !== 'stun') { m.st = 'stun'; m.stT = 1.5; m.jz = 0; } } else m.stun = 4; } burst(ball.x, ball.y, ['#ffd24a', '#fff3b0'], 50, 320, { life: .8, size: 3, up: 60, g: 300 }); chord([1047, 1319, 1568], .04, .1); } },
  grim: { name: '광란', d: '6초 동안 공격력 +50%, 샷 재사용 시간 절반', cd: 26, g: 'fist', col: '#e0564e', use() { G.frenzyT = 6; } },
};
const SKILL = () => SKILLS[G.hero];
function useSkill() {
  const s = SKILL(); if (!s || G.skCd > 0 || G.state !== 'play' || G.paused || G.cine || G.eaten || (s.ok && !s.ok())) return;
  G.skCd = s.cd; s.use(); G.skFx = .6; banner(s.name); snd(330, .3, 'sawtooth', .07, 300); chord([392, 523, 784], .05, .15); renderHUD();
}
function renderSkill() {
  const el = $('skill'), s = SKILL(); if (!el) return;
  if (!s) { if (el.style.display !== 'none') el.style.display = 'none'; return; }
  const key = G.hero + (G.skCd > 0 ? 'c' : 'r') + (s.ok && !s.ok() ? 'x' : '');
  if (el.dataset.k !== key) { el.dataset.k = key; el.style.display = ''; el.className = 'slot skill' + (G.skCd > 0 || (s.ok && !s.ok()) ? ' cool' : ' ready'); el.innerHTML = `<i id="skill-cd"></i><img src="${gicon(s.g, s.col)}" alt=""><span>${s.name}</span>`; el.dataset.tip = `<b>${HERO().name}의 기술 · ${s.name}</b>${s.d}<br><i>재사용 ${s.cd}초</i>`; }
  const cd = $('skill-cd'); if (cd) cd.style.height = (G.skCd > 0 ? Math.ceil(G.skCd / s.cd * 100) : 0) + '%';
}

// ───────── 녹스와의 대결: 같은 홀에 먼저 넣는 쪽이 이긴다 ─────────
function duelInit(lv) {
  let p = null; for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0], [1, 1]]) { const x = lv.start.x + dx * 22, y = lv.start.y + dy * 22; if (tileAt(lv, x, y) === '.' || tileAt(lv, x, y) === 'i') { p = [x, y]; break; } }
  lv.duel = { x: p ? p[0] : lv.start.x, y: p ? p[1] : lv.start.y, z: 0, vx: 0, vy: 0, vz: 0, moving: false, cd: 4.5, strokes: 0, done: false, lowT: 0 };
}
function duelLos(lv, x0, y0, x1, y1) { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 8); for (let i = 1; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; for (const [ox, oy] of [[0, 0], [5, 0], [-5, 0], [0, 5], [0, -5]]) if ('#oXcLg~'.includes(tileAt(lv, x + ox, y + oy))) return false; } return true; }
function duelAim(lv, b) {                        // 홀컵까지의 길을 찾아, 한 번에 보이는 가장 먼 곳을 겨눈다
  const sx = Math.floor(b.x / T), sy = Math.floor(b.y / T), hx = Math.floor(lv.hole.x / T), hy = Math.floor(lv.hole.y / T), prev = new Map([[sx + ',' + sy, null]]), q = [[sx, sy]];
  while (q.length) { const [x, y] = q.shift(); if (x === hx && y === hy) break; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy, k = nx + ',' + ny; if (prev.has(k) || !lv.g[ny] || '#oXcLg'.includes(lv.g[ny][nx] || '#')) continue; prev.set(k, [x, y]); q.push([nx, ny]); } }
  const path = []; let cur = [hx, hy]; while (cur && prev.has(cur[0] + ',' + cur[1])) { path.unshift(cur); cur = prev.get(cur[0] + ',' + cur[1]); }
  let tgt = [lv.hole.x, lv.hole.y];
  if (!duelLos(lv, b.x, b.y, tgt[0], tgt[1])) { tgt = null; for (let i = path.length - 1; i > 0; i--) { const p = [path[i][0] * T + 16, path[i][1] * T + 16]; if (duelLos(lv, b.x, b.y, p[0], p[1])) { tgt = p; break; } } if (!tgt) tgt = path[1] ? [path[1][0] * T + 16, path[1][1] * T + 16] : [lv.hole.x, lv.hole.y]; }
  const dx = tgt[0] - b.x, dy = tgt[1] - b.y, d = Math.hypot(dx, dy) || 1, final = tgt[0] === lv.hole.x && tgt[1] === lv.hole.y;
  const a = Math.atan2(dy, dx) + (rnd() - .5) * (final ? .2 : .1), v = clamp((60 + d * 1.75) * (.82 + rnd() * .36) * (final ? .92 : 1), 110, 520);   // 녹스도 빗맞는다
  return { vx: Math.cos(a) * v, vy: Math.sin(a) * v };
}
function duelTick(dt) {
  const D = LV.duel; if (!D || D.done) return;
  if (D.moving) {
    stepBall(D, LV, dt, { wx: 0, wy: 0, grav: GRAV, rest: .8, fr: 1, landKeep: .6, side: 0, sim: true });
    const sp = Math.hypot(D.vx, D.vy), hd = Math.hypot(LV.hole.x - D.x, LV.hole.y - D.y);
    if (hd < capR() && sp < 260) { duelEnd(false); return; }
    if (tileAt(LV, D.x, D.y) === 'o') { D.x = D.rx; D.y = D.ry; D.vx = D.vy = 0; D.moving = false; D.cd = 1.6; return; }
    D.lowT = sp < 10 ? D.lowT + dt : 0; if (sp === 0 || D.lowT > .4) { D.vx = D.vy = 0; D.moving = false; D.cd = 3.2 + rnd() * 1.2; }
  } else { D.cd -= dt; if (D.cd <= 0 && G.grace <= 0) { const s = duelAim(LV, D); D.rx = D.x; D.ry = D.y; D.vx = s.vx; D.vy = s.vy; D.moving = true; D.lowT = 0; D.strokes++; snd(140, .07, 'square', .05, -70); burst(D.x, D.y, ['#c08aff', '#5a3a90'], 8, 90, { life: .3 }); } }
}
function duelEnd(win) {
  const D = LV.duel; if (!D || D.done) return; D.done = true;
  if (win) return;
  G.state = 'map'; G.aim = null; G.queue = null; banner('패배', '녹스가 먼저 넣었다'); G.hp = Math.max(1, G.hp - 20); renderHUD(); snd(160, .6, 'sawtooth', .06, -100);
  burst(LV.hole.x, LV.hole.y, ['#c08aff', '#5a3a90', '#ffffff'], 60, 300, { up: 160, g: 400, life: 1 });
  setTimeout(() => { if (G.state === 'map') story([['nox', '이 정도인가. 홀컵은 느린 자를 기다려 주지 않는다.'], ['po', '분하다… 체력 20을 잃었어. 다음엔 꼭 이기자!']], showMap); }, 1700);
}
const byId = (list, id) => list.find(o => o.id === id);
