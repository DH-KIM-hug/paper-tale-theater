// NODE_PATH에 Playwright가 있는 환경에서 node tools/dev/check_name_pass.cjs
// 실제 보호자 화면과 Worker를 연결한다. 결제·서버 저장소·유료 음성 합성은 사용하지 않는다.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');
const root = path.resolve(__dirname, '../..');
// Worker의 JSON import를 Node 22.15 이상에서도 읽는다.
require('node:module').registerHooks({
  load(url, context, nextLoad) {
    if (url.endsWith('/server/notices.json')) context.importAttributes = { type: 'json' };
    return nextLoad(url, context);
  }
});
const origin = 'http://localhost';
const app = origin + '/index.html?store=1&splash=0&intro=0#parent';

async function check(browser, lang, viewport) {
  const { handle } = await import('../../server/src/app.js');
  const { makeEnv, newAccount } = await import('../../server/test/helpers/kv.js');
  const env = makeEnv({ ELEVENLABS_API_KEY: 'test' });
  let now = Date.now(), dropReply = true, recordings = 0;
  const mp3 = fs.readFileSync(path.join(root, 'audio/el/three_pigs/mom_766888e78a.mp3'));
  const deps = { now: () => now, fetch: async () => { recordings++; return new Response(mp3); } };
  const account = await newAccount(env, deps);
  const key = 'acct:' + account.accountId;
  const rec = await env.ACCOUNTS.get(key, 'json');
  rec.name = { first: [], tickets: 2 };
  await env.ACCOUNTS.put(key, JSON.stringify(rec));
  const state = async () => (await env.ACCOUNTS.get(key, 'json')).name;
  const page = await browser.newPage({ viewport });
  page.setDefaultTimeout(10000);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(({ account, lang }) => {
    window.PAPERTALE_API_BASE = location.origin;
    localStorage.setItem('sync_account', JSON.stringify(account));
    localStorage.setItem('lang', lang);
  }, { account, lang });
  await page.route('**/*', async route => {
    const req = route.request(), url = new URL(req.url());
    if (url.origin !== origin) return route.abort();
    if (url.pathname.startsWith('/v1/')) {
      const body = req.postData() || undefined;
      const res = await handle(new Request(url, { method: req.method(), headers: req.headers(), body }), env, deps);
      if (dropReply && url.pathname === '/v1/name/run' && JSON.parse(body).changeKey && res.ok) {
        dropReply = false; // 서버에 반영된 직후 기기에서 응답을 받지 못한 경우
        return route.abort();
      }
      return route.fulfill({ status: res.status, headers: Object.fromEntries(res.headers), body: Buffer.from(await res.arrayBuffer()) });
    }
    const file = path.resolve(root, '.' + decodeURIComponent(url.pathname));
    if (!file.startsWith(root + path.sep) || !fs.statSync(file, { throwIfNoEntry: false })?.isFile()) return route.fulfill({ status: 404 });
    await route.fulfill({ path: file });
  });
  const action = act => page.locator('#guardPane [data-act="nm-' + act + '"]');
  const card = t => page.locator('.nm-card[data-tale="' + t + '"]');
  const open = async () => {
    if (page.url().startsWith(origin)) await page.reload();
    else await page.goto(app);
    await page.locator('.g-item[data-k="names"]').click();
    const gate = page.locator('#gateQ');
    await gate.waitFor();
    const [a,b] = (await gate.innerText()).match(/\d+/g).map(Number);
    await page.locator('.gate-opt[data-n="' + (a*b) + '"]').click({ delay: 1650 });
    await card('unicorn').waitFor();
    assert.equal(await page.locator('.nm-card').count(), 4);
    assert.doesNotMatch(await page.locator('#guardPane').innerText(), /48\s*(시간|h)/i);
  };
  const activate = async () => {
    await action('again').click();
    await action('ticket').click();
    await action('make').waitFor();
  };
  const finish = async () => {
    await action('make').click();
    await action('go').click();
  };
  try {
    await open();
    await card('unicorn').click();
    await activate();
    await page.locator('#nm_A').fill('서아');
    await page.locator('.nm-agree').click();
    await finish();
    await action('resume').waitFor();
    assert.equal((await state()).remaining.unicorn, 0);
    assert.equal(await page.evaluate(() => Names.pending('unicorn')), true);
    now += 365 * 86400000;
    await open();
    await page.waitForFunction(() => !Names.pending() && !Names.busy() && Names.progress(['unicorn'])[0].done, null, { timeout: 30000 });
    assert.ok(recordings > 0);
    assert.equal((await state()).tickets, 1);
    assert.match(await card('red_car').innerText(), lang === 'ko' ? /1회 남음/ : /1 left/);
    await card('unicorn').click();
    await activate();
    assert.equal(await action('make').isDisabled(), true);
    assert.equal((await state()).remaining.red_car, 2);
    await page.locator('#nm_A').fill('도윤');
    await finish();
    await action('again').waitFor({ timeout: 30000 });
    assert.match(await action('again').innerText(), lang === 'ko' ? /변경권 구매/ : /Buy a pass/);
    await action('list').click();
    await card('red_car').click();
    await page.locator('.nm-seg [data-look="g"]').click();
    await finish();
    await page.waitForFunction(() => Names.lastQuota()?.remaining.red_car === 1 && !Names.busy());
    assert.deepEqual((await state()).remaining, { unicorn: 0, red_car: 1, kkultteok: 2, witch_candy: 2 });
    assert.equal((await state()).tickets, 0);
    // 원래 이름으로 재생하거나 기기가 확정 요청을 저장하지 못해도 횟수는 줄지 않는다.
    await page.locator('.toggle:has([data-opt="nm-orig"])').click();
    assert.equal(await page.evaluate(() => Names.tale('red_car').original), true);
    const saveError = await page.evaluate(async () => {
      const setItem = Storage.prototype.setItem;
      Storage.prototype.setItem = function (key, value) {
        if (key === 'paperTheater.names') throw new DOMException('Full', 'QuotaExceededError');
        setItem.call(this, key, value);
      };
      try { return await Names.start('red_car', { names: { B: '서아' } }); }
      finally { Storage.prototype.setItem = setItem; }
    });
    assert.deepEqual(saveError, { ok: false, error: 'save_failed' });
    assert.equal(await page.evaluate(() => Names.pending()), false);
    assert.equal((await state()).remaining.red_car, 1);
    assert.deepEqual(errors, []);
    console.log('PASS', lang, viewport, recordings, 'mock recordings');
  } catch (error) {
    console.error(errors, await page.locator('#guardPane').innerText({ timeout: 1500 }).catch(() => ''));
    throw error;
  } finally { await page.close(); }
}

(async () => {
  const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome', headless: true });
  try {
    await check(browser, 'ko', { width: 844, height: 390 });
    await check(browser, 'en', { width: 1024, height: 768 });
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
