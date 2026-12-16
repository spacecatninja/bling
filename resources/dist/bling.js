/*
 * Bling
 * Gold glitter and diamonds for the Craft CMS control panel: diamonds set into the gold
 * frame, glitter trailing the pointer, a burst of glitter and diamonds on every click, a
 * shower of them from every primary button, and now and then a glint where the light
 * catches something.
 *
 * People who prefer reduced motion still get the set diamonds, but nothing moves.
 * Nothing moves in a hidden tab either.
 */
(() => {
    if (window.Bling) {
        return;
    }

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    const MAX_PIECES = 700;
    const TRAIL_INTERVAL = 28;
    const GLINT_INTERVAL = 1100;
    const TWINKLE_INTERVAL = 1500;

    // Metallic finishes for glitter: edge, body, highlight, other edge.
    // Mostly gold, now and then champagne or rose gold.
    const FINISHES = [
        ['#6e4a06', '#e0a526', '#fff3b0', '#b8860b'],
        ['#7a5308', '#f5c542', '#fffbe6', '#d99a1e'],
        ['#5c3f05', '#c79a2a', '#ffe27a', '#8a6212'],
        ['#6e4a06', '#e8b83a', '#fff8dc', '#c8901a'],
        ['#8c6d32', '#e6d3a0', '#ffffff', '#c9b077'],
        ['#7d4f26', '#e3a46c', '#fff0dc', '#b97a45'],
    ];
    const FINISH_WEIGHTS = [5, 5, 4, 4, 2, 1];

    const SHAPES = ['square', 'square', 'square', 'hex', 'hex', 'dot', 'diamond', 'shard'];

    // Diamond facets: ice, steel and the occasional flash of fire
    const ICE = ['#ffffff', '#f4f9ff', '#e4f0fc'];
    const STEEL = ['#c9dcef', '#aac6e3', '#8eb0d4', '#7397bf'];
    const FIRE = ['#ffd3ec', '#fff0a8', '#c9fbe4', '#d8cdff', '#bfeeff', '#ffdcc0'];

    // Elements glitter glints on, shiniest first
    const SHINY = [
        'craft-nav-item[current]',
        '.cp-h1',
        'craft-button[variant=primary]',
        'craft-card',
        '.cp-body__panel',
    ].join(', ');

    const random = (min, max) => min + Math.random() * (max - min);
    const pick = (list) => list[Math.floor(Math.random() * list.length)];

    // Diamonds
    // =========================================================================

    const svgUrl = (svg) => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;

    function facetTone(weights) {
        const roll = Math.random();

        if (roll < 0.16) {
            return pick(FIRE);
        }

        return roll < 0.16 + weights ? pick(ICE) : pick(STEEL);
    }

    function polygon(points, fill) {
        return `<polygon points="${points.join(' ')}" fill="${fill}"/>`;
    }

    /**
     * A round brilliant, seen from above: the table, its star facets, the kite-shaped bezel
     * facets and the upper girdle facets, each one a different shade of ice, steel or fire.
     */
    function brilliantSvg(withBezel = false) {
        const point = (angle, radius) => {
            const a = ((angle - 90) * Math.PI) / 180;

            return `${(Math.cos(a) * radius).toFixed(2)},${(Math.sin(a) * radius).toFixed(2)}`;
        };
        const table = (k) => point(22.5 + 45 * k, 21);
        const star = (k) => point(45 + 45 * k, 33);
        const bezel = (k) => point(22.5 + 45 * k, 56);
        const girdle = (k) => point(45 + 45 * k, 56);

        const facets = [];

        for (let k = 0; k < 8; k++) {
            facets.push(polygon([table(k), star(k - 1), bezel(k), star(k)], facetTone(0.55)));
            facets.push(polygon([star(k), bezel(k), girdle(k)], facetTone(0.3)));
            facets.push(polygon([star(k), girdle(k), bezel(k + 1)], facetTone(0.3)));
            facets.push(polygon([table(k), table(k + 1), star(k)], facetTone(0.45)));
        }

        facets.push(polygon([0, 1, 2, 3, 4, 5, 6, 7].map(table), pick(ICE)));

        // Pavé stones are too small for a CSS bezel, so theirs is drawn around the stone
        const setting = withBezel
            ? `<circle r="60" fill="#6e4a06"/><circle r="56" fill="#e0a526"/><circle r="52" fill="#8a6212"/>`
            : '';

        return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${withBezel ? '-61 -61 122 122' : '-50 -50 100 100'}">${setting}`
            + `<defs><clipPath id="c"><circle r="48"/></clipPath><radialGradient id="g" cx=".38" cy=".32" r=".7">`
            + `<stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>`
            + `<g clip-path="url(#c)" stroke="#fff" stroke-opacity=".65" stroke-width=".8" stroke-linejoin="round">${facets.join('')}</g>`
            + `<circle r="48" fill="url(#g)"/>`
            + `<circle r="47" fill="none" stroke="#5d7e9f" stroke-opacity=".7" stroke-width="2"/></svg>`;
    }

    /**
     * The classic diamond silhouette, seen from the side: a faceted crown on a pointed pavilion.
     */
    function profileSvg() {
        const top = [[26, 5], [42, 5], [58, 5], [74, 5]];
        const girdle = [[2, 27], [18, 27], [34, 27], [50, 27], [66, 27], [82, 27], [98, 27]];
        const tip = [50, 78];
        const p = ([x, y]) => `${x},${y}`;

        const facets = [polygon([girdle[0], top[0], girdle[1]].map(p), facetTone(0.5))];

        for (let i = 0; i < 3; i++) {
            facets.push(polygon([top[i], girdle[i + 1], girdle[i + 2]].map(p), facetTone(0.5)));
            facets.push(polygon([top[i], top[i + 1], girdle[i + 2]].map(p), facetTone(0.75)));
        }

        facets.push(polygon([top[3], girdle[5], girdle[6]].map(p), facetTone(0.5)));
        facets.push(polygon([top[3], girdle[4], girdle[5]].map(p), facetTone(0.5)));

        for (let i = 0; i < 6; i++) {
            facets.push(polygon([girdle[i], girdle[i + 1], tip].map(p), facetTone(i % 2 ? 0.15 : 0.5)));
        }

        return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 80">`
            + `<g stroke="#fff" stroke-opacity=".7" stroke-width="1" stroke-linejoin="round">${facets.join('')}</g>`
            + `<polygon points="26,5 74,5 98,27 50,78 2,27" fill="none" stroke="#5d7e9f" stroke-opacity=".75" stroke-width="2" stroke-linejoin="round"/></svg>`;
    }

    // A handful of each cut, so no two diamonds in a burst look alike
    const BRILLIANTS = Array.from({ length: 8 }, () => svgUrl(brilliantSvg()));
    const PROFILES = Array.from({ length: 8 }, () => svgUrl(profileSvg()));
    const PAVE = svgUrl(brilliantSvg(true));

    // Layers
    // =========================================================================

    let glitterLayer = null;
    let jewelLayer = null;

    function getLayer(existing, id) {
        if (existing && existing.isConnected) {
            return existing;
        }

        const layer = document.createElement('div');
        layer.id = id;
        layer.setAttribute('aria-hidden', 'true');
        document.body.append(layer);

        return layer;
    }

    /**
     * Adds a piece to the glitter layer, and removes it when its animation ends.
     */
    function place(el) {
        glitterLayer = getLayer(glitterLayer, 'bling-glitter');

        while (glitterLayer.childElementCount >= MAX_PIECES) {
            glitterLayer.firstElementChild.remove();
        }

        glitterLayer.append(el);
    }

    function animate(el, keyframes, options, removeWhenDone = el) {
        const remove = () => removeWhenDone.remove();
        const animation = el.animate(keyframes, { fill: 'both', ...options });

        if (removeWhenDone) {
            animation.finished.then(remove, remove);
            // In case the animation never finishes (the tab was hidden), don't leave it behind
            setTimeout(remove, options.duration + (options.delay ?? 0) + 500);
        }

        return animation;
    }

    function positioned(className, x, y, width, height = width) {
        const el = document.createElement('span');
        el.className = className;
        el.style.left = `${x}px`;
        el.style.top = `${y}px`;
        el.style.width = `${width}px`;
        el.style.height = `${height}px`;
        el.style.margin = `${-height / 2}px 0 0 ${-width / 2}px`;

        return el;
    }

    // Motion
    // =========================================================================

    /**
     * The path of something thrown from where it stands at a velocity in px/s. Air drag slows it
     * quickly, gravity takes over, and it sways as it comes down.
     */
    function flightPath({ vx, vy, drag, gravity, seconds, steps, sway = random(4, 16) }) {
        const swaySpeed = random(1.5, 3.5);
        const swayPhase = random(0, Math.PI * 2);
        const terminal = gravity / drag;
        const points = [];

        for (let i = 0; i <= steps; i++) {
            const t = (i / steps) * seconds;
            const slowed = (1 - Math.exp(-drag * t)) / drag;
            const swayed = Math.sin(swayPhase + t * swaySpeed * Math.PI * 2) * sway * Math.min(1, t * 2);

            points.push([vx * slowed + swayed, terminal * t + (vy - terminal) * slowed]);
        }

        return points;
    }

    const fade = (progress) => (progress < 0.7 ? 1 : Math.max(0, 1 - (progress - 0.7) / 0.3));

    /** Mostly dull, now and then a gold flash, and rarely a white-hot one: glitter catching the light as it turns */
    function flash() {
        const roll = Math.random();

        if (roll < 0.06) {
            return random(2.1, 2.5);
        }

        return roll < 0.32 ? random(1.35, 1.75) : random(0.7, 1.1);
    }

    // Glitter
    // =========================================================================

    function flake(x, y, size) {
        const shape = pick(SHAPES);
        const finish = pickFinish();
        const [edge, body, highlight, otherEdge] = finish;
        const el = positioned(`bling-flake bling-flake--${shape}`, x, y, shape === 'shard' ? size * 1.5 : size, shape === 'shard' ? size * 0.75 : size);

        el.style.background = `linear-gradient(${Math.round(random(0, 360))}deg, ${edge}, ${body} 35%, ${highlight} 50%, ${body} 65%, ${otherEdge})`;

        return el;
    }

    function pickFinish() {
        let roll = Math.random() * FINISH_WEIGHTS.reduce((sum, weight) => sum + weight, 0);

        for (let i = 0; i < FINISHES.length; i++) {
            roll -= FINISH_WEIGHTS[i];

            if (roll <= 0) {
                return FINISHES[i];
            }
        }

        return FINISHES[0];
    }

    /**
     * Throws a flake of glitter from (x, y), tumbling and flashing as it flutters down.
     */
    function toss(x, y, { vx = 0, vy = 0, drag = 2.6, gravity = 420, duration = 2000, size = random(3, 7), delay = 0 } = {}) {
        const el = flake(x, y, size);
        const seconds = duration / 1000;
        const steps = Math.max(10, Math.round(seconds * 10));
        const path = flightPath({ vx, vy, drag, gravity, seconds, steps });

        // Whole turns over the flight. Turning around X and Y flattens the flake, so it glints.
        const turnX = random(-4, 4) * 360;
        const turnY = random(-4, 4) * 360;
        const turnZ = random(-1.5, 1.5) * 360;
        const startZ = random(0, 360);

        const keyframes = path.map(([dx, dy], i) => {
            const progress = i / steps;

            return {
                offset: progress,
                transform: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) rotate(${(startZ + turnZ * progress).toFixed(0)}deg) rotateX(${(turnX * progress).toFixed(0)}deg) rotateY(${(turnY * progress).toFixed(0)}deg)`,
                filter: `brightness(${flash().toFixed(2)})`,
                opacity: fade(progress),
            };
        });

        place(el);
        animate(el, keyframes, { duration, delay, easing: 'linear' });
    }

    /**
     * A soft bloom of light, where a burst starts or glitter catches the light.
     */
    function bloom(x, y, size = 36, duration = 450, delay = 0, strength = 1) {
        const el = positioned('bling-bloom', x, y, size);

        place(el);
        animate(el, [
            { opacity: 0, transform: 'scale(0.3)' },
            { opacity: strength, transform: 'scale(1)', offset: 0.3 },
            { opacity: 0, transform: 'scale(1.4)' },
        ], { duration, delay, easing: 'ease-out' });
    }

    /**
     * Glitter on a surface catching the light: a couple of specks flash in place.
     */
    function glint(x, y) {
        const count = Math.round(random(2, 4));

        bloom(x, y, random(10, 16), random(500, 700), 80, 0.55);

        for (let i = 0; i < count; i++) {
            const el = flake(x + random(-12, 12), y + random(-7, 7), random(1.5, 3));
            const turn = random(-120, 120);
            const peak = random(1.2, 1.45);

            place(el);
            animate(el, [
                { opacity: 0, transform: 'rotate(0deg) rotateY(80deg) scale(0.7)', filter: 'brightness(0.8)' },
                { opacity: 0.9, transform: `rotate(${turn / 2}deg) rotateY(0deg) scale(1)`, filter: `brightness(${peak.toFixed(2)})`, offset: 0.4 },
                { opacity: 0, transform: `rotate(${turn}deg) rotateY(-80deg) scale(0.8)`, filter: 'brightness(0.9)' },
            ], { duration: random(600, 1000), delay: random(0, 300), easing: 'ease-in-out' });
        }
    }

    // Flying diamonds
    // =========================================================================

    /**
     * A flare of light off a diamond: a bright core with thin rays.
     */
    function flare(parent, size, { duration = 700, delay = 0, at = null, remove = true } = {}) {
        const el = document.createElement('span');
        el.className = 'bling-flare';
        el.style.setProperty('--size', `${size}px`);
        parent.append(el);

        const turn = random(-20, 20);
        const keyframes = at === null
            ? [
                { opacity: 0, transform: `rotate(${turn}deg) scale(0.2)` },
                { opacity: 1, transform: `rotate(${turn / 2}deg) scale(1)`, offset: 0.35 },
                { opacity: 0, transform: 'rotate(0deg) scale(0.4)' },
            ]
            : [
                { opacity: 0, transform: `rotate(${turn}deg) scale(0.2)`, offset: 0 },
                { opacity: 0, transform: `rotate(${turn}deg) scale(0.2)`, offset: Math.max(0, at - 0.05) },
                { opacity: 1, transform: `rotate(${turn / 2}deg) scale(1)`, offset: at },
                { opacity: 0, transform: 'rotate(0deg) scale(0.4)', offset: Math.min(1, at + 0.08) },
                { opacity: 0, transform: 'rotate(0deg) scale(0.4)', offset: 1 },
            ];

        animate(el, keyframes, { duration, delay, easing: 'ease-out' }, remove ? el : null);
    }

    /**
     * Throws a diamond from (x, y). It turns slowly as it falls, flashing with fire, and
     * now and then it flares.
     */
    function gem(x, y, { vx = 0, vy = 0, drag = 2, gravity = 480, duration = 2400, size = random(12, 22), delay = 0 } = {}) {
        const profile = Math.random() < 0.5;
        const wrapper = positioned('bling-gem', x, y, size, profile ? size * 0.8 : size);
        const stone = document.createElement('span');
        stone.className = 'bling-gem__stone';
        stone.style.backgroundImage = pick(profile ? PROFILES : BRILLIANTS);
        wrapper.append(stone);
        place(wrapper);

        const seconds = duration / 1000;
        const steps = Math.max(10, Math.round(seconds * 10));
        const path = flightPath({ vx, vy, drag, gravity, seconds, steps, sway: random(2, 8) });

        animate(wrapper, path.map(([dx, dy], i) => ({
            offset: i / steps,
            transform: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`,
            opacity: fade(i / steps),
        })), { duration, delay, easing: 'linear' });

        // Diamonds are heavier than glitter: they rock and turn rather than tumble
        const spin = random(-1, 1) * 360;
        const startZ = profile ? random(-25, 25) : random(0, 360);
        const rockSpeed = random(0.6, 1.4);
        const rockPhase = random(0, Math.PI * 2);

        animate(stone, path.map((_, i) => {
            const progress = i / steps;
            const rock = Math.sin(rockPhase + progress * seconds * rockSpeed * Math.PI * 2);
            const fiery = Math.random() < 0.3;

            return {
                offset: progress,
                transform: `rotate(${(startZ + spin * progress * (profile ? 0.3 : 1)).toFixed(0)}deg) rotateY(${(rock * 55).toFixed(0)}deg) rotateX(${(rock * 20).toFixed(0)}deg)`,
                filter: `brightness(${(fiery ? random(1.25, 1.6) : random(0.95, 1.15)).toFixed(2)}) saturate(${fiery ? 2.2 : 1.2}) hue-rotate(${Math.round(random(-50, 50))}deg)`,
            };
        }), { duration, delay, easing: 'linear' }, null);

        for (let i = 0, flares = Math.random() < 0.6 ? 2 : 1; i < flares; i++) {
            flare(wrapper, size * 2.6, { duration, delay, at: random(0.12, 0.6), remove: false });
        }
    }

    // Bursts and showers
    // =========================================================================

    /**
     * A burst of glitter and diamonds at a viewport position.
     */
    function burst(x, y, count = 60, diamonds = 9) {
        bloom(x, y, 64, 520);

        for (let i = 0; i < count; i++) {
            const angle = random(0, Math.PI * 2);
            const speed = random(220, 820);

            toss(x, y, {
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - random(150, 350),
                size: random(3.5, 9),
                duration: random(1800, 2900),
            });
        }

        for (let i = 0; i < diamonds; i++) {
            const angle = random(0, Math.PI * 2);
            const speed = random(260, 700);

            gem(x, y, {
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - random(250, 450),
                size: random(13, 24),
                duration: random(2000, 2900),
            });
        }
    }

    /**
     * Diamonds and glitter rain down over the whole window.
     */
    function shower(diamonds = 40, glitter = 160) {
        const width = window.innerWidth;

        for (let i = 0; i < diamonds; i++) {
            gem(random(0, width), random(-50, -20), {
                vx: random(-40, 40),
                vy: random(0, 150),
                drag: 0.9,
                gravity: 540,
                size: random(12, 26),
                duration: random(2800, 3800),
                delay: random(0, 1500),
            });
        }

        for (let i = 0; i < glitter; i++) {
            toss(random(0, width), random(-30, -10), {
                vx: random(-60, 60),
                vy: random(0, 120),
                drag: 1.4,
                gravity: 560,
                size: random(3, 8),
                duration: random(3000, 4200),
                delay: random(0, 1800),
            });
        }
    }

    // Diamonds set into the gold frame
    // =========================================================================

    let panel = null;
    let panelObserver = null;
    let jewels = null;

    function makeJewel(size) {
        const el = document.createElement('span');
        el.className = 'bling-jewel';
        el.style.width = `${size}px`;
        el.style.height = `${size}px`;
        el.style.setProperty('--gem', pick(BRILLIANTS));
        el.style.setProperty('--fire-delay', `${random(-6, 0).toFixed(1)}s`);

        return el;
    }

    function makePave() {
        const el = document.createElement('span');
        el.className = 'bling-pave';
        el.style.setProperty('--gem', PAVE);

        return el;
    }

    /**
     * Sets diamonds into the corners and along the top and bottom edges of the content panel's
     * gold frame, and keeps them there as the panel moves.
     */
    function setJewels() {
        const target = document.querySelector('.cp-body__panel');

        if (target !== panel) {
            panelObserver?.disconnect();
            panel = target;

            if (panel) {
                panelObserver = new ResizeObserver(placeJewels);
                panelObserver.observe(panel);
            }
        }

        placeJewels();
    }

    function placeJewels() {
        if (!panel || !panel.isConnected) {
            jewelLayer?.replaceChildren();
            jewels = null;

            return;
        }

        jewelLayer = getLayer(jewelLayer, 'bling-jewels');

        if (!jewels || !jewels.corners[0].isConnected) {
            jewels = {
                corners: [makeJewel(20), makeJewel(20), makeJewel(20), makeJewel(20)],
                crown: makeJewel(30),
                paves: [makePave(), makePave()],
            };
            jewelLayer.replaceChildren(...jewels.paves, ...jewels.corners, jewels.crown);
        }

        const rect = panel.getBoundingClientRect();
        const style = getComputedStyle(panel);
        const border = parseFloat(style.borderTopWidth) || 0;
        const radius = parseFloat(style.borderTopLeftRadius) || 0;
        // The middle of the frame, where the stones are set, and the point at 45° on each rounded corner
        const edge = border / 2;
        const inset = radius - (radius - edge) * Math.SQRT1_2;

        const at = (el, x, y) => {
            const size = parseFloat(el.style.width);
            el.style.transform = `translate(${(x - size / 2).toFixed(1)}px, ${(y - size / 2).toFixed(1)}px)`;
        };

        at(jewels.corners[0], rect.left + inset, rect.top + inset);
        at(jewels.corners[1], rect.right - inset, rect.top + inset);
        at(jewels.corners[2], rect.left + inset, rect.bottom - inset);
        at(jewels.corners[3], rect.right - inset, rect.bottom - inset);
        at(jewels.crown, rect.left + rect.width / 2, rect.top + edge);

        const paveStart = rect.left + radius + 14;
        const paveWidth = Math.max(0, rect.width - 2 * (radius + 14));

        jewels.paves.forEach((pave, i) => {
            pave.style.width = `${paveWidth}px`;
            pave.style.transform = `translate(${paveStart.toFixed(1)}px, ${((i ? rect.bottom - edge : rect.top + edge) - 4).toFixed(1)}px)`;
        });
    }

    /**
     * Now and then, one of the set diamonds catches the light.
     */
    function twinkle() {
        if (document.hidden || !jewels) {
            return;
        }

        const jewel = pick([...jewels.corners, jewels.crown, jewels.crown]);
        const size = parseFloat(jewel.style.width);

        flare(jewel, size * 2.8, { duration: random(700, 1000) });
        jewel.animate([
            { filter: 'brightness(1)' },
            { filter: 'brightness(1.5) saturate(1.6)', offset: 0.35 },
            { filter: 'brightness(1)' },
        ], { duration: 900, easing: 'ease-out', pseudoElement: '::before' });
    }

    // Glints
    // =========================================================================

    function glintSomewhere() {
        if (document.hidden) {
            return;
        }

        const candidates = [...document.querySelectorAll(SHINY)].filter((el) => {
            const rect = el.getBoundingClientRect();

            return rect.width > 0 && rect.height > 0 && rect.bottom > 0 && rect.top < window.innerHeight;
        });

        if (!candidates.length) {
            return;
        }

        // Favour the shiniest elements, which come first
        const el = candidates[Math.floor(Math.pow(Math.random(), 1.6) * candidates.length)];
        const rect = el.getBoundingClientRect();

        glint(random(rect.left + 4, rect.right - 4), Math.max(0, random(rect.top + 2, rect.bottom - 2)));
    }

    // Pointer
    // =========================================================================

    let lastTrail = 0;

    function onPointerMove(event) {
        if (event.pointerType === 'touch' || event.timeStamp - lastTrail < TRAIL_INTERVAL) {
            return;
        }

        lastTrail = event.timeStamp;

        for (let i = 0; i < 2; i++) {
            toss(event.clientX + random(-4, 4), event.clientY + random(-4, 4), {
                vx: random(-70, 70),
                vy: random(-120, 10),
                gravity: 360,
                size: random(2.5, 5),
                duration: random(900, 1500),
            });
        }

        // Every so often, a diamond falls out of the trail
        if (Math.random() < 0.04) {
            gem(event.clientX, event.clientY, {
                vx: random(-60, 60),
                vy: random(-150, -40),
                size: random(8, 13),
                duration: random(1300, 1800),
            });
        }
    }

    function onPointerDown(event) {
        if (event.button !== 0) {
            return;
        }

        burst(event.clientX, event.clientY);

        // Primary buttons (Save, Create entry, New entry…) make it rain diamonds
        if (event.composedPath().some((el) => el.matches?.('craft-button[variant=primary]'))) {
            shower();
        }
    }

    // Start and stop
    // =========================================================================

    let timers = [];

    function start() {
        if (reducedMotion.matches || timers.length) {
            return;
        }

        document.addEventListener('pointermove', onPointerMove, { passive: true });
        document.addEventListener('pointerdown', onPointerDown, { passive: true });
        timers = [setInterval(glintSomewhere, GLINT_INTERVAL), setInterval(twinkle, TWINKLE_INTERVAL)];
    }

    function stop() {
        document.removeEventListener('pointermove', onPointerMove);
        document.removeEventListener('pointerdown', onPointerDown);
        timers.forEach(clearInterval);
        timers = [];
        glitterLayer?.replaceChildren();
    }

    function init() {
        // The set diamonds don't move, so everyone gets them. The CP swaps pages without
        // reloading, so check now and then that they're still set into the current panel.
        setJewels();
        setInterval(setJewels, 1000);
        window.addEventListener('resize', placeJewels, { passive: true });

        start();
    }

    reducedMotion.addEventListener('change', () => (reducedMotion.matches ? stop() : start()));

    window.Bling = { burst, shower, glint, toss, gem, start, stop };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init, { once: true });
    } else {
        init();
    }
})();
