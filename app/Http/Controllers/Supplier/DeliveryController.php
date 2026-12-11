<?php

declare(strict_types=1);

namespace App\Http\Controllers\Supplier;

use App\Enums\CourierType;
use App\Enums\DeliveryStatus;
use App\Http\Requests\Supplier\FailDeliveryRequest;
use App\Http\Requests\Supplier\RetryDeliveryDecisionRequest;
use App\Http\Requests\Supplier\StoreDeliveryRequest;
use App\Http\Requests\Supplier\UpdateDeliveryStatusRequest;
use App\Models\Delivery;
use App\Models\Pool;
use App\Models\ShippingCourier;
use App\Models\Supplier;
use App\Services\DeliveryAndRefundService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use InvalidArgumentException;

class DeliveryController extends SupplierController
{
    public function index(Request $request): Response
    {
        $supplier = $this->supplier($request);
        $deliveries = $this->supplierDeliveryQuery($supplier)
            ->with([
                'participant.customer:id,full_name',
                'participant.pool:id,title,product_id',
                'participant.pool.product:id,name,unit',
                'courier:id,courier_name,courier_type',
            ])
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('supplier/placeholder', [
            'title' => 'Pengiriman',
            'deliveries' => $deliveries,
        ]);
    }

    public function store(
        StoreDeliveryRequest $request,
        string $pool,
        DeliveryAndRefundService $service,
    ): RedirectResponse {
        $supplier = $this->supplier($request);
        $ownedPool = $this->supplierPoolQuery($supplier)->findOrFail($pool);
        $data = $request->validated();

        $participant = $ownedPool->participants()->whereKey($data['participant_id'])->firstOrFail();
        $courier = $this->availableCourierQuery($supplier)
            ->whereKey($data['courier_id'])
            ->firstOrFail();

        try {
            $service->createDelivery(
                $participant,
                $courier,
                (string) $data['shipping_cost'],
                trackingNumber: $data['tracking_number'] ?? null,
                estimatedArrival: $data['estimated_arrival'] ?? null,
            );
        } catch (InvalidArgumentException $exception) {
            throw ValidationException::withMessages(['delivery' => $exception->getMessage()]);
        }

        return to_route('supplier.deliveries.index')->with('success', 'Pengiriman berhasil dibuat.');
    }

    public function show(Request $request, string $delivery): Response
    {
        $ownedDelivery = $this->supplierDeliveryQuery($this->supplier($request))
            ->with([
                'participant.customer:id,full_name',
                'participant.pool:id,title,product_id,status',
                'participant.pool.product:id,name,unit',
                'courier:id,courier_name,courier_type',
                'previousDelivery:id,tracking_number,delivery_status,attempt_number',
                'trackingHistory' => fn ($query) => $query->orderBy('created_at'),
            ])
            ->findOrFail($delivery);

        return Inertia::render('supplier/placeholder', [
            'title' => 'Detail Pengiriman',
            'delivery' => $ownedDelivery,
        ]);
    }

    public function updateStatus(
        UpdateDeliveryStatusRequest $request,
        string $delivery,
        DeliveryAndRefundService $service,
    ): RedirectResponse {
        $ownedDelivery = $this->supplierDeliveryQuery($this->supplier($request))->findOrFail($delivery);
        $data = $request->validated();

        try {
            $service->updateDeliveryStatus(
                $ownedDelivery,
                DeliveryStatus::from($data['status']),
                $data['description'] ?? null,
                $data['location'] ?? null,
            );
        } catch (InvalidArgumentException $exception) {
            throw ValidationException::withMessages(['status' => $exception->getMessage()]);
        }

        return back()->with('success', 'Status pengiriman berhasil diperbarui.');
    }

    public function fail(
        FailDeliveryRequest $request,
        string $delivery,
        DeliveryAndRefundService $service,
    ): RedirectResponse {
        $ownedDelivery = $this->supplierDeliveryQuery($this->supplier($request))->findOrFail($delivery);
        $data = $request->validated();

        try {
            $service->markDeliveryFailed(
                $ownedDelivery,
                $data['description'],
                $data['location'] ?? null,
            );
        } catch (InvalidArgumentException $exception) {
            throw ValidationException::withMessages(['delivery' => $exception->getMessage()]);
        }

        return back()->with('success', 'Pengiriman ditandai gagal. Keputusan kirim ulang tersedia selama 24 jam.');
    }

    public function retryDecision(
        RetryDeliveryDecisionRequest $request,
        string $delivery,
        DeliveryAndRefundService $service,
    ): RedirectResponse {
        $ownedDelivery = $this->supplierDeliveryQuery($this->supplier($request))->findOrFail($delivery);

        try {
            $service->decideRetryAsSupplier($ownedDelivery, $request->validated('decision') === 'approve');
        } catch (InvalidArgumentException $exception) {
            throw ValidationException::withMessages(['decision' => $exception->getMessage()]);
        }

        return back()->with('success', 'Keputusan kirim ulang berhasil disimpan.');
    }

    /** @return Builder<Delivery> */
    private function supplierDeliveryQuery(Supplier $supplier): Builder
    {
        return Delivery::query()->whereHas('participant.pool.product', fn (Builder $query) => $query
            ->where('supplier_id', $supplier->id));
    }

    /** @return Builder<Pool> */
    private function supplierPoolQuery(Supplier $supplier): Builder
    {
        return Pool::query()->whereHas('product', fn (Builder $query) => $query
            ->where('supplier_id', $supplier->id));
    }

    /** @return Builder<ShippingCourier> */
    private function availableCourierQuery(Supplier $supplier): Builder
    {
        return ShippingCourier::query()
            ->where('is_active', true)
            ->where(function (Builder $query) use ($supplier): void {
                $query->where(fn (Builder $platformQuery) => $platformQuery
                    ->where('courier_type', CourierType::Platform)
                    ->whereNull('supplier_id'))
                    ->orWhere(fn (Builder $supplierQuery) => $supplierQuery
                        ->where('courier_type', CourierType::Supplier)
                        ->where('supplier_id', $supplier->id));
            });
    }
}
