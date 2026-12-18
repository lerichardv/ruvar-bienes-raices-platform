<?php

namespace App\Http\Middleware;

use App\Enums\CommentStatus;
use App\Enums\PrequalificationStatus;
use App\Enums\PropertyRequestStatus;
use App\Models\ArticleComment;
use App\Models\Prequalification;
use App\Models\PropertyRequest;
use App\Models\Setting;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user();

        if ($user !== null) {
            $user->loadMissing('role.permissions');
        }

        $canViewSolicitudes = $user?->hasPermission('solicitudes', 'view') ?? false;
        $pendingPropertyRequestsCount = $canViewSolicitudes && Schema::hasTable('property_requests')
            ? PropertyRequest::query()
                ->where('status', PropertyRequestStatus::New)
                ->count()
            : 0;

        $canViewPrequalifications = $user?->hasPermission('precalificaciones', 'view') ?? false;
        $pendingPrequalificationsCount = $canViewPrequalifications && Schema::hasTable('prequalifications')
            ? Prequalification::query()
                ->where('status', PrequalificationStatus::Pending)
                ->count()
            : 0;

        $canViewComments = $user?->hasPermission('comentarios', 'view') ?? false;
        $pendingCommentsCount = $canViewComments && Schema::hasTable('article_comments')
            ? ArticleComment::query()
                ->where('status', CommentStatus::Pending)
                ->count()
            : 0;

        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'auth' => [
                'user' => $user,
                'has_author_profile' => $user !== null && Schema::hasTable('author_profiles')
                    ? $user->authorProfile()->exists()
                    : false,
                'permissions' => [
                    'propiedades' => [
                        'view' => $user?->hasPermission('propiedades', 'view') ?? false,
                        'manage' => $user?->hasPermission('propiedades', 'manage') ?? false,
                    ],
                    'proyectos' => [
                        'view' => $user?->hasPermission('proyectos', 'view') ?? false,
                        'manage' => $user?->hasPermission('proyectos', 'manage') ?? false,
                    ],
                    'solicitudes' => [
                        'view' => $canViewSolicitudes,
                        'manage' => $user?->hasPermission('solicitudes', 'manage') ?? false,
                    ],
                    'precalificaciones' => [
                        'view' => $canViewPrequalifications,
                        'manage' => $user?->hasPermission('precalificaciones', 'manage') ?? false,
                    ],
                    'calculadora' => [
                        'view' => $user?->hasPermission('calculadora', 'view') ?? false,
                        'manage' => $user?->hasPermission('calculadora', 'manage') ?? false,
                    ],
                    'sliders' => [
                        'view' => $user?->hasPermission('sliders', 'view') ?? false,
                        'manage' => $user?->hasPermission('sliders', 'manage') ?? false,
                    ],
                    'configuracion' => [
                        'view' => $user?->hasPermission('configuracion', 'view') ?? false,
                        'manage' => $user?->hasPermission('configuracion', 'manage') ?? false,
                    ],
                    'articulos' => [
                        'view' => $user?->hasPermission('articulos', 'view') ?? false,
                        'manage' => $user?->hasPermission('articulos', 'manage') ?? false,
                    ],
                    'autores' => [
                        'view' => $user?->hasPermission('autores', 'view') ?? false,
                        'manage' => $user?->hasPermission('autores', 'manage') ?? false,
                    ],
                    'comentarios' => [
                        'view' => $canViewComments,
                        'manage' => $user?->hasPermission('comentarios', 'manage') ?? false,
                    ],
                    'usuarios' => [
                        'view' => $user?->hasPermission('usuarios', 'view') ?? false,
                        'manage' => $user?->hasPermission('usuarios', 'manage') ?? false,
                    ],
                    'roles' => [
                        'view' => $user?->hasPermission('roles', 'view') ?? false,
                        'manage' => $user?->hasPermission('roles', 'manage') ?? false,
                    ],
                ],
            ],
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
            'siteSettings' => Setting::publicContactMap(),
            'pendingPropertyRequestsCount' => $pendingPropertyRequestsCount,
            'pendingPrequalificationsCount' => $pendingPrequalificationsCount,
            'pendingCommentsCount' => $pendingCommentsCount,
            'flash' => [
                'success' => $request->session()->get('success'),
                'error' => $request->session()->get('error'),
                'info' => $request->session()->get('info'),
                'warning' => $request->session()->get('warning'),
                'status' => $request->session()->get('status'),
            ],
        ];
    }
}
