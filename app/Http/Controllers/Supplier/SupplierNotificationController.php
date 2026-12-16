<?php

declare(strict_types=1);

namespace App\Http\Controllers\Supplier;

use App\Http\Controllers\Controller;
use App\Models\Notification;
use App\Models\User;
use App\Services\SupplierNotificationService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SupplierNotificationController extends Controller
{
    public function __construct(
        private readonly SupplierNotificationService $notifications,
    ) {}

    public function index(Request $request): Response
    {
        $user = $request->user();
        abort_unless($user instanceof User, 401);

        $filters = $request->validate([
            'category' => ['sometimes', 'string', 'in:all,pool,shipping,refund'],
            'unread_only' => ['sometimes', 'boolean'],
            'page' => ['sometimes', 'integer', 'min:1'],
        ]);
        $filters['unread_only'] = filter_var(
            $filters['unread_only'] ?? false,
            FILTER_VALIDATE_BOOLEAN,
        );
        $data = $this->notifications->index($user, $filters);

        return Inertia::render('supplier/notifications/index', [
            'title' => 'Notifikasi',
            'businessName' => $user->supplier->business_name,
            'notifications' => Inertia::merge($data['notifications'])
                ->append('data', matchOn: 'id'),
            'unreadCount' => $data['unreadCount'],
            'hasAny' => $data['hasAny'],
            'filters' => Inertia::always([
                'category' => $filters['category'] ?? 'all',
                'unreadOnly' => $filters['unread_only'],
            ]),
            'notificationCount' => $data['unreadCount'],
        ]);
    }

    public function readAll(Request $request): RedirectResponse
    {
        $user = $request->user();
        abort_unless($user instanceof User, 401);

        $this->notifications->markAllRead($user);

        return back();
    }

    public function read(Request $request, Notification $notification): RedirectResponse
    {
        $user = $request->user();
        abort_unless($user instanceof User, 401);

        $this->notifications->markRead($user, $notification->id);

        return back();
    }
}
