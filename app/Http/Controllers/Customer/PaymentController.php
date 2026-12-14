<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use App\Http\Requests\Customer\StorePaymentRequest;
use App\Models\Customer;
use App\Models\PoolParticipant;
use App\Models\User;
use App\Services\CustomerAccountService;
use App\Services\CustomerPaymentService;
use App\Services\PoolReservationService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use InvalidArgumentException;

class PaymentController extends Controller
{
    public function __construct(
        private readonly CustomerPaymentService $payments,
        private readonly CustomerAccountService $account,
        private readonly PoolReservationService $reservations,
    ) {}

    public function show(Request $request, PoolParticipant $participant): Response
    {
        $this->ensureOwnership($request, $participant);

        return Inertia::render('customer/payment/index', [
            ...$this->payments->getPaymentData($participant),
            'notificationCount' => $this->account->notificationCount($this->user($request)),
        ]);
    }

    public function store(StorePaymentRequest $request, PoolParticipant $participant): RedirectResponse
    {
        $this->ensureOwnership($request, $participant);

        $state = $this->payments->resolveState($participant);
        $redirect = redirect()->route('customer.orders.payment', $participant);

        if ($state === 'expired') {
            $this->releaseExpiredReservation($participant);

            return $redirect->with('error', 'Reservasi sudah kedaluwarsa. Silakan gabung pool kembali.');
        }

        if ($state !== 'pending') {
            return $redirect;
        }

        $succeed = $request->query('simulate') !== 'failed';

        try {
            $this->payments->pay($participant, (string) $request->validated()['payment_method'], $succeed);
        } catch (InvalidArgumentException) {
            $this->releaseExpiredReservation($participant);

            return $redirect->with('error', 'Reservasi sudah kedaluwarsa. Silakan gabung pool kembali.');
        }

        return $succeed
            ? $redirect->with('success', 'Pembayaran berhasil.')
            : $redirect->with('error', 'Pembayaran gagal disimulasikan. Silakan coba lagi.');
    }

    public function retry(Request $request, PoolParticipant $participant): RedirectResponse
    {
        $this->ensureOwnership($request, $participant);

        $redirect = redirect()->route('customer.orders.payment', $participant);

        $state = $this->payments->resolveState($participant);

        if ($state === 'expired') {
            $this->releaseExpiredReservation($participant);

            return $redirect->with('error', 'Reservasi sudah kedaluwarsa. Silakan gabung pool kembali.');
        }

        if ($state !== 'failed') {
            return $redirect->with('error', 'Percobaan pembayaran tidak dapat diulang.');
        }

        try {
            $this->payments->retry($participant);
        } catch (InvalidArgumentException) {
            $this->releaseExpiredReservation($participant);

            return $redirect->with('error', 'Reservasi sudah kedaluwarsa. Silakan gabung pool kembali.');
        }

        return $redirect->with('success', 'Percobaan pembayaran baru dibuat.');
    }

    private function releaseExpiredReservation(PoolParticipant $participant): void
    {
        if ($this->payments->resolveState($participant) !== 'expired') {
            return;
        }

        $this->reservations->expireParticipant($participant);
    }

    private function ensureOwnership(Request $request, PoolParticipant $participant): void
    {
        abort_unless($participant->customer_id === $this->customer($request)->id, 404);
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
