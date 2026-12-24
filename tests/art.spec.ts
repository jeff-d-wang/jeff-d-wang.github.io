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
