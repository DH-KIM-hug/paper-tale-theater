// Run from the project root with playwright-core on NODE_PATH and Chrome installed.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const path = require('node:path');

async function check(browser, width, height) {
  const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' });
  try {
    await page.route('http://localhost/**', route => {
      const file = path.join(process.cwd(), new URL(route.request().url()).pathname);
      return route.fulfill({ path: file }).catch(() => route.abort());
    });
    await page.goto('http://localhost/tales/kongjwi/index.html', { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#hand img', { state: 'attached' });
    await page.clock.install();
    await page.clock.pauseAt(new Date(Date.now() + 1000));
    await page.evaluate(() => {
      document.querySelector('#startScreen').hidden = true;
      // Use the real choice controls and portrait tray with three predictable targets.
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.style.cssText = 'position:fixed;left:30px;top:260px;width:700px;height:260px;z-index:100';
      document.body.append(svg);
      window.spoken = [];
      Narrator.speak = async text => { spoken.push(text); };
      AudioFX.ding = AudioFX.miss = () => {};
      window.startChoice = key => {
        svg.innerHTML = [0, 1, 2].map(i =>
          `<rect x="${200 * i + 20}" width="120" height="120" fill="green"/>`).join('');
        const options = [...svg.children].map((el, i) => ({ el, ok: i === key, onWrong: async () => {} }));
        window.targets = options;
        window.result = null;
        Tale.api.choose(options, { prompt: 'question', who: 'answer' }).then(o => { window.result = options.indexOf(o); });
      };
    });
    const hand = page.locator('#hand');
    for (const key of [0, 1, 2]) {
      for (const misses of [false, true]) {
        await page.evaluate(k => startChoice(k), key);
        assert.equal(await hand.isVisible(), false);
        if (misses) {
          for (let i = 0; i < 2; i++) {
            await page.evaluate(k => {
              const o = targets[(k + 1) % 3];
              (o._tb || o.el).dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
            }, key);
            assert.equal(await hand.isVisible(), i === 1);
          }
        } else {
          await page.clock.fastForward(5000);
          assert.equal(await page.locator('.armed.choice-focus').count(), 3);
          assert.equal(await hand.isVisible(), false);
          await page.clock.fastForward(5000);
          assert.equal(await page.evaluate(() => spoken.at(-1)), 'question');
          assert.equal(await hand.isVisible(), false);
          await page.clock.fastForward(5000);
        }
        assert.equal(await hand.isVisible(), true);
        // Hit-test the fingertip, including the cloned button on portrait screens.
        await hand.evaluate(el => {
          const r = el.getBoundingClientRect();
          document.elementFromPoint(r.x + 20, r.y + 16).dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
        });
        assert.equal(await page.evaluate(() => window.result), key);
        assert.equal(await hand.isVisible(), false);
        assert.equal(await page.locator('.choice-focus').count(), 0);
      }
    }
    console.log('PASS', width, height);
  } finally { await page.close(); }
}

(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    await check(browser, 1194, 834);
    await check(browser, 834, 1194);
  } finally { await browser.close(); }
})();
