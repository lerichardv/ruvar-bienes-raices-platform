<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Services\Media\ImageOptimizationService;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Imagick;
use Tests\TestCase;

class ImageOptimizationServiceTest extends TestCase
{
    public function test_it_scales_large_images_to_min_1200px_shorter_side_and_converts_to_webp_within_600kb(): void
    {
        Storage::fake('public');

        $service = app(ImageOptimizationService::class);
        $file = UploadedFile::fake()->image('hero.jpg', 2400, 1800);

        $storedPath = $service->optimizeAndStore($file, 'sliders/1', 'public');

        $this->assertStringStartsWith('sliders/1/', $storedPath);
        $this->assertStringEndsWith('.webp', $storedPath);
        Storage::disk('public')->assertExists($storedPath);

        $bytes = Storage::disk('public')->get($storedPath);
        $this->assertLessThanOrEqual(ImageOptimizationService::MAX_OUTPUT_BYTES, strlen($bytes));

        $info = getimagesizefromstring($bytes);
        $this->assertIsArray($info);
        $this->assertSame(1600, $info[0]);
        $this->assertSame(1200, $info[1]);
        $this->assertSame('image/webp', $info['mime']);
    }

    public function test_it_does_not_upscale_images_smaller_than_1200px(): void
    {
        Storage::fake('public');

        $service = app(ImageOptimizationService::class);
        $file = UploadedFile::fake()->image('avatar.png', 800, 600);

        $storedPath = $service->optimizeAndStore($file, 'authors', 'public');
        $bytes = Storage::disk('public')->get($storedPath);
        $info = getimagesizefromstring($bytes);

        $this->assertIsArray($info);
        $this->assertSame(800, $info[0]);
        $this->assertSame(600, $info[1]);
        $this->assertSame('image/webp', $info['mime']);
    }

    public function test_it_preserves_alpha_transparency_when_converting_png_to_webp(): void
    {
        Storage::fake('public');

        $tempPng = tempnam(sys_get_temp_dir(), 'ruvar-alpha-').'.png';
        $gd = imagecreatetruecolor(400, 400);
        $this->assertNotFalse($gd);

        imagealphablending($gd, false);
        imagesavealpha($gd, true);
        $transparent = imagecolorallocatealpha($gd, 0, 0, 0, 127);
        $solid = imagecolorallocatealpha($gd, 56, 189, 248, 0);
        imagefill($gd, 0, 0, $transparent);
        imagefilledrectangle($gd, 100, 100, 300, 300, $solid);
        imagepng($gd, $tempPng);
        imagedestroy($gd);

        $uploaded = new UploadedFile($tempPng, 'logo.png', 'image/png', null, true);
        $service = app(ImageOptimizationService::class);
        $storedPath = $service->optimizeAndStore($uploaded, 'banks/logos', 'public');

        @unlink($tempPng);

        $bytes = Storage::disk('public')->get($storedPath);
        $this->assertLessThanOrEqual(ImageOptimizationService::MAX_OUTPUT_BYTES, strlen($bytes));

        if (extension_loaded('imagick') && class_exists(Imagick::class)) {
            $imagick = new Imagick;
            $imagick->readImageBlob($bytes);
            $this->assertTrue((bool) $imagick->getImageAlphaChannel());
            $pixel = $imagick->getImagePixelColor(10, 10)->getColorValue(Imagick::COLOR_ALPHA);
            $this->assertLessThan(0.05, $pixel);
            $imagick->clear();
            $imagick->destroy();
        }
    }
}
