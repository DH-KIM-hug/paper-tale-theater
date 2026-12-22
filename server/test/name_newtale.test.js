// 2026-11-24 사용자 결정: 새 창작 동화가 추가되면 자격 있는 계정(모든 동화 열기 구매, 변경권을 사거나 받은 적 있음)은
// 그 새 동화에만 변경권 없이 이름 설정 1번. 첫 추가작인 「산타 할아버지가 선물 준대!」의 실제 B 자리로 검사한다.
// 2026-12-20: xmas_tree 는 내년으로 미뤄 출시 전 목록(UNRELEASED_TALES)에 있다. 규칙 시험은 그 목록을 비워(_setUnreleased([])) 돌리고,
// 숨긴 상태는 맨 아래 describe 에서 따로 시험한다.
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { makeEnv, newAccount } from './helpers/kv.js';
import { goodPayload, makeChain, signTransaction } from './helpers/pki.js';

import { handle } from '../src/app.js';
import { NAME_LINES } from '../src/name_lines.js';
import { _setUnreleased, UNRELEASED_TALES } from '../src/name.js';

const NOW = Date.UTC(2026, 11, 1, 12);
const ALL = ['kkultteok', 'red_car', 'unicorn', 'witch_candy', 'xmas_tree'];
async function raw(env, method, path, { body, auth, deps } = {}) {
  const headers = { 'content-type': 'application/json' };
  if (auth) headers.authorization = `Bearer ${auth.accountId}.${auth.token}`;
  const res = await handle(new Request('https://sync.test' + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) }), env, deps);
  const type = res.headers.get('content-type') || '';
  if (type.startsWith('audio/')) return { status: res.status };
  const text = await res.text();
  return { status: res.status, json: text ? JSON.parse(text) : null };
}
function setup() {
  const env = makeEnv({ ELEVENLABS_API_KEY: 'k' });
  const clock = { t: NOW };
  const fetch = vi.fn(async () => new Response(new Uint8Array(100).fill(7), { status: 200, headers: { 'content-type': 'audio/mpeg' } }));
  return { env, clock, deps: { now: () => clock.t, fetch } };
}
const edit = (env, a, f) => { const k = 'acct:' + a.accountId, rec = JSON.parse(env.ACCOUNTS.map.get(k)); f(rec); env.ACCOUNTS.map.set(k, JSON.stringify(rec)); };
const run = (env, a, deps, body) => raw(env, 'POST', '/v1/name/run', { auth: a, body, deps });
const quota = async (env, a, deps) => (await raw(env, 'GET', '/v1/name/quota', { auth: a, deps })).json;
const LINE = { tale: 'xmas_tree', id: NAME_LINES.xmas_tree[0].id, lang: 'ko', names: { B: '서아' } };

describe('새 창작 동화 무료 설정 1번(2026-11-24, xmas_tree)', () => {
  beforeAll(() => _setUnreleased([]));   // 출시한 것처럼
  afterAll(() => _setUnreleased());
  it('새 동화 무료 설정도 동화별 확정과 이어 받기를 쓰고 다른 동화의 횟수는 그대로 둔다', async () => {
    const { env, clock, deps } = setup();
    const a = await newAccount(env, deps);
    edit(env, a, r => { r.name = { first: [], eligible: true, remaining: { unicorn: 1 }, covered: ['unicorn'] }; });
    const body = { tale: LINE.tale, names: LINE.names, changeKey: 'f'.repeat(48) };
    const r = await run(env, a, deps, body);
    expect(r.json).toMatchObject({ kind: 'new', tales: [LINE.tale], expiresAt: null });
    clock.t += 365 * 86400000;
    expect((await run(env, a, deps, body)).json).toMatchObject({ resumed: true, runId: r.json.runId });
    expect((await run(env, a, deps, { ...body, changeKey: 'a'.repeat(48), previous: r.json.runId })).status).toBe(402);
    expect(await quota(env, a, deps)).toMatchObject({ newFree: [], tickets: 0, remaining: { unicorn: 1, xmas_tree: 0 } });
    expect((await raw(env, 'POST', '/v1/name/line', { auth: a, body: { runId: r.json.runId, ...LINE, changeKey: body.changeKey }, deps })).status).toBe(200);
  });
  it('구매자: 새 동화만 무료 한 번, 기간 제한 없이 같은 녹음을 이어 받는다', async () => {
    const { env, clock, deps } = setup();
    const a = await newAccount(env, deps);
    edit(env, a, (r) => { r.state.owned = true; r.name = { first: [], tickets: 0, eligible: true, covered: ['kkultteok', 'red_car', 'unicorn', 'witch_candy'] }; });
    expect(await quota(env, a, deps)).toMatchObject({ tickets: 0, newFree: ['xmas_tree'] });
    expect((await run(env, a, deps, { tale: 'unicorn' })).status).toBe(402); // 출시 동화는 변경권
    const r = await run(env, a, deps, { tale: 'xmas_tree' });
    expect(r.status).toBe(200);
    expect(r.json).toMatchObject({ kind: 'new', tales: ['xmas_tree'] });
    expect((await raw(env, 'POST', '/v1/name/line', { auth: a, body: { runId: r.json.runId, ...LINE }, deps })).status).toBe(200);
    expect((await raw(env, 'POST', '/v1/name/line', { auth: a, body: { runId: r.json.runId, tale: 'unicorn', id: NAME_LINES.unicorn[0].id, lang: 'ko', names: { A: '서아' } }, deps })).status).toBe(404); // 실행 밖 동화
    expect((await run(env, a, deps, { tale: 'xmas_tree' })).json).toMatchObject({ runId: r.json.runId, resumed: true });
    expect(await quota(env, a, deps)).toMatchObject({ tickets: 0, newFree: [] });
    clock.t += 49 * 3600 * 1000;
    expect((await run(env, a, deps, { tale: 'xmas_tree' })).json).toMatchObject({ runId: r.json.runId, resumed: true });
    expect((await run(env, a, deps, { tale: 'xmas_tree', changeKey: '1'.repeat(48), names: { B: '지민' } })).status).toBe(402);
    expect((await run(env, a, deps, { ticket: true })).status).toBe(402);
  });
  it('구매 없이 변경권을 산 적 있는 계정(남은 0장)도 자격이 있다, 자격 없는 계정은 402', async () => {
    const { env, deps } = setup();
    const a = await newAccount(env, deps);
    edit(env, a, (r) => { r.name = { first: [], tickets: 0, tx: ['h'], covered: [] }; });
    expect((await quota(env, a, deps)).newFree).toEqual(['xmas_tree']);
    expect((await run(env, a, deps, { tale: 'xmas_tree' })).json.kind).toBe('new');
    const b = await newAccount(env, deps);
    expect((await quota(env, b, deps)).newFree).toEqual([]);
    const no = await run(env, b, deps, { tale: 'xmas_tree' });
    expect(no.status).toBe(402);
    expect(no.json.error).toBe('no_credit');
  });
  it('변경권 실행은 새 동화도 덮으니(covered) 그 뒤 무료 설정은 없다', async () => {
    const { env, clock, deps } = setup();
    const a = await newAccount(env, deps);
    edit(env, a, (r) => { r.state.owned = true; r.name = { first: [], tickets: 1, eligible: true }; });
    const t = await run(env, a, deps, { ticket: true });
    expect(t.json.tales).toEqual([...ALL, 'home']);
    expect((await run(env, a, deps, { tale: 'xmas_tree' })).json).toMatchObject({ runId: t.json.runId, resumed: true, kind: 'ticket' });
    clock.t += 49 * 3600 * 1000;
    expect((await quota(env, a, deps)).newFree).toEqual([]);
    expect((await quota(env, a, deps)).remaining.xmas_tree).toBe(1);
    const set = await run(env, a, deps, { tale: 'xmas_tree', changeKey: '2'.repeat(48), names: LINE.names });
    expect(set.json).toMatchObject({ kind: 'ticket', expiresAt: null, tales: ['xmas_tree'] });
    expect((await quota(env, a, deps)).remaining.xmas_tree).toBe(0);
  });
  // 2026-12-15 사용자 결정: 새 동화가 나온 뒤에 산 사람은 변경권으로 전체를 정하므로 무료 설정이 없다.
  describe('새 동화가 나온 뒤에 산 사람(2026-12-15)', () => {
    let chain;
    beforeAll(async () => { chain = await makeChain(); });
    const buy = async (env, a, deps, over) => raw(env, 'POST', '/v1/receipt/apple', { auth: a, body: { signedTransaction: await signTransaction(chain, goodPayload({ signedDate: NOW, ...over })) }, deps });
    const rename = (tx) => ({ productId: 'com.papertale.theater.rename', transactionId: tx, originalTransactionId: tx, type: 'Consumable' });

    it('모든 동화 열기를 새로 사면 변경권 1장만, 새 동화 무료 설정은 없다', async () => {
      const { env, deps } = setup();
      env.APPLE_ROOT_CA_G3_PEM = chain.rootPem;
      const a = await newAccount(env, deps);
      const r = await buy(env, a, deps);
      expect(r.status).toBe(200);
      expect(r.json.bonusTicket).toBe(true);
      expect(await quota(env, a, deps)).toMatchObject({ owned: true, tickets: 1, newFree: [] });
      expect((await run(env, a, deps, { tale: 'xmas_tree' })).status).toBe(402);
      expect((await run(env, a, deps, { ticket: true })).json.tales).toEqual([...ALL, 'home']); // 변경권이 새 동화까지 덮는다
    });
    it('아이 이름 변경권을 새로 사도 새 동화 무료 설정은 없다', async () => {
      const { env, deps } = setup();
      env.APPLE_ROOT_CA_G3_PEM = chain.rootPem;
      const a = await newAccount(env, deps);
      expect((await buy(env, a, deps, rename('2000000000000077'))).status).toBe(200);
      expect(await quota(env, a, deps)).toMatchObject({ owned: false, tickets: 1, newFree: [] });
    });
    it('새 동화가 나오기 전에 산 사람(보너스를 이미 받음)은 다시 확인해도 무료 설정이 남는다', async () => {
      const { env, deps } = setup();
      env.APPLE_ROOT_CA_G3_PEM = chain.rootPem;
      const a = await newAccount(env, deps);
      expect((await buy(env, a, deps)).json.bonusTicket).toBe(true);
      // 새 동화 전에 받은 기록을 흉내: 변경권을 쓰고 출시 네 편만 덮인 상태
      edit(env, a, (r) => { r.name.tickets = 0; r.name.covered = ['kkultteok', 'red_car', 'unicorn', 'witch_candy']; });
      const again = await buy(env, a, deps); // 복원·재확인
      expect(again.json.bonusTicket).toBeUndefined();
      expect(await quota(env, a, deps)).toMatchObject({ tickets: 0, newFree: ['xmas_tree'] });
      expect((await run(env, a, deps, { tale: 'xmas_tree' })).json.kind).toBe('new');
    });
  });
  it('연결 코드로 합치면 자격은 OR, covered 는 합집합', async () => {
    const { env, deps } = setup();
    const a = await newAccount(env, deps);
    edit(env, a, (r) => { r.name = { first: [], tickets: 0, eligible: true, covered: [] }; });
    const b = await newAccount(env, deps);
    edit(env, b, (r) => { r.name = { first: [], tickets: 0, covered: ['xmas_tree'] }; });
    const code = (await raw(env, 'POST', '/v1/link/create', { auth: a, body: {}, deps })).json.code;
    const m = (await raw(env, 'POST', '/v1/link/redeem', { auth: b, body: { code }, deps })).json;
    expect((await quota(env, { accountId: m.accountId, token: m.token }, deps)).newFree).toEqual([]);
  });
});

// 2026-12-20 사용자 결정: 내년 크리스마스까지 xmas_tree 를 이름 대상에서 뺀다(name_lines.js 데이터는 그대로)
describe('출시 전 동화는 이름 대상이 아니다(2026-12-20, xmas_tree)', () => {
  const LAUNCH = ALL.filter((t) => t !== 'xmas_tree');
  const preview = (env, a, deps) => raw(env, 'POST', '/v1/name/line', { auth: a, body: { preview: true, ...LINE }, deps });
  it('기본 목록에 xmas_tree 가 있다', () => {
    expect(UNRELEASED_TALES).toEqual(['xmas_tree']);
  });
  it('자격 계정도 quota newFree 가 비고, xmas_tree 실행·미리 듣기는 400, 카탈로그에도 없다', async () => {
    const { env, deps } = setup();
    const a = await newAccount(env, deps);
    edit(env, a, (r) => { r.state.owned = true; r.name = { first: [], tickets: 0, eligible: true, covered: [...LAUNCH] }; });
    expect(await quota(env, a, deps)).toMatchObject({ tickets: 0, newFree: [] });
    const r = await run(env, a, deps, { tale: 'xmas_tree' });
    expect(r.status).toBe(400);
    expect((await preview(env, a, deps)).status).toBe(400);
    const cat = (await raw(env, 'GET', '/v1/name/catalog', { auth: a, deps })).json;
    expect(Object.keys(cat.tales)).not.toContain('xmas_tree');
    expect(Object.keys(cat.tales)).toEqual(expect.arrayContaining([...LAUNCH, 'home']));
  });
  it('변경권 실행은 출시 네 편 + home 만, covered 에 xmas_tree 가 들어가지 않는다 → 내년에 켜면 무료 설정 1번', async () => {
    const { env, deps } = setup();
    const a = await newAccount(env, deps);
    edit(env, a, (r) => { r.state.owned = true; r.name = { first: [], tickets: 1, eligible: true }; });
    const t = await run(env, a, deps, { ticket: true });
    expect(t.json.tales).toEqual([...LAUNCH, 'home']);
    expect((await run(env, a, deps, { tale: 'xmas_tree' })).status).toBe(400);
    const rec = JSON.parse(env.ACCOUNTS.map.get('acct:' + a.accountId));
    expect(rec.name.covered).not.toContain('xmas_tree');
    _setUnreleased([]);
    try { expect((await quota(env, a, deps)).newFree).toEqual(['xmas_tree']); } finally { _setUnreleased(); }
  });
  it('예전 서버가 만든 실행에 xmas_tree 가 들어 있어도 그 줄은 받지 않는다', async () => {
    const { env, deps } = setup();
    const a = await newAccount(env, deps);
    edit(env, a, (r) => { r.state.owned = true; r.name = { first: [], tickets: 0, eligible: true, covered: [...ALL], run: { id: 'x'.repeat(22), tales: [...ALL, 'home'], exp: NOW + 3600 * 1000, kind: 'ticket' } }; });
    expect((await raw(env, 'POST', '/v1/name/line', { auth: a, body: { runId: 'x'.repeat(22), ...LINE }, deps })).status).toBe(400);
    expect((await raw(env, 'POST', '/v1/name/line', { auth: a, body: { runId: 'x'.repeat(22), tale: 'unicorn', id: NAME_LINES.unicorn[0].id, lang: 'ko', names: { A: '서아' } }, deps })).status).toBe(200);
  });
});
