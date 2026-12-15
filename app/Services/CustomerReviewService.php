<?php

namespace App\Services;

use App\Enums\DeliveryStatus;
use App\Enums\ParticipantStatus;
use App\Models\Customer;
use App\Models\PoolParticipant;
use App\Models\ProductReview;
use Carbon\CarbonInterface;
use Illuminate\Support\Facades\Storage;

final class CustomerReviewService
{
    /**
     * @return array{
     *     product: array{title: string, supplierName: string, imageUrl: string|null, quantity: int, unit: string, quantityLabel: string},
     *     receivedAt: string|null,
     *     isEligible: bool,
     *     existingReview: array{rate: int, description: string|null, imageUrls: list<string>, createdAt: string}|null,
     *     maxImages: int,
     *     maxDescriptionLength: int
     * }
     */
    public function getPageData(PoolParticipant $participant, Customer $customer): array
    {
        $participant->loadMissing([
            'pool.product.supplier:id,business_name',
            'pool.product.images' => fn ($query) => $query
                ->orderByDesc('is_primary')
                ->orderBy('created_at'),
            'deliveries' => fn ($query) => $query->orderBy('attempt_number'),
        ]);

        $pool = $participant->pool;
        $product = $pool?->product;
        $primaryImage = $product?->images->first();
        $existingReview = $this->findExistingReview($participant, $customer);
        $quantity = (int) $participant->quantity;
        $unit = $product?->unit ?? 'unit';

        return [
            'product' => [
                'title' => $pool?->title ?? $product?->name ?? 'Pesanan',
                'supplierName' => $product?->supplier?->business_name ?? 'Supplier',
                'imageUrl' => $primaryImage?->image_path
                    ? Storage::url($primaryImage->image_path)
                    : null,
                'quantity' => $quantity,
                'unit' => $unit,
                'quantityLabel' => "{$quantity} {$unit}",
            ],
            'receivedAt' => $this->resolveReceivedAt($participant)?->toIso8601String(),
            'isEligible' => $participant->status === ParticipantStatus::Completed && $existingReview === null,
            'existingReview' => $existingReview,
            'maxImages' => 5,
            'maxDescriptionLength' => 1000,
        ];
    }

    /**
     * @return array{rate: int, description: string|null, imageUrls: list<string>, createdAt: string}|null
     */
    private function findExistingReview(PoolParticipant $participant, Customer $customer): ?array
    {
        $productId = $participant->pool?->product_id;

        if ($productId === null) {
            return null;
        }

        $review = ProductReview::query()
            ->where('product_id', $productId)
            ->where('customer_id', $customer->id)
            ->with('images')
            ->first();

        if (! $review instanceof ProductReview) {
            return null;
        }

        return [
            'rate' => (int) $review->rate,
            'description' => $review->description,
            'imageUrls' => $review->images
                ->map(fn ($image): string => Storage::url($image->image_path))
                ->values()
                ->all(),
            'createdAt' => $review->created_at?->toIso8601String() ?? now()->toIso8601String(),
        ];
    }

    private function resolveReceivedAt(PoolParticipant $participant): ?CarbonInterface
    {
        $delivered = $participant->deliveries
            ->filter(fn ($delivery): bool => $delivery->delivery_status === DeliveryStatus::Delivered)
            ->sortByDesc('delivered_at')
            ->first();

        if ($delivered?->delivered_at !== null) {
            return $delivered->delivered_at;
        }

        return $participant->updated_at;
    }
}
