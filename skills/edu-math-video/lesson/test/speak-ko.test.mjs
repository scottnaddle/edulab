import test from 'node:test';
import assert from 'node:assert/strict';
import { toSpeakKo, lintJosa, lintSay, texTail, wrapKo } from '../scripts/speak-ko.mjs';
import { compile, anchorTime, langOf } from '../scripts/compile.mjs';

const eq = (cases, f) => { for (const [a, b] of cases) assert.equal(f(a), b, a); };

test('알파벳과 수식을 한국어로 읽는다', () => eq([
  ['AB는 6입니다.', '에이비는 6입니다.'],
  ['{BC1}을 잇습니다.', '비씨1을 잇습니다.'],
  ['BC₁', '비씨1'],
  ['AB = 6', '에이비는 6'],
  ['MN = 3', '엠엔은 3'],
  ['y=x²−2x+3', '와이는 엑스 제곱 마이너스 2엑스 플러스 3'],
  ['(x-1)²', '엑스 마이너스 1의 제곱'],
  ['x = -3', '엑스는 마이너스 3'],
  ['3/4', '4분의 3'],
  ['½BC', '2분의 1비씨'],
  ['4√3', '4 루트 3'],
  ['∠ABC=90°', '각 에이비씨는 90도'],
  ['MN∥BC입니다.', '엠엔과 비씨는 평행입니다.'],
  ['△ABC≡△DEF이므로', '삼각형 에이비씨와 삼각형 디이에프는 합동이므로'],
  ['점 P(1, 2)', '점 피 1 콤마 2'],
  ['2:3', '2 대 3'],
  ['sin30°', '사인 30도'],
  ["A'", '에이프라임'],
], toSpeakKo));

test('단위와 개수', () => eq([
  ['6cm', '6센티미터'], ['12cm²', '12제곱센티미터'], ['3 m', '3미터'], ['3m', '3엠'], ['시간은 60km/h', '시간은 시속 60킬로미터'],
  ['점 2개', '점 두 개'], ['20명', '스무 명'], ['3개월', '3개월'], ['3배', '세 배'], ['21가지', '스물한 가지'], ['6이고', '6이고'],
], toSpeakKo));

test('초등은 더하기·빼기로 읽는다', () => assert.equal(toSpeakKo('3+4-2', { elementary: true }), '3 더하기 4 빼기 2'));

test('이미 한글로 바꾼 글은 다시 바꿔도 그대로다', () => {
  for (const s of ['y=x²−2x+3입니다.', 'MN∥BC이고 MN=3입니다.', '점 P(1, 2)를 지납니다.']) { const a = toSpeakKo(s); assert.equal(toSpeakKo(a), a); }
});

test('조사 검사: 읽는 소리의 받침을 따른다', () => {
  for (const s of ['AB는', 'MN은', 'BC를', 'MN을', 'AB와', 'L로', 'N으로', '6cm를', '45°를', '{BC1}을', '$x^2$은', '$\\dfrac{1}{2}$은', '$\\overline{AB}$는', 'AB이고', 'A에서', '$MN$의', 'x가 1이', '$\\sqrt{3}$을'])
    assert.deepEqual(lintJosa(s), [], s);
  for (const [s, w] of [['AB은 6', 'AB는'], ['MN를 잇는다', 'MN을'], ['M가', 'M이'], ['점 P과 Q', 'P와'], ['L으로', 'L로'], ['{BC1}를', 'BC1을'], ['$MN$는', 'MN은'], ['3를', '3을'], ['$y=x^2$는', 'x²은']])
    assert.deepEqual(lintJosa(s).map((x) => x.want), [w], s);
});

test('수식의 마지막 소리', () => eq([['\\dfrac{1}{2}BC', 'BC'], ['\\angle ABC=90^\\circ', '°'], ['f(x)', 'x'], ['y=2x+1', '1'], ['\\theta', 'θ'], ['a_1', '1'], ['\\{1,2\\}', null]], texTail));

test('speak 가 필요한 문장을 알린다', () => {
  assert.equal(lintSay('x > 0일 때').length, 1);
  assert.equal(lintSay('$x$를 구합니다').length, 1);
  assert.equal(lintSay('AB는 6입니다.').length, 0);
});

test('자막은 어절에서만 나뉘고 글자를 잃지 않는다', () => {
  const s = '삼각형의 두 변의 중점을 이은 선분은 나머지 한 변과 평행하고, 그 길이는 나머지 한 변의 길이의 절반입니다.';
  const l = wrapKo(s);
  assert.equal(l.join(' '), s);
  assert.ok(l.length >= 2 && l.every((x) => x.length <= 36), JSON.stringify(l));
  assert.deepEqual(wrapKo('점 P(1, 2)를 지나는 직선입니다.', 12).filter((x) => /\([^)]*$/.test(x)), [], '좌표는 쪼개지 않는다');
});

test('자막은 기호 나열 중간에서 끊지 않는다', () => {
  const l = wrapKo('그림의 삼각형 ABC에서 점 M, N은 각각 변 AB, AC의 중점입니다.');
  assert.ok(l.every((x) => !/[A-Z],$/.test(x)), JSON.stringify(l));
});

test('앵커: 원문 표기로 써도 읽은 어절을 찾는다', () => {
  const v = { duration: 3, words: [{ w: '점', s: 0.1, e: 0.3 }, { w: '엠과', s: 0.4, e: 0.8 }, { w: '엔을', s: 0.9, e: 1.2 }, { w: '연결합니다.', s: 1.4, e: 2.4 }] };
  const beat = { say: '점 M과 N을 연결합니다.' };
  assert.equal(anchorTime('M과', beat, v, 'ko'), 0.4);
  assert.equal(anchorTime('연결', beat, v, 'ko'), 1.4);
  assert.equal(anchorTime('없는 말', beat, v, 'ko'), null);
  const est = anchorTime('연결', beat, { duration: 3 }, 'ko');
  assert.ok(est > 1 && est < 2.2, '시각 정보가 없으면 위치로 어림한다');
});

test('compile: 한국어 강의는 한국어 제목과 조사 경고를 낸다', () => {
  const L = { intro: [{ show: '$MN$의 길이를 구하시오.', say: 'MN의 길이를 구하시오.' }], scenes: [{ title: '풀이', beats: [{ say: 'MN은 3입니다.', do: [{ write: '$MN$는 3' }] }] }] };
  assert.equal(langOf(L), 'ko');
  const tl = compile(L, [{ duration: 2 }, { duration: 2 }]);
  assert.equal(tl.lang, 'ko');
  assert.equal(tl.scenes[0].title, '문제');
  assert.equal(tl.warnings.length, 1);
  assert.match(tl.warnings[0], /MN은/);
  assert.equal(langOf({ scenes: [{ title: '例题', beats: [] }] }), 'zh');
});
