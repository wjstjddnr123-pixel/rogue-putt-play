'use strict';
// 로그퍼트 — 게임 상태 · 미니맵 · 빛 번짐
// ───────── 게임 상태 ─────────
const G = {
  state: 'title', paused: false, hole: 0, strokes: 0, ab: {}, balls: [], armed: -1, club: 0, aim: null, shot: {}, fall: null, sink: null,
  hp: 100, maxHp: 100, atk: 10, def: 0, lv: 1, xp: 0, pending: 0, kills: 0,
  featherUsed: false, wardUsed: false, phoenixUsed: false, spikeCd: 0, grace: 0,
  shake: 0, time: 0, over: false, levels: [], flash: 0,
  spin: { x: 0, y: 0 }, rerolls: 2, mode: null, relicDue: false, choices: [], swing: null, chip: false,
  boltT: 1, missT: 1, missiles: [], fires: [], boltFx: null, axeT: 1.5, bladeT: 2, frostT: 2.5, axes: [], blades: [], mines: [], frostFx: null, novaFx: null,
  rush: false, total: HOLES, slow: 0, bossFx: null, lipT: 0, cupHit: 0, cd: 0, cdMax: 1, readyT: 0, queue: null, cine: null, tilt: 0, gold: 0, char: 'std', shop: null, inShop: false, routes: [], map: null, chSel: 'std', ev: null, invBack: null, hero: null, syn: false, rageT: 0, story: null, skCd: 0, invT: 0, frenzyT: 0, skFx: 0, pierceNext: false, eaten: null, offers: null, tavSel: null, tavBall: null, tavHover: -1,
};
let LV = buildLevel(2);
const ball = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, moving: false, lowT: 0, tp: 0, trail: [] };
let lastRest = { x: 0, y: 0 };
let parts = [], streaks = [];
const cam = { x: 0, y: 0, z: 1, px: 0, py: 0 };
const mouse = { x: VW / 2, y: VH / 2, inside: false, ui: false };
const bg = document.createElement('canvas'), bgx = bg.getContext('2d');
const bgHalf = document.createElement('canvas'), bhx = bgHalf.getContext('2d');
const lightCv = document.createElement('canvas'); lightCv.width = CW; lightCv.height = CH;
const lx = lightCv.getContext('2d');
// 빛 번짐용 작은 화면
const bl1 = document.createElement('canvas'), bl2 = document.createElement('canvas');
bl1.width = CW / 4; bl1.height = CH / 4; bl2.width = CW / 8; bl2.height = CH / 8;
const b1x = bl1.getContext('2d'), b2x = bl2.getContext('2d');
// 미니맵
const mm = $('minimap'), mmx = mm.getContext('2d'), mmBase = document.createElement('canvas');
let mmS = 3, mmTick = 0;
function drawMiniBase() {
  mmS = Math.max(2, Math.floor(Math.min(190 / LV.cols, 130 / LV.rows)));
  mmBase.width = mm.width = LV.cols * mmS; mmBase.height = mm.height = LV.rows * mmS;
  mm.style.width = `calc(var(--k) * ${mm.width}px)`; mm.style.height = `calc(var(--k) * ${mm.height}px)`;
  const c = mmBase.getContext('2d'), lava = LV.theme === 'magma', wall = ch => ch === undefined || ch === '#' || ch === 'X';
  for (let y = 0; y < LV.rows; y++) for (let x = 0; x < LV.cols; x++) {
    const ch = LV.g[y][x]; let col;
    if (wall(ch)) {
      let edge = false;
      for (let j = -1; j <= 1 && !edge; j++) for (let i = -1; i <= 1; i++) if (LV.g[y + j] && !wall(LV.g[y + j][x + i])) { edge = true; break; }
      if (!edge) continue; col = '#3a3550';
    } else col = ch === 'o' ? (lava ? '#c8501a' : THM(LV).pit === 'water' ? '#22608a' : '#0c0a12') : ch === '~' ? '#8a7048' : ch === 'i' ? '#86b4cc' : '<>^v'.includes(ch) ? '#2f7a78' : greenD(LV, x * T + 16, y * T + 16) < GREEN_R ? '#3f7a4a' : '#5c5670';
    c.fillStyle = col; c.fillRect(x * mmS, y * mmS, mmS, mmS);
  }
}
function drawMini() {
  const dark = !!(LV.blackout && LV.sw && !LV.sw.on);
  if (mm.dataset.dark !== String(dark)) { mm.dataset.dark = dark; mm.style.visibility = dark ? 'hidden' : ''; }
  if (dark || G.state === 'title' || ++mmTick % 3) return;
  const s = mmS / T, dot = (x, y, col, r) => { mmx.fillStyle = col; mmx.fillRect(Math.round(x * s - r / 2), Math.round(y * s - r / 2), r, r); };
  mmx.clearRect(0, 0, mm.width, mm.height); mmx.drawImage(mmBase, 0, 0);
  for (const c of LV.chests) if (!c.open) dot(c.x, c.y, '#f0c552', 3);
  for (const o of LV.loot) dot(o.x, o.y, '#8ee06a', 3);
  for (const m of LV.mons) dot(m.x, m.y, m.elite ? '#c08aff' : '#ff5a4a', m.elite ? 4 : 2);
  if (LV.sw && !LV.sw.on) dot(LV.sw.x, LV.sw.y, '#ff8ac0', 3);
  dot(LV.hole.x, LV.hole.y, Math.floor(G.time * 3) % 2 ? '#ffd24a' : '#ffffff', 4);
  dot(ball.x, ball.y, '#ffffff', 3); if (LV.duel && !LV.duel.done) dot(LV.duel.x, LV.duel.y, '#c08aff', 3);
  mmx.strokeStyle = 'rgba(255,255,255,.4)'; mmx.lineWidth = 1;
  mmx.strokeRect(Math.round((cam.x - VW / 2 / cam.z) * s) + .5, Math.round((cam.y - VH / 2 / cam.z) * s) + .5, Math.round(VW / cam.z * s), Math.round(VH / cam.z * s));
}
function bloom() {
  b1x.globalCompositeOperation = 'copy'; b1x.drawImage(cv, 0, 0, bl1.width, bl1.height);
  b1x.globalCompositeOperation = 'multiply'; b1x.drawImage(bl1, 0, 0); b1x.drawImage(bl1, 0, 0);   // 아주 밝은 곳만 남긴다
  b2x.globalCompositeOperation = 'copy'; b2x.drawImage(bl1, 0, 0, bl2.width, bl2.height);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = true; ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = .5; ctx.drawImage(bl1, 0, 0, CW, CH); ctx.globalAlpha = .6; ctx.drawImage(bl2, 0, 0, CW, CH);
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
}
let slopes = [];

const has = id => (G.ab[id] || 0) > 0;
const cnt = id => G.ab[id] || 0;
const restit = () => has('rubber') || CHR().rubber ? 1 : .8;
const capR = () => has('maw') ? 16 : 10;
const capV = () => has('maw') ? 660 : 400;
const armedId = () => G.armed >= 0 ? G.balls[G.armed] : null;
const fitZ = () => Math.min(1, VW / LV.w, (VH - HUD_T - HUD_B) / LV.h);
const need = () => Math.round((24 + (G.lv - 1) * 14) * 1.3);   // 레벨이 오를수록 더 많이 든다
let DBG = false;                                 // 디버그 모드 (오른쪽 아래 체크): 매 샷이 폭탄 공, 피해 9999
const atk = () => DBG ? 9999 : Math.round(G.atk * (CHR().dmg || 1) * (has('berserk') && G.hp <= G.maxHp / 2 ? 2 : 1) * (G.rageT > 0 ? 1.3 : 1) * (G.frenzyT > 0 ? 1.5 : 1));
const grounded = () => ball.z <= 0 && ball.vz <= 0;
const busy = () => G.cd > 0 || !grounded();      // 재사용 게이지가 도는 중이거나 공이 떠 있으면 못 친다
const cdTime = () => CLUBS[G.club].cd * (1 - .08 * cnt('quick')) * (has('metro') ? .8 : 1) * (CHR().cd || 1) * (G.syn && G.hero === 'mira' ? .9 : 1) * (G.frenzyT > 0 ? .5 : 1);
function windAcc() { const k = LV.wind.str * 22 * (1 - .18 * cnt('windbreak')) * (has('vane') ? .6 : 1) * (CHR().wind || 1); return [Math.cos(LV.wind.ang) * k, Math.sin(LV.wind.ang) * k]; }
function shotOpts(sim) {
  const club = sim ? CLUBS[G.club] : (byId(CLUBS, G.shot.club) || CLUBS[G.club]), sp = sim ? G.spin : (G.shot.spin || { x: 0, y: 0 });
  const [wx, wy] = sim ? [0, 0] : windAcc();          // 예측선은 바람을 계산하지 않는다
  // 타점: 아래를 치면 백스핀(착지 후 덜 구르고, 세게 걸면 뒤로 돈다), 위를 치면 탑스핀(더 구른다)
  let keep = club.id === 'iron' && has('backspin') ? .1 : club.keep;
  keep = clamp(keep + (sp.y > 0 ? .3 * sp.y : (keep + .2) * sp.y), -.25, 1.05);
  return {
    ghost: sim ? armedId() === 'ghost' : G.shot.ghost, sandImmune: has('boots'), noSlope: has('heavy') || !!CHR().heavy, iceGrip: has('grip'), giant: has('giant'),
    rest: restit(), bomb: sim ? false : G.shot.bomb, sim, wx: wx * club.wind, wy: wy * club.wind, grav: GRAV * (has('float') ? .8 : 1) * (CHR().float ? .83 : 1),
    landKeep: keep, side: sp.x, fr: 1 - .3 * sp.y,
  };
}
function spinLabel() {
  const a = [], sp = G.spin;
  if (sp.y < -.25) a.push('백스핀'); else if (sp.y > .25) a.push('탑스핀');
  if (sp.x < -.25) a.push('오른쪽으로 휨'); else if (sp.x > .25) a.push('왼쪽으로 휨');
  return a.join(' · ');
}

function burst(x, y, colors, n = 10, sp = 120, o = {}) {
  if (typeof colors === 'string') colors = [colors];
  for (let i = 0; i < n; i++) {
    const a = rnd() * 6.283, s = sp * (.25 + rnd() * .75), life = (o.life || .5) * (.5 + rnd() * .7);
    parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - (o.up || 0), g: o.g || 0, life, max: life, color: pick(colors), size: (o.size || 3) * (.6 + rnd() * .8), drag: o.drag === undefined ? .9 : o.drag });
  }
}
let toastTimer = 0;
function toast(msg, sub = '', ms = 1600) {
  $('toast-main').textContent = msg; $('toast-sub').textContent = sub;
  $('toast').classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => $('toast').classList.remove('show'), ms);
}
function banner(text, sub = '') { const b = $('banner'); b.innerHTML = text + (sub ? `<small>${sub}</small>` : ''); b.classList.remove('go'); void b.offsetWidth; b.classList.add('go'); }
function floatText(wx, wy, text, color) {
  const [sx, sy] = w2s(wx, wy); if (sx < 0 || sy < 0 || sx > VW || sy > VH) return;
  const d = document.createElement('div'); d.className = 'float'; d.textContent = text; d.style.color = color;
  d.style.left = (sx / VW * 100) + '%'; d.style.top = (sy / VH * 100) + '%';
  const f = $('floats'); if (f.childElementCount > 30) f.firstChild.remove(); f.appendChild(d); setTimeout(() => d.remove(), 900);
}
