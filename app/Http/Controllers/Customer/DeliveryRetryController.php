<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use App\Models\Customer;
use App\Models\PoolParticipant;
use App\Models\User;
use App\Services\CustomerAccountService;
use App\Services\CustomerDeliveryRetryService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use InvalidArgumentException;

class DeliveryRetryController extends Controller
{
    public function __construct(
        private readonly CustomerDeliveryRetryService $retryDecisions,
        private readonly CustomerAccountService $account,
    ) {}

    public function show(Request $request, PoolParticipant $participant): Response|RedirectResponse
    {
        $user = $this->ensureOwnership($request, $participant);

        $data = $this->retryDecisions->getPageData($participant);

        if ($data === null) {
            return redirect()
                ->route('customer.orders.show', $participant)
                ->with('info', 'Pesanan ini tidak memiliki keputusan kirim ulang.');
        }

        return Inertia::render('customer/orders/delivery-retry/index', [
            ...$data,
            'notificationCount' => $this->account->notificationCount($user),
        ]);
    }

    public function approve(Request $request, PoolParticipant $participant): RedirectResponse
    {
        $this->ensureOwnership($request, $participant);

        try {
            $this->retryDecisions->approve($participant);
        } catch (InvalidArgumentException $exception) {
            throw ValidationException::withMessages(['decision' => $exception->getMessage()]);
        }

        return back();
    }

    public function reject(Request $request, PoolParticipant $participant): RedirectResponse
    {
        $this->ensureOwnership($request, $participant);

        try {
            $this->retryDecisions->reject($participant);
        } catch (InvalidArgumentException $exception) {
            throw ValidationException::withMessages(['decision' => $exception->getMessage()]);
        }

        return back();
    }

    private function ensureOwnership(Request $request, PoolParticipant $participant): User
    {
        $user = $this->user($request);

        abort_unless($participant->customer_id === $this->customer($request)->id, 404);

        return $user;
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
