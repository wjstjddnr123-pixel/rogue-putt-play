'use strict';
// 로그퍼트 — 모험가 · 여관 · 이야기 장면 · 설명 풍선 · 미니게임
// ───────── 모험가(캐릭터) 5명 · 여관 · 이야기 ─────────
// balls: 이 모험가가 내밀 수 있는 공 (그중 셋이 무작위로 나온다), fav: 궁합이 맞는 공
const HEROES = [
  { id: 'leon', name: '레온', job: '떠돌이 기사', d: '무너진 기사단의 마지막 생존자. 쓰러진 동료들의 안식을 빌러 왔다.', hp: 120, atk: 10, def: 2, sp: '불굴 — 체력이 30% 이하면 받는 피해가 절반', grit: true,
    balls: ['std', 'iron', 'rubber', 'fire', 'vamp'], fav: 'iron', syn: '방어도 +2', line: '기사단의 이름으로, 반드시 마지막 홀까지 간다.', look: { skin: '#f0c8a0', hair: '#e2b23c', body: '#b9b4c8', trim: '#6a7896', acc: 'helm' } },
  { id: 'mira', name: '미라', job: '숲의 사냥꾼', d: '심연으로 들어가 돌아오지 않은 동생을 찾고 있다.', hp: 90, atk: 12, def: 0, sp: '명사수 — 급소 확률 +10%, 드라이버 최대 세기 +10%', crit: .1, drive: .1,
    balls: ['std', 'feather', 'fire', 'gold', 'glass'], fav: 'feather', syn: '재사용 시간 -10% 추가', line: '동생이 이 아래에 있어. 소원 같은 건 필요 없어, 직접 찾을 거야.', look: { skin: '#e8b890', hair: '#6a3a1a', body: '#3f7a4a', trim: '#2a4a30', acc: 'hood' } },
  { id: 'volt', name: '볼트', job: '낙제 마법사', d: '학원에서 쫓겨난 견습 마법사. 심연의 마력으로 실력을 증명하려 한다.', hp: 80, atk: 9, def: 0, sp: '마력 — 자동 공격 능력의 피해 +30%, 시작 능력 선택지 +1', auto: 1.3, startPick: 1,
    balls: ['std', 'fire', 'glass', 'rubber', 'feather'], fav: 'fire', syn: '화상 피해 2배', line: '교수들한테 보여 줄 거야. 골프공에도 마법은 깃든다는 걸!', look: { skin: '#f0d0b0', hair: '#c8c0e0', body: '#6a44a8', trim: '#3a2470', acc: 'hat' } },
  { id: 'hanna', name: '한나', job: '행상인', d: '빚에 쫓기는 상인. 홀컵 바닥에 금화가 쌓여 있다는 소문을 믿는다.', hp: 100, atk: 9, def: 1, sp: '흥정 — 상점 가격 -25%, 골드 60을 들고 시작', shop: .75, gold: 60,
    balls: ['std', 'gold', 'rubber', 'iron', 'vamp'], fav: 'gold', syn: '골드 획득 +100% (기본 +50%)', line: '소원? 됐고, 금화나 한 자루 들고 나오면 돼.', look: { skin: '#d8a070', hair: '#c8502a', body: '#c8943a', trim: '#7a4a1a', acc: 'bandana' } },
  { id: 'grim', name: '그림', job: '광산의 싸움꾼', d: '심연에 삼켜진 광산 마을의 광부. 마을을 되찾겠다고 맹세했다.', hp: 110, atk: 13, def: 0, sp: '분노 — 피해를 입으면 5초 동안 공격력 +30%', rage: true,
    balls: ['std', 'vamp', 'iron', 'fire', 'gold'], fav: 'vamp', syn: '처치 시 회복 +3 추가', line: '내 마을을 삼킨 구멍이야. 돌려받을 때까지 친다.', look: { skin: '#c89070', hair: '#5a3a1a', body: '#8a5a3a', trim: '#4a2a14', acc: 'beard' } },
];
const NPCS = {
  ordo: { name: '오르도', job: "여관 '마지막 티샷' 주인", look: { skin: '#e0b088', hair: '#b9b4c8', body: '#f4f1e8', trim: '#8a6238', acc: 'bald' } },
  po: { name: '포', job: '던전의 캐디 요정', look: { skin: '#a8ecff', hair: '#6fe8ff', body: '#3a9ad0', trim: '#1c5a94', acc: 'sprite' } },
  scout: { name: '탐험가', job: '앞서 내려간 탐험대원', look: { skin: '#e0b890', hair: '#8a6238', body: '#5a6a4a', trim: '#2e3a28', acc: 'bandana' } },
  merchant: { name: '떠돌이 상인', job: '심연의 장사꾼', look: { skin: '#d8a878', hair: '#3a2a1a', body: '#8a3a5a', trim: '#4a1a30', acc: 'hat' } },
  nox: { name: '녹스', job: '검은 옷의 골퍼', look: { skin: '#c8c0d8', hair: '#0b0a12', body: '#2a2640', trim: '#0b0a12', acc: 'cowl' } },
};
const HERO_IMG = new Image(); HERO_IMG.src = ART.heroes;
const HERO_COL = { leon: 0, mira: 1, volt: 2, hanna: 3, grim: 4, nox: 5, ordo: 6, po: 7, scout: 8, merchant: 9 };
HEROES.forEach(h => h.look.id = h.id); Object.keys(NPCS).forEach(k => NPCS[k].look.id = k);
const NOHERO = {};
const HERO = () => HEROES.find(h => h.id === G.hero) || NOHERO;
const who = id => HEROES.find(h => h.id === id) || NPCS[id];
// 도트 인물. (x, y) = 발밑 가운데, s = 한 칸 크기
function drawHero(c, L, x, y, s, t, o = {}) {
  const hi = HERO_COL[L.id];                       // 수인 도트 그림(32x40)이 있으면 그것을 쓴다. s=2일 때 원래 크기
  if (hi !== undefined && HERO_IMG.complete && HERO_IMG.naturalWidth) {
    const bb = o.still ? 0 : Math.round(Math.sin(t * 2.2 + (o.ph || 0))) * (s > 2 ? 1 : .5) * s * .5, w = 16 * s, h = 20 * s, sm = c.imageSmoothingEnabled;
    c.imageSmoothingEnabled = false; c.drawImage(HERO_IMG, hi * 32, 0, 32, 40, Math.round(x - w / 2), Math.round(y - h + s + bb), w, h); c.imageSmoothingEnabled = sm; return;
  }
  const R2 = (dx, dy, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x + dx * s), Math.round(y + dy * s), w * s, h * s); };
  const bob = o.still ? 0 : Math.round(Math.sin(t * 2.2 + (o.ph || 0))) * (s > 2 ? 1 : .5), blink = !o.still && ((t * 1.3 + (o.ph || 0)) % 4) < .15;
  const yy = y; y = yy + bob * s * .5;
  if (L.acc === 'sprite') {                        // 캐디 요정: 작은 몸에 날개
    const f = Math.round(Math.sin(t * 9)) ; R2(-6, -13 + f, 3, 4, '#eaffff'); R2(3, -13 - f, 3, 4, '#eaffff');
    R2(-3, -14, 6, 6, L.skin); R2(-3, -15, 6, 2, L.hair); R2(-2, -8, 4, 4, L.body); if (!blink) { R2(-2, -12, 1, 2, '#0b0a12'); R2(1, -12, 1, 2, '#0b0a12'); } y = yy; return;
  }
  if (!o.seat) { R2(-3, -3, 2, 3, L.trim); R2(1, -3, 2, 3, L.trim); }
  R2(-5, -9, 2, 5, L.trim); R2(3, -9, 2, 5, L.trim);                         // 팔
  R2(-4, -10, 8, 7, '#0b0a12'); R2(-3, -9, 6, 6, L.body); R2(-3, -9, 6, 1, L.trim);   // 몸
  if (L.acc === 'bald') R2(-2, -8, 4, 5, '#c8a878');                          // 앞치마
  R2(-4, -17, 8, 8, '#0b0a12'); R2(-3, -16, 6, 6, L.skin);                    // 머리
  if (L.acc !== 'bald' && L.acc !== 'cowl') { R2(-3, -17, 6, 2, L.hair); R2(-4, -16, 1, 3, L.hair); R2(3, -16, 1, 3, L.hair); }
  if (!blink) { R2(-2, -14, 1, 2, '#0b0a12'); R2(1, -14, 1, 2, '#0b0a12'); }
  if (L.acc === 'helm') { R2(-4, -18, 8, 3, '#d8d4e6'); R2(-4, -15, 1, 3, '#8d87a3'); R2(3, -15, 1, 3, '#8d87a3'); R2(-1, -20, 2, 2, '#e0564e'); }
  else if (L.acc === 'hood') { R2(-4, -18, 8, 3, L.body); R2(-4, -15, 1, 5, L.body); R2(3, -15, 1, 5, L.body); R2(-1, -19, 2, 1, L.body); }
  else if (L.acc === 'hat') { R2(-5, -18, 10, 2, L.body); R2(-3, -20, 6, 2, L.body); R2(-2, -22, 4, 2, L.body); R2(-1, -24, 2, 2, L.body); R2(-3, -18, 6, 1, '#f0c552'); }
  else if (L.acc === 'bandana') { R2(-4, -17, 8, 2, '#e0564e'); R2(4, -16, 2, 1, '#e0564e'); R2(-3, -19, 6, 2, L.hair); }
  else if (L.acc === 'beard') { R2(-3, -12, 6, 4, L.hair); R2(-2, -8, 4, 1, L.hair); R2(-3, -17, 6, 1, L.hair); }
  else if (L.acc === 'bald') { R2(-2, -12, 4, 1, L.hair); R2(-4, -15, 1, 2, L.hair); R2(3, -15, 1, 2, L.hair); }
  else if (L.acc === 'cowl') { R2(-4, -18, 8, 4, L.trim); R2(-4, -14, 1, 5, L.trim); R2(3, -14, 1, 5, L.trim); R2(-2, -14, 1, 1, '#ff3a5a'); R2(1, -14, 1, 1, '#ff3a5a'); }
}
function applyHero(h, c) {
  G.hero = h.id; G.char = c.id; G.syn = h.fav === c.id;
  G.maxHp = G.hp = Math.round(h.hp * (c.hp || 100) / 100); G.atk = h.atk; G.def = h.def + (c.def || 0) + (G.syn && h.id === 'leon' ? 2 : 0); if (h.gold) G.gold = h.gold;
}
const price = it => Math.round(it.cost * (HERO().shop || 1));
// ── 여관: 다섯 모험가가 앉아 있다. 누르면 설명·수치·능력과 공 셋이 나온다
function ballTip(c) { return `<b>${c.name}</b>${c.sp}<br>` + charStats(c).filter(q => q[2]).map(q => `${q[0]} ${q[1]}`).join(' · '); }
function charStats(c) {
  const p = (v, low) => [Math.round((v || 1) * 100) + '%', (v || 1) === 1 ? 0 : ((v || 1) > 1) !== !!low ? 1 : -1];
  return [['피해', ...p(c.dmg)], ['체력', ...p((c.hp || 100) / 100)], ['방어도', '+' + (c.def || 0), Math.sign(c.def || 0)], ['넉백', ...p(c.kb)], ['최대 세기', ...p(c.pow)], ['재사용', ...p(c.cd, true)], ['바람', ...p(c.wind, true)]];
}
// ── 이야기 장면: 인물 그림 + 대사. lines = [[누구, 대사], …]
function story(lines, done) { G.story = { lines, i: 0, done }; renderStory(); }
function storyNext(skip) { const S = G.story; if (!S) return; if (!skip && S.i < S.lines.length - 1) { S.i++; renderStory(); return; } G.story = null; S.done(); }
const STORY = {
  intro: h => [['ordo', "어서 오게. '마지막 티샷'까지 온 걸 보니, 자네도 심연의 홀컵을 노리는군."], ['ordo', '던전 맨 아래, 봉인된 홀컵에 공을 넣은 자는 소원 하나를 이룬다네. 돌아온 자는 아직 없지만.'], [h.id, h.line], ['ordo', '지도를 주지. 길은 여러 갈래야. 엘리트가 지키는 방은 홀컵이 잠겨 있으니, 놈들을 쓰러뜨려 열쇠를 얻게.']],
  po: h => [['po', '이봐, 골퍼! 난 포. 이 던전에서 일하던 캐디야.'], ['po', '앞서 내려간 검은 옷의 골퍼가 홀컵마다 봉인을 걸고 다녀. 엘리트를 부리는 것도 그 녀석이야.'], [h.id, '검은 옷의 골퍼라… 이름은?'], ['po', '녹스. 조심해, 그 녀석 공은 한 번도 빗나간 적이 없대. 여기서부턴 내가 길을 봐 줄게!']],
  nox: h => [['nox', '여기까지 온 건 칭찬해 주지. 하지만 마지막 홀컵은 내 것이다.'], [h.id, '네가 녹스냐. 홀컵에 봉인을 건 이유가 뭐지?'], ['nox', '소원은 하나뿐이니까. 따라올 수 있으면 따라와 봐라.'], ['po', '보스 방 쪽으로 사라졌어! 모닥불에서 숨을 고르고 쫓아가자.']],
  boss: h => [['po', '이 문 너머야. 녹스가 깨워 둔 보스가 홀컵을 지키고 있어.'], ['po', '타수는 신경 쓰지 마. 붉은 예고를 피하고, 공으로 직접 맞혀!'], [h.id, h.id === 'grim' ? '말이 길다. 가자.' : '알았어. 끝을 보자.']],
  duel: h => [['nox', '또 만났군. 마침 홀컵이 하나 있다. 한 홀 승부 어때?'], [h.id, '좋아. 규칙은?'], ['nox', '간단하지. 같은 홀컵에 먼저 넣는 쪽이 이긴다. 기다려 주지 않으니 서둘러라.']],
  end: h => [['nox', '…제법이군. 하지만 여긴 첫 번째 홀일 뿐이다.'], ['nox', '심연은 더 깊다. 진짜 홀컵은 그 아래에 있지.'], ['po', '녹스가 더 아래로 내려갔어! …우리도 준비해서 따라가야겠지?'], ['ordo', '(이야기는 다음 여정에서 이어집니다)']],
};
function storyBeat(next) {                       // 지도에서 여정의 고비마다 한 번씩 장면이 나온다
  const M = G.map, h = HERO(); if (!M || !M.cur || !h.id) return false;
  const r = M.cur.row, k = r >= 6 && !M.b2 ? 'nox' : r >= 2 && !M.b1 ? 'po' : null; if (!k) return false;
  if (k === 'po') M.b1 = true; else { M.b1 = M.b2 = true; }
  story(STORY[k](h), next); return true;
}

// ───────── 마우스를 올리면 뜨는 설명 ─────────
function tipShow(html, cx, cy) {
  const el = $('tip'), st = $('stage').getBoundingClientRect(), k = st.width / VW;
  if (el.dataset.h !== html) { el.dataset.h = html; el.innerHTML = html; } el.classList.add('on');
  const w = el.offsetWidth, h2 = el.offsetHeight; let x = cx - st.left + 14 * k, y = cy - st.top - h2 - 10 * k;
  if (x + w > st.width - 4) x = cx - st.left - w - 14 * k; if (y < 4) y = cy - st.top + 18 * k;
  el.style.left = Math.max(4, x) + 'px'; el.style.top = y + 'px';
}
function tipHide() { $('tip').classList.remove('on'); }
$('stage').addEventListener('mousemove', e => { const el = e.target.closest && e.target.closest('[data-tip]'); if (el) tipShow(el.dataset.tip, e.clientX, e.clientY); else if (e.target.id !== 'mapc' && e.target.id !== 'tavc') tipHide(); });
$('stage').addEventListener('mouseleave', tipHide);
$('stage').addEventListener('mousedown', tipHide);
// 세로로 긴 도트 3D 지도: 아래에서 출발해 위쪽 끝의 보스에게 올라간다 (휠로 스크롤)
const MAP_H = 60 + (MAP_ROWS + 1) * 58 + 30;
const mapXY = n => n.type === 'boss' ? [220, 62] : [66 + n.col * 62 + Math.round((hsh(n.id, 3, 7) - .5) * 14), MAP_H - 46 - n.row * 58 + Math.round((hsh(n.id, 5, 7) - .5) * 12)];
const _ish = {};
function iconSh(g) { if (_ish[g]) return _ish[g]; const c = document.createElement('canvas'); c.width = c.height = 8; const x = c.getContext('2d'); x.drawImage(iconCv(g, '#fff'), 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#08070c'; x.fillRect(0, 0, 8, 8); return _ish[g] = c; }
function showMap() {
  G.state = 'map'; G.paused = true; G.inShop = false; G.aim = null; document.body.classList.add('playing'); renderHUD();
  if (storyBeat(showMap)) return;
  const leg = ['dungeon', 'elite', 'shop', 'event', 'game', 'duel', 'rest', 'boss'].map(k => `<span data-tip="<b>${NODE[k].name}</b>${NODE[k].d}"><img src="${iconURL(GLY[NODE[k].g], NODE[k].col, '#2a2236')}" alt="">${NODE[k].name}</span>`).join('');
  showOverlay(`<h2>던전 지도</h2><p class="mapst">${HERO().name ? HERO().name + ' · ' : ''}${CHR().name} · 체력 ${Math.round(G.hp)} / ${G.maxHp} · 레벨 ${G.lv} · 골드 ${G.gold} · ${G.map.cur ? (G.map.cur.row + 1) + ' / ' + (MAP_ROWS + 1) + '단계' : '출발 지점을 고르세요'}</p>
    <div class="mapscroll" id="mapsc"><canvas id="mapc" width="440" height="${MAP_H}"></canvas></div><div class="legend">${leg}</div>
    <div class="row"><span class="note">지도를 밀어 올려 봅니다 · 칸을 누르면 설명, 한 번 더 누르면 입장</span><button class="btn2 mini" data-act="inv:map">가방 보기</button><button class="btn2 mini" data-act="title">포기하고 타이틀로</button></div>`);
  $('overlay').classList.add('mapv');
  const cv2 = $('mapc'), sc = $('mapsc'), at = e => { const r = cv2.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 440, y = (e.clientY - r.top) / r.height * MAP_H; let best = null, bd = 22; for (const n of G.map.nodes) { const [nx, ny] = mapXY(n), d = Math.hypot(nx - x, ny - 8 - y); if (d < bd) { bd = d; best = n; } } return best; };
  cv2.addEventListener('mousemove', e => { const n = at(e), can = n && mapAvail().includes(n); G.map.hover = n; cv2.style.cursor = can ? 'pointer' : 'default'; if (n) { const i = nodeInfo(n); tipShow(`<b>${i.name}</b>${i.d}${can ? '<br><i>눌러서 들어간다</i>' : n.done ? '<br><i>지나온 곳</i>' : ''}`, e.clientX, e.clientY); } else tipHide(); });
  cv2.addEventListener('mouseleave', () => { G.map.hover = null; tipHide(); });
  cv2.addEventListener('click', e => { const n = at(e); if (n && document.body.classList.contains('touch') && G.map.sel !== n) { const i = nodeInfo(n), can = mapAvail().includes(n); G.map.sel = G.map.hover = n; tipShow(`<b>${i.name}</b>${i.d}${can ? '<br><i>한 번 더 누르면 들어간다</i>' : n.done ? '<br><i>지나온 곳</i>' : ''}`, e.clientX, e.clientY); return; }
    if (n && mapAvail().includes(n)) { G.map.sel = null; snd(660, .06, 'square', .04); tipHide(); if (n.type === 'boss' && HERO().id) story(STORY.boss(HERO()), () => enterNode(n)); else if (n.type === 'duel' && HERO().id) story(STORY.duel(HERO()), () => enterNode(n)); else enterNode(n); } });
  const fy = G.map.cur ? mapXY(G.map.cur)[1] : MAP_H - 46; sc.scrollTop = fy / MAP_H * sc.scrollHeight - sc.clientHeight * .62;
  drawMap();
}
function drawMap() {
  const cv2 = $('mapc'); if (!cv2 || !G.map) return;
  const c = cv2.getContext('2d'), M = G.map, t = G.time, av = mapAvail(), bl = Math.floor(t * 4) % 2, W = 440, H = MAP_H; c.imageSmoothingEnabled = false; c.globalAlpha = 1;
  // 동굴 바닥: 위로 갈수록 어둡고 붉어진다. 양옆은 바위벽
  for (let y = 0; y < H; y += 8) { const u = y / H, f = Math.floor(u * 6) / 6; c.fillStyle = `rgb(${Math.round(34 - 14 * f + 26 * (1 - u) * (1 - u) * 0)},${Math.round(20 + 12 * f)},${Math.round(30 + 22 * f)})`; c.fillRect(0, y, W, 8); }
  for (let y = 0; y < H; y += 6) for (let x = (y % 12) ? 5 : 0; x < W; x += 11) if (hsh(x, y, 91) < .18) { c.fillStyle = hsh(x, y, 92) < .5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.22)'; c.fillRect(x, y, 3, 2); }
  for (let y = 0; y < H; y += 10) for (const s of [0, 1]) { const w = 22 + Math.floor(hsh(y, s, 93) * 26), x = s ? W - w : 0; c.fillStyle = '#17131f'; c.fillRect(x, y, w, 10); c.fillStyle = '#2a2436'; c.fillRect(s ? x : x + w - 3, y, 3, 10); c.fillStyle = '#0b0a12'; c.fillRect(x, y + 8, w, 2); }
  for (let i = 0; i < 9; i++) for (const s of [0, 1]) { const y = 40 + i * 84 + s * 40, x = s ? W - 34 : 30; c.fillStyle = '#3a240f'; c.fillRect(x, y, 3, 9); c.fillStyle = Math.floor(t * 8 + i + s) % 2 ? '#ffd24a' : '#ff8a3a'; c.fillRect(x - 1, y - 5 - (Math.floor(t * 6 + i) % 2), 5, 5); c.globalAlpha = .1; c.fillStyle = '#ff8a3a'; c.fillRect(x - 20, y - 22, 44, 44); c.globalAlpha = 1; }
  // 보스의 성채 (맨 위)
  c.fillStyle = '#1a0c18'; c.fillRect(150, 6, 140, 44); c.fillStyle = '#2a1424'; for (let x = 150; x < 290; x += 20) c.fillRect(x, 0, 12, 10); c.fillStyle = '#0b0a12'; c.fillRect(206, 24, 28, 26); c.globalAlpha = .25 + .1 * Math.sin(t * 3); c.fillStyle = '#ff3a5a'; c.fillRect(140, 0, 160, 90); c.globalAlpha = 1;
  // 길: 징검돌이 이어진다
  for (const n of M.nodes) for (const id of n.next) {
    const o = mapNode(id), [x0, y0] = mapXY(n), [x1, y1] = mapXY(o), hot = n === M.cur, walked = n.done && o.done, k = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / 11));
    for (let i = 1; i < k; i++) { const x = Math.round(x0 + (x1 - x0) * i / k), y = Math.round(y0 + (y1 - y0) * i / k) + 4; c.fillStyle = '#0b0a12'; c.fillRect(x - 3, y, 7, 5); c.fillStyle = walked ? '#3f8a4c' : hot ? (bl ? '#f0c552' : '#b8862a') : '#4a4460'; c.fillRect(x - 3, y - 1, 7, 3); c.fillStyle = walked ? '#2f6a3c' : hot ? '#8c6a1c' : '#2e2a40'; c.fillRect(x - 3, y + 2, 7, 2); }
  }
  // 칸: 돌 받침대(윗면 + 앞면) 위에 입체 아이콘이 서 있다
  for (const n of [...M.nodes].sort((a, b) => mapXY(a)[1] - mapXY(b)[1])) {
    const [x, y] = mapXY(n), i = nodeInfo(n), boss = n.type === 'boss', s = boss ? 4 : 2, w = boss ? 30 : 17, can = av.includes(n), hov = n === M.hover, cur = n === M.cur, old = n.done && !cur;
    const top = cur ? '#f4f1e8' : can ? (bl ? '#f0c552' : '#c8943a') : old ? '#3f6a4c' : '#6a6484', side = cur ? '#8d87a3' : can ? '#8c6a1c' : old ? '#24402c' : '#3b3550';
    pdisc(c, x + 2, y + 15, w + 3, 5, 'rgba(0,0,0,.5)');
    c.fillStyle = '#0b0a12'; c.fillRect(x - w - 1, y - 1, w * 2 + 2, 19); c.fillStyle = side; c.fillRect(x - w, y + 8, w * 2, 9); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(x - w, y + 14, w * 2, 3);
    c.fillStyle = top; c.fillRect(x - w, y, w * 2, 8); c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(x - w, y, w * 2, 2); c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(x - w, y + 6, w * 2, 2);
    if (hov) { c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.strokeRect(x - w - 2, y - 2, w * 2 + 4, 21); }
    const iy = y - 8 * s + 2 - (can ? (bl ? 3 : 0) : 0) - (boss ? Math.round(Math.sin(t * 2) * 2) : 0);
    pdisc(c, x, y + 3, 5 * s / 2 + 2, 2, 'rgba(0,0,0,.45)');
    c.globalAlpha = old ? .4 : !can && !cur && M.cur && n.row <= M.cur.row ? .3 : 1;
    c.drawImage(iconSh(i.g), x - 4 * s + 2, iy + 2, 8 * s, 8 * s); c.drawImage(iconSh(i.g), x - 4 * s + 1, iy + 1, 8 * s, 8 * s); c.drawImage(iconCv(i.g, i.col), x - 4 * s, iy, 8 * s, 8 * s);
    c.globalAlpha = 1;
  }
  if (M.cur) { const [x, y] = mapXY(M.cur); if (HERO().look) drawHero(c, HERO().look, x + 14, y + 8, 1, t); else tBall(c, x + 14, y + 4); }
}
// 이벤트: 여정에서 만나는 사람과 흔적. [버튼 이름, 설명, 필요한 골드, 결과 함수]
const EVENTS = [
  { t: '쓰러진 탐험가', w: 'scout', s: '앞서 내려간 탐험대의 한 사람이 벽에 기대어 있다. "검은 옷의 골퍼가… 홀컵을 잠갔어. 엘리트를 쓰러뜨려야 열쇠가…"', o: [['상처를 돌봐 준다', '체력 -10 · 고마움의 표시로 유물 하나', 0, () => { G.hp = Math.max(1, G.hp - 10); return giveRelic() + ' 탐험가는 여관으로 돌아갔다.'; }], ['짐을 대신 맡는다', '골드 +40', 0, () => { G.gold += 40; return '"가져가. 난 이제 못 쓰니까." 골드 +40'; }], ['지나간다', '', 0, () => '걸음을 재촉했다.']] },
  { t: '포의 지름길', w: 'po', s: '"잠깐! 이 길은 내가 잘 알아. 뭘 봐 줄까, 퍼팅 라인? 아니면 스윙 자세?"', o: [['퍼팅 라인을 본다', '다시 뽑기 +2', 0, () => { G.rerolls += 2; return '"거봐, 살짝 왼쪽이라니까." 다시 뽑기 +2'; }], ['스윙 자세를 고친다', '공격력 +2', 0, () => { G.atk += 2; return '"허리를 더 써!" 공격력 +2'; }]] },
  { t: '녹스의 봉인 문양', w: 'nox', s: '바닥에 검은 문양이 새겨져 있다. 가까이 가자 녹스의 목소리가 울린다. "힘을 원하나? 대가를 내라."', o: [['대가를 치른다', '체력 -15 · 무작위 유물', 0, () => { G.hp = Math.max(1, G.hp - 15); return giveRelic(); }], ['문양을 부순다', '골드 +30', 0, () => { G.gold += 30; return '문양이 깨지며 금화가 쏟아졌다. 골드 +30'; }]] },
  { t: '떠돌이 상인', w: 'merchant', s: '"여기까지 내려온 손님은 오랜만이네. 싸게 줄게. 물론 선불이야."', o: [['비급을 산다', '골드 -40 · 즉시 레벨업', 40, () => { G.gold -= 40; G.lv++; G.pending++; return '비급을 익혔다. 레벨이 올랐다!'; }], ['약을 산다', '골드 -20 · 체력 +30', 20, () => { G.gold -= 20; G.hp = Math.min(G.maxHp, G.hp + 30); return '쓴 약이지만 효과는 좋다. 체력 +30'; }], ['거절한다', '', 0, () => '상인은 어깨를 으쓱하고 사라졌다.']] },
  { t: '탐험대의 야영지', w: 'po', s: '"여긴 탐험대가 쉬던 자리야. 캐디백이 하나 남았네… 주인은 돌아오지 못한 모양이야."', o: [['특수 공을 챙긴다', '특수 공 2개 (빈칸만큼)', 0, () => { let k = 0; while (G.balls.length < 3 && k < 2) { G.balls.push(pick(BALLS).id); k++; } return k ? '특수 공 ' + k + '개를 챙겼다.' : '빈칸이 없어 챙기지 못했다.'; }], ['장갑을 챙긴다', '최대 체력 +10', 0, () => { G.maxHp += 10; G.hp += 10; return '손에 꼭 맞는다. 최대 체력 +10'; }]] },
  { t: '맑은 샘', w: 'po', s: '"여긴 내가 아끼는 샘이야. 마셔도 되고, 씻어도 돼. 둘 다는 안 돼!"', o: [['마신다', '체력을 전부 회복', 0, () => { G.hp = G.maxHp; return '온몸에 힘이 돈다. 체력을 전부 회복했다.'; }], ['몸을 씻는다', '최대 체력 +15', 0, () => { G.maxHp += 15; G.hp += 15; return '개운하다. 최대 체력 +15'; }]] },
  { t: '내기 한 판', w: 'nox', s: '녹스의 그림자가 홀컵 하나를 가리킨다. "한 번에 넣으면 금화를 주지. 못 넣으면… 알겠지."', o: [['받아들인다', '절반 확률로 골드 +70, 아니면 체력 -15', 0, () => rnd() < .5 ? (G.gold += 70, '공이 그대로 빨려 들어갔다. 골드 +70') : (G.hp = Math.max(1, G.hp - 15), '컵을 스치고 나왔다… 체력 -15')], ['무시한다', '', 0, () => '"겁쟁이군." 그림자가 흩어졌다.']] },
];
const REST = { t: '모닥불', w: 'po', s: '"보스 방이 코앞이야. 여기서 숨 좀 돌려. 쉬어도 좋고, 스윙을 가다듬어도 좋아."', o: [['쉰다', '체력을 최대치의 40%만큼 회복', 0, () => { const n = Math.round(G.maxHp * .4); G.hp = Math.min(G.maxHp, G.hp + n); return '푹 쉬었다. 체력 +' + n; }], ['단련한다', '즉시 레벨업 — 능력을 하나 고른다', 0, () => { G.lv++; G.pending++; return '스윙을 가다듬었다. 레벨이 올랐다!'; }]] };
// ───────── 어두운 술집: 모험가들이 저마다 다른 자리에 있다. 누르면 창이 뜬다 ─────────
// x, y = 발밑, s = 크기(멀수록 작다), seat = 앉음
const TAV_POS = { leon: { x: 94, y: 214, s: 4, seat: true }, mira: { x: 398, y: 152, s: 3, seat: false }, volt: { x: 331, y: 122, s: 3, seat: true }, hanna: { x: 268, y: 210, s: 4, seat: true }, grim: { x: 150, y: 130, s: 3, seat: true } };
const tavL = document.createElement('canvas'); tavL.width = 440; tavL.height = 240;
function showTavern(sel) {
  G.paused = true; G.aim = null; if (!G.offers) G.offers = {};
  if (sel !== undefined) { G.tavSel = sel; G.tavBall = null; }
  const h = HEROES.find(q => q.id === G.tavSel);
  let pop = '';
  if (h) {                                         // 고른 모험가의 창
    if (!G.offers[h.id]) { const pool = h.balls.map(id => byId(CHARS, id)), un = shuffle(pool.filter(unlocked)); G.offers[h.id] = un.slice(0, 3).concat(shuffle(pool.filter(c => !unlocked(c)))).slice(0, 3); }
    const off = G.offers[h.id], lk = h.balls.map(id => byId(CHARS, id)).filter(c => !unlocked(c)), b = byId(CHARS, G.tavBall), hp = Math.round(h.hp * ((b && b.hp) || 100) / 100);
    const atkV = Math.round(h.atk * ((b && b.dmg) || 1)), defV = h.def + ((b && b.def) || 0) + (b && h.fav === b.id && h.id === 'leon' ? 2 : 0);
    const bar = (lb, v, max, col) => `<div class="tsb"><span>${lb}</span><i style="--c:${col}">${Array.from({ length: 12 }, (_, k) => `<u${k < Math.round(clamp(v / max, 0, 1) * 12) ? ' class="on"' : ''}></u>`).join('')}</i><b>${v}</b></div>`;
    pop = `<div class="tavpop tsel"><button class="tavx" data-act="tavclose">✕</button><div class="tsfig"><canvas id="tavbig" width="113" height="125"></canvas></div><div class="tavh"><b>${h.name}</b><em>${h.job}</em></div>
      <div class="tsbars">${bar('체력', hp, 120, '#e0564e')}${bar('공격력', atkV, 26, '#f0c552')}${bar('방어도', defV, 6, '#6a8ad8')}</div>
      <div class="tavi"><span>${h.d}</span>
      <p class="chsp"><b>능력</b>${h.sp}</p>
      <div class="tavbs">` + off.map(c => { const ok = unlocked(c), fav = h.fav === c.id; return `<button class="tball${G.tavBall === c.id ? ' sel' : ''}${ok ? '' : ' lock'}${fav ? ' fav' : ''}" data-act="tball:${c.id}" data-tip="${ballTip(c)}${fav ? '<br><i>궁합 — ' + h.syn + '</i>' : ''}"${ok ? '' : ' disabled'}><img src="${ok ? 'art/gpt_set/balls/sd/' + c.id + '.png' : ballIcon('#3b3550')}" alt=""><b>${c.name}</b><span>${ok ? c.d : '잠김'}</span>${fav ? '<em>궁합</em>' : ''}</button>`; }).join('') + `</div>
      ${lk.length ? `<p class="tavlk">잠긴 공 — ${lk.map(c => `${c.name}: ${c.need[2]} (${Math.min(META[c.need[0]], c.need[1])}/${c.need[1]})`).join(' · ')}</p>` : ''}
      <button class="btn" data-act="depart"${b ? '' : ' disabled'}>${b ? '출발 — ' + b.name : '공을 고르세요'}</button></div></div>`;
  }
  showOverlay(`<canvas id="tavc" width="1760" height="960"></canvas><p class="tavcap">여관 '마지막 티샷' — 함께 내려갈 모험가에게 말을 걸어 보세요</p>${pop}<button class="btn2 mini tavback" data-act="title">타이틀로</button>`);
  $('overlay').classList.add('tav');
  const cv2 = $('tavc'), at = e => { const r = cv2.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 440, y = (e.clientY - r.top) / r.height * 240; let k = -1; HEROES.forEach((q, i) => { const p = TAV_POS[q.id]; if (Math.abs(x - p.x) < 6 * p.s && y > p.y - 26 * p.s && y < p.y + 4) k = i; }); return k; };
  cv2.addEventListener('mousemove', e => { const k = at(e); G.tavHover = k; cv2.style.cursor = k >= 0 ? 'pointer' : 'default'; if (k >= 0) tipShow(`<b>${HEROES[k].name} · ${HEROES[k].job}</b>${HEROES[k].sp}<br><i>눌러서 말을 건다</i>`, e.clientX, e.clientY); else tipHide(); });
  cv2.addEventListener('mouseleave', () => { G.tavHover = -1; tipHide(); });
  cv2.addEventListener('click', e => { const k = at(e); if (k >= 0) { snd(660, .06, 'square', .04); tipHide(); showTavern(HEROES[k].id); } else if (G.tavSel) showTavern(null); });
  drawTavern();
}
// 고른 모험가의 큰 그림(원형 105×115). 한 장짜리 그림을 숨쉬듯 움직인다: 윗몸이 1px 오르내리고, 그림자가 따라 줄었다 늘고, 가끔 반짝인다
const BIG_IMG = {};
function drawTavBig() {
  const cv2 = $('tavbig'), id = G.tavSel; if (!cv2 || !id || typeof ART_BIG === 'undefined' || !ART_BIG[id]) return;
  const im = BIG_IMG[id] || (BIG_IMG[id] = Object.assign(new Image(), { src: ART_BIG[id] })); if (!im.complete || !im.naturalWidth) return;
  const c = cv2.getContext('2d'), t = Math.floor(performance.now() / 1000 * 12) / 12, W = 113, H = 125, x0 = 4, y0 = 6, cut = 66;
  const br = Math.sin(t * 2.4) > .2 ? 1 : 0, sway = Math.sin(t * 1.2) > .92 ? 1 : 0;                  // 숨: 윗몸이 1px 올라간다 / 가끔 한 번 더 들썩
  c.imageSmoothingEnabled = false; c.clearRect(0, 0, W, H);
  const pulse = Math.floor(t * 3) % 2; c.fillStyle = 'rgba(240,197,82,.10)'; for (let r = 0; r < 4; r++) { const w = 92 - r * 18 + pulse * 2; c.fillRect(Math.round(W / 2 - w / 2), 26 + r * 9, w, 70 - r * 16); }   // 뒤의 불빛
  c.fillStyle = 'rgba(0,0,0,.45)'; const sw = 60 - br * 4; c.fillRect(Math.round(W / 2 - sw / 2), y0 + 110, sw, 4); c.fillRect(Math.round(W / 2 - sw / 2) + 6, y0 + 114, sw - 12, 2);   // 그림자
  c.drawImage(im, 0, cut, 105, 115 - cut, x0, y0 + cut, 105, 115 - cut);                              // 아랫몸은 그대로
  if (br + sway) c.drawImage(im, 0, cut - 1, 105, 1, x0, y0 + cut - br - sway, 105, br + sway);       // 벌어진 틈은 한 줄을 늘려 메운다
  c.drawImage(im, 0, 0, 105, cut, x0, y0 - br - sway, 105, cut);                                      // 윗몸
  const k = Math.floor(t * 1.1), ph = (t * 1.1) % 1;                                                  // 가끔 반짝이는 별
  if (ph < .35) { const sx = 14 + ((k * 37) % 84), sy = 10 + ((k * 53) % 60), a = ph < .12 || ph > .24 ? 1 : 2; c.fillStyle = '#fff3b0'; c.fillRect(sx, sy - a, 1, a * 2 + 1); c.fillRect(sx - a, sy, a * 2 + 1, 1); }
}
const TAV_BG = Object.assign(new Image(), { src: typeof ART_TAVERN === 'undefined' ? '' : ART_TAVERN });
// 배경은 한 장 그림(art/tavern). 그 위에 코드로 움직임을 얹는다: 불꽃 일렁임, 등불·촛불 숨쉬는 빛, 달빛 속 먼지, 불티
const TAV_GLOW = [[80, 100, 62, '255,140,50', 8, 0], [170, 45, 26, '255,190,90', 5.3, 1], [236, 49, 26, '255,190,90', 4.7, 2.2], [360, 49, 26, '255,190,90', 5.9, 3.1], [52, 152, 20, '255,200,110', 7.1, .7], [214, 144, 20, '255,200,110', 6.3, 1.9], [379, 157, 20, '255,200,110', 6.7, 4]];
function drawTavern() {
  const cv2 = $('tavc'); if (!cv2) return;
  const c = cv2.getContext('2d'), t = Math.floor(G.time * 12) / 12, R = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };   // 움직임은 초당 12장으로 끊는다
  c.setTransform(4, 0, 0, 4, 0, 0); c.imageSmoothingEnabled = false; c.globalAlpha = 1;                 // 캔버스는 1760x960, 좌표는 440x240 그대로
  const ok = TAV_BG.complete && TAV_BG.naturalWidth;
  if (ok) c.drawImage(TAV_BG, 0, 0, 440, 240); else R(0, 0, 440, 240, '#14102a');
  if (ok) {                                                                                   // 벽난로 불꽃: 그림의 불을 2px 기둥으로 잘라 높이를 따로 늘였다 줄인다
    for (let x = 62; x < 102; x += 2) { const k = 1 + .08 * Math.sin(t * 9 + x * .7) + .05 * Math.sin(t * 5.3 + x * 1.9), h = Math.round(34 * k); c.drawImage(TAV_BG, x * 4, 328, 8, 136, x, 116 - h, 2, h); }
  }
  for (let i = 0; i < 5; i++) { const p = (t * .45 + i * .21) % 1, ex = 66 + ((i * 37) % 28) + Math.round(Math.sin(t * 2 + i * 2) * 2); c.globalAlpha = 1 - p; R(ex, Math.round(96 - p * 34), 1, 1, i % 2 ? '#ffd24a' : '#ff8a3a'); }   // 불티
  c.globalAlpha = 1;
  for (const [fx, fy] of [[52, 148], [214, 140], [379, 153]]) { const f = Math.floor(t * 7 + fx) % 3; R(fx - 1, fy - 2 - (f === 0 ? 1 : 0), 2, 2 + (f === 0 ? 1 : 0), '#fff0a0'); if (f === 1) R(fx, fy - 4, 1, 1, '#ffd24a'); }   // 촛불
  for (let i = 0; i < 16; i++) {                                                              // 달빛 줄기 속 먼지: 창(410,60)에서 바닥(310,200)으로 비스듬히 떨어진다
    const p = (t * .035 + i * .137) % 1, w = ((i * 53) % 40) - 20, x = Math.round(404 - p * 100 + w + Math.sin(t * .8 + i) * 3), y = Math.round(70 + p * 140);
    c.globalAlpha = (.35 + .35 * Math.sin(t * 2.1 + i * 1.3)) * Math.sin(p * Math.PI); R(x, y, 1, 1, '#cfe0ff');
  }
  c.globalAlpha = 1;
  for (let i = 0; i < 4; i++) if (Math.floor(t * 1.5 + i * 1.7) % 5 === 0) R([398, 411, 404, 420][i], [34, 54, 66, 76][i], 1, 1, '#ffffff');   // 창밖 별 깜박임
  const bar = () => { if (ok) c.drawImage(TAV_BG, 852, 316, 624, 184, 213, 79, 156, 46); };
  drawHero(c, NPCS.ordo.look, 244, 94, 3, t, { seat: true, ph: 5 }); bar();                   // 주인: 바 뒤에 서 있다 (바 그림을 다시 덮는다)
  const order = [...HEROES].sort((a, b) => TAV_POS[a.id].y - TAV_POS[b.id].y);
  for (const h of order) {
    const p = TAV_POS[h.id], i = HEROES.indexOf(h);
    pdisc(c, p.x, p.y + 2, 6 * p.s, 2 * p.s, 'rgba(0,0,0,.45)');
    drawHero(c, h.look, p.x, p.y, p.s, t, { seat: p.seat, ph: i * 1.3 });
    if (h.id === 'hanna') for (let k = 0; k < 5; k++) R(222 + k * 5, 153 - (k % 2) * 2, 4, 4, Math.floor(t * 3 + k) % 4 ? '#ffd24a' : '#fff3b0');   // 탁자 위 금화
    if (h.id === 'volt') { R(316, 75, 14, 8, '#6a44a8'); R(317, 76, 12, 6, '#f4f1e8'); R(323, 75, 1, 8, '#3a2470'); }                                // 바 위의 책
  }
  // 어둠과 불빛: 그림에 빛이 이미 들어 있어 어둠은 옅게만 덮고, 불빛 자리와 고른 모험가를 뚫는다
  const l = tavL.getContext('2d'); l.globalCompositeOperation = 'source-over'; l.clearRect(0, 0, 440, 240); l.fillStyle = 'rgba(6,4,16,.38)'; l.fillRect(0, 0, 440, 240); l.globalCompositeOperation = 'destination-out';
  const lit = (x, y, r, a) => { const g = l.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(.5, `rgba(0,0,0,${a * .6})`); g.addColorStop(1, 'rgba(0,0,0,0)'); l.fillStyle = g; l.fillRect(x - r, y - r, r * 2, r * 2); };
  lit(80, 104, 120 + Math.sin(t * 8) * 6, .95); lit(170, 46, 60, .8); lit(236, 50, 60, .8); lit(360, 50, 60, .8); lit(52, 158, 44, .8); lit(214, 150, 48, .8); lit(379, 164, 44, .8); lit(380, 120, 90, .7);
  HEROES.forEach((h, i) => { const p = TAV_POS[h.id]; if (G.tavSel === h.id) lit(p.x, p.y - 10 * p.s, 26 * p.s, 1); else if (G.tavHover === i) lit(p.x, p.y - 10 * p.s, 20 * p.s, .8); });
  c.imageSmoothingEnabled = true; c.drawImage(tavL, 0, 0); c.imageSmoothingEnabled = false;
  c.globalCompositeOperation = 'lighter';                                                     // 번지는 빛(블룸): 불빛마다 제 박자로 숨쉰다
  for (const [x, y, r, col, sp, ph] of TAV_GLOW) { const a = .16 + .07 * Math.sin(t * sp + ph) + .03 * Math.sin(t * sp * 2.7 + ph), g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
  c.globalCompositeOperation = 'source-over';
  HEROES.forEach((h, i) => { const p = TAV_POS[h.id]; if (G.tavSel === h.id || G.tavHover === i) { const ay = p.y - 27 * p.s - 6 + (G.tavSel === h.id ? Math.round(Math.sin(t * 6)) * 2 : 0); R(p.x - 5, ay, 10, 3, G.tavSel === h.id ? '#f0c552' : '#fff'); R(p.x - 3, ay + 3, 6, 2, G.tavSel === h.id ? '#f0c552' : '#fff'); R(p.x - 1, ay + 5, 2, 2, G.tavSel === h.id ? '#f0c552' : '#fff'); } });
  if (typeof drawTavBig === 'function') drawTavBig();
}

// ───────── 글자가 한 자씩 찍히는 설명 ─────────
let typer = null;
function typeText(el, txt) {                       // 전체 글을 안 보이게 먼저 깔아 두고 앞에서부터 드러낸다 → 찍히는 동안 상자 크기·줄바꿈이 변하지 않는다
  clearInterval(typer); let i = 0; el.dataset.full = txt; el.innerHTML = '<span></span><span class="ghost"></span>';
  const on = el.firstChild, off = el.lastChild; off.textContent = txt;
  typer = setInterval(() => { i += 2; on.textContent = txt.slice(0, i); off.textContent = txt.slice(i); if (i % 6 === 0) snd(700, .012, 'square', .01); if (i >= txt.length) { clearInterval(typer); typer = null; el.textContent = txt; } }, 26);
}
function typeSkip() { if (!typer) return false; clearInterval(typer); typer = null; document.querySelectorAll('[data-full]').forEach(e => { e.textContent = e.dataset.full; }); return true; }
// 장면: 왼쪽에 큰 도트 인물, 오른쪽 아래에 말 상자
function vn(id, title, text, inner) {
  const w = who(id);
  showOverlay(`<div class="vn"><canvas id="stc" width="60" height="100"></canvas><div class="vnbox">${title ? `<i class="vntag">${title}</i>` : ''}<b class="vnn">${w.name}<em>${w.job}</em></b><p class="vnt" id="vnt"></p>${inner}</div></div>`);
  $('overlay').classList.add('storyv'); G.vnWho = w;
  typeText($('vnt'), text); drawVn();
}
function drawVn() { const cv2 = $('stc'); if (!cv2 || !G.vnWho) return; const c = cv2.getContext('2d'); c.imageSmoothingEnabled = false; c.clearRect(0, 0, 60, 100); pdisc(c, 30, 96, 18, 3, 'rgba(0,0,0,.5)'); drawHero(c, G.vnWho.look, 30, 95, 3, G.time, { ph: 1 }); }
function renderStory() {
  const S = G.story, [id, text] = S.lines[S.i], last = S.i === S.lines.length - 1; G.paused = true;
  vn(id, '', text, `<div class="vno row"><button class="btn" data-act="st">${last ? '계속' : '다음 ▶'}</button>${last ? '' : '<button class="btn2 mini" data-act="stskip">건너뛰기</button>'}</div>`);
  snd(id === 'nox' ? 180 : 520, .05, 'square', .03);
}
function showEvent(ev) {
  G.ev = ev; G.state = 'map'; G.paused = true;
  vn(ev.w, ev.t, ev.s, `<div class="vno">` + ev.o.map((o, i) => `<button class="btn2" data-act="ev:${i}"${G.gold >= o[2] ? '' : ' disabled'}><b>${o[0]}</b><span>${o[1]}${o[2] && G.gold < o[2] ? ' (골드 부족)' : ''}</span></button>`).join('') + `</div>`);
  chord(ev === REST ? [330, 392, 494] : [392, 466, 587], .09, .25);
}
function eventResult(who2, title, text) { vn(who2, title, text, `<div class="vno row"><button class="btn" data-act="tomap">계속</button></div>`); }

// ───────── 미니게임: 던전 밖에서 하는 놀이 둘 ─────────
// 게이지 멈추기: 움직이는 표시를 초록 칸에서 멈춘다 (3번). 컵 고르기: 섞이는 컵 셋 중 공이 든 컵을 맞힌다
function showMini(kind) {
  G.state = 'map'; G.paused = true;
  G.mg = kind === 'gauge' ? { kind, round: 0, hits: 0, res: [], pos: 0, dir: 1, zone: [.38, .62], sp: 1.1, wait: 0, msg: '' }
    : { kind, ph: 'show', t: 0, ball: Math.floor(rnd() * 3), slot: [0, 1, 2], swaps: 6 + Math.min(4, Math.floor(depth() / 2)), sw: null, pick: -1 };
  vn('po', kind === 'gauge' ? '퍼팅 감각 훈련' : '컵 고르기', kind === 'gauge' ? '움직이는 표시를 초록 칸에서 멈춰 봐! 세 번 하는데, 갈수록 빨라져. 다 맞히면 좋은 걸 줄게.' : '공을 컵 하나에 넣고 섞을 거야. 눈 떼지 마! 공이 든 컵을 맞히면 골드랑 다시 뽑기를 줄게.',
    `<canvas id="mgc" width="220" height="70"></canvas><div class="vno row"><button class="btn" id="mgbtn" data-act="mg">${kind === 'gauge' ? '멈춰!' : '섞기 시작'}</button></div>`);
  $('mgc').addEventListener('click', e => { const r = e.target.getBoundingClientRect(); miniClick((e.clientX - r.left) / r.width * 220); });
}
function miniEnd(text) { G.mg = null; renderHUD(); eventResult('po', '', text); }
function miniClick(x) {
  const m = G.mg; if (!m) return;
  if (m.kind === 'gauge') {
    if (m.wait > 0) return; const ok = m.pos >= m.zone[0] && m.pos <= m.zone[1]; m.hits += ok ? 1 : 0; m.res.push(ok); m.msg = ok ? '좋아!' : '빗나갔어'; m.wait = .7; m.round++;
    snd(ok ? 1047 : 160, .12, ok ? 'triangle' : 'sawtooth', .06); if (ok) chord([784, 1047], .06);
  } else if (m.ph === 'show' && x === undefined) { m.ph = 'shuffle'; m.t = 0; $('mgbtn').style.visibility = 'hidden'; }
  else if (m.ph === 'pick' && x !== undefined) { const k = clamp(Math.floor(x / 73.4), 0, 2); m.pick = k; m.ph = 'done'; m.t = 0; snd(m.slot[m.ball] === k ? 1047 : 160, .15, 'triangle', .06); }
}
function drawMg() {
  const cv2 = $('mgc'), m = G.mg; if (!cv2 || !m) return;
  const dt = clamp(G.time - (m.last === undefined ? G.time : m.last), 0, .1); m.last = G.time;
  const c = cv2.getContext('2d'), t = G.time; c.imageSmoothingEnabled = false; c.fillStyle = '#1b1728'; c.fillRect(0, 0, 220, 70);
  if (m.kind === 'gauge') {
    if (m.wait > 0) { m.wait -= dt; if (m.wait <= 0) { if (m.round >= 3) { const g = m.hits === 3 ? 30 : m.hits * 25; G.gold += g; miniEnd(m.hits === 3 ? '세 번 다 맞혔네! 대단해. ' + giveRelic() + ' 골드도 ' + g + ' 줄게.' : m.hits ? m.hits + '번 맞혔어. 골드 ' + g + ' 가져가.' : '하나도 못 맞혔네… 다음엔 잘해 봐.'); return; } m.sp *= 1.45; const w = .24 - m.round * .06, a = .1 + rnd() * (.8 - w); m.zone = [a, a + w]; m.msg = ''; } }
    else { m.pos += m.dir * m.sp * dt; if (m.pos > 1) { m.pos = 1; m.dir = -1; } if (m.pos < 0) { m.pos = 0; m.dir = 1; } }
    c.fillStyle = '#08070c'; c.fillRect(8, 24, 204, 22); c.fillStyle = '#3b3550'; c.fillRect(10, 26, 200, 18); c.fillStyle = '#3f8a4c'; c.fillRect(10 + m.zone[0] * 200, 26, (m.zone[1] - m.zone[0]) * 200, 18); c.fillStyle = '#8ee06a'; c.fillRect(10 + m.zone[0] * 200, 26, (m.zone[1] - m.zone[0]) * 200, 3);
    c.fillStyle = '#fff'; c.fillRect(Math.round(10 + m.pos * 200) - 2, 20, 4, 30); c.fillStyle = '#f0c552'; c.fillRect(Math.round(10 + m.pos * 200) - 4, 16, 8, 4);
    for (let i = 0; i < 3; i++) { c.fillStyle = m.res[i] === undefined ? '#3b3550' : m.res[i] ? '#8ee06a' : '#e0564e'; c.fillRect(92 + i * 14, 56, 10, 8); }
    if (m.wait > 0) { c.fillStyle = m.msg === '좋아!' ? '#8ee06a' : '#e0564e'; c.fillRect(8, 6, 204, 4); }
  } else {
    m.t += dt; const X = [36, 110, 184], pos = [0, 1, 2].map(i => X[m.slot[i]]); let lift = [0, 0, 0];
    if (m.ph === 'show') lift[m.ball] = 16 + Math.round(Math.sin(t * 4) * 2);
    if (m.ph === 'shuffle') {
      const dur = Math.max(.2, .46 - depth() * .02);
      if (!m.sw) { if (m.swaps <= 0) { m.ph = 'pick'; } else { const a = Math.floor(rnd() * 3); let b = Math.floor(rnd() * 2); if (b >= a) b++; m.sw = { a, b, t: 0 }; snd(300 + rnd() * 200, .04, 'triangle', .03); } }
      if (m.sw) { m.sw.t += dt; const u = Math.min(1, m.sw.t / dur), a = m.sw.a, b = m.sw.b, xa = X[m.slot[a]], xb = X[m.slot[b]]; pos[a] = xa + (xb - xa) * u; pos[b] = xb + (xa - xb) * u; lift[a] = Math.sin(u * 3.14) * 10; lift[b] = -Math.sin(u * 3.14) * 6; if (u >= 1) { const s2 = m.slot[a]; m.slot[a] = m.slot[b]; m.slot[b] = s2; m.sw = null; m.swaps--; } }
    }
    if (m.ph === 'done') { lift[m.ball] = Math.min(18, m.t * 60); const hit = m.slot[m.ball] === m.pick; if (m.t > 1.2) { miniEnd(hit ? (G.gold += 50, G.rerolls++, '맞혔어! 눈이 좋은데. 골드 50이랑 다시 뽑기 한 번 줄게.') : (G.gold += 15, '아쉽네, 그 컵이 아니야. 위로금으로 골드 15 줄게.')); return; } }
    if (m.ph === 'show' || m.ph === 'done') tBall(c, pos[m.ball], 52);
    for (let i = 0; i < 3; i++) { const x = Math.round(pos[i]), y = Math.round(22 - lift[i]); pdisc(c, x, 58, 18, 4, 'rgba(0,0,0,.45)'); c.fillStyle = '#0b0a12'; c.fillRect(x - 17, y - 1, 34, 36); c.fillStyle = '#c8413b'; c.fillRect(x - 13, y, 26, 6); c.fillRect(x - 15, y + 6, 30, 28); c.fillStyle = '#e8706a'; c.fillRect(x - 13, y, 6, 34); c.fillStyle = '#8f1f1a'; c.fillRect(x + 9, y + 6, 6, 28); c.fillStyle = '#f0c552'; c.fillRect(x - 15, y + 28, 30, 3); }
    if (m.ph === 'pick') { c.fillStyle = Math.floor(t * 4) % 2 ? '#f0c552' : '#fff'; for (const x of X) c.fillRect(x - 3, 2, 6, 4); }
  }
}

// ───────── 타수 시련: 몬스터 없는 층에서 정해진 타수 안에 넣는다 ─────────
function trialCheck() {
  if (!LV.trial || G.state !== 'play' || G.sink || G.strokes < LV.trial.limit) return;
  G.state = 'map'; G.aim = null; G.queue = null; addGold(10); toast('시련 실패', '정해진 타수를 넘겼다 · 위로금 골드 10', 2400); snd(160, .5, 'sawtooth', .05, -100);
  setTimeout(() => { if (G.state === 'map') showMap(); }, 1500);
}
