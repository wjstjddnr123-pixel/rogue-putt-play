'use strict';
// 로그퍼트 — 튜토리얼
// ───────── 튜토리얼 (쪽마다 움직이는 도트 그림 + 설명) ─────────
const TW = 300, TH = 120;
const tFloor = c => { c.fillStyle = '#3d384f'; c.fillRect(0, 0, TW, TH); c.fillStyle = '#353046'; for (let y = 0; y < TH; y += 16) for (let x = ((y >> 4) & 1) * 16; x < TW; x += 32) c.fillRect(x, y, 16, 16); };
const tDot = (c, x, y, col, s = 2) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), s, s); };
const tLine = (c, x0, y0, x1, y1, col, s = 2, gap = 0) => { const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / (s + gap))); for (let i = 0; i <= n; i++) tDot(c, x0 + (x1 - x0) * i / n - s / 2, y0 + (y1 - y0) * i / n - s / 2, col, s); };
const tArrow = (c, x0, y0, x1, y1, col) => { tLine(c, x0, y0, x1, y1, col, 3); const a = Math.atan2(y1 - y0, x1 - x0); for (const d of [-.6, .6]) tLine(c, x1, y1, x1 - Math.cos(a + d) * 8, y1 - Math.sin(a + d) * 8, col, 3); };
const tBall = (c, x, y, z = 0) => {
  x = Math.round(x); y = Math.round(y); c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(x - 3, y + 2, 7, 3); y = Math.round(y - z);
  c.fillStyle = '#6c687c'; c.fillRect(x - 3, y - 4, 7, 9); c.fillRect(x - 4, y - 3, 9, 7); c.fillStyle = '#e4e0f0'; c.fillRect(x - 3, y - 3, 6, 6); c.fillStyle = '#fff'; c.fillRect(x - 2, y - 3, 3, 3);
};
const tDisc = (c, x, y, r, col) => { c.fillStyle = col; for (let dy = -r; dy < r; dy += 2) { const h = Math.floor(Math.sqrt(r * r - dy * dy) / 2) * 2; c.fillRect(x - h, y + dy, h * 2, 2); } };
const tHole = (c, x, y) => { c.fillStyle = '#8d8676'; c.fillRect(x - 7, y - 5, 14, 10); c.fillStyle = '#030206'; c.fillRect(x - 5, y - 4, 10, 8); c.fillStyle = '#d8d4e6'; c.fillRect(x, y - 24, 2, 24); c.fillStyle = '#d0413b'; c.fillRect(x + 2, y - 24, 10, 4); c.fillRect(x + 2, y - 20, 6, 3); };
const tCursor = (c, x, y) => { x = Math.round(x); y = Math.round(y); c.fillStyle = '#08070c'; c.fillRect(x - 1, y - 1, 4, 12); c.fillRect(x - 1, y - 1, 10, 4); c.fillRect(x + 2, y + 2, 6, 6); c.fillStyle = '#fff'; c.fillRect(x, y, 2, 10); c.fillRect(x, y, 8, 2); c.fillRect(x + 2, y + 2, 4, 4); };
const tSpark = (c, x, y, u, col, n = 8, r = 18) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283 + .3; tDot(c, x + Math.cos(a) * r * u, y + Math.sin(a) * r * u, col, u < .6 ? 3 : 2); } };
const tMon = (c, type, x, y, t, hit) => drawMon(c, { type, x, y, ph: 0, v: false, dir: -1, hp: 1, max: 1, r: 11, fire: 2, hurtT: hit ? 1 : 0 }, t);
const tBox = (c, x, y, w, h, bc, bg) => { c.fillStyle = bc; c.fillRect(x, y, w, h); c.fillStyle = bg; c.fillRect(x + 2, y + 2, w - 4, h - 4); };
const DIG = ['111101101101111', '010110010010111', '111001111100111', '111001111001111', '101101111001001', '111100111001111', '111100111101111', '111001001001001'];
const tNum = (c, n, x, y) => { c.fillStyle = '#08070c'; c.fillRect(x - 1, y - 1, 12, 16); c.fillStyle = '#f0c552'; c.fillRect(x, y, 10, 14); c.fillStyle = '#1b1420'; for (let i = 0; i < 15; i++) if (DIG[n][i] === '1') c.fillRect(x + 2 + (i % 3) * 2, y + 2 + Math.floor(i / 3) * 2, 2, 2); };
const arcZ = (p, h) => 4 * h * p * (1 - p), ease = p => 1 - (1 - p) * (1 - p), seg = (u, a, b) => clamp((u - a) / (b - a), 0, 1);

const TUT = [
  { t: '조준하고 치기', len: 2.6, s: '화면 아무 곳이나 <em>누른 채 당겼다가 놓으면</em> 공이 반대 방향으로 나갑니다. 많이 당길수록 셉니다. 조준 중 <em>다른 손가락</em>을 대면 취소.<br>치고 나면 공 위에 <em>재사용 게이지</em>가 돕니다. 게이지가 차면 공이 구르는 중이어도 다시 칠 수 있고, 미리 당겼다 놓으면 차는 순간 나갑니다.',
    d(c, u) {
      tFloor(c); tHole(c, 272, 30); const bx = 100, by = 82, pl = ease(seg(u, .05, .45));
      if (u < .55) { const cx = bx - 56 * pl, cy = by + 18 * pl; tLine(c, bx, by, cx, cy, 'rgba(255,255,255,.4)', 2, 3); if (pl > .1) tArrow(c, bx + 9, by - 3, bx + 9 + 62 * pl, by - 3 - 20 * pl, pl > .8 ? '#f0564e' : pl > .45 ? '#f0c552' : '#6fd058'); tBall(c, bx, by); tCursor(c, cx, cy); }
      else { const e = ease(seg(u, .55, .9)); tBall(c, bx + 172 * e, by - 52 * e); if (e >= 1) tSpark(c, 272, 30, seg(u, .9, 1), '#ffd24a'); }
    } },
  { t: '클럽 세 가지 — 피해도 기능도 다르다', len: 3, s: '<em>드라이버 · 강타</em> — 피해 150%, 크게 날리고 기절시킨다. 낮고 길게 날아 길게 구른다. 재사용 2.0초.<br><em>아이언 · 내려찍기</em> — 높이 떠서 뚝 떨어진다. 바로 위에 떨어지면 3배, 착지 충격파로 주변 50%. 재사용 1.5초.<br><em>퍼터 · 연타</em> — 피해 70%지만 재사용 0.9초, 같은 몬스터를 이어 치면 +25%씩. 아래 버튼이나 <em>우클릭</em>으로 바꿉니다.',
    d(c, u) {
      tFloor(c); const x0 = 34, rows = [[32, '#f0c552'], [72, '#9fd8ff'], [106, '#b9b4c8']];
      for (const [y, col] of rows) { tBox(c, 6, y - 8, 16, 16, '#08070c', col); tLine(c, x0, y + 6, 290, y + 6, 'rgba(0,0,0,.3)', 2, 4); }
      let f = seg(u, .05, .5), r = ease(seg(u, .5, .9)); tBall(c, x0 + 150 * f + 90 * r, rows[0][0], arcZ(f, 16));
      f = seg(u, .05, .6); r = ease(seg(u, .6, .75)); tBall(c, x0 + 120 * f + 8 * r, rows[1][0], arcZ(f, 34));
      tBall(c, x0 + 230 * ease(seg(u, .05, .9)), rows[2][0]);
    } },
  { t: '타점 — 공의 어디를 칠까', len: 6, s: '왼쪽 아래 <em>공 그림</em>을 눌러 칠 곳을 고릅니다 (두 번 누르면 가운데로).<br><em>아래</em> = 백스핀: 착지 후 덜 구르고, 세게 걸면 뒤로 돕니다. <em>위</em> = 탑스핀: 더 멀리 구릅니다.<br><em>왼쪽·오른쪽</em> = 공이 날아가며 반대쪽으로 휩니다.',
    d(c, u) {
      tFloor(c); const k = Math.floor(u * 4) % 4, v = u * 4 - Math.floor(u * 4), sp = [[0, 1], [0, -1], [-1, 0], [1, 0]][k];
      tDisc(c, 46, 60, 28, '#2a2640'); tDisc(c, 46, 60, 26, '#a9a4bc'); tDisc(c, 42, 56, 20, '#d8d4e6'); tDisc(c, 38, 50, 8, '#fff');
      tBox(c, 46 + sp[0] * 16 - 5, 60 + sp[1] * 16 - 5, 10, 10, '#fff', '#e0362e');
      const f = seg(v, .08, .6), r = ease(seg(v, .6, .95)), roll = k === 0 ? -14 : k === 1 ? 60 : 16, cur = k === 2 ? 26 : k === 3 ? -26 : 0;
      tLine(c, 110, 64, 110 + 110, 64, 'rgba(255,255,255,.25)', 2, 4);
      tBall(c, 110 + 110 * f + roll * r, 64 + cur * f * f + cur * .3 * r, arcZ(f, 30));
    } },
  { t: '바람', len: 3, s: '위쪽 <em>바람 화살표와 숫자(0~9)</em>가 방향과 세기입니다. 깊은 층일수록 셉니다.<br><em>뜬 공만</em> 바람에 밀리고, 굴러가는 공은 밀리지 않습니다.<br>흰 예측선은 <em>바람을 계산하지 않습니다</em>. 밀릴 만큼 반대로 겨냥하세요.',
    d(c, u, t) {
      tFloor(c);
      for (let i = 0; i < 9; i++) { const x = 20 + i * 33, y = TH - ((t * 70 + i * 47) % (TH + 20)); tLine(c, x, y, x, y + 12, 'rgba(190,225,255,.35)', 2); }
      for (let i = 1; i < 12; i++) { const p = i / 12; tDot(c, 40 + 210 * p, 92 - arcZ(p, 30), i % 2 ? '#b9b4c8' : '#fff', 2); }
      tBox(c, 244, 87, 12, 10, '#9fd8ff', '#3d384f');
      const f = seg(u, .1, .8); tBall(c, 40 + 210 * f, 92 - 44 * f * f, arcZ(f, 30));
    } },
  { t: '몬스터와 싸우기', len: 3, s: '<em>빠른 공</em>으로 치면 공격, <em>느리거나 멈춘 공</em>은 몬스터에게 공격당합니다.<br>뜬 공이 몬스터 <em>바로 위에 떨어지면 내려찍기</em> — 드라이버 2배, 아이언 3배 피해.<br>치거나 맞으면 서로 <em>넉백</em>됩니다. 클럽마다 피해와 기능이 다릅니다.',
    d(c, u, t) {
      tFloor(c); let hit = u > .35 && u < .5; const e = seg(u, .05, .35);
      tMon(c, 'slime', 96, 84, t, hit); tBall(c, 14 + 68 * e - (u > .35 ? 30 * ease(seg(u, .35, .7)) : 0), 86);
      if (hit) tSpark(c, 90, 82, seg(u, .35, .5), '#ffe08a');
      const f = seg(u, .25, .7); hit = u > .7 && u < .85;
      tMon(c, 'big', 250, 84, t, hit); if (f < 1) tBall(c, 160 + 90 * f, 86, arcZ(f, 44)); else tBall(c, 250 - 22 * ease(seg(u, .7, 1)), 86);
      if (hit) { tSpark(c, 250, 84, seg(u, .7, .85), '#ffb030', 12, 30); tSpark(c, 250, 84, seg(u, .7, .85), '#fff', 8, 16); }
    } },
  { t: '체력과 피로', len: 4, s: '체력 100으로 시작합니다. <em>용암·구덩이·가시·몬스터·화염구</em>에 깎이고 0이 되면 끝입니다.<br><em>파(기준 타수)를 넘기면</em> 한 타마다 피로로 체력 -2.<br>층을 깨면 체력이 조금 회복되고, 레벨업 때도 +10 회복됩니다.',
    d(c, u, t) {
      tFloor(c); const k = Math.floor(u * 4), hp = [1, .82, .7, .55][k], bl = Math.floor(t * 6) % 2;
      tBox(c, 30, 12, 240, 16, '#4d4768', '#120f1c'); c.fillStyle = '#d8423a'; c.fillRect(32, 14, Math.round(236 * hp / 4) * 4, 12); c.fillStyle = '#ff8a7a'; c.fillRect(32, 14, Math.round(236 * hp / 4) * 4, 2);
      c.fillStyle = '#7e2010'; c.fillRect(40, 60, 48, 40); for (let i = 0; i < 10; i++) tDot(c, 42 + hsh(i, 1, 1) * 42, 62 + hsh(i, 2, 1) * 34, i % 2 ? '#ffb030' : '#e85c16', 4);
      drawSpikes(c, 134, 62, k >= 2 ? 1 : .2); tMon(c, 'bat', 240, 84, t, false);
      if (k > 0 && bl) { const x = [0, 64, 150, 240][k]; c.strokeStyle = '#ff2a1a'; c.lineWidth = 2; c.strokeRect(x - 30, 54, 60, 52); }
    } },
  { t: '경험치 · 능력 · 유물', len: 4, s: '<em>경험치 구슬</em>을 줍거나 몬스터를 쓰러뜨리면 레벨이 올라 <em>능력</em>을 고릅니다. 같은 능력을 다시 고르면 5단계까지 강해집니다.<br><em>유물</em>은 층 돌파 보상·보물상자·비밀 방에서 나옵니다.<br><em>다시 뽑기</em>는 전체 또는 카드 한 장만 할 수 있고, 한 번에 1회씩 씁니다.',
    d(c, u, t) {
      tFloor(c); tBox(c, 30, 8, 240, 12, '#4d4768', '#120f1c'); c.fillStyle = '#3aa0e0'; c.fillRect(32, 10, Math.round(236 * seg(u, .1, .4) / 4) * 4, 8);
      tBall(c, 60, 78); const g = 1 - ease(seg(u, .05, .4));
      if (g > 0) for (let i = 0; i < 5; i++) { const a = i * 1.26 + 1; tBox(c, 60 + Math.cos(a) * 44 * g - 3, 78 + Math.sin(a) * 30 * g - 3, 6, 6, '#6fe8ff', '#eaffff'); }
      for (let i = 0; i < 3; i++) { const p = ease(seg(u, .45 + i * .08, .6 + i * .08)); if (p <= 0) continue; const y = 36 + 70 * (1 - p), sel = i === 1 && u > .82 && Math.floor(t * 6) % 2;
        tBox(c, 122 + i * 56, y, 46, 64, sel ? '#fff' : i === 2 ? '#f0c552' : '#6fe8ff', i === 2 ? '#241c10' : '#1b1926'); tBox(c, 137 + i * 56, y + 10, 16, 16, i === 2 ? '#f0c552' : '#6fe8ff', i === 2 ? '#ff9a2a' : '#c08aff'); c.fillStyle = '#8d87a3'; c.fillRect(130 + i * 56, y + 36, 30, 3); c.fillRect(130 + i * 56, y + 44, 22, 3); }
    } },
  { t: '그린 · 칩샷 · 파 보상', len: 3.4, s: '홀컵 둘레의 <em>초록 바닥이 그린</em>입니다. 그린 <em>밖에서 친 공이 한 번에</em> 들어가면 점수 아래에 <em>칩샷</em>이 뜨고 층 돌파 경험치가 2배입니다.<br><em>파 이내</em>로 넣으면 층 돌파 보상(유물)을 하나 더 고릅니다.',
    d(c, u, t) {
      tFloor(c); tDisc(c, 222, 66, 44, '#3f8a4c'); tDisc(c, 222, 66, 42, '#2f6a3c'); c.fillStyle = '#3a7a46'; for (let y = 26; y < 106; y += 16) for (let x = 182 + ((y >> 4) & 1) * 8; x < 262; x += 16) if (Math.hypot(x + 4 - 222, y + 4 - 66) < 38) c.fillRect(x, y, 8, 8);
      tHole(c, 222, 66); const f = seg(u, .1, .65);
      if (f < 1) tBall(c, 40 + 182 * f, 96 - 30 * f, arcZ(f, 40)); else { const e = seg(u, .65, 1); tSpark(c, 222, 66, e, '#6fe8ff', 12, 40); tSpark(c, 222, 66, e, '#ffd24a', 10, 24); if (Math.floor(t * 6) % 2) { tArrow(c, 150, 30, 150, 12, '#8ef0ff'); tArrow(c, 166, 30, 166, 12, '#8ef0ff'); } }
    } },
  { t: '비밀 벽 · 스위치 · 보물상자', len: 4.4, s: '바깥쪽으로 막힌 벽 가운데에 <em>비밀 벽</em>이 숨어 있습니다. 가까이 가면 <em>초록 자물쇠</em>가 깜빡이고, 그 벽이나 바로 옆 벽을 공으로 맞히면 무너져 보물 방이 열립니다.<br>불 꺼진 층에서는 <em>빨간 벽 스위치</em>를 공으로 치면 불이 들어옵니다. <em>보물상자</em>는 공으로 건드리면 열립니다.',
    d(c, u, t) {
      tFloor(c); c.fillStyle = '#6e6884'; c.fillRect(0, 0, TW, 40); c.fillStyle = '#4a4660'; for (let y = 0; y < 40; y += 10) for (let x = ((y / 10) & 1) * 10; x < TW; x += 20) c.fillRect(x, y, 2, 10); for (let y = 8; y < 40; y += 10) c.fillRect(0, y, TW, 2); c.fillStyle = '#2a2640'; c.fillRect(0, 38, TW, 4);
      const open = u > .32, f = ease(seg(u, .05, .32)), on = u > .72, f2 = ease(seg(u, .45, .72));
      if (open) { c.fillStyle = '#1a1626'; c.fillRect(64, 0, 36, 42); tBox(c, 76, 8, 12, 12, '#ffd24a', '#fff3b0'); if (u < .5) tSpark(c, 82, 34, seg(u, .32, .5), '#8d87a3', 10, 26); }
      else if (Math.floor(t * 5) % 2) { c.fillStyle = '#6eff82'; c.fillRect(77, 22, 10, 8); c.fillRect(78, 16, 2, 6); c.fillRect(84, 16, 2, 6); c.fillRect(78, 14, 8, 2); }
      tBall(c, 82, 104 - 58 * f + (open ? 30 * ease(seg(u, .32, .6)) : 0));
      tBox(c, 212, 14, 16, 22, '#2a2632', '#4a4658'); c.fillStyle = on ? '#8ee06a' : '#e0564e'; c.fillRect(217, on ? 17 : 26, 6, 7);
      tBall(c, 220, 104 - 58 * f2 + (on ? 30 * ease(seg(u, .72, 1)) : 0));
      if (!on) { c.fillStyle = 'rgba(3,2,7,.55)'; c.fillRect(150, 0, 150, TH); }
    } },
  { t: '화면 읽는 법', len: 4, s: '<em>①</em> 체력 <em>②</em> 경험치·레벨 <em>③</em> 바람 <em>④</em> 타수·파 <em>⑤</em> 미니맵 (노랑 깜빡임 = 홀컵, 빨강 = 몬스터)<br><em>⑥</em> 타점 <em>⑦</em> 클럽과 특수 공. 그 오른쪽에 가진 능력·유물이 보입니다.<br><em>두 손가락을 오므리면</em> 전체 지도, 벌리면 원래대로 돌아옵니다.',
    d(c, u, t) {
      tFloor(c); tHole(c, 190, 70); tBall(c, 90, 76);
      c.fillStyle = '#07060c'; c.fillRect(0, 0, TW, 18); c.fillRect(0, 96, TW, 24);
      tBox(c, 6, 4, 64, 10, '#4d4768', '#d8423a'); tBox(c, 76, 4, 48, 10, '#4d4768', '#3aa0e0'); tArrow(c, 140, 12, 152, 5, '#9fd8ff'); c.fillStyle = '#c9c3da'; c.fillRect(236, 7, 40, 4);
      tBox(c, 238, 24, 56, 34, '#4d4768', '#07060c'); c.fillStyle = '#5c5670'; c.fillRect(244, 30, 20, 12); c.fillRect(264, 34, 8, 4); c.fillRect(272, 30, 16, 22); tDot(c, 250, 36, '#fff', 3); tDot(c, 280, 44, Math.floor(t * 3) % 2 ? '#ffd24a' : '#fff', 3); tDot(c, 276, 34, '#ff5a4a', 2);
      tDisc(c, 16, 108, 9, '#d8d4e6'); tDot(c, 14, 110, '#e0362e', 4);
      for (let i = 0; i < 3; i++) tBox(c, 34 + i * 30, 101, 26, 14, i === 0 ? '#6fe8ff' : '#4d4768', i === 0 ? '#14303c' : '#1b1926'); for (let i = 0; i < 3; i++) tBox(c, 132 + i * 24, 101, 20, 14, '#4d4768', '#1b1926');
      const n = Math.floor(u * 7) + 1, pos = [[30, 20], [94, 20], [142, 20], [220, 2], [224, 38], [10, 80], [70, 80]];
      pos.forEach(([x, y], i) => { if (i + 1 !== n || Math.floor(t * 6) % 2) tNum(c, i + 1, x, y); });
    } },
  { t: '보스', len: 4, s: '지도 끝의 보스 층 가장 깊은 방에는 <em>보스</em>가 있고 홀컵은 봉인돼 있습니다. 보스 층은 <em>타수 무제한</em>입니다.<br>보스는 셋 — <em>젤리 군주</em>(내려찍기·연속 뛰기·소환), <em>잿빛 마도사</em>(탄막·낙하 폭발·순간이동·광선), <em>던전의 왕</em>(돌진·빨아들이기·충격 고리·칼날). 붉은 예고를 보고 피하세요. 충격 고리와 내려찍기는 <em>공을 띄우면</em> 피합니다.<br>공으로 <em>직접 맞혀야</em> 제대로 깎입니다(자동 공격은 30%). 쓰러뜨리면 떨어지는 <em>열쇠</em>를 주워야 홀컵이 열립니다.',
    d(c, u, t) {
      tFloor(c); const tele = u < .5, bl = Math.floor(t * 10) % 2;
      if (u < .62) { tDisc(c, 96, 78, 34, tele ? (bl ? 'rgba(255,50,40,.4)' : 'rgba(255,50,40,.22)') : 'rgba(255,200,150,.6)'); }
      const j = seg(u, .5, .62), bx = 220 - 124 * j, bz = Math.sin(j * 3.14) * 40;
      drawMon(c, { type: 'boss', boss: true, tier: 2, x: u < .62 ? bx : 96, y: 70 + (u < .62 ? 8 * j : 8), jz: u < .62 ? bz : 0, dir: -1, st: tele ? 'tele' : 'rest', hurtT: 0, r: 22, hp: 1, max: 1 }, t);
      const f = seg(u, .22, .55); tBall(c, 96 - 70 * f, 78 + 20 * f, arcZ(f, 30));
      if (u > .62 && u < .8) tSpark(c, 96, 86, seg(u, .62, .8), '#c9c3da', 12, 44);
    } },
  { t: '공 고르기 · 골드와 상점 · 갈림길 · 조합', len: 4, s: '여관에서 <em>모험가</em>를 고르고, 그 모험가가 내미는 <em>공 셋 중 하나</em>를 가져갑니다(궁합이 맞으면 보너스). 새 공은 조건을 채우면 풀립니다. 몬스터와 상자는 <em>골드</em>를 줍니다.<br><em>지도</em>에서 길을 골라 던전·엘리트·상점·이벤트·모닥불을 거쳐 최종 보스로 갑니다. 가진 것은 왼쪽 위 <em>가방</em>에서 봅니다. 왕관 쓴 <em>엘리트</em>가 있는 층은 홀컵이 봉인돼, 모두 쓰러뜨려 나온 <em>열쇠</em>로 엽니다. 능력은 7개까지 가질 수 있고, 보라색 <em>저주 상자</em>는 유물과 저주를 함께 줍니다.<br>짝이 되는 두 능력이 모두 Lv5가 되면 <em>조합 능력</em>이 완성됩니다(카드 아래에 짝이 적혀 있습니다).',
    d(c, u, t) {
      tFloor(c); const bob = Math.round(Math.sin(t * 4) * 2);
      for (let i = 0; i < 4; i++) { tBox(c, 20 + i * 18, 20 + (i % 2 ? bob : -bob), 10, 10, '#b8862a', '#ffd24a'); }
      tBox(c, 24, 60, 50, 44, '#f0c552', '#241c10'); tBox(c, 41, 70, 16, 16, '#f0c552', '#e0564e'); c.fillStyle = '#ffd24a'; c.fillRect(36, 92, 26, 4);
      for (const [x, col] of [[130, '#e0564e'], [190, '#9fd8ff']]) { tBox(c, x, 34, 40, 62, '#6e6884', '#1a1626'); tBox(c, x + 12, 50, 16, 16, col, col); }
      if (Math.floor(t * 3) % 2) tArrow(c, 170, 112, 150 + (Math.floor(t / 2) % 2) * 60, 100, '#f0c552');
      tMon(c, 'slime', 262, 80, t, false); c.fillStyle = '#f0c552'; c.fillRect(256, 60, 12, 2); for (const i of [-6, -1, 4]) c.fillRect(262 + i, 57, 2, 3);
    } },
];
function showTut(i, first) {
  const f = first !== undefined ? first : !!(tut && tut.first), p = TUT[i], last = i === TUT.length - 1;
  showOverlay(`<h2>튜토리얼<small>${i + 1} / ${TUT.length}</small></h2><div class="tut"><canvas id="tutc" width="${TW}" height="${TH}"></canvas><div class="tut-t"><b>${p.t}</b>${p.s}</div></div>
    <div class="dots">${TUT.map((_, k) => `<i class="${k === i ? 'on' : ''}" data-act="tut:${k}"></i>`).join('')}</div>
    <div class="row"><button class="btn2" data-act="tut:${i - 1}"${i ? '' : ' disabled'}>◀ 이전</button>${last ? '' : `<button class="btn" data-act="tut:${i + 1}">다음 ▶</button>`}<button class="${last ? 'btn' : 'btn2'}" data-act="tutend">${f ? (last ? '▶ 던전 입장' : '건너뛰고 입장') : '닫기'}</button></div>`);
  tut = { i, first: f }; drawTut();
}
function drawTut() {
  const cv2 = $('tutc'); if (!cv2 || !tut) return;
  const c = cv2.getContext('2d'), p = TUT[tut.i]; c.imageSmoothingEnabled = false; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1;
  p.d(c, (G.time % p.len) / p.len, G.time);
}
