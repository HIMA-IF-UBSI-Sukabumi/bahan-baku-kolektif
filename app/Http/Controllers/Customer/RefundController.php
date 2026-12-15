<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use App\Models\Customer;
use App\Models\PoolParticipant;
use App\Models\User;
use App\Services\CustomerAccountService;
use App\Services\CustomerRefundStatusService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class RefundController extends Controller
{
    public function __construct(
        private readonly CustomerRefundStatusService $refundStatus,
        private readonly CustomerAccountService $account,
    ) {}

    public function show(Request $request, PoolParticipant $participant): Response|RedirectResponse
    {
        $user = $this->user($request);

        abort_unless($participant->customer_id === $this->customer($request)->id, 404);

        $data = $this->refundStatus->getStatus($participant);

        if ($data === null) {
            return redirect()
                ->route('customer.orders.show', $participant)
                ->with('info', 'Pesanan ini tidak memiliki data refund.');
        }

        return Inertia::render('customer/orders/refund/index', [
            ...$data,
            'notificationCount' => $this->account->notificationCount($user),
        ]);
    }

    private function customer(Request $request): Customer
    {
        $user = $request->user();
        $customer = $user instanceof User ? $user->customer : null;

        abort_unless($customer instanceof Customer, 403);

        return $customer;
    }

    private function user(Request $request): User
    {
        $user = $request->user();

        abort_unless($user instanceof User, 403);

        return $user;
    }
}
