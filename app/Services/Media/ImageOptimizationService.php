<?php

namespace App\Services\Media;

use GdImage;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Imagick;
use RuntimeException;

class ImageOptimizationService
{
    public const int MAX_UPLOAD_KB = 51200;

    public const int MAX_VIDEO_UPLOAD_KB = 102400;

    public const int MIN_SHORT_SIDE_PX = 1200;

    public const int MAX_OUTPUT_BYTES = 600 * 1024;

    private const int MIN_FALLBACK_SHORT_SIDE_PX = 600;

    /**
     * Quality steps tried in order when compressing to WebP.
     *
     * @var array<int, int>
     */
    private const array QUALITY_STEPS = [85, 78, 70, 62, 55, 48];

    /**
     * Optimize an uploaded image to WebP and store it on the target disk.
     */
    public function optimizeAndStore(
        UploadedFile $file,
        string $directory,
        string $disk = 'public',
    ): string {
        $sourcePath = $file->getRealPath();

        if (! is_string($sourcePath) || $sourcePath === '') {
            throw new RuntimeException('Unable to resolve uploaded image path.');
        }

        $webpBytes = $this->optimizeToWebpBytes($sourcePath);
        $cleanDirectory = trim($directory, '/');
        $targetPath = ($cleanDirectory !== '' ? "{$cleanDirectory}/" : '').Str::uuid().'.webp';

        $stored = Storage::disk($disk)->put($targetPath, $webpBytes);

        if (! $stored) {
            throw new RuntimeException("Unable to store optimized WebP image at [{$targetPath}].");
        }

        return $targetPath;
    }

    /**
     * Convert and compress a local image file into WebP binary bytes.
     */
    public function optimizeToWebpBytes(string $sourcePath): string
    {
        if (extension_loaded('imagick') && class_exists(Imagick::class)) {
            return $this->optimizeWithImagick($sourcePath);
        }

        if (extension_loaded('gd') && function_exists('imagewebp')) {
            return $this->optimizeWithGd($sourcePath);
        }

        throw new RuntimeException('Neither Imagick nor GD with WebP support is available.');
    }

    /**
     * Calculate target dimensions so the shorter side is at most 1200px (never upscaling).
     *
     * @return array{0: int, 1: int}
     */
    public function calculateTargetDimensions(int $width, int $height, int $targetShortSide = self::MIN_SHORT_SIDE_PX): array
    {
        $shortSide = min($width, $height);

        if ($shortSide <= 0 || $shortSide <= $targetShortSide) {
            return [$width, $height];
        }

        $scale = $targetShortSide / $shortSide;

        return [
            max(1, (int) round($width * $scale)),
            max(1, (int) round($height * $scale)),
        ];
    }

    /**
     * Optimize an image using Imagick while preserving alpha transparency.
     */
    private function optimizeWithImagick(string $sourcePath): string
    {
        $imagick = new Imagick($sourcePath);

        try {
            if (method_exists($imagick, 'autoOrient')) {
                $imagick->autoOrient();
            }

            $width = $imagick->getImageWidth();
            $height = $imagick->getImageHeight();
            [$targetWidth, $targetHeight] = $this->calculateTargetDimensions($width, $height);

            if ($targetWidth !== $width || $targetHeight !== $height) {
                $imagick->resizeImage($targetWidth, $targetHeight, Imagick::FILTER_LANCZOS, 1);
            }

            $imagick->stripImage();
            $imagick->setImageFormat('webp');
            $imagick->setOption('webp:lossless', 'false');
            $imagick->setOption('webp:alpha-quality', '90');
            $imagick->setOption('webp:method', '4');

            $bestBytes = $this->encodeImagickWithinCap($imagick);

            $currentWidth = $imagick->getImageWidth();
            $currentHeight = $imagick->getImageHeight();

            while (
                strlen($bestBytes) > self::MAX_OUTPUT_BYTES
                && min($currentWidth, $currentHeight) > self::MIN_FALLBACK_SHORT_SIDE_PX
            ) {
                $nextWidth = max(1, (int) round($currentWidth * 0.85));
                $nextHeight = max(1, (int) round($currentHeight * 0.85));

                $imagick->resizeImage($nextWidth, $nextHeight, Imagick::FILTER_LANCZOS, 1);
                $currentWidth = $imagick->getImageWidth();
                $currentHeight = $imagick->getImageHeight();

                $bestBytes = $this->encodeImagickWithinCap($imagick);
            }

            return $bestBytes;
        } finally {
            $imagick->clear();
            $imagick->destroy();
        }
    }

    /**
     * Step down WebP quality in Imagick until the binary fits within MAX_OUTPUT_BYTES.
     */
    private function encodeImagickWithinCap(Imagick $imagick): string
    {
        $bytes = '';

        foreach (self::QUALITY_STEPS as $quality) {
            $imagick->setImageCompressionQuality($quality);
            $bytes = $imagick->getImageBlob();

            if (strlen($bytes) <= self::MAX_OUTPUT_BYTES) {
                return $bytes;
            }
        }

        return $bytes;
    }

    /**
     * Fallback optimizer using GD while preserving alpha transparency.
     */
    private function optimizeWithGd(string $sourcePath): string
    {
        $raw = file_get_contents($sourcePath);

        if ($raw === false) {
            throw new RuntimeException("Unable to read image file [{$sourcePath}].");
        }

        $source = imagecreatefromstring($raw);

        if (! $source instanceof GdImage) {
            throw new RuntimeException("Unable to decode image file [{$sourcePath}] with GD.");
        }

        try {
            $this->prepareGdAlpha($source);
            $width = imagesx($source);
            $height = imagesy($source);
            [$targetWidth, $targetHeight] = $this->calculateTargetDimensions($width, $height);

            $working = $this->resizeGd($source, $width, $height, $targetWidth, $targetHeight);

            try {
                $bestBytes = $this->encodeGdWithinCap($working);

                while (
                    strlen($bestBytes) > self::MAX_OUTPUT_BYTES
                    && min(imagesx($working), imagesy($working)) > self::MIN_FALLBACK_SHORT_SIDE_PX
                ) {
                    $currW = imagesx($working);
                    $currH = imagesy($working);
                    $nextW = max(1, (int) round($currW * 0.85));
                    $nextH = max(1, (int) round($currH * 0.85));

                    $nextImage = $this->resizeGd($working, $currW, $currH, $nextW, $nextH);
                    imagedestroy($working);
                    $working = $nextImage;

                    $bestBytes = $this->encodeGdWithinCap($working);
                }

                return $bestBytes;
            } finally {
                imagedestroy($working);
            }
        } finally {
            imagedestroy($source);
        }
    }

    private function prepareGdAlpha(GdImage $image): void
    {
        if (! imageistruecolor($image)) {
            imagepalettetotruecolor($image);
        }

        imagealphablending($image, false);
        imagesavealpha($image, true);
    }

    private function resizeGd(GdImage $source, int $srcW, int $srcH, int $dstW, int $dstH): GdImage
    {
        $canvas = imagecreatetruecolor($dstW, $dstH);

        if (! $canvas instanceof GdImage) {
            throw new RuntimeException('Unable to allocate GD canvas.');
        }

        imagealphablending($canvas, false);
        imagesavealpha($canvas, true);
        $transparent = imagecolorallocatealpha($canvas, 0, 0, 0, 127);

        if ($transparent !== false) {
            imagefill($canvas, 0, 0, $transparent);
        }

        imagecopyresampled($canvas, $source, 0, 0, 0, 0, $dstW, $dstH, $srcW, $srcH);

        return $canvas;
    }

    private function encodeGdWithinCap(GdImage $image): string
    {
        $bytes = '';

        foreach (self::QUALITY_STEPS as $quality) {
            ob_start();
            $ok = imagewebp($image, null, $quality);
            $captured = ob_get_clean();

            if (! $ok || $captured === false) {
                throw new RuntimeException('Failed to encode WebP image with GD.');
            }

            $bytes = $captured;

            if (strlen($bytes) <= self::MAX_OUTPUT_BYTES) {
                return $bytes;
            }
        }

        return $bytes;
    }
}
