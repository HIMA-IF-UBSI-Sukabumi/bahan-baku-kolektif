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
    /** @param array<string, mixed> $data */
    public function create(Supplier $supplier, array $data): Pool
    {
        return DB::transaction(function () use ($supplier, $data): Pool {
            $lockedSupplier = Supplier::query()
                ->whereKey($supplier->id)
                ->lockForUpdate()
                ->firstOrFail();

            if ($lockedSupplier->verification_status !== VerificationStatus::Verified) {
                throw new InvalidArgumentException('Supplier harus terverifikasi untuk membuat pool.');
            }

            /** @var Product $product */
            $product = $lockedSupplier->products()
                ->whereKey((string) $data['product_id'])
                ->where('is_active', true)
                ->lockForUpdate()
                ->firstOrFail();

            $minQuantity = (int) $data['min_quantity'];
            $targetQuantity = (int) $data['target_quantity'];
            $poolPrice = (string) $data['pool_price'];
            $startAt = CarbonImmutable::parse((string) $data['start_at']);
            $deadline = CarbonImmutable::parse((string) $data['deadline']);

            if ($minQuantity < 1 || $targetQuantity < $minQuantity) {
                throw new InvalidArgumentException('Target kuantitas harus minimal sama dengan MOQ.');
            }

            if ($targetQuantity > $product->stock_quantity) {
                throw new InvalidArgumentException('Target kuantitas melebihi stok produk yang tersedia.');
            }

            if (BigDecimal::of($poolPrice)->isGreaterThan((string) $product->retail_price)) {
                throw new InvalidArgumentException('Harga pool tidak boleh melebihi harga retail produk.');
            }

            if ($deadline->lessThanOrEqualTo($startAt) || $deadline->greaterThan($startAt->addDays(30))) {
                throw new InvalidArgumentException('Deadline harus setelah waktu mulai dan maksimal 30 hari setelahnya.');
            }

            return $product->pools()->create([
                'title' => $data['title'],
                'description' => $data['description'] ?? null,
                'retail_price_snapshot' => $product->retail_price,
                'pool_price' => $poolPrice,
                'min_quantity' => $minQuantity,
                'target_quantity' => $targetQuantity,
                'current_quantity' => 0,
                'supplier_shipping_share_percent' => (int) $data['supplier_shipping_share_percent'],
                'start_at' => $startAt,
                'deadline' => $deadline,
                'status' => PoolStatus::Open,
            ]);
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
}
