<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use App\Http\Requests\Customer\OrderHistoryRequest;
use App\Models\Customer;
use App\Services\CustomerOrderHistoryService;
use Inertia\Inertia;
use Inertia\Response;

class OrderController extends Controller
{
    public function __construct(
        private readonly CustomerOrderHistoryService $orderHistory,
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
}
