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

// Name appears as flickering nucleotides that settle, in random order, into letters.
// Plays on load and again whenever the pointer enters the name.
function sequenceName(el) {
    const name = el.textContent;
    el.setAttribute('aria-label', name);
    el.textContent = '';

    const letters = [];
    for (const char of name) {
        const span = document.createElement('span');
        span.textContent = char;
        el.append(span);
        if (char !== ' ') letters.push({ span, char });
    }

    let hidden = [];
    const flicker = () => {
        for (const { span } of hidden) {
            const base = 'ATCG'[Math.floor(Math.random() * 4)];
            span.textContent = base;
            span.className = `nucleotide-${base}`;
        }
    };

    const play = () => {
        if (hidden.length) return; // already running
        hidden = letters
            .map(letter => ({ ...letter, order: Math.random() }))
            .sort((a, b) => a.order - b.order);
        flicker();
        const timer = setInterval(flicker, 100);

        let delay = 80;
        const reveal = () => {
            const { span, char } = hidden.shift();
            span.textContent = char;
            span.className = '';
            if (!hidden.length) return clearInterval(timer);
            delay += 30; // each letter takes a little longer than the last
            setTimeout(reveal, delay);
        };
        setTimeout(reveal, delay);
    };

    el.addEventListener('mouseenter', play);
    play();
}
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    sequenceName(document.getElementById('dna-text'));
}
