<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Enums\DeliveryStatus;
use App\Enums\ParticipantStatus;
use App\Enums\PaymentStatus;
use App\Enums\PayoutMethod;
use App\Enums\PayoutStatus;
use App\Enums\PoolStatus;
use App\Enums\RefundStatus;
use App\Enums\UserRole;
use App\Enums\VerificationStatus;
use App\Models\CustomerAddress;
use App\Models\Delivery;
use App\Models\DeliveryTrackingHistory;
use App\Models\Notification;
use App\Models\Pool;
use App\Models\PoolParticipant;
use App\Models\PoolParticipantTransaction;
use App\Models\Product;
use App\Models\Refund;
use App\Models\Supplier;
use App\Models\SupplierPayout;
use App\Models\SupplierPayoutAccount;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

/**
 * Data skenario untuk juri: supplier "sumber-pangan-jaya", customer "user01",
 * admin "admin123", khusus produk Beras Premium 50kg.
 *
 * Jalankan: php artisan db:seed --class=JuryScenarioSeeder
 * Reset: QA_JURY_SCENARIO_RESET=1 php artisan db:seed --class=JuryScenarioSeeder
 */
final class JuryScenarioSeeder extends Seeder
{
    private const PRODUCT_ID = '01a25e0c-b7a7-72dd-a70f-26967f074d3e';

    private const PREFIX = '[TEST SCENARIO]';

    private const SUPPLIER_USERNAME = 'sumber-pangan-jaya';

    private const CUSTOMER_USERNAME = 'user01';

    private const ADMIN_USERNAME = 'admin123';

    /** @var array<string, string> */
    private const POOL_IDS = [
        'draft' => '01a29000-0000-7000-8000-000000000001',
        'open' => '01a29000-0000-7000-8000-000000000002',
        'moq' => '01a29000-0000-7000-8000-000000000003',
        'retry' => '01a29000-0000-7000-8000-000000000004',
        'ready' => '01a29000-0000-7000-8000-000000000005',
        'paid' => '01a29000-0000-7000-8000-000000000006',
    ];

    /** @var array<string, string> */
    private const COURIER_IDS = [
        'platform' => '01a26fc7-2a59-7333-90f5-b02caa708284',
        'supplier' => '01a278a6-29b8-7d58-84e9-80125532f1f6',
    ];

    /**
     * Semua customer dari daftar juri, kecuali admin123.
     *
     * @var array<int, array{id: string, user_id: string, full_name: string, phone: string|null}>
     */
    private const CUSTOMERS = [
        [
            'id' => '01a25162-5ae6-7fe7-bbbc-577db84ea54b',
            'user_id' => '01a25162-5870-7fa5-8cb5-c1013ed8f76b',
            'full_name' => 'Rangga Dedi Darmawan',
            'phone' => '0857-9854-9635',
        ],
        [
            'id' => '01a2516c-a0e4-7d58-937d-f571136e0f2d',
            'user_id' => '01a2516c-9e6a-76e1-bc85-a4d2d91cb381',
            'full_name' => 'Rangga Dedi Darmawan',
            'phone' => '0857-9854-9636',
        ],
        [
            'id' => '01a259e0-3ecd-74d0-8125-faa9af87bf2e',
            'user_id' => '01a259e0-3bfd-78f5-a594-766939db63a0',
            'full_name' => 'User 01',
            'phone' => null,
        ],
        [
            'id' => '01a25e07-b366-7bb2-96c3-976838b8b5d1',
            'user_id' => '01a25e07-b030-7866-ba5f-deaf4964411f',
            'full_name' => 'Rangga Dedi Darmawan',
            'phone' => '0857-9854-9635',
        ],
        [
            'id' => '01a27557-75d4-7a8b-893b-28e98f6c731a',
            'user_id' => '01a27557-6cac-7fca-a1a5-1fc7314abee8',
            'full_name' => 'T',
            'phone' => null,
        ],
        [
            'id' => '01a27558-fd9a-71b2-9803-76a47955f405',
            'user_id' => '01a27558-f496-7bc6-8efc-74336f86ceff',
            'full_name' => 'T2',
            'phone' => null,
        ],
        [
            'id' => '01a28803-00c8-7c4d-8394-600a42b6fbec',
            'user_id' => '01a28803-0093-71ae-93f3-b8c92cde4df3',
            'full_name' => 'Jamal Sri Zulaikha',
            'phone' => '081233215434',
        ],
        [
            'id' => '01a28826-3910-7ba1-a49c-c59a001b55c5',
            'user_id' => '01a28826-38d8-7922-9550-19bf2d3954f6',
            'full_name' => 'Customer 01',
            'phone' => '08100000111',
        ],
    ];

    public function run(): void
    {
        $reset = getenv('QA_JURY_SCENARIO_RESET') === '1';

        if ($reset) {
            $this->resetScenarioData();
        }

        if (! $reset && Pool::query()->whereKey(self::POOL_IDS['draft'])->exists()) {
            $this->command?->info('Data skenario juri sudah ada. Set QA_JURY_SCENARIO_RESET=1 untuk mengulang.');

            return;
        }

        $product = Product::query()->findOrFail(self::PRODUCT_ID);
        $supplier = $product->supplier;

        $this->assertFocusUsers();
        $addresses = $this->ensureAddresses();
        $this->ensurePayoutAccount($supplier);
        $startAt = CarbonImmutable::create(2026, 12, 18, 8, 0, 0, config('app.timezone'));
        $deadline = $startAt->addDays(30);

        $draft = $this->createPool('draft', 'Draft - Belum Dibuka', PoolStatus::Draft, null, null, 'Draft belum dipublish; start_at kosong dan belum bisa diikuti customer.');
        $open = $this->createPool('open', 'Aktif Open - Bisa Diikuti', PoolStatus::Open, $startAt, $deadline, 'Pool aktif dibuka 18 Desember dengan deadline 30 hari; ada pesanan menunggu pembayaran.');
        $moq = $this->createPool('moq', 'MOQ Tercapai - Siap Ditutup', PoolStatus::MoqReached, $startAt, $deadline, 'Paid quantity sudah mencapai MOQ; supplier bisa menekan tutup pool.');
        $retry = $this->createPool('retry', 'Proses Kirim Ulang - 19 s.d. 28 Desember', PoolStatus::Processing, $startAt, $deadline, 'Beberapa delivery gagal dengan deadline keputusan 19-28 Desember untuk diuji supplier.');
        $ready = $this->createPool('ready', 'Selesai - Siap Payout', PoolStatus::Completed, $startAt, $deadline, 'Semua pengiriman selesai, tidak ada refund, dan belum ada payout.');
        $paid = $this->createPool('paid', 'Selesai - Payout Berhasil', PoolStatus::Completed, $startAt, $deadline, 'Pool selesai dengan payout simulasi sudah dibayar; untuk melihat riwayat.');

        $this->attachCouriers();
        $this->seedDraft();
        $this->seedOpen($open, $addresses);
        $this->seedMoq($moq, $addresses);
        $this->seedRetry($retry, $addresses);
        $this->seedCompleted($ready, $addresses, $supplier, false);
        $this->seedCompleted($paid, $addresses, $supplier, true);
        $this->seedAdminVerification();

        $this->command?->info('Skenario juri siap: 6 pool, semua customer (kecuali admin123), dan variasi pengiriman.');
    }

    private function assertFocusUsers(): void
    {
        User::query()->where('username', self::SUPPLIER_USERNAME)->firstOrFail();
        User::query()->where('username', self::CUSTOMER_USERNAME)->firstOrFail();
        User::query()->where('username', self::ADMIN_USERNAME)->firstOrFail();
    }

    /** @return array<string, string> */
    private function ensureAddresses(): array
    {
        $addresses = [];

        foreach (self::CUSTOMERS as $customer) {
            $address = CustomerAddress::query()->updateOrCreate([
                'customer_id' => $customer['id'],
                'label' => self::PREFIX.' Alamat',
            ], [
                'contact_name' => $customer['full_name'],
                'phone' => $customer['phone'] ?? '081200000000',
                'province' => 'Jawa Barat',
                'city' => 'Bandung',
                'district' => 'Coblong',
                'full_address' => 'Jl. QA Juri No. '.substr($customer['id'], -4).', Bandung',
                'is_default' => true,
            ]);

            $addresses[$customer['id']] = $address->id;
        }

        return $addresses;
    }

    private function ensurePayoutAccount(Supplier $supplier): void
    {
        $account = SupplierPayoutAccount::query()->firstOrCreate(
            [
                'supplier_id' => $supplier->id,
                'account_identifier' => '1234567890',
            ],
            [
                'payment_type' => PayoutMethod::Bank,
                'provider_name' => 'BCA',
                'account_holder_name' => $supplier->business_name,
                'is_default' => true,
                'verification_status' => VerificationStatus::Verified,
            ],
        );

        if ($account->verification_status !== VerificationStatus::Verified) {
            $account->update(['verification_status' => VerificationStatus::Verified]);
        }
    }

    private function attachCouriers(): void
    {
        foreach (self::POOL_IDS as $poolId) {
            $pool = Pool::query()->find($poolId);

            if ($pool === null) {
                continue;
            }

            $pool->couriers()->syncWithoutDetaching(array_values(self::COURIER_IDS));
        }
    }

    private function createPool(
        string $key,
        string $suffix,
        PoolStatus $status,
        ?CarbonImmutable $startAt,
        ?CarbonImmutable $deadline,
        string $description,
    ): Pool {
        return Pool::query()->updateOrCreate(['id' => self::POOL_IDS[$key]], [
            'product_id' => self::PRODUCT_ID,
            'title' => self::PREFIX.' '.$suffix,
            'description' => $description,
            'retail_price_snapshot' => 680000,
            'pool_price' => 600000,
            'min_quantity' => 10,
            'target_quantity' => 100,
            'current_quantity' => 0,
            'supplier_shipping_share_percent' => 50,
            'start_at' => $startAt,
            'deadline' => $deadline ?? CarbonImmutable::now()->addDays(30),
            'status' => $status,
            'locked_at' => in_array($status, [PoolStatus::Locked, PoolStatus::Processing, PoolStatus::Completed], true)
                ? CarbonImmutable::parse('2026-12-18 09:00:00', config('app.timezone'))
                : null,
            'completed_at' => $status === PoolStatus::Completed
                ? CarbonImmutable::parse('2026-12-18 12:00:00', config('app.timezone'))
                : null,
        ]);
    }

    private function seedDraft(): void
    {
        // Draft sudah mendapat kurir melalui attachCouriers().
    }

    /**
     * @param  array<string, string>  $addresses
     */
    private function seedOpen(Pool $pool, array $addresses): void
    {
        foreach ([0, 1, 6] as $index) {
            $participant = $this->participant(
                $pool,
                $index,
                self::CUSTOMERS[$index]['id'],
                $addresses[self::CUSTOMERS[$index]['id']],
                ParticipantStatus::PendingPayment,
                5,
                PaymentStatus::Pending,
            );
            $this->notification(
                $participant,
                'PAYMENT_PENDING',
                'Reservasi Menunggu Pembayaran',
            );
        }

        $this->refreshQuantity($pool);
    }

    /**
     * @param  array<string, string>  $addresses
     */
    private function seedMoq(Pool $pool, array $addresses): void
    {
        foreach ([2, 3, 4, 5] as $index) {
            $this->participant(
                $pool,
                $index,
                self::CUSTOMERS[$index]['id'],
                $addresses[self::CUSTOMERS[$index]['id']],
                ParticipantStatus::Paid,
                5,
                PaymentStatus::Paid,
            );
        }

        $this->refreshQuantity($pool);
        $supplierUserId = User::query()
            ->where('username', self::SUPPLIER_USERNAME)
            ->value('id');

        if (is_string($supplierUserId)) {
            Notification::query()->firstOrCreate([
                'user_id' => $supplierUserId,
                'pool_id' => $pool->id,
                'notification_type' => 'POOL_MOQ_REACHED',
                'title' => self::PREFIX.' MOQ Tercapai',
            ], [
                'message' => 'Pool "'.$pool->title.'" mencapai MOQ dan siap ditutup supplier.',
            ]);
        }
    }

    /**
     * @param  array<string, string>  $addresses
     */
    private function seedRetry(Pool $pool, array $addresses): void
    {
        $scenarios = [
            [
                'customer' => 2,
                'day' => 19,
                'supplier' => false,
                'customerApproved' => false,
                'refund' => false,
                'title' => 'Belum diputuskan',
            ],
            [
                'customer' => 7,
                'day' => 21,
                'supplier' => false,
                'customerApproved' => true,
                'refund' => false,
                'title' => 'Customer setuju, supplier belum',
            ],
            [
                'customer' => 3,
                'day' => 24,
                'supplier' => true,
                'customerApproved' => false,
                'refund' => false,
                'title' => 'Supplier setuju, customer menunggu',
            ],
            [
                'customer' => 4,
                'day' => 26,
                'supplier' => true,
                'customerApproved' => true,
                'refund' => false,
                'title' => 'Keduanya setuju, ada pengiriman ulang',
            ],
            [
                'customer' => 5,
                'day' => 28,
                'supplier' => false,
                'customerApproved' => false,
                'refund' => true,
                'title' => 'Ditolak dan direfund otomatis',
            ],
            [
                'customer' => 0,
                'day' => 20,
                'supplier' => false,
                'customerApproved' => false,
                'refund' => false,
                'title' => 'Menunggu keputusan hari kedua',
            ],
            [
                'customer' => 1,
                'day' => 22,
                'supplier' => true,
                'customerApproved' => false,
                'refund' => false,
                'title' => 'Supplier menyetujui kirim ulang',
            ],
            [
                'customer' => 6,
                'day' => 23,
                'supplier' => false,
                'customerApproved' => true,
                'refund' => false,
                'title' => 'Customer menyetujui kirim ulang',
            ],
            [
                'customer' => 0,
                'day' => 25,
                'supplier' => false,
                'customerApproved' => false,
                'refund' => false,
                'title' => 'Menunggu keputusan hari kedelapan',
            ],
            [
                'customer' => 1,
                'day' => 27,
                'supplier' => true,
                'customerApproved' => true,
                'refund' => false,
                'title' => 'Keduanya setuju, kirim ulang dibuat',
            ],
        ];

        foreach ($scenarios as $sequence => $scenario) {
            $index = (int) $scenario['customer'];
            $participant = $this->participant(
                $pool,
                $index,
                self::CUSTOMERS[$index]['id'],
                $addresses[self::CUSTOMERS[$index]['id']],
                $scenario['refund'] ? ParticipantStatus::RefundPending : ParticipantStatus::DeliveryIssue,
                5,
                PaymentStatus::Paid,
                $sequence + 1,
            );

            $deadline = CarbonImmutable::create(
                2026,
                12,
                (int) $scenario['day'],
                12,
                0,
                0,
                config('app.timezone'),
            );
            $failedAt = $deadline->subDay();
            $trackingNumber = sprintf('TRX-SCN-RTRY-%02d', $sequence + 1);

            $delivery = Delivery::query()->updateOrCreate([
                'id' => $this->id('01a29002', 4, $sequence + 1),
            ], [
                'pool_participant_id' => $participant->id,
                'courier_id' => self::COURIER_IDS[$sequence % 2 === 0 ? 'platform' : 'supplier'],
                'tracking_number' => $trackingNumber,
                'attempt_number' => 1,
                'shipping_cost' => '10000.00',
                'delivery_status' => DeliveryStatus::Failed,
                'failed_at' => $failedAt,
                'retry_decision_deadline' => $deadline,
                'customer_retry_approved_at' => $scenario['customerApproved']
                    ? $failedAt->addHour()
                    : null,
                'supplier_retry_approved_at' => $scenario['supplier']
                    ? $failedAt->addHours(2)
                    : null,
                'supplier_retry_rejected_at' => $scenario['refund']
                    ? $failedAt->addHours(2)
                    : null,
            ]);

            $this->tracking($delivery, DeliveryStatus::Shipped, 'Dikirim dari gudang.', 'Jakarta Pusat', $failedAt);
            $this->tracking($delivery, DeliveryStatus::Failed, 'Penerima tidak berada di lokasi.', 'Bandung', $failedAt);

            if ($scenario['refund']) {
                $this->refund($participant, $delivery, $sequence + 1, RefundStatus::Completed, $failedAt);
                $participant->update(['status' => ParticipantStatus::Refunded]);
            }

            if ($scenario['customerApproved'] && $scenario['supplier']) {
                Delivery::query()->updateOrCreate([
                    'id' => $this->id('01a29002', 4, 100 + $sequence + 1),
                ], [
                    'pool_participant_id' => $participant->id,
                    'courier_id' => self::COURIER_IDS['platform'],
                    'previous_delivery_id' => $delivery->id,
                    'tracking_number' => sprintf('TRX-SCN-RTRY-2-%02d', $sequence + 1),
                    'attempt_number' => 2,
                    'shipping_cost' => '10000.00',
                    'delivery_status' => DeliveryStatus::Pending,
                ]);
                $participant->update(['status' => ParticipantStatus::Fulfilling]);
            }

            $this->notification($participant, 'DELIVERY_FAILED', 'Pengiriman Gagal');
        }

        $this->refreshQuantity($pool);
    }

    /**
     * @param  array<string, string>  $addresses
     */
    private function seedCompleted(Pool $pool, array $addresses, Supplier $supplier, bool $withPayout): void
    {
        $indexes = $withPayout ? [2, 1, 7] : [2, 0, 6];
        $total = 0.0;

        foreach ($indexes as $sequence => $index) {
            $participant = $this->participant(
                $pool,
                $index,
                self::CUSTOMERS[$index]['id'],
                $addresses[self::CUSTOMERS[$index]['id']],
                ParticipantStatus::Completed,
                5,
                PaymentStatus::Paid,
            );
            $total += (float) $participant->subtotal;

            $delivery = Delivery::query()->updateOrCreate([
                'id' => $this->id('01a29002', $withPayout ? 6 : 5, $sequence + 1),
            ], [
                'pool_participant_id' => $participant->id,
                'courier_id' => self::COURIER_IDS['platform'],
                'tracking_number' => sprintf('TRX-SCN-DONE-%s-%02d', $withPayout ? 'P' : 'R', $sequence + 1),
                'attempt_number' => 1,
                'shipping_cost' => '10000.00',
                'delivery_status' => DeliveryStatus::Delivered,
                'shipped_at' => CarbonImmutable::parse('2026-12-18 09:30:00', config('app.timezone')),
                'delivered_at' => CarbonImmutable::parse('2026-12-18 11:30:00', config('app.timezone')),
            ]);

            $this->tracking($delivery, DeliveryStatus::Shipped, 'Diserahkan ke kurir.', 'Jakarta Pusat');
            $this->tracking($delivery, DeliveryStatus::Delivered, 'Diterima customer.', 'Bandung');
        }

        $this->refreshQuantity($pool);

        if (! $withPayout) {
            return;
        }

        SupplierPayout::query()->updateOrCreate([
            'pool_id' => $pool->id,
        ], [
            'supplier_id' => $supplier->id,
            'payout_account_id' => SupplierPayoutAccount::query()
                ->where('supplier_id', $supplier->id)
                ->where('account_identifier', '1234567890')
                ->value('id'),
            'payout_method_snapshot' => PayoutMethod::Bank,
            'provider_name_snapshot' => 'BCA',
            'account_identifier_snapshot' => '1234567890',
            'account_holder_snapshot' => $supplier->business_name,
            'payout_code' => 'PAY-SCN-0001',
            'idempotency_key' => 'jury-scenario-payout-'.$pool->id,
            'amount' => number_format($total, 2, '.', ''),
            'payout_status' => PayoutStatus::Paid,
            'payout_reference' => 'SIM-SCN-PAY-0001',
            'requested_at' => CarbonImmutable::parse('2026-12-18 12:05:00', config('app.timezone')),
            'processed_at' => CarbonImmutable::parse('2026-12-18 12:06:00', config('app.timezone')),
        ]);
    }

    private function participant(
        Pool $pool,
        int $index,
        string $customerId,
        string $addressId,
        ParticipantStatus $status,
        int $quantity,
        PaymentStatus $paymentStatus,
        ?int $idSequence = null,
    ): PoolParticipant {
        $participant = PoolParticipant::query()->updateOrCreate([
            'id' => $this->id('01a29001', $this->poolNumber($pool), $idSequence ?? $index + 1),
        ], [
            'pool_id' => $pool->id,
            'customer_id' => $customerId,
            'customer_address_id' => $addressId,
            'preferred_courier_id' => self::COURIER_IDS['platform'],
            'quantity' => $quantity,
            'unit_price_snapshot' => '600000.00',
            'subtotal' => 600000 * $quantity,
            'shipping_cost_snapshot' => '20000.00',
            'supplier_shipping_amount' => '10000.00',
            'customer_shipping_amount' => '10000.00',
            'total_amount' => (600000 * $quantity) + 10000,
            'status' => $status,
            'reservation_expires_at' => $paymentStatus === PaymentStatus::Pending
                ? CarbonImmutable::parse('2026-12-18 12:00:00', config('app.timezone'))
                : null,
            'joined_at' => CarbonImmutable::parse('2026-12-18 08:30:00', config('app.timezone')),
        ]);

        PoolParticipantTransaction::query()->updateOrCreate([
            'transaction_code' => 'TRX-SCN-'.strtoupper(substr($participant->id, -8)),
        ], [
            'pool_participant_id' => $participant->id,
            'attempt_number' => 1,
            'amount' => $participant->total_amount,
            'payment_method' => 'QRIS',
            'payment_status' => $paymentStatus,
            'paid_at' => $paymentStatus === PaymentStatus::Paid
                ? CarbonImmutable::parse('2026-12-18 09:00:00', config('app.timezone'))
                : null,
        ]);

        return $participant;
    }

    private function tracking(
        Delivery $delivery,
        DeliveryStatus $status,
        string $description,
        string $location,
        ?CarbonImmutable $eventAt = null,
    ): void {
        $sequence = match ($status) {
            DeliveryStatus::Failed => 10,
            DeliveryStatus::Shipped => 20,
            default => 30,
        };

        DeliveryTrackingHistory::query()->updateOrCreate([
            'id' => $this->id('01a29003', $this->poolNumberFromDelivery($delivery), $delivery->attempt_number + $sequence),
        ], [
            'delivery_id' => $delivery->id,
            'status' => $status,
            'status_label' => $status === DeliveryStatus::Failed ? 'Pengiriman Gagal' : 'Dalam Perjalanan',
            'description' => $description,
            'location' => $location,
            'created_at' => $eventAt === null
                ? CarbonImmutable::parse(match ($status) {
                    DeliveryStatus::Shipped => '2026-12-18 09:30:00',
                    DeliveryStatus::Failed => '2026-12-18 10:30:00',
                    default => '2026-12-18 11:30:00',
                }, config('app.timezone'))
                : ($status === DeliveryStatus::Shipped ? $eventAt->subMinutes(30) : $eventAt),
        ]);
    }

    private function refund(
        PoolParticipant $participant,
        Delivery $delivery,
        int $sequence,
        RefundStatus $status,
        ?CarbonImmutable $requestedAt = null,
    ): Refund {
        $amount = (float) $participant->subtotal + (float) $participant->customer_shipping_amount;
        $requestedAt ??= CarbonImmutable::parse('2026-12-18 11:35:00', config('app.timezone'));

        return Refund::query()->updateOrCreate([
            'failed_delivery_id' => $delivery->id,
        ], [
            'pool_participant_id' => $participant->id,
            'transaction_id' => $participant->transactions()->value('id'),
            'refund_code' => sprintf('RFD-SCN-%04d', $sequence),
            'refund_subtotal' => $participant->subtotal,
            'refund_shipping_amount' => $participant->customer_shipping_amount,
            'refund_amount' => number_format($amount, 2, '.', ''),
            'refund_reason' => self::PREFIX.' retry ditolak supplier.',
            'refund_status' => $status,
            'requested_at' => $requestedAt->addHours(3),
            'processed_at' => $requestedAt->addHours(3)->addMinute(),
            'completed_at' => $status === RefundStatus::Completed
                ? $requestedAt->addHours(3)->addMinutes(3)
                : null,
            'refund_reference' => 'SIM-SCN-RFD-'.$sequence,
        ]);
    }

    private function notification(
        PoolParticipant $participant,
        string $type,
        string $title,
    ): void {
        Notification::query()->firstOrCreate([
            'user_id' => $participant->customer->user_id,
            'pool_id' => $participant->pool_id,
            'notification_type' => $type,
            'title' => self::PREFIX.' '.$title,
        ], [
            'message' => 'Skenario juri: '.$title.' untuk pool "'.$participant->pool->title.'".',
        ]);
    }

    private function refreshQuantity(Pool $pool): void
    {
        $pool->update([
            'current_quantity' => (int) $pool->participants()->sum('quantity'),
        ]);
    }

    private function seedAdminVerification(): void
    {
        foreach ([
            ['username' => 'scenario_supplier_pending', 'status' => VerificationStatus::Pending],
            ['username' => 'scenario_supplier_rejected', 'status' => VerificationStatus::Rejected],
        ] as $sequence => $definition) {
            $prefix = sprintf('01a29006-%04d', $sequence + 1);
            $user = User::query()->updateOrCreate([
                'username' => $definition['username'],
            ], [
                'name' => $definition['username'],
                'email' => $definition['username'].'@example.test',
                'password' => 'user1234',
                'role' => UserRole::Supplier,
            ]);

            Supplier::query()->updateOrCreate([
                'user_id' => $user->id,
            ], [
                'id' => $prefix.'-7100-8100-000000000001',
                'business_name' => self::PREFIX.' '.ucfirst((string) $definition['status']->value),
                'contact_name' => 'Kontak Skenario',
                'verification_status' => $definition['status'],
                'rejection_reason' => $definition['status'] === VerificationStatus::Rejected
                    ? self::PREFIX.' dokumen tidak lengkap.'
                    : null,
            ]);
        }
    }

    private function poolNumber(Pool $pool): int
    {
        $key = array_search($pool->id, self::POOL_IDS, true);

        if (! is_string($key)) {
            return 0;
        }

        $position = array_search($key, array_keys(self::POOL_IDS), true);

        return $position === false ? 0 : $position + 1;
    }

    private function poolNumberFromDelivery(Delivery $delivery): int
    {
        return $this->poolNumber($delivery->participant->pool);
    }

    private function id(string $prefix, int $poolNumber, int $sequence): string
    {
        return sprintf(
            '%s-%04d-7100-8100-%012d',
            $prefix,
            $poolNumber,
            $sequence,
        );
    }

    private function resetScenarioData(): void
    {
        $poolIds = array_values(self::POOL_IDS);
        $participantIds = PoolParticipant::query()
            ->whereIn('pool_id', $poolIds)
            ->pluck('id');
        $deliveryIds = Delivery::query()
            ->whereIn('pool_participant_id', $participantIds)
            ->pluck('id');

        Refund::query()
            ->whereIn('failed_delivery_id', $deliveryIds)
            ->orWhereIn('pool_participant_id', $participantIds)
            ->delete();
        SupplierPayout::query()->whereIn('pool_id', $poolIds)->delete();
        Notification::query()->whereIn('pool_id', $poolIds)->delete();
        Delivery::query()->whereIn('id', $deliveryIds)->delete();
        PoolParticipant::query()->whereIn('id', $participantIds)->delete();

        foreach ($poolIds as $poolId) {
            DB::table('pool_couriers')->where('pool_id', $poolId)->delete();
        }

        Pool::query()->whereIn('id', $poolIds)->delete();
    }
}
