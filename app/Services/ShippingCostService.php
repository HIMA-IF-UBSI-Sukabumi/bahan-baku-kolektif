<?php

namespace App\Services;

use App\Models\CustomerAddress;
use Illuminate\Support\Str;

class ShippingCostService
{
    public function costFor(?CustomerAddress $address): float
    {
        if ($address === null) {
            return (float) config('shipping.default_cost', 0);
        }

        $province = Str::lower(trim((string) $address->province));
        $city = Str::lower(trim((string) $address->city));
        $zoneKey = $province.'|'.$city;

        $zones = config('shipping.zones', []);
        $cost = $zones[$zoneKey] ?? config('shipping.default_cost', 0);

        return (float) $cost;
    }

    /**
     * @return array{name: string, description: string, estimate: string}
     */
    public function courier(): array
    {
        $courier = config('shipping.courier', []);

        return [
            'name' => (string) ($courier['name'] ?? ''),
            'description' => (string) ($courier['description'] ?? ''),
            'estimate' => (string) ($courier['estimate'] ?? ''),
        ];
    }
}
