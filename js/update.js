'use strict';
// 로그퍼트 — 몬스터 · 물리 갱신 · 카메라
// ───────── 갱신 ─────────
function monBlocked(x, y, fly) { const c = tileAt(LV, x, y); return c === '#' || c === 'X' || (c === 'o' && !fly) || c === 'c' || c === 'L' || (c === 'g' && LV.gateClosed); }
function explode(m, hurtPlayer) {
  m.dead = true; G.meteorFx = { x: m.x, y: m.y, t: .35 }; G.shake = Math.max(G.shake, .35);
  burst(m.x, m.y, ['#ffb030', '#ff5a1a', '#fff0a0', '#5c586c'], 50, 300, { life: .6, size: 4 }); noise(.5, .14, 900, 60); snd(70, .4, 'sawtooth', .08, -40);
  if (hurtPlayer && ball.z < 40 && Math.hypot(ball.x - m.x, ball.y - m.y) < 74) hurt(m.dmg, 'mon');
  for (const q of LV.mons) if (q !== m && !q.dead && Math.hypot(q.x - m.x, q.y - m.y) < 80) hitMonster(q, 22, false);
}
function openSecret(tx, ty) {
  const s = LV.secrets.find(q => q.tx === tx && q.ty === ty); if (!s || s.open) return;
  s.open = true; for (const [x, y] of s.cells) LV.g[y][x] = '.';
  const xs = s.cells.map(c => c[0]).concat(tx), ys = s.cells.map(c => c[1]).concat(ty);
  const x0 = Math.min(...xs) - 1, x1 = Math.max(...xs) + 1, y0 = Math.min(...ys) - 1, y1 = Math.max(...ys) + 1;
  paintTiles(LV, bgx, x0, y0, x1, y1); refreshHalf(x0, y0, x1, y1); drawMiniBase();
  const kinds = shuffle(['lvl', 'relic', 'hp', 'relic']).slice(0, 1 + (rnd() < .5 ? 1 : 0)), deep = s.cells.slice(3);
  kinds.forEach((k, i) => { const c = deep[i * 2]; LV.loot.push({ x: c[0] * T + 16, y: c[1] * T + 16, kind: k, ph: rnd() * 6 }); });
  burst(tx * T + 16, ty * T + 16, ['#8d87a3', '#5c586c', '#8ee06a', '#ffffff'], 70, 320, { life: .9, size: 5 });
  G.shake = .4; G.flash = .5; noise(.6, .16, 700, 50); chord([392, 523, 659, 784, 1047], .07);
  toast('비밀 벽이 무너졌다!', '안쪽에 숨겨진 보물이 있다', 2600);
}
function updateActors(dt) {
  const ts = (has('warp') && G.aim ? .4 : 1) * dt, active = G.state === 'play' && !G.fall && !G.sink;
  for (const m of LV.mons) {
    m.t += ts; if (m.cd > 0) m.cd -= ts; if (m.inv > 0) m.inv -= dt; if (m.hurtT > 0) m.hurtT -= dt;
    if (m.kvx || m.kvy) {                          // 넉백: 밀려났다가 멈춘다 (슬라임은 제 길로 되돌아온다)
      const kx = m.kvx * dt, ky = m.kvy * dt, fly = m.type === 'bat' || m.boss;
      if (m.type === 'slime') { m.kox += kx; m.koy += ky; }
      else { if (!monBlocked(m.x + kx, m.y, fly)) m.x += kx; else m.kvx *= -.4; if (!monBlocked(m.x, m.y + ky, fly)) m.y += ky; else m.kvy *= -.4; }
      const kd = Math.exp(-7 * dt); m.kvx *= kd; m.kvy *= kd; if (Math.abs(m.kvx) + Math.abs(m.kvy) < 4) m.kvx = m.kvy = 0;
    }
    if (m.kox || m.koy) { const kd = Math.exp(-3 * dt); m.kox *= kd; m.koy *= kd; if (Math.abs(m.kox) + Math.abs(m.koy) < .3) m.kox = m.koy = 0; }
    if (m.burn > 0) {                              // 불타는 중
      m.burn -= dt; m.bt -= dt; if (rnd() < .25) parts.push({ x: m.x + (rnd() - .5) * 12, y: m.y - 6, vx: 0, vy: -40, g: 0, life: .4, max: .4, color: rnd() < .5 ? '#ff8a3a' : '#ffd24a', size: 3, drag: 1 });
      if (m.bt <= 0) { m.bt = .5; hitMonster(m, G.atk * .15 * (G.syn && G.hero === 'volt' ? 2 : 1), false); if (m.dead) continue; }
    }
    if (m.boss) { bossAI(m, ts, active); continue; }
    if (m.stun > 0) { m.stun -= dt; m.t -= ts; continue; }   // 기절: 움직이지도 공격하지도 못한다
    if (m.type === 'slime') {
      const span = m.hi - m.min, u = m.t * m.sp / (span || 1), p = span > 0 ? m.min + span * tri(u) : m.min;
      m.dir = ((u % 2) + 2) % 2 < 1 ? 1 : -1; if (m.v) { m.y = p; m.x = m.hx; } else { m.x = p; m.y = m.hy; }
      if (m.kox || m.koy) { if (monBlocked(m.x + m.kox, m.y + m.koy, false)) m.kox = m.koy = m.kvx = m.kvy = 0; m.x += m.kox; m.y += m.koy; }
    } else if (m.type === 'archer' || m.type === 'healer' || m.type === 'mason' || m.type === 'eater') { monAI2(m, ts, active);
    } else if (CHASE[m.type]) {
      const [ag, cs, is, wob] = CHASE[m.type], d = Math.hypot(ball.x - m.x, ball.y - m.y), fly = m.type === 'bat';
      let tx = m.hx + Math.cos(m.t * 1.3 + m.ph) * wob, ty = m.hy + Math.sin(m.t * 1.7 + m.ph) * wob * .7, sp = is;
      if (active && G.grace <= 0 && d < ag) { tx = ball.x; ty = ball.y; sp = cs + LV.idx * 4; }
      if (m.type === 'bomber') {                   // 가까이 오면 심지에 불이 붙고, 곧 터진다
        if (m.fuse === undefined && active && G.grace <= 0 && d < 34) { m.fuse = .9; snd(900, .08, 'square', .05); }
        if (m.fuse !== undefined) { sp = 0; m.fuse -= ts; if (m.fuse <= 0) { explode(m, true); continue; } }
      }
      const dx = tx - m.x, dy = ty - m.y, l = Math.hypot(dx, dy);
      if (sp > 0 && l > 2) { const nx = m.x + dx / l * sp * ts, ny = m.y + dy / l * sp * ts; if (!monBlocked(nx, m.y, fly)) m.x = nx; if (!monBlocked(m.x, ny, fly)) m.y = ny; m.dir = dx > 0 ? 1 : -1; }
    } else {
      m.fire -= ts;
      const d = Math.hypot(ball.x - m.x, ball.y - m.y);
      if (active && G.grace <= 0 && m.fire <= 0 && d < 340 && d > 1) {
        m.fire = 3.4 - LV.idx * .3; const sp = 150;
        LV.shots.push({ x: m.x, y: m.y, vx: (ball.x - m.x) / d * sp, vy: (ball.y - m.y) / d * sp, life: 4, dmg: m.dmg });
        snd(180, .2, 'sawtooth', .05, 160);
      } else if (m.fire <= 0) m.fire = .4;
    }
  }
  for (const s of LV.shots) {
    s.x += s.vx * ts; s.y += s.vy * ts; s.life -= ts;
    if (tileAt(LV, s.x, s.y) === '#') { s.life = 0; burst(s.x, s.y, ['#ff8a3a', '#ffd24a'], 8, 90, { life: .3 }); }
    else if (active && ball.z < 12 && !G.shot.ghost && Math.hypot(ball.x - s.x, ball.y - s.y) < R + 6) { s.life = 0; burst(s.x, s.y, ['#ff8a3a', '#ffd24a', '#fff'], 16, 160, { life: .4 }); hurt(s.dmg, 'mon'); if (G.state === 'play') pushBall(s.vx / 150, s.vy / 150, 110); }
  }
  LV.shots = LV.shots.filter(s => s.life > 0);
  if (LV.mons.some(m => m.dead)) LV.mons = LV.mons.filter(m => !m.dead);
  if (LV.holeMove) { const h = LV.holeMove; LV.hole.y = h.min + (h.max - h.min) * tri(LV.t * 26 / Math.max(1, h.max - h.min)); }
  if (LV.gale) { LV.wind.ang += dt * .45; if (Math.floor(LV.t * 4) !== Math.floor((LV.t - dt) * 4)) drawWind(); }   // 돌풍: 바람 방향이 돈다
  LV.gateClosed = (LV.t % 5) < 2.2;
  LV.gateAmt += ((LV.gateClosed ? 1 : 0) - LV.gateAmt) * Math.min(1, dt * 14);
  LV.spikeUp = ((LV.t + 1.3) % 3.4) < 1.3;
  LV.spikeAmt += ((LV.spikeUp ? 1 : 0) - LV.spikeAmt) * Math.min(1, dt * 18);
  for (const b of LV.bumpers) if (b.hit > 0) b.hit -= dt;
  for (const c of LV.chests) if (c.open) c.t += dt;
  // 경험치 구슬
  const far = has('orbmag'), mag = far ? 70 + 40 * cnt('orbmag') : 34;
  for (const o of LV.orbs) {
    const d = Math.hypot(ball.x - o.x, ball.y - o.y);
    if (active && d < mag && d > 1) { const s = (far ? 300 : 160) * dt; o.x += (ball.x - o.x) / d * s; o.y += (ball.y - o.y) / d * s; }
    if (active && d < 15 && ball.z < 40) { o.dead = true; if (o.gold) addGold(o.gold, o.x, o.y); else if (o.heal) heal(o.heal); else gainXp(o.v, o.x, o.y); snd(880 + rnd() * 200, .06, 'triangle', .05, 300); burst(o.x, o.y, o.heal ? '#8ee06a' : '#6fe8ff', 8, 90, { life: .3 }); }
  }
  if (LV.orbs.some(o => o.dead)) LV.orbs = LV.orbs.filter(o => !o.dead);
  // 비밀 방의 보물
  for (const o of LV.loot) if (active && ball.z < 20 && Math.hypot(ball.x - o.x, ball.y - o.y) < 17) {
    o.dead = true; burst(o.x, o.y, ['#ffd24a', '#ffffff', '#8ee06a'], 40, 220, { life: .8, up: 80, g: 300 }); chord([523, 659, 784, 1047, 1319], .06);
    if (o.kind === 'key') { LV.sealed = false; G.flash = .6; toast('열쇠 획득!', '홀컵의 봉인이 풀렸다', 2800); burst(LV.hole.x, LV.hole.y, ['#ffd24a', '#ffffff', '#c08aff'], 60, 260, { life: .9, up: 120, g: 300 }); noise(.3, .1, 2500, 600, 'bandpass'); }
    else if (o.kind === 'lvl') { G.lv++; G.pending++; toast('지식의 서', '즉시 레벨업', 2400); }
    else if (o.kind === 'relic') { const pool = abPool('relic'); if (pool.length) { const a = pick(pool); grantAbility(a); got(a); } else heal(40); }
    else { G.maxHp += 10; G.hp = Math.min(G.maxHp, G.hp + 50); toast('생명의 성배', '최대 체력 +10, 체력 +50', 2400); }
    renderHUD();
  }
  if (LV.loot.some(o => o.dead)) LV.loot = LV.loot.filter(o => !o.dead);
}

function physics(dt) {
  if (G.paused) return;
  if (G.cine) { cineTick(dt); return; }            // 보스 등장 연출 동안은 모든 것이 멈춘다
  LV.t += dt; updateActors(dt);
  if (G.state !== 'play') return;
  if (G.grace > 0) G.grace -= dt; if (G.spikeCd > 0) G.spikeCd -= dt; if (G.lipT > 0) G.lipT -= dt; if (G.readyT > 0) G.readyT -= dt; if (G.rageT > 0) { G.rageT -= dt; if (G.rageT <= 0) renderStats(); }
  if (G.skCd > 0) G.skCd -= dt; if (G.invT > 0) G.invT -= dt; if (G.skFx > 0) G.skFx -= dt; if (G.frenzyT > 0) { G.frenzyT -= dt; if (G.frenzyT <= 0) renderStats(); }
  if (G.cd > 0) { G.cd -= dt; if (G.cd <= 0) { G.readyT = .25; snd(1250, .04, 'triangle', .04); } }
  if (G.queue && !G.fall && !G.sink && !busy()) { const q = G.queue; G.queue = null; fire(q); }
  if (G.fall) { G.fall.t += dt; if (G.fall.t > .6) endFall(); return; }
  if (G.eaten) { eatTick(dt); return; }
  if (G.sink) { G.sink.t += dt; ball.x += (LV.hole.x - ball.x) * .15; ball.y += (LV.hole.y - ball.y) * .15; if (G.sink.t > 2) holeClear(); return; }
  if (ball.tp > 0) ball.tp -= dt;
  autoAttacks(dt); duelTick(dt);
  const gr = grounded(), t0 = tileAt(LV, ball.x, ball.y);
  if (gr && t0 === 'x' && LV.spikeUp && G.spikeCd <= 0 && !G.shot.ghost) { G.spikeCd = 1; hurt(10, 'env'); burst(ball.x, ball.y, '#d8d4e6', 10, 120); if (G.state !== 'play') return; }
  if (ball.moving) {
    const hx = LV.hole.x - ball.x, hy = LV.hole.y - ball.y, hd = Math.hypot(hx, hy);
    if (gr && has('magnet') && hd < 54 && hd > 1) { ball.vx += hx / hd * 440 * dt; ball.vy += hy / hd * 440 * dt; }
    const o = shotOpts(false);
    const ev = stepBall(ball, LV, dt, o);
    G.shot.bomb = !!o.bomb;
    if (ev.bounce) G.shot.bounces = (G.shot.bounces || 0) + 1;
    if (ev.land) {
      burst(ball.x, ball.y, ['#8d87a3', '#c9c3da'], 10, 110, { life: .35 }); snd(150, .06, 'triangle', .06, -50);
      noise(.12, .06, 500, 120);
      if (!G.shot.landed && !G.shot.ghost) {       // 내려찍기: 몬스터 바로 위에 떨어지면 큰 피해
        const cl = byId(CLUBS, G.shot.club);
        for (const m of LV.mons) if (!m.dead && Math.hypot(m.x - ball.x, m.y - ball.y) < m.r + R + 6) { floatText(m.x, m.y - 36, '내려찍기!', '#ffb030'); DIRECT = true; hitMonster(m, atk() * (cl && cl.stomp ? cl.stomp : 2)); DIRECT = false; const kd = Math.hypot(m.x - ball.x, m.y - ball.y) || 1; knock(m, (m.x - ball.x) / kd, (m.y - ball.y) / kd, 240); G.shake = Math.max(G.shake, .25); noise(.22, .1, 500, 80); }
      }
      if (has('meteor') && !G.shot.landed) { G.meteorFx = { x: ball.x, y: ball.y, t: .35 }; burst(ball.x, ball.y, ['#ff8a3a', '#ffd24a'], 30, 240, { life: .5, size: 4 }); for (const m of LV.mons) if (!m.dead && Math.hypot(m.x - ball.x, m.y - ball.y) < 50 + 10 * cnt('meteor')) hitMonster(m, atk() * (.5 + .25 * cnt('meteor'))); G.shake = Math.max(G.shake, .2); }
      if (has('inferno') && !G.shot.landed) for (let i = 0; i < 9; i++) G.fires.push({ x: ball.x + (i ? Math.cos(i * .785) * 30 : 0), y: ball.y + (i ? Math.sin(i * .785) * 26 : 0), life: 4, ph: rnd() * 6 });   // 조합: 불바다
      if (!G.shot.landed && !G.shot.ghost && G.shot.club === 'iron') {   // 아이언: 착지 충격파
        G.meteorFx = { x: ball.x, y: ball.y, t: .35 };
        for (const m of LV.mons) { const kd = Math.hypot(m.x - ball.x, m.y - ball.y) || 1; if (m.dead || kd >= 62 + m.r || kd < m.r + R + 6) continue; hitMonster(m, atk() * .5, false); knock(m, (m.x - ball.x) / kd, (m.y - ball.y) / kd, 170); }
      }
      G.shot.landed = true;
    }
    if (ev.bomb) {
      const [bx, by] = ev.bomb; paintTiles(LV, bgx, bx - 1, by - 1, bx + 1, by + 1); refreshHalf(bx - 1, by - 1, bx + 1, by + 1); findSlopes(); drawMiniBase();
      burst(bx * T + 16, by * T + 16, ['#ffb030', '#ff5a1a', '#6a6480', '#fff0a0'], 60, 320, { life: .8, size: 4 }); G.shake = .4; snd(80, .4, 'sawtooth', .09, -50);
    }
    if (ev.sw) { LV.sw.on = true; G.flash = .6; toast('벽 스위치를 켰다', '던전에 불이 들어왔다', 2200); chord([330, 494, 659], .08); noise(.1, .06, 2000, 800, 'highpass'); gainXp(8, LV.sw.x, LV.sw.y); }
    if (ev.secret) openSecret(ev.secret[0], ev.secret[1]);
    if (ev.crate) {
      const [bx, by] = ev.crate; const cr = LV.crates.find(c => c.tx === bx && c.ty === by); if (cr) cr.alive = false;
      burst(bx * T + 16, by * T + 16, ['#8a6238', '#5a3d22', '#b08850'], 22, 170, { life: .6, size: 4 }); G.shake = .12; snd(120, .12, 'sawtooth', .07, -60);
      if (has('giant')) gainXp(3, bx * T + 16, by * T + 16);
    } else if (ev.bounce) snd(260, .035, 'square', .025);
    if (ev.circle) {
      const c = ev.circle;
      if (c.type === 'bumper' && c.hit <= 0) { c.hit = .3; burst(c.x, c.y, ['#c0a8ff', '#ffffff'], 14, 200, { life: .35 }); snd(620, .1, 'triangle', .07, 300); }
      else if (c.type === 'chest' && !c.open) openChest(c);
    }
    if (ball.z < 10 && LV.pots) for (const p of LV.pots) if (p.alive && Math.hypot(ball.x - p.x, ball.y - p.y) < R + 9) breakPot(p);   // 항아리는 닿으면 깨진다
    if (ball.tp <= 0 && ball.z < 8) for (const p of LV.portals) {
      if (Math.hypot(ball.x - p.x, ball.y - p.y) > 12) continue;
      const q = LV.portals[p.pair];
      burst(p.x, p.y, ['#c08aff', '#7a4ae0'], 20, 160, { life: .5 }); ball.x = q.x; ball.y = q.y; ball.tp = .7; ball.trail = [];
      burst(q.x, q.y, ['#c08aff', '#ffffff'], 26, 200, { life: .5 }); snd(300, .25, 'sine', .08, 500); cam.x = q.x; cam.y = q.y;
      break;
    }
    const g2 = grounded(), t = tileAt(LV, ball.x, ball.y);
    if (g2 && t === 'b' && !LV.unlocked) {
      LV.unlocked = true; toast('발판이 눌렸다', '어딘가에서 봉인된 문이 열렸다');
      for (const l of LV.locks) burst(l.tx * T + 16, l.ty * T + 16, ['#8a6238', '#ffd24a'], 18, 150, { life: .6 });
      chord([392, 523, 659], .09); G.shake = .15;
    }
    const sp = Math.hypot(ball.vx, ball.vy);
    const hd2 = Math.hypot(LV.hole.x - ball.x, LV.hole.y - ball.y);
    if (!LV.sealed && !G.shot.pin && hd2 < 4.5 && ((ball.z > 3 && ball.z < 46) || (g2 && sp >= capV()))) {   // 깃대에 맞으면 힘을 잃고 컵으로 떨어진다
      G.shot.pin = true; ball.x = LV.hole.x - ball.vx / (sp || 1) * 3; ball.y = LV.hole.y - ball.vy / (sp || 1) * 3; ball.vx *= .04; ball.vy *= .04; if (ball.vz > 0) ball.vz = 0; G.cupHit = .7; G.lipT = .6;
      burst(LV.hole.x, LV.hole.y - 20, ['#ffffff', '#ffd24a'], 14, 160, { life: .35 }); snd(1500, .05, 'square', .07); snd(1100, .1, 'triangle', .06, 0, .05); floatText(LV.hole.x, LV.hole.y - 44, '핀!', '#ffe08a');
    }
    if (g2 && hd2 < capR() && !LV.sealed && sp < capV()) { sinkBall(); return; }
    if (g2 && hd2 < capR() && sp > 40 && !(G.lipT > 0)) {   // 너무 빠르면 컵 가장자리(봉인돼 있으면 뚜껑)에 맞고 튀어 오른다
      const a = Math.atan2(ball.vy, ball.vx) + (rnd() < .5 ? -1 : 1) * (.45 + rnd() * .6), ns = sp * .62;
      ball.vx = Math.cos(a) * ns; ball.vy = Math.sin(a) * ns; ball.vz = 130 + Math.min(120, sp * .15); G.lipT = .5; G.cupHit = .5;
      burst(LV.hole.x, LV.hole.y, LV.sealed ? ['#c08aff', '#ffffff'] : ['#ffd24a', '#ffffff'], 16, 180, { life: .35 }); G.shake = Math.max(G.shake, .1);
      snd(LV.sealed ? 300 : 1300, .05, 'square', .06); snd(LV.sealed ? 220 : 900, .08, 'triangle', .05, 0, .05);
      floatText(LV.hole.x, LV.hole.y - 30, LV.sealed ? '봉인됨!' : '튕겨 나왔다!', LV.sealed ? '#c08aff' : '#ffe08a');
    }
    if (g2 && t === 'o' && !G.shot.ghost) { ball.vx = ball.vy = 0; ball.moving = false; startFall(); return; }
    ball.trail.push(ball.x, ball.y - ball.z * LIFT); if (ball.trail.length > 28) ball.trail.splice(0, 2);
    const onSlope = '<>^v'.includes(t) && !G.shot.ghost && !has('heavy');
    ball.lowT = g2 && sp < 10 ? ball.lowT + dt : 0;
    if (g2 && ((sp === 0 && !onSlope) || ball.lowT > .4)) { stopBall(); if (G.fall || G.state !== 'play') return; }
  } else if (ball.trail.length) ball.trail.splice(0, 2);
  // 몬스터와의 접촉: 빠른 공은 공격, 느린 공은 공격당한다
  if (!G.shot.ghost && ball.z < 10) for (const m of LV.mons) {
    if (m.dead || m.jz > 12) continue;
    let dx = ball.x - m.x, dy = ball.y - m.y, d = Math.hypot(dx, dy);
    if (d >= R + m.r) continue;
    if (d < .01) { dx = 1; dy = 0; d = 1; }
    const nx = dx / d, ny = dy / d, sp = Math.hypot(ball.vx, ball.vy), fast = sp >= 90;
    if (fast && m.inv <= 0) {
      m.inv = .35;
      if (m.type === 'knight' && !(G.shot.bounces >= 1)) { floatText(m.x, m.y - 30, '막음', '#9fb8ff'); snd(520, .06, 'square', .05); noise(.08, .05, 3000, 1500, 'highpass'); knock(m, -nx, -ny, 50); }
      else {
        const cl = G.shot.active ? byId(CLUBS, G.shot.club) : null;
        let dmg = atk() * (.6 + sp / 500) * (1 + .18 * cnt('chain') * Math.min(3, G.shot.bounces || 0)) * (cl ? cl.dmg * (cl.id === 'driver' ? 1 + .08 * cnt('long') + (has('bigshot') ? .35 : 0) : cl.id === 'putter' ? 1 + .08 * cnt('glove') : 1) : 1) * (CHR().rubber ? 1 + .2 * Math.min(3, G.shot.bounces || 0) : 1) * (G.shot.pierceS ? 2 : 1);
        if (cl && cl.id === 'putter') { m.combo = Math.min(5, (m.combo || 0) + 1); if (m.combo > 1) { dmg *= 1 + .25 * (m.combo - 1); floatText(m.x, m.y - 46, '연타 x' + m.combo, '#d8d4e6'); } } else m.combo = 0;   // 퍼터: 이어 칠수록 세진다
        if (cl && cl.id === 'driver') { if (!m.boss) m.stun = has('bigshot') ? 1.4 : .9; floatText(m.x, m.y - 46, '강타!', '#f0c552'); G.shake = Math.max(G.shake, .18); }   // 드라이버: 기절
        if (rnd() < .1 * cnt('crit') + (HERO().crit || 0)) { dmg *= 3; floatText(m.x, m.y - 34, '급소!', '#ff5a5a'); }
        if (CHR().burn) { m.burn = 3; m.bt = .5; }                  // 화염 공: 불이 붙는다
        DIRECT = true; hitMonster(m, dmg); DIRECT = false; noise(.1, .07, 800, 200); knock(m, -nx, -ny, (150 + sp * .35) * (cl ? cl.kb : 1) * (CHR().kb || 1));
        if (m.dead) { ball.vx *= .85; ball.vy *= .85; continue; }     // 쓰러뜨리면 튕기지 않고 그대로 지나간다
      }
    } else if (!fast && m.type === 'eater' && m.cd <= 0 && G.grace <= 0 && !(m.stun > 0) && !G.eaten && !G.sink) { eatBall(m); return;   // 두꺼비가 삼킨다
    } else if (!fast && m.type !== 'statue' && m.type !== 'bomber' && m.cd <= 0 && G.grace <= 0 && !(m.stun > 0)) {
      m.cd = 1.1; hurt(m.dmg, 'mon');
      if (G.state !== 'play') return;
      hitMonster(m, atk() * .5 + 8 * cnt('thorn'), false);         // 부딪혀 온 몬스터도 반격 피해를 입고 뒤로 밀린다
      knock(m, -nx, -ny, 120);
    }
    if (fast && (has('pierce') || G.shot.pierceS) && m.type !== 'statue') continue;
    ball.x = m.x + nx * (R + m.r); ball.y = m.y + ny * (R + m.r);
    const vn = ball.vx * nx + ball.vy * ny;
    if (vn < 0) { ball.vx -= 1.8 * vn * nx; ball.vy -= 1.8 * vn * ny; }
    if (!fast) { ball.vx += nx * 210; ball.vy += ny * 210; }   // 맞으면 공이 크게 밀려난다
    if (!ball.moving) { ball.moving = true; ball.lowT = 0; renderHUD(); }
  }
  if (G.pending > 0 && !G.bossFx && !G.cine) afterEvent();    // 레벨이 오르면 공이 구르는 중이어도 바로 고른다
}

function predict(a) {
  const club = CLUBS[G.club];
  const b = { x: ball.x, y: ball.y, z: 0, vx: a.nx * a.speed, vy: a.ny * a.speed, vz: a.speed * club.loft * (1 - .3 * G.spin.y) };
  const o = shotOpts(true), n = has('eye') ? 260 : club.loft ? 200 : 50, pts = []; let land = null;
  for (let i = 0; i < n; i++) {
    const ev = stepBall(b, LV, STEP, o);
    if (ev.land && !land) { land = [b.x, b.y]; if (!has('eye')) break; }
    if (i % 5 === 4) pts.push([b.x, b.y, b.z]);
    if (!b.vx && !b.vy && b.z <= 0) break;
    if (b.z <= 0 && b.vz <= 0) {
      if (tileAt(LV, b.x, b.y) === 'o' && !o.ghost) break;
      if (Math.hypot(LV.hole.x - b.x, LV.hole.y - b.y) < capR()) break;
      if (LV.portals.some(p => Math.hypot(b.x - p.x, b.y - p.y) < 12)) break;
    }
  }
  return { pts, land };
}

function updateCamera(dt) {
  const f = fitZ(), over = G.over && G.state === 'play';
  let tz = over ? f : 1, tx, ty;
  if (G.state === 'title') { tx = LV.w / 2 + Math.sin(G.time * .11) * Math.max(0, LV.w - VW) / 2; ty = LV.h / 2 + Math.cos(G.time * .14) * Math.max(0, LV.h - VH) / 2; }
  else if (over) { tx = LV.w / 2; ty = LV.h / 2; }
  else {
    if (!ball.moving && !G.aim && !G.paused && G.state === 'play' && mouse.inside && !mouse.ui && !G.sink) {
      const s = 620 * dt, m = 46;
      if (mouse.x < m) cam.px -= s; else if (mouse.x > VW - m) cam.px += s;
      if (mouse.y < m) cam.py -= s; else if (mouse.y > VH - m) cam.py += s;
      cam.px = clamp(cam.px, -ball.x, LV.w - ball.x); cam.py = clamp(cam.py, -ball.y, LV.h - ball.y);
    }
    tx = ball.x + cam.px; ty = ball.y + cam.py;
    if (ball.moving) { tx += ball.vx * .18; ty += ball.vy * .18; }
  }
  if (G.cine) { const m = G.cine.m; tz = 1.9; tx = m.x; ty = m.y - 6; }
  G.tilt += ((G.cine && G.cine.t < G.cine.dur - .5 ? (G.cine.m.x > ball.x ? -.075 : .075) : 0) - G.tilt) * (1 - Math.exp(-dt * 5));
  if (Math.abs(G.tilt) < .0005) G.tilt = 0;
  const k = 1 - Math.exp(-dt * (G.cine ? 4 : 7));
  cam.z += (tz - cam.z) * k;
  const hw = VW / 2 / cam.z, hh = VH / 2 / cam.z, mt = HUD_T / cam.z, mb = HUD_B / cam.z;
  tx = LV.w <= hw * 2 ? LV.w / 2 : clamp(tx, hw, LV.w - hw);
  ty = LV.h + mt + mb <= hh * 2 ? LV.h / 2 + (mb - mt) / 2 : clamp(ty, hh - mt, LV.h - hh + mb);
  cam.x += (tx - cam.x) * k; cam.y += (ty - cam.y) * k;
}
