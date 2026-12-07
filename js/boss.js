'use strict';
// 로그퍼트 — 보스 3종과 배경 애니메이션
// ───────── 물리 ─────────
function greenD(lv, x, y) { const h = lv.hole, m = lv.holeMove; return Math.hypot(x - h.x, y - (m ? clamp(y, m.min, m.max) : h.y)); }   // 홀컵(움직이면 그 길)까지 거리
// ───────── 보스 ─────────
// 보스 셋은 생김새도 패턴도 다르다. 패턴 번호:
// 0 돌진(벽에 박으면 기절) 1 부채꼴 탄 2 뛰어올라 내려찍기 3 회전 광선 4 부하 소환 5 낙하 폭발 6 나선 탄막
// 7 순간이동 뒤 방사 탄 8 빨아들인 뒤 물기 9 세 번 연속 뛰기 10 퍼지는 충격 고리(뜬 공은 피한다) 11 칼날 회전
const BOSSES = [
  { kind: 'slime', name: '젤리 군주', sub: '끈적이는 늪의 왕', hp: 260, r: 24, pats: [2, 4, 1, 9], col: ['#c8f5a0', '#52b83c', '#1f5a1c'], eye: '#0b1408' },
  { kind: 'lich', name: '잿빛 마도사', sub: '불꽃을 부리는 망령', hp: 380, r: 18, pats: [6, 5, 7, 3], col: ['#d8c8ff', '#6a44a8', '#24143c'], eye: '#7af0ff' },
  { kind: 'knight', name: '던전의 왕', sub: '심연의 강철 군주', hp: 520, r: 22, pats: [0, 8, 10, 11], col: ['#e0b0ff', '#7a3ac0', '#2a0c50'], eye: '#ff3a5a' },
];
const PAT_TELE = [.85, .7, 1.05, .9, .8, .6, .7, .7, .9, .6, .9, .7];
let DIRECT = false;                              // 공으로 직접 때리는 중인가 (보스는 직접 타격만 제대로 통한다)
const bossOn = () => !!(LV.bossMon && !LV.bossMon.dead);
function knock(m, nx, ny, pow) {                 // 몬스터 넉백
  if (m.dead) return;
  if (m.type === 'statue') pow *= .1; else if (m.boss) pow *= m.st === 'stun' ? .5 : .12;
  m.kvx += nx * pow; m.kvy += ny * pow;
}
function pushBall(nx, ny, pow) { ball.vx += nx * pow; ball.vy += ny * pow; if (!ball.moving) { ball.moving = true; ball.lowT = 0; } }
// 보스 등장 연출: 시간이 멈추고 카메라가 보스에게 다가가 기울어진다
function startCine(m) {
  const B = BOSSES[m.tier], st = $('stage');
  G.cine = { t: 0, m, dur: 2.6, roar: false }; G.aim = null; G.queue = null;
  $('cine-name').textContent = B.name; $('cine-sub').textContent = B.sub;
  st.classList.remove('cine'); void st.offsetWidth; st.classList.add('cine');
  snd(55, 1.2, 'sawtooth', .1, 10); noise(1, .08, 200, 60); chord([98, 147, 196], .25, .5);
}
function cineTick(dt) {
  const c = G.cine; c.t += dt;
  if (c.t > .7 && !c.roar) { c.roar = true; G.shake = .6; G.flash = .35; c.m.hurtT = 0; snd(70, .7, 'sawtooth', .12, -25); noise(.7, .14, 500, 70); burst(c.m.x, c.m.y, ['#ffffff', BOSSES[c.m.tier].col[0]], 40, 300, { life: .6, size: 4 }); }
  if (c.t >= c.dur) { G.cine = null; $('stage').classList.remove('cine'); }
}
function bossAI(m, ts, active) {
  const B = BOSSES[m.tier], A = m.arena, lvl = m.lvl, rage = m.hp < m.max * .5, sp = 1 + lvl * .12 + (rage ? .25 : 0), D = n => n + lvl * 3;
  const inA = ball.x > A.x0 - 8 && ball.x < A.x1 + 8 && ball.y > A.y0 - 8 && ball.y < A.y1 + 8;
  if (m.bcd > 0) m.bcd -= ts; if (m.slamFx > 0) m.slamFx -= ts;
  if (!m.awake) { if (active && inA && G.grace <= 0) { m.awake = true; m.st = 'idle'; m.stT = 1.2; startCine(m); } return; }
  m.stT -= ts;
  const dx = ball.x - m.x, dy = ball.y - m.y, d = Math.hypot(dx, dy) || 1, low = ball.z < 16;
  const free = (x, y) => x > A.x0 + m.r && x < A.x1 - m.r && y > A.y0 + m.r && y < A.y1 - m.r && !monBlocked(x, y, true);
  const move = (tx, ty, v) => { const ex = tx - m.x, ey = ty - m.y, l = Math.hypot(ex, ey); if (l < 3) return; const nx = m.x + ex / l * v * ts, ny = m.y + ey / l * v * ts; if (free(nx, m.y)) m.x = nx; if (free(m.x, ny)) m.y = ny; m.dir = ex > 0 ? 1 : -1; };
  const shoot = (a, v) => LV.shots.push({ x: m.x + Math.cos(a) * m.r, y: m.y + Math.sin(a) * m.r, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 3.5, dmg: D(9) });
  const inX = x => clamp(x, A.x0 + m.r + 4, A.x1 - m.r - 4), inY = y => clamp(y, A.y0 + m.r + 4, A.y1 - m.r - 4);
  const rest = t => { m.st = 'rest'; m.stT = t; };
  const hitBall = (n, pow, nx, ny) => { hurt(D(n), 'mon'); if (G.state === 'play') pushBall(nx, ny, pow); };
  if (m.st === 'idle') {
    if (active && inA) move(ball.x, ball.y, (B.kind === 'lich' ? 14 : 24) * sp); else move(m.hx, m.hy, 34);
    if (m.stT <= 0 && active && inA) {
      let k; do k = B.pats[Math.floor(rnd() * B.pats.length)]; while (k === m.last);
      m.last = m.pat = k; m.st = 'tele'; m.stT = PAT_TELE[k] / (rage ? 1.25 : 1); m.ta = Math.atan2(dy, dx); m.tx = inX(ball.x); m.ty = inY(ball.y); m.dir = dx > 0 ? 1 : -1;
      if (k === 5) m.spots = Array.from({ length: rage ? 6 : 4 }, (_, i) => ({ x: clamp(ball.x + (i ? (rnd() - .5) * 190 : 0), A.x0 + 20, A.x1 - 20), y: clamp(ball.y + (i ? (rnd() - .5) * 190 : 0), A.y0 + 20, A.y1 - 20), t: .25 + i * .2, done: false }));
      if (k === 7) { const a = rnd() * 6.283; m.tx = inX(ball.x + Math.cos(a) * 70); m.ty = inY(ball.y + Math.sin(a) * 70); }
      snd(k === 2 || k === 9 ? 180 : 420, .18, 'square', .05, k === 2 || k === 9 ? 300 : -160);
    }
  } else if (m.st === 'tele') {
    if ((m.pat === 0 || m.pat === 1 || m.pat === 3 || m.pat === 6) && m.stT > .25) m.ta = Math.atan2(dy, dx);
    if ((m.pat === 2 || m.pat === 9) && m.stT > .4) { m.tx = inX(ball.x); m.ty = inY(ball.y); }
    if (m.stT <= 0) {
      const k = m.pat; m.st = 'act';
      if (k === 0) { m.stT = 1.2; m.hitc = false; snd(120, .3, 'sawtooth', .08, 200); }
      else if (k === 1) { const n = rage ? 7 : 5; for (let i = 0; i < n; i++) shoot(m.ta + (i - (n - 1) / 2) * .26, 170 + lvl * 14); m.vol = rage ? 1 : 0; m.stT = .45; snd(200, .25, 'sawtooth', .07, 200); }
      else if (k === 2 || k === 9) { m.stT = k === 9 ? .38 : .5; m.jd = m.stT; m.rep = k === 9 ? (rage ? 4 : 3) : 1; m.jx = m.x; m.jy = m.y; snd(300, .3, 'sine', .08, 400); }
      else if (k === 3) { m.stT = 2.5 + (rage ? .7 : 0); m.ba = m.ta + (rnd() < .5 ? .7 : -.7); m.bdir = Math.sin(m.ta - m.ba) > 0 ? 1 : -1; }
      else if (k === 4) {                          // 부하 소환
        const n = Math.min(rage ? 3 : 2, 5 - LV.mons.filter(q => !q.dead && !q.boss && q.sum).length);
        for (let i = 0; i < n; i++) { const a = rnd() * 6.283, x = inX(m.x + Math.cos(a) * 50), y = inY(m.y + Math.sin(a) * 50); LV.mons.push(mkMon(B.kind === 'slime' ? 'mini' : 'bat', x, y, LV.idx, { inv: .3, sum: true })); burst(x, y, [B.col[0], '#ffffff'], 16, 160, { life: .4 }); }
        snd(500, .2, 'triangle', .06, -200); m.stT = .5;
      }
      else if (k === 5) m.stT = 2.2;
      else if (k === 6) { m.stT = 2.2 + (rage ? .6 : 0); m.ba = m.ta; m.sc = 0; }
      else if (k === 7) { burst(m.x, m.y, [B.col[0], '#ffffff'], 26, 220, { life: .4 }); m.x = m.tx; m.y = m.ty; burst(m.x, m.y, [B.col[0], '#ffffff'], 26, 220, { life: .4 }); snd(300, .2, 'sine', .08, 600); m.stT = .5; }
      else if (k === 8) { m.stT = 1.8; snd(90, 1.6, 'sawtooth', .05, 120); }
      else if (k === 10) { m.stT = 2.1; m.rings = Array.from({ length: rage ? 3 : 2 }, (_, i) => ({ r: -i * 95, hit: false })); m.slamFx = .45; G.shake = Math.max(G.shake, .4); noise(.5, .14, 600, 60); snd(60, .4, 'sine', .14, -20); }
      else { m.stT = 3 + (rage ? .6 : 0); m.ba = 0; snd(700, .3, 'sawtooth', .04, 300); }
    }
  } else if (m.st === 'act') {
    const k = m.pat;
    if (k === 0) {                                 // 돌진
      const v = 400 * sp, nx = m.x + Math.cos(m.ta) * v * ts, ny = m.y + Math.sin(m.ta) * v * ts;
      if (!free(nx, ny)) {                         // 벽에 박으면 기절 — 때릴 기회
        m.st = 'stun'; m.stT = 1.7; G.shake = Math.max(G.shake, .4); noise(.4, .12, 500, 70); snd(90, .3, 'square', .08, -40);
        burst(m.x + Math.cos(m.ta) * m.r, m.y + Math.sin(m.ta) * m.r, ['#8d87a3', '#c9c3da', '#ffe08a'], 30, 240, { life: .6, size: 4 });
        floatText(m.x, m.y - 44, '기절!', '#ffe08a'); return;
      }
      m.x = nx; m.y = ny; if (rnd() < .5) parts.push({ x: m.x, y: m.y + 14, vx: 0, vy: 0, g: 0, life: .3, max: .3, color: '#8d87a3', size: 4, drag: 1 });
      if (!m.hitc && active && low && d < m.r + R + 3) { m.hitc = true; hitBall(16, 340, Math.cos(m.ta), Math.sin(m.ta)); }
      if (m.stT <= 0) rest(.6);
    } else if (k === 1) {                          // 부채꼴 탄
      if (m.stT <= 0) { if (m.vol) { m.vol = 0; m.stT = .3; const a = Math.atan2(dy, dx); for (let i = 0; i < 6; i++) shoot(a + (i - 2.5) * .26, 190 + lvl * 14); snd(240, .25, 'sawtooth', .07, 200); } else rest(.7); }
    } else if (k === 2 || k === 9) {               // 뛰어올라 내려찍기 (9: 연속으로)
      const u = clamp(1 - m.stT / m.jd, 0, 1), rad = k === 9 ? 54 : 70; m.x = m.jx + (m.tx - m.jx) * u; m.y = m.jy + (m.ty - m.jy) * u; m.jz = Math.sin(u * 3.1416) * (k === 9 ? 46 : 70);
      if (m.stT <= 0) {
        m.jz = 0; m.slamFx = .45; m.slamR = rad; G.shake = Math.max(G.shake, k === 9 ? .25 : .45); noise(.4, .12, 600, 60); snd(60, .3, 'sine', .14, -20);
        burst(m.x, m.y + 10, B.kind === 'slime' ? ['#b4f08a', '#52b83c', '#ffffff'] : ['#8d87a3', '#c9c3da', '#5c586c'], 34, 260, { life: .6, size: 4 });
        const dd = Math.hypot(ball.x - m.x, ball.y - m.y) || 1;
        if (active && ball.z < 18 && dd < rad) hitBall(k === 9 ? 12 : 18, 320, (ball.x - m.x) / dd, (ball.y - m.y) / dd);
        if (rage && k === 2) for (let i = 0; i < 8; i++) shoot(i * .785 + .39, 150);
        if (--m.rep > 0) { m.jx = m.x; m.jy = m.y; m.tx = inX(ball.x); m.ty = inY(ball.y); m.stT = m.jd + .22; m.wait = .22; }
        else rest(k === 9 ? .9 : 1.1);
      } else if (m.wait > 0 && m.stT > m.jd) { m.jz = 0; m.x = m.jx; m.y = m.jy; m.tx = inX(ball.x); m.ty = inY(ball.y); }
    } else if (k === 3 || k === 11) {              // 회전 광선 / 칼날 회전
      if (k === 3) {
        m.ba += m.bdir * (1.05 + .12 * lvl) * (rage ? 1.25 : 1) * ts;
        for (let i = 0; i < (rage ? 2 : 1); i++) { const a = m.ba + i * 3.1416, al = dx * Math.cos(a) + dy * Math.sin(a), pp = Math.abs(-dx * Math.sin(a) + dy * Math.cos(a)); if (active && al > 0 && al < 330 && pp < 10 && low && !(m.bcd > 0)) { m.bcd = .55; hitBall(9, 160, dx / d, dy / d); } }
        if (rnd() < .2) noise(.08, .03, 5000, 3000, 'highpass');
      } else {
        m.ba += 4.2 * ts; move(ball.x, ball.y, 62 * sp);
        for (let i = 0, n = rage ? 4 : 3; i < n; i++) { const a = m.ba + i * 6.2832 / n, bx = m.x + Math.cos(a) * 48, by = m.y + Math.sin(a) * 48; if (active && low && !(m.bcd > 0) && Math.hypot(ball.x - bx, ball.y - by) < 14) { m.bcd = .5; hitBall(10, 240, dx / d, dy / d); } }
      }
      if (m.stT <= 0) rest(.8);
    } else if (k === 4) { if (m.stT <= 0) rest(.8); }
    else if (k === 5) {                            // 낙하 폭발: 표시된 자리가 차례로 터진다
      for (const s of m.spots) { if (s.done) continue; s.t -= ts; if (s.t <= 0) { s.done = true; burst(s.x, s.y, ['#ffb030', '#ff5a1a', '#fff0a0'], 30, 240, { life: .5, size: 4 }); G.shake = Math.max(G.shake, .2); noise(.25, .1, 900, 100); const dd = Math.hypot(ball.x - s.x, ball.y - s.y) || 1; if (active && ball.z < 18 && dd < 42) hitBall(14, 260, (ball.x - s.x) / dd, (ball.y - s.y) / dd); } }
      if (m.spots.every(s => s.done) || m.stT <= 0) rest(.7);
    } else if (k === 6) {                          // 나선 탄막
      m.sc -= ts; if (m.sc <= 0) { m.sc = .1; m.ba += .52; shoot(m.ba, 135 + lvl * 10); if (rage) shoot(m.ba + 3.1416, 135 + lvl * 10); snd(520, .03, 'square', .02); }
      if (m.stT <= 0) rest(.8);
    } else if (k === 7) {                          // 순간이동 뒤 사방으로 탄
      if (m.stT <= 0) { const n = rage ? 14 : 10; for (let i = 0; i < n; i++) shoot(i * 6.2832 / n + .2, 165); snd(200, .25, 'sawtooth', .07, 200); rest(.8); }
    } else if (k === 8) {                          // 빨아들인 뒤 물기: 반대로 쳐서 벗어나야 한다
      if (active && inA) pushBall(-dx / d, -dy / d, (260 + lvl * 30) * ts);
      if (rnd() < .5) { const a = rnd() * 6.283, r0 = 90 + rnd() * 60; parts.push({ x: m.x + Math.cos(a) * r0, y: m.y + Math.sin(a) * r0, vx: -Math.cos(a) * 240, vy: -Math.sin(a) * 240, g: 0, life: .35, max: .35, color: B.col[0], size: 3, drag: 1 }); }
      if (m.stT <= 0) { m.slamFx = .45; m.slamR = m.r + 46; G.shake = Math.max(G.shake, .35); noise(.3, .12, 700, 90); snd(140, .2, 'square', .1, -80); if (active && low && d < m.r + 46) hitBall(20, 400, dx / d, dy / d); rest(.9); }
    } else if (k === 10) {                         // 퍼지는 충격 고리: 공을 띄우면 넘어간다
      for (const q of m.rings) { q.r += 185 * ts; if (q.r > 0 && !q.hit && active && ball.z < 10 && Math.abs(d - q.r) < 9) { q.hit = true; hitBall(12, 220, dx / d, dy / d); } }
      if (m.stT <= 0) rest(.7);
    }
  } else if (m.st === 'stun') { if (m.stT <= 0) { m.st = 'idle'; m.stT = .5; } }
  else if (m.stT <= 0) { m.st = 'idle'; m.stT = Math.max(.5, 1.15 - lvl * .12) / (rage ? 1.3 : 1); }
  if (m.wait > 0) m.wait -= ts;
}
function bossDown(m) {                           // 격파: 느려진 시간 속에서 연쇄 폭발, 그 뒤 열쇠가 떨어진다
  metaAdd('boss');
  G.slow = 1.7; G.flash = 1; G.shake = .9; G.bossFx = { x: m.x, y: m.y, t: 0, key: false, col: BOSSES[m.tier].col };
  LV.shots = []; for (const q of LV.mons) if (q !== m && !q.dead) { q.dead = true; burst(q.x, q.y, ['#fff', '#c9c3da'], 14, 160); }
  banner('격파!', BOSSES[m.tier].name); chord([196, 262, 330, 392, 523, 659, 784, 1047], .07, .3); noise(1.2, .16, 900, 40); snd(55, 1.2, 'sawtooth', .12, -20);
  burst(m.x, m.y, ['#ffffff', '#ffd24a', BOSSES[m.tier].col[0]], 120, 460, { life: 1.4, size: 5, drag: .96 });
}
function bossFxTick(dt) {
  const f = G.bossFx; if (!f) return; f.t += dt;
  if (f.t < 1.7 && rnd() < dt * 22) {
    const x = f.x + (rnd() - .5) * 70, y = f.y + (rnd() - .5) * 60;
    burst(x, y, pick([['#ffb030', '#ff5a1a', '#fff0a0'], ['#ffffff', f.col[0]], ['#ff5aa8', '#5ad1ff', '#ffd24a']]), 22, 300, { life: .7, size: 5, drag: .94 });
    G.shake = Math.max(G.shake, .3); noise(.2, .1, 800, 100); snd(100 + rnd() * 80, .15, 'square', .06, -60);
  }
  if (f.t >= 1.7 && !f.key) {
    f.key = true; G.flash = .9; G.shake = .7;
    burst(f.x, f.y, ['#ffd24a', '#fff3b0', '#ffae2a', '#ffffff'], 200, 520, { up: 200, g: 500, life: 1.6, size: 5, drag: .97 });
    burst(f.x, f.y, ['#ffffff'], 60, 800, { life: .4, size: 3, drag: .88 });
    LV.loot.push({ x: f.x, y: f.y, kind: 'key', ph: 0 });
    toast('열쇠가 떨어졌다!', '주우면 홀컵의 봉인이 풀린다', 3000); chord([523, 659, 784, 1047, 1319, 1568], .07, .25); noise(.8, .14, 500, 40);
  }
  if (f.t > 3.2) G.bossFx = null;
}
const BOSS_IMG = new Image(); BOSS_IMG.src = ART.bosses;
let _bossMask = null;
function bossMask() {                             // 보스 그림의 흰 실루엣 (피격·예고 표시용)
  if (_bossMask) return _bossMask; const cv = document.createElement('canvas'); cv.width = 192; cv.height = 64; const x = cv.getContext('2d');
  x.drawImage(BOSS_IMG, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#fff'; x.fillRect(0, 0, 192, 64); return _bossMask = cv;
}
function drawBoss(c, m, x, y, t) {
  const B = BOSSES[m.tier], w = m.hurtT > 0 ? '#fff' : null, stun = m.st === 'stun', jz = m.jz || 0, sk = 1 - jz / 170, tele = m.st === 'tele' && Math.floor(t * 12) % 2;
  const roar = G.cine && G.cine.m === m && G.cine.t > .7 && G.cine.t < 1.5 ? Math.round(Math.sin(t * 50) * 2) : 0;
  x += roar; let by = Math.round(y - jz), top;
  if (BOSS_IMG.complete && BOSS_IMG.naturalWidth) {   // 도트 그림(64x64): 발밑을 그림자에 맞추고, 맞으면 흰 실루엣, 예고 중엔 깜빡인다
    const k = B.kind === 'slime' ? 0 : B.kind === 'lich' ? 1 : 2, sq = k === 0 ? (jz > 4 ? .86 : 1 + .06 * Math.sin(t * 5)) : 1;
    if (k === 1) by += Math.round(Math.sin(t * 2.4) * 3) - 6;
    pdisc(c, x, y + 16, (k === 1 ? 16 : 26) * sk, 7 * sk, 'rgba(0,0,0,.5)');
    const dw = Math.round(64 * sq), dh = Math.round(64 / sq), dx = Math.round(x - dw / 2), dy = by + 20 - dh, sm = c.imageSmoothingEnabled; c.imageSmoothingEnabled = false;
    c.drawImage(w ? bossMask() : BOSS_IMG, k * 64, 0, 64, 64, dx, dy, dw, dh);
    if (!w && (tele || stun)) { c.globalAlpha = stun ? .3 : .45; c.drawImage(bossMask(), k * 64, 0, 64, 64, dx, dy, dw, dh); c.globalAlpha = 1; }
    c.imageSmoothingEnabled = sm; top = dy + 6;
  } else
  if (B.kind === 'slime') {                        // 젤리 군주: 출렁이는 큰 슬라임, 왕관
    const s = jz > 4 ? .82 : 1 + .1 * Math.sin(t * 5), rx = 27 * s, ry = 20 / s; top = by - ry - 2;
    pdisc(c, x, y + 14, 27 * sk, 7 * sk, 'rgba(0,0,0,.5)');
    pdisc(c, x, by + 2, rx + 2, ry + 2, w || '#0b0a12'); pdisc(c, x, by + 2, rx, ry, w || B.col[2]); pdisc(c, x - 1, by, rx - 3, ry - 3, w || B.col[1]); pdisc(c, x - 10, by - 8, 8, 5, w || B.col[0]);
    c.fillStyle = w || B.col[1]; for (const i of [-18, -4, 12]) c.fillRect(x + i, by + ry - 2, 4, 4 + Math.round(2 + 2 * Math.sin(t * 3 + i)));
    c.fillStyle = '#f4fff0'; c.fillRect(x - 13, by - 6, 9, 11); c.fillRect(x + 4, by - 6, 9, 11);
    c.fillStyle = stun ? '#8d87a3' : tele ? '#ff3a3a' : B.eye; c.fillRect(x - 10 + m.dir * 2, by - 2, 4, 6); c.fillRect(x + 7 + m.dir * 2, by - 2, 4, 6);
    c.fillStyle = '#0b1408'; c.fillRect(x - 6, by + 8, 12, 3);
    c.fillStyle = w || '#f0c552'; c.fillRect(x - 10, top - 2, 20, 5); for (const i of [-10, -2, 6]) c.fillRect(x + i, top - 7, 4, 5); c.fillStyle = '#e0564e'; c.fillRect(x - 1, top - 1, 2, 2);
  } else if (B.kind === 'lich') {                  // 잿빛 마도사: 떠 있는 해골 마법사, 지팡이
    by += Math.round(Math.sin(t * 2.4) * 3) - 8; top = by - 22;
    pdisc(c, x, y + 14, 14 * sk, 5 * sk, 'rgba(0,0,0,.45)');
    for (let i = 0; i < 9; i++) { const ww = 8 + i * 2; c.fillStyle = w || (i % 3 === 2 ? B.col[2] : B.col[1]); c.fillRect(x - ww, by - 4 + i * 3, ww * 2, 3); }   // 로브
    c.fillStyle = w || B.col[2]; for (let i = -16; i < 16; i += 8) c.fillRect(x + i + Math.round(Math.sin(t * 4 + i) * 1), by + 23, 5, 4);
    pdisc(c, x, by - 10, 13, 13, w || '#0b0a12'); pdisc(c, x, by - 10, 11, 11, w || B.col[2]);   // 두건
    pdisc(c, x, by - 8, 8, 8, w || '#e8e0c8'); c.fillStyle = '#0b0a12'; c.fillRect(x - 6, by - 11, 4, 5); c.fillRect(x + 2, by - 11, 4, 5); c.fillRect(x - 3, by - 3, 6, 2);
    c.fillStyle = stun ? '#8d87a3' : tele ? '#ffffff' : B.eye; c.fillRect(x - 5, by - 10, 2, 3); c.fillRect(x + 3, by - 10, 2, 3);
    const sx = x + m.dir * 18; c.fillStyle = w || '#8a6238'; c.fillRect(sx - 1, by - 22, 2, 44);          // 지팡이
    pdisc(c, sx, by - 26, 5, 5, w || '#0b0a12'); pdisc(c, sx, by - 26, 4, 4, tele ? '#ffffff' : B.eye);
  } else {                                         // 던전의 왕: 뿔 달린 강철 갑옷, 큰 검
    const br = 1 + .04 * Math.sin(t * 4); top = by - 28;
    pdisc(c, x, y + 16, 24 * sk, 7 * sk, 'rgba(0,0,0,.5)');
    c.fillStyle = w || '#e8e0c8'; for (const s of [-1, 1]) { c.fillRect(x + s * 14 - 2, by - 26, 4, 10); c.fillRect(x + s * 18 - 2, by - 32, 4, 8); }
    pdisc(c, x, by, 24, 22 * br, w || '#0b0a12'); pdisc(c, x, by, 22, 20 * br, w || B.col[2]); pdisc(c, x - 2, by - 2, 18, 16 * br, w || B.col[1]); pdisc(c, x - 8, by - 9, 7, 5, w || B.col[0]);
    c.fillStyle = w || '#f0c552'; c.fillRect(x - 8, by - 24, 16, 4); for (const i of [-8, -2, 4]) c.fillRect(x + i, by - 28, 4, 4);
    c.fillStyle = '#0b0a12'; c.fillRect(x - 12, by - 6, 8, 6); c.fillRect(x + 4, by - 6, 8, 6);
    c.fillStyle = stun ? '#8d87a3' : tele ? '#ffffff' : B.eye; c.fillRect(x - 10 + m.dir, by - 4, 4, 4); c.fillRect(x + 6 + m.dir, by - 4, 4, 4);
    c.fillStyle = '#0b0a12'; c.fillRect(x - 8, by + 6, 16, 4); c.fillStyle = '#f4f1e8'; for (let i = -6; i < 8; i += 4) c.fillRect(x + i, by + 6, 2, 2);
    const sx = x + m.dir * 28; c.fillStyle = '#0b0a12'; c.fillRect(sx - 3, by - 30, 6, 36); c.fillStyle = w || '#d8d4e6'; c.fillRect(sx - 2, by - 29, 4, 28); c.fillStyle = w || '#f0c552'; c.fillRect(sx - 6, by - 1, 12, 3); c.fillRect(sx - 1, by + 2, 2, 5);
  }
  if (stun) for (let i = 0; i < 3; i++) { const a = t * 6 + i * 2.09; c.fillStyle = '#ffe08a'; c.fillRect(Math.round(x + Math.cos(a) * 16) - 2, Math.round(top - 6 + Math.sin(a) * 4) - 2, 4, 4); }
}
// 보스의 공격 예고와 광선 (빛으로 덧그림)
function drawBossFx(c, m, t) {
  if (!m.awake || m.dead) return;
  const bl = Math.floor(t * 10) % 2 ? .34 : .2, tele = m.st === 'tele', act = m.st === 'act', k = m.pat, rage = m.hp < m.max * .5, col = BOSSES[m.tier].col;
  const ring = (x, y, r, fill) => { if (fill) { c.fillStyle = fill; c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fill(); } c.strokeStyle = 'rgba(255,170,150,.9)'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.stroke(); };
  if (rage) glow(c, m.x, m.y, 60 + Math.sin(t * 8) * 6, '255,60,40', .3);
  if (tele && k === 0) { c.save(); c.translate(m.x, m.y); c.rotate(m.ta); c.fillStyle = `rgba(255,50,40,${bl})`; c.fillRect(0, -m.r, 320, m.r * 2); c.fillStyle = 'rgba(255,160,140,.7)'; c.fillRect(0, -m.r, 320, 2); c.fillRect(0, m.r - 2, 320, 2); c.restore(); }
  if (tele && k === 1) { c.strokeStyle = `rgba(255,150,60,${bl + .2})`; c.lineWidth = 2; c.beginPath(); for (let i = -2; i <= 2; i++) { c.moveTo(m.x, m.y); c.lineTo(m.x + Math.cos(m.ta + i * .26) * 260, m.y + Math.sin(m.ta + i * .26) * 260); } c.stroke(); }
  if ((k === 2 || k === 9) && (tele || act)) ring(m.tx, m.ty, k === 9 ? 54 : 70, `rgba(255,50,40,${bl})`);
  if (k === 3 && (tele || act)) for (let i = 0; i < (rage ? 2 : 1); i++) {
    c.save(); c.translate(m.x, m.y); c.rotate(tele ? m.ta + i * 3.1416 : m.ba + i * 3.1416);
    if (tele) { c.fillStyle = `rgba(255,80,200,${bl + .2})`; c.fillRect(m.r, -1, 330, 2); }
    else { c.fillStyle = 'rgba(255,60,200,.45)'; c.fillRect(m.r - 4, -10, 334, 20); c.fillStyle = 'rgba(255,170,240,.9)'; c.fillRect(m.r - 4, -5, 334, 10); c.fillStyle = '#fff'; c.fillRect(m.r - 4, -2, 334, 4); }
    c.restore();
  }
  if (tele && k === 4) { ring(m.x, m.y, 50 + Math.sin(t * 20) * 4, null); glow(c, m.x, m.y, 60, '160,255,140', .4); }
  if (k === 5 && (tele || act) && m.spots) for (const s of m.spots) if (!s.done) { const u = tele ? 0 : clamp(1 - s.t / 1.3, 0, 1); ring(s.x, s.y, 42, `rgba(255,90,30,${bl})`); c.fillStyle = 'rgba(255,200,120,.55)'; c.beginPath(); c.arc(s.x, s.y, 42 * u, 0, 6.2832); c.fill(); }
  if (tele && k === 6) { c.strokeStyle = `rgba(255,150,60,${bl + .3})`; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < 40; i++) { const a = m.ta + i * .3, r = m.r + i * 5; c.lineTo(m.x + Math.cos(a) * r, m.y + Math.sin(a) * r); } c.stroke(); }
  if (k === 7 && (tele || act)) { ring(m.tx, m.ty, 26, `rgba(160,120,255,${bl + .1})`); if (tele) { c.strokeStyle = `rgba(190,150,255,${bl + .2})`; c.lineWidth = 2; c.setLineDash([4, 4]); c.beginPath(); c.moveTo(m.x, m.y); c.lineTo(m.tx, m.ty); c.stroke(); c.setLineDash([]); } }
  if (k === 8 && (tele || act)) { ring(m.x, m.y, m.r + 46, `rgba(255,50,40,${act ? bl + .1 : bl * .6})`); c.strokeStyle = 'rgba(255,200,220,.5)'; c.lineWidth = 2; for (let i = 0; i < 3; i++) { const u = 1 - ((t * 1.6 + i / 3) % 1); c.beginPath(); c.arc(m.x, m.y, m.r + 46 + u * 90, t * 3 + i, t * 3 + i + 2.2); c.stroke(); } }
  if (k === 10 && tele) ring(m.x, m.y, m.r + 10 + Math.sin(t * 20) * 3, `rgba(255,120,40,${bl})`);
  if (k === 10 && act && m.rings) for (const q of m.rings) if (q.r > 0 && q.r < 420) { c.strokeStyle = 'rgba(255,140,60,.5)'; c.lineWidth = 12; c.beginPath(); c.arc(m.x, m.y, q.r, 0, 6.2832); c.stroke(); c.strokeStyle = '#fff0c0'; c.lineWidth = 3; c.beginPath(); c.arc(m.x, m.y, q.r, 0, 6.2832); c.stroke(); }
  if (k === 11 && tele) ring(m.x, m.y, 48, `rgba(255,50,40,${bl * .6})`);
  if (k === 11 && act) for (let i = 0, n = rage ? 4 : 3; i < n; i++) { const a = m.ba + i * 6.2832 / n, bx = m.x + Math.cos(a) * 48, by = m.y + Math.sin(a) * 48; c.strokeStyle = 'rgba(220,230,255,.5)'; c.lineWidth = 5; c.beginPath(); c.arc(m.x, m.y, 48, a - .9, a); c.stroke(); c.save(); c.translate(bx, by); c.rotate(a + 1.57); c.fillStyle = '#ffffff'; c.fillRect(-3, -10, 6, 20); c.fillStyle = col[0]; c.fillRect(-1, -8, 2, 16); c.restore(); }
  if (m.slamFx > 0) { const u = 1 - m.slamFx / .45, r = m.slamR || 70; c.strokeStyle = `rgba(255,200,150,${1 - u})`; c.lineWidth = 6 * (1 - u) + 2; c.beginPath(); c.arc(m.x, m.y + 4, 16 + u * (r - 10), 0, 6.2832); c.stroke(); }
}
function renderBoss() {
  const el = $('boss'), m = LV.bossMon, on = !!(m && !m.dead && m.awake && !G.cine && G.state !== 'title');
  if (on !== el.classList.contains('on')) { el.classList.toggle('on', on); if (on) $('boss-name').textContent = BOSSES[m.tier].name; }
  if (on) { const w = Math.ceil(clamp(m.hp / m.max, 0, 1) * 100) + '%'; if ($('boss-fill').style.width !== w) $('boss-fill').style.width = w; el.classList.toggle('rage', m.hp < m.max * .5); }
}

// ───────── 배경 애니메이션: 용암 방울, 얼음 반짝임, 모래 흩날림, 그린의 풀, 물방울, 쇠사슬 ─────────
function drawAmbient(c, t) {
  const hw = VW / 2 / cam.z + T, hh = VH / 2 / cam.z + T;
  const x0 = Math.max(0, Math.floor((cam.x - hw) / T)), x1 = Math.min(LV.cols - 1, Math.floor((cam.x + hw) / T)), y0 = Math.max(0, Math.floor((cam.y - hh) / T)), y1 = Math.min(LV.rows - 1, Math.floor((cam.y + hh) / T));
  const wx = Math.cos(LV.wind.ang), wy = Math.sin(LV.wind.ang), ws = LV.wind.str, magma = LV.theme === 'magma';
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const ch = LV.g[y][x], px = x * T, py = y * T, h1 = hsh(x, y, 61), h2 = hsh(x, y, 62);
    if (ch === 'o') {
      if (magma) for (let k = 0; k < 2; k++) {       // 끓어오르는 용암 방울
        const v = t * (.35 + h1 * .3) + h2 + k * .5, n = Math.floor(v), u = v - n, bx = px + 3 + Math.floor(hsh(x + k * 7, y, 63 + n) * 22), by = py + 3 + Math.floor(hsh(x, y + k * 5, 64 + n) * 22);
        if (u < .75) { const s = 2 + Math.floor(u * 6); c.fillStyle = '#7e2010'; c.fillRect(bx - 1, by - 1, s + 2, s + 2); c.fillStyle = u < .5 ? '#ffb030' : '#fff0a0'; c.fillRect(bx, by, s, s); }
        else if (u < .9) { c.fillStyle = '#ffd24a'; for (const [i, j] of [[-2, -2], [7, -2], [-2, 7], [7, 7]]) c.fillRect(bx + i, by + j, 2, 2); }
      } else if (THM(LV).pit === 'water') { const u = (t * .6 + h2 * 3) % 1; c.fillStyle = `rgba(190,235,255,${.55 * Math.sin(u * 3.14)})`; c.fillRect(px + 3 + Math.floor(h1 * 20), py + 6 + Math.floor(h2 * 18), 7, 1); c.fillRect(px + 5 + Math.floor(h2 * 18), py + 18 + Math.floor(h1 * 8), 5, 1);   // 물결
      } else if (h1 < .3) { const u = (t * .22 + h2) % 1; c.fillStyle = `rgba(130,120,180,${.55 * Math.sin(u * 3.14)})`; c.fillRect(px + 6 + Math.floor(h2 * 18), Math.round(py + 26 - u * 20), 2, 2); }   // 구덩이에서 피어오르는 먼지
    } else if (ch === 'i') {
      const n = Math.floor(t * 1.6 + h1 * 9); if (hsh(x, y, 100 + n) < .14) { const sx = px + 4 + Math.floor(hsh(x, n, 65) * 24), sy = py + 4 + Math.floor(hsh(n, y, 66) * 24); c.fillStyle = '#ffffff'; c.fillRect(sx, sy - 2, 2, 6); c.fillRect(sx - 2, sy, 6, 2); }
    } else if (ch === '~') {
      const u = t * (5 + ws * 3); c.fillStyle = 'rgba(240,214,150,.55)';
      for (let k = 0; k < 2; k++) c.fillRect(px + Math.floor(((h1 * 32 + k * 16 + wx * u) % 32 + 32) % 32), py + Math.floor(((h2 * 32 + k * 11 + wy * u) % 32 + 32) % 32), 2, 1);
    } else if (ch === '.') {
      if (greenD(LV, px + 16, py + 16) < GREEN_R - 8) for (let k = 0; k < 3; k++) {   // 바람에 눕는 풀
        const bx = px + 2 + Math.floor(hsh(x, y, 70 + k) * 28), by = py + 6 + Math.floor(hsh(x, y, 80 + k) * 24), sw = Math.round(Math.sin(t * (1.6 + ws * .4) + bx * .21 + by * .13) * (.7 + ws * .15) + wx * Math.min(2, ws * .3));
        c.fillStyle = '#2a5a30'; c.fillRect(bx, by - 2, 1, 3); c.fillStyle = '#7ad862'; c.fillRect(bx + sw, by - 4, 1, 2);
      } else if (h1 < .05) {                       // 천장에서 떨어지는 물방울
        const u = (t * .45 + h2 * 5) % 1, cx = px + 16, cy = py + 18;
        c.fillStyle = 'rgba(70,100,150,.3)'; c.fillRect(cx - 5, cy - 1, 10, 3);
        if (u < .25) { c.fillStyle = '#9fd8ff'; c.fillRect(cx, Math.round(cy - 44 * (1 - u / .25)) - 3, 1, 4); }
        else if (u < .6) { const q = (u - .25) / .35, r2 = Math.round(q * 9); c.strokeStyle = `rgba(170,215,255,${(1 - q) * .7})`; c.lineWidth = 1; c.strokeRect(cx - r2 + .5, cy - Math.round(r2 * .5) + .5, r2 * 2, r2); }
      }
    } else if (ch === '#' && h1 < .07 && LV.g[y + 1] && LV.g[y + 1][x] === '.') {   // 벽에 걸려 흔들리는 쇠사슬
      const sw = Math.sin(t * 1.3 + h2 * 6) * 2.4;
      for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#8d87a3' : '#4d4768'; c.fillRect(px + 8 + Math.floor(h2 * 14) + Math.round(sw * i / 5), py + 20 + i * 2, 2, 2); }
    }
  }
}
