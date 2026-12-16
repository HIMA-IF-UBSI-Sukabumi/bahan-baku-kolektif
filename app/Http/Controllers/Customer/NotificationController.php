<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use App\Models\Customer;
use App\Models\Notification;
use App\Models\User;
use App\Services\CustomerNotificationService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class NotificationController extends Controller
{
    public function __construct(
        private readonly CustomerNotificationService $notifications,
    ) {}

    public function index(Request $request): Response
    {
        [, $customer] = $this->authenticatedCustomer($request);
        $filters = $request->validate([
            'category' => ['sometimes', 'string', 'in:all,pool,shipping,refund'],
            'unread_only' => ['sometimes', 'boolean'],
            'page' => ['sometimes', 'integer', 'min:1'],
        ]);
        $filters['unread_only'] = filter_var($filters['unread_only'] ?? false, FILTER_VALIDATE_BOOLEAN);
        $data = $this->notifications->index($customer, $filters);

        return Inertia::render('customer/notifications/index', [
            'notifications' => Inertia::merge($data['notifications'])->append('data', matchOn: 'id'),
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
        [$user] = $this->authenticatedCustomer($request);
        $this->notifications->markAllRead($user);

        return back();
    }

    public function read(Request $request, Notification $notification): RedirectResponse
    {
        [$user] = $this->authenticatedCustomer($request);
        $this->notifications->markRead($user, $notification->id);

        return back();
    }

    /** @return array{0: User, 1: Customer} */
    private function authenticatedCustomer(Request $request): array
    {
        $user = $request->user();
        $customer = $user instanceof User ? $user->customer : null;

        abort_unless($user instanceof User && $customer instanceof Customer, 403);

        return [$user, $customer];
    }
}
