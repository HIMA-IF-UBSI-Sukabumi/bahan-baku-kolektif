<?php

namespace App\Services;

use App\Models\Customer;
use App\Models\CustomerAddress;
use Illuminate\Support\Facades\DB;

class CustomerAddressService
{
    /**
     * @param  array<string, mixed>  $data
     */
    public function create(Customer $customer, array $data): CustomerAddress
    {
        return DB::transaction(function () use ($customer, $data): CustomerAddress {
            Customer::query()->whereKey($customer->id)->lockForUpdate()->firstOrFail();

            $isDefault = ! $customer->addresses()->exists()
                || (bool) ($data['is_default'] ?? false);

            if ($isDefault) {
                $customer->addresses()->update(['is_default' => false]);
            }

            return $customer->addresses()->create([
                ...$data,
                'is_default' => $isDefault,
            ]);
        });
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(CustomerAddress $address, array $data): CustomerAddress
    {
        return DB::transaction(function () use ($address, $data): CustomerAddress {
            Customer::query()->whereKey($address->customer_id)->lockForUpdate()->firstOrFail();

            $isDefault = (bool) $address->is_default
                || (bool) ($data['is_default'] ?? false);

            if ($isDefault) {
                CustomerAddress::query()
                    ->where('customer_id', $address->customer_id)
                    ->whereKeyNot($address->id)
                    ->update(['is_default' => false]);
            }

            $address->update([
                ...$data,
                'is_default' => $isDefault,
            ]);

            return $address->refresh();
        });
    }

    public function setDefault(CustomerAddress $address): void
    {
        DB::transaction(function () use ($address): void {
            Customer::query()->whereKey($address->customer_id)->lockForUpdate()->firstOrFail();

            CustomerAddress::query()
                ->where('customer_id', $address->customer_id)
                ->whereKeyNot($address->id)
                ->update(['is_default' => false]);

            $address->update(['is_default' => true]);
        });
    }

    public function delete(CustomerAddress $address): void
    {
        DB::transaction(function () use ($address): void {
            Customer::query()->whereKey($address->customer_id)->lockForUpdate()->firstOrFail();

            $wasDefault = (bool) $address->is_default;
            $customerId = $address->customer_id;

            $address->delete();

            if (! $wasDefault) {
                return;
            }

            $replacement = CustomerAddress::query()
                ->where('customer_id', $customerId)
                ->orderByDesc('updated_at')
                ->first();

            $replacement?->update(['is_default' => true]);
        });
    }
}
