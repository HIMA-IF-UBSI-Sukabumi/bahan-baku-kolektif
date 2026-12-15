<?php

namespace App\Services;

use App\Enums\DeliveryStatus;
use App\Enums\ParticipantStatus;
use App\Enums\PaymentStatus;
use App\Models\Delivery;
use App\Models\DeliveryTrackingHistory;
use App\Models\PoolParticipant;
use App\Models\PoolParticipantTransaction;
use App\Models\Refund;
use Carbon\CarbonInterface;
use InvalidArgumentException;

final class CustomerDeliveryRetryService
{
    public function __construct(
        private readonly DeliveryAndRefundService $deliveries,
    ) {}

    /**
     * @return array{
     *     order: array{id: string, transactionCode: string|null, poolTitle: string, productTitle: string, supplierName: string, supplierEmail: string|null},
     *     alert: array{reason: string, failedAt: string|null, attemptNumber: int},
     *     deadline: array{retryDecisionDeadline: string|null, remainingPercent: int, isExpired: bool},
     *     approval: array{customer: array{status: string, at: string|null}, supplier: array{status: string, at: string|null}},
     *     state: string,
     *     refundEstimate: array{subtotal: float, customerShippingAmount: float, total: float},
     *     attempts: list<array{attemptNumber: int, status: string, courierName: string|null, trackingNumber: string|null, failedAt: string|null, isFailed: bool}>,
     *     refund: array{refundCode: string, url: string|null}|null,
     *     newDeliveryUrl: string|null
     * }|null
     */
    public function getPageData(PoolParticipant $participant): ?array
    {
        try {
            $this->deliveries->processRetriesAndRefunds();
        } catch (InvalidArgumentException $exception) {
            report($exception);
        }

        $participant->refresh()->load([
            'pool.product.supplier:id,business_name,business_email',
            'latestTransaction',
            'transactions' => fn ($query) => $query
                ->where('payment_status', PaymentStatus::Paid)
                ->orderByDesc('paid_at')
                ->orderByDesc('attempt_number'),
            'deliveries.courier:id,courier_name',
            'deliveries.trackingHistory' => fn ($query) => $query->orderByDesc('created_at'),
        ]);

        $failed = $this->retryDelivery($participant);

        if ($failed === null) {
            return null;
        }

        $replacement = $participant->deliveries
            ->first(fn (Delivery $delivery): bool => $delivery->previous_delivery_id === $failed->id);

        $refund = Refund::query()->where('failed_delivery_id', $failed->id)->first();

        $hasRetryContext = $participant->status === ParticipantStatus::DeliveryIssue
            || $replacement !== null
            || $refund !== null
            || $failed->customer_retry_approved_at !== null
            || $failed->customer_retry_rejected_at !== null
            || $failed->supplier_retry_approved_at !== null
            || $failed->supplier_retry_rejected_at !== null
            || ($failed->retry_decision_deadline !== null && $failed->retry_decision_deadline->isPast());

        if (! $hasRetryContext) {
            return null;
        }

        $isExpired = $failed->retry_decision_deadline !== null
            && $failed->retry_decision_deadline->isPast();

        $paidTransaction = $participant->transactions->first() ?? $this->paidTransactionFallback($participant);
        $pool = $participant->pool;
        $product = $pool?->product;

        return [
            'order' => [
                'id' => $participant->id,
                'transactionCode' => $paidTransaction?->transaction_code ?? $participant->latestTransaction?->transaction_code,
                'poolTitle' => $pool?->title ?? $product?->name ?? 'Pesanan',
                'productTitle' => $product?->name ?? 'Produk',
                'supplierName' => $product?->supplier?->business_name ?? 'Supplier',
                'supplierEmail' => $product?->supplier?->business_email,
            ],
            'alert' => [
                'reason' => $this->failureReason($failed),
                'failedAt' => $failed->failed_at?->toIso8601String(),
                'attemptNumber' => (int) $failed->attempt_number,
            ],
            'deadline' => [
                'retryDecisionDeadline' => $failed->retry_decision_deadline?->toIso8601String(),
                'remainingPercent' => $this->remainingPercent($failed->retry_decision_deadline),
                'isExpired' => $isExpired,
            ],
            'approval' => [
                'customer' => $this->approvalStatus($failed->customer_retry_approved_at, $failed->customer_retry_rejected_at),
                'supplier' => $this->approvalStatus($failed->supplier_retry_approved_at, $failed->supplier_retry_rejected_at),
            ],
            'state' => $this->resolveState($failed, $replacement, $refund, $isExpired),
            'refundEstimate' => [
                'subtotal' => (float) $participant->subtotal,
                'customerShippingAmount' => (float) $participant->customer_shipping_amount,
                'total' => (float) $participant->subtotal + (float) $participant->customer_shipping_amount,
            ],
            'attempts' => $participant->deliveries
                ->sortByDesc('attempt_number')
                ->values()
                ->map(fn (Delivery $delivery): array => [
                    'attemptNumber' => (int) $delivery->attempt_number,
                    'status' => $delivery->delivery_status->value,
                    'courierName' => $delivery->courier?->courier_name,
                    'trackingNumber' => $delivery->tracking_number,
                    'failedAt' => $delivery->failed_at?->toIso8601String(),
                    'isFailed' => $delivery->delivery_status === DeliveryStatus::Failed,
                ])
                ->all(),
            'refund' => $refund === null ? null : [
                'refundCode' => $refund->refund_code,
                // TODO: [CUSTOMER-7] wire refundUrl to the refund status page route.
                'url' => null,
            ],
            'newDeliveryUrl' => $replacement === null ? null : route('customer.orders.show', $participant),
        ];
    }

    public function approve(PoolParticipant $participant): void
    {
        $failed = $this->retryDeliveryForAction($participant);

        if ($failed->customer_retry_approved_at !== null) {
            return;
        }

        if ($failed->customer_retry_rejected_at !== null) {
            throw new InvalidArgumentException('Kamu sudah menolak kirim ulang; keputusan tidak dapat diubah.');
        }

        if ($failed->supplier_retry_rejected_at !== null
            || Refund::query()->where('failed_delivery_id', $failed->id)->exists()) {
            throw new InvalidArgumentException('Pengiriman ini sudah diputuskan untuk refund.');
        }

        $this->assertNotExpired($failed);

        $this->deliveries->approveRetry($failed, true);
    }

    public function reject(PoolParticipant $participant): void
    {
        $failed = $this->retryDeliveryForAction($participant);

        if ($failed->customer_retry_approved_at !== null) {
            throw new InvalidArgumentException('Kamu sudah menyetujui kirim ulang; keputusan tidak dapat diubah.');
        }

        $this->assertNotExpired($failed);

        if ($failed->customer_retry_rejected_at !== null
            || Refund::query()->where('failed_delivery_id', $failed->id)->exists()) {
            return;
        }

        $this->deliveries->rejectRetry($failed, true);
        $this->deliveries->processRetriesAndRefunds();
    }

    private function retryDeliveryForAction(PoolParticipant $participant): Delivery
    {
        $participant->loadMissing('deliveries');

        $failed = $this->retryDelivery($participant);

        if ($failed === null) {
            throw new InvalidArgumentException('Tidak ada pengiriman gagal untuk diputuskan.');
        }

        return $failed;
    }

    private function assertNotExpired(Delivery $failed): void
    {
        if ($failed->retry_decision_deadline !== null && $failed->retry_decision_deadline->isPast()) {
            $this->deliveries->processRetriesAndRefunds();

            throw new InvalidArgumentException('Batas waktu keputusan sudah lewat.');
        }
    }

    private function retryDelivery(PoolParticipant $participant): ?Delivery
    {
        $deliveries = $participant->relationLoaded('deliveries')
            ? $participant->deliveries
            : $participant->deliveries()->with(['courier', 'trackingHistory'])->get();

        return $deliveries
            ->where('delivery_status', DeliveryStatus::Failed)
            ->sortByDesc('attempt_number')
            ->first();
    }

    private function resolveState(Delivery $failed, ?Delivery $replacement, ?Refund $refund, bool $isExpired): string
    {
        $approvedByBoth = $failed->customer_retry_approved_at !== null
            && $failed->supplier_retry_approved_at !== null;

        if ($replacement !== null || $approvedByBoth) {
            return 'approved_both';
        }

        $rejected = $failed->customer_retry_rejected_at !== null
            || $failed->supplier_retry_rejected_at !== null;

        if ($refund !== null || $rejected || $isExpired) {
            return 'rejected_or_expired';
        }

        if ($failed->customer_retry_approved_at !== null) {
            return 'customer_approved';
        }

        return 'awaiting_customer';
    }

    /**
     * @return array{status: 'waiting'|'approved'|'rejected', at: string|null}
     */
    private function approvalStatus(?CarbonInterface $approvedAt, ?CarbonInterface $rejectedAt): array
    {
        if ($approvedAt !== null) {
            return ['status' => 'approved', 'at' => $approvedAt->toIso8601String()];
        }

        if ($rejectedAt !== null) {
            return ['status' => 'rejected', 'at' => $rejectedAt->toIso8601String()];
        }

        return ['status' => 'waiting', 'at' => null];
    }

    private function failureReason(Delivery $failed): string
    {
        $history = $failed->trackingHistory
            ->sortByDesc('created_at')
            ->sortByDesc(fn (DeliveryTrackingHistory $entry): int => $entry->status === DeliveryStatus::Failed ? 1 : 0)
            ->first();

        $reason = is_string($history?->description) && trim($history->description) !== ''
            ? trim($history->description)
            : (is_string($history?->location) && trim($history->location) !== '' ? trim($history->location) : null);

        return $reason ?? 'Pengiriman gagal.';
    }

    private function remainingPercent(?CarbonInterface $deadline): int
    {
        if ($deadline === null) {
            return 0;
        }

        $remainingSeconds = max(0, min(86_400, (int) now()->diffInSeconds($deadline, false)));

        return (int) round($remainingSeconds / 86_400 * 100);
    }

    private function paidTransactionFallback(PoolParticipant $participant): ?PoolParticipantTransaction
    {
        return $participant->transactions()
            ->where('payment_status', PaymentStatus::Paid)
            ->orderByDesc('paid_at')
            ->orderByDesc('attempt_number')
            ->first();
    }
}
