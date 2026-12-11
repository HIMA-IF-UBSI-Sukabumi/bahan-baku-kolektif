<?php

namespace App\Http\Controllers\Supplier;

use App\Http\Controllers\Controller;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Supplies temporary page responses while supplier feature controllers are built.
 * Mutating actions remain unavailable until their business rules are implemented.
 */
class SupplierAreaController extends Controller
{
    public function profile(): Response
    {
        return Inertia::render('supplier/placeholder', [
            'title' => 'Profil Usaha',
        ]);
    }

    /** @param array<int, mixed> $parameters */
    public function __call(string $method, array $parameters): Response
    {
        abort_unless(request()->isMethod('get'), 501, 'Aksi supplier belum tersedia.');

        $routeName = request()->route()?->getName() ?? '';

        return Inertia::render('supplier/placeholder', [
            'title' => $this->titleFor($routeName),
        ]);
    }

    private function titleFor(string $routeName): string
    {
        return match (true) {
            str_starts_with($routeName, 'supplier.products.') => 'Produk Saya',
            str_starts_with($routeName, 'supplier.pools.') => 'Kelola Pool',
            str_starts_with($routeName, 'supplier.deliveries.') => 'Pengiriman',
            str_starts_with($routeName, 'supplier.couriers.') => 'Kurir Saya',
            str_starts_with($routeName, 'supplier.payouts.') => 'Payout',
            $routeName === 'supplier.notifications.index' => 'Notifikasi',
            default => 'Dashboard Supplier',
        };
    }
}
