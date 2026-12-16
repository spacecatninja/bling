<?php

declare(strict_types=1);

namespace SpaceCatNinja\Bling;

use CraftCms\Cms\Plugin\Plugin;
use SpaceCatNinja\Bling\Imager\BlingEffect;
use SpaceCatNinja\ImagerX\Effects\Effects;

/**
 * Makes the control panel gold, and extremely shiny.
 *
 * Everything in the control panel happens in the stylesheet and script below, which Craft
 * publishes to `public/vendor/spacecatninja/bling/` and loads on every control panel page.
 * Projects with Imager X also get a `bling` effect for their image transforms.
 */
class Bling extends Plugin
{
    protected array $styles = [
        __DIR__ . '/../resources/dist/bling.css' => 'bling.css',
    ];

    protected array $scripts = [
        __DIR__ . '/../resources/dist/bling.js' => 'bling.js',
    ];

    public function boot(): void
    {
        // Imager X's registries are singletons, so this works whichever plugin boots first.
        // Without Imager X there's nothing to register with, and Bling doesn't need it.
        if (class_exists(Effects::class)) {
            app(Effects::class)->register('bling', BlingEffect::class);
        }
    }
}
