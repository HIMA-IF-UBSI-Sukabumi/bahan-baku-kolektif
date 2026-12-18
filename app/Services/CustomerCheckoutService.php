<?php

namespace App\Services;

use App\Enums\CourierType;
use App\Enums\VerificationStatus;
use App\Models\Customer;
use App\Models\CustomerAddress;
use App\Models\Pool;
use App\Models\PoolParticipant;
use App\Models\PoolParticipantTransaction;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class CustomerCheckoutService
{
    public function __construct(
        private readonly PoolReservationService $reservations,
        private readonly PaymentSimulationService $payments,
        private readonly ShippingCostService $shipping,
    ) {}

    /**
     * @return array<string, mixed>
     */
    public function getCheckoutData(
        Pool $pool,
        Customer $customer,
        ?int $requestedQuantity = null,
        ?string $preferredAddressId = null,
    ): array {
        $pool->load([
            'product.images' => fn ($query) => $query->orderByDesc('is_primary')->orderBy('created_at'),
            'product.supplier:id,business_name,verification_status',
        ]);

        $product = $pool->product;
        $supplier = $product?->supplier;
        $remainingQuantity = max(0, (int) $pool->target_quantity - (int) $pool->current_quantity);

        $addresses = $customer->addresses()
            ->orderByDesc('is_default')
            ->orderByDesc('updated_at')
            ->get()
            ->map(fn (CustomerAddress $address): array => [
                'id' => $address->id,
                'label' => $address->label,
                'contactName' => $address->contact_name,
                'phone' => $address->phone,
                'province' => $address->province,
                'city' => $address->city,
                'district' => $address->district,
                'postalCode' => $address->postal_code,
                'fullAddress' => $address->full_address,
                'note' => $address->note,
                'isDefault' => (bool) $address->is_default,
                'shippingCost' => $this->shipping->costFor($address),
            ])
            ->values()
            ->all();

        $addressIds = array_column($addresses, 'id');
        $defaultAddressId = $addresses[0]['id'] ?? null;

        $selectedAddressId = null;

        if ($preferredAddressId !== null && in_array($preferredAddressId, $addressIds, true)) {
            $selectedAddressId = $preferredAddressId;
        } elseif ($defaultAddressId !== null) {
            $selectedAddressId = $defaultAddressId;
        }

        $initialQuantity = $requestedQuantity === null
            ? min(5, $remainingQuantity)
            : max(1, min($requestedQuantity, $remainingQuantity));

        $imageUrl = $product?->images->first()?->image_path
            ? Storage::url($product->images->first()->image_path)
            : null;

        return [
            'pool' => [
                'id' => $pool->id,
                'title' => $pool->title,
                'unit' => $product?->unit ?? 'unit',
                'poolPrice' => (float) $pool->pool_price,
                'supplierName' => $supplier?->business_name ?? 'Supplier Terverifikasi',
                'supplierVerified' => $supplier?->verification_status === VerificationStatus::Verified,
                'imageUrl' => $imageUrl,
                'supplierShippingSharePercent' => (int) $pool->supplier_shipping_share_percent,
                'remainingQuantity' => $remainingQuantity,
            ],
            'addresses' => $addresses,
            'courier' => $this->shipping->courier(),
            'selectedAddressId' => $selectedAddressId,
            'initialQuantity' => $initialQuantity,
        ];
    }

    /**
     * @return array{participant: PoolParticipant, transaction: PoolParticipantTransaction}
     */
    public function placeReservation(
        Customer $customer,
        Pool $pool,
        CustomerAddress $address,
        int $quantity,
    ): array {
        return DB::transaction(function () use ($customer, $pool, $address, $quantity): array {
            // Checkout saat ini belum punya pilihan kurir; pilih kurir aktif
            // yang diizinkan pool (prioritas kurir platform) agar joinPool
            // tidak menolak pool yang sudah punya kurir terdaftar.
            $courier = $pool->couriers()
                ->where('shipping_couriers.is_active', true)
                ->orderByRaw(
                    'CASE WHEN shipping_couriers.courier_type = ? THEN 0 ELSE 1 END',
                    [CourierType::Platform->value],
                )
                ->orderBy('shipping_couriers.courier_name')
                ->first();

            $participant = $this->reservations->joinPool(
                $customer,
                $pool,
                $address,
                $quantity,
                (string) $this->shipping->costFor($address),
                30,
                $courier !== null ? (string) $courier->getKey() : null,
            );

            $transaction = $this->payments->createAttempt($participant, 'QRIS');

            return [
                'participant' => $participant,
                'transaction' => $transaction,
            ];
        });
    }
}
