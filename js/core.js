'use strict';
// 로그퍼트 — 탑뷰 던전 골프 로그라이크 (마우스 전용)

// ───────── 기본 수치 ─────────
const SAFE = (() => {                             // 노치·홈 막대가 가리는 높이 (px)
  const d = document.createElement('div'); d.style.cssText = 'position:fixed;visibility:hidden;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)';
  document.body.appendChild(d); const s = getComputedStyle(d), r = { t: parseFloat(s.paddingTop) || 0, b: parseFloat(s.paddingBottom) || 0 }; d.remove(); return r;
})();
const availH = () => innerHeight - SAFE.t - SAFE.b;
// 반응형: 세로로 긴 화면(휴대폰)은 540 × 960~1180, 가로로 넓은 화면(PC)은 960 × 540 으로 그린다. 모드는 시작할 때 정하고, 창 모양이 바뀌면 main.js 의 fit() 이 다시 불러온다
const isPort = () => availH() > innerWidth * 1.05;
const PORT = isPort();
const VW = PORT ? 540 : 960, VH = PORT ? Math.max(960, Math.min(1180, Math.round(540 * availH() / Math.max(1, innerWidth) / 2) * 2)) : 540, SS = 1, CW = VW * SS, CH = VH * SS;
const HUD_T = PORT ? 84 : 40, HUD_B = PORT ? 152 : 58;
document.body.classList.add(PORT ? 'port' : 'land');           // 위·아래 정보 띠 높이 (카메라가 이만큼은 가려진다고 본다)
const T = 32, R = 6;                     // 타일 크기, 공 반지름
const CS = 9, CP = 10;                   // 방 안쪽 크기(타일), 방 간격
const HOLES = 4;
const PULL_MAX = 190, STEP = 1 / 120, GRAV = 900;
const GREEN_R = 84, LIFT = .4;          // 그린 반지름, 뜬 공을 화면에서 위로 올려 그리는 비율

const cv = document.getElementById('c'); cv.width = CW; cv.height = CH; document.documentElement.style.setProperty('--vh', VH); document.documentElement.style.setProperty('--vw', VW);
const ctx = cv.getContext('2d', { willReadFrequently: true });
const $ = id => document.getElementById(id);

// ───────── 도구 ─────────
const rnd = Math.random;
const pick = a => a[Math.floor(rnd() * a.length)];
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const tri = u => { u = ((u % 2) + 2) % 2; return u < 1 ? u : 2 - u; };
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function hsh(x, y, i) { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(i, 974634777) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; }
function vnoise(x, y, s, i) {
  const gx = Math.floor(x / s), gy = Math.floor(y / s); let fx = x / s - gx, fy = y / s - gy;
  fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
  const a = hsh(gx, gy, i), b = hsh(gx + 1, gy, i), c = hsh(gx, gy + 1, i), d = hsh(gx + 1, gy + 1, i);
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}

// ───────── 설정 ─────────
const CFG = Object.assign({ vol: .6, mus: .5, shake: true, light: true, bloom: true, autoFs: true, dither: true, push: false, fps: 60 }, JSON.parse(localStorage.getItem('rogueputt_cfg') || '{}'));
if (CFG.v !== 3) { CFG.v = 3; CFG.fps = 60; }   // 기본 화면 프레임을 60으로 (예전 저장값을 한 번 올린다)
const saveCfg = () => localStorage.setItem('rogueputt_cfg', JSON.stringify(CFG));

// ───────── 소리 ─────────
let AC = null;
function snd(f, d = .08, type = 'square', v = .04, slide = 0, delay = 0) {
  if (CFG.vol <= 0) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + delay;
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.linearRampToValueAtTime(Math.max(30, f + slide), t + d);
    g.gain.setValueAtTime(v * CFG.vol * 1.6, t); g.gain.linearRampToValueAtTime(0, t + d);
    o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + d);
  } catch (e) { /* 소리 없이 진행 */ }
}
const chord = (notes, gap = .07, d = .16) => notes.forEach((n, i) => snd(n, d, 'triangle', .07, 0, i * gap));
let noiseBuf = null;
function noise(d = .15, v = .05, f0 = 1200, f1 = 300, type = 'lowpass') {
  if (CFG.vol <= 0) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    if (!noiseBuf) { noiseBuf = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const ch = noiseBuf.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1; }
    const src = AC.createBufferSource(), fl = AC.createBiquadFilter(), g = AC.createGain(), t = AC.currentTime;
    src.buffer = noiseBuf; fl.type = type; fl.frequency.setValueAtTime(f0, t); fl.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t + d);
    g.gain.setValueAtTime(v * CFG.vol * 1.6, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    src.connect(fl); fl.connect(g); g.connect(AC.destination); src.start(t, Math.random() * .5, d + .05);
  } catch (e) { /* 소리 없이 진행 */ }
}
// 배경음: 낮은 저음 위에 단조 분산화음이 도는 짧은 반복 악절
const MUS = { on: false, next: 0, step: 0, gain: null };
const NOTE = n => 55 * Math.pow(2, n / 12);
const BASS = [0, 0, -4, -2], ARP = [[12, 15, 19, 24], [12, 15, 19, 22], [8, 12, 15, 20], [10, 14, 17, 22]];
function startMusic() {
  try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); MUS.on = true; } catch (e) { /* 무음 */ }
}
function musicTick() {
  if (!AC || !MUS.on) return;
  try {
    if (!MUS.gain) { MUS.gain = AC.createGain(); MUS.gain.connect(AC.destination); }
    MUS.gain.gain.value = CFG.mus * .5;
    if (CFG.mus <= 0) { MUS.next = 0; return; }
    const spb = 60 / 76 / 2, deep = G.state === 'play' && LV.theme === 'magma';
    if (MUS.next < AC.currentTime - 1) MUS.next = AC.currentTime + .05;
    while (MUS.next < AC.currentTime + .25) {
      const t = MUS.next, k = MUS.step % 8, bar = Math.floor(MUS.step / 8) % 4;
      const tone = (f, d, type, v) => { const o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); g.connect(MUS.gain); o.start(t); o.stop(t + d + .05); };
      if (k === 0) { tone(NOTE(BASS[bar]), spb * 7.6, 'triangle', .5); tone(NOTE(BASS[bar] - 12), spb * 7.6, 'sine', .45); }
      if (k === 4) tone(NOTE(BASS[bar] + 7), spb * 3.5, 'sine', .22);
      if (k !== 1 && k !== 6) tone(NOTE(ARP[bar][(k * 3 + (deep ? 1 : 0)) % 4] + (deep ? 0 : 12)), spb * 2.2, 'triangle', k % 2 ? .07 : .12);
      if (deep && k % 4 === 2) tone(NOTE(BASS[bar] + 1), spb, 'sawtooth', .04);
      MUS.step++; MUS.next = t + spb;
    }
  } catch (e) { /* 무음 */ }
}
