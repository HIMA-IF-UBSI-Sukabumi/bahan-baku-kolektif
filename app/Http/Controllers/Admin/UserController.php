<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Enums\UserRole;
use App\Enums\VerificationStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UserDirectoryRequest;
use App\Models\Notification;
use App\Models\Supplier;
use App\Models\User;
use App\Services\UserDirectoryService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class UserController extends Controller
{
    public function __construct(private readonly UserDirectoryService $users) {}

    public function index(UserDirectoryRequest $request): Response
    {
        $admin = $this->authorizeAdmin($request);

        /** @var array{role?: string|null, search?: string|null} $filters */
        $filters = $request->validated();

        return Inertia::render('admin/users/index', [
            'users' => $this->users->paginate($filters),
            'filters' => [
                'role' => $filters['role'] ?? 'all',
                'search' => $filters['search'] ?? '',
            ],
            'counts' => $this->users->counts(),
            'notificationCount' => Notification::query()
                ->where('user_id', $admin->id)
                ->where('is_read', false)
                ->count(),
            'pendingSupplierCount' => Supplier::query()
                ->where('verification_status', VerificationStatus::Pending)
                ->count(),
        ]);
    }

    private function authorizeAdmin(Request $request): User
    {
        $user = $request->user();

        abort_unless($user instanceof User && $user->role === UserRole::Admin, 403);

        return $user;
    }
}
