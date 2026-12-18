<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Requests\Blog\StoreAuthorRequest;
use App\Http\Requests\Blog\UpdateAuthorRequest;
use App\Models\AuthorProfile;
use App\Models\User;
use App\Services\Media\ImageOptimizationService;
use App\Support\ArticlePresenter;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class AuthorController extends Controller
{
    public function __construct(
        private readonly ImageOptimizationService $imageOptimizer,
    ) {}

    /**
     * Display the blog authors management page.
     */
    public function index(Request $request): Response
    {
        /** @var User|null $user */
        $user = $request->user();

        $authors = AuthorProfile::query()
            ->with('user')
            ->withCount('articles')
            ->latest('id')
            ->get()
            ->map(fn (AuthorProfile $profile): array => ArticlePresenter::authorToArray($profile))
            ->values()
            ->all();

        $availableUsers = User::query()
            ->doesntHave('authorProfile')
            ->orderBy('name')
            ->get(['id', 'name', 'email'])
            ->map(fn (User $u): array => [
                'id' => $u->id,
                'name' => $u->name,
                'email' => $u->email,
            ])
            ->values()
            ->all();

        return Inertia::render('dashboard/blog/authors/index', [
            'authors' => $authors,
            'availableUsers' => $availableUsers,
            'can' => [
                'manage' => $user?->hasPermission('autores', 'manage') ?? false,
            ],
        ]);
    }

    /**
     * Create a new author profile connected to an existing database user.
     */
    public function store(StoreAuthorRequest $request): RedirectResponse
    {
        $validated = $request->validated();
        $user = User::query()->findOrFail((int) $validated['user_id']);

        $avatarPath = null;
        if ($request->hasFile('avatar')) {
            $avatarPath = $this->imageOptimizer->optimizeAndStore(
                $request->file('avatar'),
                'authors',
                'public',
            );
        }

        AuthorProfile::query()->create([
            'user_id' => $user->id,
            'slug' => $this->resolveUniqueSlug($user->name),
            'avatar_path' => $avatarPath,
            'profession' => trim((string) $validated['profession']),
            'company' => $validated['company'] ?? null,
            'phone' => $this->combinePhone($validated['phone_country_code'] ?? null, $validated['phone_number'] ?? null),
            'public_email' => $validated['public_email'] ?? $user->email,
            'bio' => $validated['bio'] ?? null,
            'facebook_url' => $validated['facebook_url'] ?? null,
            'instagram_url' => $validated['instagram_url'] ?? null,
            'linkedin_url' => $validated['linkedin_url'] ?? null,
            'x_url' => $validated['x_url'] ?? null,
            'whatsapp' => $this->combinePhone($validated['whatsapp_country_code'] ?? null, $validated['whatsapp_number'] ?? null),
            'is_active' => true,
        ]);

        return redirect()->back()
            ->with('success', 'Perfil de autor vinculado al usuario correctamente.');
    }

    /**
     * Update an existing author profile and its connected user.
     */
    public function update(UpdateAuthorRequest $request, AuthorProfile $authorProfile): RedirectResponse
    {
        $validated = $request->validated();

        if ($request->boolean('remove_avatar') && $authorProfile->avatar_path) {
            Storage::disk('public')->delete($authorProfile->avatar_path);
            $authorProfile->avatar_path = null;
        }

        if ($request->hasFile('avatar')) {
            if ($authorProfile->avatar_path) {
                Storage::disk('public')->delete($authorProfile->avatar_path);
            }
            $authorProfile->avatar_path = $this->imageOptimizer->optimizeAndStore(
                $request->file('avatar'),
                'authors',
                'public',
            );
        }

        $authorProfile->user_id = (int) $validated['user_id'];
        $authorProfile->profession = trim((string) $validated['profession']);
        $authorProfile->company = $validated['company'] ?? null;
        $authorProfile->phone = $this->combinePhone($validated['phone_country_code'] ?? null, $validated['phone_number'] ?? null);
        $authorProfile->public_email = $validated['public_email'] ?? null;
        $authorProfile->bio = $validated['bio'] ?? null;
        $authorProfile->facebook_url = $validated['facebook_url'] ?? null;
        $authorProfile->instagram_url = $validated['instagram_url'] ?? null;
        $authorProfile->linkedin_url = $validated['linkedin_url'] ?? null;
        $authorProfile->x_url = $validated['x_url'] ?? null;
        $authorProfile->whatsapp = $this->combinePhone($validated['whatsapp_country_code'] ?? null, $validated['whatsapp_number'] ?? null);
        if (array_key_exists('is_active', $validated)) {
            $authorProfile->is_active = (bool) $validated['is_active'];
        }
        $authorProfile->save();

        return redirect()->back()
            ->with('success', 'Perfil de autor actualizado correctamente.');
    }

    /**
     * Toggle active status for an author's public profile.
     */
    public function toggleStatus(AuthorProfile $authorProfile): RedirectResponse
    {
        $authorProfile->is_active = ! $authorProfile->is_active;
        $authorProfile->save();

        return redirect()->back()
            ->with('success', 'Estado del autor actualizado.');
    }

    /**
     * Display the authenticated author's own profile editor.
     */
    public function myProfile(Request $request): Response
    {
        /** @var User $user */
        $user = $request->user();
        $profile = $user->authorProfile()->with('user')->withCount('articles')->firstOrFail();

        return Inertia::render('dashboard/blog/authors/my-profile', [
            'author' => ArticlePresenter::authorToArray($profile),
        ]);
    }

    /**
     * Update the authenticated author's own public profile.
     */
    public function updateMyProfile(Request $request): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();
        $profile = $user->authorProfile()->firstOrFail();

        $validated = $request->validate([
            'profession' => ['required', 'string', 'max:150'],
            'company' => ['nullable', 'string', 'max:150'],
            'phone_country_code' => ['nullable', 'string', 'regex:/^\+\d{1,4}$/', 'required_with:phone_number'],
            'phone_number' => ['nullable', 'string', 'regex:/^\d{6,15}$/'],
            'public_email' => ['nullable', 'email:rfc', 'max:180'],
            'bio' => ['nullable', 'string', 'max:1500'],
            'avatar' => ['nullable', 'image', 'max:51200'],
            'remove_avatar' => ['nullable', 'boolean'],
            'facebook_url' => ['nullable', 'url:http,https', 'max:255'],
            'instagram_url' => ['nullable', 'url:http,https', 'max:255'],
            'linkedin_url' => ['nullable', 'url:http,https', 'max:255'],
            'x_url' => ['nullable', 'url:http,https', 'max:255'],
            'whatsapp_country_code' => ['nullable', 'string', 'regex:/^\+\d{1,4}$/', 'required_with:whatsapp_number'],
            'whatsapp_number' => ['nullable', 'string', 'regex:/^\d{6,15}$/'],
        ]);

        if ($request->boolean('remove_avatar') && $profile->avatar_path) {
            Storage::disk('public')->delete($profile->avatar_path);
            $profile->avatar_path = null;
        }

        if ($request->hasFile('avatar')) {
            if ($profile->avatar_path) {
                Storage::disk('public')->delete($profile->avatar_path);
            }
            $profile->avatar_path = $this->imageOptimizer->optimizeAndStore(
                $request->file('avatar'),
                'authors',
                'public',
            );
        }

        $profile->profession = trim((string) $validated['profession']);
        $profile->company = $validated['company'] ?? null;
        $profile->phone = $this->combinePhone($validated['phone_country_code'] ?? null, $validated['phone_number'] ?? null);
        $profile->public_email = $validated['public_email'] ?? null;
        $profile->bio = $validated['bio'] ?? null;
        $profile->facebook_url = $validated['facebook_url'] ?? null;
        $profile->instagram_url = $validated['instagram_url'] ?? null;
        $profile->linkedin_url = $validated['linkedin_url'] ?? null;
        $profile->x_url = $validated['x_url'] ?? null;
        $profile->whatsapp = $this->combinePhone($validated['whatsapp_country_code'] ?? null, $validated['whatsapp_number'] ?? null);
        $profile->save();

        return redirect()->back()
            ->with('success', 'Tu perfil de autor ha sido actualizado.');
    }

    private function combinePhone(?string $countryCode, ?string $number): ?string
    {
        $digits = trim((string) $number);
        if ($digits === '') {
            return null;
        }

        $code = trim((string) $countryCode) ?: '+504';

        return "{$code} {$digits}";
    }

    private function resolveUniqueSlug(string $name): string
    {
        $base = Str::slug($name) ?: 'autor';
        $candidate = $base;
        $suffix = 2;

        while (AuthorProfile::query()->where('slug', $candidate)->exists()) {
            $candidate = "{$base}-{$suffix}";
            $suffix++;
        }

        return $candidate;
    }
}
