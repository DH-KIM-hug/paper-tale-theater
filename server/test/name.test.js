import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import vm from 'node:vm';
import { fill, hasBatchim, valid, validLook, slotsIn, ORIGINAL, ORIGINAL_LOOK } from '../src/name_form.js';
import { NAME_LINES, NAME_LINES_VERSION } from '../src/name_lines.js';
import { _resetZeroRetention, _setHistoryRetryDelays, nameState, voiceFor, MAX_PIECE_CHARS, NAME_STATS } from '../src/name.js';
import { isBanned } from '../src/banned_names.js';
import { handle } from '../src/app.js';
import { goodPayload, makeChain, signTransaction } from './helpers/pki.js';
import { call, makeEnv, newAccount } from './helpers/kv.js';

const NOW = Date.UTC(2026, 10, 6, 3);
const KEY = 'test-el-key';

// ---------- 받침 시험표 (docs/NAME_CHANGE_PLAN.md 부록 B + 강아지·ㄹ·영어) ----------
// [템플릿, 이름들, 기대]
const TABLE = [
  ['{A:이는/는}', { A: '지민' }, '지민이는'],
  ['{A:이는/는}', { A: '서아' }, '서아는'],
  ['{A:이가/가}', { A: '도윤' }, '도윤이가'],
  ['{A:이가/가}', { A: '하루' }, '하루가'],
  ['{A:이/} 발이', { A: '지민' }, '지민이 발이'],
  ['{A:이/} 발이', { A: '서아' }, '서아 발이'],
  ['{A:이와/와} {B:이가/가}', { A: '지민', B: '서아' }, '지민이와 서아가'],
  ['{C:이는/는}', { C: '지민' }, '지민이는'],
  ['{C:이가/가}', { C: '서아' }, '서아가'],
  ['{A:이한테/한테}', { A: '서아' }, '서아한테'],
  ['{A:이에게/에게}', { A: '지민' }, '지민이에게'],
  ['{A:이의/의}', { A: '하루' }, '하루의'],
  ['{A:이랑/랑}', { A: '지민' }, '지민이랑'],
  ['{B:이도/도}', { B: '서아' }, '서아도'],
  ['{B:아/야}, 안녕!', { B: '지민' }, '지민아, 안녕!'],
  ['{B:아/야}, 안녕!', { B: '서아' }, '서아야, 안녕!'],
  ['{A:이/}(꼬마 마법사)', { A: '지민' }, '지민이(꼬마 마법사)'],
  ['딸기 {A:이/}', { A: '서아' }, '딸기 서아'],
  ['{A_en}', { A_en: 'Jimin' }, 'Jimin'],
  // 자리 비움 → 원래 이름
  ['{A:이는/는} {C:이가/가} {D:이랑/랑}', {}, '다현이는 은우가 꿀떡이랑'],
  ['{A_en} {B_en}', { A_en: '' }, 'Dahyun Ihyun'],
  // 강아지(원래 '꿀떡이' = 꿀떡 + 이)
  ['{D:이는/는} 킁킁.', { D: '초코' }, '초코는 킁킁.'],
  ['{D:이가/가} 다가가요.', { D: '초코' }, '초코가 다가가요.'],
  ['{D:이가/가} 다가가요.', { D: '콩' }, '콩이가 다가가요.'],
  ['"{D:아/야}, 같이 가!"', { D: '콩' }, '"콩아, 같이 가!"'],
  ['"{D:아/야}, 같이 가!"', { D: '초코' }, '"초코야, 같이 가!"'],
  ['{D:이/} 꼬리가', { D: '보리' }, '보리 꼬리가'],
  ['{D:이랑/랑}', { D: '보리' }, '보리랑'],
  ['{D_en} wags.', { D_en: 'Choco' }, 'Choco wags.'],
  // ㄹ 받침 + 으로/로
  ['{A:으로/로}', { A: '하늘' }, '하늘로'],
  ['{A:으로/로}', { A: '지민' }, '지민으로'],
  ['{A:으로/로}', { A: '서아' }, '서아로'],
  ['{A:이는/는}', { A: '하늘' }, '하늘이는'],
];

// 모습(look) 문법: [템플릿, 이름들, 모습, 기대]. 모습 b 남자아이 / g 여자아이, 빠지면 원래(A·C 여, B 남)
const LOOK_TABLE = [
  ['{A_g:he/she} waved.', {}, { A: 'g' }, 'she waved.'],
  ['{A_g:He/She} waved.', {}, { A: 'b' }, 'He waved.'],
  ['{A_g:He/She} waved.', {}, undefined, 'She waved.'],              // A 원래 여자아이
  ['{B_g:He/She} waved.', {}, undefined, 'He waved.'],               // B 원래 남자아이
  ['{C_g:He/She} waved.', {}, { C: 'b' }, 'He waved.'],
  ['{A_en} popped it into {A_g:his/her} basket.', { A_en: 'Seoa' }, { A: 'b' }, 'Seoa popped it into his basket.'],
  ['{A_en} popped it into {A_g:his/her} basket.', { A_en: 'Seoa' }, { A: 'g' }, 'Seoa popped it into her basket.'],
  ['said to {B_g:himself/herself}.', {}, { B: 'g' }, 'said to herself.'],
  ['{A_g:His/Her} legs and {A_g:his/her} eyes', {}, { A: 'b' }, 'His legs and his eyes'],
  ['{A_g:He/She} and {B_g:he/she}', {}, { A: 'b', B: 'g' }, 'He and she'],   // 자리마다 따로
  ['{A_g:he/she}', {}, { A: 'x' }, 'she'],                                   // 알 수 없는 값은 원래 모습
  ['{A_g:he/she}', {}, { D: 'b' }, 'she'],
  // 호칭 {A>B:형/오빠/누나/언니} = (A남·B남)/(A여·B남)/(A남·B여)/(A여·B여)
  ['"{A>B:형/오빠/누나/언니}, 같이 가!"', {}, { A: 'b', B: 'b' }, '"형, 같이 가!"'],
  ['"{A>B:형/오빠/누나/언니}, 같이 가!"', {}, { A: 'g', B: 'b' }, '"오빠, 같이 가!"'],
  ['"{A>B:형/오빠/누나/언니}, 같이 가!"', {}, { A: 'b', B: 'g' }, '"누나, 같이 가!"'],
  ['"{A>B:형/오빠/누나/언니}, 같이 가!"', {}, { A: 'g', B: 'g' }, '"언니, 같이 가!"'],
  ['{C>A:brother/brother/sister/sister}', {}, { C: 'g', A: 'b' }, 'brother'],
  // 이름·받침은 모습과 무관
  ['{A:이가/가} {A_g:he/she}', { A: '도윤' }, { A: 'b' }, '도윤이가 he'],
];

function loadEngineNameForm() {
  const ctx = { window: {} };
  vm.runInNewContext(readFileSync(new URL('../../engine/name_form.js', import.meta.url), 'utf8'), ctx);
  return ctx.window.NameForm;
}

describe('받침 함수(서버·앱 같은 결과)', () => {
  const engine = loadEngineNameForm();
  it('시험표 전부 통과(서버)', () => {
    for (const [tpl, names, want] of TABLE) expect(fill(tpl, names), tpl + JSON.stringify(names)).toBe(want);
  });
  it('시험표 전부 통과(앱 engine/name_form.js)', () => {
    for (const [tpl, names, want] of TABLE) expect(engine.fill(tpl, names), tpl + JSON.stringify(names)).toBe(want);
  });
  it('모습(look) 시험표 전부 통과(서버·앱 같은 결과)', () => {
    for (const [tpl, names, look, want] of LOOK_TABLE) {
      expect(fill(tpl, names, look), tpl + JSON.stringify(look)).toBe(want);
      expect(engine.fill(tpl, names, look), 'engine ' + tpl + JSON.stringify(look)).toBe(want);
    }
    expect(JSON.stringify(engine.ORIGINAL_LOOK)).toBe(JSON.stringify(ORIGINAL_LOOK));
    expect(ORIGINAL_LOOK).toEqual({ A: 'g', B: 'b', C: 'b' });
  });
  it('look 검사·자리 목록', () => {
    for (const v of [undefined, null, {}, { A: 'b' }, { A: 'g', B: 'b', C: 'b' }]) { expect(validLook(v)).toBe(true); expect(engine.validLook(v)).toBe(true); }
    for (const v of [{ A: 'boy' }, { A: 'x' }, { D: 'b' }, { E: 'b' }, 'b', ['b'], { A: null }, { A: 1 }]) { expect(validLook(v), JSON.stringify(v)).toBe(false); expect(engine.validLook(v)).toBe(false); }
    expect(slotsIn('{A_en} {A_g:his/her} {B:이는/는} {A>C:a/b/c/d}').sort()).toEqual(['A_en', 'A_g', 'B', 'C_g']);
    expect(engine.slotsIn('{A_en} {A_g:his/her} {B:이는/는} {A>C:a/b/c/d}').sort()).toEqual(['A_en', 'A_g', 'B', 'C_g']);
  });
  it('받침 판정·형식 검사', () => {
    expect(hasBatchim('다현')).toBe(true);
    expect(hasBatchim('은우')).toBe(false);
    expect(hasBatchim('꿀떡')).toBe(true);
    expect(hasBatchim('Seoa')).toBe(false); // 한글이 아닌 끝 글자는 받침 없음
    expect(hasBatchim('')).toBe(false);
    expect(valid('서아', 'ko')).toBe(true);
    expect(valid('가', 'ko')).toBe(true);
    expect(valid('가나다라마', 'ko')).toBe(false);
    expect(valid('서 아', 'ko')).toBe(false);
    expect(valid('ㅅㅇ', 'ko')).toBe(false);
    expect(valid('Seoa', 'en')).toBe(true);
    expect(valid('Abcdefghijklm', 'en')).toBe(false);
    expect(valid('Seo-a', 'en')).toBe(false);
    expect(valid('서아', 'en')).toBe(false);
    for (const [n, l] of [['서아', 'ko'], ['Seoa', 'en'], ['가나다라마', 'ko'], [5, 'ko']]) expect(engine.valid(n, l)).toBe(valid(n, l));
    expect(engine.hasBatchim('꿀떡')).toBe(true);
    expect(JSON.stringify(engine.ORIGINAL)).toBe(JSON.stringify(ORIGINAL));
  });
  it('모든 템플릿 줄에서 서버·앱 결과가 같고, 원래 이름으로 채우면 원문이 된다', () => {
    const sets = [{}, { A: '서아', B: '지민', C: '하늘', D: '초코', A_en: 'Seoa', B_en: 'Jimin', C_en: 'Haneul', D_en: 'Choco' }, { A: '콩', D: '보리', B_en: 'Max' }];
    for (const [tale, lines] of Object.entries(NAME_LINES)) {
      for (const l of lines) {
        expect(fill(l.tpl, {})).toBe(l.key);
        expect(fill(l.tplEn, {})).toBe(l.en);
        expect(fill(l.tplEn, {}, ORIGINAL_LOOK)).toBe(l.en);
        for (const s of sets) {
          for (const t of [l.tpl, l.tplEn, l.ko && l.ko.send, l.enRec && l.enRec.send].filter(Boolean)) {
            const out = fill(t, s);
            expect(out, tale + l.id).toBe(engine.fill(t, s));
            expect(out).not.toMatch(/[{}]/);
            for (const lk of [{ A: 'b', B: 'g', C: 'b' }, { A: 'g', B: 'b', C: 'b' }]) {
              expect(fill(t, s, lk), tale + l.id).toBe(engine.fill(t, s, lk));
              expect(fill(t, s, lk)).not.toMatch(/[{}]/);
            }
          }
        }
      }
    }
  });
});

describe('템플릿 파일: 모습(look) 줄', () => {
  const all = Object.entries(NAME_LINES).flatMap(([t, ls]) => ls.map((l) => [t, l]));
  const withG = all.filter(([, l]) => /\{[A-D]_g:/.test(l.tplEn));
  it('영어 대명사 줄 = 29줄 중 주인공 줄(놀이·읽기를 한 줄로 합친 개수) + 영어에만 있는 새 줄 10', () => {
    const only = withG.filter(([, l]) => !l.ko);
    expect(only.length).toBe(10);
    // 2026-11-22: 이름 없는 대명사 줄은 두 벌을 앱 묶음에 미리 녹음했다 → 서버가 녹음할 이름 조각이 없다(n null)
    for (const [, l] of only) { expect(l.ko).toBeNull(); expect(l.enRec.n).toBeNull(); expect(l.enRec.send).toBeNull(); expect(l.enRec.pieces[0].tpl).toMatch(/_g:/); expect(l.g.length).toBeGreaterThan(0); }
    expect(withG.filter(([t]) => t === 'witch_candy').length).toBe(9);
    expect(withG.filter(([t]) => t === 'kkultteok').length).toBe(1);
  });
  it('g 는 줄에 나온 _g 자리와 같다, 한국어에는 성별 단어 자리가 없다', () => {
    for (const [t, l] of all) {
      const inTpl = new Set([...(l.tplEn + (l.ko ? l.ko.send : '') + (l.enRec ? JSON.stringify(l.enRec.pieces) : '')).matchAll(/\{([A-D])_g:/g)].map((m) => m[1]));
      for (const x of inTpl) expect(l.g, t + l.id).toContain(x);
      expect(l.tpl).not.toMatch(/_g:/);
      if (l.ko) expect(l.ko.send).not.toMatch(/_g:/);
    }
  });
  it('강아지 꿀떡이의 his/he 는 모습 자리로 바꾸지 않았다', () => {
    const dog = NAME_LINES.kkultteok.filter((l) => /Kkulddeok|\{D_en\}/.test(l.tplEn) && /\b(his|he)\b/i.test(l.tplEn));
    expect(dog.length).toBeGreaterThan(3);
    for (const l of dog) expect(l.tplEn).not.toMatch(/_g:/);
  });
  it('모습별 목소리 표: 구름 공장 아이 배역 줄은 look.slot·voices 를 갖고, 지금은 원래 목소리와 같다', () => {
    const parts = Object.values(NAME_LINES).flat().flatMap((l) => [l.ko, l.enRec]).filter((p) => p && p.look);
    // 2026-11-07: 아이 목소리 대사에서 이름을 뺐으므로 모습별 목소리 줄이 없을 수 있다(있으면 표 모양을 지킨다)
    for (const p of parts) {
      expect(['A', 'B', 'C']).toContain(p.look.slot);
      expect(Object.keys(p.look.voices).sort()).toEqual(['b', 'g']);
      expect(p.look.voices.b).toBe(p.voice);
      expect(p.look.voices.g).toBe(p.voice);
    }
  });
  it('voiceFor: 표대로 모습에 맞는 목소리를 고른다', () => {
    const part = { voice: 'orig', look: { slot: 'B', voices: { b: 'VB', g: 'VG' } } };
    expect(voiceFor(part, { B: 'g' })).toBe('VG');
    expect(voiceFor(part, { B: 'b' })).toBe('VB');
    expect(voiceFor(part, undefined)).toBe('VB'); // B 의 원래 모습은 남자아이
    expect(voiceFor({ voice: 'orig' }, { B: 'g' })).toBe('orig');
  });
});

describe('템플릿 파일', () => {
  it('동화 5편 + home, 줄 수', () => {
    expect(Object.keys(NAME_LINES).sort()).toEqual(['home', 'kkultteok', 'red_car', 'unicorn', 'witch_candy', 'xmas_tree']);
    const counts = Object.fromEntries(Object.entries(NAME_LINES).map(([t, l]) => [t, l.length]));
    expect(counts).toEqual({ kkultteok: 45, red_car: 23, unicorn: 38, witch_candy: 34, xmas_tree: 13, home: 3 });
    expect(NAME_LINES_VERSION).toMatch(/^nl3-[0-9a-f]{10}$/);
    // 강아지를 뺀 아이 이름 한국어 녹음 줄 = 부록 A 95줄 + 크리스마스 13줄 + 홈 3줄
    const kids = Object.values(NAME_LINES).flat().filter((l) => l.ko && /\{[ABC][:}]/.test(l.ko.send)).length;
    expect(kids).toBe(111);
  });
  it('조각(2026-11-22): 이름 조각은 줄마다 하나 이하, 고정 조각에는 이름이 없고 앱 묶음 파일이 있다, 긴 이름도 글자 상한 안', () => {
    const long = { A: '가나다라', B: '가나다라', C: '가나다라', D: '가나다라', A_en: 'Abcdefghijkl', B_en: 'Abcdefghijkl', C_en: 'Abcdefghijkl', D_en: 'Abcdefghijkl' };
    let n = 0;
    for (const [t, ls] of Object.entries(NAME_LINES)) for (const l of ls) for (const p of [l.ko, l.enRec].filter(Boolean)) {
      expect(p.pieces.filter((x) => x.k === 'N').length, t + l.id).toBeLessThanOrEqual(1);
      if (p.n != null) { expect(p.pieces[p.n].k).toBe('N'); n++; expect(fill(p.send, long, { A: 'b', B: 'g', C: 'g' }).length).toBeLessThanOrEqual(MAX_PIECE_CHARS); }
      for (const x of p.pieces) {
        if (x.k !== 'K') expect(typeof x.gap).toBe('number');
        if (x.k !== 'S') continue;
        expect(x.tpl, t + l.id).not.toMatch(/\{[A-D](_en)?[:}]/);
        if (p.whole) continue;
        for (const u of [x.url, ...Object.values(x.urls || {})]) {
          expect(u).toMatch(new RegExp(`^audio/el/${t}/parts/(ko|en)_[0-9a-f]{12}\\.mp3$`));
          expect(existsSync(new URL('../../' + u, import.meta.url)), u).toBe(true);
        }
      }
      expect(existsSync(new URL('../../' + p.url, import.meta.url)), p.url).toBe(true);
    }
    expect(NAME_STATS.recordings).toBe(n);
  });
  it('줄마다 녹음 값이 다 있다', () => {
    for (const l of Object.values(NAME_LINES).flat()) {
      for (const p of [l.ko, l.enRec].filter(Boolean)) {
        expect(p.voice).toMatch(/^[A-Za-z0-9]{20}$/);
        expect(p.model).toBe('eleven_v4');
        expect(p.settings.similarity_boost).toBe(0.75);
        expect(typeof p.settings.stability).toBe('number');
        if (p.n != null) expect(p.send).toMatch(/\{[A-D]/);
        else expect(p.send).toBeNull();
      }
    }
  });
});

// ---------- 서버 ----------
function fakeEleven(over) {
  const calls = [];
  const fn = vi.fn(async (url, init) => {
    calls.push({ url, method: init.method, body: init.body ? JSON.parse(init.body) : null, headers: init.headers });
    if (over) {
      const r = over(url, init, calls.length);
      if (r) return r;
    }
    return new Response(new Uint8Array(500).fill(7), { status: 200, headers: { 'content-type': 'audio/mpeg' } });
  });
  fn.calls = calls;
  return fn;
}

async function raw(env, method, path, { body, auth, deps, origin, rawBody } = {}) {
  const headers = { 'content-type': 'application/json' };
  if (auth) headers.authorization = `Bearer ${auth.accountId}.${auth.token}`;
  if (origin) headers.origin = origin;
  const req = new Request('https://sync.test' + path, { method, headers, body: rawBody ?? (body === undefined ? undefined : JSON.stringify(body)) });
  const res = await handle(req, env, deps);
  const type = res.headers.get('content-type') || '';
  if (type.startsWith('audio/')) return { status: res.status, headers: res.headers, bytes: new Uint8Array(await res.arrayBuffer()) };
  const text = await res.text();
  return { status: res.status, headers: res.headers, json: text ? JSON.parse(text) : null };
}

function setup(extra = {}) {
  const env = makeEnv({ ELEVENLABS_API_KEY: KEY, ...extra });
  const clock = { t: NOW };
  const fetch = fakeEleven();
  const deps = { now: () => clock.t, fetch };
  return { env, clock, fetch, deps };
}

async function own(env, a) {
  const k = 'acct:' + a.accountId;
  const rec = JSON.parse(env.ACCOUNTS.map.get(k));
  rec.state.owned = true;
  env.ACCOUNTS.map.set(k, JSON.stringify(rec));
}

const LINE = { tale: 'unicorn', id: NAME_LINES.unicorn[0].id };
const setName = (env, a, f) => { // 시험용: 계정의 이름 기능 기록을 직접 바꾼다
  const k = 'acct:' + a.accountId, rec = JSON.parse(env.ACCOUNTS.map.get(k));
  rec.name = f(rec.name || {});
  env.ACCOUNTS.map.set(k, JSON.stringify(rec));
};
// 시험용: 변경권 1장을 넣고 그 장으로 실행(네 편 + home)을 만든다(2026-11-24: 이름 설정은 모두 변경권 실행)
const ticketRun = async (env, a, deps) => {
  setName(env, a, (n) => ({ ...n, tickets: (Number(n.tickets) || 0) + 1 }));
  return (await raw(env, 'POST', '/v1/name/run', { auth: a, body: { ticket: true }, deps })).json;
};
// 시험용: 예전 서버가 만든 첫 설정 실행(kind 'first')이 남아 있는 계정
const legacyFirstRun = (env, a, tales = ['unicorn']) => {
  setName(env, a, (n) => ({ ...n, first: tales, tickets: Number(n.tickets) || 0, run: { id: 'f'.repeat(22), tales, exp: NOW + 3600 * 1000, kind: 'first' } }));
  return { runId: 'f'.repeat(22), tales };
};
const LAUNCH = ['kkultteok', 'red_car', 'unicorn', 'witch_candy'];
const ALL = [...LAUNCH]; // 2026-12-20: xmas_tree 는 출시 전(UNRELEASED_TALES)이라 이름 대상이 아니다. 새 동화 규칙은 name_newtale.test.js
const NAMES = { A: '서아', A_en: 'Seoa' };

beforeEach(() => _resetZeroRetention());

describe('GET /v1/name/catalog·quota', () => {
  it('인증만 필요(구매 불필요), 슬롯·버전·줄', async () => {
    const { env, deps } = setup();
    expect((await raw(env, 'GET', '/v1/name/catalog')).status).toBe(401);
    const a = await newAccount(env, deps);
    const r = await raw(env, 'GET', '/v1/name/catalog', { auth: a, deps });
    expect(r.status).toBe(200);
    expect(r.json.version).toBe(NAME_LINES_VERSION);
    expect(r.json.slots.D).toEqual({ ko: '꿀떡', en: 'Kkulddeok' });
    expect(Object.keys(r.json.tales)).toContain('home');
    const l = r.json.tales.kkultteok.lines.find((x) => x.key.startsWith('"퐁!"'));
    expect(l).toMatchObject({ seg: 1, segEn: 1, langs: ['ko', 'en'], g: [] });
    expect(r.json.originalLook).toEqual({ A: 'g', B: 'b', C: 'b' });
    const g = r.json.tales.witch_candy.lines.find((x) => x.tplEn.startsWith('{A_g:He/She} melted'));
    expect(g).toMatchObject({ langs: [], g: ['A'], seg: null, nEn: null }); // 대명사 두 벌은 앱 묶음(서버 녹음 없음)
    const first = r.json.tales.unicorn.lines[0];
    expect(Object.keys(first)).toEqual(expect.arrayContaining(['id', 'key', 'tpl', 'en', 'tplEn']));
    expect(first).not.toHaveProperty('voice'); // 녹음 내부 값은 내보내지 않는다
    expect(JSON.stringify(r.json)).not.toContain('pFZP5JQG7iQjIQuC4Bku');
    const home = r.json.tales.home.lines.find((x) => x.key === '딸기 다현이');
    expect(home.keyEn).toBe('Strawberry Dahyun');
  });
  it('quota: 미구매·구매 모두 firstLeft 는 빈 목록(2026-11-24 무료 첫 설정 없앰)', async () => {
    const { env, deps } = setup();
    const a = await newAccount(env, deps);
    expect((await raw(env, 'GET', '/v1/name/quota', { auth: a, deps })).json).toEqual({ owned: false, first: [], firstLeft: [], tickets: 0, newFree: [], activeRun: null, remaining: Object.fromEntries(ALL.map(t => [t, 0])), changes: {}, previewsLeftToday: 10 });
    await own(env, a);
    expect((await raw(env, 'GET', '/v1/name/quota', { auth: a, deps })).json).toMatchObject({ owned: true, first: [], firstLeft: [], tickets: 0 });
  });
});

describe('POST /v1/name/run (이용권 실행, 2026-11-24 무료 첫 설정 없앰)', () => {
  it('미구매: { tale } 도 { ticket } 도 변경권이 없으니 402 no_credit', async () => {
    const { env, deps } = setup();
    const a = await newAccount(env, deps);
    const r = await raw(env, 'POST', '/v1/name/run', { auth: a, body: { tale: 'unicorn' }, deps });
    expect(r.status).toBe(402);
    expect(r.json.error).toBe('no_credit');
    const t = await raw(env, 'POST', '/v1/name/run', { auth: a, body: { ticket: true }, deps });
    expect(t.status).toBe(402);
    expect(t.json.error).toBe('no_credit');
  });
  it('구매자도 출시 동화는 { tale } 로 새 실행을 만들지 못한다(first 가 늘지 않음), 변경권 실행은 된다', async () => {
    const { env, deps } = setup();
    const a = await newAccount(env, deps);
    await own(env, a);
    for (const tale of LAUNCH) {
      const r = await raw(env, 'POST', '/v1/name/run', { auth: a, body: { tale }, deps });
      expect(r.status, tale).toBe(402);
      expect(r.json.error).toBe('no_credit');
    }
    expect((await raw(env, 'GET', '/v1/name/quota', { auth: a, deps })).json).toMatchObject({ owned: true, first: [], firstLeft: [], tickets: 0, activeRun: null });
    const run = await ticketRun(env, a, deps);
    expect(run).toMatchObject({ kind: 'ticket', tales: [...ALL, 'home'] });
    expect((await raw(env, 'POST', '/v1/name/run', { auth: a, body: { tale: 'witch_candy' }, deps })).json).toMatchObject({ runId: run.runId, resumed: true });
    expect((await raw(env, 'GET', '/v1/name/quota', { auth: a, deps })).json).toMatchObject({ first: [], firstLeft: [], tickets: 0 });
  });
  it('미구매 + 변경권: 옛 만료 시각 이후에도 남은 동화와 미리 듣기를 쓴다', async () => {
    const { env, deps } = setup();
    const a = await newAccount(env, deps);
    setName(env, a, (n) => ({ ...n, tickets: 1 }));
    expect((await raw(env, 'POST', '/v1/name/line', { auth: a, body: { preview: true, ...LINE, lang: 'ko', names: NAMES }, deps })).status).toBe(200);
    const run = await raw(env, 'POST', '/v1/name/run', { auth: a, body: { ticket: true }, deps });
    expect(run.status).toBe(200);
    expect(run.json).toMatchObject({ kind: 'ticket', tales: [...ALL, 'home'] });
    const q = (await raw(env, 'GET', '/v1/name/quota', { auth: a, deps })).json;
    expect(q).toMatchObject({ owned: false, firstLeft: [], tickets: 0, activeRun: { runId: run.json.runId, kind: 'ticket' } });
    for (const lang of ['ko', 'en']) expect((await raw(env, 'POST', '/v1/name/line', { auth: a, body: { runId: run.json.runId, ...LINE, lang, names: NAMES }, deps })).status).toBe(200);
    expect((await raw(env, 'POST', '/v1/name/line', { auth: a, body: { preview: true, ...LINE, lang: 'ko', names: NAMES }, deps })).status).toBe(200); // 실행 중 미리 듣기
    // 실행 안의 동화로 { tale } 을 부르면 그 이용권 실행을 돌려받는다
    expect((await raw(env, 'POST', '/v1/name/run', { auth: a, body: { tale: 'unicorn' }, deps })).json).toMatchObject({ runId: run.json.runId, resumed: true });
    setName(env, a, (n) => ({ ...n, run: { ...n.run, exp: NOW - 1 } }));
    const later = (await raw(env, 'GET', '/v1/name/quota?perTale=1', { auth: a, deps })).json;
    expect(later.activeRun).toMatchObject({ runId: run.json.runId, expiresAt: null });
    expect(later.remaining).toMatchObject({ unicorn: 0, red_car: 1 });
    expect((await raw(env, 'POST', '/v1/name/line', { auth: a, body: { preview: true, ...LINE, lang: 'ko', names: NAMES }, deps })).status).toBe(200);
  });
  it('예전 첫 설정은 구매자 본래 범위에서만 이어 받는다', async () => {
    const { env, deps, clock } = setup();
    const a = await newAccount(env, deps);
    await own(env, a);
    const run = legacyFirstRun(env, a, ['unicorn', 'red_car']);
    let q = (await raw(env, 'GET', '/v1/name/quota', { auth: a, deps })).json;
    expect(q).toMatchObject({ first: ['unicorn', 'red_car'], firstLeft: [], tickets: 0, activeRun: { runId: run.runId, kind: 'first' } });
    expect((await raw(env, 'POST', '/v1/name/run', { auth: a, body: { tale: 'red_car' }, deps })).json).toMatchObject({ runId: run.runId, resumed: true });
    expect((await raw(env, 'POST', '/v1/name/run', { auth: a, body: { tale: 'kkultteok' }, deps })).status).toBe(402); // 실행 밖 동화는 새로 열지 않는다
    expect((await raw(env, 'POST', '/v1/name/line', { auth: a, body: { runId: run.runId, ...LINE, lang: 'ko', names: NAMES }, deps })).status).toBe(200);
    clock.t += 2 * 3600 * 1000;
    expect((await raw(env, 'POST', '/v1/name/run', { auth: a, body: { tale: 'unicorn' }, deps })).json.runId).toBe(run.runId);
    // 변경권 실행은 first 와 상관없이 네 편 모두
    expect((await ticketRun(env, a, deps)).tales).toEqual([...ALL, 'home']);
    q = (await raw(env, 'GET', '/v1/name/quota', { auth: a, deps })).json;
    expect(q).toMatchObject({ first: ['unicorn', 'red_car'], firstLeft: [], tickets: 0 });
  });
  it('구매를 잃은(환불) 계정의 예전 첫 설정 실행은 줄을 더 받지 못하고 이어 받기도 안 된다', async () => {
    const { env, deps } = setup();
    const a = await newAccount(env, deps);
    await own(env, a);
    const run = legacyFirstRun(env, a);
    const k = 'acct:' + a.accountId, rec = JSON.parse(env.ACCOUNTS.map.get(k));
    rec.state.owned = false;
    env.ACCOUNTS.map.set(k, JSON.stringify(rec));
    const r = await raw(env, 'POST', '/v1/name/line', { auth: a, body: { runId: run.runId, ...LINE, lang: 'ko', names: NAMES }, deps });
    expect(r.status).toBe(403);
    expect(r.json.error).toBe('not_owned');
    expect((await raw(env, 'POST', '/v1/name/run', { auth: a, body: { tale: 'unicorn' }, deps })).status).toBe(402);
  });
  it('요청 모양: tale 또는 ticket:true 하나만, 옛 {} 와 {backfill} 은 400', async () => {
    const { env, deps } = setup();
    const a = await newAccount(env, deps);
    await own(env, a);
    for (const body of [{}, { backfill: 'unicorn' }, { tale: 'nope' }, { tale: 'home' }, { tale: 3 }, { ticket: false }, { ticket: 'yes' }, { tale: 'unicorn', ticket: true }]) {
      const r = await raw(env, 'POST', '/v1/name/run', { auth: a, body, deps });
      expect(r.status, JSON.stringify(body)).toBe(400);
    }
    expect((await raw(env, 'GET', '/v1/name/quota', { auth: a, deps })).json.first).toEqual([]);
  });
  it('한 장으로 네 편 + home, 모두 쓴 뒤에만 다음 장을 연다', async () => {
    const { env, deps, clock } = setup();
    const a = await newAccount(env, deps);
    await own(env, a);
    setName(env, a, () => ({ first: [...ALL], tickets: 2 }));
    const r = await raw(env, 'POST', '/v1/name/run', { auth: a, body: { ticket: true }, deps });
    expect(r.status).toBe(200);
    expect(r.json).toMatchObject({ tales: [...ALL, 'home'], kind: 'ticket' });
    expect((await raw(env, 'GET', '/v1/name/quota', { auth: a, deps })).json).toMatchObject({ tickets: 1, first: ALL, firstLeft: [] });
    // 도는 중에 다시 눌러도 이용권을 또 쓰지 않는다
    const again = await raw(env, 'POST', '/v1/name/run', { auth: a, body: { ticket: true }, deps });
    expect(again.json).toMatchObject({ runId: r.json.runId, resumed: true });
    // 이용권 실행 안의 동화는 {tale} 로 불러도 같은 실행(첫 설정이 남아 있어도 아끼지 않는다)
    expect((await raw(env, 'POST', '/v1/name/run', { auth: a, body: { tale: 'red_car' }, deps })).json).toMatchObject({ runId: r.json.runId, resumed: true });
    expect((await raw(env, 'GET', '/v1/name/quota', { auth: a, deps })).json.tickets).toBe(1);
    // 다섯 편 모두 줄을 받을 수 있다
    for (const tale of ALL) {
      const l = NAME_LINES[tale].find((x) => x.ko);
      expect((await raw(env, 'POST', '/v1/name/line', { auth: a, body: { runId: r.json.runId, tale, id: l.id, lang: 'ko', names: NAMES }, deps })).status, tale).toBe(200);
    }
    expect((await raw(env, 'POST', '/v1/name/line', { auth: a, body: { runId: r.json.runId, tale: 'home', id: NAME_LINES.home[0].id, lang: 'ko', names: NAMES }, deps })).status).toBe(200);
    // 각 동화를 한 번씩 모두 써 두 번째 장을 연다
    clock.t += 49 * 3600 * 1000;
    const second = await raw(env, 'POST', '/v1/name/run', { auth: a, body: { ticket: true }, deps });
    expect(second.status).toBe(200);
    expect(second.json.runId).not.toBe(r.json.runId);
    clock.t += 49 * 3600 * 1000;
    const resumed = await raw(env, 'POST', '/v1/name/run', { auth: a, body: { ticket: true }, deps });
    expect(resumed.json).toMatchObject({ runId: second.json.runId, expiresAt: null, resumed: true });
    await raw(env, 'POST', '/v1/name/line', { auth: a, body: { runId: second.json.runId, ...LINE, lang: 'ko', names: NAMES }, deps });
    const none = await raw(env, 'POST', '/v1/name/run', { auth: a, body: { ticket: true, forTale: 'unicorn' }, deps });
    expect(none.status).toBe(402);
    expect(none.json.error).toBe('no_credit');
  });
  it('이용권 실행 중 { tale } 은 그 실행을 돌려받는다(first 를 쓰지 않음)', async () => {
    const { env, deps } = setup();
    const a = await newAccount(env, deps);
    await own(env, a);
    setName(env, a, () => ({ first: ['unicorn'], tickets: 1 }));
    const t = (await raw(env, 'POST', '/v1/name/run', { auth: a, body: { ticket: true }, deps })).json;
    const f = (await raw(env, 'POST', '/v1/name/run', { auth: a, body: { tale: 'kkultteok' }, deps })).json;
    expect(f.runId).toBe(t.runId);
    expect(nameState(JSON.parse(env.ACCOUNTS.map.get('acct:' + a.accountId))).first).toEqual(['unicorn']); // 첫 설정은 쓰지 않았다
  });
  it('서버 전체 하루 상한을 넘으면 503 busy, 아무것도 소모하지 않는다', async () => {
    const { env, deps } = setup({ NAME_DAILY_LINE_CAP: '20' });
    const a = await newAccount(env, deps);
    await own(env, a);
    setName(env, a, () => ({ first: [], tickets: 1 }));
    const r = await raw(env, 'POST', '/v1/name/run', { auth: a, body: { ticket: true }, deps });
    expect(r.status).toBe(503);
    expect(r.json.error).toBe('busy');
    expect((await raw(env, 'GET', '/v1/name/quota', { auth: a, deps })).json).toMatchObject({ first: [], tickets: 1 });
  });
  it('옛 기록 이전: 생성한 적 있으면 first = covered(읽기만), 이용권은 남은 장수로, firstLeft 는 언제나 빈 목록', async () => {
    const { env, deps } = setup();
    const a = await newAccount(env, deps);
    await own(env, a);
    setName(env, a, () => ({ used: 1, tickets: 0, covered: ['unicorn', 'red_car'], run: { id: 'r'.repeat(22), tales: [...ALL, 'home'], exp: NOW + 3600 * 1000 } }));
    let q = (await raw(env, 'GET', '/v1/name/quota', { auth: a, deps })).json;
    expect(q).toMatchObject({ first: ['unicorn', 'red_car'], firstLeft: [], tickets: 0 });
    expect(q.activeRun).toMatchObject({ runId: 'r'.repeat(22), kind: 'ticket' });
    // 이전 뒤 줄 받기·쓰기가 새 형식으로 저장된다
    expect((await raw(env, 'POST', '/v1/name/line', { auth: a, body: { runId: 'r'.repeat(22), ...LINE, lang: 'ko', names: NAMES }, deps })).status).toBe(200);
    // 미리 듣기로 기록을 한 번 쓰면 새 형식(first)으로 저장되고 옛 필드는 없어진다
    await raw(env, 'POST', '/v1/name/line', { auth: a, body: { preview: true, ...LINE, lang: 'ko', names: NAMES }, deps });
    const saved = JSON.parse(env.ACCOUNTS.map.get('acct:' + a.accountId)).name;
    expect(saved).toMatchObject({ first: ['unicorn', 'red_car'], tickets: 0 });
    expect(saved).not.toHaveProperty('used');
    expect(saved.covered).toEqual(['unicorn', 'red_car']); // 2026-11-24 covered 는 새 형식에서 '실행 대상이던 동화' 뜻으로 남는다
    // 이용권 산 누계 3장·실행 2번(포함 1회 + 이용권 1장) → 남은 2장
    const b = await newAccount(env, deps);
    await own(env, b);
    setName(env, b, () => ({ used: 2, tickets: 3, covered: ALL }));
    expect((await raw(env, 'GET', '/v1/name/quota', { auth: b, deps })).json).toMatchObject({ tickets: 2, firstLeft: [] });
    // 한 번도 안 한 계정도 무료 첫 설정은 없다
    const c = await newAccount(env, deps);
    await own(env, c);
    expect((await raw(env, 'GET', '/v1/name/quota', { auth: c, deps })).json).toMatchObject({ first: [], firstLeft: [], tickets: 0 });
  });
});

describe('아이 이름 변경권 한 장으로 기한 없이 동화별 한 번', () => {
  const year = 365 * 86400000;
  const change = { tale: 'unicorn', changeKey: 'a'.repeat(48), names: NAMES };
  const pass = { ticket: true, perTale: true };
  async function account() {
    const { env, clock, deps } = setup();
    const auth = await newAccount(env, deps);
    setName(env, auth, () => ({ first: [], tickets: 2 }));
    const run = body => raw(env, 'POST', '/v1/name/run', { auth, body, deps });
    const line = body => raw(env, 'POST', '/v1/name/line', { auth, body: { ...LINE, lang: 'ko', ...body }, deps });
    const quota = async () => (await raw(env, 'GET', '/v1/name/quota?perTale=1', { auth, deps })).json;
    return { env, auth, clock, deps, run, line, quota };
  }

  it('1.0 화면과 새 앱에서 같은 변경권을 쓸 때 남은 횟수와 녹음 ID를 보존한다', async () => {
    const { env, auth, deps, clock, run, line, quota } = await account();
    const ticket = (await run(pass)).json;
    const recording = (await run(change)).json;
    clock.t += year;
    const old = (await raw(env, 'GET', '/v1/name/quota', { auth, deps })).json;
    expect(Date.parse(old.activeRun.expiresAt)).toBeGreaterThan(clock.t);
    expect((await quota()).activeRun.expiresAt).toBeNull();
    const legacy = (await run({ ticket: true })).json;
    expect(legacy.resumed).toBe(true);
    expect(legacy.runId).not.toBe(ticket.runId);
    expect((await line({ runId: legacy.runId, names: NAMES })).status).toBe(402);
    expect((await line({ runId: legacy.runId, tale: 'red_car', id: NAME_LINES.red_car[0].id, names: { B: '하루' } })).status).toBe(200);
    expect((await line({ ...change, runId: recording.runId })).status).toBe(200);
    expect(await quota()).toMatchObject({ tickets: 1, remaining: { unicorn: 0, red_car: 0, kkultteok: 1 } });
  });

  it('미리 듣기와 확정 재시도는 무료다. 1년 뒤에도 다른 동화를 바꾸고 같은 설정을 이어 받는다', async () => {
    const { env, clock, run, line, quota } = await account();
    const activation = (await run(pass)).json;
    expect((await run(pass)).json).toMatchObject({ resumed: true, runId: activation.runId });
    expect((await line({ preview: true, names: NAMES })).status).toBe(200);
    expect(await quota()).toMatchObject({ tickets: 1, remaining: { unicorn: 1 } });
    expect((await line({ runId: activation.runId, names: NAMES })).status).toBe(404);
    const { runId } = (await run(change)).json;
    const download = { ...change, runId };
    expect((await run(change)).json).toMatchObject({ resumed: true, runId });
    expect((await run({ ...change, changeKey: 'b'.repeat(48), previous: runId })).status).toBe(402);
    expect((await line({ ...download, names: { A: '하늘' } })).status).toBe(404);
    expect((await line({ ...download, look: { A: 'b' } })).status).toBe(404);
    expect((await line({ ...download, changeKey: undefined })).status).toBe(404);
    for (const expected of [200, 200, 429]) expect((await line(download)).status).toBe(expected);
    clock.t += year;
    expect((await line(download)).status).toBe(200);
    expect((await run({ tale: 'red_car', changeKey: 'c'.repeat(48), look: { B: 'g' } })).status).toBe(200);
    expect((await quota()).remaining).toEqual({ unicorn: 0, red_car: 0, witch_candy: 1, kkultteok: 1 });
    const saved = JSON.stringify([...env.ACCOUNTS.map]);
    for (const secret of [change.changeKey, NAMES.A, NAMES.A_en]) expect(saved).not.toContain(secret);
  });

  it('새 변경권은 남은 횟수에 합산한다. 이전 설정의 늦은 응답이나 중복 요청으로 두 번 줄지 않는다', async () => {
    const { run, line, quota } = await account();
    await run(pass);
    const first = (await run(change)).json.runId;
    const again = { ...pass, forTale: 'unicorn' };
    expect((await run(again)).status).toBe(200);
    expect((await run(again)).json.resumed).toBe(true);
    expect(await quota()).toMatchObject({ tickets: 0, remaining: { unicorn: 1, red_car: 2, kkultteok: 2, witch_candy: 2 } });
    expect((await line({ ...change, runId: first })).status).toBe(200);
    const next = { ...change, changeKey: 'd'.repeat(48), names: { A: '도윤' } };
    expect((await run(next)).status).toBe(404);
    expect((await run({ ...next, previous: first })).status).toBe(200);
    expect((await line({ ...change, runId: first })).status).toBe(404);
    const car = { tale: 'red_car', names: { B: '소라' }, changeKey: 'e'.repeat(48) };
    const carId = (await run(car)).json.runId;
    expect((await run({ ...car, changeKey: 'f'.repeat(48) })).status).toBe(404);
    expect((await quota()).remaining.red_car).toBe(1);
    expect((await run({ ...car, changeKey: 'f'.repeat(48), previous: carId, names: { B: '하루' } })).status).toBe(200);
    expect((await run(car)).status).toBe(402);
    expect((await quota()).remaining).toEqual({ unicorn: 0, red_car: 0, kkultteok: 2, witch_candy: 2 });
  });

  it('사탕 마녀와 홈 녹음에는 한 번만 쓴다. 잘못된 요청은 횟수를 쓰지 않는다', async () => {
    const { run, line, quota } = await account();
    await run(pass);
    const witch = { ...change, tale: 'witch_candy' };
    for (const bad of [{ changeKey: 'x' }, { names: {} }, { look: { A: 'x' } }, { tale: 'home' }, { tale: 'xmas_tree' }]) {
      expect((await run({ ...witch, ...bad })).status).toBe(400);
    }
    const { runId, tales } = (await run(witch)).json;
    expect(tales).toEqual(['witch_candy', 'home']);
    for (const tale of tales) {
      expect((await line({ ...witch, runId, tale, id: NAME_LINES[tale][0].id })).status).toBe(200);
    }
    expect((await quota()).remaining).toEqual({ unicorn: 1, red_car: 1, kkultteok: 1, witch_candy: 0 });
  });

  it('이전 변경권에서 녹음을 받은 동화만 사용 처리하고 서버 기록이 지워진 뒤에도 유지한다', async () => {
    const { env, auth, run, quota } = await account();
    const id = 'x'.repeat(22);
    setName(env, auth, () => ({ first: [], tickets: 0, run: { id, kind: 'ticket', exp: NOW - 1, tales: [...ALL, 'home'] } }));
    const key = 'nl:' + id + ':home:' + NAME_LINES.home[0].id + ':ko:0';
    await env.ACCOUNTS.put(key, '1');
    expect(await quota()).toMatchObject({ remaining: { witch_candy: 0, unicorn: 1 }, changes: { witch_candy: id } });
    await env.ACCOUNTS.delete(key);
    expect((await run({ ...change, tale: 'witch_candy', previous: id })).status).toBe(402);
    expect((await run(change)).status).toBe(200);
    expect((await quota()).remaining).toEqual({ unicorn: 0, red_car: 1, kkultteok: 1, witch_candy: 0 });
  });

  it('계정을 연결하면 두 계정의 남은 장수와 동화별 횟수를 각각 더한다', async () => {
    const { env, deps, auth, run, quota } = await account();
    await run(pass);
    const first = (await run(change)).json.runId;
    const other = await newAccount(env, deps);
    await ticketRun(env, other, deps);
    const code = (await call(env, 'POST', '/v1/link/create', { auth, deps, body: {} })).json.code;
    expect((await call(env, 'POST', '/v1/link/redeem', { auth: other, deps, body: { code } })).status).toBe(200);
    expect(await quota()).toMatchObject({ tickets: 1, remaining: { unicorn: 1, red_car: 2, kkultteok: 2, witch_candy: 2 }, changes: { unicorn: first } });
  });

  it('다른 날에 서버 한도가 차면 횟수를 남겨 두고 같은 설정으로 나중에 이어 받는다', async () => {
    const { env, clock, run, line, quota } = await account();
    await run(pass);
    clock.t += year;
    env.NAME_DAILY_LINE_CAP = '1';
    expect((await run(change)).status).toBe(503);
    expect((await quota()).remaining.unicorn).toBe(1);
    delete env.NAME_DAILY_LINE_CAP;
    const { runId } = (await run(change)).json;
    clock.t += year;
    env.NAME_DAILY_LINE_CAP = '1';
    expect((await line({ ...change, runId })).status).toBe(200);
    expect((await line({ ...change, runId })).status).toBe(503);
    clock.t += 86400000;
    expect((await line({ ...change, runId })).status).toBe(200);
    expect((await quota()).remaining.unicorn).toBe(0);
  });

  it('미리 듣기가 늦게 끝나도 그 사이에 확정한 변경 횟수를 되돌리지 않는다', async () => {
    const { deps, run, line, quota } = await account();
    await run(pass);
    const fetch = deps.fetch;
    deps.fetch = async (...args) => {
      expect((await run(change)).status).toBe(200);
      return fetch(...args);
    };
    expect((await line({ preview: true, names: NAMES })).status).toBe(200);
    expect(await quota()).toMatchObject({ remaining: { unicorn: 0 }, previewsLeftToday: 9 });
  });
});

describe('POST /v1/name/line', () => {
  it('mp3 를 돌려주고 ElevenLabs 에는 템플릿 값 그대로 보낸다', async () => {
    const { env, deps, fetch } = setup();
    const a = await newAccount(env, deps);
    await own(env, a);
    const run = await ticketRun(env, a, deps);
    const r = await raw(env, 'POST', '/v1/name/line', { auth: a, body: { runId: run.runId, ...LINE, lang: 'ko', piece: 0, names: NAMES }, deps, origin: 'capacitor://localhost' });
    expect(r.status).toBe(200);
    expect(r.headers.get('content-type')).toBe('audio/mpeg');
    expect(r.headers.get('x-name-version')).toBe(NAME_LINES_VERSION);
    expect(r.headers.get('access-control-expose-headers')).toContain('x-name-version');
    expect(r.bytes.length).toBe(500);
    const line = NAME_LINES.unicorn[0];
    const c = fetch.calls[0];
    expect(c.url).toBe(`https://api.elevenlabs.io/v1/text-to-speech/${line.ko.voice}?output_format=mp3_44100_128&enable_logging=false`);
    expect(c.headers['xi-api-key']).toBe(KEY);
    // 이름 조각만 보낸다. 말투 태그는 앞 문맥(previous_text), 뒤 조각 글은 next_text(차감 없음)
    expect(line.ko.n).toBe(0);
    expect(c.body).toEqual({ text: '언덕 위에 서아가', model_id: 'eleven_v4', voice_settings: line.ko.settings, previous_text: line.ko.tag, next_text: '서 있어요. 하늘을 올려다보고 있어요.' });
    expect(line.ko.tag.startsWith('[')).toBe(true);
  });
  it('look: 대명사 줄은 서버가 녹음하지 않고(앱 묶음 두 벌), 이름 줄의 문맥 대명사는 모습대로, 잘못된 값은 400, 저장 안 함', async () => {
    const { env, deps, fetch } = setup();
    const a = await newAccount(env, deps);
    await own(env, a);
    const run = await ticketRun(env, a, deps);
    const pron = NAME_LINES.witch_candy.find((x) => x.tplEn.startsWith('{A_g:He/She} melted'));
    expect(pron.ko).toBeNull();
    for (const body of [{ runId: run.runId, tale: 'witch_candy', id: pron.id, lang: 'en', names: { A_en: 'Seoa' }, look: { A: 'b' } }, { preview: true, tale: 'witch_candy', id: pron.id, lang: 'en', names: {} }]) {
      expect((await raw(env, 'POST', '/v1/name/line', { auth: a, body, deps })).status).toBe(400);
    }
    expect(fetch.calls.length).toBe(0);
    const l = NAME_LINES.witch_candy[0]; // Dahyun ‖ and {A_g:his/her} friends …
    expect(l.enRec.pieces[1].tpl).toMatch(/\{A_g:his\/her\}/);
    const send = (look) => raw(env, 'POST', '/v1/name/line', { auth: a, body: { preview: true, tale: 'witch_candy', id: l.id, lang: 'en', piece: l.enRec.n, names: { A_en: 'Seoa' }, ...(look === undefined ? {} : { look }) }, deps });
    expect((await send({ A: 'b' })).status).toBe(200);
    expect(fetch.calls[0].body).toMatchObject({ text: 'Seoa', language_code: 'en' });
    expect(fetch.calls[0].body.next_text).toMatch(/^and his friends/);
    expect((await send({ A: 'g' })).status).toBe(200);
    expect(fetch.calls[1].body.next_text).toMatch(/^and her friends/);
    for (const bad of [{ A: 'boy' }, { A: 'x' }, { D: 'b' }, 'b', ['b']]) {
      const r = await send(bad);
      expect(r.status, JSON.stringify(bad)).toBe(400);
      expect(r.json.error).toBe('look_invalid');
    }
    expect(fetch.calls.length).toBe(2);
    const dump = [...env.ACCOUNTS.map.values()].join('\n');
    expect(dump).not.toMatch(/"look"|"A":"b"/);
  });
  it('통째 줄(구름 공장 이름 셋)은 줄 전체를 문맥 없이, 조각 번호가 다르면 400', async () => {
    const { env, deps, fetch } = setup();
    const a = await newAccount(env, deps);
    await own(env, a);
    const run = await ticketRun(env, a, deps);
    const l = NAME_LINES.kkultteok.find((x) => x.key.startsWith('다현이는 성큼성큼'));
    expect(l.ko.whole).toBe(true);
    const r = await raw(env, 'POST', '/v1/name/line', { auth: a, body: { runId: run.runId, tale: 'kkultteok', id: l.id, lang: 'ko', piece: l.ko.n, names: { A: '서아', B: '지민', C: '하늘' } }, deps });
    expect(r.status).toBe(200);
    expect(fetch.calls[0].body).toEqual({ text: '서아는 성큼성큼, 지민이는 씩씩하게, 하늘이는 아장아장 따라가요.', model_id: 'eleven_v4', voice_settings: l.ko.settings });
    const bad = await raw(env, 'POST', '/v1/name/line', { auth: a, body: { runId: run.runId, tale: 'kkultteok', id: l.id, lang: 'ko', piece: 3, names: { A: '서아' } }, deps });
    expect(bad.status).toBe(400);
    // 나눈 줄: 다른 배역 조각(K, "퐁!")도 앞 문맥으로
    const k = NAME_LINES.kkultteok.find((x) => x.key.startsWith('"퐁!"'));
    await raw(env, 'POST', '/v1/name/line', { auth: a, body: { runId: run.runId, tale: 'kkultteok', id: k.id, lang: 'ko', piece: k.ko.n, names: { C: '하늘' } }, deps });
    expect(fetch.calls[1].body).toMatchObject({ text: '하늘이가', previous_text: '"퐁!"', next_text: '따라 해요.' });
  });
  it('옛 앱 호환: 조각 번호(piece) 없는 요청은 줄 전체(말투 태그 + 이름·고정 조각 글, 다른 배역 조각 제외)를 녹음한다', async () => {
    const { env, deps, fetch } = setup();
    const a = await newAccount(env, deps);
    await own(env, a);
    const run = await ticketRun(env, a, deps);
    const l = NAME_LINES.red_car[0];
    expect(l.ko.whole).toBe(false);
    const r = await raw(env, 'POST', '/v1/name/line', { auth: a, body: { runId: run.runId, tale: 'red_car', id: l.id, lang: 'ko', names: { B: '서아' } }, deps });
    expect(r.status).toBe(200);
    expect(fetch.calls[0].body).toEqual({ text: l.ko.tag + ' 서아는 빨간 자동차를 참 좋아했어요.', model_id: 'eleven_v4', voice_settings: l.ko.settings });
    // 미리 듣기도 같은 규칙, 대명사 줄(이름 조각 없음)은 옛 앱도 요청하지 않아(langs 에 없음) 400
    const pv = await raw(env, 'POST', '/v1/name/line', { auth: a, body: { preview: true, tale: 'red_car', id: l.id, lang: 'ko', names: { B: '서아' } }, deps });
    expect(pv.status).toBe(200);
    expect(fetch.calls[1].body.text).toBe(fetch.calls[0].body.text);
    const pron = NAME_LINES.witch_candy.find((x) => x.tplEn.startsWith('{A_g:He/She} melted'));
    expect((await raw(env, 'POST', '/v1/name/line', { auth: a, body: { preview: true, tale: 'witch_candy', id: pron.id, lang: 'en', names: {} }, deps })).status).toBe(400);
  });
  it('look 이 든 한국어 줄은 영향 없음(성별 단어 없음), 구름 공장 아이 목소리는 표대로(지금은 원래 목소리)', async () => {
    const { env, deps, fetch } = setup();
    const a = await newAccount(env, deps);
    await own(env, a);
    const l = NAME_LINES.kkultteok.find((x) => x.ko && x.ko.look) || NAME_LINES.kkultteok.find((x) => x.ko); // 아이 목소리 줄이 없으면(2026-11-07) 아무 한국어 줄로 같은 규칙을 본다
    const send = (look) => raw(env, 'POST', '/v1/name/line', { auth: a, body: { preview: true, tale: 'kkultteok', id: l.id, lang: 'ko', names: NAMES, look }, deps });
    await send({ A: 'b', B: 'g', C: 'b' });
    await send({ A: 'g', B: 'b', C: 'b' });
    expect(fetch.calls[0].body.text).toBe(fetch.calls[1].body.text);
    expect(fetch.calls[0].url).toBe(fetch.calls[1].url); // 같은 목소리
    expect(fetch.calls[0].url).toContain('/text-to-speech/' + l.ko.voice + '?');
  });
  it('영어: 이름이 없으면 녹음에 쓴 발음 표기(Ee-hyun), 있으면 그 이름', async () => {
    const { env, deps, fetch } = setup();
    const a = await newAccount(env, deps);
    await own(env, a);
    const run = await ticketRun(env, a, deps);
    const l = NAME_LINES.red_car.find((x) => x.enRec && x.enRec.orig.B_en);
    await raw(env, 'POST', '/v1/name/line', { auth: a, body: { runId: run.runId, tale: 'red_car', id: l.id, lang: 'en', names: { B: '지민' } }, deps });
    expect(fetch.calls[0].body.text).toContain('Ee-hyun');
    await raw(env, 'POST', '/v1/name/line', { auth: a, body: { preview: true, tale: 'red_car', id: l.id, lang: 'en', names: { B_en: 'Jimin' } }, deps });
    expect(fetch.calls[1].body.text).toContain('Jimin');
    expect(fetch.calls[1].body.text).not.toContain('hyun');
  });
  it('확정한 동화만 녹음, 한도는 언어와 날짜별로 분리하고 실행은 만료되지 않는다', async () => {
    const { env, deps, clock } = setup();
    const a = await newAccount(env, deps);
    await own(env, a);
    await ticketRun(env, a, deps);
    const changeKey = 'a'.repeat(48);
    const { json: run } = await raw(env, 'POST', '/v1/name/run', { auth: a, body: { tale: 'unicorn', changeKey, names: NAMES }, deps });
    const body = { runId: run.runId, changeKey, ...LINE, lang: 'ko', names: NAMES };
    expect((await raw(env, 'POST', '/v1/name/line', { auth: a, body: { ...body, runId: 'x'.repeat(22) }, deps })).status).toBe(404);
    expect((await raw(env, 'POST', '/v1/name/line', { auth: a, body: { ...body, id: 'nope' }, deps })).status).toBe(400);
    expect((await raw(env, 'POST', '/v1/name/line', { auth: a, body: { ...body, lang: 'ja' }, deps })).status).toBe(400);
    // 이름이 영어에만 있는 줄의 한국어는 만들 것이 없다
    const enOnly = NAME_LINES.red_car.find((x) => !x.ko);
    expect((await raw(env, 'POST', '/v1/name/line', { auth: a, body: { ...body, tale: 'red_car', id: enOnly.id }, deps })).status).toBe(400);
    // 줄·언어마다 2번까지
    expect((await raw(env, 'POST', '/v1/name/line', { auth: a, body, deps })).status).toBe(200);
    expect((await raw(env, 'POST', '/v1/name/line', { auth: a, body, deps })).status).toBe(200);
    const third = await raw(env, 'POST', '/v1/name/line', { auth: a, body, deps });
    expect(third.status).toBe(429);
    expect(third.json.error).toBe('quota_exceeded');
    expect((await raw(env, 'POST', '/v1/name/line', { auth: a, body: { ...body, lang: 'en' }, deps })).status).toBe(200); // 다른 언어는 따로
    // 며칠이 지나도 같은 설정을 이어 받는다
    clock.t += 48 * 3600 * 1000 + 1;
    const exp = await raw(env, 'POST', '/v1/name/line', { auth: a, body: { ...body, lang: 'en' }, deps });
    expect(exp.status).toBe(200);
    expect((await raw(env, 'POST', '/v1/name/line', { auth: a, body, deps })).status).toBe(200);
  });
  it('ElevenLabs 실패는 502 tts_failed, 한도를 세지 않는다', async () => {
    const { env, deps } = setup();
    deps.fetch = fakeEleven(() => new Response('{"detail":"boom"}', { status: 500 }));
    const a = await newAccount(env, deps);
    await own(env, a);
    const run = await ticketRun(env, a, deps);
    const body = { runId: run.runId, ...LINE, lang: 'ko', names: NAMES };
    const r = await raw(env, 'POST', '/v1/name/line', { auth: a, body, deps });
    expect(r.status).toBe(502);
    expect(r.json.error).toBe('tts_failed');
    expect(env.ACCOUNTS.keys().filter((k) => k.startsWith('nl:'))).toHaveLength(0);
    expect((await raw(env, 'GET', '/v1/name/quota', { auth: a, deps })).json).toMatchObject({ first: [], tickets: 0 }); // 변경권은 실행을 만들 때 쓴다(줄 실패와 무관)
  });
  it('키가 없으면 502', async () => {
    const { env, deps } = setup({ ELEVENLABS_API_KEY: '' });
    const a = await newAccount(env, deps);
    await own(env, a);
    const r = await raw(env, 'POST', '/v1/name/line', { auth: a, body: { preview: true, ...LINE, lang: 'ko', names: NAMES }, deps });
    expect(r.status).toBe(502);
  });
  it('zero retention 을 요금제가 거절하면 옵션을 빼고 다시 보낸다', async () => {
    const { env, deps } = setup();
    deps.fetch = fakeEleven((url) => (url.includes('enable_logging=false') ? new Response('{"detail":{"status":"invalid_request","message":"enable_logging=false is only available for enterprise customers"}}', { status: 403 }) : null));
    const a = await newAccount(env, deps);
    await own(env, a);
    const r = await raw(env, 'POST', '/v1/name/line', { auth: a, body: { preview: true, ...LINE, lang: 'ko', names: NAMES }, deps });
    expect(r.status).toBe(200);
    expect(deps.fetch.calls.map((c) => c.url.includes('enable_logging'))).toEqual([true, false]);
  });
  describe('생성 기록(History) 삭제', () => {
    const withId = (id) => (url, init) => (init.method === 'POST' ? new Response(new Uint8Array(500).fill(7), { status: 200, headers: { 'content-type': 'audio/mpeg', ...(id ? { 'history-item-id': id } : {}) } }) : null);
    async function go(deps, env) {
      const a = await newAccount(env, deps);
      await own(env, a);
      return raw(env, 'POST', '/v1/name/line', { auth: a, body: { preview: true, ...LINE, lang: 'ko', names: NAMES }, deps });
    }
    it('헤더가 있으면 그 id 로 DELETE 를 부른다(waitUntil 로)', async () => {
      const { env, deps } = setup();
      const pending = [];
      deps.waitUntil = (p) => pending.push(p);
      deps.fetch = fakeEleven(withId('hist_abc-123'));
      const r = await go(deps, env);
      expect(r.status).toBe(200);
      await Promise.all(pending);
      expect(pending).toHaveLength(1);
      const del = deps.fetch.calls.filter((c) => c.method === 'DELETE');
      expect(del).toHaveLength(1);
      expect(del[0].url).toBe('https://api.elevenlabs.io/v1/history/hist_abc-123');
      expect(del[0].headers['xi-api-key']).toBe(KEY);
      expect(deps.fetch.calls.find((c) => c.method === 'POST').url).toContain('enable_logging=false');
    });
    it('DELETE 가 404(기록이 아직 없음)면 잠깐 뒤 다시 지운다', async () => {
      _setHistoryRetryDelays([0, 0]);
      try {
        const { env, deps } = setup();
        const pending = [];
        deps.waitUntil = (p) => pending.push(p);
        let dels = 0;
        deps.fetch = fakeEleven((url, init) => (init.method === 'DELETE' ? new Response('{}', { status: ++dels < 2 ? 404 : 200 }) : withId('h404')(url, init)));
        expect((await go(deps, env)).status).toBe(200);
        await Promise.all(pending);
        expect(deps.fetch.calls.filter((c) => c.method === 'DELETE')).toHaveLength(2);
        // 계속 404 면 정해진 횟수(1 + 2)만 하고 멈춘다
        dels = -100;
        const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
        deps.fetch = fakeEleven((url, init) => (init.method === 'DELETE' ? new Response('{}', { status: 404 }) : withId('h404')(url, init)));
        pending.length = 0;
        expect((await go(deps, env)).status).toBe(200);
        await Promise.all(pending);
        spy.mockRestore();
        expect(deps.fetch.calls.filter((c) => c.method === 'DELETE')).toHaveLength(3);
      } finally {
        _setHistoryRetryDelays([1500, 4000]);
      }
    });
    it('헤더가 없으면 DELETE 를 부르지 않는다', async () => {
      const { env, deps } = setup();
      deps.fetch = fakeEleven(withId(null));
      const r = await go(deps, env);
      expect(r.status).toBe(200);
      expect(deps.fetch.calls.filter((c) => c.method === 'DELETE')).toHaveLength(0);
    });
    it('DELETE 가 실패(응답 오류·네트워크)해도 200 이고 이름·키를 로그에 쓰지 않는다', async () => {
      for (const mode of ['500', 'throw']) {
        const { env, deps } = setup();
        const logs = [];
        const spy = vi.spyOn(console, 'error').mockImplementation((...a) => logs.push(a.join(' ')));
        deps.fetch = vi.fn(async (url, init) => {
          if (init.method === 'DELETE') {
            if (mode === 'throw') throw new Error('net ' + KEY);
            return new Response('no', { status: 500 });
          }
          return withId('h1')(url, init);
        });
        const r = await go(deps, env);
        spy.mockRestore();
        expect(r.status).toBe(200);
        expect(deps.fetch.mock.calls.filter((c) => c[1].method === 'DELETE')).toHaveLength(1);
        expect(logs.join('\n')).not.toContain(KEY);
        expect(logs.join('\n')).toMatch(/history delete/);
      }
    });
  });
  it('미리 듣기: 구매 필요, 하루 10회', async () => {
    const { env, deps, clock } = setup();
    const a = await newAccount(env, deps);
    const body = { preview: true, ...LINE, lang: 'ko', names: NAMES };
    expect((await raw(env, 'POST', '/v1/name/line', { auth: a, body, deps })).status).toBe(403);
    await own(env, a);
    for (let i = 0; i < 10; i++) expect((await raw(env, 'POST', '/v1/name/line', { auth: a, body, deps })).status).toBe(200);
    const over = await raw(env, 'POST', '/v1/name/line', { auth: a, body, deps });
    expect(over.status).toBe(429);
    expect(over.json.error).toBe('quota_exceeded');
    expect((await raw(env, 'GET', '/v1/name/quota', { auth: a, deps })).json).toMatchObject({ previewsLeftToday: 0, first: [], firstLeft: [], tickets: 0 }); // 이용권과 별개
    clock.t += 24 * 3600 * 1000;
    expect((await raw(env, 'POST', '/v1/name/line', { auth: a, body, deps })).status).toBe(200);
  });
  it('형식·금칙어·본문 크기', async () => {
    const { env, deps } = setup();
    const a = await newAccount(env, deps);
    await own(env, a);
    const base = { preview: true, ...LINE, lang: 'ko' };
    expect((await raw(env, 'POST', '/v1/name/line', { auth: a, body: { ...base, names: { A: '서아아아아' } }, deps })).json.error).toBe('name_invalid');
    expect((await raw(env, 'POST', '/v1/name/line', { auth: a, body: { ...base, names: { A_en: '서아' } }, deps })).json.error).toBe('name_invalid');
    expect((await raw(env, 'POST', '/v1/name/line', { auth: a, body: { ...base, names: { A: '병신' } }, deps })).json.error).toBe('name_banned');
    expect((await raw(env, 'POST', '/v1/name/line', { auth: a, body: { ...base, names: { E: '서아' } }, deps })).json.error).toBe('bad_request');
    const big = await raw(env, 'POST', '/v1/name/line', { auth: a, rawBody: JSON.stringify({ ...base, names: NAMES, pad: 'x'.repeat(1100) }), deps });
    expect(big.status).toBe(400);
    expect(big.json.error).toBe('bad_request');
    expect(env.ACCOUNTS.keys().some((k) => k.startsWith('nglob:'))).toBe(false); // 거절된 요청은 아무것도 쓰지 않음
  });
});

describe('POST /v1/name/check', () => {
  it('금칙어·형식', async () => {
    const { env, deps } = setup();
    const a = await newAccount(env, deps);
    expect((await raw(env, 'POST', '/v1/name/check', { auth: a, body: { names: { A: '서아', A_en: 'Seoa', D: '초코' } }, deps })).json).toEqual({ ok: true, errors: {} });
    expect((await raw(env, 'POST', '/v1/name/check', { auth: a, body: { names: { A: '서아' }, look: { A: 'b', C: 'g' } }, deps })).json).toEqual({ ok: true, errors: {} });
    expect((await raw(env, 'POST', '/v1/name/check', { auth: a, body: { names: {}, look: { A: 'boy' } }, deps })).json).toEqual({ ok: false, errors: { look: 'invalid' } });
    const r = await raw(env, 'POST', '/v1/name/check', { auth: a, body: { names: { A: '씨발이', A_en: 'Fucker', B: 'abc', C_en: 'Killian', D_en: 'Ass' } }, deps });
    expect(r.json).toEqual({ ok: false, errors: { A: 'banned', A_en: 'banned', B: 'invalid', D_en: 'banned' } });
    expect(isBanned('Grape', 'en')).toBe(false);
    expect(isBanned('똥', 'ko')).toBe(true);
    expect(isBanned('똥강아지', 'ko')).toBe(false);
  });
});

describe('아이 이름 변경권(1.99) 영수증', () => {
  let chain;
  beforeAll(async () => { chain = await makeChain(); });
  const rename = (tx) => goodPayload({ productId: 'com.papertale.theater.rename', transactionId: tx, originalTransactionId: tx, type: 'Consumable' });

  it('미구매도 +1(owned 는 false 그대로), 같은 거래는 한 번만, 다른 계정은 422', async () => {
    const { env, deps } = setup({ APPLE_ROOT_CA_G3_PEM: undefined });
    env.APPLE_ROOT_CA_G3_PEM = chain.rootPem;
    const clock2 = { t: Date.UTC(2026, 9, 27, 12) };
    const d = { ...deps, now: () => clock2.t };
    const a = await newAccount(env, d);
    const jws1 = await signTransaction(chain, rename('2000000000000001'));
    const ok = await call(env, 'POST', '/v1/receipt/apple', { auth: a, body: { signedTransaction: jws1 }, deps: d });
    expect(ok.status).toBe(200);
    expect(ok.json.owned).toBe(false); // 이용권은 전체 구매를 열지 않는다(앱이 owned 로 잠금을 풀지 않게)
    expect(ok.json.state.owned).toBe(false);
    expect(ok.json.quota).toMatchObject({ owned: false, tickets: 1, firstLeft: [] });
    // 전체 구매(unlockall) 뒤에는 이용권 +1(2026-11-24 포함분). 동화마다 첫 설정은 없다
    expect((await call(env, 'POST', '/v1/receipt/apple', { auth: a, body: { signedTransaction: await signTransaction(chain, goodPayload()) }, deps: d })).json.owned).toBe(true);
    expect((await raw(env, 'GET', '/v1/name/quota', { auth: a, deps: d })).json).toMatchObject({ owned: true, tickets: 2, firstLeft: [] });
    const dup = await call(env, 'POST', '/v1/receipt/apple', { auth: a, body: { signedTransaction: jws1 }, deps: d });
    expect(dup.status).toBe(200);
    expect(dup.json.duplicate).toBe(true);
    expect(dup.json.owned).toBe(true);
    expect(dup.json.quota.tickets).toBe(2);
    // 다른 계정(구매자)이 같은 거래를 쓰면 거절
    const b = await newAccount(env, d);
    await call(env, 'POST', '/v1/receipt/apple', { auth: b, body: { signedTransaction: await signTransaction(chain, goodPayload()) }, deps: d });
    expect((await call(env, 'POST', '/v1/receipt/apple', { auth: b, body: { signedTransaction: jws1 }, deps: d })).status).toBe(422);
    // 새 거래는 또 +1
    const two = await call(env, 'POST', '/v1/receipt/apple', { auth: a, body: { signedTransaction: await signTransaction(chain, rename('2000000000000002')) }, deps: d });
    expect(two.json.quota.tickets).toBe(3);
    // 시간이 지나도 남은 동화와 미사용 변경권 수는 그대로다.
    const t1 = await raw(env, 'POST', '/v1/name/run', { auth: a, body: { ticket: true }, deps: d });
    expect(t1.json.tales).toEqual([...ALL, 'home']);
    clock2.t += 365 * 86400 * 1000;
    const resumed = await raw(env, 'POST', '/v1/name/run', { auth: a, body: { ticket: true }, deps: d });
    expect(resumed.json).toMatchObject({ runId: t1.json.runId, resumed: true });
    expect((await raw(env, 'GET', '/v1/name/quota', { auth: a, deps: d })).json.tickets).toBe(2);
    // 거래 번호 원문은 KV 에 없다
    expect([...env.ACCOUNTS.map.keys(), ...env.ACCOUNTS.map.values()].join('')).not.toContain('2000000000000001');
    // 계정을 지워도 '쓴 거래' 표시는 남아 다른 계정에서 다시 못 쓴다
    expect((await call(env, 'DELETE', '/v1/account', { auth: a, deps: d })).status).toBe(204);
    expect((await call(env, 'POST', '/v1/receipt/apple', { auth: b, body: { signedTransaction: jws1 }, deps: d })).status).toBe(422);
  });
  it('모든 동화 열기에 변경권 1장(2026-11-24): 원 거래마다 한 번, 복원·다른 계정·연결·삭제 뒤에도 다시 안 줌', async () => {
    const env = makeEnv({ APPLE_ROOT_CA_G3_PEM: chain.rootPem });
    const d = { now: () => Date.UTC(2026, 9, 27, 12) };
    const tickets = async (acc) => (await raw(env, 'GET', '/v1/name/quota', { auth: acc, deps: d })).json.tickets;
    const buy = (acc, over = {}) => signTransaction(chain, goodPayload(over)).then((jws) => call(env, 'POST', '/v1/receipt/apple', { auth: acc, body: { signedTransaction: jws }, deps: d }));
    const a = await newAccount(env, d);
    const r1 = await buy(a);
    expect(r1.status).toBe(200);
    expect(r1.json.bonusTicket).toBe(true);
    expect(await tickets(a)).toBe(1);
    expect((await raw(env, 'GET', '/v1/name/quota', { auth: a, deps: d })).json).toMatchObject({ owned: true, firstLeft: [], tickets: 1 });
    // 같은 영수증을 다시 보내도(앱을 켤 때마다 isOwned, 구매 복원) 그대로
    const r2 = await buy(a);
    expect(r2.json.bonusTicket).toBeUndefined();
    expect(await tickets(a)).toBe(1);
    // 같은 원 거래의 다른 거래 번호(복원으로 새로 받은 거래)도 한 번으로 친다
    await buy(a, { transactionId: '1000000999999999' });
    expect(await tickets(a)).toBe(1);
    // 같은 애플 계정의 다른 기기(다른 계정): 열리기는 하지만 변경권은 없다
    const b = await newAccount(env, d);
    expect((await buy(b)).json.owned).toBe(true);
    expect(await tickets(b)).toBe(0);
    // 연결 코드로 b 를 a 에 합쳐도 늘지 않는다
    const code = (await call(env, 'POST', '/v1/link/create', { auth: a, body: {}, deps: d })).json.code;
    const m = await call(env, 'POST', '/v1/link/redeem', { auth: b, body: { code }, deps: d });
    const merged = { accountId: m.json.accountId, token: m.json.token };
    expect(await tickets(merged)).toBe(1);
    await buy(merged);
    expect(await tickets(merged)).toBe(1);
    // 계정을 지우고 새 계정에서 복원해도 다시 주지 않는다
    expect((await call(env, 'DELETE', '/v1/account', { auth: merged, deps: d })).status).toBe(204);
    const c = await newAccount(env, d);
    expect((await buy(c)).json.owned).toBe(true);
    expect(await tickets(c)).toBe(0);
    // 다른 원 거래(다른 애플 계정의 구매)는 또 1장
    const e = await newAccount(env, d);
    expect((await buy(e, { originalTransactionId: '1000000555555555', transactionId: '1000000555555555' })).json.bonusTicket).toBe(true);
    expect(await tickets(e)).toBe(1);
    // 원 거래 번호는 KV 에 없다
    expect([...env.ACCOUNTS.map.keys(), ...env.ACCOUNTS.map.values()].join('')).not.toContain('1000000123456789');
  });
  it('이전에 산 계정(변경권 표시 없음)도 다음 확인 때 한 번 받는다', async () => {
    const env = makeEnv({ APPLE_ROOT_CA_G3_PEM: chain.rootPem });
    const d = { now: () => Date.UTC(2026, 9, 27, 12) };
    const a = await newAccount(env, d);
    const jws = await signTransaction(chain, goodPayload());
    await call(env, 'POST', '/v1/receipt/apple', { auth: a, body: { signedTransaction: jws }, deps: d });
    for (const k of [...env.ACCOUNTS.map.keys()]) if (k.startsWith('bonus:')) env.ACCOUNTS.map.delete(k); // 예전 서버로 산 상태
    const k = 'acct:' + a.accountId, rec = JSON.parse(env.ACCOUNTS.map.get(k));
    rec.name = { first: ['unicorn'], tickets: 0 }; env.ACCOUNTS.map.set(k, JSON.stringify(rec));
    await call(env, 'POST', '/v1/receipt/apple', { auth: a, body: { signedTransaction: jws }, deps: d });
    await call(env, 'POST', '/v1/receipt/apple', { auth: a, body: { signedTransaction: jws }, deps: d });
    expect((await raw(env, 'GET', '/v1/name/quota', { auth: a, deps: d })).json).toMatchObject({ tickets: 1, first: ['unicorn'] });
  });
  it('알 수 없는 상품은 여전히 422', async () => {
    const env = makeEnv({ APPLE_ROOT_CA_G3_PEM: chain.rootPem });
    const d = { now: () => Date.UTC(2026, 9, 27, 12) };
    const a = await newAccount(env, d);
    const r = await call(env, 'POST', '/v1/receipt/apple', { auth: a, body: { signedTransaction: await signTransaction(chain, goodPayload({ productId: 'com.papertale.theater.other' })) }, deps: d });
    expect(r.status).toBe(422);
  });
});

describe('개인정보: 이름은 KV·로그에 남지 않는다', () => {
  it('실행·미리 듣기·검사·연결 뒤 KV 와 로그 어디에도 이름이 없다', async () => {
    const { env, deps } = setup();
    const logs = [];
    const spies = ['log', 'error', 'warn', 'info'].map((m) => vi.spyOn(console, m).mockImplementation((...a) => logs.push(a.map(String).join(' '))));
    try {
      const secret = { A: '비밀이름', A_en: 'Zorblax', D: '몽실', D_en: 'Mongsil' };
      const a = await newAccount(env, deps);
      await own(env, a);
      await raw(env, 'POST', '/v1/name/check', { auth: a, body: { names: secret }, deps });
      await raw(env, 'POST', '/v1/name/line', { auth: a, body: { preview: true, ...LINE, lang: 'ko', names: secret }, deps });
      const run = await ticketRun(env, a, deps);
      await raw(env, 'POST', '/v1/name/run', { auth: a, body: { tale: 'unicorn' }, deps }); // 같은 실행을 이어 받는다
      const dog = NAME_LINES.kkultteok.find((l) => l.ko && l.ko.send.includes('{D'));
      for (const lang of ['ko', 'en']) await raw(env, 'POST', '/v1/name/line', { auth: a, body: { runId: run.runId, tale: 'kkultteok', id: dog.id, lang, names: secret }, deps });
      // 실패 경로도(로그가 남는 곳)
      deps.fetch = fakeEleven(() => new Response('{"detail":"bad text 비밀이름"}', { status: 400 }));
      await raw(env, 'POST', '/v1/name/line', { auth: a, body: { runId: run.runId, ...LINE, lang: 'ko', names: secret }, deps });
      // 연결 코드로 다른 기기와 합치기
      const code = (await call(env, 'POST', '/v1/link/create', { auth: a, body: {}, deps })).json.code;
      const b = await newAccount(env, deps);
      const merged = await call(env, 'POST', '/v1/link/redeem', { auth: b, body: { code }, deps });
      const q = (await raw(env, 'GET', '/v1/name/quota', { auth: { accountId: merged.json.accountId, token: merged.json.token }, deps })).json;
      expect(q.first).toEqual([]);
      expect(q.activeRun.runId).toBe(run.runId);
      const dump = [...env.ACCOUNTS.map.keys(), ...env.ACCOUNTS.map.values()].join('\n');
      for (const v of Object.values(secret)) {
        expect(dump).not.toContain(v);
        expect(logs.join('\n')).not.toContain(v);
      }
      expect(logs.join('\n')).not.toContain(KEY);
    } finally {
      spies.forEach((s) => s.mockRestore());
    }
  });
});
