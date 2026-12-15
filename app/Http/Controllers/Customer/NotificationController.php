<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use App\Models\Customer;
use App\Models\User;
use App\Services\CustomerAccountService;
use App\Services\CustomerNotificationService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class NotificationController extends Controller
{
    public function __construct(
        private readonly CustomerNotificationService $notifications,
        private readonly CustomerAccountService $account,
    ) {}

    public function index(Request $request): Response
    {
        $user = $request->user();
        $customer = $user instanceof User ? $user->customer : null;

        abort_unless($user instanceof User && $customer instanceof Customer, 403);

        return Inertia::render('customer/notifications/index', [
            'notifications' => $this->notifications->getNotifications($customer),
            'notificationCount' => $this->account->notificationCount($user),
        ]);
    }
}
