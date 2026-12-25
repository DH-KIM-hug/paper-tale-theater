// store_shots.mjs와 같은 로컬 www 서버, PLAYWRIGHT 경로 사용. WebKit에서 첫 안내 네 장과 닫기까지 확인한다.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { webkit } = require(process.env.PLAYWRIGHT || 'playwright-core');
const base = process.env.BASE || 'http://127.0.0.1:8931';
// 가로·세로 크기와 테스트할 왼쪽·아래·오른쪽 안전 여백. 가로 모드의 비대칭 여백도 검사한다.
const sizes = [
  [678, 466, 84, 34, 16], [951, 669, 38, 34, 22],
  [812, 375, 48, 21, 48], [874, 402, 16, 21, 62], [956, 440, 62, 21, 16],
  [1376, 1032, 16, 21, 16], [744, 1133, 16, 24, 16], [568, 320, 16, 16, 16]
];

async function check(browser, lang, reducedMotion) {
  const ctx = await browser.newContext({ hasTouch: true, isMobile: true, reducedMotion,
    viewport: { width: 678, height: 466 }, locale: lang === 'ko' ? 'ko-KR' : 'en-US' });
  try {
    await ctx.route('**/*', route => route.request().url().startsWith(base + '/') ? route.continue() : route.abort());
    const page = await ctx.newPage();
    await page.goto(base + '/index.html?store=1&splash=short&intro=1', { waitUntil: 'domcontentloaded' });
    const next = page.locator('#intro[data-state=open] .ob-next');
    await next.waitFor();
    await page.evaluate(() => document.fonts.ready);
    for (let step = 0; step < 4; step++) {
      await page.waitForFunction(n => document.querySelector('.ob-dot.on')?.dataset.ob === String(n), step);
      await page.waitForFunction(() => {
        const el = document.querySelector('.ob-slide[aria-hidden=false]');
        return el && getComputedStyle(el).opacity === '1' && !el.getAnimations().length;
      });
      assert.equal(await next.innerText(), (lang === 'ko' ? ['다음', '시작하기'] : ['Next', 'Get started'])[Number(step === 3)]);
      for (const [width, height, left, bottom, right] of sizes) {
        await page.setViewportSize({ width, height });
        const ok = await page.evaluate(([l, b, r]) => {
          document.querySelector('#intro').style.padding = '16px ' + r + 'px ' + b + 'px ' + l + 'px';
          const sheet = document.querySelector('#intro .ob');
          const box = sheet.getBoundingClientRect();
          const slide = document.querySelector('.ob-slide[aria-hidden=false]');
          const fits = slide.scrollHeight <= slide.clientHeight + 1 || (innerHeight <= 320 && getComputedStyle(slide).overflowY === 'auto');
          return fits && sheet.scrollHeight <= sheet.clientHeight + 1 && box.bottom <= innerHeight - b + 1 &&
            [...sheet.querySelectorAll('button')].every(button => {
              const rect = button.getBoundingClientRect();
              return rect.top >= box.top && rect.bottom <= box.bottom - 4 && rect.left >= box.left && rect.right <= box.right &&
                button.contains(document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2));
            });
        }, [left, bottom, right]);
        assert.ok(ok, [lang, reducedMotion, step + 1, width, height].join(' '));
      }
      await next.tap();
    }
    await page.locator('#intro').waitFor({ state: 'hidden' });
    console.log('ok', lang, reducedMotion, sizes.length, 'sizes');
  } finally {
    await ctx.close();
  }
}

const browser = await webkit.launch();
try {
  for (const mode of ['no-preference', 'reduce']) await Promise.all(['ko', 'en'].map(lang => check(browser, lang, mode)));
} finally {
  await browser.close();
}
