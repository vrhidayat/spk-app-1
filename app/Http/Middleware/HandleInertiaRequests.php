<?php

namespace App\Http\Middleware;

use Illuminate\Foundation\Inspiring;
use Illuminate\Http\Request;
use Inertia\Middleware;
use Tighten\Ziggy\Ziggy;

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
        [$message, $author] = str(Inspiring::quotes()->random())->explode('-');

        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'quote' => ['message' => trim($message), 'author' => trim($author)],
            'auth' => [
                'user' => $request->user(),
                'permissions' => fn() => $request->user()?->getAllPermissions()->pluck('name') ?? [],
            ],
            'flash' => [
                'message' => fn() => $request->session()->get('message')
            ],
            'ziggy' => fn(): array => [
                ...(new Ziggy)->toArray(),
                'location' => $request->url(),
            ],
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
            'can' => [
                'view_users' => $request->user() ? $request->user()->hasPermissionTo('users.view') : false,
                'view_levels' => $request->user() ? $request->user()->hasPermissionTo('levels.view') : false,
                'view_roles' => $request->user() ? $request->user()->hasPermissionTo('roles.view') : false,
                'view_departments' => $request->user() ? $request->user()->hasPermissionTo('departments.view') : false,
                'view_employees' => $request->user() ? $request->user()->hasPermissionTo('employees.view') : false,
                'view_criterias' => $request->user() ? $request->user()->hasPermissionTo('criterias.view') : false,
                'view_alternatives' => $request->user() ? $request->user()->hasPermissionTo('alternatives.view') : false,
                'view_ahps' => $request->user() ? $request->user()->hasPermissionTo('ahps.view') : false,
                'view_summaries' => $request->user() ? $request->user()->hasPermissionTo('summaries.view') : false,
                'view_app' => $request->user() ? (
                    $request->user()->hasPermissionTo('criterias.view') ||
                    $request->user()->hasPermissionTo('alternatives.view') ||
                    $request->user()->hasPermissionTo('ahps.view') ||
                    $request->user()->hasPermissionTo('summaries.view')
                ) : false,
            ],
        ];
    }
}
