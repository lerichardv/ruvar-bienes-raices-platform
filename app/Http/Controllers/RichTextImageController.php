<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Services\Media\ImageOptimizationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

class RichTextImageController extends Controller
{
    /**
     * Store an image uploaded from the rich text editor and return its public URL.
     */
    public function store(Request $request, ImageOptimizationService $imageOptimizer): JsonResponse
    {
        $validated = $request->validate([
            'image' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:51200'],
        ], [
            'image.required' => 'Selecciona una imagen para insertar.',
            'image.image' => 'El archivo debe ser una imagen válida (JPG, PNG o WebP).',
            'image.mimes' => 'La imagen debe ser de tipo JPG, PNG o WebP.',
            'image.max' => 'La imagen no debe superar los 50 MB.',
        ]);

        /** @var UploadedFile $file */
        $file = $validated['image'];
        $path = $imageOptimizer->optimizeAndStore($file, 'rich-text', 'public');

        return response()->json([
            'url' => Storage::disk('public')->url($path),
        ], 201);
    }
}
