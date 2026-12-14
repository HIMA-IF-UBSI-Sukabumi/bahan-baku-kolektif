<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use App\Http\Requests\Customer\OrderHistoryRequest;
use App\Models\Customer;
use App\Models\PoolParticipant;
use App\Models\User;
use App\Services\CustomerAccountService;
use App\Services\CustomerOrderDetailService;
use App\Services\CustomerOrderHistoryService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class OrderController extends Controller
{
    public function __construct(
        private readonly CustomerOrderHistoryService $orderHistory,
        private readonly CustomerOrderDetailService $orderDetail,
        private readonly CustomerAccountService $account,
    ) {}

    public function index(OrderHistoryRequest $request): Response
    {
        $customer = $request->user()?->customer;

        abort_unless($customer instanceof Customer, 403);

        return Inertia::render(
            'customer/orders/index',
            $this->orderHistory->getOrders($customer, $request->validated()),
        );
    }

    public function show(Request $request, PoolParticipant $participant): Response
    {
        $user = $request->user();
        $customer = $user instanceof User ? $user->customer : null;

        abort_unless($user instanceof User && $customer instanceof Customer, 403);
        abort_unless($participant->customer_id === $customer->id, 404);

        return Inertia::render('customer/orders/show/index', [
            ...$this->orderDetail->getDetail($participant, $user),
            'notificationCount' => $this->account->notificationCount($user),
        ]);
    }
}
