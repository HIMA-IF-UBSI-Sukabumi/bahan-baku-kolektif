<?php

namespace App\Http\Controllers;

use App\Enums\PoolStatus;
use App\Enums\VerificationStatus;
use App\Models\Pool;
use App\Models\Product;
use App\Models\Supplier;
use Inertia\Inertia;
use Inertia\Response;

class LandingPageController extends Controller
{
    public function __invoke(): Response
    {
        return Inertia::render('landing/index', [
            'appName' => config('app.name'),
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
