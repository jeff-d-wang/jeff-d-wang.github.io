// Mark the current tile and name the tab. Showing and hiding sections is pure CSS (:target).
function markCurrent() {
    let title = 'Jeffrey Wang';
    for (const tile of document.querySelectorAll('nav a')) {
        const current = tile.hash === location.hash;
        tile.ariaCurrent = current ? 'page' : null;
        if (current) title = `${tile.textContent.trim()} · ${title}`;
    }
    document.title = title;
}
addEventListener('hashchange', markCurrent);
markCurrent();

// Flicker one letter through random nucleotides, then settle back.
function scramble(span, duration) {
    if (span.className) return; // already flickering
    const char = span.textContent;
    span.style.width = `${span.getBoundingClientRect().width}px`; // keeps neighbors from shifting

    const flicker = () => {
        const base = 'ATCG'[Math.floor(Math.random() * 4)];
        span.textContent = base;
        span.className = `nucleotide-${base}`;
    };
    flicker();
    const timer = setInterval(flicker, 100);
    setTimeout(() => {
        clearInterval(timer);
        span.textContent = char;
        span.className = '';
        span.style.width = '';
    }, duration);
}

// On load every letter of the name flickers and they settle in random order.
// After that, hovering a letter flickers just that one.
function sequenceName(el) {
    const name = el.textContent;
    el.setAttribute('aria-label', name);
    el.replaceChildren(...[...name].map(char => {
        const span = document.createElement('span');
        span.textContent = char;
        return span;
    }));

    const letters = [...el.children].filter(span => span.textContent !== ' ');
    for (const span of letters) span.addEventListener('mouseenter', () => scramble(span, 700));

    let delay = 80, settleAt = 0;
    const shuffled = letters.map(span => [Math.random(), span]).sort((a, b) => a[0] - b[0]);
    for (const [, span] of shuffled) {
        settleAt += delay;
        delay += 30; // each letter takes a little longer than the last
        scramble(span, settleAt);
    }
}
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const name = document.getElementById('dna-text');
    // Letter widths are measured up front, so wait for the font (or for it to fail)
    document.fonts.load(`700 1em ${getComputedStyle(name).fontFamily}`).finally(() => sequenceName(name));
}
