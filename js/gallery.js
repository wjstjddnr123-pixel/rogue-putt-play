'use strict';
// 로그퍼트 — 개발자용 갤러리
// ───────── 갤러리 (개발자용): 모든 그림과 움직임을 한자리에서 본다 ─────────
let gal = null;
const GAL_TABS = ['몬스터', '보스', '보스 패턴', '사물', '연출', '인물'];
const PAT_NAME = ['돌진', '부채꼴 탄', '내려찍기', '회전 광선', '부하 소환', '낙하 폭발', '나선 탄막', '순간이동 방사 탄', '빨아들인 뒤 물기', '연속 뛰기', '충격 고리', '칼날 회전'];
const GAL_FX = [['sink', '홀인'], ['chip', '칩샷 홀인'], ['pin', '핀 맞고 홀인'], ['lip', '컵 맞고 튕김'], ['levelup', '레벨업 창'], ['relic', '유물 획득 카드'], ['fuse', '조합 완성'], ['chest', '보물상자'], ['boss0', '젤리 군주 등장'], ['boss1', '잿빛 마도사 등장'], ['boss2', '던전의 왕 등장'], ['bossdown', '보스 격파와 열쇠']];
function showGallery(tab = 0) {
  menuRoot = 'title';
  showOverlay(`<h2>갤러리<small>개발자용</small></h2><div class="row">${GAL_TABS.map((n, i) => `<button class="btn2 mini${i === tab ? ' sel' : ''}" data-act="gal:${i}">${n}</button>`).join('')}</div>` +
    (tab === 4 ? `<p class="note">누르면 시험용 던전에서 그 연출을 바로 재생합니다 (무적 · 밝게). 끝나면 오른쪽 위 "타이틀" 버튼으로 돌아오세요.</p><div class="galfx">${GAL_FX.map(([k, n]) => `<button class="btn2" data-act="galfx:${k}">${n}</button>`).join('')}</div>`
      : `<canvas id="galc" width="440" height="200"></canvas><p class="note" id="gal-note"></p>`) + backBtn());
  $('overlay').classList.add('galv'); gal = { tab };
}
function drawGallery() {
  const cv2 = $('galc'); if (!cv2 || !gal) return;
  const c = cv2.getContext('2d'), t = G.time, k = gal.tab; c.imageSmoothingEnabled = false; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1;
  c.fillStyle = '#3d384f'; c.fillRect(0, 0, 440, 200); c.fillStyle = '#353046'; for (let y = 0; y < 200; y += 16) for (let x = ((y >> 4) & 1) * 16; x < 440; x += 32) c.fillRect(x, y, 16, 16);
  let note = '';
  if (k === 0) {                                   // 몬스터: 윗줄 평소, 아랫줄 엘리트·기절·피격
    const types = ['slime', 'bat', 'statue', 'knight', 'bomber', 'big', 'mini', 'archer', 'eater', 'mason', 'healer'], ph = Math.floor(t / 1.5) % 3;
    types.forEach((type, i) => {
      const x = 24 + i * 39, base = { type, ph: i, v: false, dir: Math.floor(t / 2) % 2 ? 1 : -1, hp: 1, max: 1, r: MSTAT[type][5], fire: 2 - (t % 2), hurtT: 0 };
      drawMon(c, Object.assign({ x, y: 60 }, base), t);
      drawMon(c, Object.assign({ x, y: 150 }, base, { elite: true, r: base.r + 3, stun: ph === 1 ? 1 : 0, hurtT: ph === 2 && Math.floor(t * 8) % 2 ? 1 : 0, hp: .6, fuse: type === 'bomber' && ph === 2 ? 1 : undefined }), t);
    });
    note = '윗줄: 평소 움직임 (슬라임 · 박쥐 · 화염 석상 · 방패병 · 폭탄 슬라임 · 큰 슬라임 · 작은 슬라임) / 아랫줄: 엘리트 → 기절 → 피격 순으로 바뀜';
  } else if (k === 1) {                            // 보스 셋: 평소 → 예고 → 기절 → 뛰어오름
    const ph = Math.floor(t / 2) % 4, st = ['idle', 'tele', 'stun', 'act'][ph];
    BOSSES.forEach((B, i) => drawMon(c, { type: 'boss', boss: true, tier: i, x: 80 + i * 140, y: 120, r: B.r, dir: Math.floor(t / 3) % 2 ? 1 : -1, st, jz: ph === 3 ? Math.abs(Math.sin(t * 3)) * 50 : 0, hurtT: 0, hp: 1, max: 1 }, t));
    note = BOSSES.map(B => B.name).join(' · ') + ' — ' + ['평소', '공격 예고 (눈이 깜빡인다)', '기절', '뛰어오름'][ph];
  } else if (k === 2) {                            // 보스 패턴: 보스마다 네 가지를 차례로
    const bi = Math.floor(t / 16) % 3, B = BOSSES[bi], pi = Math.floor(t / 4) % 4, pat = B.pats[pi], u = (t % 4), tele = u < 1.1, a = u - 1.1;
    const m = { type: 'boss', boss: true, tier: bi, x: 220, y: 100, r: B.r, dir: 1, awake: true, dead: false, st: tele ? 'tele' : 'act', pat, ta: .5 + Math.sin(t * .4) * .6, tx: 320, ty: 130, ba: t * 1.6, hp: Math.floor(t / 8) % 2 ? .4 : 1, max: 1, hurtT: 0, jz: 0, slamFx: 0,
      spots: [[110, 60], [330, 60], [150, 150], [300, 140]].map(([x, y], i) => ({ x, y, t: 1.3 - a + i * .2, done: !tele && a > .5 + i * .2 })), rings: [{ r: a * 185 }, { r: a * 185 - 95 }] };
    if ((pat === 2 || pat === 9) && !tele) { const q = Math.min(1, a / .5); m.x = 220 + 100 * q; m.y = 100 + 30 * q; m.jz = Math.sin(q * 3.14) * 60; if (q >= 1) m.slamFx = Math.max(0, .45 - (a - .5)); }
    if (pat === 7 && !tele) { m.x = m.tx; m.y = m.ty; }
    drawBossFx(c, m, t); drawMon(c, m, t);
    note = `${B.name} — ${PAT_NAME[pat]} (${tele ? '예고' : '발동'})${m.hp < .5 ? ' · 분노 상태' : ''}`;
  } else if (k === 3) {                            // 사물과 지형
    [0, 4, 9].forEach((ws, i) => drawHole(c, 50 + i * 70, 70, 10, i === 2, t, { ang: Math.floor(t / 3) % 2 ? 3.14 : 0, str: ws }, 0, 0));
    drawChest(c, { x: 270, y: 60, open: false }); drawChest(c, { x: 320, y: 60, open: true }); drawChest(c, { x: 370, y: 60, open: false, cursed: true });
    drawBumper(c, { x: 40, y: 150, hit: Math.max(0, .3 - (t % 1.5)) }, t); drawCrate(c, 90, 150); drawPortal(c, 140, 150, t);
    drawGate(c, 174, 134, .5 + .5 * Math.sin(t * 2)); drawSpikes(c, 224, 134, clamp(Math.sin(t * 2) * 2, 0, 1)); drawPlate(c, 274, 134, Math.floor(t) % 2 === 0); drawLock(c, 324, 134);
    drawBall(c, 390, 150 - Math.abs(Math.sin(t * 3)) * 20, 6, null, CHARS[Math.floor(t / 2) % CHARS.length].id, t * 10);
    note = '윗줄: 깃발(바람 0 · 4 · 9, 3초마다 방향이 바뀜), 보물상자(닫힘 · 열림 · 저주) / 아랫줄: 반동 기둥, 나무 상자, 차원문, 철창 문, 가시 함정, 발판, 봉인된 문, 공';
  }
  if (k === 5) { const all = [...HEROES, ...Object.values(NPCS)]; all.forEach((h, i) => drawHero(c, h.look, 34 + i * 53, 130, 3, t, { ph: i })); note = all.map(h => h.name + '(' + h.job + ')').join(' · '); }
  const el = $('gal-note'); if (el && el.textContent !== note) el.textContent = note;
}
function galFx(k) {                              // 연출 재생: 시험용 던전에서 바로 보여 준다
  const keep = DEV.noMon; DEV.god = true; DEV.bright = true; DEV.noMon = !k.startsWith('boss');
  if (k.startsWith('boss')) {
    DEV.floor = k === 'bossdown' ? 2 : +k[4]; newRun(true, true); G.pending = 0; G.lv = 1;
    const m = LV.bossMon, A = m.arena; Object.assign(ball, { x: (A.x0 + A.x1) / 2 - 60, y: A.y1 - 40 }); cam.x = ball.x; cam.y = ball.y; G.grace = 0;
    if (k === 'bossdown') { m.awake = true; m.st = 'idle'; m.stT = 9; cam.x = m.x; cam.y = m.y; setTimeout(() => { DIRECT = true; hitMonster(m, 1e7); DIRECT = false; }, 900); }
  } else {
    DEV.floor = 0; newRun(true); const h = LV.hole; LV.wind.str = 0; G.grace = 0;
    const put = (dx) => { Object.assign(ball, { x: h.x + dx, y: h.y, z: 0, vx: 0, vy: 0, vz: 0, moving: false }); cam.x = ball.x; cam.y = ball.y; lastRest = { x: ball.x, y: ball.y }; };
    const shot = (club, sp, dl) => setTimeout(() => { if (G.state !== 'play') return; G.club = club; G.cd = 0; fire({ nx: 1, ny: 0, p: .5, speed: sp }); }, dl || 700);
    if (k === 'sink') { put(-34); shot(2, 150); }
    else if (k === 'chip') { put(-34); setTimeout(() => { G.club = 1; G.cd = 0; fire({ nx: 1, ny: 0, p: .3, speed: 150 }); G.shot.from = { x: h.x - 200, y: h.y }; }, 700); }
    else if (k === 'pin') { put(-60); shot(1, 205); }
    else if (k === 'lip') { put(-70); ball.y += 6; shot(2, 620); }   // 한가운데로 가면 깃대에 맞으므로 살짝 비켜 친다
    else if (k === 'levelup') { put(-50); setTimeout(() => { G.lv++; G.pending++; }, 500); }
    else if (k === 'relic') { put(-50); setTimeout(() => { const a = pick(abPool('relic')); grantAbility(a); got(a); renderHUD(); }, 600); }
    else if (k === 'fuse') { put(-50); setTimeout(() => { for (const id of ['trail', 'meteor']) while (cnt(id) < ABL) grantAbility(byId(AB, id)); }, 500); }
    else if (k === 'chest') { put(-70); const c = { type: 'chest', x: h.x - 20, y: h.y + 50, r: 12, open: false, t: 0 }; LV.chests.push(c); LV.circles.push(c); Object.assign(ball, { x: c.x - 50, y: c.y }); cam.x = ball.x; cam.y = ball.y; shot(2, 260); }
  }
  DEV.noMon = keep;
}
