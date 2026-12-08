'use strict';
// 로그퍼트 — 지도 진행 · 공 해금 · 가방
// ───────── 지도 진행: 갈림길을 골라 던전·엘리트·상점·이벤트·모닥불을 거쳐 최종 보스로 ─────────
const MAP_ROWS = 10, MAP_COLS = 6;
GLY.qm = ['..XXXX..', '.XX..XX.', '....XX..', '...XX...', '...XX...', '........', '...XX...', '...XX...'];
GLY.target = ['..XXXX..', '.X....X.', 'X..xx..X', 'X.xWWx.X', 'X.xWWx.X', 'X..xx..X', '.X....X.', '..XXXX..'];
GLY.door = ['.XXXXXX.', 'XXxxxxXX', 'XxxxxxxX', 'XxxxxxxX', 'XxxxxWxX', 'XxxxxxxX', 'XxxxxxxX', 'XxxxxxxX'];
const NODE = {
  dungeon: { name: '던전', d: '한 층짜리 던전. 홀컵에 넣으면 유물을 고른다', g: 'door', col: '#cfc7a8' },
  elite: { name: '엘리트 던전', d: '엘리트 3마리가 홀컵을 봉인한 층. 그중 한 마리가 열쇠를 갖고 있어, 쓰러뜨리면 바로 봉인이 풀린다. 열쇠 엘리트는 유물도 떨어뜨린다', g: 'sword', col: '#f0c552' },
  shop: { name: '상점', d: '모은 골드로 물건을 산다', g: 'coin', col: '#ffd24a' },
  event: { name: '이벤트', d: '무슨 일이 생길지 모른다', g: 'qm', col: '#c08aff' },
  game: { name: '시련과 놀이', d: '몬스터 없이 정해진 타수 안에 넣는 시련이거나, 던전 밖의 미니게임(게이지 멈추기 · 컵 고르기 · 과녁 퍼팅 · 룬 기억). 완벽하게 해내면 유물, 아니면 골드', g: 'target', col: '#8ee06a' },
  duel: { name: '녹스의 도전', d: '녹스와 한 홀 승부. 같은 홀컵에 먼저 넣는 쪽이 이긴다. 이기면 유물 1개와 골드 40, 지면 체력 -20', g: 'hole', col: '#c08aff' },
  rest: { name: '모닥불', d: '쉬어서 체력을 회복하거나, 단련해서 레벨을 올린다', g: 'flame', col: '#ff8a3a' },
  boss: { name: '최종 보스', d: '봉인된 홀컵을 지키는 보스. 타수 무제한', g: 'skull', col: '#ff3a5a' },
};
const MSIZE = [[[2, 1], [2, 2]], [[3, 1], [2, 2], [3, 2]], [[3, 2], [2, 3], [4, 1]]];   // 단계가 깊어질수록 방이 늘어난다
const _icv = {};
function iconCv(g, col) { const k = g + col; if (_icv[k]) return _icv[k]; const c = document.createElement('canvas'); c.width = c.height = 8; const x = c.getContext('2d'); for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const ch = GLY[g][j][i], p = ch === 'X' ? col : ch === 'x' ? '#2a2236' : PAL[ch]; if (p) { x.fillStyle = p; x.fillRect(i, j, 1, 1); } } return _icv[k] = c; }
function nodeInfo(n) { if (n.type === 'dungeon' && n.sub) { const r = ROUTE(n.sub); return { name: r.name, d: r.d.replace('<br>', ' · '), g: r.icon[0], col: r.icon[1] }; } return NODE[n.type]; }
function genMap() {
  const key = (r, c) => r * 10 + c, nodes = {}, edges = [];
  const get = (r, c) => nodes[key(r, c)] || (nodes[key(r, c)] = { id: key(r, c), row: r, col: c, next: [], type: 'dungeon', sub: null, done: false });
  const cross = (r, c, n) => edges.some(e => e[0] === r && ((e[1] < c && e[2] > n) || (e[1] > c && e[2] < n)));
  const link = (r, c, n) => { if (edges.some(e => e[0] === r && e[1] === c && e[2] === n)) return; edges.push([r, c, n]); get(r, c).next.push(key(r + 1, n)); get(r + 1, n); };
  for (let p = 0; p < 8; p++) {                    // 길 여덟 갈래 (서로 엇갈리지 않게)
    let c = p < MAP_COLS ? p : Math.floor(rnd() * MAP_COLS); if (p >= 4 && rnd() < .5) c = Math.floor(rnd() * MAP_COLS); get(0, c);
    for (let r = 0; r < MAP_ROWS - 1; r++) { const ok = shuffle([-1, 0, 1]).map(d => c + d).filter(n => n >= 0 && n < MAP_COLS && !cross(r, c, n)), n = ok.length ? ok[0] : c; link(r, c, n); c = n; }
  }
  for (const n of Object.values(nodes)) if (n.row < MAP_ROWS - 1) for (const d of [-1, 1]) {   // 옆 칸으로 건너가는 샛길
    const t = n.col + d; if (nodes[key(n.row + 1, t)] && rnd() < .4 && !cross(n.row, n.col, t)) link(n.row, n.col, t);
  }
  const list = Object.values(nodes);
  for (const n of list) {
    if (n.row === MAP_ROWS - 1) { n.type = 'rest'; n.next = [999]; }         // 보스 앞은 언제나 모닥불
    else if (n.row > 0) { const r = rnd(); n.type = n.row < 3 ? (r < .5 ? 'dungeon' : r < .76 ? 'event' : 'game') : r < .32 ? 'dungeon' : r < .45 ? 'elite' : r < .63 ? 'event' : r < .77 ? 'shop' : r < .92 ? 'game' : 'rest'; }
    if (n.row === MAP_ROWS - 2 && n.type === 'rest') n.type = 'dungeon';
    if (n.type === 'dungeon' && n.row > 0 && rnd() < .55) n.sub = pick(['hunt', 'trap', 'vault', 'calm', 'storm', 'frozen', 'abyss', 'gale']);
  }
  for (const r of [3, 6]) if (!list.some(n => n.type === 'shop' && Math.abs(n.row - r) <= 1)) { const c = list.filter(n => n.row === r); if (c.length) pick(c).type = 'shop'; }
  { const c = list.filter(n => (n.row === 5 || n.row === 6) && n.type !== 'shop'); if (c.length) pick(c).type = 'duel'; }   // 녹스의 도전은 한 판에 한 번
  for (const n of list) if (n.type !== 'dungeon') n.sub = null;
  list.push({ id: 999, row: MAP_ROWS, col: (MAP_COLS - 1) / 2, next: [], type: 'boss', sub: null, done: false });
  return { nodes: list, cur: null, hover: null };
}
const mapNode = id => G.map.nodes.find(n => n.id === id);
const mapAvail = () => G.map.cur ? G.map.cur.next.map(mapNode) : G.map.nodes.filter(n => n.row === 0);
const isFinal = () => G.map ? !!(G.map.cur && G.map.cur.type === 'boss') : G.hole === G.total - 1;
const depth = () => G.map && G.map.cur ? G.map.cur.row : G.hole * 3;
function enterNode(n) {
  const M = G.map; M.cur = n; n.done = true; M.hover = null;
  const game = n.type === 'game' ? pick(['trial', 'gauge', 'cups', 'target', 'runes']) : null;
  if (n.type === 'dungeon' || n.type === 'elite' || n.type === 'boss' || n.type === 'duel' || game === 'trial') {
    const idx = n.type === 'boss' ? HOLES - 1 : n.row < 3 ? 0 : n.row < 6 ? 1 : 2, route = n.type === 'elite' ? 'elite' : n.sub;
    const theme = route === 'frozen' ? 'ice' : pick(idx === 0 ? ['crypt', 'fungal'] : idx === 1 ? ['crypt', 'ice', 'ruin', 'fungal'] : ['magma', 'ruin', 'ice', 'magma']);
    G.levels = [buildLevel(idx, null, n.type === 'boss' ? { size: [3, 1] } : n.type === 'duel' ? { size: [2, 1], duel: true, theme } : game ? { size: pick([[2, 1], [2, 2]]), trial: true, theme } : { size: pick(MSIZE[idx]), route, theme })]; G.hole = 0; G.total = 1; loadHole();
    if (ROUTE(route).heal) heal(ROUTE(route).heal);
  } else if (game) showMini(game);
  else if (n.type === 'shop') { G.shop = null; showShop(); }
  else showEvent(n.type === 'rest' ? REST : pick(EVENTS));
}
function giveRelic() { const p = abPool('relic'); if (!p.length) { G.gold += 50; return '유물이 더 남아 있지 않다. 대신 골드 +50'; } const a = pick(p); grantAbility(a); got(a); return '유물을 얻었다 — ' + a.name; }

// ───────── 공 해금 (업적) ─────────
const META = Object.assign({ kills: 0, chips: 0, boss: 0, low: 0 }, JSON.parse(localStorage.getItem('rogueputt_meta') || '{}'));
const saveMeta = () => localStorage.setItem('rogueputt_meta', JSON.stringify(META));
const unlocked = c => !c.need || DEV.allBalls || META[c.need[0]] >= c.need[1];
function metaAdd(k, n = 1) {                     // 업적 진행. 조건을 채우면 새 공이 풀린다
  if (DEV.on) return;
  const c = CHARS.find(c => c.need && c.need[0] === k), was = !c || unlocked(c);
  META[k] = k === 'low' ? 1 : META[k] + n;
  if (c && !was && unlocked(c)) { saveMeta(); setTimeout(() => { got({ icon: 'art/gpt_set/balls/sd/' + c.id + '.png', name: c.name, desc: '다음 판부터 고를 수 있다', kind: 'unlock' }); chord([523, 659, 784, 1047, 1319], .07, .25); }, 1500); }
  else if (k !== 'kills' || META.kills % 5 === 0) saveMeta();
}
function applyChar(c) { G.char = c.id; G.maxHp = G.hp = c.hp || 100; G.def = c.def || 0; }

// ───────── 아이템 획득 카드 · 가방 ─────────
function got(a) {                                // 화면 왼쪽에 큼직한 획득 카드를 잠깐 띄운다
  const el = document.createElement('div'), k = a.kind;
  el.className = 'gotc ' + (k || 'relic');
  el.innerHTML = `<img src="${a.icon}" alt=""><div><small>${k === 'fuse' ? '조합 완성' : k === 'ball' ? '특수 공 획득' : k === 'unlock' ? '새 공 해금' : k === 'ab' ? '능력 획득' : '유물 획득'}</small><b>${a.name}</b><span>${a.desc}</span></div>`;
  const box = $('got'); if (box.childElementCount > 2) box.firstChild.remove(); box.appendChild(el); setTimeout(() => el.remove(), 4600);
  snd(988, .08, 'triangle', .05); snd(1319, .12, 'triangle', .05, 0, .08);
}
function showInv(back) {                         // 가방: 가진 능력·유물과 조합 진행
  if (back) G.invBack = back; if (G.invBack === 'play') { G.paused = true; G.aim = null; }
  const abs = AB.filter(a => a.kind === 'ab' && has(a.id)), rel = AB.filter(a => a.kind === 'relic' && has(a.id)), pips = n => '■'.repeat(n) + '□'.repeat(ABL - n), ic = id => `<img src="${byId(AB, id).icon}" alt="">`;
  const ent = (a, sub) => `<div class="entry"><img src="${a.icon}" alt=""><div><b>${a.name}${sub}</b><span>${a.d(Math.max(1, cnt(a.id)))}</span></div></div>`;
  showOverlay(`<h2>가방</h2><p class="mapst">${HERO().name ? HERO().name + ' · ' : ''}${CHR().name} · 공격력 ${atk()} · 방어도 ${G.def} · 체력 ${Math.round(G.hp)} / ${G.maxHp} · 골드 ${G.gold} · 다시 뽑기 ${G.rerolls}</p><div class="list inv">
    <h3>유물 ${rel.length}</h3>${rel.length ? rel.map(a => ent(a, '')).join('') : '<p class="none">아직 없다</p>'}
    <h3>능력 ${abs.length} / ${ABMAX}</h3>${abs.length ? abs.map(a => ent(a, ` <i class="pips">${pips(cnt(a.id))}</i>`)).join('') : '<p class="none">아직 없다</p>'}
    <h3>조합 — 두 능력이 모두 Lv${ABL}가 되면 완성</h3>${FUSE.map(([p, q, f]) => { const F = byId(AB, f), d = has(f); return `<div class="entry fz2${d ? ' done' : ''}"><div class="fzr">${ic(p)}<i>${cnt(p)}/${ABL}</i><u>+</u>${ic(q)}<i>${cnt(q)}/${ABL}</i><u>→</u>${ic(f)}</div><div><b>${F.name}${d ? ' — 완성' : ''}</b><span>${byId(AB, p).name} + ${byId(AB, q).name}<br>${F.desc.split(' — ')[1]}</span></div></div>`; }).join('')}</div>
    <button class="btn2" data-act="invclose">닫기</button>`);
}
function closeInv() {
  const b = G.invBack; G.invBack = null;
  if (b === 'choice') renderChoice(-1); else if (b === 'map') showMap(); else if (b === 'shop') showShop(); else if (b === 'pause') showPause(); else { G.paused = false; hideOverlay(); }
}
