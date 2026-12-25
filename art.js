// Living patterns that grow over the home page: Gray–Scott and FitzHugh–Nagumo reaction–diffusion.
// Every visit picks a pattern and two colors. Hover to disturb it; click for another pattern.
// The name, tiles, caption and page edges are mirrors: patterns meet their own reflection there, so they bounce off
// or bend around.
//
// index.html?circle keeps them in a round dish instead, as they first were. ?pattern=coral starts with coral.

const canvas = document.querySelector('.art canvas');
const button = document.querySelector('.art button'); // holds the canvas
const label = document.querySelector('.art figcaption span');
const ctx = canvas.getContext('2d');
const title = document.getElementById('dna-text');
const address = new URLSearchParams(location.search), circle = address.has('circle');
document.documentElement.classList.toggle('circle', circle);
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const pointer = { x: 0, y: 0, on: false };
const css = getComputedStyle(document.documentElement);
const COLORS = ['A', 'T', 'C', 'G'].map(b => css.getPropertyValue(`--${b}`).trim());
const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
const rand = (a, b) => a + Math.random() * (b - a);
const pick = list => list[Math.floor(Math.random() * list.length)];
const clamp01 = x => Math.max(0, Math.min(1, x));

// Each grows from `seeds` spots (16) of radius r cells, within `reach` (.12) of the middle; .5 is the edge of the square
// that .art lays out. `steps` is its speed, in time steps per frame, and `zoom` (1) its size. They're tuned together so
// that every pattern covers a page in about as long as holes, 22 seconds. Check changes to moving ones for flashing:
// 3 times a second is the limit (WCAG 2.3.1), which flicker passes at 12 steps.
const PATTERNS = [
    // Gray–Scott: feed rate f and kill rate k pick the pattern. Seeds smaller than r die out (worms need big ones).
    // Solo ones stay out of blends.
    { name: 'coral', f: .0545, k: .062, r: 3, zoom: 1.2, steps: 8.4 },
    { name: 'mitosis', f: .028, k: .061, r: 3, zoom: 1.1, steps: 7.2 },
    { name: 'worms', f: .068, k: .0617, r: 5, solo: true, seeds: 24, reach: .2, zoom: 1.5, steps: 12.7 },
    { name: 'maze', f: .029, k: .057, r: 3, steps: 4 },
    { name: 'holes', f: .039, k: .058, r: 3, steps: 4 },
    { name: 'fingerprints', f: .037, k: .06, r: 3, steps: 5.6 },
    { name: 'flicker', f: .022, k: .058, r: 3, solo: true, zoom: 1.25, steps: 4.8 },
    { name: 'drift', f: .014, k: .054, r: 3, solo: true, steps: 5.4 },
    { name: 'writhe', f: .018, k: .051, r: 3, solo: true, steps: 2.7 },
    // Tiny cells that open into bubbles and press together. New ones keep appearing, `grow` grid cells further out each
    // time step, but ever fewer: a third as many after `spawn` steps. In all there are up to `seeds` per 20,000 grid
    // cells. Each needs `room` grid cells free around it: with less, some get squeezed into worms; with more, bubbles grow
    // so large that they fold into a maze. The cursor cuts them, and they slowly grow back.
    { name: 'cells', f: .06, k: .063, r: 4, solo: true, cut: true, seeds: 60, spawn: 2000, grow: .06, room: 18, steps: 2.4 },
    { name: 'blend', r: 4, seeds: 40 }, // two of the others, at their average speed and size
    // FitzHugh–Nagumo waves, in Barkley's form: diffusion d, time step dt, recovery rate e (higher makes thinner waves).
    // `drops` is the chance per frame of another seed.
    { name: 'spirals', d: .4, dt: .05, e: .16, r: 5, seeds: 8, reach: .25, curl: true, zoom: .75, steps: 1.6 },
    { name: 'rain', d: .15, dt: .03, e: .32, r: 5, seeds: 1, drops: 1 / 15, steps: 2.9 },
    // Off for now. Caustics, the net of light on the bottom of a pool: water `depth` deep, stirred by ripples of radius r.
    // `grow` is how many cells further out the stirring gets each time step.
    // { name: 'caustics', depth: 40, r: 10, seeds: 0, grow: .17, zoom: .8, steps: 1.25 },
];

// The math, on a grid of w × h cells: mask is 1 where open and 0 in walls, all around the edge too. Patterns start
// around mid, or all over if `everywhere`. Uses nothing of the page, so it can also run in a background worker.
function simulate(pattern, w, h, mask, mid, everywhere) {
    const { d, dt, e, r, f, k, f2 = f, k2 = k, seeds = 16, depth, grow, spawn, room } = pattern, n = w * h;
    let u = new Float32Array(n).fill(dt || depth ? 0 : 1), v = new Float32Array(n), due = 0, taken = 0;
    const F = new Float32Array(n), K = new Float32Array(n);
    // A blend goes from f, k to f2, k2 across the page, in a random direction
    const angle = rand(0, Math.PI * 2), ux = Math.cos(angle), uy = Math.sin(angle);
    for (let i = 0; i < n; i++) {
        const t = clamp01(.5 + (i % w / w - .5) * ux + (Math.floor(i / w) / h - .5) * uy);
        F[i] = f + (f2 - f) * t; K[i] = k + (k2 - k) * t;
    }
    // Pairs of a wall cell and the open cell it mirrors
    let mirrors = [];
    for (let i = 0; i < n; i++) if (mask[i] < .5) {
        const o = [1, -1, w, -w, w + 1, w - 1, 1 - w, -1 - w].find(o => mask[i + o] >= .5);
        if (o) mirrors.push(i, i + o);
    }
    mirrors = Int32Array.from(mirrors);
    const reflect = () => {
        for (let k = 0; k < mirrors.length; k += 2) { u[mirrors[k]] = u[mirrors[k + 1]]; v[mirrors[k]] = v[mirrors[k + 1]]; }
    };

    const cut = (cx, cy) => {
        for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
            const i = (cy + y) * w + cx + x;
            if (x * x + y * y <= r * r && cx + x >= 0 && cx + x < w && mask[i] >= .5) { u[i] = 1; v[i] = 0; }
        }
    };
    // Waves start from a spot. Given an angle, it's a piece of wave facing that way with worn-out ground behind it, so its
    // loose ends curl up into spirals; with a radius of 8 those die out, with 14 they last.
    const seed = (cx, cy, r, angle) => {
        for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
            const i = (cy + y) * w + cx + x;
            if (x * x + y * y > r * r || cx + x < 0 || cx + x >= w || !(mask[i] >= .5)) continue;
            const ahead = angle === undefined ? 0 : x * Math.cos(angle) + y * Math.sin(angle);
            if (dt) { u[i] = ahead >= 0 && ahead < 6 ? 1 : 0; if (ahead < 0) v[i] = .45; }
            else { u[i] = .5; v[i] = rand(.25, .35); }
        }
    };
    const drop = () => {
        const x = Math.floor(everywhere ? rand(0, w) : mid.x + rand(-mid.reach, mid.reach));
        const y = Math.floor(everywhere ? rand(0, h) : mid.y + rand(-mid.reach, mid.reach)), i = y * w + x;
        // Rain lands only where the last wave has worn off; elsewhere it would break into spirals that take over
        if (dt && [0, -10, 10, -10 * w, 10 * w].some(o => v[i + o] > .1)) return;
        if (pattern.curl) seed(x, y, 14, rand(0, Math.PI * 2));
        else seed(x, y, r);
    };
    // Another cell, mostly near the middle at first; tries again if there's no room
    const sprout = () => {
        const gap = room + (everywhere ? 8 : 0); // all at once, the others haven't grown yet
        for (let tries = 0; tries < 30; tries++) {
            const angle = rand(0, Math.PI * 2), far = -Math.log(Math.random()) * (mid.reach + taken * grow);
            const x = Math.round(everywhere ? rand(0, w) : mid.x + far * Math.cos(angle));
            const y = Math.round(everywhere ? rand(0, h) : mid.y + far * Math.sin(angle));
            let free = x > 0 && x < w - 1 && mask[y * w + x] >= .5;
            for (let b = -gap; b <= gap; b += 6) for (let a = -gap; a <= gap; a += 6) if (v[(y + b) * w + x + a] > .1) free = false;
            if (free) return seed(x, y, r);
        }
    };
    // Water: u is its height and v how fast that rises. Pushes it up or down in a soft round spot.
    const push = (cx, cy, r, force) => {
        const far = Math.ceil(r * 2.5);
        for (let y = Math.max(1, cy - far); y <= Math.min(h - 2, cy + far); y++)
            for (let x = Math.max(1, cx - far); x <= Math.min(w - 2, cx + far); x++)
                v[y * w + x] += force * Math.exp(-((x - cx) ** 2 + (y - cy) ** 2) / (r * r));
    };
    // Many small random pushes add up to ripples from all sides
    const stir = () => {
        const reach = everywhere ? Infinity : mid.reach + taken * grow;
        for (let due = n * 4e-5; Math.random() < due; due--) {
            const x = Math.floor(rand(0, w)), y = Math.floor(rand(0, h));
            if (Math.hypot(x - mid.x, y - mid.y) < reach) push(x, y, r * rand(.7, 1.5), Math.random() < .5 ? -.05 : .05);
        }
    };
    // Light is bent towards the crests around it, and lands that far off on the bottom, shared by the 4 cells there. Two
    // beams per cell, from its middle and its corner: with one, stretched light shows gaps.
    const light = new Float32Array(depth ? n : 0), glow = light.slice();
    const land = (x, y) => {
        if (!(x >= 1 && y >= 1 && x < w - 2 && y < h - 2)) return;
        const left = x | 0, top = y | 0, fx = (x - left) / 2, fy = y - top, i = top * w + left;
        light[i] += (.5 - fx) * (1 - fy); light[i + 1] += fx * (1 - fy);
        light[i + w] += (.5 - fx) * fy; light[i + w + 1] += fx * fy;
    };
    const shine = () => {
        reflect();
        light.fill(0);
        const bend = depth / 2;
        for (let y = 1; y < h - 1; y++) for (let x = 1, i = y * w + 1; x < w - 1; x++, i++) if (mask[i] >= .5) {
            const here = u[i], right = u[i + 1], below = u[i + w], across = u[i + w + 1];
            land(x + bend * (right - u[i - 1]), y + bend * (below - u[i - w]));
            land(x + .5 + bend * (right + across - here - below), y + .5 + bend * (below + across - here - right));
        }
        // What's drawn is how far it's above the usual amount of 1, averaged with the cells around to even it out. Sums of
        // three cells above each other move along, as in step().
        for (let i = w, a = 0, b = 0; i < n - w; i++) {
            const c = light[i - w] + 2 * light[i] + light[i + w], extra = (a + 2 * b + c) / 16 - 1;
            glow[i - 1] = extra > 0 ? 1 - Math.exp(-.9 * extra) : 0;
            a = b; b = c;
        }
    };

    const all = seeds * n / 2e4;
    for (let i = 0; i < (everywhere ? all : spawn ? 0 : seeds); i++) spawn ? sprout() : drop(); // more all over, to be done sooner
    let u2 = u.slice(), v2 = v.slice();

    return {
        touch: (x, y) => pattern.cut ? cut(x, y) : depth ? push(x, y, r / 2, -.1) : seed(x, y, r),
        // Moves on by one frame; returns the time steps taken since the start
        step(speed) {
            if (Math.random() < pattern.drops) drop();
            for (due += speed; taken + 1 <= due; taken++) {
                if (depth) stir();
                if (spawn && !everywhere && Math.random() < all / spawn * Math.exp(-taken / spawn)) sprout();
                reflect();
                for (let y = 1; y < h - 1; y++) {
                    // Per field: the cell, the ones left and right of it, and three sums of the ones above and below. They
                    // move along the row, so each cell reads 3 new values instead of 9, which halves the time.
                    let i = y * w + 1;
                    let ul = u[i - 1], um = u[i], uA = u[i - w - 1] + u[i + w - 1], uB = u[i - w] + u[i + w];
                    let vl = v[i - 1], vm = v[i], vA = v[i - w - 1] + v[i + w - 1], vB = v[i - w] + v[i + w];
                    for (const end = i + w - 2; i < end; i++) {
                        const ur = u[i + 1], uC = u[i - w + 1] + u[i + w + 1];
                        const vr = v[i + 1], vC = v[i - w + 1] + v[i + w + 1];
                        if (mask[i] >= .5) {
                            const lapU = .2 * (ul + ur + uB) + .05 * (uA + uC) - um;
                            if (depth) {
                                const lapV = .2 * (vl + vr + vB) + .05 * (vA + vC) - vm;
                                v2[i] = vm * .996 + .3 * lapU + .1 * lapV - 1e-4 * um; // they die down, small ones first
                                u2[i] = um + v2[i];
                            } else if (dt) {
                                u2[i] = um + d * lapU + dt * 8 * um * (1 - um) * (um - (vm + .02) / .75);
                                v2[i] = vm + dt * e * (um - vm);
                            } else {
                                const lapV = .2 * (vl + vr + vB) + .05 * (vA + vC) - vm, uvv = um * vm * vm;
                                u2[i] = um + lapU - uvv + F[i] * (1 - um);
                                v2[i] = vm + .5 * lapV + uvv - (K[i] + F[i]) * vm;
                            }
                        }
                        ul = um; um = ur; uA = uB; uB = uC;
                        vl = vm; vm = vr; vA = vB; vB = vC;
                    }
                }
                [u, u2] = [u2, u]; [v, v2] = [v2, v];
            }
            return taken;
        },
        // Thin parts in the first color, thick parts in the second. Traces under .15 never quite clear between waves and
        // stripes, and would tint the background, so they aren't drawn.
        paint(data, c1, c2) {
            if (depth) shine();
            for (let i = 0; i < n; i++) {
                const amount = depth ? glow[i] : dt ? u[i] * .9 + v[i] * .3 : v[i] * 3.2;
                const val = clamp01((amount - .15) / .85), p = i * 4;
                data[p] = c1[0] + (c2[0] - c1[0]) * val;
                data[p + 1] = c1[1] + (c2[1] - c1[1]) * val;
                data[p + 2] = c1[2] + (c2[2] - c1[2]) * val;
                data[p + 3] = val * mask[i] * 235;
            }
        },
    };
}

// Pixels per cell, before zoom; more on big pages, so they take no longer to cover
const cellSize = (W, H) => Math.max(2.5, Math.sqrt(W * H / 1.5e5));
// Time steps per frame that keep frames short on a grid of n cells
const most = n => 1.2e6 / n;

// Two patterns to blend. Worms is left out: settings between it and the others fill the page solid.
function blend() {
    const [a, b] = PATTERNS.filter(p => p.f && !p.solo).sort(() => Math.random() - .5);
    return {
        f: a.f, k: a.k, f2: b.f, k2: b.k, title: `${a.name} into ${b.name}`,
        steps: (a.steps + b.steps) / 2, zoom: ((a.zoom ?? 1) + (b.zoom ?? 1)) / 2,
    };
}

function dish(W, H) {
    let s, w, h, grid, img, c1, c2, pattern, from;

    // Draws the open area at one pixel per cell: 1 is open, 0 wall
    const walls = page => {
        const offCtx = new OffscreenCanvas(w, h).getContext('2d');
        offCtx.setTransform((w - 2) / W, 0, 0, (h - 2) / H, 1, 1);
        offCtx.beginPath();
        offCtx.roundRect(0, 0, W, H, circle ? W / 2 : 0);
        offCtx.fill();
        if (!circle) {
            offCtx.globalCompositeOperation = 'destination-out';
            for (const tile of document.querySelectorAll('nav a')) {
                const r = tile.getBoundingClientRect();
                offCtx.beginPath();
                offCtx.roundRect(r.x - page.x, r.y - page.y, r.width, r.height, parseFloat(getComputedStyle(tile).borderRadius));
                offCtx.fill();
            }
            // The name and caption, letter by letter, with a little room around each
            for (const [text, room] of [[title, 5], [label, 4]]) {
                const r = text.getBoundingClientRect(), style = getComputedStyle(text);
                offCtx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
                offCtx.lineWidth = room * 2; offCtx.lineJoin = 'round';
                let x = r.x - page.x;
                for (const letter of (text.ariaLabel ?? text.textContent).toUpperCase()) {
                    const { width, fontBoundingBoxAscent } = offCtx.measureText(letter);
                    offCtx.strokeText(letter, x, r.y - page.y + fontBoundingBoxAscent);
                    offCtx.fillText(letter, x, r.y - page.y + fontBoundingBoxAscent);
                    x += width + parseFloat(style.letterSpacing);
                }
            }
        }
        const { data } = offCtx.getImageData(0, 0, w, h);
        return Float32Array.from({ length: w * h }, (_, i) => data[i * 4 + 3] / 255);
    };

    const reset = () => {
        let next = !pattern && PATTERNS.find(p => p.name === address.get('pattern'));
        while (!next || next.name === pattern?.name) next = pick(PATTERNS);
        pattern = next.name === 'blend' ? { ...next, ...blend() } : next;
        label.textContent = pattern.depth ? `Wave equation · ${pattern.name}` : pattern.dt ? `FitzHugh–Nagumo · ${pattern.name}`
            : `Gray–Scott · ${pattern.title ?? `${pattern.name} · f ${pattern.f} k ${pattern.k}`}`;

        // The grid has one more cell on every side, always wall
        s = cellSize(W, H) * (pattern.zoom ?? 1);
        w = Math.ceil(W / s) + 2; h = Math.ceil(H / s) + 2;
        img = ctx.createImageData(w, h);
        const square = button.getBoundingClientRect(), page = canvas.getBoundingClientRect();
        grid = simulate(pattern, w, h, walls(page), { // walls after the caption, as it's one of them
            x: (square.x - page.x + square.width / 2) / s + 1,
            y: (square.y - page.y + square.height / 2) / s + 1,
            reach: square.width / s * (circle ? .3 : pattern.reach ?? .12),
        }, still);
        from = null;
        const first = pick(COLORS);
        c1 = rgb(first); c2 = rgb(pick(COLORS.filter(c => c !== first)));
    };
    reset();

    return {
        reset,
        step() {
            const to = pointer.on && { x: Math.floor(pointer.x / s) + 1, y: Math.floor(pointer.y / s) + 1 };
            if (to) {
                // A cut has no gaps, however fast the cursor moves
                const { x, y } = pattern.cut && from || to, far = Math.ceil(Math.hypot(to.x - x, to.y - y)) || 1;
                for (let i = 1; i <= far; i++) grid.touch(Math.round(x + (to.x - x) * i / far), Math.round(y + (to.y - y) * i / far));
            }
            from = to;
            return grid.step(Math.min(still ? 12 : pattern.steps, most(w * h)));
        },
        draw() {
            grid.paint(img.data, c1, c2);
            if (canvas.width !== w - 2 || canvas.height !== h - 2) { canvas.width = w - 2; canvas.height = h - 2; }
            ctx.putImageData(img, -1, -1); // one pixel per cell; the browser smooths it out to full size
        },
    };
}

const STILL = 2400; // time steps before a still picture is shown
let sim, W = 0, H = 0, last = 0, grown = 0;

// Starts over when the home page changes size. Opening a section changes it too, but leaves the art to fade away as it is.
const area = circle ? button : document.documentElement;
function resize() {
    if (document.querySelector('section:target') || area.offsetWidth === W && area.offsetHeight === H) return;
    W = area.offsetWidth; H = area.offsetHeight;
    canvas.style.width = `${W}px`; canvas.style.height = `${H}px`;
    sim = dish(W, H);
    grown = 0;
}

const look = getComputedStyle(canvas);
function tick(now) {
    requestAnimationFrame(tick);
    if (now - last < 15) return; // steps are per frame, so fast displays mustn't speed it up
    last = now;
    if (!sim || document.hidden || look.visibility === 'hidden') return; // hidden: a section is open
    if (!still) { sim.step(); sim.draw(); return; }
    // Without motion, grow the pattern unseen, then show it once
    if (grown >= STILL) return;
    for (let i = 0; i < 3; i++) grown = sim.step();
    if (grown >= STILL) sim.draw();
}

button.addEventListener('pointermove', e => { pointer.x = e.offsetX; pointer.y = e.offsetY; pointer.on = true; });
button.addEventListener('pointerleave', () => { pointer.on = false; });
button.addEventListener('click', () => {
    pointer.on = false; // the new pattern starts undisturbed, until the pointer moves
    sim?.reset();
    grown = 0;
});
// Patterns go around the letters, so wait for their font (or for it to fail)
document.fonts.load(`700 1em ${getComputedStyle(title).fontFamily}`).finally(() => {
    new ResizeObserver(resize).observe(area);
    addEventListener('hashchange', resize);
    requestAnimationFrame(tick);
});
