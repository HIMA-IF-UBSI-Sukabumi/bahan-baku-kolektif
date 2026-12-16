<?php

namespace App\Http\Middleware;

use App\Enums\UserRole;
use App\Models\Notification;
use App\Models\User;
use App\Services\CustomerNotificationService;
use App\Services\SupplierNotificationService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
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
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user();
        $unreadCount = null;
        $getUnreadCount = function () use (&$unreadCount, $user): int {
            if ($unreadCount === null) {
                $unreadCount = $user instanceof User
                    ? Notification::query()
                        ->where('user_id', $user->getKey())
                        ->where('is_read', false)
                        ->count()
                    : 0;
            }

            return $unreadCount;
        };

        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'auth' => [
                'user' => $user instanceof User ? $this->userData($user) : null,
                'unreadNotificationsCount' => $getUnreadCount,
            ],
            'unreadNotificationsCount' => fn (): int => $user instanceof User
                && in_array($user->role, [UserRole::Customer, UserRole::Supplier], true)
                    ? $getUnreadCount()
                    : 0,
            'recentNotifications' => function () use ($user): array {
                if (! $user instanceof User) {
                    return [];
                }

                return match ($user->role) {
                    UserRole::Customer => app(CustomerNotificationService::class)
                        ->recentNotifications($user),
                    UserRole::Supplier => app(SupplierNotificationService::class)
                        ->recentNotifications($user),
                    default => [],
                };
            },
            'flash' => [
                'success' => function () use ($request): ?string {
                    $success = $request->session()->get('success');

                    return is_string($success) ? $success : null;
                },
                'info' => function () use ($request): ?string {
                    $info = $request->session()->get('info');

                    return is_string($info) ? $info : null;
                },
            ],
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function userData(User $user): array
    {
        return [
            'id' => $user->id,
            'name' => $user->name,
            'username' => $user->username,
            'email' => $user->email,
            'role' => $user->role,
            'created_at' => $user->created_at?->toIso8601String(),
            'updated_at' => $user->updated_at?->toIso8601String(),
            'avatar_url' => $this->avatarUrl($user),
        ];
    }

    private function avatarUrl(User $user): ?string
    {
        $path = match ($user->role) {
            UserRole::Customer => $user->customer?->profile_img,
            UserRole::Supplier => $user->supplier?->profile_img,
            default => null,
        };

        if ($path === null || $path === '') {
            return null;
        }

        if (filter_var($path, FILTER_VALIDATE_URL) !== false) {
            return $path;
        }

        return Storage::disk('public')->url($path);
    }
}
