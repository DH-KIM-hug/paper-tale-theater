// 2026-12-15 사용자 결정: 이름 녹음 재사용 저장소(R2 NAME_CACHE, src/name_cache.js).
// 새로 만든 녹음은 new/ 에(검사 전), 다른 집에 다시 주는 것은 ok/ 만. 계정과 잇지 않는다. 권한·한도 검사는 적중이어도 먼저.
import { describe, expect, it, vi } from 'vitest';
import { makeEnv, newAccount } from './helpers/kv.js';
import { FakeR2 } from './helpers/r2.js';

// 모습별 목소리(look.voices)를 시험하려고 구름 공장 첫 줄 한국어 녹음에 가짜 남자아이·여자아이 목소리를 붙인다.
vi.mock('../src/name_lines.js', async (orig) => {
  const m = await orig();
  const k = structuredClone(m.NAME_LINES.kkultteok);
  k[0].ko.look = { slot: 'A', voices: { b: 'VOICE_BOY_TEST', g: 'VOICE_GIRL_TEST' } };
  return { ...m, NAME_LINES: { ...m.NAME_LINES, kkultteok: k } };
});
const { handle } = await import('../src/app.js');
const { NAME_LINES, NAME_LINES_VERSION } = await import('../src/name_lines.js');
const { cacheKey, NAME_CACHE_FORMAT } = await import('../src/name_cache.js');
const { elRequest, _resetZeroRetention } = await import('../src/name.js');

const NOW = Date.UTC(2026, 11, 15, 3);
const TOKEN = 'admin-token-'.padEnd(48, 'x');
const LINE = { tale: 'unicorn', id: NAME_LINES.unicorn[0].id };
const NAMES = { A: '서아', A_en: 'Seoa' };

async function raw(env, method, path, { body, auth, deps, headers: extra } = {}) {
  const headers = { 'content-type': 'application/json', ...(extra || {}) };
  if (auth) headers.authorization = `Bearer ${auth.accountId}.${auth.token}`;
  const res = await handle(new Request('https://sync.test' + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) }), env, deps);
  const type = res.headers.get('content-type') || '';
  if (type.startsWith('audio/')) return { status: res.status, headers: res.headers, bytes: new Uint8Array(await res.arrayBuffer()) };
  const text = await res.text();
  return { status: res.status, headers: res.headers, json: text ? JSON.parse(text) : null };
}
const admin = (env, method, path, token = TOKEN) => raw(env, method, '/v1/admin/namecache/' + path, { headers: token == null ? {} : { authorization: 'Bearer ' + token } });

// 부를 때마다 다른 바이트를 돌려주는 가짜 ElevenLabs(새로 만든 것과 저장된 것을 구별하려고)
function fakeEleven() {
  let n = 0;
  const calls = [];
  const fn = vi.fn(async (url, init) => {
    calls.push({ url, body: init.body ? JSON.parse(init.body) : null });
    n++;
    return new Response(new Uint8Array(300).fill(n), { status: 200, headers: { 'content-type': 'audio/mpeg' } });
  });
  fn.calls = calls;
  return fn;
}
function setup({ r2 = true, token = TOKEN } = {}) {
  _resetZeroRetention();
  const env = makeEnv({ ELEVENLABS_API_KEY: 'k', ...(r2 ? { NAME_CACHE: new FakeR2() } : {}), ...(token ? { NAME_CACHE_ADMIN_TOKEN: token } : {}) });
  const fetch = fakeEleven();
  return { env, fetch, deps: { now: () => NOW, fetch } };
}
const setName = (env, a, f) => {
  const k = 'acct:' + a.accountId, rec = JSON.parse(env.ACCOUNTS.map.get(k));
  rec.name = f(rec.name || {});
  env.ACCOUNTS.map.set(k, JSON.stringify(rec));
};
const own = (env, a) => {
  const k = 'acct:' + a.accountId, rec = JSON.parse(env.ACCOUNTS.map.get(k));
  rec.state.owned = true;
  env.ACCOUNTS.map.set(k, JSON.stringify(rec));
};
const ticketRun = async (env, a, deps) => {
  setName(env, a, (n) => ({ ...n, tickets: (Number(n.tickets) || 0) + 1 }));
  await raw(env, 'POST', '/v1/name/run', { auth: a, body: { ticket: true }, deps });
  const changeKey = crypto.randomUUID().replaceAll('-', '') + '1'.repeat(16);
  const r = await raw(env, 'POST', '/v1/name/run', { auth: a, body: { tale: 'unicorn', changeKey, names: NAMES }, deps });
  return { runId: r.json.runId, changeKey };
};
const line = (env, a, deps, body) => raw(env, 'POST', '/v1/name/line', { auth: a, body, deps });
const newKeys = (env) => env.NAME_CACHE.keys().filter((k) => k.startsWith('new/'));
const okKeys = (env) => env.NAME_CACHE.keys().filter((k) => k.startsWith('ok/'));
// new/ 에 있는 것을 모두 ok/ 로 올린다(관리 엔드포인트로)
async function promoteAll(env) {
  for (const k of newKeys(env)) {
    const r = await admin(env, 'POST', 'promote?key=' + k.slice(4, 68));
    expect(r.status).toBe(200);
  }
}

describe('키 구성', () => {
  const rec = { voice: 'V1', model: 'eleven_v4', settings: { stability: 0.45, similarity_boost: 0.75, style: 0.35 } };
  const ctx = { prev: '[warm]', next: '서 있어요.', lang: 'ko' };
  const base = () => cacheKey(elRequest(rec, '언덕 위에 서아가', ctx), { lang: 'ko', legacy: false });
  it('녹음을 바꾸는 값이 하나라도 다르면 키가 다르다', async () => {
    const k0 = await base();
    expect(k0).toMatch(/^[0-9a-f]{64}$/);
    expect(await base()).toBe(k0); // 같은 입력은 같은 키
    const variants = [
      cacheKey(elRequest({ ...rec, voice: 'V2' }, '언덕 위에 서아가', ctx), { lang: 'ko' }),                             // 목소리
      cacheKey(elRequest({ ...rec, model: 'eleven_v3' }, '언덕 위에 서아가', ctx), { lang: 'ko' }),                       // 모델
      cacheKey(elRequest({ ...rec, settings: { ...rec.settings, stability: 0.5 } }, '언덕 위에 서아가', ctx), { lang: 'ko' }), // 목소리 설정
      cacheKey(elRequest(rec, '언덕 위에 지민이가', ctx), { lang: 'ko' }),                                               // 보내는 글(이름)
      cacheKey(elRequest(rec, '언덕 위에 서아가', { ...ctx, prev: '[sad]' }), { lang: 'ko' }),                            // 앞 문맥
      cacheKey(elRequest(rec, '언덕 위에 서아가', { ...ctx, next: '앉아 있어요.' }), { lang: 'ko' }),                     // 뒤 문맥
      cacheKey(elRequest(rec, '언덕 위에 서아가', { prev: ctx.prev, lang: 'ko' }), { lang: 'ko' }),                     // 뒤 문맥 없음
      cacheKey(elRequest(rec, '언덕 위에 서아가', { ...ctx, lang: 'en' }), { lang: 'ko' }),                              // language_code
      cacheKey(elRequest(rec, '언덕 위에 서아가', ctx), { lang: 'en' }),                                                // 언어
      cacheKey(elRequest(rec, '언덕 위에 서아가', ctx), { lang: 'ko', legacy: true }),                                  // 옛 앱 여부
      cacheKey({ ...elRequest(rec, '언덕 위에 서아가', ctx), format: 'mp3_22050_32' }, { lang: 'ko' }),                  // 출력 형식
    ];
    const keys = await Promise.all(variants);
    expect(new Set([k0, ...keys]).size).toBe(keys.length + 1);
    expect(NAME_CACHE_FORMAT).toBe('nc1');
  });
  it('목소리 설정의 키 순서만 다르면 같은 키(정렬해서 해시)', async () => {
    const swapped = { ...rec, settings: { style: 0.35, similarity_boost: 0.75, stability: 0.45 } };
    expect(await cacheKey(elRequest(swapped, '언덕 위에 서아가', ctx), { lang: 'ko', legacy: false })).toBe(await base());
  });
});

describe('POST /v1/name/line + 재사용 저장소', () => {
  it('빗나감: 새로 만들어 new/ 에만 넣고, ok/ 에는 없어서 다음 요청도 새로 만든다. 메타데이터는 검사용 정보뿐', async () => {
    const { env, deps, fetch } = setup();
    const a = await newAccount(env, deps);
    own(env, a);
    const run = await ticketRun(env, a, deps);
    const body = { ...run, ...LINE, lang: 'ko', piece: NAME_LINES.unicorn[0].ko.n, names: NAMES };
    const r1 = await line(env, a, deps, body);
    expect(r1.status).toBe(200);
    expect(r1.headers.get('content-type')).toBe('audio/mpeg');
    expect(r1.headers.get('x-name-version')).toBe(NAME_LINES_VERSION);
    expect(fetch.calls.length).toBe(1);
    expect(newKeys(env)).toHaveLength(1);
    expect(okKeys(env)).toHaveLength(0);
    const stored = env.NAME_CACHE.map.get(newKeys(env)[0]);
    expect([...stored.bytes]).toEqual([...r1.bytes]);
    expect(stored.httpMetadata.contentType).toBe('audio/mpeg');
    const m = stored.customMetadata;
    expect(Object.keys(m).sort()).toEqual(['created', 'lang', 'line', 'piece', 'tale', 'text', 'v']);
    expect(decodeURIComponent(m.text)).toBe(fetch.calls[0].body.text);
    expect(m).toMatchObject({ lang: 'ko', tale: 'unicorn', line: LINE.id, piece: String(NAME_LINES.unicorn[0].ko.n), created: '2026-12-15', v: 'nc1' });
    // 계정 id·실행 id·토큰은 R2 어디에도 없다
    const dump = JSON.stringify([...env.NAME_CACHE.map.entries()].map(([k, v]) => [k, v.customMetadata]));
    for (const s of [a.accountId, a.token, run.runId]) expect(dump).not.toContain(s);
    // 다음 요청(같은 내용)도 ok/ 가 비었으니 새로 만든다
    const r2 = await line(env, a, deps, body);
    expect(r2.status).toBe(200);
    expect(fetch.calls.length).toBe(2);
    expect(r2.bytes[0]).toBe(2);
    expect(newKeys(env)).toHaveLength(1); // 같은 키 덮어쓰기
  });

  it('적중: ok/ 에 있으면 ElevenLabs 를 부르지 않고 그대로 준다(실행 경로, 다른 집 계정), 한도 카운터는 그대로 센다', async () => {
    const { env, deps, fetch } = setup();
    const a = await newAccount(env, deps);
    own(env, a);
    const runA = await ticketRun(env, a, deps);
    const piece = NAME_LINES.unicorn[0].ko.n;
    const first = await line(env, a, deps, { ...runA, ...LINE, lang: 'ko', piece, names: NAMES });
    await promoteAll(env);
    expect(okKeys(env)).toHaveLength(1);
    expect(newKeys(env)).toHaveLength(0);
    // 다른 집(다른 계정)이 같은 이름·같은 줄
    const b = await newAccount(env, deps);
    const runB = await ticketRun(env, b, deps);
    const body = { ...runB, ...LINE, lang: 'ko', piece, names: NAMES };
    const hit = await line(env, b, deps, body);
    expect(hit.status).toBe(200);
    expect(fetch.calls.length).toBe(1); // 첫 녹음 한 번뿐
    expect([...hit.bytes]).toEqual([...first.bytes]);
    expect(hit.headers.get('content-type')).toBe('audio/mpeg');
    expect(hit.headers.get('x-name-version')).toBe(NAME_LINES_VERSION);
    expect(hit.headers.get('cache-control')).toBe('no-store');
    expect(newKeys(env)).toHaveLength(0); // 적중은 new/ 에 다시 쓰지 않는다
    // 조각·언어마다 2번 한도는 적중이어도 그대로
    expect((await line(env, b, deps, body)).status).toBe(200);
    const third = await line(env, b, deps, body);
    expect(third.status).toBe(429);
    expect(fetch.calls.length).toBe(1);
  });

  it('적중: 미리 듣기와 옛 앱(조각 번호 없음) 경로도 같은 규칙, 미리 듣기 하루 횟수는 적중이어도 센다', async () => {
    const { env, deps, fetch } = setup();
    const a = await newAccount(env, deps);
    own(env, a);
    const pv = { preview: true, ...LINE, lang: 'ko', piece: NAME_LINES.unicorn[0].ko.n, names: NAMES };
    const legacy = { preview: true, ...LINE, lang: 'ko', names: NAMES };
    expect((await line(env, a, deps, pv)).status).toBe(200);
    expect((await line(env, a, deps, legacy)).status).toBe(200);
    expect(fetch.calls.length).toBe(2);
    expect(newKeys(env)).toHaveLength(2); // 조각과 줄 전체는 다른 키
    const metas = newKeys(env).map((k) => env.NAME_CACHE.map.get(k).customMetadata.piece).sort();
    expect(metas).toEqual([String(NAME_LINES.unicorn[0].ko.n), 'legacy'].sort());
    await promoteAll(env);
    for (const b of [pv, legacy]) expect((await line(env, a, deps, b)).status).toBe(200);
    expect(fetch.calls.length).toBe(2);
    const q = (await raw(env, 'GET', '/v1/name/quota', { auth: a, deps })).json;
    expect(q.previewsLeftToday).toBe(10 - 4);
    // 옛 앱 실행 경로도 적중
    const run = await ticketRun(env, a, deps);
    expect((await line(env, a, deps, { ...run, ...LINE, lang: 'ko', names: NAMES })).status).toBe(200);
    expect(fetch.calls.length).toBe(2);
  });

  it('목소리(모습 b/g)·언어·글(이름)·문맥 대명사가 다르면 다른 키', async () => {
    const { env, deps, fetch } = setup();
    const a = await newAccount(env, deps);
    own(env, a);
    // 미리 듣기로 보낸다(실행 경로는 조각·언어마다 2번 한도라 같은 줄을 여러 번 못 보냄)
    const k0 = NAME_LINES.kkultteok[0];
    const send = (o) => line(env, a, deps, { preview: true, tale: 'kkultteok', id: k0.id, piece: k0.ko.n, lang: 'ko', names: { A: '서아' }, ...o });
    await send({ look: { A: 'b' } });
    await send({ look: { A: 'g' } });
    expect(fetch.calls[0].url).toContain('/VOICE_BOY_TEST?');
    expect(fetch.calls[1].url).toContain('/VOICE_GIRL_TEST?');
    expect(fetch.calls[0].body.text).toBe(fetch.calls[1].body.text); // 글은 같고 목소리만 다르다
    expect(newKeys(env)).toHaveLength(2);
    await send({ lang: 'en', piece: k0.enRec.n, names: { A_en: 'Seoa' } }); // 언어
    expect(newKeys(env)).toHaveLength(3);
    await send({ look: { A: 'b' }, names: { A: '지민' } }); // 이름
    expect(newKeys(env)).toHaveLength(4);
    // 영어 대명사(next_text 만 다름)
    const w = NAME_LINES.witch_candy[0];
    const ws = (look) => line(env, a, deps, { preview: true, tale: 'witch_candy', id: w.id, lang: 'en', piece: w.enRec.n, names: { A_en: 'Seoa' }, look });
    await ws({ A: 'b' });
    await ws({ A: 'g' });
    expect(fetch.calls.at(-1).body.text).toBe(fetch.calls.at(-2).body.text);
    expect(newKeys(env)).toHaveLength(6);
    // 모두 올린 뒤 모습 b 만 다시: 남자아이 목소리 녹음이 돌아온다(여자아이 것이 아니라)
    await promoteAll(env);
    const n = fetch.calls.length;
    const boy = await send({ look: { A: 'b' } });
    expect(fetch.calls.length).toBe(n);
    expect(boy.bytes[0]).toBe(1); // 첫 번째로 만든 것(남자아이 목소리)
    const girl = await send({ look: { A: 'g' } });
    expect(girl.bytes[0]).toBe(2);
  });

  it('바인딩이 없으면 예전과 똑같다(매번 새로 만듦)', async () => {
    const { env, deps, fetch } = setup({ r2: false });
    const a = await newAccount(env, deps);
    own(env, a);
    const pv = { preview: true, ...LINE, lang: 'ko', names: NAMES };
    for (let i = 0; i < 3; i++) expect((await line(env, a, deps, pv)).status).toBe(200);
    expect(fetch.calls.length).toBe(3);
    expect(env.NAME_CACHE).toBeUndefined();
  });

  it('권한 없는 계정은 저장소 적중이어도 거절하고 저장소를 읽지도 않는다', async () => {
    const { env, deps, fetch } = setup();
    const a = await newAccount(env, deps);
    own(env, a);
    const pv = { preview: true, ...LINE, lang: 'ko', piece: NAME_LINES.unicorn[0].ko.n, names: NAMES };
    expect((await line(env, a, deps, pv)).status).toBe(200);
    await promoteAll(env);
    const c = await newAccount(env, deps); // 아무것도 사지 않은 계정
    env.NAME_CACHE.ops.length = 0;
    const r = await line(env, c, deps, pv);
    expect(r.status).toBe(403);
    expect(r.json.error).toBe('not_owned');
    // 실행 없이 줄 받기
    const r2 = await line(env, c, deps, { ...pv, preview: undefined, runId: 'x'.repeat(22) });
    expect(r2.status).toBe(404);
    // 인증 없음
    expect((await raw(env, 'POST', '/v1/name/line', { body: pv, deps })).status).toBe(401);
    expect(env.NAME_CACHE.ops.filter(([op]) => op === 'get')).toHaveLength(0);
    expect(fetch.calls.length).toBe(1);
  });

  it('R2 읽기·쓰기가 실패해도 조용히 새로 만든다', async () => {
    const { env, deps, fetch } = setup();
    const a = await newAccount(env, deps);
    own(env, a);
    const pv = { preview: true, ...LINE, lang: 'ko', names: NAMES };
    const errs = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      env.NAME_CACHE.failGet = true;
      env.NAME_CACHE.failPut = true;
      const r = await line(env, a, deps, pv);
      expect(r.status).toBe(200);
      expect(r.bytes.length).toBe(300);
      expect(fetch.calls.length).toBe(1);
      expect(env.NAME_CACHE.keys()).toHaveLength(0);
      expect(errs.mock.calls.flat().join(' ')).not.toContain('서아'); // 로그에 글을 쓰지 않는다
    } finally {
      errs.mockRestore();
    }
  });

  it('waitUntil 이 있으면 저장은 응답 뒤로 미룬다', async () => {
    const { env, deps } = setup();
    const pending = [];
    deps.waitUntil = (p) => pending.push(p);
    const a = await newAccount(env, deps);
    own(env, a);
    const r = await line(env, a, deps, { preview: true, ...LINE, lang: 'ko', names: NAMES });
    expect(r.status).toBe(200);
    expect(pending.length).toBeGreaterThanOrEqual(1);
    await Promise.all(pending);
    expect(newKeys(env)).toHaveLength(1);
  });

  it('ElevenLabs 실패면 아무것도 저장하지 않는다', async () => {
    const { env, deps } = setup();
    deps.fetch = vi.fn(async () => new Response('{"detail":"x"}', { status: 400 }));
    const errs = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      const a = await newAccount(env, deps);
      own(env, a);
      expect((await line(env, a, deps, { preview: true, ...LINE, lang: 'ko', names: NAMES })).status).toBe(502);
      expect(env.NAME_CACHE.keys()).toHaveLength(0);
    } finally {
      errs.mockRestore();
    }
  });
});

describe('관리 엔드포인트 /v1/admin/namecache/*', () => {
  async function seeded(count = 1) {
    const s = setup();
    const a = await newAccount(s.env, s.deps);
    own(s.env, a);
    const names = ['서아', '지민', '하늘', '도윤', '하루'];
    for (let i = 0; i < count; i++) await line(s.env, a, s.deps, { preview: true, ...LINE, lang: 'ko', names: { A: names[i] } });
    return s;
  }
  it('비밀값이나 바인딩이 없으면 404, 짧은 비밀값도 없는 것으로 친다', async () => {
    for (const opt of [{ token: null }, { r2: false }, { token: 'short' }]) {
      const { env } = setup(opt);
      const r = await admin(env, 'GET', 'list?prefix=new');
      expect(r.status, JSON.stringify(opt)).toBe(404);
    }
  });
  it('토큰이 틀리거나 없으면 401', async () => {
    const { env } = await seeded();
    for (const t of [null, '', 'wrong', TOKEN + 'x', TOKEN.slice(0, -1)]) {
      const r = await admin(env, 'GET', 'list?prefix=new', t);
      expect(r.status, String(t)).toBe(401);
    }
    // 계정 토큰 모양도 통하지 않는다
    expect((await admin(env, 'POST', 'promote?key=' + '0'.repeat(64), 'a'.repeat(36) + '.' + 'b'.repeat(43))).status).toBe(401);
  });
  it('목록(글은 풀어서)·하나 받기(메타 헤더)·커서', async () => {
    const { env } = await seeded(3);
    const r = await admin(env, 'GET', 'list?prefix=new&limit=2');
    expect(r.status).toBe(200);
    expect(r.json.items).toHaveLength(2);
    expect(r.json.truncated).toBe(true);
    const r2 = await admin(env, 'GET', 'list?prefix=new&limit=2&cursor=' + encodeURIComponent(r.json.cursor));
    expect(r2.json.items).toHaveLength(1);
    expect(r2.json.truncated).toBe(false);
    const all = [...r.json.items, ...r2.json.items];
    expect(new Set(all.map((x) => x.key)).size).toBe(3);
    for (const it of all) {
      expect(it.key).toMatch(/^[0-9a-f]{64}$/);
      expect(it.size).toBe(300);
      expect(it.meta).toMatchObject({ lang: 'ko', tale: 'unicorn', line: LINE.id, piece: 'legacy', created: '2026-12-15' });
      expect(it.meta.text).toMatch(/서아|지민|하늘/);
    }
    const one = await admin(env, 'GET', 'item?key=new/' + all[0].key + '.mp3');
    expect(one.status).toBe(200);
    expect(one.bytes.length).toBe(300);
    const meta = JSON.parse(Buffer.from(one.headers.get('x-name-cache-meta'), 'base64url').toString('utf8'));
    expect(meta).toEqual(all[0].meta);
    expect((await admin(env, 'GET', 'item?key=new/' + 'f'.repeat(64) + '.mp3')).status).toBe(404);
    for (const bad of ['new/abc.mp3', '../ok/x', 'other/' + 'a'.repeat(64) + '.mp3', '']) expect((await admin(env, 'GET', 'item?key=' + encodeURIComponent(bad))).status, bad).toBe(400);
    expect((await admin(env, 'GET', 'list?prefix=acct')).status).toBe(400);
    expect((await admin(env, 'GET', 'nope')).status).toBe(404);
  });
  it('올리기: new → ok 복사(메타 유지 + 검사한 날) 뒤 new 삭제, 없는 키는 404', async () => {
    const { env } = await seeded();
    const key = newKeys(env)[0].slice(4, 68);
    const before = env.NAME_CACHE.map.get('new/' + key + '.mp3');
    const r = await admin(env, 'POST', 'promote?key=' + key);
    expect(r.status).toBe(200);
    expect(r.json).toEqual({ ok: true, key });
    expect(env.NAME_CACHE.map.has('new/' + key + '.mp3')).toBe(false);
    const after = env.NAME_CACHE.map.get('ok/' + key + '.mp3');
    expect([...after.bytes]).toEqual([...before.bytes]);
    expect(after.customMetadata).toMatchObject({ ...before.customMetadata, checked: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/) });
    expect(after.httpMetadata.contentType).toBe('audio/mpeg');
    expect((await admin(env, 'POST', 'promote?key=' + key)).status).toBe(404); // 이미 올림
    expect((await admin(env, 'POST', 'promote?key=xyz')).status).toBe(400);
    const okList = await admin(env, 'GET', 'list?prefix=ok');
    expect(okList.json.items.map((x) => x.key)).toEqual([key]);
  });
  it('삭제: new/ 와 ok/ 모두, 잘못된 키는 400', async () => {
    const { env } = await seeded(2);
    const [k1, k2] = newKeys(env).map((k) => k.slice(4, 68));
    expect((await admin(env, 'DELETE', 'item?key=new/' + k1 + '.mp3')).json).toEqual({ ok: true });
    expect(newKeys(env)).toEqual(['new/' + k2 + '.mp3']);
    await admin(env, 'POST', 'promote?key=' + k2);
    expect((await admin(env, 'DELETE', 'item?key=ok/' + k2 + '.mp3')).status).toBe(200);
    expect(env.NAME_CACHE.keys()).toEqual([]);
    expect((await admin(env, 'DELETE', 'item?key=acct:1')).status).toBe(400);
  });
});
