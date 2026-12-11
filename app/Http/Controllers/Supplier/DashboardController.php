<?php

declare(strict_types=1);

namespace App\Http\Controllers\Supplier;

use App\Services\SupplierDashboardService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends SupplierController
{
    public function __invoke(Request $request, SupplierDashboardService $service): Response
    {
        return Inertia::render('supplier/dashboard/index', [
            ...$service->build($this->supplier($request)),
            'title' => 'Dashboard Supplier',
        ]);
    }
}
