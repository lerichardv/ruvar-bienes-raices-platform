<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Actions\Sliders\SaveSlideAction;
use App\Http\Requests\Sliders\ReorderSlidesRequest;
use App\Http\Requests\Sliders\StoreSlideRequest;
use App\Http\Requests\Sliders\UpdateSlideRequest;
use App\Models\Slide;
use App\Models\Slider;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;

class SlideController extends Controller
{
    /**
     * Store a newly created slide inside a slider.
     */
    public function store(
        StoreSlideRequest $request,
        Slider $slider,
        SaveSlideAction $action,
    ): RedirectResponse {
        /** @var User $actor */
        $actor = $request->user();

        $action->execute(
            slider: $slider,
            validated: $request->validated(),
            imageFile: $request->file('image'),
            actor: $actor,
        );

        return redirect()->route('sliders.index')
            ->with('success', 'Diapositiva agregada correctamente.');
    }

    /**
     * Update an existing slide inside a slider.
     */
    public function update(
        UpdateSlideRequest $request,
        Slider $slider,
        Slide $slide,
        SaveSlideAction $action,
    ): RedirectResponse {
        /** @var User $actor */
        $actor = $request->user();

        $action->execute(
            slider: $slider,
            validated: $request->validated(),
            imageFile: $request->file('image'),
            actor: $actor,
            slide: $slide,
        );

        return redirect()->route('sliders.index')
            ->with('success', 'Diapositiva actualizada correctamente.');
    }

    /**
     * Reorder slides within a slider.
     */
    public function reorder(ReorderSlidesRequest $request, Slider $slider): RedirectResponse
    {
        /** @var list<int|string> $rawIds */
        $rawIds = $request->validated('slide_ids');
        $slideIds = array_values(array_map(static fn (int|string $id): int => (int) $id, $rawIds));

        DB::transaction(function () use ($slider, $slideIds): void {
            foreach ($slideIds as $index => $slideId) {
                $slider->slides()
                    ->where('id', $slideId)
                    ->update(['sort_order' => $index]);
            }
        });

        return redirect()->back()
            ->with('success', 'Orden de diapositivas actualizado.');
    }

    /**
     * Toggle the active/inactive status of a slide.
     */
    public function toggleStatus(Request $request, Slider $slider, Slide $slide): RedirectResponse
    {
        Gate::authorize('update', $slider);

        /** @var User|null $actor */
        $actor = $request->user();

        $slide->is_active = ! $slide->is_active;
        $slide->updated_by = $actor?->id;
        $slide->save();

        $statusLabel = $slide->is_active ? 'activada' : 'desactivada';

        return redirect()->back()
            ->with('success', "La diapositiva ha sido {$statusLabel} correctamente.");
    }

    /**
     * Delete a slide from its slider.
     */
    public function destroy(Slider $slider, Slide $slide): RedirectResponse
    {
        Gate::authorize('update', $slider);

        if ($slide->image_disk !== 'asset') {
            Storage::disk($slide->image_disk)->delete($slide->image_path);
        }

        $slide->delete();

        $remainingIds = $slider->slides()->pluck('id')->all();
        foreach ($remainingIds as $index => $id) {
            $slider->slides()->where('id', $id)->update(['sort_order' => $index]);
        }

        return redirect()->route('sliders.index')
            ->with('success', 'Diapositiva eliminada correctamente.');
    }
}
