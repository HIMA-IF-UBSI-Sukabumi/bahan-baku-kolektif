<?php

declare(strict_types=1);

namespace App\Services;

use App\Enums\CourierType;
use App\Enums\ParticipantStatus;
use App\Enums\PoolStatus;
use App\Enums\VerificationStatus;
use App\Models\Notification;
use App\Models\Pool;
use App\Models\Product;
use App\Models\ShippingCourier;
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
            // start_at is only set when the supplier presses "Buka Pool".
            $fallbackStart = CarbonImmutable::now()->startOfDay();

            $pool = $product->pools()->create([
                'title' => $data['title'],
                'description' => $data['description'] ?? null,
                'retail_price_snapshot' => $product->retail_price,
                'pool_price' => (string) ($data['pool_price'] ?? '0'),
                'min_quantity' => (int) ($data['min_quantity'] ?? 1),
                'target_quantity' => (int) ($data['target_quantity'] ?? 1),
                'current_quantity' => 0,
                'supplier_shipping_share_percent' => (int) ($data['supplier_shipping_share_percent'] ?? 0),
                'start_at' => null,
                'deadline' => $fallbackStart->addDays(30),
                'status' => PoolStatus::Draft,
            ]);
            $this->syncCouriers($pool, $data);

            return $pool;
        });
    }

    /** @param array<string, mixed> $data */
    public function create(Supplier $supplier, array $data): Pool
    {
        return DB::transaction(function () use ($supplier, $data): Pool {
            $product = $this->lockedProduct($supplier, (string) $data['product_id']);
            $this->assertVerified($product->supplier);
            $values = $this->validatedPublishValues($product, $data);

            $pool = $product->pools()->create([
                ...$values,
                'title' => $data['title'],
                'description' => $data['description'] ?? null,
                'retail_price_snapshot' => $product->retail_price,
                'current_quantity' => 0,
                'status' => PoolStatus::Open,
            ]);
            $this->syncCouriers($pool, $data);

            return $pool;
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
                foreach (['pool_price', 'min_quantity', 'target_quantity', 'supplier_shipping_share_percent', 'courier_ids', 'start_at', 'deadline', 'product_id'] as $field) {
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
                $this->syncCouriers($lockedPool, $data);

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
                'deadline' => isset($data['deadline']) ? CarbonImmutable::parse((string) $data['deadline']) : null,
            ], static fn ($value) => $value !== null));

            $this->syncCouriers($lockedPool, $data);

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

            if ($lockedPool->start_at === null) {
                throw new InvalidArgumentException('Pool belum memiliki waktu mulai.');
            }

            $maxDeadline = CarbonImmutable::instance($lockedPool->start_at)->addDays(30);

            if ($newDeadline->lessThanOrEqualTo($now) || $newDeadline->greaterThan($maxDeadline)) {
                throw new InvalidArgumentException('Deadline baru harus di masa depan dan tidak melewati batas 30 hari.');
            }

            $lockedPool->update(['deadline' => $newDeadline]);

            return $lockedPool->fresh();
        });
    }

    /** Notifikasi deadline pool + jendela konfirmasi perpanjangan 24 jam. */
    public function notifyDeadlineReached(): int
    {
        $now = CarbonImmutable::now();
        $windowStart = $now->subHours(24);
        $pools = Pool::query()
            ->with('product.supplier')
            ->where('status', PoolStatus::Open)
            ->where('deadline', '<', $now)
            ->where('deadline', '>=', $windowStart)
            ->get();
        $count = 0;

        foreach ($pools as $pool) {
            $paidQuantity = (int) $pool->participants()
                ->where('status', ParticipantStatus::Paid)
                ->sum('quantity');

            if ($paidQuantity >= $pool->min_quantity) {
                continue;
            }

            $supplierUserId = $pool->product->supplier->user_id;
            $alreadyNotified = Notification::query()
                ->where('user_id', $supplierUserId)
                ->where('pool_id', $pool->id)
                ->where('notification_type', 'POOL_DEADLINE_REACHED')
                ->exists();

            if ($alreadyNotified) {
                continue;
            }

            Notification::query()->create([
                'user_id' => $supplierUserId,
                'pool_id' => $pool->id,
                'title' => 'Deadline Pool Tercapai',
                'message' => 'Pool "'.$pool->title.'" telah melewati deadline dan belum mencapai MOQ.',
                'notification_type' => 'POOL_DEADLINE_REACHED',
            ]);
            Notification::query()->create([
                'user_id' => $supplierUserId,
                'pool_id' => $pool->id,
                'title' => 'Konfirmasi Perpanjangan Pool',
                'message' => 'Anda memiliki 24 jam untuk memperpanjang deadline atau membiarkan pool berakhir.',
                'notification_type' => 'POOL_EXTENSION_REQUIRED',
            ]);
            $count++;
        }

        return $count;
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

    /** @param array<string, mixed> $data */
    private function syncCouriers(Pool $pool, array $data): void
    {
        if (! array_key_exists('courier_ids', $data)) {
            return;
        }

        $rawCourierIds = $data['courier_ids'];

        if (! is_array($rawCourierIds)) {
            throw new InvalidArgumentException('Daftar kurir pool tidak valid.');
        }

        $courierIds = array_values(array_unique(array_map('strval', $rawCourierIds)));
        $pool->loadMissing('product');

        $eligibleIds = ShippingCourier::query()
            ->whereIn('id', $courierIds)
            ->where('is_active', true)
            ->where(static function ($query) use ($pool): void {
                $query->where(static function ($platformQuery): void {
                    $platformQuery->where('courier_type', CourierType::Platform->value)
                        ->whereNull('supplier_id');
                })->orWhere(static function ($supplierQuery) use ($pool): void {
                    $supplierQuery->where('courier_type', CourierType::Supplier->value)
                        ->where('supplier_id', $pool->product->supplier_id);
                });
            })
            ->lockForUpdate()
            ->pluck('id')
            ->map(static fn ($id): string => (string) $id)
            ->all();

        if (count($eligibleIds) !== count($courierIds)) {
            throw new InvalidArgumentException('Pilih kurir aktif dari platform atau milik supplier ini.');
        }

        $pool->couriers()->sync($eligibleIds);
    }

    /**
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    private function validatedPublishValues(Product $product, array $data): array
    {
        if (! isset($data['courier_ids']) || ! is_array($data['courier_ids']) || $data['courier_ids'] === []) {
            throw new InvalidArgumentException('Pilih minimal satu kurir untuk pool.');
        }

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
