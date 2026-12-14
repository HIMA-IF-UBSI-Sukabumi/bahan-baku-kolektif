<?php

use App\Models\CustomerAddress;
use App\Services\ShippingCostService;

test('zone cost matches province and city case-insensitively', function () {
    $address = new CustomerAddress([
        'province' => ' DKI Jakarta ',
        'city' => 'JAKARTA barat',
    ]);

    expect(app(ShippingCostService::class)->costFor($address))->toBe(80000.0);
});

test('unknown zone falls back to the default cost', function () {
    $address = new CustomerAddress(['province' => 'Papua', 'city' => 'Jayapura']);

    expect(app(ShippingCostService::class)->costFor($address))->toBe(90000.0);
});

test('missing address falls back to the default cost', function () {
    expect(app(ShippingCostService::class)->costFor(null))->toBe(90000.0);
});

test('courier info is exposed from config', function () {
    expect(app(ShippingCostService::class)->courier())->toMatchArray([
        'name' => 'JNE Trucking (JTR)',
        'description' => 'Kargo UMKM',
        'estimate' => '2–3 hari setelah pool ditutup supplier',
    ]);
});
