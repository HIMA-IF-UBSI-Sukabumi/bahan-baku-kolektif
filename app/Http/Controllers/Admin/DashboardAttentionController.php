<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\AdminDashboardService;
use Illuminate\Http\RedirectResponse;

class DashboardAttentionController extends Controller
{
    public function __invoke(
        string $item,
        AdminDashboardService $service,
    ): RedirectResponse {
        $admin = request()->user();

        if (! $admin instanceof User) {
            abort(401);
        }

        abort_unless(in_array($item, [
            'supplier-verification',
            'refund-failed',
            'payout-failed',
            'pool-deadline',
        ], true), 404);

        $service->handleAttention($admin, $item);

        return back()->with(
            'success',
            'Notifikasi terkait telah dikirim dan item ditandai ditangani.',
        );
    }
}
