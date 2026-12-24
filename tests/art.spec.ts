import { test, expect } from '@playwright/test';

// Serves the folder itself, with styles.css arriving late. Safari used to run the scripts before it, so the art had no colors to draw with.
test('home page art draws even when the CSS is slow', async ({ page }) => {
    await page.route('http://site/**', async route => {
        const file = new URL(route.request().url()).pathname;
        if (file === '/styles.css') await new Promise(done => setTimeout(done, 500));
        await route.fulfill({ path: `.${file}` });
    });
    await page.goto('http://site/index.html');
    // Pixels drawn, out of a 50 × 50 copy taken right after a frame
    await expect.poll(() => page.evaluate(() => new Promise<number>(done => requestAnimationFrame(() => {
        const copy = new OffscreenCanvas(50, 50).getContext('2d')!;
        copy.drawImage(document.querySelector<HTMLCanvasElement>('.art canvas')!, 0, 0, 50, 50);
        done(copy.getImageData(0, 0, 50, 50).data.filter((x, i) => i % 4 === 3 && x > 20).length);
    })))).toBeGreaterThan(50);
});

// A pattern with the wrong settings burns out and leaves the dish empty, mostly within 300 frames
declare const PATTERNS: { name: string }[], sim: { reset(): void, frame(): void };
test('every pattern stays alive', async ({ page }) => {
    test.slow(); // simulates over a minute of patterns
    await page.setViewportSize({ width: 400, height: 400 });
    await page.emulateMedia({ reducedMotion: 'reduce' }); // runs every pattern at full speed, so 300 frames is long enough
    await page.route('http://site/**', route => route.fulfill({ path: `.${new URL(route.request().url()).pathname}` }));
    await page.goto('http://site/index.html');
    await page.waitForFunction(() => sim);
    const names = await page.evaluate(() => PATTERNS.map(p => p.name));
    for (const name of names) {
        const lit = await page.evaluate(name => {
            const caption = document.querySelector('.art figcaption')!;
            const shown = () => caption.textContent!.includes(' into ') ? 'blend' : caption.textContent!.split(' · ')[1];
            do sim.reset(); while (shown() !== name);
            for (let i = 0; i < 300; i++) sim.frame();
            // Pixels drawn, out of a 50 × 50 copy. Rain can be between drops, so give it a second.
            const copy = new OffscreenCanvas(50, 50).getContext('2d', { willReadFrequently: true })!;
            let most = 0;
            for (let i = 0; i < 60 && most <= 50; i++) {
                sim.frame();
                copy.clearRect(0, 0, 50, 50);
                copy.drawImage(document.querySelector<HTMLCanvasElement>('.art canvas')!, 0, 0, 50, 50);
                most = Math.max(most, copy.getImageData(0, 0, 50, 50).data.filter((x, i) => i % 4 === 3 && x > 20).length);
            }
            return most;
        }, name);
        expect(lit, name).toBeGreaterThan(50);
    }
});
