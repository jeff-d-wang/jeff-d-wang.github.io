import { test, expect } from '@playwright/test';

test('About photos start with the same one, move on by themselves and go around', async ({ page }) => {
    const photo = () => page.locator('.portrait img').last().evaluate((img: HTMLImageElement) => img.src.split('/').pop());
    const wait = async (ms: number) => { await page.clock.runFor(ms); await page.waitForTimeout(150); };
    await page.route('http://site/**', route => route.fulfill({ path: `.${new URL(route.request().url()).pathname}` }));
    await page.clock.install({ time: 0 });
    await page.goto('http://site/index.html');
    const count = await page.evaluate('PHOTOS.about.length') as number;
    const first = await photo();

    await page.clock.pauseAt(60_000); // a minute with About closed moves nothing; from here only wait() moves the clock
    await page.goto('http://site/index.html#about');
    await wait(4_900);
    expect(await photo()).toBe(first);

    const seen = new Set([first]);
    for (let i = 1; i < count; i++) {
        await wait(5_000);
        seen.add(await photo());
    }
    expect(seen.size).toBe(count);
    await wait(5_000);
    expect(await photo()).toBe(first);

    await page.locator('.portrait').click(); // skips ahead, and the pointer then holds it
    await expect.poll(photo).not.toBe(first);
    const held = await photo();
    await wait(12_000);
    expect(await photo()).toBe(held);
    await expect(page.locator('.portrait img')).toHaveCount(1); // faded-out photos are gone

    await page.goto('http://site/index.html#food');
    await page.goto('http://site/index.html#about');
    expect(await photo()).toBe(first);
});
