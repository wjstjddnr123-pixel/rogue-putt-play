'use strict';
// 로그퍼트 — 방 조각과 층 만들기
// ───────── 방 조각 (9×9) ─────────
// . 바닥  # 벽  ~ 모래  i 얼음  o 구덩이  < > ^ v 경사  x 가시 함정  M 세로 슬라임  m 가로 슬라임  T 박쥐  F 화염 석상
// B 반동 기둥  c 나무 상자  C 보물상자  P 차원문(한 쌍)  b 발판  L 봉인된 문  e 경험치 구슬  S 시작  H 홀컵
const STARTS = [
  ['.........', '.#.....#.', '.........', '.........', '....S..e.', '.........', '.........', '.#.....#.', '.........'],
  ['.........', '.........', '..##.##..', '.........', '....S....', '....e....', '..##.##..', '.........', '.........'],
];
const ROOMS = [
  { tier: 1, rows: ['.........', '.##...##.', '.##...##.', '.........', '....B....', '.........', '.##...##.', '.##...##.', '.........'] },
  { tier: 1, rows: ['.........', '.~~~~~~~.', '.~.....~.', '.~.###.~.', '.~.#C#.~.', '.~.....~.', '.~~~~~~~.', '.........', '.........'] },
  { tier: 1, rows: ['.........', '.ooo.ooo.', '.ooo.ooo.', '.........', '..c.e.c..', '.........', '.ooo.ooo.', '.ooo.ooo.', '.........'] },
  { tier: 1, rows: ['.........', '.iiiiiii.', '.iiiiiii.', '.ii#i#ii.', '.iiiiiii.', '.ii#i#ii.', '.iiiiiii.', '.iiiiiii.', '.........'] },
  { tier: 1, rows: ['.........', '.>>>>>>>.', '.........', '.#.#.#.#.', '.........', '.<<<<<<<.', '.........', '.#.#.#.#.', '.........'] },
  { tier: 1, rows: ['.........', '..cc.cc..', '..c...c..', '.........', '.c..B..c.', '.........', '..c...c..', '..cc.cc..', '.........'] },
  { tier: 1, rows: ['...#.....', '...#.....', '...#..#..', '...#..#..', '......#..', '......#..', '...#..#..', '...#.....', '...#.....'] },
  { tier: 1, rows: ['.........', '..B...B..', '.........', '....B....', '.........', '..B...B..', '.........', '....o....', '.........'] },
  { tier: 1, rows: ['.........', '.x.x.x.x.', '.........', '.x.x.x.x.', '....e....', '.x.x.x.x.', '.........', '.x.x.x.x.', '.........'] },
  { tier: 1, rows: ['.........', '....e....', '.ooooooo.', '.ooooooo.', '.........', '.ooooooo.', '.ooooooo.', '....e....', '.........'] },
  { tier: 1, rows: ['.........', '..#...#..', '.........', '....M....', '.........', '..m......', '.........', '..#...#..', '.........'] },
  { tier: 2, rows: ['.........', '.P.......', '.........', '....####.', '....#P.#.', '....#.C#.', '....####.', '.........', '.........'] },
  { tier: 2, rows: ['.........', '.####....', '.#C.L....', '.####....', '.........', '.....oo..', '......b..', '.....oo..', '.........'] },
  { tier: 2, rows: ['.........', '....o....', '....o....', '.........', '.oo.B.oo.', '.........', '....o....', '....o....', '.........'] },
  { tier: 2, rows: ['.........', '.iiiiiii.', '.iioiiii.', '.iiiiiii.', '.iiiioii.', '.iiiiiii.', '.iioiiii.', '.iiiiiii.', '.........'] },
  { tier: 2, rows: ['.........', '.P.....o.', '......oo.', '.........', '..m......', '.........', '.oo......', '.o.....P.', '.........'] },
  { tier: 2, rows: ['.........', '.#.....#.', '.........', '....F....', '.........', '..e...e..', '.........', '.#.....#.', '.........'] },
  { tier: 2, rows: ['.........', '.T.....T.', '..##.##..', '.........', '....e....', '.........', '..##.##..', '.........', '.........'] },
  { tier: 2, rows: ['.........', '.xx...xx.', '.x..F..x.', '.........', '.........', '.vvv.vvv.', '.........', '.x.....x.', '.........'] },
];
const ENDS = [
  ['.........', '.........', '..#####..', '..#...#..', '..#.H.#..', '..#...#..', '..##.##..', '.........', '.........'],
  ['.........', '..oo.oo..', '..o...o..', '....H....', '..o...o..', '..oo.oo..', '.........', '.........', '.........'],
  ['.........', '.~~~~~~~.', '.~~~~~~~.', '.~~~H~~~.', '.~~~~~~~.', '.~~~~~~~.', '.........', '.........', '.........'],
  ['.........', '.........', '...#.#...', '.m.......', '....H....', '.........', '...#.#...', '.........', '.........'],
  ['.........', '.iiiiiii.', '.iiiiiii.', '.iiiHiii.', '.iiiiiii.', '.iiiiiii.', '.#.....#.', '.........', '.........'],
  ['.........', '.x.....x.', '...x.x...', '.........', '..x.H.x..', '.........', '...x.x...', '.x.....x.', '.........'],
];
const BOSS_END = ['.........', '.#.....#.', '.........', '....H....', '.........', '....W....', '.........', '.#.....#.', '.........'];   // W = 보스
[...STARTS, ...ROOMS.map(m => m.rows), ...ENDS, BOSS_END].forEach((p, i) => {
  if (p.length !== CS || p.some(r => r.length !== CS)) console.error('조각 크기 오류', i, p);
});
const SIZES = [[[3, 1], [2, 2]], [[3, 2], [2, 3], [4, 1]], [[4, 2], [3, 3]], [[4, 3], [3, 3], [5, 2]]];

const flipV = rows => rows.slice().reverse().map(r => r.replace(/[\^v]/g, c => c === '^' ? 'v' : '^'));
const flipH = rows => rows.map(r => r.split('').reverse().join('').replace(/[<>]/g, c => c === '<' ? '>' : '<'));
const FREE = '.~i<>^vSHxe';

function scanRange(g, tx, ty, dx, dy) {
  let a = 0, b = 0;
  for (let i = 1; i <= 3; i++) { const c = g[ty - dy * i] && g[ty - dy * i][tx - dx * i]; if (!c || !FREE.includes(c)) break; a = i; }
  for (let i = 1; i <= 3; i++) { const c = g[ty + dy * i] && g[ty + dy * i][tx + dx * i]; if (!c || !FREE.includes(c)) break; b = i; }
  return [a, b];
}
// 체력, 층당 체력, 피해, 층당 피해, 경험치, 반지름
const MSTAT = { slime: [22, 8, 8, 2, 8, 11], bat: [12, 5, 6, 2, 6, 9], statue: [40, 12, 10, 2, 14, 12], knight: [30, 10, 10, 2, 14, 12], bomber: [14, 5, 16, 3, 10, 10], big: [34, 10, 9, 2, 10, 14], mini: [8, 3, 4, 1, 3, 7], archer: [16, 6, 7, 2, 10, 10], eater: [30, 10, 6, 2, 12, 13], mason: [24, 8, 8, 2, 12, 11], healer: [18, 6, 5, 1, 14, 10], boss: [300, 0, 10, 0, 60, 22] };
// 쫓아오는 몬스터: 알아채는 거리, 쫓는 속도, 평소 속도, 평소 맴도는 폭
const CHASE = { bat: [250, 50, 34, 22], knight: [220, 27, 0, 0], bomber: [250, 44, 16, 14], big: [190, 26, 12, 16], mini: [270, 46, 20, 12] };
function mkMon(type, x, y, f, extra) {
  const [hp, hpf, dmg, dmgf, xp, r] = MSTAT[type], h = hp + hpf * f;
  return Object.assign({ type, x, y, hx: x, hy: y, hp: h, max: h, dmg: dmg + dmgf * f, xp, r, cd: 0, inv: 0, hurtT: 0, fire: 1.5 + rnd() * 2, ph: rnd() * 6, t: rnd() * 9, dir: 1, dead: false, kvx: 0, kvy: 0, kox: 0, koy: 0 }, extra);
}
function monChar(idx) {
  const r = rnd();
  if (idx > 0) { if (r < .1) return 'F'; if (r < .2) return 'K'; if (r < .3) return 'D'; if (r < .4) return 'Z'; if (r < .5) return 'A'; if (r < .58) return 'Y'; if (r < .65) return 'N'; if (r < .71) return 'R'; if (r < .86) return 'T'; }
  else { if (r < .12) return 'Z'; if (r < .22) return 'A'; if (r < .28) return 'Y'; if (r < .55) return 'T'; }
  return rnd() < .5 ? 'm' : 'M';
}

// opt: { size:[가로,세로], tier:보스 단계, rush:보스 러시용, theme }
function buildLevel(idx, force, opt = {}) {
  const [cw, ch] = opt.size || pick(SIZES[idx]);
  for (let n = 0; n < 300; n++) { const lv = tryBuild(idx, cw, ch, force, opt); if (lv) return lv; }
  throw new Error('홀 생성 실패');
}

function tryBuild(idx, cw, ch, force, opt = {}) {
  const RT = ROUTE(opt.route);
  const boss = idx === HOLES - 1;
  let cols = cw * CP + 1, rows = ch * CP + 1;
  const N = cw * ch, id = (x, y) => y * cw + x;
  let g = Array.from({ length: rows }, () => Array(cols).fill('#'));
  const adj = Array.from({ length: N }, () => new Set()), doors = [];
  const link = (x, y, a, b) => { adj[id(x, y)].add(id(a, b)); adj[id(a, b)].add(id(x, y)); doors.push([x, y, a, b]); };
  const [sx, sy] = pick([[0, 0], [cw - 1, 0], [0, ch - 1], [cw - 1, ch - 1]]);
  const seen = new Set([id(sx, sy)]), stack = [[sx, sy]];
  while (stack.length) {
    const [x, y] = stack[stack.length - 1];
    const nb = shuffle([[1, 0], [-1, 0], [0, 1], [0, -1]]).map(([dx, dy]) => [x + dx, y + dy]).filter(([a, b]) => a >= 0 && b >= 0 && a < cw && b < ch && !seen.has(id(a, b)));
    if (!nb.length) { stack.pop(); continue; }
    seen.add(id(nb[0][0], nb[0][1])); link(x, y, nb[0][0], nb[0][1]); stack.push(nb[0]);
  }
  for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
    if (x + 1 < cw && !adj[id(x, y)].has(id(x + 1, y)) && rnd() < .25) link(x, y, x + 1, y);
    if (y + 1 < ch && !adj[id(x, y)].has(id(x, y + 1)) && rnd() < .25) link(x, y, x, y + 1);
  }
  const s = id(sx, sy), dist = Array(N).fill(-1); dist[s] = 0;
  for (const q = [s]; q.length;) { const c = q.shift(); for (const o of adj[c]) if (dist[o] < 0) { dist[o] = dist[c] + 1; q.push(o); } }
  const far = Math.max(...dist), e = pick(dist.map((d, i) => d === far ? i : -1).filter(i => i >= 0));
  const leaves = [], rooms = [];
  for (let c = 0; c < N; c++) {
    let tp = c === s ? pick(STARTS) : c === e ? (boss ? BOSS_END : pick(ENDS)) : force != null ? ROOMS[force].rows : pick(ROOMS.filter(r => idx > 0 || r.tier === 1)).rows;
    if (rnd() < .5) tp = flipV(tp); if (rnd() < .5) tp = flipH(tp);
    const ox = (c % cw) * CP + 1, oy = Math.floor(c / cw) * CP + 1;
    for (let y = 0; y < CS; y++) for (let x = 0; x < CS; x++) g[oy + y][ox + x] = tp[y][x];
    if (c !== s && c !== e && adj[c].size === 1) leaves.push([ox, oy]);
    if (c !== s) rooms.push([ox, oy]);
  }
  const BLOCK = '#oLcBCPbFx';
  const open = (x, y) => { if (BLOCK.includes(g[y][x])) g[y][x] = '.'; };
  for (const [x, y, a, b] of doors) {
    const gate = idx > 0 && rnd() < .22 ? 'g' : '.';
    for (let k = 4; k <= 6; k++) {
      if (y === b) { const wx = Math.max(x, a) * CP, wy = y * CP + k; g[wy][wx] = gate; open(wx - 1, wy); open(wx + 1, wy); }
      else { const wy = Math.max(y, b) * CP, wx = x * CP + k; g[wy][wx] = gate; open(wx, wy - 1); open(wx, wy + 1); }
    }
  }
  const spots = (ox, oy) => { const a = []; for (let y = 1; y < 8; y++) for (let x = 1; x < 8; x++) if (g[oy + y][ox + x] === '.') a.push([ox + x, oy + y]); return shuffle(a); };
  for (const [ox, oy] of leaves) {
    let has = false; for (let y = 0; y < CS; y++) for (let x = 0; x < CS; x++) if (g[oy + y][ox + x] === 'C') has = true;
    const sp = spots(ox, oy); if (!has && sp.length) g[sp[0][1]][sp[0][0]] = 'C';
  }
  // 방마다 경험치 구슬과 몬스터를 더 뿌린다
  for (const [ox, oy] of rooms) {
    const sp = spots(ox, oy); let k = 0;
    for (let i = 0; i < 2 + (rnd() < .5 ? 1 : 0) && k < sp.length; i++, k++) g[sp[k][1]][sp[k][0]] = 'e';
    const n = idx === 0 ? 1 + (rnd() < .5 ? 1 : 0) : idx === 1 ? 2 : 2 + (rnd() < (idx === 2 ? .3 : .6) ? 1 : 0);
    for (let i = 0; i < n + (RT.mon || 0) && k < sp.length; i++, k++) g[sp[k][1]][sp[k][0]] = monChar(idx);
    for (let i = 0; i < (RT.spike || 0) && k < sp.length; i++, k++) g[sp[k][1]][sp[k][0]] = 'x';
    if (RT.chest && rnd() < .6 && k < sp.length) { g[sp[k][1]][sp[k][0]] = 'C'; k++; }
  }
  // 바깥으로 여백을 두고(비밀 방 자리), 바깥쪽으로 막힌 벽 가운데에 비밀 벽을 0~2개 만든다
  const M = 3;
  g = Array.from({ length: rows + M * 2 }, (_, y) => Array.from({ length: cols + M * 2 }, (_, x) => (y >= M && y < rows + M && x >= M && x < cols + M) ? g[y - M][x - M] : '#'));
  cols += M * 2; rows += M * 2;
  const cand = [], secrets = [];
  for (let c = 0; c < N; c++) {
    const rx2 = c % cw, ry = Math.floor(c / cw), ox = rx2 * CP + 1 + M, oy = ry * CP + 1 + M;
    if (ry === 0) cand.push({ wx: ox + 4, wy: oy - 1, dx: 0, dy: -1 });
    if (ry === ch - 1) cand.push({ wx: ox + 4, wy: oy + 9, dx: 0, dy: 1 });
    if (rx2 === 0) cand.push({ wx: ox - 1, wy: oy + 4, dx: -1, dy: 0 });
    if (rx2 === cw - 1) cand.push({ wx: ox + 9, wy: oy + 4, dx: 1, dy: 0 });
  }
  for (const q of shuffle(cand).slice(0, rnd() < .25 ? 0 : rnd() < .6 ? 1 : 2)) {
    const ix = q.wx - q.dx, iy = q.wy - q.dy; if ('#oLcBCPbFx'.includes(g[iy][ix])) g[iy][ix] = '.';
    g[q.wy][q.wx] = 'X';
    const cells = []; for (let d = 1; d <= 2; d++) for (let w = -1; w <= 1; w++) cells.push([q.wx + q.dx * d + (q.dx ? 0 : w), q.wy + q.dy * d + (q.dy ? 0 : w)]);
    secrets.push({ tx: q.wx, ty: q.wy, dx: q.dx, dy: q.dy, cells, open: false });
  }
  const lv = {
    g, idx, boss, cols, rows, w: cols * T, h: rows * T, t: 0, theme: opt.theme || (idx >= 2 ? 'magma' : 'crypt'), sealed: false, bossMon: null,
    mons: [], shots: [], orbs: [], chests: [], bumpers: [], crates: [], portals: [], gates: [], locks: [], plates: [], spikes: [], torches: [], circles: [],
    unlocked: false, gateClosed: false, gateAmt: 0, spikeUp: false, spikeAmt: 0, holeMove: null, loot: [], secrets, sw: null, blackout: false,
    wind: { ang: rnd() * 6.283, str: clamp(Math.floor(rnd() * 4.5 + idx * 1.7 + rnd() * rnd() * 2), 0, 9) },
  };
  let S = null, Hc = null; const chestCells = [], portalByRoom = {};
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const c = g[y][x], cx = x * T + T / 2, cy = y * T + T / 2;
    if (c === 'S') S = [x, y]; else if (c === 'H') Hc = [x, y];
    else if (c === 'M' || c === 'm') {
      const v = c === 'M', [a, b] = scanRange(g, x, y, v ? 0 : 1, v ? 1 : 0);
      lv.mons.push(mkMon('slime', cx, cy, idx, { v, min: (v ? cy : cx) - a * T, hi: (v ? cy : cx) + b * T, sp: 52 + rnd() * 22 }));
    }
    else if (c === 'T') lv.mons.push(mkMon('bat', cx, cy, idx));
    else if (c === 'K') lv.mons.push(mkMon('knight', cx, cy, idx));
    else if (c === 'D') lv.mons.push(mkMon('bomber', cx, cy, idx));
    else if (c === 'Z') lv.mons.push(mkMon('big', cx, cy, idx));
    else if ('AYNR'.includes(c)) lv.mons.push(mkMon({ A: 'archer', Y: 'eater', N: 'mason', R: 'healer' }[c], cx, cy, idx));
    else if (c === 'F') lv.mons.push(mkMon('statue', cx, cy, idx));
    else if (c === 'W') {                          // 보스: 이 방 안에서만 움직인다
      const tier = opt.tier === undefined ? Math.floor(rnd() * BOSSES.length) : opt.tier, hp = opt.rush ? BOSSES[tier].hp : 480, rx2 = M + 1 + Math.floor((x - M - 1) / CP) * CP, ry2 = M + 1 + Math.floor((y - M - 1) / CP) * CP;
      lv.bossMon = mkMon('boss', cx, cy, idx, { boss: true, tier, lvl: opt.rush ? tier : 2, r: BOSSES[tier].r, hp, max: hp, st: 'sleep', stT: 0, pat: -1, last: -1, awake: false, jz: 0, arena: { x0: rx2 * T, y0: ry2 * T, x1: (rx2 + CS) * T, y1: (ry2 + CS) * T } });
      lv.mons.push(lv.bossMon); lv.sealed = true;
    }
    else if (c === 'e') lv.orbs.push({ x: cx, y: cy, v: 5, ph: rnd() * 6 });
    else if (c === 'B') lv.bumpers.push({ type: 'bumper', x: cx, y: cy, r: 12, hit: 0 });
    else if (c === 'C') chestCells.push([x, y]);
    else if (c === 'c') lv.crates.push({ tx: x, ty: y, alive: true });
    else if (c === 'g') lv.gates.push({ tx: x, ty: y });
    else if (c === 'L') lv.locks.push({ tx: x, ty: y });
    else if (c === 'b') lv.plates.push({ tx: x, ty: y });
    else if (c === 'x') lv.spikes.push({ tx: x, ty: y });
    else if (c === 'P') { const k = Math.floor(x / CP) + ',' + Math.floor(y / CP); (portalByRoom[k] = portalByRoom[k] || []).push({ x: cx, y: cy, tx: x, ty: y }); }
  }
  if (!S || !Hc) return null;
  for (const k in portalByRoom) {
    const ps = portalByRoom[k];
    if (ps.length >= 2) { const i = lv.portals.length; lv.portals.push({ ...ps[0], pair: i + 1 }, { ...ps[1], pair: i }); }
    else g[ps[0].ty][ps[0].tx] = '.';
  }
  const cap = 1 + Math.floor(N / 4) + (RT.chest || 0);
  shuffle(chestCells).forEach(([x, y], i) => { if (i < cap) lv.chests.push({ type: 'chest', x: x * T + 16, y: y * T + 16, r: 12, open: false, t: 0 }); else g[y][x] = '.'; });
  const pass = c => !'#oLBCFX'.includes(c), sn = new Set([S[0] + ',' + S[1]]); let ok = false;
  for (const q = [S]; q.length;) {
    const [x, y] = q.shift();
    if (x === Hc[0] && y === Hc[1]) { ok = true; break; }
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy, k = nx + ',' + ny;
      if (nx < 0 || ny < 0 || nx >= cols || ny >= rows || sn.has(k) || !pass(g[ny][nx])) continue;
      sn.add(k); q.push([nx, ny]);
    }
  }
  if (!ok) return null;
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const c = g[y][x];
    if (c === 'H') g[y][x] = '~i'.includes(g[y][x - 1]) ? g[y][x - 1] : '.';
    else if ('SMmBCPTFeKDZWAYNR'.includes(c)) g[y][x] = '.';
    else if (c === '#' && y > 0 && y + 1 < rows && g[y + 1][x] !== '#' && hsh(x, y, idx + 31) < .15) lv.torches.push({ x: x * T + 16, y: y * T + 23, ph: rnd() * 9 });
  }
  lv.circles = [...lv.bumpers, ...lv.chests];
  placeProps(lv, g, S, Hc);
  lv.start = { x: S[0] * T + 16, y: S[1] * T + 16 };
  lv.hole = { x: Hc[0] * T + 16, y: Hc[1] * T + 16 };
  lv.route = opt.route || null; lv.xpMul = RT.xp || 1;
  if (RT.wind !== undefined) lv.wind.str = RT.wind;
  if (RT.hp) for (const m of lv.mons) if (!m.boss) m.hp = m.max = Math.round(m.max * RT.hp);
  if (!lv.bossMon) {
    const ne = RT.elite !== undefined ? RT.elite : (idx >= 1 && rnd() < .6 ? 1 : 0);
    for (const m of shuffle(lv.mons.filter(m => m.type !== 'mini' && m.type !== 'statue' && m.type !== 'bomber')).slice(0, ne)) makeElite(m);
    const els = lv.mons.filter(m => m.elite); if (els.length) { lv.sealed = true; pick(els).key = true; }   // 엘리트 가운데 하나만 열쇠를 갖고 있다
    if (lv.chests.length && (RT.cursed || rnd() < .35)) pick(lv.chests).cursed = true;
  }
  lv.par = lv.bossMon ? Infinity : clamp(Math.round((far + 1) * .75) + 3, 4, 10);   // 보스 층은 타수 무제한
  if (opt.trial) { lv.mons = []; lv.sealed = false; lv.trial = { limit: Math.max(2, lv.par - 2) }; }
  if (opt.duel) { lv.mons = []; lv.sealed = false; duelInit(lv); }                                        // 녹스와의 대결   // 타수 시련: 몬스터 없이 정해진 타수 안에
  if (lv.bossMon) { const A = lv.bossMon.arena; lv.mons = lv.mons.filter(m => m.boss || m.x < A.x0 || m.x > A.x1 || m.y < A.y0 || m.y > A.y1); }
  // 어떤 층은 불이 꺼져 있다. 시작 지점 근처 벽의 스위치를 공으로 치면 전체에 불이 들어온다
  if (RT.ice) for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) if (g[y][x] === '.' && !(Math.abs(x - S[0]) < 2 && Math.abs(y - S[1]) < 2)) g[y][x] = 'i';   // 빙결 동굴: 출발 자리만 빼고 전부 얼음
  lv.gale = !!RT.gale; lv.pitch = !!RT.dark;
  if (!opt.rush && !RT.ice && (RT.dark || rnd() < (idx === 0 ? .25 : .5))) {
    const c2 = [];
    for (let y = 1; y < rows - 1; y++) for (let x = 1; x < cols - 1; x++)
      if (g[y][x] === '#' && g[y + 1][x] === '.' && Math.abs(x - S[0]) + Math.abs(y - S[1]) < 12 && !lv.torches.some(t => t.x === x * T + 16 && t.y === y * T + 23)) c2.push([x, y]);
    if (c2.length) { const [x, y] = pick(c2); lv.sw = { tx: x, ty: y, x: x * T + 16, y: y * T + 24, on: false }; lv.blackout = true; }
  }
  return lv;
}
