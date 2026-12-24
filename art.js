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

// Each starts with 16 seeds of radius r (or `seeds`), and the pointer adds more. `drops` is the chance per frame of
// another. `steps` is the speed, in time steps per frame (12 if not given). At 12, flicker flashes more than 3 times
// a second (WCAG 2.3.1).
const PATTERNS = [
    // Gray–Scott: feed rate f and kill rate k pick the pattern. Seeds smaller than r die out (worms need big ones).
    // Solo ones stay out of blends.
    { name: 'coral', f: .0545, k: .062, r: 3 },
    { name: 'mitosis', f: .0367, k: .0649, r: 3 },
    { name: 'worms', f: .078, k: .061, r: 5, solo: true },
    { name: 'maze', f: .029, k: .057, r: 3 },
    { name: 'holes', f: .039, k: .058, r: 3 },
    { name: 'fingerprints', f: .037, k: .06, r: 3, steps: 9 },
    { name: 'flicker', f: .022, k: .059, r: 3, solo: true, steps: 4.2 },
    { name: 'drift', f: .014, k: .054, r: 3, solo: true, steps: 7.2 },
    { name: 'writhe', f: .018, k: .051, r: 3, solo: true, steps: 3.6 },
    { name: 'cells', f: .082, k: .059, r: 6, solo: true },
    { name: 'blend', r: 4, seeds: 40, steps: 9 },
    // FitzHugh–Nagumo waves, in Barkley's form: diffusion d, time step dt, recovery rate e (higher makes thinner waves)
    { name: 'spirals', d: .4, dt: .05, e: .16, r: 5, seeds: 8, curl: true, steps: 2.4 },
    { name: 'rain', d: .15, dt: .03, e: .32, r: 5, seeds: 1, drops: 1 / 15, steps: 6 },
];
function dish(W, H) {
    // Pixels per cell; more on big pages, so they grow over as fast. The grid has one more cell on every side, always wall.
    const s = Math.max(2.5, Math.sqrt(W * H / 1.5e5));
    const w = Math.ceil(W / s) + 2, h = Math.ceil(H / s) + 2, n = w * h;
    const img = ctx.createImageData(w, h);
    canvas.width = w - 2; canvas.height = h - 2; // one pixel per cell; the browser smooths it out to full size
    const F = new Float32Array(n), K = new Float32Array(n), mask = new Float32Array(n); // mask: 1 open, 0 wall
    let u, v, u2, v2, c1, c2, pattern, frames, taken, mirrors;

    // The middle of the square where patterns start, and its size, in cells
    const square = button.getBoundingClientRect(), page = canvas.getBoundingClientRect(), size = square.width / s;
    const midX = (square.x - page.x) / s + size / 2 + 1, midY = (square.y - page.y) / s + size / 2 + 1;

    // Draws the open area at one pixel per cell, then finds its walls
    const build = () => {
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
        for (let i = 0; i < n; i++) mask[i] = data[i * 4 + 3] / 255;
        // Pairs of a wall cell and the open cell it mirrors
        mirrors = [];
        for (let i = 0; i < n; i++) if (mask[i] < .5) {
            const o = [1, -1, w, -w, w + 1, w - 1, 1 - w, -1 - w].find(o => mask[i + o] >= .5);
            if (o) mirrors.push(i, i + o);
        }
        mirrors = Int32Array.from(mirrors);
    };

    // Waves start from a spot. Given an angle, it's a piece of wave facing that way with worn-out ground behind it, so its
    // loose ends curl up into spirals; with a radius of 8 those die out, with 14 they last.
    const seed = (cx, cy, r, angle) => {
        for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
            const i = (cy + y) * w + cx + x;
            if (x * x + y * y > r * r || cx + x < 0 || cx + x >= w || !(mask[i] >= .5)) continue;
            const ahead = angle === undefined ? 0 : x * Math.cos(angle) + y * Math.sin(angle);
            if (pattern.dt) { u[i] = ahead >= 0 && ahead < 6 ? 1 : 0; if (ahead < 0) v[i] = .45; }
            else { u[i] = .5; v[i] = rand(.25, .35); }
        }
    };
    const drop = () => {
        const reach = size * (circle || pattern.curl ? .3 : .12);
        const x = Math.floor(still ? rand(0, w) : midX + rand(-reach, reach));
        const y = Math.floor(still ? rand(0, h) : midY + rand(-reach, reach)), i = y * w + x;
        // Rain lands only where the last wave has worn off; elsewhere it would break into spirals that take over
        if (pattern.dt && [0, -10, 10, -10 * w, 10 * w].some(o => v[i + o] > .1)) return;
        if (pattern.curl) seed(x, y, 14, rand(0, Math.PI * 2));
        else seed(x, y, pattern.r);
    };

    const roll = () => {
        let next = !pattern && PATTERNS.find(p => p.name === address.get('pattern'));
        while (!next || next === pattern) next = pick(PATTERNS);
        pattern = next;
        if (pattern.dt) label.textContent = `FitzHugh–Nagumo · ${pattern.name}`;
        else if (pattern.f) {
            F.fill(pattern.f); K.fill(pattern.k);
            label.textContent = `Gray–Scott · ${pattern.name} · f ${pattern.f} k ${pattern.k}`;
        } else {
            // Two patterns blended across the dish in a random direction. Worms is left out:
            // settings between it and the others fill the dish solid.
            const [a, b] = PATTERNS.filter(p => p.f && !p.solo).sort(() => Math.random() - .5);
            const angle = rand(0, Math.PI * 2), ux = Math.cos(angle), uy = Math.sin(angle);
            for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
                const t = clamp01(.5 + (x / w - .5) * ux + (y / h - .5) * uy);
                F[y * w + x] = a.f + (b.f - a.f) * t;
                K[y * w + x] = a.k + (b.k - a.k) * t;
            }
            label.textContent = `Gray–Scott · ${a.name} into ${b.name}`;
        }
        build(); // after the caption changes, as it can be a wall
        u = new Float32Array(n).fill(pattern.dt ? 0 : 1); v = new Float32Array(n);
        // A still picture starts all over the page, to be done sooner
        for (let i = 0; i < (pattern.seeds ?? 16) * (still ? n / 2e4 : 1); i++) drop();
        u2 = u.slice(); v2 = v.slice(); frames = taken = 0;
        const first = pick(COLORS);
        c1 = rgb(first); c2 = rgb(pick(COLORS.filter(c => c !== first)));
    };
    roll();

    return {
        reset: roll,
        // Moves on by one frame; returns the time steps taken since the start
        step() {
            if (pointer.on) seed(Math.floor(pointer.x / s) + 1, Math.floor(pointer.y / s) + 1, pattern.r);
            if (Math.random() < pattern.drops) drop();
            const { d, dt, e } = pattern;
            const speed = still ? 12 : pattern.steps ?? 12;
            // ponytail: a whole page runs slower to keep frames short; WebGL would lift this
            const steps = Math.min(speed, 6e5 / n);
            for (let step = Math.floor(frames * steps); step < Math.floor((frames + 1) * steps); step++, taken++) {
                for (let k = 0; k < mirrors.length; k += 2) {
                    u[mirrors[k]] = u[mirrors[k + 1]]; v[mirrors[k]] = v[mirrors[k + 1]];
                }
                for (let i = 0; i < n; i++) {
                    if (mask[i] < .5) continue;
                    const lapU = .2 * (u[i - 1] + u[i + 1] + u[i - w] + u[i + w])
                        + .05 * (u[i - w - 1] + u[i - w + 1] + u[i + w - 1] + u[i + w + 1]) - u[i];
                    if (dt) {
                        u2[i] = u[i] + d * lapU + dt * 8 * u[i] * (1 - u[i]) * (u[i] - (v[i] + .02) / .75);
                        v2[i] = v[i] + dt * e * (u[i] - v[i]);
                        continue;
                    }
                    const lapV = .2 * (v[i - 1] + v[i + 1] + v[i - w] + v[i + w])
                        + .05 * (v[i - w - 1] + v[i - w + 1] + v[i + w - 1] + v[i + w + 1]) - v[i];
                    const uvv = u[i] * v[i] * v[i];
                    u2[i] = u[i] + lapU - uvv + F[i] * (1 - u[i]);
                    v2[i] = v[i] + .5 * lapV + uvv - (K[i] + F[i]) * v[i];
                }
                [u, u2] = [u2, u]; [v, v2] = [v2, v];
            }
            frames++;
            return taken;
        },
        draw() {
            // Thin parts in the first color, thick parts in the second. Traces under .15 never quite clear between waves and
            // stripes, and would tint the background, so they aren't drawn.
            for (let i = 0; i < n; i++) {
                const val = clamp01(((pattern.dt ? u[i] * .9 + v[i] * .3 : v[i] * 3.2) - .15) / .85), p = i * 4;
                img.data[p] = c1[0] + (c2[0] - c1[0]) * val;
                img.data[p + 1] = c1[1] + (c2[1] - c1[1]) * val;
                img.data[p + 2] = c1[2] + (c2[2] - c1[2]) * val;
                img.data[p + 3] = val * mask[i] * 235;
            }
            ctx.putImageData(img, -1, -1);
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
