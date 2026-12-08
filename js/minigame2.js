'use strict';
// 로그퍼트 — 추가 미니게임 둘 (기존 showMini / miniClick / drawMg 를 감싸서 종류만 늘린다)
//  · 과녁 퍼팅(target): 좌우로 움직이는 홀컵에 공을 굴려 넣는다. 누르고 있으면 힘이 오르내리고, 떼면 나간다. 3번
//  · 룬 기억(runes): 룬 넷이 빛난 순서를 그대로 따라 누른다. 3라운드(3 → 4 → 5개), 틀리면 거기서 끝
// 보상(두 게임 공통): 3 = 유물 + 골드 30 / 2 = 골드 50 + 다시 뽑기 +1 / 1 = 골드 25 / 0 = 골드 10
const MG2 = { target: 1, runes: 1 }, MGW = 220, MGH = 110;
function mg2Reward(n, what) {
  if (n >= 3) { G.gold += 30; return `${what} 세 번 다 해냈네! 대단해. ${giveRelic()} 골드도 30 줄게.`; }
  if (n === 2) { G.gold += 50; G.rerolls++; return `${what} 두 번 성공! 아깝다. 골드 50이랑 다시 뽑기 한 번 줄게.`; }
  if (n === 1) { G.gold += 25; return `${what} 한 번 성공했어. 골드 25 가져가.`; }
  G.gold += 10; return '하나도 못 했네… 위로금으로 골드 10 줄게. 다음엔 잘해 봐.';
}
const _showMini = showMini, _miniClick = miniClick, _drawMg = drawMg;
showMini = function (kind) {
  if (!MG2[kind]) return _showMini(kind);
  G.state = 'map'; G.paused = true;
  const d = Math.min(4, Math.floor(depth() / 2));
  if (kind === 'target') {
    G.mg = { kind, round: 0, hits: 0, res: [], hx: .5, dir: rnd() < .5 ? 1 : -1, sp: .42 + d * .04, hold: false, pw: 0, pdir: 1, shot: null, wait: 0, msg: '' };
    vn('po', '과녁 퍼팅', '홀컵이 좌우로 움직여. 꾹 누르고 있으면 힘이 오르내리니까, 초록 칸에서 떼! 공이 닿을 때 홀컵이 정면에 와 있어야 들어가. 세 번 칠 수 있어.',
      `<canvas id="mgc" class="mg2" width="${MGW}" height="${MGH}"></canvas><div class="vno row"><button class="btn mg2btn" id="mgbtn">꾹 눌렀다 떼기</button></div>`);
    const down = e => { e.preventDefault(); mg2Hold(true); }, up = () => mg2Hold(false);
    for (const el of [$('mgc'), $('mgbtn')]) { el.addEventListener('pointerdown', down); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('pointerleave', up); }
  } else {
    G.mg = { kind, round: 0, hits: 0, res: [], seq: [], ph: 'ready', t: 0, i: 0, lit: -1, litT: 0, bad: -1, gap: Math.max(.3, .5 - d * .04) };
    vn('po', '룬 기억', '룬 네 개가 차례로 빛날 거야. 잘 보고 같은 순서로 눌러. 세 판 하는데 갈수록 길어져. 틀리면 거기서 끝!',
      `<canvas id="mgc" class="mg2" width="${MGW}" height="${MGH}"></canvas><div class="vno row"><button class="btn mg2btn" id="mgbtn" data-act="mg">시작</button></div>`);
    $('mgc').addEventListener('pointerdown', e => { e.preventDefault(); const r = e.currentTarget.getBoundingClientRect(); mg2Rune((e.clientX - r.left) / r.width * MGW, (e.clientY - r.top) / r.height * MGH); });
  }
};
miniClick = function (x) {
  const m = G.mg; if (!m || !MG2[m.kind]) return _miniClick(x);
  if (m.kind === 'runes' && m.ph === 'ready') mg2RuneStart();
};
drawMg = function () { const m = G.mg; if (m && MG2[m.kind]) mg2Draw(); else _drawMg(); };

// ── 과녁 퍼팅 ──
const TG = { bx: 110, by: 96, hy: 20, lo: .42, hi: .68, fly: .55 };   // 공 자리, 홀컵 높이, 맞는 힘의 범위, 굴러가는 시간
function mg2Hold(on) {
  const m = G.mg; if (!m || m.kind !== 'target' || m.shot || m.wait > 0) return;
  if (on) { if (!m.hold) { m.hold = true; m.pw = 0; m.pdir = 1; snd(330, .04, 'square', .03); } return; }
  if (!m.hold) return; m.hold = false;
  m.shot = { t: 0, p: m.pw }; noise(.12, .06, 1400, 300, 'bandpass'); snd(160, .06, 'square', .05, -60);
}
function mg2RuneStart() {
  const m = G.mg; m.seq = Array.from({ length: 3 + m.round }, () => Math.floor(rnd() * 4)); m.ph = 'show'; m.t = -.4; m.i = 0; m.lit = -1; m.bad = -1;
  const b = $('mgbtn'); if (b) b.style.visibility = 'hidden';
}
const RUNE = [['#6fe8ff', 523], ['#ffd24a', 659], ['#ff7ab8', 784], ['#8ee06a', 988]];
const runeAt = (x, y) => (y < 18 || y > 92) ? -1 : clamp(Math.floor((x - 6) / 52), 0, 3);
function mg2Rune(x, y) {
  const m = G.mg; if (!m || m.kind !== 'runes' || m.ph !== 'input') return;
  const k = runeAt(x, y); if (k < 0) return;
  m.lit = k; m.litT = .22;
  if (k !== m.seq[m.i]) { m.bad = k; m.res.push(false); m.ph = 'end'; m.t = 0; snd(150, .3, 'sawtooth', .06, -60); return; }
  snd(RUNE[k][1], .12, 'triangle', .06); m.i++;
  if (m.i >= m.seq.length) { m.hits++; m.res.push(true); m.round++; m.ph = m.round >= 3 ? 'end' : 'next'; m.t = 0; chord([784, 1047, 1319], .05); }
}
function mg2Draw() {
  const cv2 = $('mgc'), m = G.mg; if (!cv2 || !m) return;
  const dt = clamp(G.time - (m.last === undefined ? G.time : m.last), 0, .1); m.last = G.time;
  const c = cv2.getContext('2d'), t = G.time, B = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), w, h); };
  c.imageSmoothingEnabled = false; B(0, 0, MGW, MGH, '#1b1728');
  const pips = () => { for (let i = 0; i < 3; i++) B(MGW / 2 - 19 + i * 14, MGH - 9, 10, 6, m.res[i] === undefined ? '#3b3550' : m.res[i] ? '#8ee06a' : '#e0564e'); };
  if (m.kind === 'target') {
    // 잔디 길과 홀컵
    B(8, 8, 176, 92, '#0b0a12'); B(10, 10, 172, 88, '#2f6b3a'); for (let y = 10; y < 98; y += 16) B(10, y, 172, 8, '#35783f');
    if (m.wait > 0) { m.wait -= dt; if (m.wait <= 0) { if (m.round >= 3) { miniEnd(mg2Reward(m.hits, '과녁 퍼팅,')); return; } m.sp *= 1.35; m.msg = ''; } }
    else if (!m.shot || m.shot.t < TG.fly) { m.hx += m.dir * m.sp * dt; if (m.hx > 1) { m.hx = 1; m.dir = -1; } if (m.hx < 0) { m.hx = 0; m.dir = 1; } }
    const hx = 24 + m.hx * 144;
    B(hx - 9, TG.hy - 5, 18, 10, '#0b0a12'); B(hx - 7, TG.hy - 3, 14, 6, '#08070c'); B(hx - 1, TG.hy - 16, 2, 14, '#d8d4e6'); B(hx + 1, TG.hy - 16, 8, 5, '#e0564e');
    // 힘 게이지 (오른쪽): 초록 칸에서 떼면 홀컵 높이에 멈춘다
    B(192, 8, 20, 92, '#08070c'); B(194, 10, 16, 88, '#3b3550'); B(194, 10 + (1 - TG.hi) * 88, 16, (TG.hi - TG.lo) * 88, '#3f8a4c'); B(194, 10 + (1 - TG.hi) * 88, 16, 2, '#8ee06a');
    if (m.hold) { m.pw += m.pdir * 1.25 * dt; if (m.pw > 1) { m.pw = 1; m.pdir = -1; } if (m.pw < 0) { m.pw = 0; m.pdir = 1; } }
    const pw = m.shot ? m.shot.p : m.pw; B(192, 10 + (1 - pw) * 88 - 2, 20, 4, '#fff'); B(188, 10 + (1 - pw) * 88 - 1, 4, 2, '#f0c552');
    // 공: 힘만큼 올라가 멈춘다. 멈춘 높이가 홀컵과 맞고, 그때 홀컵이 정면이면 들어간다
    let by = TG.by;
    if (m.shot) {
      const s = m.shot, dist = 22 + s.p * 98; s.t += dt; const u = Math.min(1, s.t / TG.fly); by = TG.by - dist * (1 - (1 - u) * (1 - u));
      if (u >= 1 && !s.done) {
        s.done = true; const okP = s.p >= TG.lo && s.p <= TG.hi, ok = okP && Math.abs(hx - TG.bx) < 13;
        m.hits += ok ? 1 : 0; m.res.push(ok); m.round++; m.wait = .9; m.msg = ok ? '들어갔다!' : !okP ? (s.p < TG.lo ? '짧았어' : '너무 셌어') : '빗나갔어';
        snd(ok ? 1047 : 160, .12, ok ? 'triangle' : 'sawtooth', .06); if (ok) chord([784, 1047], .06);
      }
      if (s.done && m.wait <= 0) m.shot = null;
      if (s.done && m.res[m.res.length - 1]) by = TG.hy;
    }
    if (!(m.shot && m.shot.done && m.res[m.res.length - 1] && m.wait < .6)) tBall(c, TG.bx, by);
    if (!m.shot && !m.hold && m.wait <= 0 && Math.floor(t * 3) % 2) { B(TG.bx - 1, TG.by - 26, 2, 12, '#fff'); B(TG.bx - 3, TG.by - 28, 6, 3, '#fff'); }
    if (m.wait > 0) B(8, 2, 176, 4, m.msg === '들어갔다!' ? '#8ee06a' : '#e0564e');
    const cap = $('mgbtn'); if (cap) { const tx = m.wait > 0 ? m.msg : m.hold ? '초록 칸에서 떼!' : '꾹 눌렀다 떼기'; if (cap.textContent !== tx) cap.textContent = tx; }
    pips();
  } else {
    m.t += dt; if (m.litT > 0) { m.litT -= dt; if (m.litT <= 0 && m.ph !== 'show') m.lit = -1; }
    if (m.ph === 'show' && m.t >= 0) {
      const k = Math.floor(m.t / m.gap), on = m.t - k * m.gap < m.gap * .7;
      if (k >= m.seq.length) { m.ph = 'input'; m.i = 0; m.lit = -1; }
      else { const want = on ? m.seq[k] : -1; if (want >= 0 && m.beep !== k) { m.beep = k; snd(RUNE[want][1], .12, 'triangle', .05); } m.lit = want; }
    }
    if (m.ph === 'next' && m.t > .8) { m.beep = -1; mg2RuneStart(); }
    if (m.ph === 'end' && m.t > 1.1) { miniEnd(mg2Reward(m.hits, '룬 기억,')); return; }
    for (let i = 0; i < 4; i++) {
      const x = 8 + i * 52, lit = m.lit === i, bad = m.bad === i, col = RUNE[i][0];
      B(x, 20, 48, 70, '#08070c'); B(x + 2, 22, 44, 66, bad ? '#5a1418' : lit ? col : '#262236'); B(x + 2, 22, 44, 3, bad ? '#e0564e' : lit ? '#fff' : '#3b3550');
      const g = bad ? '#e0564e' : lit ? '#1b1420' : col, cx = x + 24, cy = 56;   // 룬 무늬 넷
      if (i === 0) { B(cx - 2, cy - 18, 4, 36, g); B(cx - 12, cy - 8, 24, 4, g); }
      else if (i === 1) { B(cx - 12, cy - 16, 24, 4, g); B(cx - 12, cy + 12, 24, 4, g); B(cx - 2, cy - 16, 4, 32, g); }
      else if (i === 2) { for (let j = 0; j < 9; j++) { B(cx - 12 + j * 3, cy - 14 + j * 3, 4, 4, g); B(cx + 10 - j * 3, cy - 14 + j * 3, 4, 4, g); } }
      else { B(cx - 12, cy - 14, 24, 4, g); B(cx - 12, cy + 10, 24, 4, g); B(cx - 12, cy - 14, 4, 28, g); B(cx + 8, cy - 14, 4, 28, g); B(cx - 2, cy - 2, 4, 4, g); }
    }
    // 위: 지금 판의 진행 (볼 차례 / 누른 개수)
    const n = m.seq.length, done = m.ph === 'input' ? m.i : m.ph === 'show' ? Math.max(0, Math.min(n, Math.floor(m.t / m.gap) + 1)) : m.ph === 'next' || (m.ph === 'end' && m.bad < 0) ? n : m.i;
    for (let i = 0; i < n; i++) B(MGW / 2 - n * 5 + i * 10, 7, 8, 6, i < done ? (m.ph === 'show' ? '#f0c552' : '#8ee06a') : '#3b3550');
    if (m.ph === 'input' && Math.floor(t * 3) % 2) { B(4, 20, 2, 70, '#f0c552'); B(MGW - 6, 20, 2, 70, '#f0c552'); }
    pips();
  }
}
