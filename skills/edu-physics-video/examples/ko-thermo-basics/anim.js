/* 열역학 기초 (개념 강의, 한국어). 문제 그림이 없는 강의의 본보기다.
 * 모든 시각은 대본에서 온다: S.on(k, '낱말') = k번째 문장에서 그 낱말을 말하는 순간.
 * 수치는 단원자 이상 기체의 실제 해다 (storyboard.md 참고). 분자 속력은 √T 에 비례한다.
 */
const PROBLEM = null;
const TAGS = {
  temp: ['01', '온도와 내부 에너지'],
  first: ['02', '열역학 제1법칙'],
  work: ['03', '기체가 한 일'],
  adia: ['04', '단열 압축'],
  second: ['05', '열역학 제2법칙'],
  engine: ['06', '열기관과 열효율'],
};

// ---------------------------------------------------------------- 물리
const QC = C.yellow, UC = C.red, WC = C.green;           // 열, 내부 에너지, 일
const U_ = T => T;                                        // 이 기체는 U = (3/2)nRT = 1 J/K × T (300 K 에서 300 J)
const isoT = V => 300 * V / 2;                            // 등압: 2 L 300 K -> 4 L 600 K
const adiaT = V => 300 * Math.pow(4 / V, 2 / 3);          // 단열: 4 L 300 K -> 2 L 476 K

// ---------------------------------------------------------------- 펌프와 바퀴 (처음과 끝)
const PUMP_T = 2.4, pumpH = t => 205 + 85 * Math.cos(TAU * t / PUMP_T);
const pumpTemp = t => 300 * Math.pow(290 / pumpH(t), 2 / 3);
function pump(cx, yB, lt, o = {}) {
  const k = o.k || 1, h = pumpH(lt), T = pumpTemp(lt);
  ctx.save(); ctx.translate(cx, yB); ctx.scale(k, k);
  if (o.wheel) {
    const wx = -330, wy = -95;
    circ(wx, wy, 128, { c: C.ink, w: 11, rough: 0.5 }); circ(wx, wy, 104, { c: C.gray, w: 3, rough: 0.5 });
    for (let i = 0; i < 10; i++) tech([[wx, wy], vadd([wx, wy], polar(102, i * TAU / 10 + 0.2))], { c: C.gray, w: 1.8 });
    dot(wx, wy, C.ink, 9);
    draw(quadPts(-70, -12, -150, 40, wx + 92, wy + 92), { c: C.blue, w: 7, rough: 0.4 });
  }
  cylinder(0, 0, 120, h, { H: 330, rod: 120 });
  gas(-60, 0, 120, h, gasPhase(lt, pumpTemp, pumpH), T, { n: 16, r: 6, v: 90, seed: 3 });
  tech([[-95, 12], [95, 12]], { c: C.ink, w: 9 });
  if (o.heat) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
    const pts = []; for (let j = 0; j <= 14; j++) pts.push([s * (88 + i * 26) + 7 * Math.sin(j * 0.9 + NOW * 5 + i), -30 - i * 34 - j * 7]);
    tech(pts, { c: C.red, w: 4, a: o.heat * (0.45 + 0.4 * Math.sin(NOW * 3 + i)) });
  }
  ctx.restore();
}
function card(x, y, w, h, col, p, seed = 0) {
  if (p <= 0) return;
  const q = [[x - w / 2, y - h / 2], [x + w / 2, y - h / 2 + 2], [x + w / 2 + 1, y + h / 2], [x - w / 2, y + h / 2 + 1], [x - w / 2, y - h / 2]];
  fillPts(q, THEME.card, clamp(p)); draw(q, { c: col, w: 4, seed, p });
}

const SC = {};

SC.intro = (lt, S) => {
  const { P, on, at } = S;
  txt('열역학 기초', 960, 165, { size: 92, p: P(0.3, 0.9) });
  txt('열은 어떻게 일이 될까?', 960, 255, { size: 42, c: C.blue, p: P(0.9, 0.9) });
  grp(P(0.2, 0.8), () => pump(lerp(1090, 640, eio(P(at(1) - 0.3, 0.9))), 800, lt, { wheel: true, heat: P(on(0, '뜨거워'), 0.8) }));
  const q = P(on(1, '왜'), 0.5), out = P(at(2), 0.4);
  grp(1 - out, () => bubble(1260, 500, '불도 없는데, 왜?', q, { size: 60, c: C.yellow }));
  [['제1법칙', '에너지는 보존된다', QC, '두 가지'], ['제2법칙', '변화에는 방향이 있다', C.blue, '법칙으로']].forEach(([a, b, col, w], i) => {
    const e = eio(P(on(2, w), 0.7)), x = lerp(2100, 1320, e), y = 450 + i * 210;
    if (e <= 0) return;
    card(x, y, 640, 170, col, 1, i);
    txt(a, x - 280, y - 30, { size: 46, c: col, al: 'left' }); txt(b, x - 280, y + 36, { size: 42, al: 'left' });
  });
};

// 온도 = 분자 운동. 부피가 일정한 상자를 300 -> 450 -> 600 K 로 데운다
SC.temp = (lt, S) => {
  const { P, on, at, cue, dur } = S;
  const a0 = on(1, '가열'), a1 = cue(1) + dur(1), b0 = on(4, '두 배가'), b1 = on(4, '두 배가 됩니다') + 0.6;
  const Tf = t => 300 + 150 * clamp((t - a0) / (a1 - a0)) + 150 * clamp((t - b0) / (b1 - b0)), T = Tf(lt);
  const X = 90, Y = 740, BW = 430, BH = 430, z = eio(P(0.3, 1.5));
  const heating = P(a0, 0.3) * (1 - P(a1, 0.5)) + P(b0, 0.3) * (1 - P(b1, 0.5));
  let pos = [];
  scaleAt(X + BW / 2, Y - BH / 2, lerp(0.12, 1, z), () => {
    fillPts([[X, Y - BH], [X + BW, Y - BH], [X + BW, Y], [X, Y]], THEME.cardSolid, 0.7);
    pos = gas(X, Y, BW, BH, gasPhase(lt, Tf, () => BH), T, { n: 40, r: 8, vecs: P(on(2, '운동'), 0.7) * (1 - P(at(3), 0.4)) });
    tech([[X, Y - BH], [X + BW, Y - BH], [X + BW, Y], [X, Y], [X, Y - BH]], { c: C.ink, w: 6 });
  });
  flame(X + BW / 2, 842, heating);
  grp(P(a0 - 0.5, 0.5), () => thermo(630, 715, 400, T, 0, 700, { ticks: [300, 600] }));
  // U 막대: 분자마다 가진 운동 에너지를 모두 모은다
  const u0 = on(3, '모두'), u1 = on(3, '내부'), e = eio(P(u0, u1 - u0 + 0.3)), ux = 810, uy = 742, full = 360 / 600;
  grp(P(at(3), 0.5), () => {
    const hh = U_(T) * full * e;
    fillPts([[ux - 38, uy], [ux + 38, uy], [ux + 38, uy - hh], [ux - 38, uy - hh]], UC, 0.75);
    tech([[ux - 60, uy], [ux + 60, uy]], { w: 4 });
    [300, 600].forEach(v => tech([[ux - 52, uy - v * full], [ux + 52, uy - v * full]], { c: C.gray, w: 2, dash: [7, 7] }));
    txt('U', ux, uy + 34, { size: 38, c: UC });
    if (e > 0.5) txt(`${Math.round(U_(T))} J`, ux, uy - hh - 30, { size: 34, c: UC });
  });
  if (lt > u0 && e < 1) pos.forEach((q, i) => { const s = clamp((e - (i % 8) * 0.06) / 0.55); if (s > 0 && s < 1) { const r = mix2(q, [ux, uy - 90], eio(s)); dot(r[0], r[1] - 90 * Math.sin(PI * s), UC, 6); } });
  board(1);
  bm(0, '온도가 높다 = 분자가 빠르다', on(1, '빨라'), lt);
  bm(2, '절대 온도 T ∝ 평균 운동 에너지', on(2, '평균'), lt, { c: C.yellow, size: 42 });
  bm(3, 'T(K) = 섭씨 온도 + 273', on(2, '비례'), lt, { c: C.gray, size: 32 });
  bm(5, '내부 에너지 U', on(3, '내부'), lt, { c: UC, size: 42 });
  bm(6, '= 분자 운동 에너지의 합 (이상 기체)', on(3, '내부') + 0.5, lt, { size: 36 });
  bbox(8.3, 'T가 2배 ⇒ U도 2배', on(4, '내부'), lt, { size: 46 });
};

// 제1법칙: 100 J 조각 다섯 개가 들어가 3 + 2 로 나뉜다
SC.first = (lt, S) => {
  const { P, on, at, cue, dur } = S;
  const CX = 270, YB = 730, W0 = 300, PX = 100;
  const r0 = on(1, '분자가'), r1 = cue(1) + dur(1);
  const Vf = t => 2 + 2 * clamp((t - r0) / (r1 - r0)), V = Vf(lt), T = isoT(V), h = V * PX;
  const c = cylinder(CX, YB, W0, h, { H: 490, load: 62 });
  flame(CX, 842, P(on(0, '열'), 0.4) * (1 - P(r1, 0.5)));
  gas(CX - W0 / 2, YB, W0, h, gasPhase(lt, t => isoT(Vf(t)), t => Vf(t) * PX), T, { n: 34 });
  thermo(560, 715, 400, T, 0, 700, { ticks: [300, 600] });
  // 처음 높이
  if (V > 2.05) { tech([[CX - 150, YB - 200], [CX + 190, YB - 200]], { c: C.gray, w: 2.5, dash: [9, 8] }); }
  const lift = P(on(2, '이백'), 0.8);
  board(1);   // 조각이 칠판 위로 날아오므로 칠판을 먼저 그린다
  // 에너지 조각
  const rowL = 470;
  const dst = i => i < 3 ? [1447 + i * 68, rowL] : [1697 + (i - 3) * 68, rowL];
  for (let i = 0; i < 5; i++) {
    const born = P(on(0, '오백') + i * 0.13, 0.4), start = [700 + (i % 2) * 90, 420 + i * 74];
    const t0 = r0 - 0.3 + i * (r1 - r0) / 5.6, e1 = eio(P(t0, 0.9));
    const inGas = [CX - 90 + (i % 3) * 90, YB - 62 - (i > 2 ? 78 : 0) + 7 * Math.sin(NOW * 2 + i)];
    let q = mix2(start, inGas, e1); q = [q[0], q[1] + 120 * Math.sin(PI * e1)];
    if (i > 2) q = mix2(q, [CX - 40 + (i - 3) * 80, c.top - 40], eio(lift));
    const col = i < 3 ? (lt > on(2, '내부') ? UC : QC) : (lift > 0.6 ? WC : QC);
    const gl = i < 3 ? bump(lt, on(2, '삼백'), 1.3) : bump(lt, on(2, '피스톤'), 1.3);
    if (gl > 0) grp(0.5 * gl, () => dot(q[0], q[1], col, 46));
    etoken(q[0], q[1], col, born);
    // 칠판의 조각 등식: 왼쪽은 받은 열, 오른쪽은 나뉜 뒤
    etoken(1005 + i * 68, rowL, QC, P(on(3, '받은') + i * 0.08, 0.4));
    const f = eio(P(on(3, '내부') + i * 0.16, 0.8));
    if (f > 0) { const d = dst(i), m = quadPts(q[0], q[1], (q[0] + d[0]) / 2, Math.min(q[1], d[1]) - 150, d[0], d[1], 24), k = along(m, f); etoken(k.x, k.y, i < 3 ? UC : WC, 1); }
  }
  bm(0, '받은 열  Q = 500 J', on(0, '오백'), lt, { c: QC, size: 42 });
  bm(1.2, '내부 에너지 변화  ΔU = 300 J', on(2, '삼백'), lt, { c: UC, size: 42 });
  bm(2.4, '기체가 한 일  W = 200 J', on(2, '이백'), lt, { c: WC, size: 42 });
  txt('=', 1362, rowL, { size: 54, pop: P(on(3, '내부'), 0.4) }); txt('+', 1640, rowL, { size: 54, pop: P(on(3, '일로'), 0.4) });
  const e = P(on(4, '큐는'), 0.6);
  if (e > 0) {
    card(1400, 620, 620, 130, C.yellow, e, 4);
    const ws = [['Q', QC, 'Q', '큐는'], [' = ', C.ink, '=', '큐는'], ['ΔU', UC, 'U', '델타'], [' + ', C.ink, '+', '더하기'], ['W', WC, 'W', '더블유']];
    let x = 1400 - ws.reduce((s, w) => s + mwidth(w[0], 84), 0) / 2;
    ws.forEach(([s, col, , w]) => { const ww = mwidth(s, 84); mtx(s, x + ww / 2, 622, { size: 84, c: col, pop: P(on(4, w), 0.4) }); x += ww; });
  }
  stamp(1400, 785, '열까지 넓힌 에너지 보존 법칙', P(on(5, '에너지'), 0.5), C.blue, 42, -0.03);
};

// 일 = PΔV: 피스톤의 움직임과 그래프가 같은 시간에 자란다
SC.work = (lt, S) => {
  const { P, on, at, cue, dur } = S;
  const CX = 225, YB = 730, W0 = 230, PX = 90;
  const r0 = on(1, '움직인'), r1 = on(1, '일은') + 0.4;
  const Vf = t => 2 + 2 * clamp((t - r0) / (r1 - r0)), V = Vf(lt), T = isoT(V), h = V * PX, y = YB - h;
  cylinder(CX, YB, W0, h, { H: 430, load: 54 });
  flame(CX, 842, P(r0 - 0.3, 0.3) * (1 - P(r1, 0.5)), 0.95);
  gas(CX - W0 / 2, YB, W0, h, gasPhase(lt, t => isoT(Vf(t)), t => Vf(t) * PX), T, { n: 28 });
  // 압력이 피스톤 바닥 넓이 A 를 민다
  glow([[CX - 108, y + 4], [CX + 108, y + 4]], C.blue, bump(lt, on(0, '넓이'), 1.6) + 0.5 * P(on(0, '넓이'), 0.4), 16);
  vec([CX, y + 112], [0, -100], { c: WC, w: 8, p: P(on(0, '미는'), 0.8) });
  txt('F', CX + 32, y + 92, { size: 42, c: WC, pop: P(on(0, '힘은'), 0.4) });
  txt('A', CX + 88, y + 32, { size: 34, c: C.blue, pop: P(on(0, '넓이'), 0.4) });
  if (lt > r0) {
    tech([[CX - 116, YB - 180], [CX + 168, YB - 180]], { c: C.gray, w: 2.5, dash: [9, 8] });
    if (V > 2.2) dimLine(CX + 150, YB - 180, CX + 150, y, 'Δh', 1, { c: C.yellow, off: 36 });
  }
  const G = graph({ ox: 545, oy: 730, w: 270, h: 330, xr: [0, 5], yr: [0, 1.5], xl: 'V (L)', yl: 'P (×10^5 Pa)', xt: [2, 4], yt: [1] });
  G.draw(P(at(1), 0.7));
  const f = () => 1, a = P(on(3, '선'), 1.5);
  if (a > 0) G.area(f, 2, 2 + 2 * a, WC, 0.45);
  if (lt > r0) { G.curve(f, 2, V, { c: C.yellow, w: 6 }); G.cursor(V, f, C.yellow); }
  if (V >= 4) { const q = G.S([2, 1]); tech([q, [q[0], 730]], { c: C.yellow, dash: [6, 6], w: 2, a: 0.7 }); }
  const dv = P(on(2, '부피가'), 0.9), p0 = G.S([2, 0]), p1 = G.S([4, 0]);
  dimLine(p0[0], 790, p1[0], 790, 'ΔV = 2 L', dv, { c: C.yellow, off: 32 });
  if (a >= 1) { const q = G.S([3, 0.5]); txt('200 J', q[0], q[1], { size: 36, pop: P(on(3, '선') + 1.5, 0.4) }); }
  board(1);
  bm(0, 'F = P × A', on(0, '압력'), lt, { c: WC, size: 44 });
  bm(1.2, 'W = F × Δh = P × A × Δh', on(1, '거리를'), lt, { size: 42 });
  bbox(2.7, 'W = PΔV', on(1, '압력'), lt, { size: 52, c: WC });
  bm(4.5, 'W = (1.0 × 10^5 Pa) × (2.0 × 10^{-3} m^3)', on(2, '십만'), lt, { size: 38 });
  bm(5.6, '= 200 J', on(2, '이백'), lt, { c: WC, size: 48, x: BX0 + 80 });
  bm(7.6, 'P-V 그래프 아래의 넓이 = 기체가 한 일', on(3, '넓이'), lt, { c: C.yellow, size: 40 });
};

// 단열 압축: 온도는 단열 과정의 식을 그대로 따른다
SC.adia = (lt, S) => {
  const { P, on, at, cue, dur } = S;
  const CX = 270, YB = 740, W0 = 290, PX = 100;
  const a0 = on(0, '눌러'), a1 = cue(0) + dur(0), b0 = on(2, '받은'), b1 = on(2, '온도가') + 0.7;
  const Vf = t => 4 - 0.6 * clamp((t - a0) / (a1 - a0)) - 1.4 * clamp((t - b0) / (b1 - b0)), V = Vf(lt), T = adiaT(V), h = V * PX;
  const ins = eio(P(on(0, '막고') - 0.3, 0.8));
  const c = cylinder(CX, YB, W0, h, { H: 450, insul: ins, rod: 70 });
  gas(CX - W0 / 2, YB, W0, h, gasPhase(lt, t => adiaT(Vf(t)), t => Vf(t) * PX), T, { n: 34, seed: 2 });
  // 들어오려는 열이 벽에서 튕겨 나간다
  const hq = P(on(0, '열이'), 0.9), bk = eio(P(on(0, '막고'), 0.8)), ha = 1 - P(on(0, '압축'), 0.6);
  for (const d of [0, 1]) { const x = lerp(700, 480, eio(hq)) + 130 * bk, yy = 520 + d * 90; if (ha > 0) vec([x + 90, yy], [bk > 0.4 ? 86 : -86, 0], { c: QC, w: 7, a: ha * clamp(hq * 3), p: 1 }); }
  if (ha > 0) txt('열 Q', lerp(700, 480, eio(hq)) + 130 * bk + 90, 470, { size: 36, c: QC, a: ha * clamp(hq * 3) });
  // 밖에서 누르는 힘
  const push = P(a0 - 0.2, 0.4);
  vec([CX, c.top - 118], [0, 104], { c: WC, w: 9, p: push });
  if (push > 0) lt > b0 ? txt('밖에서 한 일', CX, c.top - 146, { size: 34, c: WC }) : txt('누르는 힘', CX + 42, c.top - 72, { size: 34, c: WC, al: 'left', a: push });
  grp(P(on(0, '압축'), 0.5), () => thermo(545, 725, 400, T, 0, 700, { ticks: [300, 600] }));
  const pp = P(on(3, '펌프가'), 0.6);
  if (pp > 0) grp(pp, () => { pump(755, 760, lt, { k: 0.72, heat: 1 }); });
  board(1);
  bm(0, '단열 과정: Q = 0', on(0, '막고'), lt, { c: QC, size: 42 });
  bm(1.3, 'Q = ΔU + W  ⇒  0 = ΔU + W', on(1, '큐가'), lt, { size: 40 });
  bbox(2.7, 'ΔU = −W', on(1, '델타'), lt, { size: 50, c: UC });
  bm(4.4, '압축: 기체가 일을 받는다 ⇒ W < 0', on(2, '받은'), lt, { c: WC, size: 40 });
  bm(5.5, '따라서 ΔU > 0, 온도가 오른다', on(2, '온도가'), lt, { c: UC, size: 40 });
  bm(7, '예) 단원자 이상 기체를 4 L → 2 L로 압축', on(2, '온도가') + 0.5, lt, { c: C.gray, size: 33 });
  bm(7.9, '300 K → 약 476 K', on(2, '온도가') + 1.0, lt, { c: C.yellow, size: 42 });
  bm(9.5, '펌프가 뜨거운 주된 까닭 = 단열 압축', on(3, '단열'), lt, { c: C.yellow, size: 40 });
};

// 제2법칙: 같은 양의 두 기체, 600 K 와 300 K 가 450 K 로
SC.second = (lt, S) => {
  const { P, on, at, cue, dur } = S;
  const j0 = on(1, '맞대면') - 0.5, c0 = on(1, '열은'), c1 = on(2, '같아지면') + 0.5;
  const dT = t => 150 * (t < c0 ? 1 : Math.exp(-5 * (t - c0) / (c1 - c0))) * (1 - clamp((t - c1 + 0.6) / 0.6));
  const Th = t => 450 + dT(t), Tc = t => 450 - dT(t), gap = lerp(110, 0, eio(P(j0, 0.9)));
  const W0 = 340, H0 = 330, YB = 660, xl = 475 - W0 - gap / 2 - 4, xr = 475 + gap / 2 + 4;
  [[xl, Th, 1, '뜨거운 기체'], [xr, Tc, 7, '차가운 기체']].forEach(([x, Tf, seed, name]) => {
    const T = Tf(lt), p = P(0.2 + seed * 0.03, 0.6), col = heatCol(T);
    grp(p, () => {
      fillPts([[x, YB - H0], [x + W0, YB - H0], [x + W0, YB], [x, YB]], THEME.cardSolid, 0.7); fillPts([[x, YB - H0], [x + W0, YB - H0], [x + W0, YB], [x, YB]], col, 0.12);
      gas(x, YB, W0, H0, gasPhase(lt, Tf, () => H0), T, { n: 26, seed, r: 8 });
      tech([[x, YB - H0], [x + W0, YB - H0], [x + W0, YB], [x, YB], [x, YB - H0]], { c: col, w: 6 });
      txt(`${Math.round(T)} K`, x + W0 / 2, YB - H0 - 96, { size: 56, c: col });
      txt(name, x + W0 / 2, YB - H0 - 40, { size: 32, c: C.gray, a: 1 - P(on(2, '같아지면'), 0.5) });
    });
  });
  // 어느 쪽으로? 화살표가 양쪽으로 왔다 갔다 한다
  const ask = P(on(0, '열이'), 0.4) * (1 - P(j0, 0.3));
  if (ask > 0) { const s = Math.sin((lt - on(0, '열이')) * 3.2); vec([475 - s * 70, 740], [s * 140 || 1, 0], { c: QC, w: 9, a: ask }); txt('열은 어느 쪽으로?', 475, 800, { size: 40, c: QC, a: ask }); }
  // 흐르는 열: 온도 차이만큼 진하다
  const fl = P(c0, 0.4) * dT(lt) / 150;
  if (fl > 0.02) for (const yy of [430, 500, 570]) { const k = ((lt * 0.8 + yy * 0.003) % 1); vec([400 + k * 60, yy], [88, 0], { c: QC, w: 9, a: clamp(fl * 1.6) * Math.sin(PI * k) }); }
  const fw = P(on(1, '뜨거운'), 1.2) * (1 - P(at(2), 0.4));
  if (fw > 0) { vec([280, 740], [390, 0], { c: QC, w: 10, p: P(on(1, '뜨거운'), 1.2), a: 1 - P(at(2), 0.4) }); txt('열', 475, 785, { size: 40, c: QC, a: fw }); }
  // 반대 방향은 저절로 일어나지 않는다
  const rv = P(on(2, '저절로'), 0.9), rx = P(on(2, '되돌아'), 0.6), ro = 1 - P(at(3), 0.4);
  if (rv > 0 && ro > 0) { vec([670, 740], [-390, 0], { c: C.gray, w: 10, p: rv, a: ro, dash: [18, 12] }); grp(ro, () => crossOut(475, 740, 40, rx)); }
  const d = P(on(3, '방향이'), 1.4);
  if (d > 0) { vec([150, 750], [640, 0], { c: C.yellow, w: 14, p: d, head: 32 }); txt('변화의 방향', 475, 806, { size: 42, c: C.yellow, pop: P(on(3, '방향이') + 0.5, 0.4) }); }
  board(1);
  bm(0, '제1법칙: 에너지의 양은 그대로', on(0, '제일'), lt, { c: C.gray, size: 40 });
  bm(1.1, '방향은 알려 주지 않는다', on(0, '어느'), lt, { c: C.gray, size: 40 });
  bm(3, '뜨거운 쪽  600 K → 450 K', on(1, '뜨거운'), lt, { c: C.red, size: 42 });
  bm(4.1, '차가운 쪽  300 K → 450 K', on(1, '차가운'), lt, { c: C.blue, size: 42 });
  bm(5.6, '반대로는 저절로 일어나지 않는다', on(2, '저절로'), lt, { size: 40 });
  bbox(7.6, '제2법칙: 열은 저절로 고온 → 저온', on(3, '열역학'), lt, { size: 44 });
};

// 열기관: 100 J 조각 네 개 중 하나가 일이 된다
SC.engine = (lt, S) => {
  const { P, on, at, cue, dur } = S;
  const EX = 330, EY = 490, R = 92;
  const block0 = on(3, '모두'), stop = P(block0, 1.6);                       // 아래 통로를 막으면 멈춘다
  const turn = t => t < block0 ? t : block0 + 1.6 * (1 - Math.pow(1 - clamp((t - block0) / 1.6), 2)) / 2;
  const rot = turn(lt) * 2.2;
  const bar = (y, s, col) => { fillPts([[90, y], [570, y], [570, y + 92], [90, y + 92]], col, 0.28); tech([[90, y], [570, y], [570, y + 92], [90, y + 92], [90, y]], { c: col, w: 5 }); txt(s, 330, y + 47, { size: 38 }); };
  const pin = P(0.2, 0.6);
  grp(pin, () => {
    bar(150, '뜨거운 곳  600 K', C.red); bar(752, '차가운 곳  300 K', C.blue);
    for (const [y0, y1] of [[245, EY - R - 4], [EY + R + 4, 750]]) for (const s of [-44, 44]) tech([[EX + s, y0], [EX + s, y1]], { c: C.gray, w: 4 });
  });
  grp(1 - stop, () => { flow([[EX, 250], [EX, EY - R - 8]], { c: QC, gap: 46, speed: 90, w: 6, size: 15, p: P(on(0, '흐르는'), 0.6) }); flow([[EX, EY + R + 8], [EX, 748]], { c: QC, gap: 46, speed: 90, w: 6, size: 15, p: P(on(0, '흐르는') + 0.4, 0.6) }); });
  // 바퀴와 줄에 매단 추
  const wl = eio(P(on(1, '백 줄만큼'), 1.5)), wy = lerp(690, 560, wl) ;
  grp(pin, () => {
    tech([[EX, EY - R], [740, EY - R]], { c: C.gray, w: 4 }); tech([[762, EY - R + 22], [762, wy - 50]], { c: C.gray, w: 4 });
    pulley([740, EY - R + 22], 22, rot * 2);
    fillPts([[717, wy - 50], [807, wy - 50], [815, wy + 20], [709, wy + 20]], THEME.cardSolid); tech([[717, wy - 50], [807, wy - 50], [815, wy + 20], [709, wy + 20], [717, wy - 50]], { c: WC, w: 4 });
    txt('추', 762, wy - 14, { size: 32 });
    tech([[650, 720], [870, 720]], { c: C.gray, w: 3 });
    pulley([EX, EY], R, rot, { c: C.ink });
    for (let i = 0; i < 12; i++) { const a = rot + i * TAU / 12; tech([vadd([EX, EY], polar(R, a)), vadd([EX, EY], polar(R + 13, a))], { c: C.ink, w: 7 }); }
    txt('열기관', 150, EY, { size: 38, c: C.gray, a: P(on(0, '열기관'), 0.5) });
  });
  // 조각
  const q0 = on(1, '사백'), w0 = on(1, '백 줄만큼'), d0 = on(1, '삼백');
  const gone = 1 - clamp(stop * 2);   // 불가능한 열기관을 말할 때는 앞의 계산 조각을 치운다
  for (let i = 0; i < 4 && gone > 0; i++) {
    const born = P(q0 - 0.3 + i * 0.1, 0.35), a = eio(P(q0 + 0.2 + i * 0.18, 0.8));
    let q = mix2([EX - 105 + i * 70, 275], [EX + (i % 2 ? 26 : -26), EY + (i < 2 ? -28 : 28)], a), col = QC;
    if (i === 0) { const e = eio(P(w0, 1.0)); q = mix2(q, [650, 560], e); if (e > 0.5) col = WC; }
    else { const e = eio(P(d0 + (i - 1) * 0.2, 1.0)); q = mix2(q, [EX - 75 + (i - 1) * 75, 714], e); if (e > 0.5) col = C.blue; }
    grp(gone, () => etoken(q[0], q[1], col, born));
  }
  // 효율 막대: 네 칸 중 한 칸
  const eb = P(at(2), 0.5) * (1 - P(at(3), 0.4)), one = P(on(2, '백 이십오'), 0.7);
  grp(eb, () => { for (let i = 0; i < 4; i++) { const x = 600 + i * 70; if (!i) fillPts([[x, 250], [x + 66 * one, 250], [x + 66 * one, 306], [x, 306]], WC, 0.8); tech([[x, 250], [x + 66, 250], [x + 66, 306], [x, 306], [x, 250]], { c: C.ink, w: 3 }); } txt('받은 열 중 일이 된 몫', 738, 215, { size: 30, c: C.gray }); });
  // 버리는 열 없이 전부 일로? 안 된다
  if (stop > 0) {
    line(EX - 80, 640, EX + 80, 640, { c: C.red, w: 12, p: clamp(stop * 3), rough: 0.5 });
    grp(P(on(3, '만들'), 0.3), () => { card(740, 275, 300, 120, C.red, 1, 9); txt('효율 100%', 740, 276, { size: 50, c: C.ink }); });
    crossOut(740, 275, 62, P(on(3, '만들') + 0.3, 0.6));
  }
  board(1);
  bm(0, '받은 열  Q_1 = 400 J', on(1, '사백'), lt, { c: QC, size: 42 });
  bm(1.1, '한 일  W = 100 J', w0, lt, { c: WC, size: 42 });
  bm(2.2, '버린 열  Q_2 = 300 J', d0, lt, { c: C.blue, size: 42 });
  bm(3.5, 'W = Q_1 − Q_2', on(1, '내보냅니다'), lt, { size: 40 });
  bm(5, '열효율  e = W / Q_1 = 100 / 400', on(2, '열효율'), lt, { size: 42 });
  bbox(6.4, 'e = 0.25 = 25%', on(2, '이십오'), lt, { size: 50, c: WC });
  bm(8.1, '버리는 열이 0인 열기관은 불가능', on(3, '만들'), lt, { c: C.red, size: 42 });
  bm(9.2, '(제2법칙의 다른 표현)', on(3, '이것도'), lt, { c: C.gray, size: 36 });
};

SC.outro = (lt, S) => {
  const { P, on, at } = S;
  txt('열역학 기초 정리', 960, 165, { size: 72, p: P(0.2, 0.7) });
  const away = P(at(1), 0.5);
  grp(1 - away, () => {
    [['온도', '분자의 운동', 'T ∝ 평균 운동 에너지', C.red, '온도는'], ['제1법칙', '에너지의 보존', 'Q = ΔU + W', C.yellow, '제일'], ['제2법칙', '변화의 방향', '열은 고온 → 저온', C.blue, '제이']].forEach(([a, b, f, col, w], i) => {
      const e = eio(P(on(0, w) - 0.15, 0.7)), x = 400 + i * 560, y = lerp(980, 520, e);
      if (e <= 0) return;
      grp(e, () => { card(x, y, 500, 400, col, 1, i); txt(a, x, y - 120, { size: 64, c: col }); txt(b, x, y - 25, { size: 46 }); txt(f, x, y + 95, { size: 40, c: C.gray }); });
    });
  });
  grp(away, () => {
    pump(560, 800, lt, { wheel: true, heat: P(on(1, '뜨거워'), 0.6) });
    const a = P(on(1, '내가'), 0.5), b = P(on(1, '공기의'), 0.5);
    card(1330, 430, 620, 130, WC, a, 2); if (a > 0) txt('내가 한 일', 1330, 432, { size: 56, c: WC, a });
    vec([1330, 510], [0, 90], { c: C.ink, w: 9, p: P(on(1, '공기의') - 0.3, 0.6) });
    card(1330, 690, 620, 130, UC, b, 3); if (b > 0) txt('공기의 내부 에너지', 1330, 692, { size: 56, c: UC, a: b });
  });
};
