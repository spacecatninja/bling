<?php

declare(strict_types=1);

namespace SpaceCatNinja\Bling\Imager;

use Imagick;
use ImagickDraw;
use ImagickPixel;
use Imagine\Gd\Image as GdImage;
use Imagine\Imagick\Image as ImagickImage;
use Random\Engine\Mt19937;
use Random\Randomizer;
use SpaceCatNinja\ImagerX\Effects\ImagerEffectsInterface;

/**
 * An Imager X effect that adds bling to an image: it tones the image towards gold, makes its
 * highlights flare like a camera's star filter, and dusts it with gold glitter.
 *
 * ```twig
 * {% set image = craft.imagerx.transformImage(asset, { width: 1200, effects: { bling: true } }) %}
 * {% set image = craft.imagerx.transformImage(asset, { width: 1200, effects: { bling: { gold: 0.3, stars: 1.5 } } }) %}
 * ```
 *
 * It needs Imagick. With GD the image is left as it is, like most of Imager X's effects.
 * The glitter is scattered from a seed, so the same transform always gives the same image.
 */
final class BlingEffect implements ImagerEffectsInterface
{
    public const array DEFAULTS = [
        // How far the image is toned towards gold, from 0 to 1
        'gold' => 0.5,
        // How long the flares on the highlights are, from 0 to 3
        'stars' => 1.0,
        // How much glitter is scattered over the image, from 0 to 1
        'glitter' => 0.4,
        // The number of rays on each flare: 4, 6 or 8
        'points' => 4,
        // The tilt of the rays, in degrees
        'angle' => 20,
        // The most flares in one image
        'maxStars' => 12,
    ];

    // The gold gradient the image is toned through, from the shadows to the highlights
    private const array GOLD = [
        [0.0, [26, 16, 3]],
        [0.3, [92, 63, 5]],
        [0.6, [214, 160, 38]],
        [0.82, [245, 205, 100]],
        [1.0, [255, 250, 228]],
    ];

    private const array GLITTER = [
        [224, 165, 38],
        [245, 197, 66],
        [255, 215, 94],
        [199, 154, 42],
        [184, 134, 11],
        [255, 243, 176],
    ];

    private const string LIGHT = '#fff6dc';

    public static function apply(GdImage|ImagickImage $imageInstance, $params): void
    {
        if (!$imageInstance instanceof ImagickImage) {
            return;
        }

        $settings = self::settings($params);
        $image = $imageInstance->getImagick();
        $width = $image->getImageWidth();
        $height = $image->getImageHeight();

        if ($width < 8 || $height < 8) {
            return;
        }

        if ($settings['gold'] > 0) {
            self::gold($image, $settings['gold']);
        }

        // Find the highlights before the glitter goes on, so that glitter doesn't flare
        $highlights = $settings['stars'] > 0 ? self::findHighlights($image, $settings['maxStars']) : [];

        if ($settings['glitter'] > 0) {
            $random = new Randomizer(new Mt19937(crc32(serialize($settings)."{$width}x{$height}")));
            self::glitter($image, $settings['glitter'], $settings['angle'], $random);
        }

        // The strongest highlight gets the longest flare, and the others are scaled down from it
        $reach = $settings['stars'] * min($width, $height) * 0.36;

        if ($highlights && $reach >= 9) {
            $flare = self::flare((int) round($reach), $settings['points'], $settings['angle']);

            foreach ($highlights as [$x, $y, $strength]) {
                self::stamp($image, $flare, $x, $y, $reach * (0.5 + 0.5 * $strength), 0.6 + 0.4 * $strength);
            }

            $flare->clear();
        }
    }

    /**
     * `true` gives the defaults, a number scales them, and an array sets them one by one.
     */
    private static function settings(mixed $params): array
    {
        if (\is_array($params)) {
            $settings = array_merge(self::DEFAULTS, array_intersect_key($params, self::DEFAULTS));
        } elseif (is_numeric($params)) {
            $scale = (float) $params;
            $settings = array_merge(self::DEFAULTS, [
                'gold' => self::DEFAULTS['gold'] * $scale,
                'stars' => self::DEFAULTS['stars'] * $scale,
                'glitter' => self::DEFAULTS['glitter'] * $scale,
            ]);
        } elseif ($params === false) {
            $settings = array_merge(self::DEFAULTS, ['gold' => 0, 'stars' => 0, 'glitter' => 0]);
        } else {
            $settings = self::DEFAULTS;
        }

        return [
            'gold' => max(0.0, min(1.0, (float) $settings['gold'])),
            'stars' => max(0.0, min(3.0, (float) $settings['stars'])),
            'glitter' => max(0.0, min(1.0, (float) $settings['glitter'])),
            'points' => \in_array((int) $settings['points'], [4, 6, 8], true) ? (int) $settings['points'] : 4,
            'angle' => (float) $settings['angle'],
            'maxStars' => max(0, min(50, (int) $settings['maxStars'])),
        ];
    }

    // Gold
    // =========================================================================

    /**
     * Maps the image's tones onto the gold gradient, and blends that over the image by $amount.
     */
    private static function gold(Imagick $image, float $amount): void
    {
        $toned = clone $image;
        // Grey, but still in sRGB, so that the gradient map can colour it
        $toned->modulateImage(100, 0, 100);
        $toned->clutImage(self::goldGradient(), Imagick::CHANNEL_RED | Imagick::CHANNEL_GREEN | Imagick::CHANNEL_BLUE);

        // Blend by amount, keeping the image's own transparency
        $toned->setImageAlphaChannel(Imagick::ALPHACHANNEL_SET);
        $toned->evaluateImage(Imagick::EVALUATE_MULTIPLY, $amount, Imagick::CHANNEL_ALPHA);
        $image->compositeImage($toned, Imagick::COMPOSITE_ATOP, 0, 0);
        $toned->clear();
    }

    private static function goldGradient(): Imagick
    {
        $pixels = [];

        for ($i = 0; $i < 256; $i++) {
            $t = $i / 255;
            $s = 1;

            while ($s < \count(self::GOLD) - 1 && $t > self::GOLD[$s][0]) {
                $s++;
            }

            [$from, $fromColor] = self::GOLD[$s - 1];
            [$to, $toColor] = self::GOLD[$s];
            $f = ($t - $from) / ($to - $from);

            foreach ([0, 1, 2] as $channel) {
                $pixels[] = (int) round($fromColor[$channel] + ($toColor[$channel] - $fromColor[$channel]) * $f);
            }
        }

        $gradient = new Imagick();
        $gradient->newImage(256, 1, new ImagickPixel('black'));
        $gradient->importImagePixels(0, 0, 256, 1, 'RGB', Imagick::PIXEL_CHAR, $pixels);

        return $gradient;
    }

    // Highlights
    // =========================================================================

    /**
     * Finds the points that would catch the light: small spots that are both bright and brighter
     * than what's around them. Large bright areas, like a white sky or background, don't count.
     *
     * @return array<array{float, float, float}> x, y and strength from 0 to 1, strongest first
     */
    private static function findHighlights(Imagick $image, int $max): array
    {
        if ($max === 0) {
            return [];
        }

        $width = $image->getImageWidth();
        $height = $image->getImageHeight();
        $scale = min(1.0, 320 / max($width, $height));
        $w = max(1, (int) round($width * $scale));
        $h = max(1, (int) round($height * $scale));

        $small = clone $image;
        $small->setImageBackgroundColor(new ImagickPixel('black'));
        $small->setImageAlphaChannel(Imagick::ALPHACHANNEL_REMOVE);
        $small->resizeImage($w, $h, Imagick::FILTER_TRIANGLE, 1);
        $surroundings = clone $small;
        $surroundings->blurImage(0, 6);

        $light = $small->exportImagePixels(0, 0, $w, $h, 'I', Imagick::PIXEL_CHAR);
        $around = $surroundings->exportImagePixels(0, 0, $w, $h, 'I', Imagick::PIXEL_CHAR);
        $small->clear();
        $surroundings->clear();

        // Try strict first, and settle for less on images without much sparkle
        foreach ([[205, 28], [180, 16]] as [$minLight, $minContrast]) {
            $candidates = [];

            for ($y = 2; $y < $h - 2; $y++) {
                for ($x = 2; $x < $w - 2; $x++) {
                    $i = $y * $w + $x;
                    $contrast = $light[$i] - $around[$i];

                    if ($light[$i] < $minLight || $contrast < $minContrast || !self::isPeak($light, $w, $x, $y)) {
                        continue;
                    }

                    $candidates[] = [$x, $y, $contrast * $light[$i]];
                }
            }

            if (\count($candidates) >= 2) {
                break;
            }
        }

        usort($candidates, fn ($a, $b) => $b[2] <=> $a[2]);

        // Keep the flares apart
        $spacing = 0.07 * hypot($w, $h);
        $chosen = [];

        foreach ($candidates as $candidate) {
            foreach ($chosen as $other) {
                if (hypot($candidate[0] - $other[0], $candidate[1] - $other[1]) < $spacing) {
                    continue 2;
                }
            }

            $chosen[] = $candidate;

            if (\count($chosen) >= $max) {
                break;
            }
        }

        if (!$chosen) {
            return [];
        }

        $strongest = $chosen[0][2];

        return array_map(fn ($point) => [
            ($point[0] + 0.5) / $scale,
            ($point[1] + 0.5) / $scale,
            $point[2] / $strongest,
        ], $chosen);
    }

    private static function isPeak(array $light, int $w, int $x, int $y): bool
    {
        $value = $light[$y * $w + $x];

        for ($dy = -2; $dy <= 2; $dy++) {
            for ($dx = -2; $dx <= 2; $dx++) {
                if (($dx || $dy) && $light[($y + $dy) * $w + $x + $dx] > $value) {
                    return false;
                }
            }
        }

        return true;
    }

    // Flares
    // =========================================================================

    /**
     * Makes a star-filter flare: thin rays of light, brightest in the middle, around a bright
     * core in a softer halo. It's light-coloured, with the brightness of the light as its
     * transparency, so it can go over anything.
     */
    private static function flare(int $size, int $points, float $angle): Imagick
    {
        $size = max(9, $size) | 1;
        $thickness = max(3, (int) round($size / 40));

        $light = new Imagick();
        $light->newImage($size, $size, new ImagickPixel('black'));

        // A ray is a round gradient squashed flat, so it tapers towards its tips
        $ray = new Imagick();
        $ray->newPseudoImage($size, $size, 'radial-gradient:white-black');
        $ray->resizeImage($size, $thickness, Imagick::FILTER_TRIANGLE, 1);
        $ray->evaluateImage(Imagick::EVALUATE_POW, 2.2);

        $rays = intdiv($points, 2);

        for ($i = 0; $i < $rays; $i++) {
            $piece = clone $ray;

            // On an eight-point flare, the diagonal rays are shorter
            if ($points === 8 && $i % 2) {
                $piece->resizeImage(max(3, (int) round($size * 0.6)), $thickness, Imagick::FILTER_TRIANGLE, 1);
            }

            // Rotating leaves an offset on the virtual canvas, which compositing would honour
            $piece->rotateImage(new ImagickPixel('black'), $angle + $i * 180 / $rays);
            $piece->setImagePage(0, 0, 0, 0);

            $light->compositeImage($piece, Imagick::COMPOSITE_SCREEN, intdiv($size - $piece->getImageWidth(), 2), intdiv($size - $piece->getImageHeight(), 2));
            $piece->clear();
        }

        $ray->clear();

        foreach ([[4, 1.6, 1.0], [10, 3.0, 0.55]] as [$fraction, $falloff, $strength]) {
            $glowSize = max(5, (int) round($size * $fraction / 20)) | 1;
            $glow = new Imagick();
            $glow->newPseudoImage($glowSize, $glowSize, 'radial-gradient:white-black');
            $glow->evaluateImage(Imagick::EVALUATE_POW, $falloff);
            $glow->evaluateImage(Imagick::EVALUATE_MULTIPLY, $strength);
            $light->compositeImage($glow, Imagick::COMPOSITE_SCREEN, intdiv($size - $glowSize, 2), intdiv($size - $glowSize, 2));
            $glow->clear();
        }

        $flare = new Imagick();
        $flare->newImage($size, $size, new ImagickPixel(self::LIGHT));
        $flare->setImageAlphaChannel(Imagick::ALPHACHANNEL_SET);
        $flare->compositeImage($light, Imagick::COMPOSITE_COPYOPACITY, 0, 0);
        $light->clear();

        return $flare;
    }

    /**
     * Puts a flare on the image, centred on (x, y), scaled down to $size. Over the image, light
     * from a highlight can spill into transparent parts; atop it, it can't.
     */
    private static function stamp(Imagick $image, Imagick $flare, float $x, float $y, float $size, float $opacity, int $compose = Imagick::COMPOSITE_OVER): void
    {
        $size = max(9, (int) round($size)) | 1;
        $copy = clone $flare;

        if ($copy->getImageWidth() !== $size) {
            $copy->resizeImage($size, $size, Imagick::FILTER_TRIANGLE, 1);
        }

        if ($opacity < 1) {
            $copy->evaluateImage(Imagick::EVALUATE_MULTIPLY, $opacity, Imagick::CHANNEL_ALPHA);
        }

        $image->compositeImage($copy, $compose, (int) round($x - $size / 2), (int) round($y - $size / 2));
        $copy->clear();
    }

    // Glitter
    // =========================================================================

    /**
     * Scatters flakes of gold over the image, more of them towards the edges, as if dusted
     * around a frame. A few catch the light and flare.
     */
    private static function glitter(Imagick $image, float $amount, float $angle, Randomizer $random): void
    {
        $width = $image->getImageWidth();
        $height = $image->getImageHeight();
        $count = (int) round($amount * $width * $height / 1500);
        $unit = max(1.0, min($width, $height) / 700);

        $draw = new ImagickDraw();
        $sparkles = [];

        for ($tries = 0, $placed = 0; $placed < $count && $tries < $count * 8; $tries++) {
            $x = $random->getFloat(0, $width);
            $y = $random->getFloat(0, $height);
            $edge = max(abs($x / $width * 2 - 1), abs($y / $height * 2 - 1));

            if ($random->getFloat(0, 1) > 0.12 + 0.88 * $edge ** 3) {
                continue;
            }

            $placed++;
            $size = $unit * $random->getFloat(1.2, 3.4);
            $bright = $random->getFloat(0, 1) < 0.14;
            [$r, $g, $b] = $bright ? [255, 251, 232] : self::GLITTER[$random->getInt(0, \count(self::GLITTER) - 1)];
            $opacity = $bright ? 1 : $random->getFloat(0.6, 1);
            $sides = [3, 4, 4, 6][$random->getInt(0, 3)];
            $turn = $random->getFloat(0, M_PI);
            $corners = [];

            for ($k = 0; $k < $sides; $k++) {
                $a = $turn + $k * 2 * M_PI / $sides;
                $corners[] = ['x' => $x + cos($a) * $size, 'y' => $y + sin($a) * $size];
            }

            $draw->setFillColor(new ImagickPixel(\sprintf('rgba(%d, %d, %d, %.2F)', $r, $g, $b, $opacity)));
            $draw->polygon($corners);

            if ($bright && $random->getFloat(0, 1) < 0.3) {
                $sparkles[] = [$x, $y, $size];
            }
        }

        // Glitter only lands on the image, not on its transparent parts
        $layer = new Imagick();
        $layer->newImage($width, $height, new ImagickPixel('transparent'));
        $layer->drawImage($draw);
        $image->compositeImage($layer, Imagick::COMPOSITE_ATOP, 0, 0);
        $layer->clear();

        if ($sparkles) {
            $flare = self::flare((int) round(max(array_column($sparkles, 2)) * 9), 4, $angle);

            foreach ($sparkles as [$x, $y, $size]) {
                self::stamp($image, $flare, $x, $y, $size * 9, 0.85, Imagick::COMPOSITE_ATOP);
            }

            $flare->clear();
        }
    }
}
