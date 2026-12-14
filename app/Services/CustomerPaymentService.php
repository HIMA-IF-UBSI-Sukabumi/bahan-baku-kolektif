<?php

namespace App\Services;

use App\Enums\ParticipantStatus;
use App\Enums\PaymentStatus;
use App\Models\PoolParticipant;
use App\Models\PoolParticipantTransaction;
use Illuminate\Support\Facades\Storage;

class CustomerPaymentService
{
    private const array PAYMENT_METHOD_LABELS = [
        'BANK_TRANSFER' => 'Transfer Bank',
        'EWALLET' => 'E-Wallet',
        'QRIS' => 'QRIS',
    ];

    public function __construct(
        private readonly PaymentSimulationService $payments,
    ) {}

    /**
     * @return array<string, mixed>
     */
    public function getPaymentData(PoolParticipant $participant): array
    {
        $participant->load([
            'pool.product.images' => fn ($query) => $query->orderByDesc('is_primary')->orderBy('created_at'),
            'pool.product:id,unit',
        ]);

        $state = $this->resolveState($participant);

        if ($state === 'pending') {
            $this->ensureAttempt($participant);
        }

        $attempts = $participant->transactions()
            ->orderByDesc('attempt_number')
            ->get()
            ->map(fn (PoolParticipantTransaction $transaction): array => $this->attemptData($transaction))
            ->values()
            ->all();

        $pool = $participant->pool;
        $product = $pool?->product;
        $latestAttempt = $attempts[0] ?? null;

        return [
            'state' => $state,
            'participant' => [
                'id' => $participant->id,
                'quantity' => (int) $participant->quantity,
                'unit' => $product?->unit ?? 'unit',
                'reservationExpiresAt' => $participant->reservation_expires_at?->toIso8601String(),
            ],
            'pool' => [
                'id' => $pool?->id,
                'title' => $pool?->title,
                'imageUrl' => $product?->images->first()?->image_path
                    ? Storage::url($product->images->first()->image_path)
                    : null,
                'currentQuantity' => (int) ($pool?->current_quantity ?? 0),
                'targetQuantity' => (int) ($pool?->target_quantity ?? 0),
            ],
            'summary' => [
                'subtotal' => (float) $participant->subtotal,
                'shippingCost' => (float) $participant->shipping_cost_snapshot,
                'supplierShippingAmount' => (float) $participant->supplier_shipping_amount,
                'customerShippingAmount' => (float) $participant->customer_shipping_amount,
                'totalAmount' => (float) $participant->total_amount,
                'supplierShippingSharePercent' => (int) ($pool?->supplier_shipping_share_percent ?? 0),
            ],
            'latestAttempt' => $latestAttempt,
            'attempts' => $attempts,
        ];
    }

    public function resolveState(PoolParticipant $participant): string
    {
        if ($participant->status === ParticipantStatus::Cancelled) {
            return 'expired';
        }

        if ($participant->status !== ParticipantStatus::PendingPayment) {
            return 'success';
        }

        if ($participant->reservation_expires_at?->isPast()) {
            return 'expired';
        }

        $latestStatus = $participant->transactions()
            ->orderByDesc('attempt_number')
            ->value('payment_status');

        if ($latestStatus === PaymentStatus::Failed) {
            return 'failed';
        }

        return 'pending';
    }

    public function ensureAttempt(PoolParticipant $participant): PoolParticipantTransaction
    {
        return $this->payments->ensurePendingAttempt($participant, 'QRIS');
    }

    public function pay(PoolParticipant $participant, string $paymentMethod, bool $succeed): PoolParticipantTransaction
    {
        $attempt = $participant->transactions()
            ->where('payment_status', PaymentStatus::Pending)
            ->latest('attempt_number')
            ->first();

        if (! $attempt instanceof PoolParticipantTransaction) {
            $attempt = $this->ensureAttempt($participant);
        }

        return $this->payments->processAttempt($attempt, $succeed, null, $paymentMethod);
    }

    public function retry(PoolParticipant $participant): PoolParticipantTransaction
    {
        $lastFailed = $participant->transactions()
            ->where('payment_status', PaymentStatus::Failed)
            ->latest('attempt_number')
            ->first();

        $paymentMethod = $lastFailed?->payment_method ?? 'QRIS';

        return $this->payments->createAttempt($participant, $paymentMethod);
    }

    /**
     * @return array{id: string, transactionCode: string, attemptNumber: int, method: string, methodLabel: string, status: string}
     */
    private function attemptData(PoolParticipantTransaction $transaction): array
    {
        $method = (string) $transaction->payment_method;

        return [
            'id' => $transaction->id,
            'transactionCode' => $transaction->transaction_code,
            'attemptNumber' => (int) $transaction->attempt_number,
            'method' => $method,
            'methodLabel' => self::PAYMENT_METHOD_LABELS[$method] ?? $method,
            'status' => $transaction->payment_status->value,
        ];
    }
}
