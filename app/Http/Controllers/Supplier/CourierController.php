<?php

declare(strict_types=1);

namespace App\Http\Controllers\Supplier;

use App\Enums\CourierType;
use App\Enums\DeliveryStatus;
use App\Enums\PoolStatus;
use App\Http\Requests\Supplier\StoreCourierRequest;
use App\Http\Requests\Supplier\UpdateCourierRequest;
use App\Models\ShippingCourier;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use RuntimeException;
use Throwable;

class CourierController extends SupplierController
{
    public function index(Request $request): Response
    {
        $supplier = $this->supplier($request);

        $platformCouriers = ShippingCourier::query()
            ->where('courier_type', CourierType::Platform)
            ->whereNull('supplier_id')
            ->orderBy('courier_name')
            ->get()
            ->map(fn (ShippingCourier $courier): array => [
                'id' => $courier->id,
                'courierName' => $courier->courier_name,
                'courierCode' => $courier->courier_code,
                'description' => $courier->description,
            ]);

        $couriers = $supplier->shippingCouriers()
            ->where('courier_type', CourierType::Supplier)
            ->withCount([
                'deliveries as active_delivery_count' => fn (Builder $query): Builder => $query
                    ->whereNotIn('delivery_status', [
                        DeliveryStatus::Delivered,
                        DeliveryStatus::Failed,
                    ]),
                'pools as active_pool_count' => fn (Builder $query): Builder => $query
                    ->whereNotIn('status', [
                        PoolStatus::Completed,
                        PoolStatus::Expired,
                        PoolStatus::Canceled,
                    ]),
            ])
            ->orderByDesc('is_active')
            ->orderBy('courier_name')
            ->get()
            ->map(fn (ShippingCourier $courier): array => $this->mapCourier($courier));

        return Inertia::render('supplier/couriers/index', [
            'title' => 'Kurir Saya',
            'businessName' => $supplier->business_name,
            'platformCouriers' => $platformCouriers,
            'couriers' => $couriers,
        ]);
    }

    public function store(StoreCourierRequest $request): RedirectResponse
    {
        $supplier = $this->supplier($request);
        $data = $request->validated();
        $logo = $data['logo'] ?? null;
        unset($data['logo']);

        $path = $logo?->store('supplier/couriers', 'public');

        if ($path === false) {
            throw new RuntimeException('Logo kurir gagal disimpan.');
        }

        try {
            $supplier->shippingCouriers()->create([
                ...$data,
                'logo_path' => $path,
                'courier_type' => CourierType::Supplier,
                'is_active' => $data['is_active'] ?? true,
            ]);
        } catch (Throwable $exception) {
            if ($path !== null) {
                Storage::disk('public')->delete($path);
            }

            throw $exception;
        }

        return to_route('supplier.couriers.index')->with('success', 'Kurir berhasil ditambahkan.');
    }

    public function update(UpdateCourierRequest $request, string $courier): RedirectResponse
    {
        $ownedCourier = $this->ownedSupplierCourier($request, $courier);
        $data = $request->validated();
        $logo = $data['logo'] ?? null;
        unset($data['logo']);
        $oldPath = $ownedCourier->logo_path;
        $newPath = $logo?->store('supplier/couriers', 'public');

        if ($newPath === false) {
            throw new RuntimeException('Logo kurir gagal disimpan.');
        }

        try {
            DB::transaction(function () use ($ownedCourier, $data, $newPath, $logo): void {
                $ownedCourier->update([
                    ...$data,
                    ...($logo === null ? [] : ['logo_path' => $newPath]),
                ]);
            });
        } catch (Throwable $exception) {
            if ($newPath !== null) {
                Storage::disk('public')->delete($newPath);
            }

            throw $exception;
        }

        if ($newPath !== null && $oldPath !== null) {
            Storage::disk('public')->delete($oldPath);
        }

        return back()->with('success', 'Kurir berhasil diperbarui.');
    }

    public function toggleActive(Request $request, string $courier): RedirectResponse
    {
        $ownedCourier = $this->ownedSupplierCourier($request, $courier);

        if ($ownedCourier->is_active && $this->hasActiveUsage($ownedCourier)) {
            return back()->with('info', 'Kurir sedang dipakai pool atau pengiriman aktif dan tidak dapat dinonaktifkan.');
        }

        $ownedCourier->update(['is_active' => ! $ownedCourier->is_active]);

        return back()->with('success', 'Status kurir berhasil diperbarui.');
    }

    public function destroy(Request $request, string $courier): RedirectResponse
    {
        $ownedCourier = $this->ownedSupplierCourier($request, $courier);

        if ($this->hasActiveUsage($ownedCourier)) {
            return back()->with('info', 'Kurir sedang dipakai pool atau pengiriman aktif dan tidak dapat dihapus.');
        }

        $logoPath = $ownedCourier->logo_path;
        DB::transaction(fn () => $ownedCourier->delete());

        if ($logoPath !== null) {
            Storage::disk('public')->delete($logoPath);
        }

        return to_route('supplier.couriers.index')->with('success', 'Kurir berhasil dihapus.');
    }

    /** @return array<string, mixed> */
    private function mapCourier(ShippingCourier $courier): array
    {
        $activeDeliveryCount = (int) $courier->getAttribute('active_delivery_count');
        $activePoolCount = (int) $courier->getAttribute('active_pool_count');

        return [
            'id' => $courier->id,
            'courierName' => $courier->courier_name,
            'courierCode' => $courier->courier_code,
            'logoUrl' => $courier->logo_path === null
                ? null
                : Storage::disk('public')->url($courier->logo_path),
            'description' => $courier->description,
            'isActive' => $courier->is_active,
            'activeDeliveryCount' => $activeDeliveryCount,
            'canDelete' => $activeDeliveryCount === 0 && $activePoolCount === 0,
        ];
    }

    private function hasActiveUsage(ShippingCourier $courier): bool
    {
        return $courier->deliveries()
            ->whereNotIn('delivery_status', [DeliveryStatus::Delivered, DeliveryStatus::Failed])
            ->exists()
            || $courier->pools()
                ->whereNotIn('status', [
                    PoolStatus::Completed,
                    PoolStatus::Expired,
                    PoolStatus::Canceled,
                ])
                ->exists();
    }

    private function ownedSupplierCourier(Request $request, string $courier): ShippingCourier
    {
        return ShippingCourier::query()
            ->where('supplier_id', $this->supplier($request)->id)
            ->where('courier_type', CourierType::Supplier)
            ->whereKey($courier)
            ->firstOrFail();
    }
}
