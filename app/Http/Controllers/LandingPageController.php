<?php

namespace App\Http\Controllers;

use App\Enums\PoolStatus;
use App\Enums\VerificationStatus;
use App\Models\Pool;
use App\Models\Product;
use App\Models\Supplier;
use App\Services\CustomerPoolPresenter;
use Illuminate\Database\Eloquent\Builder;
use Inertia\Inertia;
use Inertia\Response;

class LandingPageController extends Controller
{
    public function __construct(private readonly CustomerPoolPresenter $presenter) {}

    public function __invoke(): Response
    {
        $activePools = Pool::query()
            ->with([
                'product.images' => fn ($imageQuery) => $imageQuery->orderByDesc('is_primary'),
                'product.category:id,name',
                'product.supplier:id,business_name,verification_status',
            ])
            ->whereIn('status', [PoolStatus::Open, PoolStatus::MoqReached])
            ->whereHas('product', function (Builder $productQuery): void {
                $productQuery
                    ->where('is_active', true)
                    ->whereHas('supplier', function (Builder $supplierQuery): void {
                        $supplierQuery->where('verification_status', VerificationStatus::Verified);
                    });
            })
            ->inRandomOrder()
            ->limit(4)
            ->get()
            ->map(fn (Pool $pool): array => $this->presenter->summary($pool))
            ->values()
            ->all();

        return Inertia::render('landing/index', [
            'appName' => config('app.name'),
            'activePools' => $activePools,
            'summary' => [
                'activePoolsCount' => Pool::query()
                    ->whereIn('status', [PoolStatus::Open, PoolStatus::MoqReached])
                    ->count(),
                'verifiedSuppliersCount' => Supplier::query()
                    ->where('verification_status', VerificationStatus::Verified)
                    ->count(),
                'activeProductsCount' => Product::query()
                    ->where('is_active', true)
                    ->count(),
            ],
        ]);
    }
}
