<?php

declare(strict_types=1);

namespace App\Services;

use App\Enums\RefundStatus;
use App\Models\PoolParticipant;
use App\Models\Refund;
use Illuminate\Support\Facades\Storage;

final class CustomerRefundStatusService
{
    /**
     * @return array{
     *     refund: array{code: string, status: string, requestedAt: string|null, processedAt: string|null, completedAt: string|null, reference: string|null, reason: string},
     *     amounts: array{subtotal: float, shipping: float, total: float},
     *     method: array{paymentMethod: string|null, transactionCode: string|null},
     *     order: array{participantId: string, poolTitle: string, productTitle: string, supplierName: string, quantity: int, unit: string, subtotalLabel: string, imageUrl: string|null, detailUrl: string},
     *     timeline: list<array{key: string, label: string, at: string|null, status: string}>,
     *     state: string
     * }|null
     */
    public function getStatus(PoolParticipant $participant): ?array
    {
        $participant->loadMissing([
            'refund.transaction',
            'refund.participant.address',
            'pool.product.supplier:id,business_name',
            'pool.product.images' => fn ($query) => $query
                ->orderByDesc('is_primary')
                ->orderBy('created_at'),
            'address',
        ]);

        $refund = $participant->refund;

        if (! $refund instanceof Refund) {
            return null;
        }

        $pool = $participant->pool;
        $product = $pool?->product;
        $state = $this->resolveState($refund->refund_status);
        $image = $product?->images->first();

        return [
            'refund' => [
                'code' => $refund->refund_code,
                'status' => $refund->refund_status->value,
                'requestedAt' => $refund->requested_at?->toIso8601String(),
                'processedAt' => $refund->processed_at?->toIso8601String(),
                'completedAt' => $refund->completed_at?->toIso8601String(),
                'reference' => $refund->refund_reference,
                'reason' => $refund->refund_reason,
            ],
            'amounts' => [
                'subtotal' => (float) $refund->refund_subtotal,
                'shipping' => (float) $refund->refund_shipping_amount,
                'total' => (float) $refund->refund_amount,
            ],
            'method' => [
                'paymentMethod' => $refund->transaction?->payment_method,
                'transactionCode' => $refund->transaction?->transaction_code,
            ],
            'order' => [
                'participantId' => $participant->id,
                'poolTitle' => $pool?->title ?? $product?->name ?? 'Pesanan',
                'productTitle' => $product?->name ?? 'Pesanan',
                'supplierName' => $product?->supplier?->business_name ?? 'Supplier',
                'quantity' => (int) $participant->quantity,
                'unit' => $product?->unit ?? 'unit',
                'subtotalLabel' => $this->formatRupiah($refund->refund_subtotal),
                'imageUrl' => $image?->image_path ? Storage::url($image->image_path) : null,
                'detailUrl' => route('customer.orders.show', $participant),
            ],
            'timeline' => $this->buildTimeline($refund, $state),
            'state' => $state,
        ];
    }

    private function resolveState(RefundStatus $status): string
    {
        return match ($status) {
            RefundStatus::Completed => 'completed',
            RefundStatus::Failed => 'failed',
            RefundStatus::Pending, RefundStatus::Processing => 'processing',
        };
    }

    /**
     * @return list<array{key: string, label: string, at: string|null, status: string}>
     */
    private function buildTimeline(Refund $refund, string $state): array
    {
        $stages = [
            ['key' => 'requested', 'label' => 'Refund Dibuat', 'at' => $refund->requested_at],
            ['key' => 'processed', 'label' => 'Dana Diproses', 'at' => $refund->processed_at],
            ['key' => 'completed', 'label' => 'Refund Selesai', 'at' => $refund->completed_at],
        ];

        $statuses = match ($state) {
            'completed' => ['done', 'done', 'done'],
            'failed' => ['done', 'done', 'upcoming'],
            default => ['done', 'current', 'upcoming'],
        };

        return array_map(fn (array $stage, string $status): array => [
            'key' => $stage['key'],
            'label' => $stage['label'],
            'at' => $stage['at']?->toIso8601String(),
            'status' => $status,
        ], $stages, $statuses);
    }

    private function formatRupiah(string $amount): string
    {
        return 'Rp '.number_format((float) $amount, 0, ',', '.');
    }
}
