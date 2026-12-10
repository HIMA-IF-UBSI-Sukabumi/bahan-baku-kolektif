<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\DashboardRequest;
use App\Models\User;
use App\Services\AdminDashboardService;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(DashboardRequest $request, AdminDashboardService $service): Response
    {
        $admin = $request->user();

        if (! $admin instanceof User) {
            abort(401);
        }

        return Inertia::render('dashboard/index', $service->build(
            (string) $request->validated('range'),
            $admin,
        ));
    }
}
