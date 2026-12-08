'use strict';
// 로그퍼트 — 버튼 동작과 화면 정보(HUD)
$('overlay').addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const [act, arg] = b.dataset.act.split(':');
  startMusic(); snd(440, .05, 'square', .03);
  if (act === 'run') { if (!localStorage.getItem('rogueputt_tut')) { localStorage.setItem('rogueputt_tut', '1'); showTut(0, true); } else newRun(); }
  else if (act === 'rush') newRun(false, true);
  else if (act === 'tut') showTut(+arg);
  else if (act === 'tutend') { if (tut && tut.first) newRun(); else menuRoot === 'pause' ? showPause() : showTitle(); }
  else if (act === 'fps') { CFG.fps = +arg; saveCfg(); showSettings(); }
  else if (act === 'title') showTitle();
  else if (act === 'resume') { G.paused = false; hideOverlay(); }
  else if (act === 'back') menuRoot === 'pause' ? showPause() : showTitle();
  else if (act === 'codex') showCodex(arg);
  else if (act === 'settings') showSettings();
  else if (act === 'help') showTut(0, false);
  else if (act === 'toggle') { CFG[arg] = !CFG[arg]; saveCfg(); showSettings(); }
  else if (act === 'reset') { localStorage.removeItem('rogueputt_best'); b.textContent = '지웠음'; }
  else if (act === 'fs') { (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => { }).finally(() => setTimeout(showSettings, 150)); }
  else if (act === 'ab') {                         // 고른 카드가 커지며 터지고, 잠깐 뒤에 반영된다
    if (G.picking || !G.mode) return; G.picking = true;
    const ov = $('overlay'), r = b.getBoundingClientRect(), sr = ov.getBoundingClientRect(), relic = G.mode === 'relic';
    const px = ((r.left + r.width / 2 - sr.left) / sr.width * 100).toFixed(1), py = ((r.top + r.height / 2 - sr.top) / sr.height * 100).toFixed(1);
    let sp = ''; for (let i = 0; i < 46; i++) { const an = rnd() * 6.283, d = 50 + rnd() * 230; sp += `<i style="left:${px}%;top:${py}%;--x:${Math.round(Math.cos(an) * d)};--y:${Math.round(Math.sin(an) * d)};--c:${pick(relic ? ['#ffd24a', '#fff3b0', '#ff9a2a', '#fff'] : ['#6fe8ff', '#eaffff', '#c08aff', '#fff'])}"></i>`; }
    ov.classList.add('picking'); b.parentNode.classList.add('picked'); ov.insertAdjacentHTML('beforeend', `<div class="pop">${sp}</div><div class="flash"></div>`);
    chord([659, 784, 988, 1319, 1568], .05, .2); noise(.3, .06, 6000, 2000, 'highpass'); snd(130, .3, 'sine', .1, -40);
    setTimeout(() => {
      G.picking = false; if (!G.mode) return;
      grantAbility(byId(AB, arg));
      if (G.mode === 'lv') { G.pending--; G.hp = Math.min(G.maxHp, G.hp + 10); } else if (G.mode === 'relic') G.relicDue--;
      G.mode = null; afterEvent();
    }, 640);
  }
  else if (act === 'reroll' || act === 'reroll1') {   // 전체 다시 뽑기 / 카드 한 장만 다시 뽑기
    if (G.rerolls <= 0 || G.picking) return;
    const cur = G.choices, pool = abPool(G.mode === 'relic' ? 'relic' : 'ab'), rest = pool.filter(a => !cur.includes(a));
    if (act === 'reroll1') { if (!rest.length) return; G.rerolls--; cur[+arg] = drawPool(rest, 1)[0]; renderChoice(+arg); }
    else { G.rerolls--; G.choices = drawPool(rest.length >= cur.length ? rest : pool, cur.length); renderChoice(); }
    noise(.15, .05, 3000, 900, 'bandpass'); snd(620, .08, 'triangle', .05, 300);
  }
  else if (act === 'dev') showDev();
  else if (act === 'devfloor') { DEV.floor = +arg; showDev(); }
  else if (act === 'devroom') { DEV.room = clamp(DEV.room + (+arg), -1, ROOMS.length - 1); showDev(); }
  else if (act === 'devtg') { DEV[arg] = !DEV[arg]; showDev(); }
  else if (act === 'devrun') newRun(true);
  else if (act === 'devlv') { G.lv++; G.pending++; G.paused = false; afterEvent(); }
  else if (act === 'devhp') { G.hp = G.maxHp; renderHUD(); }
  else if (act === 'devrelic') { for (const a of AB) if (a.kind === 'relic' && !has(a.id)) grantAbility(a); renderHUD(); b.textContent = '지급 완료'; }
  else if (act === 'devab') { for (const a of AB) if (a.kind === 'ab') while (cnt(a.id) < ABL) grantAbility(a); renderHUD(); b.textContent = '지급 완료'; }
  else if (act === 'devnext') { if (G.hole < G.total - 1) { G.hole++; loadHole(); } }
  else if (act === 'devregen') { G.levels[G.hole] = buildLevel(G.hole, DEV.room >= 0 ? DEV.room : null); if (DEV.noMon) { const l = G.levels[G.hole]; l.mons = []; l.bossMon = null; l.sealed = false; } loadHole(); }
  else if (act === 'next') { if (G.map) { G.state = 'map'; showMap(); } else if (G.rush) { G.shop = null; showShop(); } else { G.hole++; loadHole(); } }
  else if (act === 'buy') {
    const sl = G.shop && G.shop[+arg]; if (!sl || sl.sold || G.gold < price(sl.it) || (sl.it.ok && !sl.it.ok())) return;
    G.gold -= price(sl.it); sl.sold = true; sl.it.buy(); chord([784, 1047, 1319], .05); noise(.12, .05, 4000, 1500, 'bandpass'); renderHUD();
    if (sl.it.id === 'book') afterEvent(); else showShop();
  }
  else if (act === 'shopout') { if (G.map) { G.inShop = false; showMap(); } else nextFloor(null); }
  else if (act === 'tball') { G.tavBall = arg; showTavern(); }
  else if (act === 'depart') { const h = byId(HEROES, G.tavSel), c = byId(CHARS, G.tavBall); if (!h || !c || !unlocked(c)) return; applyHero(h, c); renderHUD(); chord([523, 659, 784], .06); story(STORY.intro(h), () => showChoice('start')); }
  else if (act === 'st') { if (!typeSkip()) storyNext(false); }
  else if (act === 'stskip') { typeSkip(); storyNext(true); }
  else if (act === 'tavclose') showTavern(null);
  else if (act === 'mg') miniClick();
  else if (act === 'ev') { const o = G.ev.o[+arg]; if (G.gold < o[2]) return; typeSkip(); const res = o[3](); renderHUD(); eventResult(G.ev.w, G.ev.t, res); }
  else if (act === 'tomap') { if (!typeSkip()) afterEvent(); }
  else if (act === 'inv') showInv(arg);
  else if (act === 'invclose') closeInv();
  else if (act === 'gallery') showGallery(0);
  else if (act === 'gal') showGallery(+arg);
  else if (act === 'galfx') galFx(arg);
  else if (act === 'devchar') { DEV.char = +arg; showDev(); }
});
$('overlay').addEventListener('input', e => {
  if (e.target.id === 'vol') { CFG.vol = +e.target.value; saveCfg(); snd(520, .06); }
  if (e.target.id === 'mus') { CFG.mus = +e.target.value; saveCfg(); startMusic(); }
});
$('menu-btn').addEventListener('click', () => { if (G.state === 'play' && !G.paused) showPause(); });
$('relics').addEventListener('click', () => { if (G.state === 'play' && !G.paused) { snd(440, .05, 'square', .03); showInv('play'); } });
$('title-btn').addEventListener('click', () => {   // 오른쪽 위: 타이틀로 (한 번 되묻는다)
  if (G.state !== 'play' || G.paused) return;
  G.paused = true; G.aim = null; menuRoot = 'pause'; snd(440, .05, 'square', .03);
  showOverlay(`<h2>타이틀로 돌아갈까요?</h2><p>지금까지의 진행은 사라집니다</p><div class="row"><button class="btn" data-act="title">타이틀로</button><button class="btn2" data-act="resume">계속하기</button></div>`);
});

function renderStats() {
  $('hp-fill').style.width = clamp(G.hp / G.maxHp * 100, 0, 100) + '%';
  $('hp-text').textContent = `체력 ${Math.max(0, Math.round(G.hp))} / ${G.maxHp}`;
  $('hp-fill').parentNode.classList.toggle('low', G.hp <= G.maxHp * .3);
  $('xp-fill').style.width = clamp(G.xp / need() * 100, 0, 100) + '%';
  $('xp-text').textContent = `Lv ${G.lv} · ${G.xp} / ${need()}`;
  $('h-stats').textContent = `공격 ${atk()} · 방어 ${G.def}`;
  $('gold-n').textContent = G.gold;
}
function drawWind() {                            // 바람 방향 화살표 (도트)
  const x = $('wind-arrow').getContext('2d'), a = LV.wind.ang, cs = Math.cos(a), sn = Math.sin(a);
  x.clearRect(0, 0, 16, 16); x.fillStyle = LV.wind.str ? '#9fd8ff' : '#4d4768';
  for (let i = -6; i <= 6; i++) x.fillRect(Math.round(7 + cs * i), Math.round(7 + sn * i), 2, 2);
  for (const d of [-.7, .7]) for (let i = 1; i <= 5; i++) x.fillRect(Math.round(7 + cs * 6 - Math.cos(a + d) * i), Math.round(7 + sn * 6 - Math.sin(a + d) * i), 2, 2);
}
function renderHUD() {
  renderStats(); document.body.classList.toggle('sealed', !!LV.sealed && G.state === 'play');
  $('h-floor').textContent = G.rush ? `보스 러시 ${G.hole + 1} / ${G.total}` : G.map ? `${G.map.cur ? G.map.cur.row + 1 : 0} / ${MAP_ROWS + 1}단계` : `${G.hole + 1}층 / ${HOLES}${LV.boss ? ' 최하층' : ''}`;
  $('h-hole').textContent = LV.duel ? `녹스와 대결 · ${G.strokes}타` : LV.trial ? `시련 ${G.strokes} / ${LV.trial.limit}타` : isFinite(LV.par) ? `${G.strokes}타 · 파 ${LV.par}` : `${G.strokes}타 · 무제한`;
  $('h-hole').style.color = G.strokes >= LV.par ? '#c9a0ff' : '';
  drawWind();
  $('wind-text').textContent = LV.wind.str ? '바람 ' + LV.wind.str : '무풍';
  $('clubs').innerHTML = CLUBS.map((c, i) => `<button class="club${G.club === i ? ' sel' : ''}" data-club="${i}" data-tip="<b>${c.name} · ${c.fn}</b>${c.desc}"><img src="${c.icon}" alt="">${PORT ? '' : `<kbd>${i + 1}</kbd>`}${c.name}</button>`).join('');
  let s = '';
  for (let i = 0; i < 3; i++) {
    const b = byId(BALLS, G.balls[i]);
    s += b ? `<button class="slot${G.armed === i ? ' armed' : ''}" data-slot="${i}" data-tip="<b>${b.name}</b>${b.desc}"><img src="${b.icon}" alt="">${b.short}</button>` : '<button class="slot empty" disabled>빈칸</button>';
  }
  $('slots').innerHTML = s; renderSkill();
  const own = k => AB.filter(a => a.kind === k && has(a.id)), top = own('relic').concat(own('fuse')), bot = own('ab');
  $('relics').innerHTML = '<button id="inv-btn" data-tip="<b>가방</b>가진 유물·능력과 조합 진행을 본다">가방</button>' + [...top, ...(top.length && bot.length ? [{ brk: 1 }] : []), ...bot].map(a => a.brk ? '<i class="brk"></i>'
    : `<span class="relic ${a.kind}" data-tip="<b>${a.name}${a.kind === 'ab' ? ' Lv ' + cnt(a.id) : a.kind === 'fuse' ? ' (조합)' : ' (유물)'}</b>${a.d(Math.max(1, cnt(a.id)))}"><img src="${a.icon}" alt="">${a.kind === 'ab' ? `<em>${cnt(a.id)}</em>` : ''}</span>`).join('');
  const a = byId(BALLS, armedId());
  $('hint').textContent = ball.moving && G.shot.brake ? '화면을 누르면 그 자리에 멈춘다!'
    : a ? `${a.name} 장전 — ${a.desc}` : `${CLUBS[G.club].name} · ${CLUBS[G.club].fn} (피해 ${Math.round(CLUBS[G.club].dmg * 100)}%) · 재사용 ${cdTime().toFixed(1)}초`;
}
$('slots').addEventListener('click', e => {
  const b = e.target.closest('[data-slot]'); if (!b || G.state !== 'play') return;
  const i = +b.dataset.slot; G.armed = G.armed === i ? -1 : i; snd(440, .05); renderHUD();
});
// 타점: 공의 어디를 칠지 고른다 (왼쪽 아래 공 그림)
const spinEl = $('spin'); let spinDrag = false;
const snap22 = v => Math.round(v / 100 * 22) / 22 * 100;
function renderSpin() { const d = $('spin-dot'); d.style.left = snap22(50 + G.spin.x * 36) + '%'; d.style.top = snap22(50 - G.spin.y * 36) + '%'; }
(function () {                                   // 타점 공 그림 (22×22 도트)
  const c = document.createElement('canvas'); c.width = c.height = 22; const x = c.getContext('2d');
  for (let j = 0; j < 22; j++) for (let i = 0; i < 22; i++) {
    const dx = i - 10.5, dy = j - 10.5, d = dx * dx + dy * dy, sh = dx + dy; if (d > 112) continue;
    x.fillStyle = d > 88 ? '#2a2640' : sh < -9 ? '#ffffff' : sh < 2 ? '#d8d4e6' : sh < 9 ? '#a9a4bc' : '#7a7690'; x.fillRect(i, j, 1, 1);
  }
  x.fillStyle = 'rgba(20,16,36,.4)'; for (let i = 4; i < 18; i += 2) { x.fillRect(i, 10, 1, 1); x.fillRect(i, 11, 1, 1); x.fillRect(10, i, 1, 1); x.fillRect(11, i, 1, 1); }
  spinEl.style.backgroundImage = `url(${c.toDataURL()})`;
})();
function setSpin(e) {
  const r = spinEl.getBoundingClientRect(); let x = ((e.clientX - r.left) / r.width - .5) * 2.4, y = -((e.clientY - r.top) / r.height - .5) * 2.4;
  const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } if (l < .2) x = y = 0;
  G.spin.x = x; G.spin.y = y; renderSpin(); renderHUD();
}
spinEl.addEventListener('mousedown', e => { if (e.button === 0) { spinDrag = true; setSpin(e); } });
window.addEventListener('mousemove', e => { if (spinDrag) setSpin(e); });
window.addEventListener('mouseup', () => { spinDrag = false; });
$('clubs').addEventListener('click', e => { const b = e.target.closest('[data-club]'); if (!b) return; G.club = +b.dataset.club; snd(500, .05); renderHUD(); });
$('dbg-on').addEventListener('change', e => { DBG = e.target.checked; snd(DBG ? 880 : 330, .06, 'square', .04); toast(DBG ? '디버그 모드 켜짐' : '디버그 모드 꺼짐', DBG ? '매 샷이 폭탄 공 · 피해 9999' : '', 1800); renderHUD(); });
$('skill').addEventListener('click', useSkill);
for (const id of ['slots', 'relics', 'menu-btn', 'title-btn', 'clubs', 'spin', 'dbg', 'skill']) { $(id).addEventListener('mouseenter', () => mouse.ui = true); $(id).addEventListener('mouseleave', () => mouse.ui = false); }
