<?php

namespace App\Http\Controllers\Customer;

use App\Enums\ParticipantStatus;
use App\Enums\PoolStatus;
use App\Enums\VerificationStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Customer\StoreCheckoutRequest;
use App\Models\Customer;
use App\Models\CustomerAddress;
use App\Models\Pool;
use App\Models\PoolParticipant;
use App\Models\User;
use App\Services\CustomerAccountService;
use App\Services\CustomerCheckoutService;
use App\Services\PoolReservationService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use InvalidArgumentException;

class CheckoutController extends Controller
{
    public function __construct(
        private readonly CustomerCheckoutService $checkout,
        private readonly CustomerAccountService $account,
        private readonly PoolReservationService $reservations,
    ) {}

    public function show(Request $request, Pool $pool): Response|RedirectResponse
    {
        $user = $this->user($request);
        $customer = $this->customer($user);

        $pool->loadMissing('product.supplier');

        $product = $pool->product;

        abort_if($product === null || ! $product->is_active, 404);
        abort_unless($product->supplier?->verification_status === VerificationStatus::Verified, 404);

        $remainingQuantity = max(0, (int) $pool->target_quantity - (int) $pool->current_quantity);

        if (
            ! in_array($pool->status, [PoolStatus::Open, PoolStatus::MoqReached], true)
            || $pool->deadline->isPast()
            || $remainingQuantity <= 0
        ) {
            return redirect()
                ->route('customer.pools.show', $pool)
                ->with('error', 'Pool ini tidak dapat diikuti saat ini.');
        }

        $activeParticipant = PoolParticipant::query()
            ->where('pool_id', $pool->id)
            ->where('customer_id', $customer->id)
            ->where('status', '!=', ParticipantStatus::Cancelled)
            ->latest('joined_at')
            ->first();

        if ($activeParticipant instanceof PoolParticipant) {
            return $activeParticipant->status === ParticipantStatus::PendingPayment
                ? redirect()->route('customer.orders.payment', $activeParticipant)
                : redirect()->route('customer.orders.index');
        }

        $preferredAddressId = $request->session()->get('createdAddressId');

        return Inertia::render('customer/checkout/index', [
            ...$this->checkout->getCheckoutData(
                $pool,
                $customer,
                $request->has('quantity') ? $request->integer('quantity') : null,
                is_string($preferredAddressId) ? $preferredAddressId : null,
            ),
            'notificationCount' => $this->account->notificationCount($user),
        ]);
    }

    public function store(StoreCheckoutRequest $request, Pool $pool): RedirectResponse
    {
        $customer = $request->customer();

        $pool->loadMissing('product.supplier');

        $product = $pool->product;
        $remainingQuantity = max(0, (int) $pool->target_quantity - (int) $pool->current_quantity);

        if (
            $product === null
            || ! $product->is_active
            || $product->supplier?->verification_status !== VerificationStatus::Verified
            || ! in_array($pool->status, [PoolStatus::Open, PoolStatus::MoqReached], true)
            || $pool->deadline->isPast()
            || $remainingQuantity <= 0
        ) {
            return redirect()
                ->route('customer.pools.show', $pool)
                ->with('error', 'Pool ini tidak dapat diikuti saat ini.');
        }

        $activeParticipant = $this->activeParticipant($pool, $customer);

        if ($activeParticipant instanceof PoolParticipant) {
            if ($activeParticipant->status !== ParticipantStatus::PendingPayment) {
                return redirect()->route('customer.orders.index');
            }

            if (! $activeParticipant->reservation_expires_at?->isPast()) {
                return redirect()->route('customer.orders.payment', $activeParticipant);
            }

            $this->reservations->expireParticipant($activeParticipant);
        }

        /** @var CustomerAddress $address */
        $address = $customer->addresses()->findOrFail((string) $request->validated()['customer_address_id']);

        try {
            $reservation = $this->checkout->placeReservation(
                $customer,
                $pool,
                $address,
                (int) $request->validated()['quantity'],
            );
        } catch (InvalidArgumentException) {
            $racer = $this->activeParticipant($pool, $customer);

            if ($racer instanceof PoolParticipant) {
                return redirect()->route('customer.orders.payment', $racer);
            }

            return back()->withErrors([
                'quantity' => 'Kuota tidak lagi mencukupi. Silakan kurangi jumlah pesanan.',
            ]);
        }

        return redirect()
            ->route('customer.orders.payment', $reservation['participant'])
            ->with('success', 'Kuota berhasil direservasi. Selesaikan pembayaran sebelum waktu habis.');
    }

    private function activeParticipant(Pool $pool, Customer $customer): ?PoolParticipant
    {
        return PoolParticipant::query()
            ->where('pool_id', $pool->id)
            ->where('customer_id', $customer->id)
            ->where('status', '!=', ParticipantStatus::Cancelled)
            ->latest('joined_at')
            ->first();
    }

    private function customer(User $user): Customer
    {
        $customer = $user->customer;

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
