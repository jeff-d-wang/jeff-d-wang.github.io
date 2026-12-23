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

const shuffled = list => list
    .map(item => [Math.random(), item])
    .sort((a, b) => a[0] - b[0])
    .map(([, item]) => item);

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
    for (const span of shuffled(letters)) {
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

// Photos. The lists live in photos.js, which add_photos.py writes.
function photoImage(album, photo, folder = '') {
    const img = document.createElement('img');
    img.loading = folder ? 'lazy' : 'eager';
    img.alt = photo.text || `Photo from ${photo.date.slice(0, 10)}`;
    img.src = `images/${album}/${folder}${photo.file}`;
    return img;
}

// Animates whatever update() changes (timing in styles.css). Browsers without view transitions,
// and visitors who ask for reduced motion, get an instant switch.
function animate(update) {
    const still = !document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (still) return Promise.resolve(update());
    return document.startViewTransition(update).finished;
}
const decoded = img => img.decode().catch(() => {}); // wait for the new photo before animating to it

// About: each click shows the next photo of an order shuffled on load
function portrait(button) {
    const images = shuffled(PHOTOS.about).map(photo => photoImage('about', photo, 'small/'));
    button.disabled = images.length < 2;
    let i = 0;
    const show = () => {
        button.replaceChildren(images[i]);
        images[(i + 1) % images.length].loading = 'eager'; // have the next one ready
        return decoded(images[i]);
    };
    button.addEventListener('click', () => animate(() => {
        i = (i + 1) % images.length;
        return show();
    }));
    if (images.length) show();
}
portrait(document.querySelector('.portrait'));

// Food and Gallery: newest first; a click enlarges the photo with its text
const viewer = document.getElementById('viewer');
let step = () => {}; // moves the open viewer to a neighboring photo
let shown = null;    // grid button of the photo in the viewer

// Opening grows the clicked thumbnail into the viewer (closing shrinks it back) by giving both the same transition name,
// one at a time: the thumbnail before the change, the viewer photo (styles.css) after it.
const tag = (button, on) => { if (button) button.style.viewTransitionName = on ? 'photo' : ''; };

for (const grid of document.querySelectorAll('.photos')) {
    const { album } = grid.dataset;
    const photos = PHOTOS[album].toSorted((a, b) => b.date.localeCompare(a.date));
    if (!photos.length) grid.replaceWith('Nothing here yet.');

    const buttons = photos.map((photo, i) => {
        const button = document.createElement('button');
        button.append(photoImage(album, photo, 'small/'));
        button.addEventListener('click', () => enlarge(i));
        return button;
    });
    grid.append(...buttons);

    const enlarge = i => {
        tag(buttons[i], !viewer.open);
        animate(() => {
            tag(buttons[i], false);
            const img = photoImage(album, photos[i]);
            const caption = document.createElement('figcaption');
            caption.textContent = photos[i].text;
            viewer.firstElementChild.replaceChildren(img, caption);
            if (!viewer.open) viewer.showModal();
            return decoded(img);
        });
        shown = buttons[i];
        step = by => photos[i + by] && enlarge(i + by);
    };
}

function closeViewer() {
    if (!viewer.open) return;
    const button = shown;
    animate(() => {
        viewer.close();
        button.scrollIntoView({ block: 'nearest' }); // the arrows may have moved past the screen
        tag(button, true);
    }).finally(() => tag(button, false));
}

viewer.addEventListener('click', closeViewer); // anywhere, including the Close button
viewer.addEventListener('cancel', event => { // Esc
    event.preventDefault();
    closeViewer();
});
viewer.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight') step(1);
    if (event.key === 'ArrowLeft') step(-1);
});
addEventListener('hashchange', () => viewer.close()); // browser Back while a photo is open
