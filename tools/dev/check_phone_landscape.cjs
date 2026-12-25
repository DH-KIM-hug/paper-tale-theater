// Playwright가 있는 NODE_PATH에서 node tools/dev/check_phone_landscape.cjs [앱 public 폴더]
// 실서버 없이 한국어·영어 책장, 추천 펼치기, 재생목록, 회전과 동화 복귀를 검사한다.
const { chromium, webkit } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(process.argv[2] || path.join(__dirname, '../..'));
const origin = 'http://localhost';
const wide = { width: 844, height: 390 };
const portrait = { width: 390, height: 844 };

async function check(browser, lang) {
  const page = await browser.newPage({ viewport: wide, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
  const errors = [], intros = [];
  page.on('request', r => { if (/ddoystory-logo-light|engine\/splash\//.test(r.url())) intros.push(r.url()); });
  page.on('pageerror', e => errors.push(e.message));
  page.setDefaultTimeout(10000);
  await page.addInitScript(lang => {
    localStorage.setItem('lang', lang);
    localStorage.setItem('paperTheater.introSeen', '1');
    window.PAPERTALE_API_BASE = location.origin;
  }, lang);
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin !== origin) return route.abort();
    const file = path.resolve(root, '.' + decodeURIComponent(url.pathname));
    if (!file.startsWith(root + path.sep) || !fs.statSync(file, { throwIfNoEntry: false })?.isFile()) return route.fulfill({ status: 404 });
    return route.fulfill({ path: file, headers: { 'Referrer-Policy': 'no-referrer' } });
  });
  const loc = selector => page.locator(selector);
  const tabs = key => loc('.tab[data-tab="' + key + '"]');
  async function cardsAcross(selector, count = 4) {
    const cards = await loc(selector + ' .card').evaluateAll(els => els.slice(0, 4).map(el => el.getBoundingClientRect().toJSON()));
    const { width, height } = page.viewportSize();
    assert.equal(cards.length, count, selector);
    for (const [i, r] of cards.entries()) {
      assert.ok(r.width > 0 && r.left >= 0 && r.right <= width + 1 && r.top >= 0 && r.bottom <= height + 1, selector + ' clipped at ' + width);
      assert.ok(Math.abs(r.y - cards[0].y) < 1 && (!i || cards[i - 1].right <= r.left), selector);
    }
  }
  async function controlsFit() {
    const issues = await page.evaluate(() => {
      const els = [...document.querySelectorAll('.b-t,.b-play,.b-lb,.b-chip,.b-edit')].filter(el => el.offsetWidth);
      return els.filter((el, i) => {
        const r = el.getBoundingClientRect(), b = el.closest('.b-card').getBoundingClientRect();
        if (el.tagName === 'BUTTON' && Math.min(r.width, r.height) < 44) return true;
        if (r.left < b.left || r.right > b.right || r.top < b.top || r.bottom > b.bottom) return true;
        return els.slice(i + 1).some(other => {
          const o = other.getBoundingClientRect();
          return r.left < o.right && r.right > o.left && r.top < o.bottom && r.bottom > o.top;
        });
      }).map(el => el.className);
    });
    assert.deepEqual(issues, []);
  }
  await page.goto(origin + '/index.html?store=1&splash=0&intro=0');
  await loc('#heroToggle').waitFor();
  await page.evaluate(() => document.fonts.ready);
  assert.equal(await loc('#heroToggle').innerText(), lang === 'ko' ? '오늘의 추천' : "Today's picks");
  for (const [width, height] of [[568, 320], [667, 375], [932, 430], [844, 390]]) {
    await page.setViewportSize({ width, height });
    await cardsAcross('[data-row="week"]');
    await cardsAcross('[data-row="christmas"]', 3);
    assert.ok(await loc('#hero').isHidden());
    await tabs('night').tap();
    assert.ok(await loc('#heroToggle').isHidden());
    await cardsAcross('.n-sec[data-row="all"]');
    await controlsFit();
    await tabs('tales').tap();
  }
  const shelf = loc('#view-tales');
  await shelf.evaluate(el => { el.scrollTop = 300; });
  await loc('#heroToggle').tap();
  assert.equal(await shelf.evaluate(el => el.scrollTop), 0);
  await loc('#heroDots .hd:not(.on)').first().tap();
  await loc('#heroToggle').tap();
  assert.equal(await shelf.evaluate(el => el.scrollTop), 300);
  await loc('#heroToggle').tap();
  await page.setViewportSize(portrait);
  // CSS가 버튼을 숨긴 시점보다 matchMedia의 change 이벤트가 늦을 수 있다.
  await page.waitForFunction(() => document.querySelector('#heroToggle').hidden);
  assert.ok(await loc('#hero').isVisible());
  await page.setViewportSize(wide);
  await loc('#heroToggle').waitFor();
  assert.ok(await loc('#hero').isHidden());

  // 최근 본 줄이 추가되어도 돌아온 화면에 누른 표지가 계속 보인다.
  const original = loc('#rows [data-row="original"] a.card').first();
  await original.evaluate(el => el.scrollIntoView({ block: 'center' }));
  const selected = await original.getAttribute('data-id');
  await original.tap();
  await page.waitForURL('**/tales/**/index.html');
  // 책이 자동으로 열리는 기기와 표지에서 대기하는 기기 모두 실제 홈 이동 경로를 쓴다.
  await page.evaluate(() => {
    if (document.querySelector('#tale').classList.contains('inplay')) {
      document.querySelector('#backBtn').click();
      document.querySelector('#backBtn').click();
    } else document.querySelector('#homeIcon').click();
  });
  await page.waitForURL(origin + '/index.html');
  await loc('#rows [data-row="recent"]').waitFor();
  assert.equal(await page.evaluate(() => document.referrer), '');
  assert.ok(await loc('#splash').isHidden());
  assert.equal(await original.getAttribute('data-id'), selected);
  const box = await original.boundingBox();
  assert.ok(box.y >= 55 && box.y + box.height <= wide.height, 'selected cover lost after return');
  await tabs('night').tap();
  await loc('[data-bt-count="3"]').tap();
  assert.equal(await loc('[data-bt-count="3"]').getAttribute('aria-pressed'), 'true');
  await loc('[data-bt-edit]').tap();
  await loc('[data-pl="add"][data-id="rabbit"]').tap();
  await loc('[data-pl="save"]').tap();
  await loc('#plEdit').waitFor({ state: 'hidden' });
  await loc('[data-bt="list"]').waitFor();
  for (const [width, height] of [[568, 320], [667, 375], [844, 390]]) {
    await page.setViewportSize({ width, height });
    await controlsFit();
  }
  await page.setViewportSize({ width: 1180, height: 820 });
  await loc('.n-head').waitFor();
  await tabs('tales').tap();
  assert.ok(await loc('#hero').isVisible());
  assert.ok(await loc('#heroToggle').isHidden());
  await page.goto(origin + '/bedtime.html?mode=list&ids=night_before,nutcracker');
  assert.deepEqual(await page.evaluate(() => window.__BED.queue), ['nutcracker']);
  await loc('#homeBtn').click();
  await page.waitForURL(origin + '/index.html#night');
  assert.ok(await loc('#splash').isHidden());
  // 보상 두 번을 받아도 마지막으로 열었던 퍼즐·스티커북 탭으로 넘어가지 않는다.
  for (const [i, tab] of ['puzzle', 'stickers'].entries()) {
    await tabs(tab).tap();
    assert.equal(await tabs(tab).getAttribute('aria-selected'), 'true');
    await page.goto(origin + '/tales/nutcracker/index.html?endpreview=2');
    await loc('#awTray').waitFor();
    assert.equal(await loc('#awTray a, #awTray button').count(), 0);
    await loc('#awBook').tap();
    assert.ok(await loc('#endScreen').isVisible());
    await loc('#homeBtn').tap();
    await page.waitForURL(origin + '/index.html');
    assert.equal(await tabs('tales').getAttribute('aria-selected'), 'true');
    assert.ok(await loc('#splash').isHidden());
    assert.deepEqual(await page.evaluate(() => [
      Entitlements.hasSticker('nutcracker'), Entitlements.hasSticker2('nutcracker'), Entitlements.castCount('nutcracker')
    ]), [true, i === 1, i + 1]);
  }
  assert.deepEqual(intros, []);
  assert.deepEqual(errors, []);
  await page.close();
  console.log('PASS', lang, 'landscape, recommendations, rotation, return, playlist, tablet');
}

(async () => {
  const browser = process.env.WEBKIT ? await webkit.launch() : await chromium.launch({ channel: 'chrome' });
  try { for (const lang of ['ko', 'en']) await check(browser, lang); }
  finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
