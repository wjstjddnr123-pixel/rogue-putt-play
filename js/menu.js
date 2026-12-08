'use strict';
// 로그퍼트 — 타이틀 · 설정 · 도감 · 개발자 메뉴
// ───────── 메뉴 화면 ─────────
let menuRoot = 'title', tut = null;            // tut: 열려 있는 튜토리얼 { i, first }
function showOverlay(html) { const o = $('overlay'); tut = null; gal = null; o.innerHTML = html; o.className = 'on'; }
function hideOverlay() { tut = null; gal = null; $('overlay').className = ''; }
const backBtn = () => `<button class="btn2" data-act="back">돌아가기</button>`;

function showTitle() {
  G.state = 'title'; G.paused = false; menuRoot = 'title'; G.cine = null; G.tilt = 0; $('stage').classList.remove('cine'); document.body.classList.remove('playing');
  const best = +(localStorage.getItem('rogueputt_best') || 0), rb = +(localStorage.getItem('rogueputt_rush') || 0);
  showOverlay(`<div class="title"><div class="embers"></div><p class="tag">DUNGEON GOLF ROGUELIKE</p><h1 class="logo">로그퍼트</h1>
    <div class="rule"><i></i><img src="${FLAG}" alt=""><i></i></div>
    <div class="menu"><button class="btn start" data-act="run">▶ 던전 입장</button><button class="btn2 rush" data-act="rush">보스 러시</button>
    <div class="menu2 m3"><button class="btn2" data-act="codex:ab">도감</button><button class="btn2" data-act="settings">설정</button><button class="btn2" data-act="help">튜토리얼</button></div>
    <div class="menu2"><button class="btn2 dev" data-act="dev">개발자 메뉴</button><button class="btn2 dev" data-act="gallery">갤러리</button></div></div>
    <p class="foot">${best ? '최고 점수 ' + best + ' · ' : ''}${rb ? '보스 러시 ' + rb + ' · ' : ''}한 손가락으로 플레이 · 지도 ${MAP_ROWS + 1}단계 · 능력 ${AB.length}가지</p></div>`);
  $('overlay').classList.add('title-on');
}
function showPause() {
  G.paused = true; G.aim = null; menuRoot = 'pause';
  showOverlay(`<h2>잠시 멈춤</h2><div class="menu"><button class="btn" data-act="resume">계속하기</button><button class="btn2" data-act="inv:pause">가방</button><button class="btn2" data-act="codex:ab">도감</button>
    <button class="btn2" data-act="settings">설정</button><button class="btn2" data-act="help">튜토리얼</button><button class="btn2" data-act="title">포기하고 타이틀로</button></div>
    ${DEV.on ? `<div class="row devrow"><button class="btn2" data-act="devlv">레벨업</button><button class="btn2" data-act="devhp">체력 가득</button><button class="btn2" data-act="devab">능력 전부 최고 레벨</button><button class="btn2" data-act="devrelic">유물 전부</button><button class="btn2" data-act="devnext">다음 층</button><button class="btn2" data-act="devregen">맵 다시 만들기</button></div>` : ''}`);
}
function showSettings() {
  const tg = (key, label) => `<div class="opt"><span>${label}</span><button class="btn2${CFG[key] ? ' sel' : ''}" data-act="toggle:${key}">${CFG[key] ? '켜짐' : '꺼짐'}</button></div>`;
  showOverlay(`<h2>설정</h2><div class="opts">
    <div class="opt"><span>효과음 음량</span><input type="range" id="vol" min="0" max="1" step="0.05" value="${CFG.vol}"></div>
    <div class="opt"><span>배경음 음량</span><input type="range" id="mus" min="0" max="1" step="0.05" value="${CFG.mus}"></div>
    <div class="opt"><span>화면 프레임 (낮을수록 도트 게임처럼 끊겨 움직인다)</span><div class="row">${[15, 24, 30, 60].map(f => `<button class="btn2${CFG.fps === f ? ' sel' : ''}" data-act="fps:${f}">${f}</button>`).join('')}</div></div>
    ${tg('push', '조준: 보낼 방향으로 드래그 (끄면 당겼다 놓기)')}${tg('shake', '화면 흔들림')}${tg('light', '어둠과 빛 효과')}${tg('bloom', '빛 번짐')}${tg('dither', '도트 필터')}${!document.documentElement.requestFullscreen || document.body.classList.contains('touch') ? '' : tg('autoFs', '입장할 때 전체 화면')}
    ${!document.documentElement.requestFullscreen || document.body.classList.contains('touch') ? '' : `<div class="opt"><span>전체 화면</span><button class="btn2" data-act="fs">${document.fullscreenElement ? '나가기' : '켜기'}</button></div>`}
    <div class="opt"><span>최고 기록</span><button class="btn2" data-act="reset">초기화</button></div></div>${backBtn()}`);
}
function showCodex(tab) {
  const nA = AB.filter(a => a.kind === 'ab').length, nR = AB.filter(a => a.kind === 'relic').length;
  const tabs = [['ab', `능력 ${nA}`], ['relic', `유물 ${nR}`], ['club', '클럽·특수 공'], ['gimmick', '기믹·몬스터']];
  const list = tab === 'ab' ? AB.filter(a => a.kind === 'ab').map(a => ({ icon: a.icon, name: a.name + ' (Lv 1~5)', desc: `Lv 1: ${a.d(1)}<br>Lv 5: ${a.d(5)}` })).concat(AB.filter(a => a.kind === 'fuse').map(a => ({ icon: a.icon, name: a.name + ' (조합)', desc: a.desc })))
    : tab === 'relic' ? AB.filter(a => a.kind === 'relic') : tab === 'club' ? [...CLUBS, ...BALLS] : gimmicks();
  showOverlay(`<h2>도감</h2><div class="row">${tabs.map(([k, n]) => `<button class="btn2${k === tab ? ' sel' : ''}" data-act="codex:${k}">${n}</button>`).join('')}</div>
    <p class="note">${tab === 'ab' ? '능력은 레벨업할 때마다 고르고, 같은 능력을 다시 고르면 4단계까지 강해집니다. 이미 가진 능력은 더 자주 나옵니다. 짝이 되는 두 능력이 모두 Lv4가 되면 조합 능력이 완성됩니다(목록 맨 아래).' : tab === 'relic' ? '유물은 보물상자, 비밀 방, 층 돌파 보상으로 얻습니다. 하나씩만 가질 수 있습니다.' : ''}</p>
    <div class="list">${list.map(e => `<div class="entry"><img src="${e.icon}" alt=""><div><b>${e.name}</b><span>${e.desc}</span></div></div>`).join('')}</div>${backBtn()}`);
}
function showDev() {
  menuRoot = 'title';
  const tg = (key, label) => `<div class="opt"><span>${label}</span><button class="btn2${DEV[key] ? ' sel' : ''}" data-act="devtg:${key}">${DEV[key] ? '켜짐' : '꺼짐'}</button></div>`;
  showOverlay(`<h2>개발자 메뉴 · 맵 테스트</h2><div class="opts">
    <div class="opt"><span>시작 층</span><div class="row">${[0, 1, 2, 3].map(i => `<button class="btn2${DEV.floor === i ? ' sel' : ''}" data-act="devfloor:${i}">${i + 1}</button>`).join('')}</div></div>
    <div class="opt"><span>방 조각 (모든 방을 이 조각으로)</span><div class="row"><button class="btn2" data-act="devroom:-1">◀</button><button class="btn2 sel" disabled>${DEV.room < 0 ? '무작위' : (DEV.room + 1) + ' / ' + ROOMS.length}</button><button class="btn2" data-act="devroom:1">▶</button></div></div>
    <div class="opt"><span>테스트용 공</span><div class="row">${CHARS.map((c, i) => `<button class="btn2${DEV.char === i ? ' sel' : ''}" data-act="devchar:${i}">${c.name}</button>`).join('')}</div></div>
    ${tg('allBalls', '공 전부 해금 (본편의 공 고르기에도 적용)')}${tg('god', '무적 (피해 없음)')}${tg('noMon', '몬스터 없이')}${tg('bright', '어둠 끄기 (전체 밝게)')}${tg('secrets', '비밀 벽 항상 표시')}</div>
    <p class="note">테스트 중에는 메뉴(일시 정지)에 레벨업·유물 지급·다음 층·맵 다시 만들기 버튼이 생깁니다. 기록은 저장되지 않습니다.</p>
    <div class="row"><button class="btn" data-act="devrun">테스트 시작</button>${backBtn()}</div>`);
}
