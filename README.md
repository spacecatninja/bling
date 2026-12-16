# Bling

**The world’s first ultra-premium, gold-standard control panel experience for Craft CMS.**

You didn’t get where you are by settling for grey. Bling transforms your control panel into a solid-gold, diamond-encrusted statement of success, so that everyone who logs in knows exactly who they’re dealing with: a winner.

## Why Bling?

Bling is a best-in-class, turnkey opulence solution that leverages cutting-edge shine technology to deliver a truly next-level content management lifestyle. It’s not a plugin. It’s a status symbol.

- **Full-spectrum gold coverage.** Every surface, button, field and fill is upgraded to gold, in both the light and the dark theme. The dark theme is black and gold, the colourway of champions.
- **Brushed-gold architecture.** The page itself is a sheet of brushed gold, and your content is framed in it like the masterpiece it is. A diamond is set into every corner, a statement stone crowns the top, and rows of pavé diamonds line the top and bottom. Nothing says “I have arrived” quite like it.
- **Headlines cast in gold.** Page titles are cast in solid gold, with a glint that passes over them, so even “Entries” reads like a press release about your record quarter.
- **Dynamic light-sweep technology.** Bands of light sweep across the header, the footer, the current nav item and, now and then, the entire screen. Industry-leading reflectivity, around the clock.
- **Frictionless glitter trail.** Gold glitter follows your pointer wherever it goes, and now and then a diamond falls out of it. Don’t worry. You can afford to lose a few.
- **Click-to-celebrate engagement.** Every single click sets off a burst of gold glitter and hand-cut diamonds that flash with fire as they fall. Every click is a win, because you only make winning clicks.
- **Executive-grade primary actions.** Save. New entry. Publish. Your most important buttons make it rain diamonds over the entire window, as every decision you make should.
- **Ambient brilliance.** The set diamonds catch the light from time to time, and so does the glitter on the shiniest parts of the page. It’s passive income, but for sparkle.

**Inclusive luxury, at no extra cost.** People who have asked their system for reduced motion still get all the gold and every set diamond, just without the movement. Success is for everyone who can afford it.

https://github.com/user-attachments/assets/36ffe9de-d9bb-4750-9a6b-3cebdc82dd3c

## Price and license

Bling is a premium, enterprise-ready commercial plugin, available exclusively in the Craft Plugin Store for $999. Because it’s gold.

We considered a lower price point, and rejected it on principle. If you have to ask, it’s probably not for you. (It’s $999. We just told you.)

Bling is released under the [Craft License](LICENSE.md), a license as exclusive as the people who hold one.

## Requirements

A world-class stack, as you’d expect:

- Craft CMS 6.0.0 or later
- PHP 8.5 or later

## White-glove onboarding

Our seamless, two-step installation process takes you from ordinary to opulent in seconds:

```bash
composer require spacecatninja/bling
php artisan craft:plugin:install bling
```

That’s it. There is nothing to configure, because perfection doesn’t come with settings. Should you ever wish to go back to plain grey (we can’t imagine why), simply disable or uninstall the plugin.

## The technology of prestige

Bling adds one stylesheet and one script to every control panel page, and changes absolutely nothing else. A lean footprint, for a lavish result.

The stylesheet reimagines the control panel’s theme tokens (`--color-base-*`, `--color-slate-*`, `--color-gray-*`, `--color-blue-*` and `--c-color-accent-*`, among others). Craft keeps those in the `cp.theme` cascade layer, and Bling’s stylesheet isn’t layered, so its values win. Bling always wins. Mission-critical status colours, like green for live entries and red for errors, are left alone, because a true leader knows what not to touch.

The glitter and diamonds are deployed in a fixed layer that ignores the pointer, for a zero-friction sparkle experience that never gets in the way of a click. Each flake is a tiny piece of gold foil that tumbles as it falls, so it flashes when it catches the light. Each diamond is drawn as SVG, facet by facet, in shades of ice and steel with the odd flash of fire, and no two are cut alike. Exclusivity, at scale.

The set diamonds sit in a premium layer of their own, just above the header and below Craft’s slideouts, modals and menus, and follow the content panel wherever it goes, like a loyal entourage. The script stops throwing things in hidden tabs, because sustainable luxury matters, and with reduced motion it only sets the diamonds.

### On-demand opulence

For board meetings, closed deals, and any occasion that calls for more, Bling exposes a lean, powerful, enterprise-grade API:

```js
Bling.burst(x, y);                         // a burst of glitter and diamonds at a viewport position
Bling.shower();                            // make it rain diamonds and glitter over the whole window
Bling.glint(x, y);                         // glitter catching the light at a viewport position
Bling.toss(x, y, { vx: 300, vy: -400 });   // one flake of gold, thrown at a velocity in px/s
Bling.gem(x, y, { vx: 300, vy: -400 });    // one diamond, thrown the same way, because you can
Bling.stop();                              // pause the shine (not recommended)
Bling.start();                             // resume being fabulous
```

## Bling for your images

Your content is gold. Now your images can be too.

With [Imager X](https://plugins.craftcms.com/imager-x) 7 installed, Bling unlocks a `bling` effect for its transforms: a paradigm-shifting image enhancement solution that tones every image towards gold, makes its highlights flare like a camera’s star filter, and dusts it with gold glitter, with more of it towards the edges. Every hero image becomes a hero.

```twig
{% set image = craft.imagerx.transformImage(asset, {
    width: 1200,
    effects: { bling: true }
}) %}
```

**Before.** A superyacht. Nice, but is it *you*?

![A white superyacht moored in a sunny harbour, between green hills](docs/superyacht-before.jpg)

**After, with `bling: true`.** Toned towards gold, with a star flare on every polished rail and gold glitter in the air. Now we’re talking.

![The same superyacht, toned gold, with star flares on its highlights and gold glitter scattered over the photo](docs/superyacht-bling.jpg)

**After, with `bling: 2`.** For the serious collector.

![The same superyacht in solid gold, with long star flares and twice the glitter](docs/superyacht-bling-x2.jpg)

*Photo: Myrabella / Wikimedia Commons, “[Lady Lau super-yacht IMO 1010674 Bonifacio](https://commons.wikimedia.org/wiki/File:Lady_Lau_super-yacht_IMO_1010674_Bonifacio.jpg)”, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). The blinged versions are adapted from it, and shared under the same license.*

`true` gives you our curated, expert-selected defaults. A number scales them (`bling: 2` for twice the bling, and why wouldn’t you). An object lets you fine-tune every lever of luxury:

| Setting | Default | What it does |
| --- | --- | --- |
| `gold` | `0.5` | How far the image is toned towards gold, from 0 to 1. More is more. |
| `stars` | `1` | How long the flares on the highlights are, from 0 to 3. |
| `glitter` | `0.4` | How much glitter is scattered over the image, from 0 to 1. |
| `points` | `4` | The number of rays on each flare: 4, 6 or 8. |
| `angle` | `20` | The tilt of the rays, in degrees. |
| `maxStars` | `12` | The most flares in one image. Moderation, for those who insist on it. |

Prefer understated, old-money elegance? Turn the gold off, and let the stars do the talking:

```twig
{% set image = craft.imagerx.transformImage(asset, {
    width: 1200,
    effects: { bling: { gold: 0, stars: 2, points: 8, glitter: 0 } }
}) %}
```

Our proprietary highlight detection puts flares exactly where the light would catch: small points that are bright, and brighter than what’s around them, like lamps, reflections and polished metal. A white sky or background doesn’t qualify, and an image without highlights gets no flares. Not every image makes the cut. Glitter only ever lands on the image itself, never on its transparent parts.

### Key takeaways

- The effect needs Imagick. With GD, the image is left as it is, like most of Imager X’s effects. Premium results call for a premium image library.
- Only Imager X’s `craft` transformer runs it. CDN transformers, like imgix or ImageKit, ignore effects they don’t know. Their loss.
- It runs after the resize, so the flares and glitter are sized for the output. Put it in `preEffects` instead to run it on the full-size image first, for the ultimate full-resolution experience.
- The glitter is scattered from a seed, so the same transform always gives the same image, after the cache is cleared or on another server. Consistent excellence, at scale.
- Each combination of settings is cached as its own file, since effect settings are part of Imager X’s transform filenames.
- It takes about half a second on a 1200 pixel image, and about a second at 2400 pixels, once per transform. Good things take time. Not much, though. Your time is valuable.

---

**Bling. Because grey is for other people.**
