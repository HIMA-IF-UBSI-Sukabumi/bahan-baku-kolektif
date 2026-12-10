<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\OperationalMonitoringRequest;
use App\Models\User;
use App\Services\AdminOperationalMonitoringService;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class OperationalMonitoringController extends Controller
{
    public function index(
        OperationalMonitoringRequest $request,
        AdminOperationalMonitoringService $service,
    ): Response {
        $admin = $request->user();

        abort_unless($admin instanceof User, 403);

        return Inertia::render(
            'admin/operational-monitoring/index',
            $service->build($request->validated(), $admin),
        );
    }

    public function export(
        OperationalMonitoringRequest $request,
        string $section,
        AdminOperationalMonitoringService $service,
    ): StreamedResponse {
        return $service->exportCsv($section, $request->validated());
    }
}
