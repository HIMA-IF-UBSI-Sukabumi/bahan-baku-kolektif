<?php

namespace App\Services;

use App\Enums\DeliveryStatus;
use App\Enums\ParticipantStatus;
use App\Models\Customer;
use App\Models\PoolParticipant;
use App\Models\ProductReview;
use App\Models\ReviewImage;
use Carbon\CarbonInterface;
use Illuminate\Database\QueryException;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use InvalidArgumentException;
use Throwable;

final class CustomerReviewService
{
    /**
     * @return array{
     *     participantId: string,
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
            'participantId' => $participant->id,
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

    /**
     * @param  array{rate: int, description: string|null, images?: list<UploadedFile>}  $data
     */
    public function store(PoolParticipant $participant, Customer $customer, array $data): string
    {
        abort_unless($participant->customer_id === $customer->id, 404);

        $productId = $participant->loadMissing('pool')->pool?->product_id;

        if ($productId === null) {
            throw new InvalidArgumentException('Produk untuk pesanan ini tidak ditemukan.');
        }

        try {
            return DB::transaction(function () use ($participant, $customer, $productId, $data): string {
                /** @var PoolParticipant $lockedParticipant */
                $lockedParticipant = PoolParticipant::query()
                    ->whereKey($participant->id)
                    ->lockForUpdate()
                    ->firstOrFail();

                abort_unless($lockedParticipant->customer_id === $customer->id, 404);

                if ($lockedParticipant->status !== ParticipantStatus::Completed) {
                    throw new InvalidArgumentException('Ulasan dapat ditulis setelah pesanan diterima.');
                }

                if ($this->reviewExists($productId, $customer->id)) {
                    return 'duplicate';
                }

                $review = ProductReview::query()->create([
                    'product_id' => $productId,
                    'customer_id' => $customer->id,
                    'rate' => (int) $data['rate'],
                    'description' => $data['description'] ?? null,
                ]);

                /** @var list<string> $storedPaths */
                $storedPaths = [];

                try {
                    foreach ($data['images'] ?? [] as $image) {
                        $path = $image->store('customers/reviews', 'public');

                        if ($path === false) {
                            throw new InvalidArgumentException('Foto gagal diunggah.');
                        }

                        $storedPaths[] = $path;

                        ReviewImage::query()->create([
                            'review_id' => $review->id,
                            'image_path' => $path,
                        ]);
                    }
                } catch (Throwable $exception) {
                    foreach ($storedPaths as $path) {
                        Storage::disk('public')->delete($path);
                    }

                    throw $exception;
                }

                return 'created';
            });
        } catch (QueryException $exception) {
            if ($this->reviewExists($productId, $customer->id)) {
                return 'duplicate';
            }

            throw $exception;
        }
    }

    private function reviewExists(string $productId, string $customerId): bool
    {
        return ProductReview::query()
            ->where('product_id', $productId)
            ->where('customer_id', $customerId)
            ->exists();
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
