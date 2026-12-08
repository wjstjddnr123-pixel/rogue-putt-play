'use strict';
// 로그퍼트 — 화면 그리기
// ───────── 화면 그리기 ─────────
function w2s(x, y) { const dx = (x - cam.x) * cam.z, dy = (y - cam.y) * cam.z, a = G.tilt; if (!a) return [dx + VW / 2, dy + VH / 2]; const c = Math.cos(a), sn = Math.sin(a); return [dx * c - dy * sn + VW / 2, dx * sn + dy * c + VH / 2]; }
let shx = 0, shy = 0;
function camTf() {
  const z = cam.z;
  if (G.tilt) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(VW / 2 + shx, VH / 2 + shy); ctx.rotate(G.tilt); ctx.scale(z, z); ctx.translate(-cam.x, -cam.y); return; }
  ctx.setTransform(SS * z, 0, 0, SS * z, Math.round(SS * (VW / 2 - cam.x * z + shx)), Math.round(SS * (VH / 2 - cam.y * z + shy)));
}
const scrTf = () => ctx.setTransform(SS, 0, 0, SS, 0, 0);

// 도트 필터: 색 단계를 줄이고 격자 무늬로 섞는다
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function post() {
  const im = ctx.getImageData(0, 0, CW, CH), d = im.data, Q = 255 / 15;
  let i = 0;
  for (let y = 0; y < CH; y++) {
    const by = ((y >> 1) & 3) << 2;
    for (let x = 0; x < CW; x++, i += 4) {
      const t = d[i] + d[i + 1] + d[i + 2] < 40 ? 0 : (BAY[by | ((x >> 1) & 3)] / 16 - .47) * Q;
      d[i] = Math.round((d[i] + t) / Q) * Q; d[i + 1] = Math.round((d[i + 1] + t) / Q) * Q; d[i + 2] = Math.round((d[i + 2] + t) / Q) * Q;
    }
  }
  ctx.putImageData(im, 0, 0);
}

// 조준선: 빛 번짐 뒤에 그려서 밝은 바닥(얼음) 위에서도 또렷하다
function drawAim() {
  if (G.state === 'play' && !G.sink && !G.fall && !G.cine) {   // 다음 샷까지의 재사용 게이지 (공 위)
    camTf(); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    const gx = Math.round(ball.x) - 12, gy = Math.round(ball.y - ball.z * LIFT) - 20;
    if (G.cd > 0) {
      const u = clamp(1 - G.cd / G.cdMax, 0, 1);
      ctx.fillStyle = '#08070c'; ctx.fillRect(gx - 1, gy - 1, 26, 7); ctx.fillStyle = '#3b3550'; ctx.fillRect(gx, gy, 24, 5);
      ctx.fillStyle = G.queue ? '#f0c552' : '#6fe8ff'; ctx.fillRect(gx, gy, Math.round(24 * u / 2) * 2, 5); ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(gx, gy, Math.round(24 * u / 2) * 2, 1);
    } else if (G.readyT > 0) { ctx.fillStyle = '#08070c'; ctx.fillRect(gx - 1, gy - 1, 26, 7); ctx.fillStyle = Math.floor(G.readyT * 24) % 2 ? '#ffffff' : '#8ee06a'; ctx.fillRect(gx, gy, 24, 5); }
  }
  const z = cam.z; camTf(); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  const a = canAct() ? aimVec() : null;
  if (a) {
    const pr = predict(a), loft = CLUBS[G.club].loft > 0, ds = 2 / Math.min(1, z);
    for (const p of pr.pts) if (p[2] > 3) { ctx.fillStyle = 'rgba(8,7,12,.55)'; ctx.fillRect(Math.round(p[0] / 2) * 2 - 1, Math.round(p[1] / 2) * 2 - 1, ds, ds); }   // 땅 위 그림자 길: 벽 판정은 이 길을 따른다
    pr.pts.forEach((p, i) => { const x = Math.round(p[0] / 2) * 2 - 1, y = Math.round((p[1] - p[2] * LIFT) / 2) * 2 - 1; ctx.fillStyle = '#08070c'; ctx.fillRect(x - 1, y - 1, ds + 2, ds + 2); ctx.fillStyle = i % 2 ? '#b9b4c8' : '#fff'; ctx.fillRect(x, y, ds, ds); });
    ctx.strokeStyle = '#08070c'; ctx.lineWidth = 2 / z; ctx.strokeRect(Math.round(ball.x) - R - 2, Math.round(ball.y) - R - 2, R * 2 + 4, R * 2 + 4);
    if (loft && pr.land) { ctx.strokeStyle = '#08070c'; ctx.lineWidth = 5 / z; ctx.beginPath(); ctx.ellipse(pr.land[0], pr.land[1], 10, 8, 0, 0, 6.2832); ctx.stroke(); ctx.strokeStyle = '#9fd8ff'; ctx.lineWidth = 2 / z; ctx.beginPath(); ctx.ellipse(pr.land[0], pr.land[1], 10, 8, 0, 0, 6.2832); ctx.stroke(); ctx.fillStyle = '#9fd8ff'; ctx.fillRect(pr.land[0] - 1, pr.land[1] - 1, 2, 2); }
    // 화살표는 항상 공이 나가는 방향을 가리킨다. 당긴 방향은 옅은 점선으로만 보인다
    const col = a.p > .8 ? '#f0564e' : a.p > .45 ? '#f0c552' : '#6fd058', len = (24 + a.p * 62) / z, hw2 = 7 / z;
    const x0 = ball.x + a.nx * 10, y0 = ball.y + a.ny * 10, ex = ball.x + a.nx * len, ey = ball.y + a.ny * len;
    ctx.lineCap = 'butt';
    for (const [c2, w] of [['#08070c', 8], [col, 4]]) { ctx.strokeStyle = c2; ctx.lineWidth = w / z; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(ex, ey); ctx.stroke(); }
    ctx.fillStyle = '#08070c'; ctx.beginPath(); ctx.moveTo(ex + a.nx * hw2 * 2.3, ey + a.ny * hw2 * 2.3); ctx.lineTo(ex - a.ny * hw2 * 1.4 - a.nx * 2, ey + a.nx * hw2 * 1.4 - a.ny * 2); ctx.lineTo(ex + a.ny * hw2 * 1.4 - a.nx * 2, ey - a.nx * hw2 * 1.4 - a.ny * 2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(ex + a.nx * hw2 * 1.8, ey + a.ny * hw2 * 1.8); ctx.lineTo(ex - a.ny * hw2, ey + a.nx * hw2); ctx.lineTo(ex + a.ny * hw2, ey - a.nx * hw2); ctx.closePath(); ctx.fill();
    if (!CFG.push) { ctx.strokeStyle = 'rgba(255,255,255,.28)'; ctx.lineWidth = 2 / z; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(ball.x, ball.y); ctx.lineTo(ball.x - a.nx * (10 + a.p * 40) / z, ball.y - a.ny * (10 + a.p * 40) / z); ctx.stroke(); ctx.setLineDash([]); }
    scrTf(); const [bx, by] = w2s(ball.x, ball.y), gx = clamp(Math.round(bx / 2) * 2 - 30, 6, VW - 66), gy = clamp(Math.round(by / 2) * 2 - 32, 46, VH - 70);
    ctx.fillStyle = '#08070c'; ctx.fillRect(gx - 2, gy - 2, 64, 12);
    ctx.fillStyle = '#3b3550'; ctx.fillRect(gx, gy, 60, 8); ctx.fillStyle = col; ctx.fillRect(gx, gy, Math.round(30 * a.p) * 2, 8);
  }
  scrTf();
}

function draw() {
  const t = G.time, z = cam.z, playing = G.state !== 'title', off = !!(LV.blackout && LV.sw && !LV.sw.on);
  shx = shy = 0; if (G.shake > 0 && CFG.shake) { shx = (rnd() - .5) * 28 * G.shake; shy = (rnd() - .5) * 28 * G.shake; }
  scrTf(); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; ctx.fillStyle = '#030206'; ctx.fillRect(0, 0, VW, VH);
  camTf(); ctx.imageSmoothingEnabled = z < .99; ctx.drawImage(bgHalf, 0, 0, LV.w, LV.h); ctx.imageSmoothingEnabled = true;
  const hw = VW / 2 / z + 40, hh = VH / 2 / z + 60, vis = (x, y) => Math.abs(x - cam.x) < hw && Math.abs(y - cam.y) < hh;
  drawSlopes(ctx, t); drawAmbient(ctx, G.time);
  for (const p of LV.props || []) if (vis(p.x, p.y)) drawProp(ctx, p, G.time);
  for (const p of LV.plates) drawPlate(ctx, p.tx * T, p.ty * T, LV.unlocked);
  for (const s of LV.spikes) if (vis(s.tx * T, s.ty * T)) drawSpikes(ctx, s.tx * T, s.ty * T, LV.spikeAmt);
  for (const p of LV.portals) if (vis(p.x, p.y)) drawPortal(ctx, p.x, p.y, t);
  const hx = LV.hole.x, hy = LV.hole.y;
  if (G.cupHit > 0) G.cupHit -= 1 / 60 * FK;
  drawHole(ctx, hx, hy, capR(), LV.boss, G.time, playing ? LV.wind : null, Math.max(0, G.cupHit) * 2, G.sink ? Math.sin(Math.min(1, G.sink.t / .7) * 3.1416) * 9 : 0);
  if (LV.sealed) {                                 // 봉인된 홀컵: 쇠창살 뚜껑과 자물쇠
    const r = capR(); ctx.fillStyle = '#2a2640'; ctx.fillRect(hx - r - 2, hy - r + 2, r * 2 + 4, r * 2 - 2);
    ctx.fillStyle = '#8d87a3'; for (let i = -r; i <= r; i += 5) ctx.fillRect(hx + i - 1, hy - r + 2, 2, r * 2 - 2); ctx.fillRect(hx - r - 2, hy - 1, r * 2 + 4, 2);
    ctx.fillStyle = '#c08aff'; ctx.fillRect(hx - 4, hy - 2, 8, 7); ctx.fillStyle = '#2a0c50'; ctx.fillRect(hx - 1, hy, 2, 3); ctx.strokeStyle = '#c08aff'; ctx.lineWidth = 2; ctx.strokeRect(hx - 3, hy - 6, 6, 5);
    if (playing) {                                 // 봉인 중이라는 글을 홀컵 위에 늘 띄워 둔다
      const ty = hy - 44 + Math.round(Math.sin(G.time * 3) * 2), tx = '홀컵 봉인 중'; ctx.font = '700 11px RPixel, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const w = Math.ceil(ctx.measureText(tx).width / 2) + 6; ctx.fillStyle = '#08070c'; ctx.fillRect(hx - w - 1, ty - 9, w * 2 + 2, 18); ctx.fillStyle = '#2a0c50'; ctx.fillRect(hx - w, ty - 8, w * 2, 16);
      ctx.fillStyle = '#e8d0ff'; ctx.fillText(tx, hx, ty + 1); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    }
  }
  for (const g of LV.gates) drawGate(ctx, g.tx * T, g.ty * T, LV.gateAmt);
  if (!LV.unlocked) for (const l of LV.locks) drawLock(ctx, l.tx * T, l.ty * T);
  for (const c of LV.crates) if (c.alive) drawCrate(ctx, c.tx * T + 16, c.ty * T + 16);
  for (const p of LV.pots || []) if (p.alive && vis(p.x, p.y)) drawPot(ctx, p);
  if (LV.duel && !LV.duel.done) { const d = LV.duel; ell(ctx, d.x + 2, d.y + 4, R, R * .7, 'rgba(0,0,0,.5)'); drawBall(ctx, Math.round(d.x), Math.round(d.y), R, '#8a4ae0'); }   // 녹스의 공
  for (const c of LV.chests) if (vis(c.x, c.y)) drawChest(ctx, c);
  for (const b of LV.bumpers) if (vis(b.x, b.y)) drawBumper(ctx, b, t);
  // 몬스터만 초당 24번 움직인다: 자리와 몸짓을 1/24초마다 한 번씩만 바꿔 그린다
  const mk = Math.floor(G.time * 24), tm = mk / 24;
  for (const m of LV.mons) { if (m.dk !== mk) { m.dk = mk; m.dx = m.x; m.dy = m.y; } if (vis(m.x, m.y)) drawMon(ctx, m, tm); }
  for (const o of LV.torches) { ctx.fillStyle = '#1c1612'; ctx.fillRect(o.x - 2, o.y - 3, 4, 9); ctx.fillRect(o.x - 4, o.y - 4, 8, 3); }
  if (LV.sw) { const s = LV.sw; ctx.fillStyle = '#2a2632'; ctx.fillRect(s.x - 6, s.y - 9, 12, 15); ctx.fillStyle = s.on ? '#8ee06a' : '#e0564e'; ctx.fillRect(s.x - 2, s.on ? s.y - 8 : s.y - 1, 4, 6); ctx.fillStyle = '#b9b4c8'; ctx.fillRect(s.x - 4, s.y - 3, 8, 2); }

  // 공 (뜬 높이만큼 위에 그리고, 그림자는 땅에 남긴다)
  const armed = byId(BALLS, armedId());
  const stint = G.shot.ghost ? '#6fe0d8' : G.shot.bomb ? '#e0564e' : G.shot.brake ? '#f0c552' : (!ball.moving && armed ? armed.color : null);   // 특수 샷은 단색 공으로 알린다
  const tint = stint || (G.char !== 'std' ? CHR().col : null);
  if (playing && G.state !== 'over' && !G.eaten) {
    for (let i = 0; i < ball.trail.length; i += 2) { const a = i / ball.trail.length; ell(ctx, ball.trail[i], ball.trail[i + 1], R * a * .8, R * a * .8, `rgba(${tint ? '255,220,150' : '230,225,245'},${a * .3})`); }
    let br = R * (1 + ball.z / 130);
    if (G.fall) br = R * Math.max(0, 1 - G.fall.t / .5);
    let bx = ball.x, by = ball.y - ball.z * LIFT;
    if (G.sink) {                                  // 홀인: 컵 가장자리를 빙글 돌다가 떨어진다
      const st = G.sink.t, u = Math.min(1, st / .42), rr = capR() * .8 * (1 - u);
      bx = G.sink.x + Math.cos(st * 26) * rr; by = G.sink.y + Math.sin(st * 26) * rr * .75; br = st > .5 ? 0 : R * (1 - .7 * u);
    }
    if (br > .3) {
      if (!G.fall && !G.sink) { const k = 1 - Math.min(.6, ball.z / 200); ell(ctx, ball.x + 2 + ball.z * .08, ball.y + 4, R * k, R * .7 * k, `rgba(0,0,0,${.5 * k})`); }
      drawBall(ctx, Math.round(bx), Math.round(by), br, stint, CHR().id, (ball.x + ball.y) / 5);
    }
  }

  // 어둠과 빛
  if (CFG.light && !(DEV.on && DEV.bright)) {
    const dark = playing ? ((off ? (LV.pitch ? .997 : .988) : .9) - (1 - z) * (off ? .3 : 1.1)) : .7;   // 불이 꺼진 층은 거의 보이지 않는다
    lx.setTransform(1, 0, 0, 1, 0, 0); lx.globalCompositeOperation = 'source-over'; lx.clearRect(0, 0, CW, CH);
    lx.fillStyle = `rgba(3,2,7,${clamp(dark, .2, .997)})`; lx.fillRect(0, 0, CW, CH);
    lx.setTransform(SS, 0, 0, SS, 0, 0); lx.globalCompositeOperation = 'destination-out';
    const light = (wx, wy, r, a) => {
      const [sx, sy] = w2s(wx, wy); r *= z; if (sx < -r || sy < -r || sx > VW + r || sy > VH + r) return;
      const g = lx.createRadialGradient(sx, sy, 0, sx, sy, r); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(.45, `rgba(0,0,0,${a * .6})`); g.addColorStop(1, 'rgba(0,0,0,0)');
      lx.fillStyle = g; lx.fillRect(sx - r, sy - r, r * 2, r * 2);
    };
    if (playing) light(ball.x, ball.y - ball.z * LIFT * .5, (off ? (LV.pitch ? 60 : 96) : 190) + ball.z * .6, 1);
    light(hx, hy, G.sink ? 140 + Math.min(1, G.sink.t * 3) * 420 : off ? 34 : 110, .9);
    if (!off) for (const o of LV.torches) light(o.x, o.y + 10, 128 + Math.sin(t * 9 + o.ph) * 9 + Math.sin(t * 23 + o.ph) * 5, .95);
    for (const p of LV.portals) light(p.x, p.y, 76, .75);
    for (const c of LV.chests) light(c.x, c.y, c.open ? 100 : 58, c.open ? .9 : .55);
    for (const b of LV.bumpers) light(b.x, b.y, 52 + Math.max(0, b.hit) * 200, .55);
    for (const o of LV.orbs) light(o.x, o.y, 34, .7);
    for (const s of LV.shots) light(s.x, s.y, 70, .9);
    for (const o of LV.loot) light(o.x, o.y, 64, .9);
    if (LV.sw) light(LV.sw.x, LV.sw.y, 46, .8);
    if (LV.duel && !LV.duel.done) light(LV.duel.x, LV.duel.y, 80, .9);
    if (bossOn()) { const m = LV.bossMon; light(m.x, m.y - (m.jz || 0) * .5, 150, .95); if ((m.pat === 2 || m.pat === 9) && (m.st === 'tele' || m.st === 'act')) light(m.tx, m.ty, 110, .8); }
    for (const m of LV.mons) if (m.type === 'statue' || m.elite) light(m.x, m.y, 60, .6);
    if (LV.theme === 'magma') for (let y = 0; y < LV.rows; y++) for (let x = (y & 1); x < LV.cols; x += 2) if (LV.g[y][x] === 'o') light(x * T + 16, y * T + 16, 74 + Math.sin(t * 2 + x + y) * 8, .85);
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(lightCv, 0, 0);
  }

  // 빛나는 것들 (어둠 위에 덧그림)
  camTf(); ctx.globalCompositeOperation = 'lighter';
  if (playing && CFG.light) glow(ctx, ball.x, ball.y - ball.z * LIFT, 150, '190,200,255', .12);
  if (playing) {                                   // 기술이 켜져 있는 동안의 빛
    const bx = ball.x, by = ball.y - ball.z * LIFT;
    if (G.invT > 0) { ctx.strokeStyle = `rgba(220,230,255,${.5 + .3 * Math.sin(t * 12)})`; ctx.lineWidth = 3; ctx.strokeRect(Math.round(bx) - 12, Math.round(by) - 12, 24, 24); glow(ctx, bx, by, 34, '200,220,255', .5); }
    if (G.frenzyT > 0) glow(ctx, bx, by, 30 + Math.sin(t * 14) * 5, '255,60,40', .6);
    if (G.pierceNext) glow(ctx, bx, by, 24, '140,255,120', .6);
    if (G.skFx > 0) { const u = 1 - G.skFx / .6; ctx.strokeStyle = `rgba(255,240,200,${1 - u})`; ctx.lineWidth = 6 * (1 - u) + 2; ctx.beginPath(); ctx.arc(bx, by, 10 + u * 120, 0, 6.2832); ctx.stroke(); }
    if (LV.duel && !LV.duel.done) glow(ctx, LV.duel.x, LV.duel.y, 22, '190,90,255', .6);
  }
  glow(ctx, hx, hy, 46 + Math.sin(t * 3) * 6, LV.boss ? '170,110,255' : '255,200,90', .34);
  for (const o of LV.torches) if (!off && vis(o.x, o.y)) {
    const f = Math.sin(t * 13 + o.ph) * 1.2, f2 = Math.sin(t * 19 + o.ph * 2) * 1;
    glow(ctx, o.x, o.y + 6, 110, '255,140,50', .26);
    ell(ctx, o.x + f2 * .4, o.y - 8 - f, 4, 8 + f, 'rgba(255,120,30,.95)'); ell(ctx, o.x, o.y - 6.5, 2.4, 4.6 + f * .5, 'rgba(255,230,140,1)');
    if (rnd() < .06) parts.push({ x: o.x + (rnd() - .5) * 4, y: o.y - 12, vx: (rnd() - .5) * 10, vy: -26 - rnd() * 20, g: 0, life: .7, max: .7, color: '#ff9a3a', size: 2, drag: .98 });
  }
  for (const p of LV.portals) if (vis(p.x, p.y)) glow(ctx, p.x, p.y, 34, '170,100,255', .4);
  for (const c of LV.chests) if (vis(c.x, c.y)) glow(ctx, c.x, c.y - 6, c.open ? 40 : 22 + Math.sin(t * 3 + c.x) * 5, c.cursed ? '190,90,255' : '255,200,80', c.open ? .5 : c.cursed ? .5 : .26);
  for (const c of LV.chests) if (c.cursed && !c.open && vis(c.x, c.y)) { ctx.fillStyle = '#f4f1e8'; ctx.fillRect(c.x - 4, c.y - 30, 8, 6); ctx.fillRect(c.x - 2, c.y - 24, 4, 2); ctx.fillStyle = '#2a0c50'; ctx.fillRect(c.x - 3, c.y - 28, 2, 2); ctx.fillRect(c.x + 1, c.y - 28, 2, 2); }
  for (const m of LV.mons) if (m.elite && vis(m.x, m.y)) glow(ctx, m.x, m.y, 34 + Math.sin(t * 5) * 5, '190,120,255', .6);
  for (const b of LV.bumpers) if (vis(b.x, b.y)) glow(ctx, b.x, b.y - 2, 24 + Math.max(0, b.hit) * 90, '170,130,255', .34);
  for (const o of LV.orbs) if (vis(o.x, o.y)) {
    const py = o.y + Math.sin(t * 4 + o.ph) * 2.5, col = o.gold ? '255,210,80' : o.heal ? '140,255,120' : '111,232,255';
    if (o.gold) { glow(ctx, o.x, py, 16, col, .5); ctx.fillStyle = '#b8862a'; ctx.fillRect(o.x - 4, py - 4, 8, 8); ctx.fillStyle = '#ffd24a'; ctx.fillRect(o.x - 3, py - 4, 6, 7); ctx.fillStyle = '#fff3b0'; ctx.fillRect(o.x - 2, py - 3, 2, 3); continue; }
    glow(ctx, o.x, py, 20, col, .6); ell(ctx, o.x, py, 4.5, 4.5, o.heal ? '#d8ffd0' : '#eaffff');
  }
  for (const o of LV.loot) {                       // 비밀 방의 보물
    const py = o.y + Math.sin(t * 3 + o.ph) * 3, col = o.kind === 'key' ? '255,236,140' : o.kind === 'lvl' ? '120,220,255' : o.kind === 'relic' ? '255,210,90' : '255,110,120';
    if (o.kind === 'key') { glow(ctx, o.x, py, 70 + Math.sin(t * 5) * 10, col, .5); ctx.fillStyle = 'rgba(255,236,140,.25)'; ctx.fillRect(o.x - 3, py - 300, 6, 300); ctx.fillStyle = `rgb(${col})`; ctx.fillRect(o.x - 6, py - 12, 12, 10); ctx.fillRect(o.x - 2, py - 2, 4, 14); ctx.fillRect(o.x + 2, py + 5, 5, 3); ctx.fillRect(o.x + 2, py + 10, 4, 2); ctx.fillStyle = '#7a5a10'; ctx.fillRect(o.x - 2, py - 9, 4, 4); continue; }
    glow(ctx, o.x, py, 30, col, .7); ctx.fillStyle = `rgb(${col})`; ctx.beginPath();
    if (o.kind === 'hp') { ctx.arc(o.x - 4, py - 3, 5, 0, 6.2832); ctx.arc(o.x + 4, py - 3, 5, 0, 6.2832); ctx.moveTo(o.x - 9, py - 1); ctx.lineTo(o.x, py + 10); ctx.lineTo(o.x + 9, py - 1); }
    else if (o.kind === 'relic') { ctx.moveTo(o.x, py - 10); ctx.lineTo(o.x + 8, py); ctx.lineTo(o.x, py + 10); ctx.lineTo(o.x - 8, py); }
    else { ctx.moveTo(o.x, py - 11); ctx.lineTo(o.x + 9, py - 1); ctx.lineTo(o.x + 4, py - 1); ctx.lineTo(o.x + 4, py + 9); ctx.lineTo(o.x - 4, py + 9); ctx.lineTo(o.x - 4, py - 1); ctx.lineTo(o.x - 9, py - 1); }
    ctx.closePath(); ctx.fill(); ell(ctx, o.x - 2, py - 3, 2, 2, '#ffffff');
  }
  if (playing) {                                   // 저절로 발동하는 공격 능력
    for (const f of G.fires) { const a = clamp(f.life, 0, 1), fl = Math.sin(t * 14 + f.ph) * 3; glow(ctx, f.x, f.y, 24, '255,110,30', .5 * a); ell(ctx, f.x, f.y - 3 - fl * .4, 6, 9 + fl, `rgba(255,130,40,${.8 * a})`); ell(ctx, f.x, f.y - 2, 3, 5, `rgba(255,230,140,${a})`); }
    const no = cnt('orbit') ? 1 + Math.floor(cnt('orbit') / 2) : 0;
    for (let i = 0; i < no; i++) { const an = G.time * (has('swarm') ? 6.4 : 3.2) + i * 6.2832 / no, ox = ball.x + Math.cos(an) * 36, oy = ball.y - ball.z * LIFT + Math.sin(an) * 30; glow(ctx, ox, oy, 18, '111,232,255', .7); ell(ctx, ox, oy, 5, 5, '#eaffff'); }
    for (const q of G.mines) { const on = q.arm <= 0, bl = on && Math.floor(t * 4 + q.ph) % 2; glow(ctx, q.x, q.y, 14, '255,120,40', on ? .5 : .2); ctx.fillStyle = '#0b0a12'; ctx.fillRect(q.x - 6, q.y - 5, 12, 10); ctx.fillStyle = '#5c586c'; ctx.fillRect(q.x - 5, q.y - 4, 10, 8); ctx.fillStyle = bl ? '#ff5a1a' : '#8a2a10'; ctx.fillRect(q.x - 2, q.y - 2, 4, 4); ctx.fillStyle = '#8d87a3'; for (const [ox, oy] of [[-7, -1], [5, -1], [-1, -7], [-1, 5]]) ctx.fillRect(q.x + ox, q.y + oy, 2, 2); }
    for (const a of G.axes) {                       // 도끼: 포물선으로 솟았다 떨어진다 (그림자는 바닥을 따라간다)
      const u = clamp(a.t / a.T, 0, 1), x = a.x0 + (a.x1 - a.x0) * u, y = a.y0 + (a.y1 - a.y0) * u, z = Math.sin(u * 3.1416) * 70, r = t * 16;
      ell(ctx, x, y, 7 - z * .04, 3, 'rgba(0,0,0,.4)'); ctx.strokeStyle = `rgba(255,236,140,${.5 * u})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(a.x1, a.y1, 30, 22, 0, 0, 6.2832); ctx.stroke();
      ctx.save(); ctx.translate(Math.round(x), Math.round(y - z)); ctx.rotate(Math.round(r / .7854) * .7854); ctx.fillStyle = '#6e4420'; ctx.fillRect(-1, -8, 3, 16); ctx.fillStyle = '#0b0a12'; ctx.fillRect(-8, -10, 10, 9); ctx.fillStyle = '#d8d4e6'; ctx.fillRect(-7, -9, 8, 7); ctx.fillStyle = '#fff'; ctx.fillRect(-7, -9, 2, 7); ctx.restore();
    }
    for (const b of G.blades) { glow(ctx, b.x, b.y, 18, '150,210,255', .6); ctx.save(); ctx.translate(Math.round(b.x), Math.round(b.y)); ctx.rotate(Math.round(t * 22 / .7854) * .7854); ctx.fillStyle = '#0b0a12'; ctx.fillRect(-11, -3, 22, 6); ctx.fillRect(-3, -11, 6, 22); ctx.fillStyle = '#9fd8ff'; ctx.fillRect(-10, -2, 20, 4); ctx.fillRect(-2, -10, 4, 20); ctx.fillStyle = '#fff'; ctx.fillRect(-2, -2, 4, 4); ctx.restore(); }
    if (G.frostFx) { const f = G.frostFx, u = 1 - f.t / .5; ctx.strokeStyle = `rgba(170,235,255,${1 - u})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(f.x, f.y, f.r * (.3 + .7 * u), f.r * .8 * (.3 + .7 * u), 0, 0, 6.2832); ctx.stroke(); glow(ctx, f.x, f.y, f.r, '150,220,255', .35 * (1 - u)); }
    if (G.novaFx) { const f = G.novaFx, u = 1 - f.t / .45; ctx.strokeStyle = `rgba(160,240,255,${1 - u})`; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(f.x, f.y, 130 * u + 4, 104 * u + 3, 0, 0, 6.2832); ctx.stroke(); ctx.strokeStyle = `rgba(255,255,255,${.7 * (1 - u)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(f.x, f.y, 100 * u + 2, 80 * u + 2, 0, 0, 6.2832); ctx.stroke(); }
    for (const s of G.missiles) { glow(ctx, s.x, s.y, 16, '190,130,255', .8); ell(ctx, s.x, s.y, 4, 4, '#f0e0ff'); if (rnd() < .6) parts.push({ x: s.x, y: s.y, vx: 0, vy: 0, g: 0, life: .25, max: .25, color: '#c08aff', size: 3, drag: 1 }); }
    if (G.boltFx && G.boltFx.t > 0) { const b = G.boltFx, a = b.t / .2; ctx.strokeStyle = `rgba(255,250,190,${a})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(b.x + (rnd() - .5) * 30, b.y - 320); for (let i = 1; i < 7; i++) ctx.lineTo(b.x + (rnd() - .5) * 26, b.y - 320 + i * 46); ctx.lineTo(b.x, b.y); ctx.stroke(); glow(ctx, b.x, b.y, 60, '255,250,190', a * .8); }
  }
  if (LV.sw) glow(ctx, LV.sw.x, LV.sw.y - 2, 22 + Math.sin(t * 4) * 5, LV.sw.on ? '120,255,120' : '255,70,60', LV.sw.on ? .3 : .75);
  for (const s of LV.secrets) if (!s.open && playing) {    // 가까이 가면 초록 자물쇠가 살짝 깜빡인다
    const sx = s.tx * T + 16, sy = s.ty * T + 16, d = Math.hypot(ball.x - sx, ball.y - sy); const show = DEV.on && DEV.secrets; if (d > 150 && !show) continue;
    const a = show ? .9 : (1 - d / 150) * (.3 + .3 * Math.sin(t * 6));
    ctx.fillStyle = `rgba(110,255,130,${a})`; ctx.fillRect(sx - 6, sy - 2, 12, 9);
    ctx.strokeStyle = `rgba(110,255,130,${a})`; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(sx, sy - 3, 4.5, 3.1416, 0); ctx.stroke();
    glow(ctx, sx, sy, 28, '110,255,130', a * .7);
  }
  if (LV.bossMon) drawBossFx(ctx, LV.bossMon, t);
  if (G.bossFx) {                                  // 보스 격파: 빛줄기와 번지는 고리
    const f = G.bossFx, a = clamp(1 - f.t / 3.2, 0, 1);
    ctx.fillStyle = `rgba(255,236,170,${a * .3})`;
    for (let i = 0; i < 14; i++) { const an = i / 14 * 6.2832 + f.t * 1.2, len = 120 + 260 * Math.min(1, f.t) * (.6 + .4 * Math.sin(i * 5.1)); ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(f.x + Math.cos(an - .08) * len, f.y + Math.sin(an - .08) * len); ctx.lineTo(f.x + Math.cos(an + .08) * len, f.y + Math.sin(an + .08) * len); ctx.fill(); }
    for (let i = 0; i < 4; i++) { const u = ((f.t * .9 + i * .25) % 1); ctx.strokeStyle = `rgba(255,${220 - i * 30},${120 + i * 30},${(1 - u) * a})`; ctx.lineWidth = 7 * (1 - u) + 2; ctx.beginPath(); ctx.ellipse(f.x, f.y, u * 260, u * 210, 0, 0, 6.2832); ctx.stroke(); }
    glow(ctx, f.x, f.y, 120, '255,240,200', a * .8);
  }
  for (let i = 0; i < 5; i++) {                    // 천천히 흘러가는 안개
    const fx = cam.x + ((hsh(i, 1, 90) * 1500 + t * (9 + i * 3)) % 1500) - 750, fy = cam.y + Math.sin(t * .11 + i * 2.1) * 220;
    glow(ctx, fx, fy, 190, THM(LV).fog, .045);
  }
  if (G.swing) {                                   // 타격 순간: 휘두른 궤적과 충격파
    const s = G.swing, u = clamp(s.t / .25, 0, 1);
    ctx.strokeStyle = `rgba(255,245,210,${(1 - u) * .9})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(s.x, s.y, 8 + u * (24 + s.p * 26), 0, 6.2832); ctx.stroke();
    ctx.lineWidth = 6 * (1 - u) + 1; ctx.beginPath(); ctx.arc(s.x - Math.cos(s.ang) * 4, s.y - Math.sin(s.ang) * 4, 17, s.ang + 3.1416 - 1.4 + u * 1.6, s.ang + 3.1416 + 1.4); ctx.stroke();
    glow(ctx, s.x, s.y, 30 + s.p * 34, '255,240,200', .55 * (1 - u));
  }
  for (const s of LV.shots) { glow(ctx, s.x, s.y, 30, '255,130,40', .7); ell(ctx, s.x, s.y, 6, 6, '#ffd24a'); ell(ctx, s.x, s.y, 3, 3, '#fff'); if (rnd() < .5) parts.push({ x: s.x, y: s.y, vx: (rnd() - .5) * 30, vy: (rnd() - .5) * 30, g: 0, life: .3, max: .3, color: '#ff7a2a', size: 3, drag: .9 }); }
  for (const m of LV.mons) if (m.heal) { ctx.strokeStyle = `rgba(140,255,140,${m.heal.t / .4})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(m.x, m.y - 6); ctx.lineTo(m.heal.x, m.heal.y); ctx.stroke(); glow(ctx, m.heal.x, m.heal.y, 26, '140,255,140', .6); }
  for (const m of LV.mons) if (m.type === 'statue' && vis(m.x, m.y)) glow(ctx, m.x, m.y, 26 + clamp(1 - m.fire / .8, 0, 1) * 30, '255,120,40', .4);
  if (LV.theme === 'magma') {
    if (rnd() < .3) { const x = Math.floor(cam.x / T + (rnd() - .5) * 30), y = Math.floor(cam.y / T + (rnd() - .5) * 18); if (LV.g[y] && LV.g[y][x] === 'o') parts.push({ x: x * T + rnd() * T, y: y * T + rnd() * T, vx: 0, vy: -30 - rnd() * 30, g: 0, life: 1, max: 1, color: '#ffb030', size: 3, drag: .99 }); }
    const x0 = Math.max(0, Math.floor((cam.x - hw) / T)), x1 = Math.min(LV.cols - 1, Math.floor((cam.x + hw) / T)), y0 = Math.max(0, Math.floor((cam.y - hh) / T)), y1 = Math.min(LV.rows - 1, Math.floor((cam.y + hh) / T));
    for (let y = y0; y <= y1; y++) for (let x = x0 + ((y + x0) & 1); x <= x1; x += 2) if (LV.g[y][x] === 'o') glow(ctx, x * T + 16, y * T + 16, 44, '255,90,20', .16 + Math.sin(t * 2 + x * 1.7 + y) * .05);
  }
  if (G.arcFx && G.arcFx.t > 0) { const a = G.arcFx; ctx.strokeStyle = `rgba(255,245,160,${a.t / .18})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(a.x0, a.y0); for (let i = 1; i < 5; i++) ctx.lineTo(a.x0 + (a.x1 - a.x0) * i / 5 + (rnd() - .5) * 16, a.y0 + (a.y1 - a.y0) * i / 5 + (rnd() - .5) * 16); ctx.lineTo(a.x1, a.y1); ctx.stroke(); }
  if (G.meteorFx && G.meteorFx.t > 0) { const m = G.meteorFx, u = 1 - m.t / .35; ctx.strokeStyle = `rgba(255,160,60,${1 - u})`; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(m.x, m.y, u * 70 + 1, u * 56 + 1, 0, 0, 6.2832); ctx.stroke(); }
  if (G.sink) {                                   // 홀인 연출
    const s = G.sink, st = s.t;
    for (let i = 0; i < 4; i++) { const u = (st - i * .14) / .95; if (u <= 0 || u >= 1) continue; ctx.strokeStyle = `rgba(255,${200 - i * 20},${90 + i * 30},${(1 - u) * .9})`; ctx.lineWidth = 8 * (1 - u) + 2; ctx.beginPath(); ctx.ellipse(s.x, s.y, u * 190, u * 150, 0, 0, 6.2832); ctx.stroke(); }
    if (st < 1.7) {
      const a = Math.min(1, st * 7) * (1 - st / 1.7), wv = 20 + Math.sin(st * 20) * 3;
      const g = ctx.createLinearGradient(0, s.y, 0, s.y - 420); g.addColorStop(0, `rgba(255,225,130,${a})`); g.addColorStop(.6, `rgba(255,170,60,${a * .45})`); g.addColorStop(1, 'rgba(255,150,40,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(s.x - wv * .5, s.y); ctx.lineTo(s.x - wv * 1.5, s.y - 420); ctx.lineTo(s.x + wv * 1.5, s.y - 420); ctx.lineTo(s.x + wv * .5, s.y); ctx.fill();
      ctx.fillStyle = `rgba(255,255,240,${a * .9})`; ctx.fillRect(s.x - 3, s.y - 400, 6, 400);
      ctx.fillStyle = `rgba(255,215,110,${a * .28})`;
      for (let i = 0; i < 12; i++) { const an = i / 12 * 6.2832 + st * 1.4, len = 80 + 200 * Math.min(1, st * 2.5) * (.6 + .4 * Math.sin(i * 7.3)); ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x + Math.cos(an - .07) * len, s.y + Math.sin(an - .07) * len * .8); ctx.lineTo(s.x + Math.cos(an + .07) * len, s.y + Math.sin(an + .07) * len * .8); ctx.fill(); }
      glow(ctx, s.x, s.y, 60, '255,230,160', a);
    }
    if (st < .9 && rnd() < .9) burst(s.x, s.y, ['#ffd24a', '#fff3b0', '#ff5aa8', '#5ad1ff'], 4, 260, { up: 300, g: 600, life: 1.1, size: 4, drag: .975 });
  }
  for (const p of parts) { ctx.globalAlpha = clamp(p.life / p.max * 1.4, 0, 1); ctx.fillStyle = p.color; const s = Math.max(2, Math.round(p.size / 2) * 2); ctx.fillRect(Math.round(p.x / 2) * 2 - s / 2, Math.round(p.y / 2) * 2 - s / 2, s, s); }
  ctx.globalAlpha = 1;
  // 바람 줄기
  scrTf();
  for (let i = 0; i < 28; i++) {                   // 빛 속에 떠다니는 먼지
    const sx = ((hsh(i, 1, 50) * (VW + 40) + t * (5 + hsh(i, 2, 50) * 9) + Math.sin(t * .5 + i) * 14 - cam.x * .35) % (VW + 40) + VW + 40) % (VW + 40) - 20;
    const sy = ((hsh(i, 3, 50) * VH - t * (3 + hsh(i, 4, 50) * 6) - cam.y * .35) % VH + VH) % VH;
    ctx.fillStyle = `rgba(255,232,190,${.1 + .1 * Math.sin(t * 1.7 + i * 2.3)})`; ctx.fillRect(Math.round(sx / 2) * 2, Math.round(sy / 2) * 2, 2, 2);
  }
  if (playing && LV.wind.str) {                    // 바람이 셀수록 줄기가 많고 길고 빠르다
    const ws = LV.wind.str, wx = Math.cos(LV.wind.ang), wy = Math.sin(LV.wind.ang), len = 12 + ws * 6, spd = 3 + ws * 1.8;
    for (let i = 0; i < (ws > 5 ? 2 : 1); i++) if (rnd() < ws * .07 * FK) streaks.push({ x: rnd() * VW, y: 50 + rnd() * (VH - 120), life: .9, max: .9, w: rnd() < .3 ? 4 : 2 });
    for (const s of streaks) { const a = Math.sin(s.life / s.max * 3.14) * (.1 + ws * .025); ctx.lineWidth = s.w; ctx.strokeStyle = `rgba(190,225,255,${a})`; ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x - wx * len, s.y - wy * len); ctx.stroke(); s.x += wx * spd * FK; s.y += wy * spd * FK; }
    if (ws >= 5 && rnd() < (ws - 4) * .08) parts.push({ x: cam.x + (rnd() - .5) * VW, y: cam.y + (rnd() - .5) * VH, vx: wx * (160 + ws * 30), vy: wy * (160 + ws * 30), g: 0, life: .8, max: .8, color: '#8d87a3', size: 2, drag: 1 });
    if (ws >= 4 && rnd() < .004 * ws) noise(1.4, .012 * ws, 300, 700, 'bandpass');
  }
  ctx.globalCompositeOperation = 'source-over';

  // 화면 밖 홀컵 방향 표시, 번쩍임
  scrTf();
  if (playing && !G.sink) {
    const nav = (wx, wy, col, r) => {                                                       // 화면 밖에 있으면 가장자리에 방향 화살표
      const [sx, sy] = w2s(wx, wy); if (!(sx < 0 || sy < HUD_T + 4 || sx > VW || sy > VH - HUD_B - 4)) return;
      const cx = VW / 2, cy = VH / 2, an = Math.atan2(sy - cy, sx - cx), k = Math.min((VW / 2 - 34) / Math.abs(Math.cos(an) || 1e-6), (VH / 2 - Math.max(HUD_T, HUD_B) - 20) / Math.abs(Math.sin(an) || 1e-6));
      ctx.save(); ctx.translate(cx + Math.cos(an) * k, cy + Math.sin(an) * k); ctx.rotate(an); const q = r / 16;
      ctx.fillStyle = 'rgba(8,7,12,.8)'; ctx.beginPath(); ctx.arc(0, 0, r, 0, 6.2832); ctx.fill();
      ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(12 * q, 0); ctx.lineTo(-6 * q, -9 * q); ctx.lineTo(-1 * q, 0); ctx.lineTo(-6 * q, 9 * q); ctx.closePath(); ctx.fill(); ctx.restore();
    };
    for (const m of LV.mons) if (m.elite && !m.dead && m.hp > 0) nav(m.x, m.y, Math.sin(G.time * 5) > 0 ? '#c88cff' : '#9a5cf0', 15);   // 엘리트: 보라색
    nav(hx, hy, '#f0c552', 16);                                                              // 홀컵: 금색
  }
  if (G.flash > 0) { ctx.fillStyle = `rgba(255,240,200,${G.flash * .55})`; ctx.fillRect(0, 0, VW, VH); }
  const vg = ctx.createRadialGradient(VW / 2, VH / 2, VH * .4, VW / 2, VH / 2, VW * .62); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.55)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, VW, VH);
  if (CFG.light && CFG.bloom) bloom();
  drawAim();
  if (CFG.dither) post();
  drawMini(); renderBoss(); renderSkill();
}
