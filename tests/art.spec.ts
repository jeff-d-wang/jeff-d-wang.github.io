import { test, expect } from '@playwright/test';

declare const PATTERNS: { name: string, steps?: number }[], sim: { reset(): void, step(): number, draw(): void };

// Serves the folder itself
test.beforeEach(({ page }) => page.route('http://site/**', route => route.fulfill({ path: `.${new URL(route.request().url()).pathname}` })));

// styles.css arrives late here. Safari used to run the scripts before it, so the art had no colors to draw with.
test('home page art draws even when the CSS is slow', async ({ page }) => {
    await page.route('http://site/styles.css', async route => {
        await new Promise(done => setTimeout(done, 500));
        await route.fulfill({ path: 'styles.css' });
    });
    await page.goto('http://site/index.html?circle&pattern=coral');
    // Pixels drawn, out of a 50 × 50 copy taken right after a frame
    await expect.poll(() => page.evaluate(() => new Promise<number>(done => requestAnimationFrame(() => {
        const copy = new OffscreenCanvas(50, 50).getContext('2d')!;
        copy.drawImage(document.querySelector<HTMLCanvasElement>('.art canvas')!, 0, 0, 50, 50);
        done(copy.getImageData(0, 0, 50, 50).data.filter((x, i) => i % 4 === 3 && x > 20).length);
    })))).toBeGreaterThan(50);
});

for (const address of ['', '?circle']) test(`clicking the art, or pressing Enter on it, picks another pattern ${address}`, async ({ page }) => {
    await page.goto(`http://site/index.html${address}`);
    const caption = page.locator('.art figcaption');
    await expect(caption).not.toBeEmpty();
    let shown = await caption.innerText();
    await page.locator('.art canvas').click();
    await expect(caption).not.toHaveText(shown, { ignoreCase: true });
    shown = await caption.innerText();
    await page.getByRole('button', { name: 'New pattern' }).press('Enter');
    await expect(caption).not.toHaveText(shown, { ignoreCase: true });
});

// A pattern with the wrong settings burns out and leaves the page empty, mostly within 3600 time steps
test('every pattern stays alive', async ({ page }) => {
    test.slow(); // simulates over a minute of patterns
    await page.setViewportSize({ width: 400, height: 400 });
    await page.goto('http://site/index.html');
    await page.waitForFunction(() => sim);
    const names = await page.evaluate(() => PATTERNS.map(p => p.name));
    for (const name of names) {
        const lit = await page.evaluate(name => {
            const caption = document.querySelector('.art figcaption')!;
            const shown = () => caption.textContent!.includes(' into ') ? 'blend' : caption.textContent!.split(' · ')[1];
            do sim.reset(); while (shown() !== name);
            while (sim.step() < 3600);
            // Pixels drawn, out of a 50 × 50 copy. Rain can be between drops, so give it a second.
            const copy = new OffscreenCanvas(50, 50).getContext('2d', { willReadFrequently: true })!;
            let most = 0;
            for (let i = 0; i < 60 && most <= 50; i++) {
                sim.step();
                sim.draw();
                copy.clearRect(0, 0, 50, 50);
                copy.drawImage(document.querySelector<HTMLCanvasElement>('.art canvas')!, 0, 0, 50, 50);
                most = Math.max(most, copy.getImageData(0, 0, 50, 50).data.filter((x, i) => i % 4 === 3 && x > 20).length);
            }
            return most;
        }, name);
        expect(lit, name).toBeGreaterThan(50);
    }
});

test('patterns grow over the page and around the tiles, name and caption', async ({ page }) => {
    test.slow(); // simulates a whole page
    await page.setViewportSize({ width: 400, height: 700 });
    await page.goto('http://site/index.html?pattern=holes');
    await page.waitForFunction(() => sim);
    const [top, tile, name, caption] = await page.evaluate(() => {
        while (sim.step() < 9000);
        sim.draw();
        // Share of pixels drawn in part of the page
        const drawn = (x: number, y: number, w: number, h: number) => {
            const canvas = document.querySelector<HTMLCanvasElement>('.art canvas')!, copy = new OffscreenCanvas(w, h).getContext('2d')!;
            copy.drawImage(canvas, -x, -y, canvas.clientWidth, canvas.clientHeight);
            return copy.getImageData(0, 0, w, h).data.filter((a, i) => i % 4 === 3 && a > 20).length / (Math.floor(w) * Math.floor(h));
        };
        const tile = document.querySelector('nav a')!.getBoundingClientRect();
        // A line through the middle of the first letters
        const line = (selector: string) => {
            const r = document.querySelector(selector)!.getBoundingClientRect();
            return drawn(r.x + 2, r.y + r.height / 2, 50, 1);
        };
        return [drawn(0, 0, 400, 10), drawn(tile.x + 5, tile.y + 5, tile.width - 10, tile.height - 10), line('#dna-text'), line('.art figcaption span')];
    });
    expect(top).toBeGreaterThan(.5);
    expect(tile).toBe(0);
    expect(name).toBeLessThan(.1);
    expect(caption).toBeLessThan(.1);
});

test('the cursor cuts cells, without gaps', async ({ page }) => {
    test.slow(); // simulates a whole page
    await page.setViewportSize({ width: 900, height: 600 });
    await page.goto('http://site/index.html?pattern=cells');
    await page.waitForFunction(() => sim);
    // Share of pixels drawn along a line from (400, 300) to (800, 300)
    const drawn = () => page.evaluate(() => {
        sim.draw();
        const canvas = document.querySelector<HTMLCanvasElement>('.art canvas')!, copy = new OffscreenCanvas(400, 1).getContext('2d')!;
        copy.drawImage(canvas, -400, -300, canvas.clientWidth, canvas.clientHeight);
        return copy.getImageData(0, 0, 400, 1).data.filter((a, i) => i % 4 === 3 && a > 20).length / 400;
    });
    await page.evaluate(() => { while (sim.step() < 4000); });
    expect(await drawn()).toBeGreaterThan(.2);
    await page.evaluate(() => {
        // offsetX and offsetY count from the canvas, which covers the page
        for (const x of [400, 800]) {
            document.querySelector('.art canvas')!.dispatchEvent(new PointerEvent('pointermove', { clientX: x, clientY: 300, bubbles: true }));
            sim.step();
        }
    });
    expect(await drawn()).toBeLessThan(.05);
});

test('the art fades away when a section opens, and is still there after', async ({ page }) => {
    await page.goto('http://site/index.html');
    const caption = page.locator('.art figcaption'), art = page.locator('.art');
    await expect(caption).not.toBeEmpty();
    const shown = await caption.textContent();
    const size = () => page.locator('.art canvas').evaluate((c: HTMLCanvasElement) => [c.width, c.height, c.style.height].join());
    const before = await size();
    // Gallery is taller than the home page, and mustn't stretch the art while it fades
    const fading = await page.evaluate(() => {
        location.hash = 'gallery';
        const art = document.querySelector('.art')!;
        return art.getAnimations().length > 0 && getComputedStyle(art).visibility === 'visible';
    });
    expect(fading).toBe(true);
    expect(await size()).toBe(before);
    await expect(art).toBeHidden();
    await page.locator('#dna-text').click();
    await expect(art).toBeVisible();
    await expect(art).toHaveCSS('opacity', '1');
    expect(await caption.textContent()).toBe(shown);
    expect(await size()).toBe(before);
});
