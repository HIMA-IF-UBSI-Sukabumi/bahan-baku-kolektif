<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Enums\DeliveryStatus;
use App\Enums\ParticipantStatus;
use App\Enums\PaymentStatus;
use App\Enums\RefundStatus;
use App\Enums\VerificationStatus;
use App\Models\Customer;
use App\Models\CustomerAddress;
use App\Models\Delivery;
use App\Models\DeliveryTrackingHistory;
use App\Models\Pool;
use App\Models\PoolParticipant;
use App\Models\PoolParticipantTransaction;
use App\Models\Refund;
use App\Models\ShippingCourier;
use App\Models\SupplierPayout;
use App\Models\SupplierPayoutAccount;
use Brick\Math\BigDecimal;
use Brick\Math\RoundingMode;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;

/**
 * Data transaksi QA untuk pool "[Edited] Pool Tepung Terigu Protein Tinggi 25kg".
 *
 * Menyiapkan seluruh customer (kecuali admin123) dengan variasi status
 * pembayaran, status pengiriman, refund, dan rekening payout yang terverifikasi
 * agar tim QA bisa menguji alur supplier sampai pencairan dana simulasi.
 */
final class EditedPoolTransactionSeeder extends Seeder
{
    private const POOL_TITLE = '[Edited] Pool Tepung Terigu Protein Tinggi 25kg';

    private const SHIPPING_COST = '60000.00';

    public function run(): void
    {
        $pool = Pool::query()
            ->with('product.supplier')
            ->where('title', self::POOL_TITLE)
            ->first();

        if ($pool === null) {
            $this->command?->warn('Pool "'.self::POOL_TITLE.'" tidak ditemukan; seeder dilewati.');

            return;
        }

        $seeded = PoolParticipantTransaction::query()
            ->whereHas('participant', static function ($query) use ($pool): void {
                $query->where('pool_id', $pool->id);
            })
            ->where('transaction_code', 'like', 'TRX-SEA-%')
            ->exists();

        if ($seeded && getenv('QA_POOL_SEED_RESET') !== '1') {
            $this->command?->info('Data QA pool sudah ada; seeder dilewati. Set QA_POOL_SEED_RESET=1 untuk mengulang.');

            return;
        }

        // Sengaja tanpa satu transaksi besar: Supabase pooler memutus koneksi
        // pada transaksi yang berjalan terlalu lama.
        $this->resetPoolData($pool);

        $supplier = $pool->product->supplier;
        $this->seedPayoutAccounts($supplier->id);

        $customers = Customer::query()
            ->where(static function ($query): void {
                $query->whereHas('user', static function ($userQuery): void {
                    $userQuery->where('username', '!=', 'admin123');
                })->orWhereDoesntHave('user');
            })
            ->orderBy('id')
            ->get();

        $couriers = ShippingCourier::query()
            ->where('is_active', true)
            ->whereIn('courier_name', ['JNE Cargo', 'SiCepat Gokil', 'MurimDelivery'])
            ->get()
            ->keyBy('courier_name');

        /** @var ShippingCourier|null $jne */
        $jne = $couriers->get('JNE Cargo');
        /** @var ShippingCourier|null $siCepat */
        $siCepat = $couriers->get('SiCepat Gokil');
        /** @var ShippingCourier|null $murim */
        $murim = $couriers->get('MurimDelivery');

        if ($jne === null || $siCepat === null || $murim === null) {
            throw new \RuntimeException('Kurir platform QA belum tersedia. Jalankan ShippingCourierSeeder terlebih dahulu.');
        }

        $scenarios = [
            [
                'participantStatus' => ParticipantStatus::Completed,
                'deliveryStatus' => DeliveryStatus::Delivered,
                'paymentAttempts' => [PaymentStatus::Failed, PaymentStatus::Paid],
                'courier' => $jne,
                'quantity' => 20,
                'trackingNumber' => 'JNE-SEA-0001',
                'history' => [
                    [DeliveryStatus::ReadyToShip, 'Dibuat', 'Pesanan siap dikemas.', 'Gudang Jakarta Barat'],
                    [DeliveryStatus::Shipped, 'Dikirim', 'Diserahkan ke kurir.', 'Gudang Jakarta Barat'],
                    [DeliveryStatus::InTransit, 'Dalam Perjalanan', 'Paket tiba di hub.', 'Hub Bandung'],
                    [DeliveryStatus::Delivered, 'Diterima', 'Paket diterima customer.', 'Bandung'],
                ],
            ],
            [
                'participantStatus' => ParticipantStatus::Refunded,
                'deliveryStatus' => DeliveryStatus::Failed,
                'paymentAttempts' => [PaymentStatus::Expired, PaymentStatus::Paid],
                'courier' => $siCepat,
                'quantity' => 15,
                'trackingNumber' => 'SCG-SEA-0002',
                'history' => [
                    [DeliveryStatus::Shipped, 'Dikirim', 'Diserahkan ke kurir.', 'Gudang Jakarta Barat'],
                    [DeliveryStatus::Failed, 'Gagal', 'Penerima tidak berada di lokasi.', 'Tangerang'],
                ],
            ],
            [
                'participantStatus' => ParticipantStatus::Fulfilling,
                'deliveryStatus' => DeliveryStatus::InTransit,
                'paymentAttempts' => [PaymentStatus::Paid],
                'courier' => $murim,
                'quantity' => 10,
                'trackingNumber' => 'MUR-SEA-0003',
                'history' => [
                    [DeliveryStatus::ReadyToShip, 'Dibuat', 'Pesanan siap dikemas.', 'Gudang Jakarta Barat'],
                    [DeliveryStatus::Shipped, 'Dikirim', 'Diserahkan ke kurir internal.', 'Gudang Jakarta Barat'],
                    [DeliveryStatus::InTransit, 'Dalam Perjalanan', 'Paket sedang menuju alamat.', 'Hub Bekasi'],
                ],
            ],
            [
                'participantStatus' => ParticipantStatus::PendingPayment,
                'deliveryStatus' => null,
                'paymentAttempts' => [PaymentStatus::Pending],
                'courier' => null,
                'quantity' => 5,
                'trackingNumber' => null,
                'history' => [],
            ],
        ];

        $index = 0;
        foreach ($customers as $customer) {
            $scenario = $scenarios[$index] ?? $scenarios[array_key_last($scenarios)];
            $index++;

            $address = $this->addressFor($customer);
            $participant = $this->participantFor($pool, $customer, $address, $scenario);
            $this->transactionsFor($participant, $scenario);

            $hasDelivery = $scenario['deliveryStatus'] instanceof DeliveryStatus;

            if ($hasDelivery) {
                $delivery = $this->deliveryFor($participant, $scenario);
                $this->trackingHistoryFor($delivery, $scenario);

                if ($scenario['participantStatus'] === ParticipantStatus::Refunded) {
                    $transaction = $participant->transactions()
                        ->where('payment_status', PaymentStatus::Paid)
                        ->firstOrFail();

                    Refund::query()->create([
                        'pool_participant_id' => $participant->id,
                        'transaction_id' => $transaction->id,
                        'failed_delivery_id' => $delivery->id,
                        'refund_code' => 'RFD-SEA-'.strtoupper($participant->id),
                        'refund_subtotal' => $participant->subtotal,
                        'refund_shipping_amount' => $participant->customer_shipping_amount,
                        'refund_amount' => BigDecimal::of((string) $participant->subtotal)
                            ->plus((string) $participant->customer_shipping_amount)
                            ->toScale(2, RoundingMode::HalfUp)->toString(),
                        'refund_reason' => 'Pengiriman gagal: penerima tidak berada di lokasi.',
                        'refund_status' => RefundStatus::Pending,
                        'requested_at' => now()->subHours(5),
                        'refund_reference' => 'REFUND-SIM-'.strtoupper($participant->id),
                    ]);
                }
            }
        }

        $paidQuantity = (int) PoolParticipant::query()
            ->where('pool_id', $pool->id)
            ->where('status', ParticipantStatus::Completed)
            ->sum('quantity');

        $pool->update([
            'status' => 'COMPLETED',
            'current_quantity' => $paidQuantity,
            'completed_at' => now()->subDay(),
        ]);
    }

    private function resetPoolData(Pool $pool): void
    {
        $participantIds = PoolParticipant::query()
            ->where('pool_id', $pool->id)
            ->pluck('id');

        $deliveryIds = Delivery::query()
            ->whereIn('pool_participant_id', $participantIds)
            ->pluck('id');

        DeliveryTrackingHistory::query()->whereIn('delivery_id', $deliveryIds)->delete();
        Refund::query()->whereIn('pool_participant_id', $participantIds)->delete();
        Delivery::query()->whereIn('id', $deliveryIds)->delete();
        PoolParticipantTransaction::query()->whereIn('pool_participant_id', $participantIds)->delete();
        PoolParticipant::query()->where('pool_id', $pool->id)->delete();
        SupplierPayout::query()->where('pool_id', $pool->id)->delete();
    }

    private function seedPayoutAccounts(string $supplierId): void
    {
        $accounts = [
            ['BANK', 'BCA', '1234567890', 'CV Sumber Pangan Jaya', true],
            ['E_WALLET', 'GoPay', '081234567891', 'CV Sumber Pangan Jaya', false],
            ['QRIS', 'QRIS Merchant', 'QRIS-SUMBER-PANGAN', 'CV Sumber Pangan Jaya', false],
        ];

        foreach ($accounts as [$method, $provider, $identifier, $holder, $isDefault]) {
            SupplierPayoutAccount::query()->updateOrCreate(
                [
                    'supplier_id' => $supplierId,
                    'account_identifier' => $identifier,
                ],
                [
                    'payment_type' => $method,
                    'provider_name' => $provider,
                    'account_holder_name' => $holder,
                    'is_default' => $isDefault,
                    'verification_status' => VerificationStatus::Verified,
                ],
            );
        }
    }

    private function addressFor(Customer $customer): CustomerAddress
    {
        return CustomerAddress::query()->updateOrCreate(
            [
                'customer_id' => $customer->id,
                'label' => 'Alamat QA',
            ],
            [
                'contact_name' => $customer->full_name,
                'phone' => $customer->phone ?? '081200000000',
                'province' => 'Jawa Barat',
                'city' => 'Bandung',
                'district' => 'Coblong',
                'postal_code' => '40132',
                'full_address' => 'Jl. QA Procurement No. '.substr($customer->id, -4).', Bandung',
                'is_default' => true,
            ],
        );
    }

    /**
     * @param  array<string, mixed>  $scenario
     */
    private function participantFor(
        Pool $pool,
        Customer $customer,
        CustomerAddress $address,
        array $scenario,
    ): PoolParticipant {
        $quantity = (int) $scenario['quantity'];
        $subtotal = BigDecimal::of((string) $pool->pool_price)
            ->multipliedBy($quantity)
            ->toScale(2, RoundingMode::HalfUp);
        $supplierShipping = BigDecimal::of(self::SHIPPING_COST)
            ->multipliedBy((string) $pool->supplier_shipping_share_percent)
            ->dividedBy(100, 2, RoundingMode::HalfUp);
        $customerShipping = BigDecimal::of(self::SHIPPING_COST)
            ->minus($supplierShipping)
            ->toScale(2, RoundingMode::HalfUp);
        $total = $subtotal->plus($customerShipping)->toScale(2, RoundingMode::HalfUp);

        /** @var ShippingCourier|null $courier */
        $courier = $scenario['courier'];

        return PoolParticipant::query()->create([
            'pool_id' => $pool->id,
            'customer_id' => $customer->id,
            'customer_address_id' => $address->id,
            'preferred_courier_id' => $courier?->id,
            'quantity' => $quantity,
            'unit_price_snapshot' => (string) $pool->pool_price,
            'subtotal' => $subtotal->toString(),
            'shipping_cost_snapshot' => self::SHIPPING_COST,
            'supplier_shipping_amount' => $supplierShipping->toString(),
            'customer_shipping_amount' => $customerShipping->toString(),
            'total_amount' => $total->toString(),
            'status' => $scenario['participantStatus'],
            'reservation_expires_at' => now()->addMinutes(30),
            'joined_at' => now()->subDays(5),
        ]);
    }

    /**
     * @param  array<string, mixed>  $scenario
     */
    private function transactionsFor(PoolParticipant $participant, array $scenario): void
    {
        /** @var list<PaymentStatus> $attempts */
        $attempts = $scenario['paymentAttempts'];

        foreach ($attempts as $index => $paymentStatus) {
            $attempt = $index + 1;
            $paidAt = $paymentStatus === PaymentStatus::Paid ? now()->subDays(4) : null;

            PoolParticipantTransaction::query()->create([
                'pool_participant_id' => $participant->id,
                'transaction_code' => 'TRX-SEA-'.strtoupper($participant->id).'-'.$attempt,
                'attempt_number' => $attempt,
                'amount' => $participant->total_amount,
                'payment_method' => 'QRIS',
                'payment_status' => $paymentStatus,
                'payment_reference' => 'SIM-'.strtoupper($participant->id).'-'.$attempt,
                'paid_at' => $paidAt,
                'failed_at' => $paymentStatus === PaymentStatus::Failed ? now()->subDays(5) : null,
                'expired_at' => $paymentStatus === PaymentStatus::Expired ? now()->subDays(5) : null,
            ]);
        }
    }

    /**
     * @param  array<string, mixed>  $scenario
     */
    private function deliveryFor(PoolParticipant $participant, array $scenario): Delivery
    {
        /** @var DeliveryStatus $deliveryStatus */
        $deliveryStatus = $scenario['deliveryStatus'];
        /** @var ShippingCourier $courier */
        $courier = $scenario['courier'];

        return Delivery::query()->create([
            'pool_participant_id' => $participant->id,
            'courier_id' => $courier->id,
            'previous_delivery_id' => null,
            'tracking_number' => $scenario['trackingNumber'],
            'attempt_number' => 1,
            'shipping_cost' => self::SHIPPING_COST,
            'delivery_status' => $deliveryStatus,
            'failed_at' => $deliveryStatus === DeliveryStatus::Failed ? now()->subHours(6) : null,
            'retry_decision_deadline' => $deliveryStatus === DeliveryStatus::Failed
                ? now()->addHours(18)
                : null,
            'shipped_at' => in_array($deliveryStatus, [
                DeliveryStatus::Shipped,
                DeliveryStatus::InTransit,
                DeliveryStatus::Delivered,
                DeliveryStatus::Failed,
            ], true) ? now()->subDays(3) : null,
            'delivered_at' => $deliveryStatus === DeliveryStatus::Delivered
                ? now()->subDay()
                : null,
            'estimated_arrival' => now()->addDay(),
        ]);
    }

    /**
     * @param  array<string, mixed>  $scenario
     */
    private function trackingHistoryFor(Delivery $delivery, array $scenario): void
    {
        /** @var list<array{DeliveryStatus, string, string, string}> $entries */
        $entries = $scenario['history'];

        foreach ($entries as $index => [$status, $label, $description, $location]) {
            $history = DeliveryTrackingHistory::query()->create([
                'delivery_id' => $delivery->id,
                'status' => $status,
                'status_label' => $label,
                'description' => $description,
                'location' => $location,
            ]);

            $history->created_at = Carbon::now()->subDays(4)->addHours($index * 6);
            $history->save();
        }
    }
}
