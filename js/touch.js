'use strict';
// 로그퍼트 — 터치 입력 (모바일). 손가락을 마우스 입력으로 바꿔 같은 조작 코드를 그대로 쓴다
//  · 화면을 누른 채 당겼다 놓기 = 조준하고 치기      · 조준 중 다른 손가락을 대기 = 취소 (우클릭과 같다)
//  · 타점을 두 번 누르기 = 가운데로      · 설명이 있는 곳을 누르기 = 설명이 잠깐 뜬다
//  · 두 손가락으로 벌리기/오므리기 = 전체 보기 전환 (휠과 같다)
(function () {
  if ('ontouchstart' in window || navigator.maxTouchPoints > 0) document.body.classList.add('touch');
  const fake = (type, t, target) => (target || window).dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, clientX: t.clientX, clientY: t.clientY, button: 0 }));
  const drag = el => el.closest && el.closest('#c, #spin');            // 손가락을 끌어서 쓰는 곳
  const scrolls = el => el.closest && el.closest('.list, .mapscroll, .opts');  // 손가락으로 넘겨 보는 목록
  let id = null, pinch = 0, spinTap = 0, tipT = 0;
  const dist = ts => Math.hypot(ts[0].clientX - ts[1].clientX, ts[0].clientY - ts[1].clientY);
  const ac = () => { try { if (AC && AC.state === 'suspended') AC.resume(); } catch (e) { /* 무음 */ } };
  window.addEventListener('touchstart', e => {
    ac(); document.body.classList.add('touch');
    if (e.touches.length === 2) { pinch = dist(e.touches); if (G.aim) { G.aim = null; id = null; } e.preventDefault(); return; }
    const t = e.changedTouches[0]; tipHide();
    if (id === null && e.target.closest && e.target.closest('#spin')) {          // 타점을 빠르게 두 번 누르면 가운데로 (우클릭과 같다)
      if (e.timeStamp - spinTap < 320) { spinTap = 0; G.spin.x = G.spin.y = 0; renderSpin(); renderHUD(); e.preventDefault(); return; }
      spinTap = e.timeStamp;
    }
    if (id !== null || !drag(e.target)) return;
    e.preventDefault(); id = t.identifier; fake('mousemove', t); fake('mousedown', t, e.target);
  }, { passive: false });
  window.addEventListener('touchmove', e => {
    if (e.touches.length === 2 && pinch) {
      const d = dist(e.touches), k = d - pinch;
      if (Math.abs(k) > 24) { pinch = d; if (canAct() && fitZ() < .97) G.over = k < 0; }
      e.preventDefault(); return;
    }
    if (!scrolls(e.target)) e.preventDefault();                        // 화면이 끌려가거나 확대되지 않게
    for (const t of e.changedTouches) if (t.identifier === id) fake('mousemove', t);
  }, { passive: false });
  const end = e => { ac(); if (e.touches.length < 2) pinch = 0; for (const t of e.changedTouches) if (t.identifier === id) { id = null; fake('mousemove', t); fake('mouseup', t); mouse.inside = false; } };
  window.addEventListener('touchend', end); window.addEventListener('touchcancel', end);
  window.addEventListener('click', e => {                              // 올려놓기가 없으니, 누르면 설명이 잠깐 뜬다
    if (!document.body.classList.contains('touch')) return;
    const el = e.target.closest && e.target.closest('[data-tip]'); if (!el) return;
    tipShow(el.dataset.tip, e.clientX, e.clientY); clearTimeout(tipT); tipT = setTimeout(tipHide, 2600);
  });
  window.addEventListener('gesturestart', e => e.preventDefault());
})();
