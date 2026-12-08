'use strict';
// 로그퍼트 — 자동 저장 · 이어하기
// 지도 화면에 올 때마다 진행 중인 판을 저장한다. 던전 칸 안은 저장하지 않으므로, 도중에 끄면 그 칸에 들어가기 전의 지도로 돌아간다.
// 쓰러지거나 최종 보스를 넘기면 저장은 지워진다. "포기하고 타이틀로"는 지우지 않는다.
const SAVE_KEY = 'rogueputt_save', SAVE_VER = 1;
// 판(런) 상태 가운데 저장하는 값. newRun · applyHero · applyChar 가 정하는 것과 판 동안 쌓이는 것
const SAVE_F = ['ab', 'balls', 'club', 'hp', 'maxHp', 'atk', 'def', 'lv', 'xp', 'pending', 'kills', 'phoenixUsed', 'rerolls', 'gold', 'char', 'hero', 'syn', 'skCd'];

function saveRun() {
  if (!G.map || DEV.on || G.rush || !(G.hp > 0)) return;
  try {
    const M = G.map, d = { v: SAVE_VER, at: Date.now(), g: {}, map: {
      nodes: M.nodes.map(n => ({ id: n.id, row: n.row, col: n.col, next: n.next.slice(), type: n.type, sub: n.sub, done: !!n.done })),
      cur: M.cur ? M.cur.id : null, b1: !!M.b1, b2: !!M.b2, end: !!M.end } };
    for (const k of SAVE_F) d.g[k] = G[k];
    localStorage.setItem(SAVE_KEY, JSON.stringify(d));
  } catch (e) { /* 저장 공간이 없으면 저장 없이 진행 */ }
}
function clearSave() { try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* 무시 */ } }
function readSave() {                            // 읽을 수 없거나 형식이 다르면 조용히 지운다
  let d = null;
  try { const raw = localStorage.getItem(SAVE_KEY); if (!raw) return null; d = JSON.parse(raw); } catch (e) { d = null; }
  if (!d) { clearSave(); return null; }
  const ok = d.v === SAVE_VER && d.g && d.map && Array.isArray(d.map.nodes) && d.map.nodes.length > 1 && d.g.hp > 0 && Array.isArray(d.g.balls) && d.g.ab && typeof d.g.ab === 'object'
    && d.map.nodes.every(n => n && Array.isArray(n.next) && typeof n.type === 'string') && (d.map.cur === null || d.map.nodes.some(n => n.id === d.map.cur));
  if (!ok) { clearSave(); return null; }
  return d;
}
function saveInfo(d) {                           // 타이틀에 보여 줄 한 줄 요약
  const h = HEROES.find(q => q.id === d.g.hero), c = CHARS.find(q => q.id === d.g.char), cur = d.map.nodes.find(n => n.id === d.map.cur);
  return [h ? h.name : (c ? c.name : '모험가'), cur ? (cur.row + 1) + ' / ' + (MAP_ROWS + 1) + '단계' : '출발 전', '레벨 ' + d.g.lv, '체력 ' + Math.round(d.g.hp) + ' / ' + d.g.maxHp].join(' · ');
}
function loadRun() {
  const d = readSave(); if (!d) return false;
  DEV.on = false; G.rush = false;
  // newRun 과 같은 초기화 뒤에 저장값을 덮어쓴다
  Object.assign(G, { hole: 0, total: HOLES, levels: [], ab: {}, balls: ['brake'], armed: -1, club: 0, hp: 100, maxHp: 100, atk: 10, def: 0, lv: 1, xp: 0, pending: 0, kills: 0, phoenixUsed: false, rerolls: 2, spin: { x: 0, y: 0 }, slow: 0, bossFx: null, gold: 0, char: 'std', shop: null, inShop: false, hero: null, syn: false, rageT: 0, story: null, skCd: 0, invT: 0, frenzyT: 0, skFx: 0, pierceNext: false, eaten: null,
    offers: null, tavSel: null, tavBall: null, mode: null, picking: false, relicDue: 0, relicTotal: 0, ev: null, mg: null, aim: null, queue: null, fall: null, sink: null, cine: null, strokes: 0, over: false });
  for (const k of SAVE_F) if (d.g[k] !== undefined) G[k] = d.g[k];
  G.club = clamp(G.club | 0, 0, CLUBS.length - 1);
  for (const id of Object.keys(G.ab)) if (!AB.some(a => a.id === id)) delete G.ab[id];   // 없어진 능력은 버린다
  G.balls = G.balls.filter(id => BALLS.some(b => b.id === id)).slice(0, 3);
  const nodes = d.map.nodes.map(n => ({ id: n.id, row: n.row, col: n.col, next: n.next.slice(), type: n.type, sub: n.sub || null, done: !!n.done }));
  G.map = { nodes, cur: d.map.cur === null ? null : nodes.find(n => n.id === d.map.cur), hover: null, b1: !!d.map.b1, b2: !!d.map.b2, end: !!d.map.end };
  $('stage').classList.remove('cine'); document.body.classList.add('playing');
  G.state = 'map'; G.paused = true; startMusic(); renderHUD(); showMap();
  return true;
}

// ── 다른 파일을 고치지 않고 흐름에 끼워 넣는다 (함수 선언은 전역이라 감쌀 수 있다)
{
  const _showMap = showMap, _gameOver = gameOver, _showClear = showClear, _showTitle = showTitle;
  showMap = function () { saveRun(); return _showMap.apply(this, arguments); };
  gameOver = function () { const was = G.state; _gameOver.apply(this, arguments); if (was === 'play' && G.state === 'over' && G.map && !DEV.on && !G.rush) clearSave(); };
  showClear = function () { if (G.map && !DEV.on && !G.rush && isFinal()) clearSave(); return _showClear.apply(this, arguments); };
  showTitle = function () {
    _showTitle.apply(this, arguments);
    const d = readSave(), menu = $('overlay').querySelector('.title .menu'); if (!d || !menu) return;
    menu.insertAdjacentHTML('afterbegin', `<button class="btn start cont" data-act="continue">▶ 이어하기</button><p class="savenote">${saveInfo(d)}</p>`);
    const run = menu.querySelector('[data-act="run"]'); if (run) { run.classList.remove('btn', 'start'); run.classList.add('btn2', 'fresh'); run.textContent = '새 던전 입장'; }
  };
}
$('overlay').addEventListener('click', e => {
  const b = e.target.closest('[data-act="continue"]'); if (!b) return;
  startMusic(); snd(440, .05, 'square', .03);
  if (!loadRun()) showTitle();
});
// 창 모양이 바뀌어 다시 불러온 경우(main.js 의 fit): 타이틀을 거치지 않고 바로 이어서 한다
function bootResume() {
  let f = null; try { f = sessionStorage.getItem('rp_resume'); sessionStorage.removeItem('rp_resume'); } catch (e) { /* 무시 */ }
  if (f && readSave()) loadRun();
}
