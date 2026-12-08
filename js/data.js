'use strict';
// 로그퍼트 — 아이콘 · 능력과 유물 · 공 · 갈림길 · 상점 · 조합
// ───────── 아이콘 ─────────
const PAL = { W: '#f4f1e8', K: '#0b0a12', G: '#5fbf4a', g: '#2e6b2a', R: '#c8413b', Y: '#e2b23c', B: '#4aa3d8', P: '#8a5fd0', S: '#cfc7a8', O: '#d9822b', C: '#6fe0d8', D: '#3b3550', L: '#b9b4c8' };
function iconURL(rows, main, dark) {
  const c = document.createElement('canvas'); c.width = c.height = 8; const x = c.getContext('2d');
  for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) {
    const ch = rows[j][i], p = ch === 'X' ? main : ch === 'x' ? dark : PAL[ch];
    if (p) { x.fillStyle = p; x.fillRect(i, j, 1, 1); }
  }
  return c.toDataURL();
}
const GLY = {
  heart: ['.XX..XX.', 'XXXXXXXX', 'XWXXXXXX', 'XXXXXXXX', '.XXXXXXx', '..XXXXx.', '...XXx..', '........'],
  sword: ['......XW', '.....XWX', '....XWX.', 'x..XWX..', '.xXWX...', '..xX....', '.x.xx...', 'x.......'],
  shield: ['XXXXXXXX', 'XWWXXXXx', 'XWXXXXXx', 'XXXXXXXx', 'XXXXXXXx', '.XXXXXx.', '..XXXx..', '...Xx...'],
  drop: ['...X....', '...XX...', '..XXXX..', '.XWXXXX.', '.XWXXXXx', '.XXXXXXx', '..XXXXx.', '........'],
  leaf: ['.....XXX', '...XXXXX', '..XXXWXX', '.XXXWXXx', '.XXWXXx.', '.XWXXx..', 'x.XXx...', 'xx......'],
  burst: ['X..X..X.', '.X.X.X..', '..XXX...', 'XXXWXXX.', '..XXX...', '.X.X.X..', 'X..X..X.', '........'],
  flame: ['...X....', '..XX....', '..XXX.X.', '.XXXXXX.', '.XXWWXXx', '.XWWWWXx', '..XWWXx.', '........'],
  bolt: ['....XXX.', '...XXX..', '..XXX...', '.XXXXXX.', '...XXX..', '..XXX...', '.XXx....', '.X......'],
  wing: ['.....XX.', '...XXXX.', '.XXXXXXX', 'XXWXXXXX', '.XXXXXXx', '..XXXXx.', '...XXx..', '........'],
  swirl: ['.XXXXX..', 'X.....X.', '..XXX..X', '.X...X.X', '.X.XX..X', '.X....X.', '..XXXX..', '........'],
  hour: ['XXXXXXXX', '.XWWWWX.', '..XWWX..', '...XX...', '...XX...', '..X..X..', '.XXXXXX.', 'XXXXXXXX'],
  orb: ['..XXXX..', '.XWWXXX.', 'XWWXXXXX', 'XWXXXXXX', 'XXXXXXXx', 'XXXXXXxx', '.XXXXxx.', '..XXXX..'],
  skull: ['.XXXXXX.', 'XXXXXXXX', 'XxxXXxxX', 'XxxXXxxX', 'XXXxxXXX', '.XXXXXX.', '.X.XX.X.', '........'],
  up: ['...XX...', '..XXXX..', '.XXXXXX.', 'XXXXXXXX', '..XXXX..', '..XXXX..', '..XXXX..', '..XXXX..'],
  fist: ['.XXXXXX.', 'XWXXXXXX', 'XXXXXXXX', 'XXXXXXXX', 'XXXXXXXx', '.XXXXXXx', '.XXXXXx.', '..xxxx..'],
  gem: ['..XXXX..', '.XWWXXX.', 'XWWXXXXX', 'XXXXXXXx', '.XXXXXx.', '..XXXx..', '...Xx...', '........'],
  vane: ['...X....', '..XXX...', '.X.X.X..', '...X....', 'XXXXXXXX', '...X....', '...X....', '..XXX...'],
  magnet: ['WW....WW', 'XX....XX', 'XX....XX', 'XX....XX', 'XXX..XXX', '.XXXXXX.', '..XXXX..', '........'],
  eye: ['........', '..SSSS..', '.SWWWWS.', 'SWWXXWWS', 'SWWXKWWS', '.SWWWWS.', '..SSSS..', '........'],
  boot: ['..XX....', '..XX....', '..XX....', '..XX....', '..XXX...', '..XXXXX.', '..XXXXXX', '..xxxxxx'],
  axe: ['..XXX...', '.XXXXX..', 'XXWXXXx.', 'XXXXXx..', '.XXXxS..', '..Xx.SS.', '......SS', '.......S'],
  blade: ['...XX...', '..XWX...', '.XWXX...', 'XXXXXXXX', 'XXXXXXXX', '...XXWX.', '...XWX..', '...XX...'],
  mine: ['...XX...', '.X.XX.X.', '..XXXX..', 'XXXWWXXX', 'XXXWXXXX', '..XXXX..', '.X.XX.X.', '...XX...'],
  frost: ['X..XX..X', '.X.XX.X.', '..XXXX..', 'XXXWWXXX', 'XXXWWXXX', '..XXXX..', '.X.XX.X.', 'X..XX..X'],
  hole: ['........', '.SSSSSS.', 'SKKKKKKS', 'SKKKKKKS', 'SKKKKKKS', 'SKKKKKKS', '.SSSSSS.', '........'],
  coin: ['..XXXX..', '.XXXXXX.', 'XXXxxXXX', 'XXxXXXXX', 'XXxXXXXX', 'XXXxxXXX', '.XXXXXX.', '..XXXX..'],
  driver: ['......XX', '.....XX.', '....XX..', '...XX...', '..XX....', 'xxXX....', 'xxxx....', '.xxx....'],
  iron: ['......XX', '.....XX.', '....XX..', '...XX...', '..XX....', '.XX.....', 'xXX.....', 'xxxx....'],
  putter: ['....XX..', '....XX..', '....XX..', '....XX..', '....XX..', '....XX..', 'xxxxXX..', 'xxxxxx..'],
};
// 능력: 레벨업으로 얻고 4단계(ABL)까지 강화된다. 유물: 상자·비밀 방·층 돌파 보상으로 얻는 하나뿐인 물건
const ABL = 4;                                   // 능력의 최고 레벨
const pc = v => Math.round(v * 100) + '%';
const AB = [
  ['orbit', '수호 구슬', 'ab', 'orb', '#6fe8ff', L => `구슬 ${1 + Math.floor(L / 2)}개가 공 주위를 돌며 닿은 몬스터에게 공격력의 ${pc(.35 + .12 * L)} 피해`],
  ['bolt', '벼락', 'ab', 'bolt', '#fff08a', L => `${(3 - .4 * L).toFixed(1)}초마다 가까운 몬스터에게 공격력의 ${pc(.6 + .25 * L)} 피해`],
  ['missile', '마력 화살', 'ab', 'up', '#c08aff', L => `${(2.4 - .35 * L).toFixed(1)}초마다 유도 화살을 쏜다. 공격력의 ${pc(.45 + .2 * L)} 피해`],
  ['axe', '도끼 투척', 'ab', 'axe', '#d8d4e6', L => `${(3.4 - .45 * L).toFixed(1)}초마다 도끼가 포물선을 그리며 날아가 떨어진 자리 주변에 공격력의 ${pc(.9 + .3 * L)} 피해`],
  ['blade', '회전 칼날', 'ab', 'blade', '#9fd8ff', L => `${(4 - .45 * L).toFixed(1)}초마다 칼날이 나갔다 돌아오며 지나간 몬스터를 벤다. 공격력의 ${pc(.4 + .15 * L)} 피해`],
  ['mine', '함정 지뢰', 'ab', 'mine', '#ff8a3a', L => `공이 멈춘 자리에 지뢰를 놓는다. 몬스터가 밟으면 ${56 + 6 * L} 범위에 공격력의 ${pc(1 + .4 * L)} 피해`],
  ['frost', '서리 고리', 'ab', 'frost', '#9fe8ff', L => `${(5 - .5 * L).toFixed(1)}초마다 주변 ${80 + 10 * L} 범위를 ${(.5 + .15 * L).toFixed(1)}초 얼리고 공격력의 ${pc(.3 + .1 * L)} 피해`],
  ['pulse', '충격파', 'ab', 'burst', '#ffb030', L => `공을 칠 때마다 주변 ${60 + 15 * L} 범위에 공격력의 ${pc(.45 + .2 * L)} 피해`],
  ['trail', '화염 궤적', 'ab', 'flame', '#ff8a3a', L => `구르는 공이 ${(1.5 + .4 * L).toFixed(1)}초 동안 타는 불길을 남긴다 (0.4초마다 공격력의 ${pc(.2 + .07 * L)})`],
  ['meteor', '유성 낙하', 'ab', 'flame', '#ff5a5a', L => `뜬 공이 착지할 때 ${50 + 10 * L} 범위에 공격력의 ${pc(.5 + .25 * L)} 피해`],
  ['boom', '연쇄 폭발', 'ab', 'burst', '#ff8a3a', L => `쓰러진 몬스터가 폭발해 주변 ${70 + 8 * L} 범위에 공격력의 ${pc(.3 + .2 * L)} 피해`],
  ['arc', '번개 사슬', 'ab', 'bolt', '#9fd8ff', L => `몬스터를 치면 가까운 다른 몬스터에게 그 피해의 ${pc(.25 * L)}`],
  ['crit', '급소 가격', 'ab', 'sword', '#ff5a5a', L => `${pc(.1 * L)} 확률로 3배 피해`],
  ['chain', '연쇄 반동', 'ab', 'bolt', '#c08aff', L => `벽에 튕길 때마다 다음 타격 피해 +${pc(.18 * L)} (최대 3번)`],
  ['thorn', '가시 갑옷', 'ab', 'burst', '#a0c060', L => `몬스터가 와서 부딪힐 때 반격 피해 +${8 * L}, 받는 피해 -${L}`],
  ['sword', '날 선 징', 'ab', 'sword', '#d8d4e6', L => `공격력 +${5 * L}`],
  ['heart', '강철 심장', 'ab', 'heart', '#e0564e', L => `최대 체력 +${25 * L}`],
  ['shield', '가죽 덧댐', 'ab', 'shield', '#6a8ad8', L => `방어력 +${2 * L} (몬스터 피해 감소)`],
  ['vamp', '흡혈 송곳니', 'ab', 'drop', '#c8283e', L => `몬스터를 쓰러뜨리면 체력 +${2 * L}`],
  ['moss', '재생의 이끼', 'ab', 'leaf', '#5fbf4a', L => `층을 깰 때 체력 +${10 * L}`],
  ['scholar', '학자의 안경', 'ab', 'eye', '#f0c552', L => `얻는 경험치 +${pc(.15 * L)}`],
  ['orbmag', '구슬 자석', 'ab', 'magnet', '#6fe8ff', L => `경험치 구슬을 ${70 + 40 * L} 거리에서 끌어당긴다`],
  ['glove', '강타 장갑', 'ab', 'fist', '#d9a05a', L => `퍼터 최대 세기 +${pc(.1 * L)}, 퍼터 피해 +${pc(.08 * L)}`],
  ['long', '장타자', 'ab', 'up', '#f0c552', L => `드라이버 비거리 +${pc(.1 * L)}, 드라이버 피해 +${pc(.08 * L)}`],
  ['windbreak', '바람막이', 'ab', 'swirl', '#b9b4c8', L => `바람의 영향 -${pc(.22 * L)}, 추락·함정 피해 -${pc(.1 * L)}`],
  ['quick', '속사', 'ab', 'hour', '#8ee06a', L => `다음 샷까지의 재사용 시간 -${pc(.09 * L)}`],
  ['berserk', '광전사의 가면', 'relic', 'skull', '#e0564e', '체력이 절반 이하면 공격력 2배'],
  ['pierce', '관통탄', 'relic', 'up', '#ff5a5a', '빠른 공이 몬스터를 뚫고 지나간다'],
  ['haste', '가속 룬', 'relic', 'up', '#6fe8ff', '몬스터를 쓰러뜨리면 공이 다시 빨라진다'],
  ['warp', '시간 왜곡 모래시계', 'relic', 'hour', '#c08aff', '조준하는 동안 몬스터와 화염구가 느려진다'],
  ['ward', '수호 부적', 'relic', 'shield', '#f0c552', '층마다 첫 피해를 막아준다'],
  ['phoenix', '불사조 깃털', 'relic', 'wing', '#ff8a3a', '체력이 0이 되면 한 번 체력 50으로 부활'],
  ['thick', '두꺼운 가죽', 'relic', 'shield', '#b08850', '용암·구덩이·가시 피해 절반'],
  ['feather', '깃털 부적', 'relic', 'wing', '#b9b4c8', '층마다 첫 번째 추락은 피해가 없다'],
  ['healorb', '생명의 샘', 'relic', 'orb', '#8ee06a', '몬스터가 가끔 회복 구슬을 떨어뜨린다'],
  ['hunter', '보물 사냥꾼의 열쇠', 'relic', 'gem', '#f0c552', '보물상자를 열면 체력 +15'],
  ['miser', '구두쇠의 주화', 'relic', 'coin', '#e2b23c', '파보다 적게 치면 체력 +10'],
  ['grit', '끈기의 띠', 'relic', 'fist', '#8ee06a', '파를 넘겨도 피로 피해가 절반'],
  ['lucky', '행운의 동전', 'relic', 'coin', '#8ee06a', '선택지가 4개로 늘어난다'],
  ['magnet', '자석 홀컵', 'relic', 'magnet', '#c8413b', '홀컵 근처를 지나는 공이 빨려 들어간다'],
  ['maw', '넓은 아가리', 'relic', 'hole', '#cfc7a8', '홀컵이 커지고, 빠른 공도 삼킨다'],
  ['eye', '예언자의 눈', 'relic', 'eye', '#4aa3d8', '예측선이 훨씬 길어진다 (튕김·구르기 포함)'],
  ['vane', '풍향계', 'relic', 'vane', '#9fd8ff', '뜬 공이 받는 바람의 영향 -40%'],
  ['boots', '사막 장화', 'relic', 'boot', '#d9822b', '모래 위에서도 공이 느려지지 않는다'],
  ['grip', '빙판 징', 'relic', 'boot', '#9fd8ff', '얼음 위에서도 평소처럼 멈춘다'],
  ['heavy', '무거운 공', 'relic', 'orb', '#8d87a3', '경사의 영향을 받지 않는다'],
  ['rubber', '고무 심장', 'relic', 'heart', '#ff8ac0', '벽에 튕겨도 속도가 줄지 않는다'],
  ['backspin', '백스핀 홈', 'relic', 'swirl', '#6fe0d8', '아이언 샷이 착지한 자리에 바로 멈춘다'],
  ['float', '깃털 공', 'relic', 'wing', '#f4f1e8', '뜬 공의 체공 시간 +25%'],
  ['inferno', '불바다', 'fuse', 'flame', '#ff5a5a', '화염 궤적 + 유성 낙하 — 뜬 공이 떨어진 자리에 4초 동안 불바다가 깔린다'],
  ['storm', '뇌우', 'fuse', 'bolt', '#fff08a', '벼락 + 번개 사슬 — 벼락이 세 마리에게 한꺼번에 떨어진다'],
  ['swarm', '별무리', 'fuse', 'orb', '#c08aff', '수호 구슬 + 마력 화살 — 구슬이 2배 빨리 돌고, 닿을 때마다 화살을 쏜다'],
  ['nova', '대폭발', 'fuse', 'burst', '#ff8a3a', '충격파 + 연쇄 폭발 — 충격파 범위 2배, 몬스터 폭발의 범위와 피해가 커진다'],
  ['execute', '처형', 'fuse', 'skull', '#ff5a5a', '급소 가격 + 날 선 징 — 체력 30% 이하로 떨어질 몬스터는 일격에 쓰러진다 (보스 제외)'],
  ['blood', '피의 갑옷', 'fuse', 'heart', '#e0566e', '강철 심장 + 흡혈 송곳니 — 모든 체력 회복량 2배'],
  ['tempest', '칼날 폭풍', 'fuse', 'axe', '#9fd8ff', '도끼 투척 + 회전 칼날 — 도끼가 한 번에 세 자루씩 날아가고, 칼날이 두 방향으로 나간다'],
  ['glacier', '빙하 지대', 'fuse', 'frost', '#9fe8ff', '함정 지뢰 + 서리 고리 — 지뢰가 터지면 주변을 1.5초 얼리고, 서리 고리의 범위가 1.5배가 된다'],
  ['autoamp', '마력 증폭기', 'relic', 'gem', '#c08aff', '저절로 발동하는 공격 능력의 피해 +30%'],
  ['bigshot', '묵직한 헤드', 'relic', 'driver', '#f0c552', '드라이버 강타의 피해 +35%, 기절 시간 +0.5초'],
  ['goldhand', '황금 손', 'relic', 'coin', '#ffd24a', '골드 획득 +30%'],
  ['firstaid', '응급 상자', 'relic', 'heart', '#8ee06a', '층마다 한 번, 체력이 30% 아래로 떨어지면 체력 +30'],
  ['metro', '메트로놈', 'relic', 'hour', '#f0c552', '다음 샷까지의 재사용 시간 -20%'],
  ['giant', '거인의 힘', 'relic', 'fist', '#b08850', '나무 상자를 부숴도 속도를 잃지 않고 경험치를 얻는다'],
].map(([id, name, kind, gl, col, d]) => { const f = typeof d === 'function' ? d : () => d; return { id, name, kind, max: kind === 'ab' ? ABL : 1, d: f, desc: f(1), icon: iconURL(GLY[gl], col, '#2a2236') }; });
const DEV = { on: false, floor: 0, room: -1, god: false, noMon: false, bright: false, secrets: false, char: 0, allBalls: false };
$('gold-i').src = iconURL(GLY.coin, '#ffd24a', '#b8862a');
const FLAG = iconURL(['..X.....', '..XRRR..', '..XRRRR.', '..XRR...', '..X.....', '..X.....', '.xxxx...', 'xxxxxx..'], '#d8d4e6', '#5fbf4a');
const ballIcon = col => iconURL(GLY.orb, col, '#3b3550');
const BALLS = [
  { id: 'brake', short: '멈춤', name: '멈춤 공', desc: '굴러가는 중에 화면을 누르면 그 자리에 멈춘다', icon: ballIcon('#f0c552'), color: '#f0c552' },
  { id: 'ghost', short: '유령', name: '유령 공', desc: '이번 샷은 구덩이·모래·경사·몬스터를 무시한다', icon: ballIcon('#6fe0d8'), color: '#6fe0d8' },
  { id: 'bomb', short: '폭탄', name: '폭탄 공', desc: '처음 부딪힌 벽을 부수고 지나간다 (방 사이 벽도 가능)', icon: ballIcon('#e0564e'), color: '#e0564e' },
];
// dmg 굴러서 맞힐 때의 피해 배율, kb 넉백 배율, cd 다음 샷까지의 재사용 시간(초)
const CLUBS = [
  { id: 'driver', name: '드라이버', fn: '강타', desc: '강타 — 피해 150%. 맞은 몬스터를 크게 날리고 0.9초 기절시킨다. 낮고 길게 날아 길게 구르고 바람을 많이 탄다. 재사용 2.0초', max: 640, loft: .5, keep: .82, wind: 1.4, stomp: 2, dmg: 1.5, kb: 2, cd: 2, icon: iconURL(GLY.driver, '#d8d4e6', '#f0c552') },
  { id: 'iron', name: '아이언', fn: '내려찍기', desc: '내려찍기 — 높이 떠서 뚝 떨어진다. 바로 위에 떨어지면 3배 피해, 착지 충격파로 주변에도 50% 피해. 굴러서 맞히면 100%. 재사용 1.5초', max: 400, loft: 1, keep: .3, wind: .7, stomp: 3, dmg: 1, kb: 1, cd: 1.5, icon: iconURL(GLY.iron, '#d8d4e6', '#9fd8ff') },
  { id: 'putter', name: '퍼터', fn: '연타', desc: '연타 — 피해 70%지만 재사용이 0.9초로 가장 짧고, 같은 몬스터를 이어 칠 때마다 +25% (최대 2배). 굴리기라 가장 정확하다', max: 680, loft: 0, keep: .62, wind: 0, stomp: 0, dmg: .7, kb: .6, cd: .9, icon: iconURL(GLY.putter, '#d8d4e6', '#b9b4c8') },
];
// ───────── 공(캐릭터) · 갈림길 · 상점 · 조합 · 엘리트 · 저주 상자 ─────────
const gicon = (g, col) => iconURL(GLY[g], col, '#2a2236');
// 시작할 때 고르는 공. dmg 피해, kb 넉백, pow 최대 세기, cd 재사용 시간, wind 바람 영향 (모두 배율)
const CHARS = [
  { id: 'std', name: '표준 공', d: '치우침 없는 기본 공', sp: '균형 — 특별한 장단점이 없다', col: '#e4e0f0' },
  { id: 'iron', name: '철구', d: '묵직해서 세게 때리지만 멀리 못 간다', sp: '중량 — 경사의 영향을 받지 않는다', col: '#8d87a3', dmg: 1.25, kb: 1.8, pow: .85, cd: 1.15, def: 2, heavy: true, need: ['kills', 50, '몬스터를 누적 50마리 쓰러뜨린다'] },
  { id: 'glass', name: '유리 공', d: '한 방은 강하지만 쉽게 깨진다', sp: '날카로움 — 피해 2배, 대신 최대 체력이 절반', col: '#9fe8ff', dmg: 2, hp: 50, need: ['low', 1, '체력 30 이하인 채로 층을 돌파한다'] },
  { id: 'feather', name: '깃털 공', d: '가볍고 빠르게 다시 칠 수 있다', sp: '가벼움 — 체공 시간 +20%, 바람을 더 많이 탄다', col: '#fff3b0', cd: .7, dmg: .8, wind: 1.5, float: true, need: ['chips', 5, '칩샷을 누적 5번 넣는다'] },
  { id: 'vamp', name: '흡혈 공', d: '쓰러뜨려야 회복한다', sp: '흡혈 — 몬스터를 쓰러뜨리면 체력 +3, 층을 깰 때의 회복이 없다', col: '#e0566e', leech: 3, noHeal: true, need: ['boss', 1, '보스를 처음으로 쓰러뜨린다'] },
  { id: 'fire', name: '화염 공', d: '맞은 몬스터가 불탄다', sp: '발화 — 직접 맞힌 몬스터가 3초 동안 불타며 0.5초마다 공격력의 15% 피해', col: '#ff8a3a', burn: true },
  { id: 'gold', name: '황금 공', d: '골드를 더 많이 모은다', sp: '황금 — 골드 획득 +50%, 대신 피해 -10%', col: '#ffd24a', dmg: .9, gold: 1.5 },
  { id: 'rubber', name: '탱탱 공', d: '벽에 튕길수록 세진다', sp: '탄성 — 벽에 튕겨도 속도를 잃지 않고, 튕길 때마다 피해 +20% (최대 3번)', col: '#ff8ac0', rubber: true },
];
const CHR = () => CHARS.find(c => c.id === G.char) || CHARS[0];
// 능력 조합: 두 능력이 모두 최고 레벨(ABL)이 되면 저절로 완성된다
const FUSE = [['trail', 'meteor', 'inferno'], ['bolt', 'arc', 'storm'], ['orbit', 'missile', 'swarm'], ['pulse', 'boom', 'nova'], ['crit', 'sword', 'execute'], ['heart', 'vamp', 'blood'], ['axe', 'blade', 'tempest'], ['mine', 'frost', 'glacier']];
// 갈림길: 다음 층의 성격을 고른다
const ROUTES = [
  { id: 'hunt', name: '사냥터', d: '방마다 몬스터 +2<br>엘리트 1마리', icon: ['skull', '#e0564e'], mon: 2, elite: 1 },
  { id: 'trap', name: '함정 회랑', d: '가시 함정이 깔려 있다<br>들어서면 체력 +30', icon: ['heart', '#8ee06a'], spike: 3, heal: 30, elite: 0 },
  { id: 'vault', name: '보물 창고', d: '보물상자 +2, 저주 상자 하나<br>몬스터 체력 +50%', icon: ['gem', '#f0c552'], chest: 2, cursed: 1, hp: 1.5 },
  { id: 'elite', name: '엘리트 소굴', d: '엘리트 3마리<br>하나가 열쇠와 유물을 갖고 있다', icon: ['sword', '#f0c552'], elite: 3 },
  { id: 'calm', name: '고요한 길', d: '방마다 몬스터 -1, 바람 없음<br>엘리트도 없다', icon: ['leaf', '#9fd8ff'], mon: -1, wind: 0, elite: 0 },
  { id: 'frozen', name: '빙결 동굴', d: '바닥 전체가 얼음이다<br>이 층의 경험치와 골드 1.5배', icon: ['boot', '#9fd8ff'], ice: true, xp: 1.5 },
  { id: 'abyss', name: '칠흑의 층', d: '스위치를 켜기 전에는 거의 아무것도 보이지 않는다<br>이 층의 경험치와 골드 1.5배', icon: ['eye', '#8d87a3'], dark: true, xp: 1.5 },
  { id: 'gale', name: '돌풍 지대', d: '바람 8, 방향이 쉬지 않고 돈다<br>이 층의 경험치와 골드 1.5배', icon: ['vane', '#9fd8ff'], wind: 8, gale: true, xp: 1.5 },
  { id: 'storm', name: '폭풍 지대', d: '바람 9<br>이 층의 경험치와 골드 2배', icon: ['swirl', '#9fd8ff'], wind: 9, xp: 2 },
];
const ROUTE = id => ROUTES.find(r => r.id === id) || {};
function makeElite(m) { m.elite = true; m.hp = m.max = Math.round(m.max * 2.5); m.dmg = Math.round(m.dmg * 1.5); m.xp *= 3; m.r += 3; return m; }
const SHOP = [
  { id: 'potion', name: '회복 물약', d: '체력 +40', cost: 30, icon: ['drop', '#e0564e'], buy() { G.hp = Math.min(G.maxHp, G.hp + 40); } },
  { id: 'vital', name: '생명의 열매', d: '최대 체력 +15, 체력 +15', cost: 55, icon: ['heart', '#8ee06a'], buy() { G.maxHp += 15; G.hp += 15; } },
  { id: 'whet', name: '숫돌', d: '공격력 +3', cost: 60, icon: ['sword', '#d8d4e6'], buy() { G.atk += 3; } },
  { id: 'dice', name: '주사위 주머니', d: '다시 뽑기 +2', cost: 25, icon: ['coin', '#8ee06a'], buy() { G.rerolls += 2; } },
  { id: 'book', name: '지식의 서', d: '즉시 레벨업 — 능력을 하나 고른다', cost: 80, icon: ['up', '#6fe8ff'], buy() { G.lv++; G.pending++; } },
  { id: 'relic', name: '수상한 유물', d: '무작위 유물 하나', cost: 120, icon: ['gem', '#f0c552'], ok: () => abPool('relic').length > 0, buy() { const a = pick(abPool('relic')); grantAbility(a); got(a); } },
  { id: 'ball', name: '특수 공', d: '무작위 특수 공 하나 (빈칸이 있어야 한다)', cost: 30, icon: ['orb', '#f0c552'], ok: () => G.balls.length < 3, buy() { G.balls.push(pick(BALLS).id); } },
];
function addGold(n, x, y) { n = Math.round(n * (has('goldhand') ? 1.3 : 1) * (LV.xpMul || 1) * (CHR().gold ? (G.syn && G.hero === 'hanna' ? 2 : CHR().gold) : 1)); G.gold += n; if (x !== undefined) floatText(x, y - 14, '+' + n + ' G', '#ffd24a'); renderStats(); }
function showShop() {                            // 층 사이 상점
  if (!G.shop) G.shop = shuffle(SHOP).slice(0, 4).map(it => ({ it, sold: false }));
  G.inShop = true;
  showOverlay(`<div class="rays"></div><h2 class="rl">상점</h2><p class="big">${G.gold} G</p><div class="cards">` +
    G.shop.map((s, i) => { const it = s.it, can = !s.sold && G.gold >= price(it) && (!it.ok || it.ok());
      return `<div class="cardwrap"><button class="card relic shop${s.sold ? ' sold' : ''}" data-act="buy:${i}"${can ? '' : ' disabled'}><img src="${gicon(it.icon[0], it.icon[1])}" alt=""><span class="name">${it.name}</span><span class="desc">${it.d}</span><span class="price">${s.sold ? '품절' : price(it) + ' G'}</span></button></div>`; }).join('') +
    `</div><div class="row"><button class="btn" data-act="shopout">${G.map ? '지도로' : '다음 보스로'}</button><button class="btn2 mini" data-act="inv:shop">가방 보기</button></div>`);
  $('overlay').classList.add('reward', 'r-relic', 'shopv');
}
function nextFloor(route) {
  const ni = G.hole + 1;
  if (route) { G.levels[ni] = buildLevel(ni, DEV.on && DEV.room >= 0 ? DEV.room : null, { route }); if (DEV.on && DEV.noMon) G.levels[ni].mons = []; }
  G.hole = ni; G.shop = null; G.inShop = false; loadHole();
  const r = ROUTE(route); if (r.heal) heal(r.heal);
}
function openCursed(c) {                         // 저주 상자: 유물과 골드를 주지만 저주가 하나 따라온다
  c.open = true; c.t = 0; const pool = abPool('relic'); let gotS = '골드 +40';
  if (pool.length) { const a = pick(pool); grantAbility(a); got(a); gotS = '유물 — ' + a.name; }
  const curses = [
    ['최대 체력 -15', () => { G.maxHp = Math.max(30, G.maxHp - 15); G.hp = Math.min(G.hp, G.maxHp); }],
    ['체력 -20', () => { G.hp = Math.max(1, G.hp - 20); }],
    ['이 층의 바람이 9가 된다', () => { LV.wind.str = 9; }],
    ['엘리트 몬스터가 깨어났다', () => { const y = monBlocked(c.x, c.y + 40, false) ? c.y - 40 : c.y + 40, m = makeElite(mkMon(pick(['bat', 'knight', 'big']), c.x, monBlocked(c.x, y, false) ? c.y : y, LV.idx)); m.inv = .5; m.late = true; LV.mons.push(m); }],
    ['다시 뽑기 -2', () => { G.rerolls = Math.max(0, G.rerolls - 2); }],
  ], cu = pick(curses);
  cu[1](); addGold(40, c.x, c.y); toast('저주 상자 — ' + gotS, '저주: ' + cu[0], 3600);
  burst(c.x, c.y - 6, ['#c08aff', '#7a3ac0', '#ffffff', '#ffd24a'], 60, 240, { up: 130, g: 380, life: 1, size: 4 });
  chord([196, 233, 277, 370], .09, .3); noise(.5, .1, 300, 80); G.shake = .3; G.flash = .3; renderHUD();
}
