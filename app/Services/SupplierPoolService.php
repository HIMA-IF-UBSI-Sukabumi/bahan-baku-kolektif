<?php

declare(strict_types=1);

namespace App\Services;

use App\Enums\ParticipantStatus;
use App\Enums\PoolStatus;
use App\Enums\VerificationStatus;
use App\Models\Pool;
use App\Models\Product;
use App\Models\Supplier;
use Brick\Math\BigDecimal;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;
use InvalidArgumentException;

class SupplierPoolService
{
    /**
     * Save an incomplete pool without publishing it to customers.
     *
     * @param  array<string, mixed>  $data
     */
    public function createDraft(Supplier $supplier, array $data): Pool
    {
        return DB::transaction(function () use ($supplier, $data): Pool {
            $product = $this->lockedProduct($supplier, (string) $data['product_id']);
            $startAt = isset($data['start_at'])
                ? CarbonImmutable::parse((string) $data['start_at'])
                : CarbonImmutable::now()->startOfDay();

            return $product->pools()->create([
                'title' => $data['title'],
                'description' => $data['description'] ?? null,
                'retail_price_snapshot' => $product->retail_price,
                'pool_price' => (string) ($data['pool_price'] ?? '0'),
                'min_quantity' => (int) ($data['min_quantity'] ?? 1),
                'target_quantity' => (int) ($data['target_quantity'] ?? 1),
                'current_quantity' => 0,
                'supplier_shipping_share_percent' => (int) ($data['supplier_shipping_share_percent'] ?? 0),
                'start_at' => $startAt,
                'deadline' => isset($data['deadline'])
                    ? CarbonImmutable::parse((string) $data['deadline'])
                    : $startAt->addDays(30),
                'status' => PoolStatus::Draft,
            ]);
        });
    }

    /** @param array<string, mixed> $data */
    public function create(Supplier $supplier, array $data): Pool
    {
        return DB::transaction(function () use ($supplier, $data): Pool {
            $product = $this->lockedProduct($supplier, (string) $data['product_id']);
            $this->assertVerified($product->supplier);
            $values = $this->validatedPublishValues($product, $data);

            return $product->pools()->create([
                ...$values,
                'title' => $data['title'],
                'description' => $data['description'] ?? null,
                'retail_price_snapshot' => $product->retail_price,
                'current_quantity' => 0,
                'status' => PoolStatus::Open,
            ]);
        });
    }

    /**
     * @param  array<string, mixed>  $data
     * @param  'draft'|'publish'  $intent
     */
    public function update(Pool $pool, array $data, string $intent): Pool
    {
        return DB::transaction(function () use ($pool, $data, $intent): Pool {
            /** @var Pool $lockedPool */
            $lockedPool = Pool::query()->whereKey($pool->id)->lockForUpdate()->firstOrFail();

            /** @var Product $product */
            $product = Product::query()->whereKey($lockedPool->product_id)->firstOrFail();

            $hasParticipants = $lockedPool->participants()
                ->where('status', '!=', ParticipantStatus::Cancelled)
                ->exists();

            if ($hasParticipants) {
                foreach (['pool_price', 'min_quantity', 'target_quantity', 'supplier_shipping_share_percent', 'start_at', 'deadline', 'product_id'] as $field) {
                    if (array_key_exists($field, $data)) {
                        throw new InvalidArgumentException('Harga dan kuantitas tidak dapat diubah setelah ada peserta.');
                    }
                }

                $lockedPool->update([
                    'title' => $data['title'],
                    'description' => $data['description'] ?? null,
                ]);

                return $lockedPool->fresh();
            }

            if ($intent === 'publish') {
                $this->assertVerified($product->supplier);
                $values = $this->validatedPublishValues($product, $data);

                $lockedPool->update([
                    ...$values,
                    'title' => $data['title'],
                    'description' => $data['description'] ?? null,
                    'retail_price_snapshot' => $product->retail_price,
                    'status' => PoolStatus::Open,
                ]);

                return $lockedPool->fresh();
            }

            $lockedPool->update(array_filter([
                'title' => $data['title'] ?? null,
                'description' => $data['description'] ?? null,
                'pool_price' => isset($data['pool_price']) ? (string) $data['pool_price'] : null,
                'min_quantity' => isset($data['min_quantity']) ? (int) $data['min_quantity'] : null,
                'target_quantity' => isset($data['target_quantity']) ? (int) $data['target_quantity'] : null,
                'supplier_shipping_share_percent' => isset($data['supplier_shipping_share_percent'])
                    ? (int) $data['supplier_shipping_share_percent']
                    : null,
                'start_at' => isset($data['start_at']) ? CarbonImmutable::parse((string) $data['start_at']) : null,
                'deadline' => isset($data['deadline']) ? CarbonImmutable::parse((string) $data['deadline']) : null,
            ], static fn ($value) => $value !== null));

            return $lockedPool->fresh();
        });
    }

    public function extendDeadline(Pool $pool, CarbonImmutable $newDeadline): Pool
    {
        return DB::transaction(function () use ($pool, $newDeadline): Pool {
            /** @var Pool $lockedPool */
            $lockedPool = Pool::query()->whereKey($pool->id)->lockForUpdate()->firstOrFail();

            if ($lockedPool->status !== PoolStatus::Open) {
                throw new InvalidArgumentException('Hanya pool yang belum mencapai MOQ dapat diperpanjang.');
            }

            $now = CarbonImmutable::now();
            $extensionWindowEndsAt = CarbonImmutable::instance($lockedPool->deadline)->addHours(24);

            if ($now->lessThan($lockedPool->deadline) || $now->greaterThan($extensionWindowEndsAt)) {
                throw new InvalidArgumentException('Perpanjangan hanya tersedia dalam 24 jam setelah deadline terlewati.');
            }

            $paidQuantity = (int) $lockedPool->participants()
                ->where('status', ParticipantStatus::Paid)
                ->sum('quantity');

            if ($paidQuantity >= $lockedPool->min_quantity) {
                throw new InvalidArgumentException('Pool sudah memenuhi MOQ dan tidak dapat diperpanjang.');
            }

            $maxDeadline = CarbonImmutable::instance($lockedPool->start_at)->addDays(30);

            if ($newDeadline->lessThanOrEqualTo($now) || $newDeadline->greaterThan($maxDeadline)) {
                throw new InvalidArgumentException('Deadline baru harus di masa depan dan tidak melewati batas 30 hari.');
            }

            $lockedPool->update(['deadline' => $newDeadline]);

            return $lockedPool->fresh();
        });
    }

    private function lockedProduct(Supplier $supplier, string $productId): Product
    {
        /** @var Product $product */
        $product = Supplier::query()
            ->whereKey($supplier->id)
            ->lockForUpdate()
            ->firstOrFail()
            ->products()
            ->whereKey($productId)
            ->where('is_active', true)
            ->lockForUpdate()
            ->firstOrFail();

        return $product;
    }

    private function assertVerified(Supplier $supplier): void
    {
        if ($supplier->verification_status !== VerificationStatus::Verified) {
            throw new InvalidArgumentException('Supplier harus terverifikasi untuk membuka pool.');
        }
    }

    /**
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    private function validatedPublishValues(Product $product, array $data): array
    {
        $minQuantity = (int) ($data['min_quantity'] ?? 0);
        $targetQuantity = (int) ($data['target_quantity'] ?? 0);
        $poolPrice = (string) ($data['pool_price'] ?? '0');
        $startAt = isset($data['start_at'])
            ? CarbonImmutable::parse((string) $data['start_at'])
            : CarbonImmutable::now();
        $deadline = isset($data['deadline'])
            ? CarbonImmutable::parse((string) $data['deadline'])
            : CarbonImmutable::now();

        if ($minQuantity < 1 || $targetQuantity < $minQuantity) {
            throw new InvalidArgumentException('Target kuantitas harus minimal sama dengan MOQ.');
        }

        if ($targetQuantity > $product->stock_quantity) {
            throw new InvalidArgumentException('Target kuantitas melebihi stok produk yang tersedia.');
        }

        if (BigDecimal::of($poolPrice)->isLessThanOrEqualTo(BigDecimal::zero())) {
            throw new InvalidArgumentException('Harga pool harus lebih besar dari nol.');
        }

        if (BigDecimal::of($poolPrice)->isGreaterThan((string) $product->retail_price)) {
            throw new InvalidArgumentException('Harga pool tidak boleh melebihi harga retail produk.');
        }

        if ($deadline->lessThanOrEqualTo($startAt) || $deadline->greaterThan($startAt->addDays(30))) {
            throw new InvalidArgumentException('Deadline harus setelah waktu mulai dan maksimal 30 hari setelahnya.');
        }

        return [
            'pool_price' => $poolPrice,
            'min_quantity' => $minQuantity,
            'target_quantity' => $targetQuantity,
            'supplier_shipping_share_percent' => (int) ($data['supplier_shipping_share_percent'] ?? 0),
            'start_at' => $startAt,
            'deadline' => $deadline,
        ];
    }
}
