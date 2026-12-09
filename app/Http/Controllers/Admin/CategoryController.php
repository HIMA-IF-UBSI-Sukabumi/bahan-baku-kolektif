<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Enums\UserRole;
use App\Enums\VerificationStatus;
use App\Http\Controllers\Controller;
use App\Models\Notification;
use App\Models\Supplier;
use App\Models\User;
use App\Services\CategoryService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CategoryController extends Controller
{
    public function __construct(private readonly CategoryService $categories) {}

    public function index(Request $request): Response
    {
        $admin = $this->authorizeAdmin($request);

        return Inertia::render('admin/categories/index', [
            'categories' => $this->categories->tree(),
            'parentOptions' => $this->categories->parentOptions(),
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
