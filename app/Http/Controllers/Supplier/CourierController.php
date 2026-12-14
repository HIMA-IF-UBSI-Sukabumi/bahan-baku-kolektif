<?php

declare(strict_types=1);

namespace App\Http\Controllers\Supplier;

use App\Enums\CourierType;
use App\Enums\PoolStatus;
use App\Http\Requests\Supplier\StoreCourierRequest;
use App\Http\Requests\Supplier\UpdateCourierRequest;
use App\Models\ShippingCourier;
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

        $couriers = $supplier->shippingCouriers()
            ->where('courier_type', CourierType::Supplier)
            ->orderByDesc('is_active')
            ->orderBy('courier_name')
            ->get()
            ->map(fn (ShippingCourier $courier): array => [
                'id' => $courier->id,
                'courierName' => $courier->courier_name,
                'courierCode' => $courier->courier_code,
                'logoUrl' => $courier->logo_path === null
                    ? null
                    : Storage::disk('public')->url($courier->logo_path),
                'description' => $courier->description,
                'isActive' => $courier->is_active,
            ]);

        return Inertia::render('supplier/placeholder', [
            'title' => 'Kurir Saya',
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

        if ($ownedCourier->is_active && $ownedCourier->pools()
            ->whereNotIn('status', [PoolStatus::Completed, PoolStatus::Expired, PoolStatus::Canceled])
            ->exists()) {
            abort(409, 'Kurir yang sedang digunakan pool aktif tidak dapat dinonaktifkan.');
        }

        $ownedCourier->update(['is_active' => ! $ownedCourier->is_active]);

        return back()->with('success', 'Status kurir berhasil diperbarui.');
    }

    public function destroy(Request $request, string $courier): RedirectResponse
    {
        $ownedCourier = $this->ownedSupplierCourier($request, $courier);

        abort_if(
            $ownedCourier->deliveries()->exists() || $ownedCourier->pools()->exists(),
            409,
            'Kurir yang sudah digunakan pada pool atau pengiriman tidak dapat dihapus.',
        );

        $logoPath = $ownedCourier->logo_path;
        DB::transaction(fn () => $ownedCourier->delete());

        if ($logoPath !== null) {
            Storage::disk('public')->delete($logoPath);
        }

        return to_route('supplier.couriers.index')->with('success', 'Kurir berhasil dihapus.');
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
