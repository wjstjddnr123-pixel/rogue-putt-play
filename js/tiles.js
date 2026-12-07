'use strict';
// 로그퍼트 — 바닥과 벽 질감
// ───────── 바닥·벽 질감 (층을 불러올 때 한 번 칠한다) ─────────
function kind(lv, tx, ty) {
  const r = lv.g[ty], c = r && r[tx];
  if (c === undefined || c === '#' || c === 'X') return 'W';
  if (c === 'o') return 'P'; if (c === '~') return 'S'; if (c === 'i') return 'I';
  if ('<>^v'.includes(c)) return 'A';
  return 'F';
}
function paintTiles(lv, c2, tx0, ty0, tx1, ty1) {
  tx0 = Math.max(0, tx0); ty0 = Math.max(0, ty0); tx1 = Math.min(lv.cols - 1, tx1); ty1 = Math.min(lv.rows - 1, ty1);
  const w = (tx1 - tx0 + 1) * T, h = (ty1 - ty0 + 1) * T, img = c2.createImageData(w, h), D = img.data;
  const magma = lv.theme === 'magma', thm = THM(lv), tw = thm.w, tf = thm.f, water = thm.pit === 'water';
  for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) {
    const k = kind(lv, tx, ty), up = kind(lv, tx, ty - 1), dn = kind(lv, tx, ty + 1), lf = kind(lv, tx - 1, ty), rt = kind(lv, tx + 1, ty);
    for (let v = 0; v < T; v++) for (let u = 0; u < T; u++) {
      const px = tx * T + u, py = ty * T + v, grain = hsh(px >> 1, py >> 1, 1) - .5, bl = vnoise(px, py, 14, 2);
      let r, g, b;
      if (k === 'W') {
        if (dn !== 'W' && v >= 18) {
          const fy = v - 18, br = Math.floor(fy / 7), ox = (br & 1) * 8, bx = (px + ox) % 16;
          let tn = (1 - fy / 14 * .5) * (.8 + .35 * hsh(Math.floor((px + ox) / 16), ty * 3 + br, 4));
          if (bx < 2 || fy % 7 < 2) tn *= .5;
          r = 80 * tn; g = 70 * tn; b = 104 * tn;
        } else {
          const br = Math.floor(py / 16), ox = (br & 1) * 8, bx = (px + ox) % 16, by = py % 16;
          let tn = (.82 + .3 * hsh(Math.floor((px + ox) / 16), br, 5)) * (.86 + .28 * bl);
          if (bx < 2 || by < 2) tn *= .6; else if (bx < 4 || by < 4) tn *= 1.1;
          r = 128 * tn; g = 118 * tn; b = 152 * tn;
          if (up !== 'W' && v < 2) { r += 30; g += 30; b += 34; }
          if (lf !== 'W' && u < 2) { r += 12; g += 12; b += 14; }
          if (rt !== 'W' && u > 29) { r *= .72; g *= .72; b *= .72; }
        }
        r *= tw[0]; g *= tw[1]; b *= tw[2];
        r += grain * 10; g += grain * 10; b += grain * 10;
      } else if (k === 'P') {
        if (water) { const n = vnoise(px, py, 13, 9) * .6 + vnoise(px, py, 5, 10) * .4; if (up !== 'P' && v < 5) { r = 20; g = 44; b = 56; } else if (n > .6) { r = 70; g = 150; b = 180; } else if (n > .4) { r = 34; g = 96; b = 130; } else { r = 18; g = 60; b = 92; } r += grain * 10; g += grain * 10; }
        else if (magma) {
          if (up !== 'P' && v < 6) { const f = v / 6; r = 46 - 22 * f; g = 26 - 12 * f; b = 22 - 10 * f; }
          else { const n = vnoise(px, py, 11, 9) * .7 + vnoise(px, py, 5, 10) * .3; if (n > .56) { r = 255; g = 176; b = 48; } else if (n > .42) { r = 232; g = 92; b = 22; } else { r = 126; g = 32; b = 16; } r += grain * 22; g += grain * 16; }
        } else {
          if (up !== 'P' && v < 18) { const f = v / 18, br = (v % 6 < 2 || (px + (Math.floor(v / 6) & 1) * 8) % 16 < 2) ? .6 : 1; r = (50 - 46 * f) * br; g = (45 - 42 * f) * br; b = (64 - 56 * f) * br; }
          else { r = 4 + grain * 3; g = 3 + grain * 3; b = 8 + grain * 4; }
          if (lf !== 'P' && u < 2) { r += 14; g += 12; b += 18; }
        }
      } else {
        if (k === 'S') {
          const tn = .84 + .3 * bl, rip = Math.sin((px + py * .6) * .5) * 7;
          r = 152 * tn + rip + grain * 20; g = 122 * tn + rip + grain * 18; b = 78 * tn + rip * .6 + grain * 14;
        } else if (k === 'I') {
          const tn = .88 + .18 * bl;
          r = 104 * tn; g = 150 * tn; b = 186 * tn;
          if (((px - py) & 15) < 2 && hsh((px - py) >> 4, (px + py) >> 5, 3) < .45) { r += 34; g += 30; b += 22; }
          r += grain * 6; g += grain * 6; b += grain * 6;
        } else {
          const row = Math.floor(py / 16), off = (row & 1) * 16, sx = (px + off) % 32, sy = py % 16, si = Math.floor((px + off) / 32);
          let tn = (.76 + .4 * hsh(si, row, 6)) * (.8 + .4 * bl);
          if (sx < 2 || sy < 2) tn *= .4; else if (sx < 4 || sy < 4) tn *= 1.15; else if (sx > 29 || sy > 13) tn *= .84;
          if (hsh(si, row, 7) < .16 && Math.abs(sx - 16 - (sy - 8) * .8) < 1.4) tn *= .5;
          r = 86 * tn; g = 78 * tn; b = 100 * tn;
          const ms = vnoise(px, py, 22, 8);
          if (ms > .7 && thm.moss) { const f = Math.min(.5, (ms - .7) * 2.4); r += (40 - r) * f; g += (74 - g) * f; b += (44 - b) * f; }
          r *= tf[0]; g *= tf[1]; b *= tf[2];
          if (k === 'A') { r = r * .55 + 12; g = g * .55 + 34; b = b * .55 + 40; }
          r += grain * 9; g += grain * 9; b += grain * 9;
        }
        let ao = 1;
        if (up === 'W' && v < 16) ao *= 1 - (16 - v) / 16 * .62;
        if (lf === 'W' && u < 8) ao *= 1 - (8 - u) / 8 * .32;
        if (rt === 'W' && u > 23) ao *= 1 - (u - 23) / 8 * .22;
        if (dn === 'W' && v > 25) ao *= 1 - (v - 25) / 6 * .2;
        r *= ao; g *= ao; b *= ao;
        if (lv.hole) {                              // 그린: 홀컵 둘레는 이끼 낀 잔디 바닥
          const gd = greenD(lv, px + .5, py + .5);
          if (gd < GREEN_R) {
            const f = k === 'F' ? .64 : .3, st = ((((px >> 3) + (py >> 3)) & 1) ? 1.12 : .9) * (gd > GREEN_R - 2 ? 1.7 : 1);
            r += (34 * st - r) * f; g += (92 * st - g) * f; b += (46 * st - b) * f;
          }
        }
      }
      const i = ((py - ty0 * T) * w + (px - tx0 * T)) * 4;
      D[i] = r; D[i + 1] = g; D[i + 2] = b; D[i + 3] = 255;
    }
  }
  c2.putImageData(img, tx0 * T, ty0 * T);
}
function findSlopes() {
  slopes = [];
  for (let y = 0; y < LV.rows; y++) for (let x = 0; x < LV.cols; x++) if ('<>^v'.includes(LV.g[y][x])) slopes.push({ x: x * T, y: y * T, d: LV.g[y][x] });
}
function refreshHalf(tx0, ty0, tx1, ty1) {      // 도트 크기(절반)로 줄인 바닥 그림
  tx0 = Math.max(0, tx0); ty0 = Math.max(0, ty0); tx1 = Math.min(LV.cols - 1, tx1); ty1 = Math.min(LV.rows - 1, ty1);
  const x = tx0 * T, y = ty0 * T, w = (tx1 - tx0 + 1) * T, h = (ty1 - ty0 + 1) * T;
  bhx.imageSmoothingEnabled = true; bhx.drawImage(bg, x, y, w, h, x * SS, y * SS, w * SS, h * SS);
}
function paintLevel() {
  bg.width = LV.w; bg.height = LV.h; bgHalf.width = LV.w * SS; bgHalf.height = LV.h * SS;
  paintTiles(LV, bgx, 0, 0, LV.cols - 1, LV.rows - 1); refreshHalf(0, 0, LV.cols - 1, LV.rows - 1); findSlopes(); drawMiniBase();
}
