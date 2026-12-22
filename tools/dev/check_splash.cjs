// Browser smoke checks for the startup lifecycle. Run with Playwright available on NODE_PATH.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const base = process.env.SPLASH_BASE || 'http://127.0.0.1:8879';
(async () => {
  const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--enable-webgl', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const errors = [];
  async function run(name, task, options = {}) {
    if (process.env.SPLASH_CASE && !name.includes(process.env.SPLASH_CASE)) return;
    const context = await browser.newContext({ locale: 'ko-KR', viewport: { width: 1024, height: 768 }, ...options });
    await context.addInitScript(() => { window.PAPERTALE_API_BASE = location.origin; });
    const page = await context.newPage();
    page.on('pageerror', e => errors.push(`${name}: ${e.message}`));
    try { await task(page, context); console.log('PASS ' + name); }
    finally { await context.close(); }
  }
  try {
    await run('studio logo fades in and out, ignores taps and survives rotation', async page => {
      // Hold the real Web Animation at its midpoint while Chrome rotates the viewport.
      await page.addInitScript(() => {
        const animate = Element.prototype.animate;
        Element.prototype.animate = function (...args) {
          const a = animate.apply(this, args);
          if (this.matches('.studio-logo')) {
            a.pause();
            a.currentTime = 800;
            Element.prototype.animate = animate;
          }
          return a;
        };
      });
      await page.goto(base + '/?splash=short');
      const logo = page.locator('#splash .studio-logo');
      await page.waitForFunction(() => document.querySelector('.studio-logo')?.getAnimations().length, null, { timeout: 6000 });
      const animation = await logo.evaluate(img => {
        const a = img.getAnimations()[0];
        return { loaded: img.naturalWidth > 0, duration: a.effect.getTiming().duration,
          frames: a.effect.getKeyframes().map(f => [f.computedOffset, Number(f.opacity)]) };
      });
      assert.deepEqual(animation, { loaded: true, duration: 1600, frames: [[0, 0], [.1875, 1], [.8125, 1], [1, 0]] });
      await page.touchscreen.tap(195, 422);
      await page.setViewportSize({ width: 844, height: 390 });
      await page.touchscreen.tap(422, 195);
      const box = await logo.boundingBox({ timeout: 1000 });
      assert.ok(box && box.x > 0 && box.y > 0 && box.x + box.width < 844 && box.y + box.height < 390);
      await logo.evaluate(img => img.getAnimations()[0].play());
      await page.locator('#splash .splash-wordmark').waitFor({ state: 'attached', timeout: 3000 });
      await page.locator('#splash').waitFor({ state: 'hidden', timeout: 3000 });
    }, { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    await run('skip, release background, and restore home', async page => {
      await page.goto(base + '/?splash=1');
      await page.locator('#splash.splash-ready').waitFor({ timeout: 15000 });
      assert.equal(await page.locator('#splash canvas').count(), 1);
      assert.equal(await page.locator('#splash .splash-wordmark').getAttribute('alt'), '톡톡 동화극장');
      await page.getByRole('button', { name: '시작', exact: true }).click();
      await page.locator('#splash').waitFor({ state: 'hidden' });
      assert.equal(await page.locator('#splash canvas').count(), 0);
      assert.equal(await page.locator('[inert]').count(), 0);
      assert.ok(await page.locator('#hero').isVisible());
    });
    await run('automatic finish and shorter replay on same-day reload', async page => {
      await page.addInitScript(() => {
        window.__splashTiming = {};
        new MutationObserver(() => {
          const sp = document.querySelector('#splash'), timing = window.__splashTiming;
          if (sp && !sp.hidden && sp.classList.contains('splash-ready')) timing.ready ??= performance.now();
          if (timing.ready !== undefined && sp?.hidden) timing.ended ??= performance.now();
        }).observe(document, { subtree: true, attributes: true, attributeFilter: ['hidden', 'class'] });
      });
      await page.goto(base + '/?store=1');
      await page.locator('#splash.splash-ready').waitFor({ timeout: 15000 });
      await page.locator('#splash').waitFor({ state: 'hidden', timeout: 12000 });
      const elapsed = await page.evaluate(() => window.__splashTiming.ended - window.__splashTiming.ready);
      // The 6.35-second scene plays at 1.3 times the original duration.
      assert.ok(elapsed >= 8050 && elapsed < 9450, `Expected 8.26s playback, got ${elapsed}ms`);
      console.log(`  Playback measured: ${(elapsed / 1000).toFixed(2)}s`);
      assert.equal(await page.locator('#splash canvas').count(), 0);
      await page.reload({ waitUntil: 'domcontentloaded' });
      await page.locator('.studio-logo').waitFor({ timeout: 2000 });
      await page.locator('#splash .splash-wordmark').waitFor({ timeout: 4000 });
      await page.locator('#splash').waitFor({ state: 'hidden', timeout: 3000 });
      assert.equal(await page.evaluate(() => window.__splashTiming.ready), undefined);
    });
    await run('tap during module loading never starts late', async page => {
      await page.route('**/engine/splash/start.js*', async route => { await new Promise(r => setTimeout(r, 800)); await route.continue(); });
      await page.goto(base + '/?splash=1');
      await page.locator('#splash .splash-fallback').waitFor();
      await page.locator('#splash').click({ position: { x: 100, y: 100 } });
      await page.locator('#splash').waitFor({ state: 'hidden' });
      await page.waitForTimeout(1000);
      assert.equal(await page.locator('#splash canvas').count(), 0);
      assert.ok(await page.locator('#hero').isVisible());
    });
    await run('missing WebGL module falls through to home', async page => {
      await page.route('**/engine/vendor/three.module.min.js', route => route.abort());
      await page.goto(base + '/?splash=1');
      await page.locator('#splash').waitFor({ state: 'hidden', timeout: 12000 });
      assert.ok(await page.locator('#hero').isVisible());
      assert.equal(await page.locator('[inert]').count(), 0);
    });
    await run('reduced motion does not request Three.js', async page => {
      let requested = false;
      page.on('request', r => { if (r.url().includes('/splash/scene.js')) requested = true; });
      await page.goto(base + '/?splash=1');
      await page.locator('#splash').waitFor({ state: 'hidden', timeout: 10000 });
      assert.equal(requested, false);
      assert.ok(await page.locator('#hero').isVisible());
    }, { reducedMotion: 'reduce' });
    await run('ordinary web plays, coming home from a tale skips splash download', async page => {
      let requested = false;
      page.on('request', r => { if (r.url().includes('/engine/splash/')) requested = true; });
      await page.goto(base + '/');
      await page.locator('#splash.splash-ready').waitFor({ timeout: 15000 });
      assert.equal(requested, true);
      await page.getByRole('button', { name: '시작', exact: true }).click();
      await page.locator('#splash').waitFor({ state: 'hidden' });
      await page.goto(base + '/tales/lion_mouse/');
      requested = false;
      await page.evaluate(() => { location.href = '../../index.html'; });
      await page.waitForFunction(() => document.querySelector('#hero') && !document.querySelector('#hero').hidden);
      assert.ok(await page.locator('#splash').isHidden());
      assert.equal(requested, false);
      await page.goBack(); await page.goForward();
      await page.waitForFunction(() => document.querySelector('#hero') && !document.querySelector('#hero').hidden);
      assert.ok(await page.locator('#splash').isHidden());
    });
    await run('all scenes are warmed before playback', async page => {
      await page.goto(base + '/?splash=0');
      const stats = await page.evaluate(async () => {
        const { createSplashScene } = await import('/engine/splash/scene.js');
        const host = document.createElement('div');
        host.style.cssText = 'position:fixed;inset:0';
        document.body.append(host);
        const scene = await createSplashScene(host);
        try {
          const before = scene.renderer.info.programs.length;
          const textures = scene.renderer.info.memory.textures;
          for (const time of [.1, .4, .7, 1.1, 1.4, 2.1, 2.8, 3.2, 3.6, 4.2, 4.6, 4.9, 5.4, 6]) scene.renderAt(time);
          return { before, after: scene.renderer.info.programs.length, textures, afterTextures: scene.renderer.info.memory.textures };
        } finally { scene.destroy(); host.remove(); }
      });
      assert.ok(stats.before > 0);
      assert.equal(stats.after, stats.before, 'A shader compiled during playback');
      assert.equal(stats.afterTextures, stats.textures, 'A texture uploaded during playback');
    });
    await run('skip during GPU preparation cleans up', async page => {
      await page.goto(base + '/?splash=0');
      const result = await page.evaluate(async () => {
        const { createSplashScene } = await import('/engine/splash/scene.js');
        const host = document.createElement('div');
        host.style.cssText = 'position:fixed;inset:0'; document.body.append(host);
        const controller = new AbortController();
        try {
          const scene = await createSplashScene(host, {
            signal: controller.signal,
            onPreparing: () => setTimeout(() => controller.abort(), 0)
          });
          scene.destroy(); return { aborted: false };
        } catch (error) {
          return { aborted: error.name === 'AbortError', canvases: host.querySelectorAll('canvas').length };
        } finally { host.remove(); }
      });
      assert.deepEqual(result, { aborted: true, canvases: 0 });
    });
    await run('English logo loads without the Korean logo', async page => {
      let loadedKorean = false, loadedEnglish = false;
      page.on('request', r => {
        if (r.url().includes('sp2_ko_')) loadedKorean = true;
        if (r.url().includes('sp2_en_')) loadedEnglish = true;
      });
      await page.goto(base + '/docs/intro-three/?export=1&lang=en');
      await page.waitForFunction(() => window.introReady, null, { timeout: 20000 });
      await page.evaluate(() => window.renderAt(window.introDuration));
      await page.screenshot({ path: '/tmp/patjuk-intro-render/splash-english.png' });
      assert.equal(loadedKorean, false);
      assert.equal(loadedEnglish, true);
    });
    await run('phone portrait and scrub reach final title', async page => {
      await page.goto(base + '/docs/intro-three/');
      await page.waitForFunction(() => window.introReady, null, { timeout: 20000 });
      const duration = await page.evaluate(() => window.introDuration);
      await page.getByRole('slider').fill(String(duration));
      await page.screenshot({ path: '/tmp/patjuk-intro-render/splash-portrait.png' });
      assert.equal(await page.locator('#time').textContent(), `${duration.toFixed(1)} / ${duration.toFixed(1)}`);
    }, { viewport: { width: 390, height: 844 } });
    assert.deepEqual(errors, []);
    console.log('All splash lifecycle checks passed.');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
