'use strict';
// 로그퍼트 — 체력 · 경험치 · 샷 · 층 돌파 · 보상 고르기
// ───────── 체력 · 경험치 ─────────
function heal(n) { if (has('blood')) n *= 2; if (n <= 0 || G.hp >= G.maxHp) return; const b = G.hp; G.hp = Math.min(G.maxHp, G.hp + n); floatText(ball.x, ball.y - 22, '+' + Math.round(G.hp - b), '#8ee06a'); renderStats(); }
function hurt(n, kind) {
  if (G.state !== 'play' || G.sink || (DEV.on && DEV.god)) return;
  if (G.invT > 0) { floatText(ball.x, ball.y - 22, '막음!', '#d8d4e6'); snd(700, .06, 'triangle', .05); return; }   // 레온: 수호의 방패
  if (kind === 'mon') n = Math.max(1, n - G.def - cnt('thorn'));
  if (kind === 'env' && cnt('windbreak')) n = Math.max(1, Math.round(n * (1 - .1 * cnt('windbreak'))));
  if (HERO().grit && G.hp <= G.maxHp * .3) n = Math.ceil(n / 2);   // 레온: 불굴
  if (HERO().rage) G.rageT = 5;                                    // 그림: 분노
  if (kind === 'env' && has('thick')) n = Math.ceil(n / 2);
  if (kind === 'tired' && has('grit')) n = Math.ceil(n / 2);
  if (kind !== 'tired' && has('ward') && !G.wardUsed) { G.wardUsed = true; floatText(ball.x, ball.y - 22, '막음!', '#f0c552'); snd(700, .1, 'triangle', .06); return; }
  G.hp -= n; G.shake = Math.max(G.shake, .2);
  floatText(ball.x, ball.y - 22, '-' + n, kind === 'tired' ? '#c9a0ff' : '#ff5a4a');
  const st = $('stage'); st.classList.remove('hurt'); void st.offsetWidth; st.classList.add('hurt');
  snd(110, .14, 'sawtooth', .07, -40);
  if (has('firstaid') && !G.aidUsed && G.hp > 0 && G.hp < G.maxHp * .3) { G.aidUsed = true; toast('응급 상자', '체력 +30', 2000); heal(30); }
  if (G.hp <= 0) {
    if (has('phoenix') && !G.phoenixUsed) { G.phoenixUsed = true; G.hp = 50; toast('불사조 깃털이 타올랐다', '체력 50으로 부활'); burst(ball.x, ball.y, ['#ff8a3a', '#ffd24a', '#fff'], 60, 260, { life: 1, up: 100 }); chord([392, 523, 784]); }
    else { G.hp = 0; renderStats(); gameOver(); return; }
  }
  renderStats();
}
function gainXp(n, x, y) {
  n = Math.round(n * (1 + .15 * cnt('scholar')) * (LV.xpMul || 1));
  G.xp += n; if (x !== undefined) floatText(x, y - 14, '+' + n + ' XP', '#6fe8ff');
  while (G.xp >= need()) { G.xp -= need(); G.lv++; G.pending++; levelNova(); }
  renderStats();
}
function levelNova() {                           // 레벨업: 주변 적을 밀쳐내며 피해 (20 + 0.2 × 레벨)
  if (G.state !== 'play') return;
  const d = 20 + .2 * G.lv, R0 = 130; G.novaFx = { x: ball.x, y: ball.y, t: .45 }; G.shake = Math.max(G.shake, .25); G.flash = Math.max(G.flash, .35);
  burst(ball.x, ball.y, ['#6fe8ff', '#eaffff', '#c08aff'], 50, 320, { life: .6, size: 4 }); chord([523, 784, 1047], .05, .2); noise(.3, .08, 2000, 300);
  for (const m of LV.mons.slice()) { const dx = m.x - ball.x, dy = m.y - ball.y, l = Math.hypot(dx, dy) || 1; if (m.dead || l > R0 + m.r) continue; NOVA = true; hitMonster(m, d, false); NOVA = false; if (!m.dead && !m.boss) knock(m, dx / l, dy / l, 420); }
}
let NOVA = false;
function hitMonster(m, d, chainOk = true) {
  if (m.dead) return;
  if (!DIRECT && !NOVA && has('autoamp')) d *= 1.3;
  if (!DIRECT && !NOVA && HERO().auto) d *= HERO().auto;   // 볼트: 마력
  if (m.boss) { if (m.jz > 12) return; d *= DIRECT ? (m.st === 'stun' ? 1.5 : 1) : .3; }
  d = Math.max(1, Math.round(d));
  if (has('execute') && !m.boss && m.hp > d && m.hp - d <= m.max * .3) { d = Math.ceil(m.hp); floatText(m.x, m.y - 42, '처형!', '#ff5a5a'); }
  m.hp -= d; m.hurtT = .22;
  floatText(m.x, m.y - 18, String(d), '#ffe08a'); burst(m.x, m.y, ['#fff', '#ffe08a'], 6, 120, { life: .3 });
  if (chainOk && has('arc')) {
    const o = LV.mons.filter(q => q !== m && !q.dead && Math.hypot(q.x - m.x, q.y - m.y) < 170).sort((a, b) => Math.hypot(a.x - m.x, a.y - m.y) - Math.hypot(b.x - m.x, b.y - m.y))[0];
    if (o) { G.arcFx = { x0: m.x, y0: m.y, x1: o.x, y1: o.y, t: .18 }; hitMonster(o, d * .25 * cnt('arc'), false); }
  }
  if (m.hp <= 0) killMonster(m);
  else snd(220, .06, 'square', .05);
}
function killMonster(m) {
  m.dead = true; G.kills++; metaAdd('kills');
  if (m.boss) bossDown(m);
  const col = MCOL[m.type] ? MCOL[m.type].slice(0, 2) : m.type === 'bat' ? ['#b08ae0', '#5a3a90'] : ['#b9b4c8', '#ff8a3a'];
  noise(.18, .08, 900, 150);
  burst(m.x, m.y, col, 26, 200, { life: .6, size: 4 }); snd(330, .12, 'square', .06, -200); G.shake = Math.max(G.shake, .12);
  for (let i = 0; i < 3; i++) LV.orbs.push({ x: m.x + (rnd() - .5) * 26, y: m.y + (rnd() - .5) * 26, v: Math.ceil(m.xp / 3), ph: rnd() * 6 });
  if (has('healorb') && rnd() < .3) LV.orbs.push({ x: m.x, y: m.y, v: 0, heal: 8, ph: 0 });
  if (has('vamp')) heal(2 * cnt('vamp'));
  if (CHR().leech) heal(CHR().leech + (G.syn && G.hero === 'grim' ? 3 : 0));
  LV.orbs.push({ x: m.x + (rnd() - .5) * 20, y: m.y + (rnd() - .5) * 20, v: 0, gold: Math.ceil(m.xp / 2) + (m.elite ? 30 : 0), ph: rnd() * 6 });   // 골드
  if (m.elite) {                                   // 엘리트: 열쇠를 가진 한 마리를 잡으면 그 자리에서 봉인이 풀린다. 유물은 열쇠 엘리트가 꼭, 나머지는 가끔 떨어뜨린다
    const key = m.key && LV.sealed && !LV.bossMon, relic = key || rnd() < .25;
    if (relic) LV.loot.push({ x: m.x, y: m.y, kind: 'relic', ph: 0 });
    if (key) { LV.sealed = false; G.flash = .6; toast('열쇠 획득!', '열쇠를 가진 엘리트였다 — 홀컵의 봉인이 풀렸다', 3200); burst(LV.hole.x, LV.hole.y, ['#ffd24a', '#ffffff', '#c08aff'], 60, 260, { life: .9, up: 120, g: 300 }); noise(.3, .1, 2500, 600, 'bandpass'); renderHUD(); }
    else toast('엘리트 격파!', (relic ? '유물을 떨어뜨렸다' : '골드를 떨어뜨렸다') + (LV.sealed && !LV.bossMon ? ' · 열쇠는 다른 엘리트에게 있다' : ''), 2400);
    burst(m.x, m.y, ['#c08aff', '#ff7ab8', '#ffffff'], 50, 300, { life: .9, size: 4 }); chord([523, 784, 1047], .07);
  }
  if (has('haste') && ball.moving) { ball.vx *= 1.3; ball.vy *= 1.3; }
  if (m.type === 'big') for (const s of [-1, 1]) LV.mons.push(mkMon('mini', m.x + s * 12, m.y + (rnd() - .5) * 10, LV.idx, { inv: .4 }));   // 갈라지는 슬라임
  if (m.type === 'bomber') explode(m, false);     // 쓰러뜨린 폭탄은 주변 몬스터만 휩쓴다
  if (has('boom')) { burst(m.x, m.y, ['#ffb030', '#ff5a1a'], 30, 260, { life: .5, size: 4 }); for (const q of LV.mons) if (!q.dead && Math.hypot(q.x - m.x, q.y - m.y) < (70 + 8 * cnt('boom')) * (has('nova') ? 1.6 : 1)) hitMonster(q, atk() * (.3 + .2 * cnt('boom')) * (has('nova') ? 2 : 1), false); }
}

function newRun(dev, rush) {
  DEV.on = !!dev; G.rush = !!rush;
  const mapMode = !dev && !rush; G.map = mapMode ? genMap() : null;
  G.total = rush ? BOSSES.length : HOLES;
  G.levels = rush ? BOSSES.map((_, i) => buildLevel(HOLES - 1, null, { size: [2, 1], tier: i, rush: true, theme: i === 1 ? 'magma' : 'crypt' }))   // 보스 러시: 보스 셋과 차례로
    : mapMode ? [] : Array.from({ length: HOLES }, (_, i) => buildLevel(i, dev && DEV.room >= 0 ? DEV.room : null));
  if (rush) G.levels.forEach((l, i) => { l.wind.str = Math.min(l.wind.str, 2 + i); });
  if (dev && DEV.noMon) for (const l of G.levels) { l.mons = []; l.bossMon = null; l.sealed = false; }
  Object.assign(G, { hole: dev ? DEV.floor : 0, ab: {}, balls: ['brake'], armed: -1, club: 0, hp: 100, maxHp: 100, atk: 10, def: 0, lv: rush ? 4 : 1, xp: 0, pending: rush ? 3 : 0, kills: 0, phoenixUsed: false, rerolls: rush ? 4 : 2, spin: { x: 0, y: 0 }, slow: 0, bossFx: null, gold: 0, char: 'std', shop: null, inShop: false, hero: null, syn: false, rageT: 0, story: null, skCd: 0, invT: 0, frenzyT: 0, skFx: 0, pierceNext: false, eaten: null });
  if (CFG.autoFs && !document.fullscreenElement && document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => { });
  if (mapMode) { G.state = 'map'; G.paused = true; G.strokes = 0; document.body.classList.add('playing'); renderHUD(); } else loadHole();
  startMusic(); renderSpin();
  if (dev) { applyChar(CHARS[DEV.char] || CHARS[0]); renderHUD(); } else { G.offers = null; showTavern(null); }   // 여관에서 모험가와 공을 고르고, 이야기를 듣고, 시작 능력을 고른다
}
function loadHole() {
  LV = G.levels[G.hole];
  Object.assign(ball, { x: LV.start.x, y: LV.start.y, z: 0, vx: 0, vy: 0, vz: 0, moving: false, lowT: 0, tp: 0, trail: [] });
  lastRest = { x: ball.x, y: ball.y };
  Object.assign(G, { strokes: 0, club: 0, chip: false, swing: null, missiles: [], fires: [], boltFx: null, boltT: 1, missT: 1, axeT: 1.5, bladeT: 2, frostT: 2.5, axes: [], blades: [], mines: [], frostFx: null, novaFx: null, aidUsed: false, mode: null, relicDue: false, featherUsed: false, wardUsed: false, shot: {}, aim: null, fall: null, sink: null, armed: -1, over: false, paused: false, grace: 3, spikeCd: 0 });
  parts = []; streaks = []; cam.px = cam.py = 0; cam.x = ball.x; cam.y = ball.y; cam.z = 1;
  paintLevel(); G.state = 'play'; hideOverlay(); document.body.classList.add('playing'); renderHUD();
  const big = LV.w > VW + 40 || LV.h > VH + 40;
  toast(G.rush ? `보스 러시 ${G.hole + 1} / ${G.total}` : LV.bossMon ? '최하층 — 보스가 기다린다' : (G.map ? (G.map.cur.row + 1) + '단계 · ' + nodeInfo(G.map.cur).name : (G.hole + 1) + '층'), LV.bossMon ? '홀컵이 봉인돼 있다. 보스를 쓰러뜨려 열쇠를 얻자 · 타수 무제한' : LV.duel ? '녹스와의 대결 — 보라색 공이 녹스다. 같은 홀컵에 먼저 넣는 쪽이 이긴다' : LV.trial ? `타수 시련 — 몬스터는 없다. ${LV.trial.limit}타 안에 넣어라 (넘기면 실패)` : LV.sealed ? '엘리트가 홀컵을 봉인했다 — 왕관 쓴 엘리트 가운데 하나가 열쇠를 갖고 있다' : LV.route ? ROUTE(LV.route).name + ' — ' + ROUTE(LV.route).d.replace('<br>', ' · ') : THM(LV).name + (big ? ' — 넓은 층이다. 휠을 굴려 전체 지도를 보자' : ''), 2600);
  G.slow = 0; G.bossFx = null; G.lipT = 0; G.cupHit = 0; G.cd = 0; G.queue = null; G.cine = null; G.tilt = 0; G.eaten = null; G.invT = 0; G.frenzyT = 0; G.pierceNext = false; $('stage').classList.remove('cine');
}

function clubSpeed(p) {
  const c = CLUBS[G.club];
  const max = c.max * (c.id === 'putter' ? 1 + .1 * cnt('glove') : c.id === 'driver' ? 1 + .1 * cnt('long') + (HERO().drive || 0) : 1);
  return max * (.12 + .88 * p) * (CHR().pow || 1);
}
function fire(a) {
  const id = armedId(), club = CLUBS[G.club], sp = G.spin;
  if (id) { G.balls.splice(G.armed, 1); G.armed = -1; }
  G.strokes++; G.over = false; cam.px = cam.py = 0; G.cd = G.cdMax = cdTime(); G.queue = null;
  ball.vx = a.nx * a.speed; ball.vy = a.ny * a.speed; ball.vz = a.speed * club.loft * (1 - .3 * sp.y); ball.z = 0; ball.moving = true; ball.lowT = 0;
  G.shot = { active: true, pierceS: !!G.pierceNext, club: club.id, ghost: id === 'ghost', bomb: id === 'bomb' || DBG, brake: id === 'brake', bounces: 0, landed: false, spin: { x: sp.x, y: sp.y }, from: { x: ball.x, y: ball.y } };
  G.pierceNext = false;
  // 타격 이펙트: 휘두른 궤적, 충격파, 앞으로 튀는 불티, 흙먼지
  const ang = Math.atan2(a.ny, a.nx);
  G.swing = { x: ball.x, y: ball.y, ang, t: 0, p: a.p };
  for (let i = 0; i < 8 + a.p * 18; i++) { const an = ang + (rnd() - .5) * 1.1, s = (60 + rnd() * 300) * (.4 + a.p), life = .25 + rnd() * .25; parts.push({ x: ball.x, y: ball.y, vx: Math.cos(an) * s, vy: Math.sin(an) * s, g: 0, life, max: life, color: pick(['#ffffff', '#ffe9a8', '#c9c3da']), size: 2 + rnd() * 3, drag: .86 }); }
  burst(ball.x, ball.y, ['#8d87a3', '#5c586c'], 8, 70, { life: .5 });
  if (club.loft) G.shake = Math.max(G.shake, .06 + .12 * a.p);
  noise(.16, .07 + .05 * a.p, club.loft ? 3000 : 1400, 300, 'bandpass'); snd(club.loft ? 200 : 150, .07, 'square', .06, -80);
  if (club.id === 'driver') snd(90, .12, 'sine', .1, -30);
  if (cnt('pulse')) {                              // 충격파
    const L = cnt('pulse'), r = (60 + 15 * L) * (has('nova') ? 2 : 1); G.meteorFx = { x: ball.x, y: ball.y, t: .35 };
    for (const m of LV.mons) if (!m.dead && Math.hypot(m.x - ball.x, m.y - ball.y) < r + m.r) hitMonster(m, atk() * (.45 + .2 * L), false);
  }
  if (G.strokes > LV.par && !LV.trial && !LV.duel) hurt(2, 'tired');
  renderHUD();
}

function startFall() {
  G.fall = { t: 0 }; G.shake = .3;
  const lava = LV.theme === 'magma';
  snd(260, .5, 'sawtooth', .05, -220);
  if (lava) burst(ball.x, ball.y, ['#ffb030', '#ff5a1a', '#fff0a0'], 26, 160, { up: 80, g: 300, life: .7, size: 4 });
  if (THM(LV).pit === 'water') { burst(ball.x, ball.y, ['#9fe8ff', '#4aa3d8', '#ffffff'], 26, 170, { up: 110, g: 380, life: .7, size: 3 }); noise(.3, .08, 1800, 400, 'bandpass'); }
  if (has('feather') && !G.featherUsed) { G.featherUsed = true; toast('깃털 부적이 추락을 막아줬다'); }
  else hurt(THM(LV).dmg, 'env');
}
function endFall() {
  G.fall = null; G.shot = {};
  Object.assign(ball, { x: lastRest.x, y: lastRest.y, z: 0, vx: 0, vy: 0, vz: 0, moving: false, lowT: 0, trail: [] });
  renderHUD(); trialCheck();
}
function stopBall() {
  ball.vx = ball.vy = ball.vz = 0; ball.z = 0; ball.moving = false; ball.lowT = 0;
  if (tileAt(LV, ball.x, ball.y) === 'o') { startFall(); return; }
  lastRest = { x: ball.x, y: ball.y }; G.shot = {};
  if (cnt('mine') && LV.mons.some(m => !m.dead) && !G.mines.some(q => Math.hypot(q.x - ball.x, q.y - ball.y) < 30)) { G.mines.push({ x: ball.x, y: ball.y, arm: .6, ph: rnd() * 6 }); if (G.mines.length > 4) G.mines.shift(); snd(300, .05, 'square', .04); }
  trialCheck();
  if (LV.sealed && Math.hypot(LV.hole.x - ball.x, LV.hole.y - ball.y) < capR() + 6) toast('봉인된 홀컵', LV.bossMon ? '보스를 쓰러뜨리고 열쇠를 주워야 열린다' : '열쇠를 가진 엘리트를 쓰러뜨려야 열린다', 2400);
  renderHUD();
}

function grantAbility(a) {
  G.ab[a.id] = cnt(a.id) + 1;
  for (const [p, q, f] of FUSE) if (cnt(p) >= ABL && cnt(q) >= ABL && !has(f)) {   // 조합 완성
    G.ab[f] = 1; const F = byId(AB, f);
    setTimeout(() => { got(F); banner('조합!', F.name); G.flash = .8; chord([392, 523, 659, 784, 1047, 1319, 1568], .06, .25); noise(.6, .1, 6000, 1500, 'highpass'); renderHUD(); }, 350);
  }
  if (a.id === 'heart') { G.maxHp += 25; G.hp = Math.min(G.maxHp, G.hp + 25); }
  else if (a.id === 'sword') G.atk += 5;
  else if (a.id === 'shield') G.def += 2;
}
const ABMAX = 7;
const abPool = kind => { const full = kind === 'ab' && AB.filter(a => a.kind === 'ab' && has(a.id)).length >= ABMAX; return AB.filter(a => a.kind === kind && cnt(a.id) < a.max && (!full || has(a.id))); };   // 능력은 7개까지. 다 차면 가진 능력의 강화만 나온다
// 고를 카드 뽑기: 이미 가진 능력은 다른 능력보다 2.5배 자주 나온다
function drawPool(pool, n) { const p = pool.slice(), out = []; while (p.length && out.length < n) { const w = p.map(a => a.kind === 'ab' && has(a.id) ? 2.5 : 1); let r = rnd() * w.reduce((x, y) => x + y, 0), i = 0; while (i < p.length - 1 && (r -= w[i]) > 0) i++; out.push(p.splice(i, 1)[0]); } return out; }
function nearestMon(x, y, r) { let best = null, bd = r; for (const m of LV.mons) { if (m.dead) continue; const d = Math.hypot(m.x - x, m.y - y); if (d < bd) { bd = d; best = m; } } return best; }
// 저절로 발동하는 공격 능력들
function autoAttacks(dt) {
  const A = atk();
  let L = cnt('orbit');
  if (L) {
    const n = 1 + Math.floor(L / 2);
    for (let i = 0; i < n; i++) {
      const an = G.time * (has('swarm') ? 6.4 : 3.2) + i * 6.2832 / n, ox = ball.x + Math.cos(an) * 36, oy = ball.y + Math.sin(an) * 30;
      for (const m of LV.mons) if (!m.dead && !(m.oc > 0) && Math.hypot(m.x - ox, m.y - oy) < m.r + 8) { m.oc = .5; hitMonster(m, A * (.35 + .12 * L), false); if (has('swarm') && !m.dead) G.missiles.push({ x: ox, y: oy, m, life: 2.2, dmg: A * .4 }); }
    }
  }
  for (const m of LV.mons) { if (m.oc > 0) m.oc -= dt; if (m.fc > 0) m.fc -= dt; }
  L = cnt('bolt');
  if (L) {
    G.boltT -= dt;
    if (G.boltT <= 0) { const m = nearestMon(ball.x, ball.y, 210); if (m) { G.boltT = 3 - .4 * L; G.boltFx = { x: m.x, y: m.y, t: .2 }; hitMonster(m, A * (.6 + .25 * L), false); if (has('storm')) for (const q of LV.mons.filter(q => !q.dead && q !== m && Math.hypot(q.x - ball.x, q.y - ball.y) < 260).slice(0, 2)) { hitMonster(q, A * (.6 + .25 * L), false); burst(q.x, q.y, ['#fff08a', '#ffffff'], 16, 220, { life: .3 }); } noise(.22, .09, 5000, 300, 'highpass'); G.shake = Math.max(G.shake, .1); } else G.boltT = .3; }
  }
  L = cnt('missile');
  if (L) {
    G.missT -= dt;
    if (G.missT <= 0) { const m = nearestMon(ball.x, ball.y, 270); if (m) { G.missT = 2.4 - .35 * L; G.missiles.push({ x: ball.x, y: ball.y - ball.z * LIFT, m, life: 2.2, dmg: A * (.45 + .2 * L) }); snd(700, .08, 'triangle', .04, 400); } else G.missT = .3; }
  }
  for (const s of G.missiles) {
    if (!s.m || s.m.dead) { s.m = nearestMon(s.x, s.y, 300); if (!s.m) { s.life = 0; continue; } }
    const dx = s.m.x - s.x, dy = s.m.y - s.y, d = Math.hypot(dx, dy) || 1;
    s.x += dx / d * 340 * dt; s.y += dy / d * 340 * dt; s.life -= dt;
    if (d < s.m.r + 7) { hitMonster(s.m, s.dmg, false); s.life = 0; }
  }
  if (G.missiles.length) G.missiles = G.missiles.filter(s => s.life > 0);
  L = cnt('trail');
  if (L && ball.moving && grounded() && Math.hypot(ball.vx, ball.vy) > 120) { const f = G.fires[G.fires.length - 1]; if (!f || Math.hypot(f.x - ball.x, f.y - ball.y) > 26) G.fires.push({ x: ball.x, y: ball.y, life: 1.5 + .4 * L, ph: rnd() * 6 }); }
  if (G.fires.length) {
    for (const f of G.fires) { f.life -= dt; for (const m of LV.mons) if (!m.dead && !(m.fc > 0) && Math.hypot(m.x - f.x, m.y - f.y) < m.r + 14) { m.fc = .4; hitMonster(m, A * (.2 + .07 * Math.max(1, L)), false); } }
    G.fires = G.fires.filter(f => f.life > 0);
  }
  L = cnt('axe');                                  // 도끼 투척: 포물선으로 날아가 떨어진 자리에 범위 피해
  if (L) {
    G.axeT -= dt;
    if (G.axeT <= 0) { const m = nearestMon(ball.x, ball.y, 280); if (m) { G.axeT = 3.4 - .45 * L; const n = has('tempest') ? 3 : 1, near = LV.mons.filter(q => !q.dead && q !== m && Math.hypot(q.x - ball.x, q.y - ball.y) < 300);
      for (let i = 0; i < n; i++) { const tg = i ? (near[i - 1] || { x: m.x + (i === 1 ? -46 : 46), y: m.y + 20 }) : m; G.axes.push({ x0: ball.x, y0: ball.y, x1: tg.x, y1: tg.y, t: 0, T: .75, dmg: A * (.9 + .3 * L) }); }
      snd(240, .1, 'triangle', .05, 200); } else G.axeT = .3; }
  }
  for (const a of G.axes) {
    a.t += dt; if (a.t < a.T) continue; a.done = true; G.meteorFx = { x: a.x1, y: a.y1, t: .25 }; burst(a.x1, a.y1, ['#d8d4e6', '#8d87a3', '#ffe08a'], 16, 200, { life: .35 }); noise(.12, .07, 1200, 200); G.shake = Math.max(G.shake, .08);
    for (const m of LV.mons) if (!m.dead && Math.hypot(m.x - a.x1, m.y - a.y1) < 36 + m.r) hitMonster(m, a.dmg, false);
  }
  if (G.axes.length) G.axes = G.axes.filter(a => !a.done);
  L = cnt('blade');                                // 회전 칼날: 나갔다 돌아오며 지나간 몬스터를 벤다
  if (L) {
    G.bladeT -= dt;
    if (G.bladeT <= 0) { const m = nearestMon(ball.x, ball.y, 240); if (m) { G.bladeT = 4 - .45 * L; const an = Math.atan2(m.y - ball.y, m.x - ball.x); for (const d of has('tempest') ? [0, 3.1416] : [0]) G.blades.push({ an: an + d, t: 0, T: 1.3, x: ball.x, y: ball.y, dmg: A * (.4 + .15 * L), hit: new Map() }); snd(900, .1, 'sawtooth', .03, -500); } else G.bladeT = .3; }
  }
  for (const b of G.blades) {
    b.t += dt; const u = b.t / b.T, d = Math.sin(Math.min(1, u) * 3.1416) * 170; b.x = ball.x + Math.cos(b.an) * d; b.y = ball.y + Math.sin(b.an) * d;
    for (const m of LV.mons) if (!m.dead && Math.hypot(m.x - b.x, m.y - b.y) < m.r + 12 && !(b.hit.get(m) > b.t)) { b.hit.set(m, b.t + .45); hitMonster(m, b.dmg, false); }
  }
  if (G.blades.length) G.blades = G.blades.filter(b => b.t < b.T);
  L = Math.max(1, cnt('mine'));                    // 함정 지뢰: 몬스터가 밟으면 터진다
  for (const q of G.mines) {
    if (q.arm > 0) { q.arm -= dt; continue; }
    if (!LV.mons.some(m => !m.dead && Math.hypot(m.x - q.x, m.y - q.y) < m.r + 12)) continue;
    q.done = true; const r = 56 + 6 * L; G.meteorFx = { x: q.x, y: q.y, t: .35 }; burst(q.x, q.y, ['#ffb030', '#ff5a1a', '#fff0a0'], 34, 280, { life: .5, size: 4 }); noise(.25, .1, 900, 120); G.shake = Math.max(G.shake, .18);
    for (const m of LV.mons) if (!m.dead && Math.hypot(m.x - q.x, m.y - q.y) < r + m.r) { hitMonster(m, A * (1 + .4 * L), false); if (has('glacier') && !m.dead && !m.boss) m.stun = Math.max(m.stun || 0, 1.5); }
  }
  if (G.mines.length) G.mines = G.mines.filter(q => !q.done);
  L = cnt('frost');                                // 서리 고리: 주변을 잠깐 얼린다
  if (L) {
    G.frostT -= dt;
    if (G.frostT <= 0) { const r = (80 + 10 * L) * (has('glacier') ? 1.5 : 1), near = LV.mons.filter(m => !m.dead && Math.hypot(m.x - ball.x, m.y - ball.y) < r + m.r);
      if (near.length) { G.frostT = 5 - .5 * L; G.frostFx = { x: ball.x, y: ball.y, r, t: .5 }; for (const m of near) { hitMonster(m, A * (.3 + .1 * L), false); if (!m.dead && !m.boss) m.stun = Math.max(m.stun || 0, .5 + .15 * L); } noise(.3, .06, 6000, 2500, 'highpass'); snd(1400, .15, 'triangle', .04, -600); } else G.frostT = .3; }
  }
  if (G.frostFx) { G.frostFx.t -= dt; if (G.frostFx.t <= 0) G.frostFx = null; }
  if (G.novaFx) { G.novaFx.t -= dt; if (G.novaFx.t <= 0) G.novaFx = null; }
}

function openChest(c) {
  if (c.cursed) return openCursed(c);
  c.open = true; c.t = 0; addGold(15 + Math.floor(rnd() * 16), c.x, c.y - 10);
  const pool = abPool('relic');
  if (pool.length && rnd() < .2) { const a = pick(pool); grantAbility(a); got(a); }
  else if (G.balls.length < 3) { const b = pick(BALLS); G.balls.push(b.id); got({ icon: b.icon, name: b.name, desc: b.desc, kind: 'ball' }); }
  else { toast('치유의 물약', '체력 +25', 2200); heal(25); }
  if (has('hunter')) heal(15);
  gainXp(10, c.x, c.y);
  burst(c.x, c.y - 6, ['#ffd24a', '#fff3b0', '#ff9a2a'], 46, 190, { up: 130, g: 420, life: .9, size: 4 });
  chord([523, 659, 784, 1047], .06); G.shake = .15;
  renderHUD();
}

function sinkBall() {
  const h = LV.hole;
  G.sink = { t: 0, x: h.x, y: h.y }; ball.vx = ball.vy = 0; ball.moving = false; G.shake = .45; G.flash = 1; LV.shots = [];
  const gold = ['#ffd24a', '#fff3b0', '#ffae2a', '#ffffff'];
  burst(h.x, h.y, gold, 150, 420, { up: 260, g: 620, life: 1.4, size: 4, drag: .97 });
  burst(h.x, h.y, ['#ff5aa8', '#5ad1ff', '#8aff7a', '#ffd24a', '#c08aff'], 90, 300, { up: 320, g: 480, life: 1.8, size: 5, drag: .975 });
  burst(h.x, h.y, ['#ffffff'], 40, 700, { life: .35, size: 3, drag: .88 });
  const d = isFinite(LV.par) ? G.strokes - LV.par : 9;
  for (const dl of [.06, .17, .28]) snd(1150 - dl * 900, .03, 'square', .05, 0, dl);   // 컵 안에서 달그락
  snd(120, .16, 'sine', .12, -50, .42);
  const fr = G.shot.active && G.shot.from;         // 그린 밖에서 친 공이 한 번에 들어가면 칩샷
  G.chip = !!(fr && greenD(LV, fr.x, fr.y) >= GREEN_R); if (G.chip) metaAdd('chips');
  if (G.chip) { burst(h.x, h.y, ['#6fe8ff', '#ffffff', '#8ee06a'], 80, 380, { up: 300, g: 500, life: 1.6, size: 5, drag: .975 }); chord([1047, 1319, 1568, 2093], .06, .18); }
  banner((G.strokes === 1 ? '홀인원!' : d <= -2 ? '이글!' : d === -1 ? '버디!' : d === 0 ? '파' : d === 1 ? '보기' : '홀 인'), [G.shot.pin && '핀 맞고 인!', G.chip && '칩샷 · 경험치 2배'].filter(Boolean).join(' · '));
  chord(d < 0 || G.strokes === 1 ? [523, 659, 784, 1047, 1319, 1568] : [523, 659, 784, 1047], .075, .22);
  snd(90, .5, 'sine', .12, -40);
}

function gameOver() {
  if (G.state !== 'play') return;
  G.state = 'over'; G.aim = null; snd(160, .7, 'sawtooth', .05, -110);
  burst(ball.x, ball.y, ['#ff5a4a', '#8d87a3', '#fff'], 50, 240, { life: 1 });
  setTimeout(() => G.state === 'over' && showOverlay(
    `<h2>쓰러졌다…</h2><p>${G.rush ? '보스 러시 ' + (G.hole + 1) + '번째 보스' : (G.map && G.map.cur ? (G.map.cur.row + 1) + '단계' : (G.hole + 1) + '층')} · 레벨 ${G.lv} · 처치 ${G.kills}</p><div class="row"><button class="btn" data-act="${G.rush ? 'rush' : 'run'}">다시 도전</button><button class="btn2" data-act="title">타이틀로</button></div>`), 900);
}

function holeClear() {
  G.sink = null; G.state = 'clear'; if (G.hp <= 30) metaAdd('low');
  const fin = isFinite(LV.par), under = fin ? LV.par - G.strokes : 0;
  gainXp((15 + Math.max(0, under) * 5) * (G.chip ? 2 : 1)); G.rerolls++;
  if (G.rush && !isFinal()) { G.lv++; G.pending++; G.hp = Math.min(G.maxHp, G.hp + 30); }   // 보스 러시: 보스마다 레벨업과 회복
  if (!CHR().noHeal) G.hp = Math.min(G.maxHp, G.hp + 10 + 10 * cnt('moss') + (under > 0 && has('miser') ? 10 : 0));
  addGold(20 + depth() * 3 + Math.max(0, under) * 5);
  G.relicTotal = G.relicDue = !isFinal() && fin && under >= 0 ? 1 : 0;   // 유물은 파 이내로 넣었을 때만 하나. 넘겼으면 골드로 대신한다
  if (!isFinal() && fin && under < 0) addGold(15);
  if (LV.trial) { G.relicTotal = G.relicDue = 1; addGold(60); banner('시련 통과!', '유물 1개 · 골드 60'); }
  if (LV.duel) { duelEnd(true); G.relicTotal = G.relicDue = 1; addGold(40); banner('승리!', '녹스보다 먼저 넣었다 · 유물 1개 · 골드 40'); }
  renderHUD(); afterEvent();
}
function showClear() {
  const fin = isFinite(LV.par), label = G.strokes === 1 ? '홀인원!' : fin ? `${G.strokes}타 (파 ${LV.par})` : `${G.strokes}타`, key = G.rush ? 'rogueputt_rush' : 'rogueputt_best', again = G.rush ? 'rush' : 'run';
  if (isFinal()) {
    if (G.map && HERO().id && !G.map.end) { G.map.end = true; story(STORY.end(HERO()), showClear); return; }
    const score = Math.round(G.hp) + G.lv * 10 + G.kills * 2, best = Math.max(score, +(localStorage.getItem(key) || 0));
    if (!DEV.on) localStorage.setItem(key, best);
    showOverlay(`<h2>${G.rush ? '보스 러시 돌파!' : '던전 돌파!'}</h2><p>${G.rush ? '마지막 보스' : '최하층'} ${label} · 레벨 ${G.lv} · 처치 ${G.kills}</p><p class="big">점수 ${score}</p><p>최고 기록 ${best}</p><div class="row"><button class="btn" data-act="${again}">${G.rush ? '다시 도전' : '새 던전'}</button><button class="btn2" data-act="title">타이틀로</button></div>`);
  } else showOverlay(`<h2>${G.rush ? '보스 ' + (G.hole + 1) + ' 격파' : G.map ? nodeInfo(G.map.cur).name + ' 돌파' : (G.hole + 1) + '층 돌파'} · ${label}</h2><p>체력 ${Math.round(G.hp)} / ${G.maxHp} · 레벨 ${G.lv} · 골드 ${G.gold} · 다시 뽑기 +1${fin && G.strokes <= LV.par ? '<br><b>파 이내</b> — 유물 1개' : ''}${G.rush ? '<br><b>보스 러시</b> — 레벨업, 체력 +30' : ''}${G.chip ? '<br><b>칩샷</b> — 층 돌파 경험치 2배' : ''}</p><button class="btn" data-act="next">${G.map ? '지도로' : G.rush ? '상점으로' : '다음 층으로'}</button>`);
}
function showChoice(mode) {
  G.paused = true; G.aim = null; G.queue = null; G.mode = mode; G.picking = false;
  G.choices = drawPool(abPool(mode === 'relic' ? 'relic' : 'ab'), (has('lucky') ? 4 : 3) + (mode === 'start' ? HERO().startPick || 0 : 0));
  if (!G.choices.length) { if (mode === 'lv') { G.pending = 0; G.maxHp += 5; G.hp += 5; toast('더 강화할 능력이 없다', '대신 최대 체력 +5', 2200); } if (mode === 'relic') G.relicDue = 0; G.mode = null; G.paused = false; afterEvent(); return; }
  chord(mode === 'relic' ? [392, 523, 659, 784, 1047, 1319] : [523, 659, 784, 1047, 1319, 1568], .055, .2); snd(98, .5, 'sine', .12, -30); noise(.5, .05, 7000, 2500, 'highpass');
  renderChoice(); $('overlay').insertAdjacentHTML('beforeend', '<div class="flash"></div>');
}
function sparkHTML(n, cols) { let s = ''; for (let i = 0; i < n; i++) s += `<i style="left:${(rnd() * 100).toFixed(1)}%;top:${(rnd() * 100).toFixed(1)}%;--d:${(rnd() * 1.5).toFixed(2)}s;--c:${pick(cols)};--s:${1 + Math.floor(rnd() * 3)}"></i>`; return `<div class="sparks">${s}</div>`; }
// fresh: 새로 나눠 주는 카드 (없으면 전부, 숫자면 그 카드만)
function fz(a) {                                 // 카드 아래: 이 능력으로 만들 수 있는 조합
  const f = FUSE.find(q => (q[0] === a.id || q[1] === a.id) && !has(q[2])); if (!f) return '';
  const o = byId(AB, f[0] === a.id ? f[1] : f[0]);
  return `<span class="fz">조합: ${o.name} Lv${ABL} (지금 ${cnt(o.id)}) → ${byId(AB, f[2]).name}</span>`;
}
function renderChoice(fresh) {
  const relic = G.mode === 'relic', pool = abPool(relic ? 'relic' : 'ab'), rest = pool.filter(a => !G.choices.includes(a)), can = G.rerolls > 0;
  const head = G.mode === 'start' ? `<h2 class="lv">시작 능력</h2><p>던전에 들고 들어갈 능력을 하나 고르세요</p>`
    : relic ? `<h2 class="rl">유물 발견!</h2><p>${LV.trial || LV.duel ? '승리의 보상입니다' : '파 이내로 넣은 보상입니다'}. 유물을 하나 고르세요</p>`
      : `<h2 class="lv">레벨 업! Lv ${G.lv - G.pending + 1}</h2><p>${AB.filter(a => a.kind === 'ab' && has(a.id)).length >= ABMAX ? '능력 7개를 모두 채웠다 — 가진 능력을 강화한다' : '능력을 하나 고르세요'} (체력 +10)</p>`;
  showOverlay(`<div class="rays"></div>` + sparkHTML(40, relic ? ['#ffd24a', '#fff3b0', '#ff9a2a', '#ffffff'] : ['#6fe8ff', '#eaffff', '#c08aff', '#ffffff']) + head + `<div class="cards">` +
    G.choices.map((a, i) => {
      const c = cnt(a.id), deal = fresh === undefined || fresh === i;
      return `<div class="cardwrap${deal ? ' deal' : ''}" style="--i:${fresh === i ? 0 : i}"><button class="card ${a.kind}" data-act="ab:${a.id}"><span class="halo"></span><img src="${a.icon}" alt=""><span class="kind">${a.kind === 'relic' ? '유물' : c ? `Lv ${c} → ${c + 1}` : '새 능력 · Lv 1'}</span><span class="name">${a.name}</span><span class="desc">${a.d(c + 1)}</span>${fz(a)}</button>` +
        `<button class="btn2 mini" data-act="reroll1:${i}"${can && rest.length ? '' : ' disabled'}>이 카드만 다시</button></div>`;
    }).join('') +
    `</div><div class="row rr"><button class="btn2" data-act="reroll"${can && pool.length > 1 ? '' : ' disabled'}>전체 다시 뽑기</button><span class="left">다시 뽑기 ${G.rerolls}회 남음</span><button class="btn2 mini" data-act="inv:choice">가방 보기</button></div>`);
  $('overlay').classList.add('reward', 'cpop', relic ? 'r-relic' : 'r-ab'); fitBand();
}
function fitBand() {                             // 카드 창의 배경 띠를 내용(제목~다시 뽑기 줄)에 맞춘다
  const o = $('overlay'), a = o.querySelector('h2'), b = o.querySelector('.rr'), c = o.querySelector('.cards'); if (!a || !b || !c) return;
  const R = o.getBoundingClientRect(), k = R.width / VW, top = a.offsetTop, bot = b.offsetTop + b.offsetHeight, pad = 22 * k;
  o.style.setProperty('--bc', (top + bot) / 2 + 'px'); o.style.setProperty('--bh', (bot - top + pad * 2) + 'px');
  o.style.setProperty('--bw', (PORT ? R.width : Math.min(R.width, Math.max(720 * k, c.offsetWidth + 60 * k))) + 'px');
}
// 레벨업·유물 선택 대기분을 처리하고, 끝나면 하던 흐름으로 돌아간다
function afterEvent() {
  if (G.pending > 0 && (G.state === 'play' || G.state === 'clear' || G.state === 'map')) { showChoice('lv'); return; }
  if (G.state === 'clear' && G.relicDue) { showChoice('relic'); return; }
  G.paused = false;
  if (G.inShop) { showShop(); return; }
  if (G.state === 'map') { showMap(); return; }
  if (G.state === 'clear') {                       // 마지막 층이 아니면 확인 창 없이 바로 다음으로 넘어간다
    if (isFinal()) { showClear(); return; }
    const sum = (LV.trial ? '시련 통과' : '돌파') + ' · ' + G.strokes + '타';
    if (G.map) { G.state = 'map'; showMap(); } else if (G.rush) { G.shop = null; showShop(); } else { G.hole++; loadHole(); }
    toast(sum, `체력 ${Math.round(G.hp)} / ${G.maxHp} · 골드 ${G.gold}`, 2200);
  } else { hideOverlay(); renderHUD(); }
}
