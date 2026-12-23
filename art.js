// Turing patterns in a dish on the home page (<canvas id="art">): Gray–Scott reaction–diffusion.
// Every visit picks a pattern and two colors. Hover to seed growth; Reset picks another pattern.

const canvas = document.querySelector('.art canvas');
const label = document.querySelector('.art figcaption');
const ctx = canvas.getContext('2d');
const pointer = { x: 0, y: 0, on: false };
const css = getComputedStyle(document.documentElement);
const COLORS = ['A', 'T', 'C', 'G'].map(b => css.getPropertyValue(`--${b}`).trim());
const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
const rand = (a, b) => a + Math.random() * (b - a);
const pick = list => list[Math.floor(Math.random() * list.length)];
const clamp01 = x => Math.max(0, Math.min(1, x));

// Feed rate f and kill rate k pick the pattern. Seeds smaller than r die out (worms need big ones).
const PATTERNS = [
    { name: 'coral', f: .0545, k: .062, r: 3 },
    { name: 'mitosis', f: .0367, k: .0649, r: 3 },
    { name: 'worms', f: .078, k: .061, r: 5 },
    { name: 'maze', f: .029, k: .057, r: 3 },
    { name: 'holes', f: .039, k: .058, r: 3 },
    { name: 'fingerprints', f: .037, k: .06, r: 3 },
    { name: 'blend', r: 4 },
];
function dish(W, H) {
    const D = Math.min(W, H), ox = (W - D) / 2, oy = (H - D) / 2, s = 2.5;
    const w = Math.ceil(D / s), n = w * w;
    const off = new OffscreenCanvas(w, w), offCtx = off.getContext('2d'), img = offCtx.createImageData(w, w);
    // 1 inside the dish, fading to 0 at its rim
    const mask = new Float32Array(n);
    for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) {
        mask[y * w + x] = clamp01((w / 2 - 1 - Math.hypot(x - w / 2 + .5, y - w / 2 + .5)) / 4);
    }
    const F = new Float32Array(n), K = new Float32Array(n);
    let u, v, u2, v2, c1, c2, pattern;

    const seed = (cx, cy, r) => {
        for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
            if (x * x + y * y > r * r) continue;
            const i = ((cy + y + w) % w) * w + ((cx + x + w) % w);
            u[i] = .5; v[i] = rand(.25, .35);
        }
    };

    const roll = () => {
        let next;
        do next = pick(PATTERNS); while (next === pattern);
        pattern = next;
        if (pattern.f) {
            F.fill(pattern.f); K.fill(pattern.k);
            label.textContent = `Gray–Scott · ${pattern.name} · f ${pattern.f} k ${pattern.k}`;
        } else {
            // Two patterns blended across the dish in a random direction. Worms is left out:
            // settings between it and the others fill the dish solid.
            const [a, b] = PATTERNS.filter(p => p.f && p.name !== 'worms').sort(() => Math.random() - .5);
            const angle = rand(0, Math.PI * 2), ux = Math.cos(angle), uy = Math.sin(angle);
            for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) {
                const t = clamp01(.5 + (x / w - .5) * ux + (y / w - .5) * uy);
                F[y * w + x] = a.f + (b.f - a.f) * t;
                K[y * w + x] = a.k + (b.k - a.k) * t;
            }
            label.textContent = `Gray–Scott · ${a.name} into ${b.name}`;
        }
        u = new Float32Array(n).fill(1); v = new Float32Array(n); u2 = new Float32Array(n); v2 = new Float32Array(n);
        for (let i = 0; i < (pattern.f ? 16 : 40); i++) seed(Math.floor(rand(.2, .8) * w), Math.floor(rand(.2, .8) * w), pattern.r);
        const first = pick(COLORS);
        c1 = rgb(first); c2 = rgb(pick(COLORS.filter(c => c !== first)));
    };
    roll();

    return {
        reset: roll,
        frame() {
            const px = Math.floor((pointer.x - ox) / s), py = Math.floor((pointer.y - oy) / s);
            if (pointer.on && Math.hypot(px - w / 2, py - w / 2) < w / 2 - pattern.r) seed(px, py, pattern.r);
            for (let step = 0; step < 12; step++) {
                for (let y = 0; y < w; y++) {
                    const ym = ((y - 1 + w) % w) * w, y0 = y * w, yp = ((y + 1) % w) * w;
                    for (let x = 0; x < w; x++) {
                        const xm = (x - 1 + w) % w, xp = (x + 1) % w, i = y0 + x;
                        const lapU = .2 * (u[y0 + xm] + u[y0 + xp] + u[ym + x] + u[yp + x])
                            + .05 * (u[ym + xm] + u[ym + xp] + u[yp + xm] + u[yp + xp]) - u[i];
                        const lapV = .2 * (v[y0 + xm] + v[y0 + xp] + v[ym + x] + v[yp + x])
                            + .05 * (v[ym + xm] + v[ym + xp] + v[yp + xm] + v[yp + xp]) - v[i];
                        const uvv = u[i] * v[i] * v[i];
                        u2[i] = u[i] + lapU - uvv + F[i] * (1 - u[i]);
                        v2[i] = v[i] + .5 * lapV + uvv - (K[i] + F[i]) * v[i];
                    }
                }
                [u, u2] = [u2, u]; [v, v2] = [v2, v];
            }
            // Thin parts in the first color, thick parts in the second
            for (let i = 0; i < n; i++) {
                const val = clamp01(v[i] * 3.2), p = i * 4;
                img.data[p] = c1[0] + (c2[0] - c1[0]) * val;
                img.data[p + 1] = c1[1] + (c2[1] - c1[1]) * val;
                img.data[p + 2] = c1[2] + (c2[2] - c1[2]) * val;
                img.data[p + 3] = val * mask[i] * 235;
            }
            offCtx.putImageData(img, 0, 0);
            ctx.clearRect(0, 0, W, H);
            ctx.imageSmoothingEnabled = true;
            ctx.drawImage(off, ox, oy, D, D);
        },
    };
}

let sim, W = 0, H = 0, last = 0;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

function resize() {
    const dpr = devicePixelRatio || 1;
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    sim = W && H ? dish(W, H) : null; // hidden while a section is open
    // Without motion, grow the pattern ahead and show it still
    if (sim && still) for (let i = 0; i < 300; i++) sim.frame();
}

function tick(now) {
    requestAnimationFrame(tick);
    if (now - last < 15) return; // steps are per frame, so fast displays mustn't speed it up
    last = now;
    if (sim && !still && !document.hidden) sim.frame();
}

canvas.addEventListener('pointermove', e => { pointer.x = e.offsetX; pointer.y = e.offsetY; pointer.on = true; });
canvas.addEventListener('pointerleave', () => { pointer.on = false; });
document.querySelector('.art button').addEventListener('click', () => {
    sim?.reset();
    if (still) for (let i = 0; i < 300; i++) sim?.frame();
});
new ResizeObserver(resize).observe(canvas);
requestAnimationFrame(tick);
