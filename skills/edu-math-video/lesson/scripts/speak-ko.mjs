// 한국어 읽기 규칙: 자막/대본(say) → TTS가 자연스럽게 읽는 글, 조사 검사, 자막 줄 나누기.
// 중국어 판의 speak.mjs 에 해당한다. 부작용이 없는 순수 함수만 둔다.

const LETTER = {
  a: '에이', b: '비', c: '씨', d: '디', e: '이', f: '에프', g: '지', h: '에이치', i: '아이', j: '제이', k: '케이', l: '엘', m: '엠',
  n: '엔', o: '오', p: '피', q: '큐', r: '알', s: '에스', t: '티', u: '유', v: '브이', w: '더블유', x: '엑스', y: '와이', z: '제트',
};
const WORD = { sin: '사인', cos: '코사인', tan: '탄젠트', log: '로그', ln: '자연로그', lim: '리미트' };
const GREEK = { α: '알파', β: '베타', γ: '감마', δ: '델타', Δ: '델타', θ: '세타', λ: '람다', μ: '뮤', π: '파이', ρ: '로', σ: '시그마', Σ: '시그마', φ: '파이', ω: '오메가' };
const TEX_GREEK = { alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', theta: 'θ', lambda: 'λ', mu: 'μ', pi: 'π', rho: 'ρ', sigma: 'σ', phi: 'φ', varphi: 'φ', omega: 'ω' };
const UNIT = { mm: '밀리미터', cm: '센티미터', km: '킬로미터', m: '미터', kg: '킬로그램', mg: '밀리그램', g: '그램', mL: '밀리리터', L: '리터' };
const VULGAR = { '½': '2분의 1', '⅓': '3분의 1', '⅔': '3분의 2', '¼': '4분의 1', '¾': '4분의 3' };
const ONES = ['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉'];
const TENS = ['', '열', '스물', '서른', '마흔', '쉰', '예순', '일흔', '여든', '아흔'];

const unsub = (s) => s.replace(/[₀-₉]/g, (c) => String(c.charCodeAt(0) - 0x2080));

// 개수를 세는 말 앞의 수: 3개 → 세 개, 20명 → 스무 명
function native(n) {
  if (n === 20) return '스무';
  return TENS[Math.floor(n / 10)] + ONES[n % 10];
}

// 받침: 0 = 없음, 8 = ㄹ, 그 밖 = 있음, null = 알 수 없음
export function finalOf(ch) {
  if (/[가-힣]/.test(ch)) return (ch.charCodeAt(0) - 0xac00) % 28;
  const d = { 0: 21, 1: 8, 2: 0, 3: 16, 4: 0, 5: 0, 6: 1, 7: 8, 8: 8, 9: 0 }[ch];
  return d === undefined ? null : d;
}
const josa = (word, withFinal, without) => (finalOf(word.trim().slice(-1)) ? withFinal : without);

const RUN = "[A-Za-z0-9₀-₉′']+";

export function toSpeakKo(say, { elementary = false } = {}) {
  const PLUS = elementary ? '더하기' : '플러스', MINUS = elementary ? '빼기' : '마이너스';
  let s = String(say)
    .replace(/\$[^$]*\$/g, ' ')
    .replace(/\*\*|==|!!/g, '')
    .replace(/[{}]/g, '')
    .replace(/[−–]/g, '-');
  // 두 대상의 관계: MN∥BC입니다 → 엠엔과 비씨는 평행입니다
  for (const [sym, word] of [['(?:∥|//)', '평행'], ['⊥', '수직'], ['≡', '합동'], ['∽', '닮음']]) {
    s = s.replace(new RegExp(`([△□∠]?${RUN})\\s*${sym}\\s*([△□∠]?${RUN})`, 'g'), (_, a, b) => {
      const A = toSpeakKo(a), B = toSpeakKo(b);
      return `${A}${josa(A, '과', '와')} ${B}${josa(B, '은', '는')} ${word}`;
    });
    s = s.replace(new RegExp(sym, 'g'), ` ${word} `);
  }
  // 단위 (한 글자 단위 m·g·L 은 "3 m"처럼 띄어 썼을 때만 단위로 본다: 3m 은 3×m 일 수 있다)
  s = s.replace(/(\d+(?:\.\d+)?)\s*km\/h/g, '시속 $1킬로미터').replace(/(\d+(?:\.\d+)?)\s*m\/s(?![²A-Za-z])/g, '초속 $1미터');
  s = s.replace(/(\d)(\s*)(mm|cm|km|kg|mg|mL|m|g|L)([²³])?(?![A-Za-z0-9])/g, (all, d, sp, u, p) => {
    if (u.length === 1 && !sp && !p) return all;
    return `${d}${p === '²' ? '제곱' : p === '³' ? '세제곱' : ''}${UNIT[u]}`;
  });
  // 좌표 (1, 2) → 1 콤마 2
  s = s.replace(/\(([^()가-힣]*,[^()가-힣]*)\)/g, (_, x) => ` ${x.split(',').map((v) => v.trim()).join(' 콤마 ')}`);
  // 분수 3/4 → 4분의 3
  s = s.replace(/(√?[0-9A-Za-z]+)\s*\/\s*(√?[0-9A-Za-z]+)/g, '$2분의 $1 ').replace(/[½⅓⅔¼¾]/g, (c) => ` ${VULGAR[c]}`);
  // 거듭제곱
  s = s.replace(/\)\s*(?:²|\^2)/g, ')의 제곱').replace(/\)\s*(?:³|\^3)/g, ')의 세제곱')
    .replace(/²|\^2(?!\d)/g, ' 제곱').replace(/³|\^3(?!\d)/g, ' 세제곱').replace(/⁴/g, ' 네제곱')
    .replace(/\^([0-9A-Za-z]+)/g, '의 $1제곱');
  s = s.replace(/([A-Za-z])[′']/g, '$1프라임');
  // 개수: 개월·개국, 배수는 제외
  s = s.replace(/(\d+)\s*(개(?!월|국|년)|명|가지|마리|권|살|자루|배(?!수))/g, (all, n, c) => {
    const v = +n; return v >= 1 && v <= (c === '배' ? 10 : 99) ? `${native(v)} ${c}` : all;
  });
  s = s.replace(/(\d)\s*[:：]\s*(?=\d)/g, '$1 대 ').replace(/(\d)\s*[~～]\s*(?=\d)/g, '$1에서 ');
  for (const [a, b] of [['√', ' 루트 '], ['∠', ' 각 '], ['△', ' 삼각형 '], ['□', ' 사각형 '], ['°', '도'], ['%', '퍼센트'], ['∴', ' 따라서 '], ['∵', ' 왜냐하면 '],
    ['⇒', ', 따라서 '], ['→', ', '], ['±', ' 플러스 마이너스 '], ['×', ' 곱하기 '], ['÷', ' 나누기 '], ['+', ` ${PLUS} `], ['≈', ' 약 '], ['∞', '무한대'], ['…', ', ']]) s = s.split(a).join(b);
  // 빼기와 음수
  s = s.replace(/([0-9A-Za-z)곱])\s*-\s*(?=[0-9A-Za-z(루 ])/g, `$1 ${MINUS} `).replace(/(^|[\s(=,])-\s*(?=[0-9A-Za-z루 ])/g, '$1마이너스 ');
  s = s.replace(/\)(?=[가-힣])/g, '').replace(/[()]/g, ' ');
  for (const g in GREEK) s = s.split(g).join(GREEK[g]);
  s = unsub(s).replace(/[A-Za-z]+/g, (m, at, all) => {
    const next = all[at + m.length] || '';
    if (WORD[m]) return WORD[m] + (/[가-힣\s,.?!]/.test(next) || !next ? '' : ' ');
    return [...m].map((c) => LETTER[c.toLowerCase()]).join('');
  });
  // 등호는 앞말의 받침에 맞춰 은/는 으로 읽는다
  for (let i; (i = s.indexOf('=')) >= 0;) {
    const head = s.slice(0, i).trimEnd();
    s = `${head}${head ? josa(head, '은', '는') : ''} ${s.slice(i + 1).trimStart()}`;
  }
  return s.replace(/\s+/g, ' ').replace(/ ([,.?!])/g, '$1').trim();
}

// ---------------------------------------------------------------- 검사
// 수식의 마지막 소리를 정하는 조각: \dfrac{1}{2} 는 "2분의 1" → 1, x^2 → x², 모르면 null
export function texTail(src) {
  const t = String(src).replace(/\\[,;:! ]/g, '').replace(/\\(?:left|right)/g, '').trim();
  let m;
  if (/\^\{?\\circ\}?$/.test(t)) return '°';
  if (/\^(?:\w|\{[^{}]+\})$/.test(t)) return 'x²';
  if ((m = /_(?:(\w)|\{([0-9A-Za-z]+)\})$/.exec(t))) return texTail(m[1] || m[2]);
  if ((m = /\\[dt]?frac\{([^{}]+)\}\{[^{}]+\}$/.exec(t))) return texTail(m[1]);
  if ((m = /\\(?:sqrt|overline|vec|mathrm|text|overrightarrow)\s*(?:\{([^{}]+)\}|(\w))$/.exec(t))) return texTail(m[1] || m[2]);
  if ((m = /\\([a-zA-Z]+)$/.exec(t))) return TEX_GREEK[m[1]] || null;
  if (t.endsWith(')')) return texTail(t.slice(0, -1));
  if ((m = /(\d+|[A-Za-z]+)$/.exec(t))) return m[1];
  return null;
}

const PAIR = { 은: ['은', '는'], 는: ['은', '는'], 이: ['이', '가'], 가: ['이', '가'], 을: ['을', '를'], 를: ['을', '를'], 과: ['과', '와'], 와: ['과', '와'], 으로: ['으로', '로'], 로: ['으로', '로'] };
const JOSA = /((?:\d\s)?[A-Za-z0-9₀-₉²³°%′αβγδθλμπρσφω]+)(으로|은|는|이|가|을|를|과|와|로)(?=[\s,.?!)」』"'*]|$)/g;

// 알파벳·숫자·기호 뒤에 붙은 조사가 읽는 소리와 맞는지: "AB은" → [{ found:'AB은', want:'AB는' }]
export function lintJosa(text) {
  const s = String(text)
    .replace(/\$([^$]*)\$/g, (_, t) => ` ${texTail(t) ?? '\u0001'}`)
    .replace(/\*\*|==|!!/g, '').replace(/\{([^{}]+)\}/g, '$1');
  const out = [];
  for (const [, head, p] of s.matchAll(JOSA)) {
    const f = finalOf(toSpeakKo(head).slice(-1));
    if (f == null) continue;
    const [a, b] = PAIR[p];
    const want = a === '으로' ? (f && f !== 8 ? a : b) : f ? a : b;
    if (want !== p) out.push({ found: head + p, want: head + want });
  }
  return out;
}

// speak 없이는 자연스럽게 읽을 수 없는 표기
export function lintSay(say) {
  const out = [];
  if (/\$/.test(say)) out.push('say 안의 $…$ 는 읽지 않습니다. 자막용 글로 쓰고, 읽는 법은 speak 에 쓰세요');
  const m = /[<>≤≥≠∈∉⊂∩∪]/.exec(say);
  if (m) out.push(`기호 "${m[0]}" 는 문장에 따라 읽는 법이 달라집니다. speak 에 "엑스는 0보다 크다"처럼 쓰세요`);
  if (/[一-鿿]/.test(say)) out.push('한자가 들어 있습니다. 한글로 쓰세요');
  return out;
}

// ---------------------------------------------------------------- 자막
export const CAP_MAX_KO = 36;
const HANG = /^(?:수|것|때|중|등|및|개|점|변|뿐|만큼|있|없|됩|합|입)/; // 줄 첫머리에 오면 어색한 말

// 어절 단위로 나눈다. 문장부호 뒤를 먼저 고르고, 줄 길이가 고르게 되도록 한다.
export function wrapKo(text, max = CAP_MAX_KO) {
  const w = String(text).trim().match(/(?:\([^)]*\)|\S)+/g) || [];
  const n = w.length, best = Array(n + 1).fill(Infinity), cut = Array(n + 1).fill(0);
  const total = w.join(' ').length, ideal = total / Math.ceil(total / max);
  best[0] = 0;
  for (let j = 1; j <= n; j++) for (let i = j - 1; i >= 0; i--) {
    const len = w.slice(i, j).join(' ').length;
    if (len > max && i < j - 1) break;
    let c = ((len - ideal) / max) ** 2 + 0.15;
    if (j < n && !/[,.?!]$/.test(w[j - 1])) c += 0.25;
    if (j < n && HANG.test(w[j])) c += 0.3;
    if (j < n && /^[^가-힣]+,$/.test(w[j - 1])) c += 0.5; // "점 M, N은" 같은 나열 중간
    if (best[i] + c < best[j]) { best[j] = best[i] + c; cut[j] = i; }
  }
  const lines = [];
  for (let j = n; j > 0; j = cut[j]) lines.unshift(w.slice(cut[j], j).join(' '));
  return lines.length ? lines : [''];
}
