<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Enums\ParticipantStatus;
use App\Enums\PaymentStatus;
use App\Enums\PoolStatus;
use App\Models\CustomerAddress;
use App\Models\Pool;
use App\Models\PoolParticipant;
use App\Models\PoolParticipantTransaction;
use App\Models\Product;
use App\Models\ShippingCourier;
use Brick\Math\BigDecimal;
use Brick\Math\RoundingMode;
use Illuminate\Database\Seeder;

/**
 * Skenario pool QA untuk 3 produk dengan sebaran status:
 * MOQ_REACHED (3), LOCKED (1), EXPIRED (2), CANCELED (1).
 *
 * Relayasi pelengkap yang ikut dibuat:
 * - customer_address_id dan preferred_courier_id pada participant
 * - pool_couriers (pivot pool <-> kurir)
 * - transaksi pembayaran PAID untuk satu customer pada pool PAID
 *
 * Semua ID deterministik agar seeder bisa diulang tanpa duplikat.
 */
final class SupplierPoolStatusScenarioSeeder extends Seeder
{
    private const PRODUCTS = [
        'BERAS' => '01a25e0c-b7a7-72dd-a70f-26967f074d3e',
        'GULA' => '01a25e0c-b10e-78b8-83c6-92a8f5bdd3e0',
        'TEPUNG' => '01a25e0c-aa3c-7d02-a85d-74f7d57e1b2c',
    ];

    /** Customer yang sudah ada (user rangga_baru & user01). */
    private const CUSTOMERS = [
        'PRIMARY' => [
            'customer_id' => '01a2516c-a0e4-7d58-937d-f571136e0f2d',
            'address_id' => '01a2738d-d246-7276-815b-f9e3bb7ff2cb',
        ],
        'SECONDARY' => [
            'customer_id' => '01a259e0-3ecd-74d0-8125-faa9af87bf2e',
            'address_id' => '01a2738d-f8ca-792f-9152-80824800a0c5',
        ],
    ];

    private const COURIERS = [
        '01a278a6-29b8-7d58-84e9-80125532f1f6',
        '01a26fc7-2a59-7333-90f5-b02caa708284',
    ];

    /** @var array<int, array<string, mixed>> */
    private const POOLS = [
        [
            'id' => '01a26fee-0001-7001-8001-000000000001',
            'product' => 'BERAS',
            'suffix' => 'MOQ',
            'status' => PoolStatus::MoqReached,
            'min' => 5,
            'target' => 10,
            'start_days_ago' => 2,
            'deadline_days_ahead' => 2,
            'participant_status' => ParticipantStatus::Paid,
            'has_paid_transaction' => true,
            'transaction_code' => 'TRX-SCN-BERAS-MQ-01',
        ],
        [
            'id' => '01a26fee-0002-7002-8002-000000000002',
            'product' => 'BERAS',
            'suffix' => 'LOCKED',
            'status' => PoolStatus::Locked,
            'min' => 5,
            'target' => 10,
            'start_days_ago' => 3,
            'deadline_days_ahead' => 1,
            'participant_status' => ParticipantStatus::Paid,
            'has_paid_transaction' => true,
            'transaction_code' => 'TRX-SCN-BERAS-LOCK-01',
        ],
        [
            'id' => '01a26fee-0003-7003-8003-000000000003',
            'product' => 'BERAS',
            'suffix' => 'EXPIRED',
            'status' => PoolStatus::Expired,
            'min' => 15,
            'target' => 20,
            'start_days_ago' => 10,
            'deadline_days_ahead' => -2,
            'participant_status' => ParticipantStatus::PendingPayment,
        ],
        [
            'id' => '01a26fee-0004-7004-8004-000000000004',
            'product' => 'GULA',
            'suffix' => 'MOQ',
            'status' => PoolStatus::MoqReached,
            'min' => 5,
            'target' => 10,
            'start_days_ago' => 2,
            'deadline_days_ahead' => 2,
            'participant_status' => ParticipantStatus::Paid,
            'has_paid_transaction' => true,
            'transaction_code' => 'TRX-SCN-GULA-MQ-01',
        ],
        [
            'id' => '01a26fee-0005-7005-8005-000000000005',
            'product' => 'GULA',
            'suffix' => 'EXPIRED',
            'status' => PoolStatus::Expired,
            'min' => 15,
            'target' => 20,
            'start_days_ago' => 10,
            'deadline_days_ahead' => -2,
            'participant_status' => ParticipantStatus::PendingPayment,
        ],
        [
            'id' => '01a26fee-0006-7006-8006-000000000006',
            'product' => 'GULA',
            'suffix' => 'CANCELED',
            'status' => PoolStatus::Canceled,
            'min' => 15,
            'target' => 20,
            'start_days_ago' => 5,
            'deadline_days_ahead' => 1,
            'participant_status' => ParticipantStatus::Cancelled,
        ],
        [
            'id' => '01a26fee-0007-7007-8007-000000000007',
            'product' => 'TEPUNG',
            'suffix' => 'MOQ',
            'status' => PoolStatus::MoqReached,
            'min' => 5,
            'target' => 10,
            'start_days_ago' => 2,
            'deadline_days_ahead' => 2,
            'participant_status' => ParticipantStatus::Paid,
            'has_paid_transaction' => true,
            'transaction_code' => 'TRX-SCN-TEPUNG-MQ-01',
        ],
    ];

    public function run(): void
    {
        $products = Product::query()
            ->whereIn('id', array_values(self::PRODUCTS))
            ->get()
            ->keyBy('id');
        $addresses = CustomerAddress::query()
            ->whereIn('id', array_column(self::CUSTOMERS, 'address_id'))
            ->get()
            ->keyBy('id');
        $couriers = ShippingCourier::query()
            ->whereIn('id', self::COURIERS)
            ->get()
            ->keyBy('id');

        foreach (self::POOLS as $index => $definition) {
            $product = $products->get(self::PRODUCTS[$definition['product']]);
            $primaryAddress = $addresses->get(self::CUSTOMERS['PRIMARY']['address_id']);
            $secondaryAddress = $addresses->get(self::CUSTOMERS['SECONDARY']['address_id']);

            if ($product === null || $primaryAddress === null || $secondaryAddress === null) {
                $this->command?->warn("Data pendukung pool #{$index} tidak lengkap; dilewati.");

                continue;
            }

            $poolPrice = BigDecimal::of((string) $product->retail_price)
                ->multipliedBy('0.8')
                ->toScale(2, RoundingMode::HalfUp)
                ->toString();

            $pool = Pool::query()->updateOrCreate(
                ['id' => $definition['id']],
                [
                    'product_id' => $product->id,
                    'title' => sprintf(
                        '[QA] %s • %s',
                        $product->name,
                        $definition['suffix'],
                    ),
                    'description' => sprintf(
                        'Pool QA untuk simulasi status %s.',
                        $definition['status']->value,
                    ),
                    'retail_price_snapshot' => $product->retail_price,
                    'pool_price' => $poolPrice,
                    'min_quantity' => $definition['min'],
                    'target_quantity' => $definition['target'],
                    'current_quantity' => 10,
                    'supplier_shipping_share_percent' => 50,
                    'start_at' => now()->subDays($definition['start_days_ago']),
                    'deadline' => now()->addDays($definition['deadline_days_ahead']),
                    'status' => $definition['status'],
                    'locked_at' => $definition['status'] === PoolStatus::Locked
                        ? now()->subDay()
                        : null,
                ],
            );

            $primary = $this->seedParticipant(
                $pool,
                $definition,
                'PRIMARY',
                $primaryAddress,
                $couriers->get(self::COURIERS[0]),
                $index + 1,
            );

            $this->seedParticipant(
                $pool,
                $definition,
                'SECONDARY',
                $secondaryAddress,
                $couriers->get(self::COURIERS[1]),
                $index + 1,
            );

            if (($definition['has_paid_transaction'] ?? false) === true) {
                $this->seedPaidTransaction($primary, (string) $definition['transaction_code']);
            }
        }

        // Relayasi pelengkap (pool_couriers) dipisah ke seeder khusus.
        $this->call(SupplierPoolCourierScenarioSeeder::class);
    }

    /**
     * @param  array<string, mixed>  $definition
     */
    private function seedParticipant(
        Pool $pool,
        array $definition,
        string $role,
        CustomerAddress $address,
        ?ShippingCourier $courier,
        int $sequence,
    ): PoolParticipant {
        $quantity = 5;
        $unitPrice = BigDecimal::of((string) $pool->pool_price);
        $subtotal = $unitPrice->multipliedBy($quantity)->toScale(2, RoundingMode::HalfUp);
        $shipping = BigDecimal::of('20000.00');
        $supplierShipping = BigDecimal::of('10000.00');
        $customerShipping = BigDecimal::of('10000.00');
        $total = $subtotal->plus($shipping)->toScale(2, RoundingMode::HalfUp);
        $status = $definition['participant_status'];

        return PoolParticipant::query()->updateOrCreate(
            [
                'id' => sprintf(
                    '01a26fef-%04d-71%02d-81%02d-%012d',
                    $sequence,
                    $sequence,
                    $sequence,
                    $role === 'PRIMARY' ? 1 : 2,
                ),
            ],
            [
                'pool_id' => $pool->id,
                'customer_id' => self::CUSTOMERS[$role]['customer_id'],
                'customer_address_id' => $address->id,
                'preferred_courier_id' => $courier?->id,
                'quantity' => $quantity,
                'unit_price_snapshot' => $unitPrice->toString(),
                'subtotal' => $subtotal->toString(),
                'shipping_cost_snapshot' => $shipping->toString(),
                'supplier_shipping_amount' => $supplierShipping->toString(),
                'customer_shipping_amount' => $customerShipping->toString(),
                'total_amount' => $total->toString(),
                'status' => $status,
                'reservation_expires_at' => $status === ParticipantStatus::Paid
                    ? now()->addDays(2)
                    : now()->subDay(),
                'cancelled_at' => $status === ParticipantStatus::Cancelled
                    ? now()
                    : null,
                'cancellation_reason' => $status === ParticipantStatus::Cancelled
                    ? 'Pool dibatalkan untuk skenario QA.'
                    : null,
                'joined_at' => now()->subDays(3),
            ],
        );
    }

    /** Transaksi pembayaran PAID untuk customer utama pada pool yang sudah PAID. */
    private function seedPaidTransaction(PoolParticipant $participant, string $code): void
    {
        PoolParticipantTransaction::query()->updateOrCreate(
            ['transaction_code' => $code],
            [
                'pool_participant_id' => $participant->id,
                'attempt_number' => 1,
                'amount' => $participant->total_amount,
                'payment_method' => 'QRIS',
                'payment_status' => PaymentStatus::Paid,
                'payment_reference' => 'SIM-SCN-'.strtoupper(substr($code, -6)),
                'paid_at' => now()->subDays(2),
            ],
        );
    }
}
